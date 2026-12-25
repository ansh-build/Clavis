/**
 * Vercel Serverless Function: /api/publish-course
 *
 * Automatically computes the next course ID from src/data/CLAVIS_Courses_Final_100.json
 * in GitHub, uploads & renames the thumbnail to public/course-images/XXX_Title.ext,
 * and commits the updated JSON back to GitHub so Vercel auto-redeploys.
 */

const GITHUB_API = 'https://api.github.com';

function sanitizeFilenameTitle(title) {
  return String(title || '')
    .replace(/\[(?:telegram|drive|mega|check|vip|blocked|interrobang|question|wtf|rip|eyes|diamond|pin|chain|rocket)\]/gi, ' ')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80) || 'Course';
}

function parseDataUrl(dataUrl) {
  const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl || '');
  if (!match) return null;
  const subtype = match[1].toLowerCase();
  const ext = subtype === 'jpeg' ? 'jpg' : subtype === 'png' ? 'png' : subtype === 'webp' ? 'webp' : 'jpg';
  return { ext, base64: match[2] };
}

async function githubRequest(path, token, options = {}) {
  const res = await fetch(`${GITHUB_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `GitHub API error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const expectedPassword = (process.env.VITE_OWNER_PASSWORD || 'Clavis@123').trim();
    const providedPassword = String(body.password || req.headers['x-admin-password'] || '').trim();

    if (!providedPassword || providedPassword !== expectedPassword) {
      return res.status(401).json({ error: 'Unauthorized: Invalid admin password' });
    }

    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      return res.status(503).json({
        error: 'GITHUB_TOKEN is not configured in Vercel Environment Variables.',
        code: 'MISSING_GITHUB_TOKEN',
      });
    }

    const owner = process.env.GITHUB_OWNER || 'ansh-build';
    const repo = process.env.GITHUB_REPO || 'Clavis';
    const branch = process.env.GITHUB_BRANCH || 'master';

    const { title, description, shortDescription, category, thumbnail, links } = body;
    if (!title || !title.trim() || !category || !category.trim()) {
      return res.status(400).json({ error: 'Title and category are required.' });
    }

    // 1. Fetch current CLAVIS_Courses_Final_100.json from GitHub
    const jsonPath = 'src/data/CLAVIS_Courses_Final_100.json';
    const jsonFile = await githubRequest(
      `/repos/${owner}/${repo}/contents/${jsonPath}?ref=${encodeURIComponent(branch)}`,
      token
    );

    const decoded = Buffer.from(jsonFile.content, 'base64').toString('utf8');
    const courses = JSON.parse(decoded);

    // 2. Duplicate check (exact title match, case-insensitive)
    const cleanTitle = title.trim();
    const existing = courses.find(
      (c) => String(c.title || '').trim().toLowerCase() === cleanTitle.toLowerCase()
    );
    if (existing) {
      return res.status(409).json({
        error: `Course already exists (#${existing.id}: ${existing.title})`,
      });
    }

    // 3. Compute next ID automatically (e.g., 313 -> 314, 390 -> 391)
    const maxId = courses.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0);
    const nextId = maxId + 1;
    const paddedId = String(nextId).padStart(3, '0');

    // 4. Upload thumbnail to public/course-images/ if a data URL was provided
    let finalThumbnail = String(thumbnail || '').trim();
    const parsedImage = parseDataUrl(finalThumbnail);

    if (parsedImage) {
      const safeTitle = sanitizeFilenameTitle(cleanTitle);
      const fileName = `${paddedId}_${safeTitle}.${parsedImage.ext}`;
      const imagePath = `public/course-images/${fileName}`;

      // Check if file already exists (unlikely, but safe for sha)
      let existingSha;
      try {
        const existingImg = await githubRequest(
          `/repos/${owner}/${repo}/contents/${imagePath}?ref=${encodeURIComponent(branch)}`,
          token
        );
        existingSha = existingImg.sha;
      } catch (e) {
        if (e.status !== 404) throw e;
      }

      await githubRequest(`/repos/${owner}/${repo}/contents/${imagePath}`, token, {
        method: 'PUT',
        body: JSON.stringify({
          message: `Add thumbnail ${fileName}`,
          content: parsedImage.base64,
          branch,
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });

      finalThumbnail = `/course-images/${fileName}`;
    }

    // 5. Build new course entry matching CLAVIS_Courses_Final_100.json schema
    const cleanLinks = Array.isArray(links)
      ? links
          .filter((l) => l && l.url && String(l.url).trim())
          .map((l) => ({
            label: String(l.label || 'Mega').trim(),
            url: String(l.url).trim(),
          }))
      : [];

    const newCourse = {
      id: nextId,
      title: cleanTitle,
      description: String(description || shortDescription || '').trim(),
      category: category.trim(),
      thumbnail: finalThumbnail,
      links: cleanLinks,
    };

    const updatedCourses = [...courses, newCourse];
    const updatedBase64 = Buffer.from(JSON.stringify(updatedCourses, null, 2) + '\n', 'utf8').toString('base64');

    // 6. Commit updated JSON to GitHub
    const commitResult = await githubRequest(`/repos/${owner}/${repo}/contents/${jsonPath}`, token, {
      method: 'PUT',
      body: JSON.stringify({
        message: `Add course ${paddedId}: ${cleanTitle}`,
        content: updatedBase64,
        sha: jsonFile.sha,
        branch,
      }),
    });

    return res.status(200).json({
      success: true,
      course: newCourse,
      thumbnailPath: finalThumbnail,
      commitSha: commitResult?.commit?.sha || null,
    });
  } catch (err) {
    console.error('publish-course error:', err);
    return res.status(err.status || 500).json({
      error: err.message || 'Failed to publish course to GitHub',
    });
  }
}
