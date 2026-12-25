// ═══════════════════════════════════════════════════════════
// CLAVIS — Editorial Description Formatter & Search Snippet
// Parses structured Telegram-style descriptions (📌 / ✅ / •)
// and standard prose into clean overview paragraphs, learning
// points, and contextual notes without mutating stored data.
// ═══════════════════════════════════════════════════════════

export interface FormattedDescription {
  summary: string;
  paragraphs: string[];
  bullets: string[];
  note: string | null;
  hasPinnedLearnHeader: boolean;
}

function cleanRawInput(raw: string): string {
  return (raw || '')
    .replace(/\\r\\n|\\n/g, '\n')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

function normalizeProse(raw: string): string {
  let s = raw
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,;:!?])([^\s\d"'”’)\]])/g, '$1 $2')
    .replace(/\+/g, ' + ')
    .replace(/\s+\+\s+/g, ' + ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (s.length > 0) {
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (!/[.!?]$/.test(s)) {
      s += '.';
    }
  }
  return s;
}

function cleanBulletItem(raw: string): string {
  const cleaned = raw
    .replace(/^(?:\[check\]|[✅✔☑️☑•▪▸▹→\-*])+\s*/iu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function isLearnHeadingLine(line: string): boolean {
  const stripped = line
    .replace(/^[📌🔹🔸⭐✨🔥]+\s*/u, '')
    .replace(/[:\-–—]+$/, '')
    .trim()
    .toLowerCase();
  return /^(what you['’]ll learn(?:\s*\/\s*get inside)?|what['’]s inside|inside the course|key highlights|learning outcomes|you will learn)$/.test(
    stripped
  );
}

function splitListItems(rawList: string): string[] {
  const cleaned = rawList
    .replace(/\.\s*$/, '')
    .replace(/\s+and\s+(?=[a-zA-Z0-9])/gi, ', ')
    .replace(/;\s*/g, ', ');

  const parts = cleaned
    .split(',')
    .map((item) => item.replace(/^and\s+/i, '').trim())
    .filter((item) => item.length >= 3 && item.length <= 95);

  return parts.map((item) => {
    const t = item.replace(/[.;:,]+$/, '').trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
  });
}

export function isDisclaimerSentence(sentence: string): boolean {
  return /(promotional claims|promotional income|not verified|unverified|not guaranteed|guaranteed outcomes|assured results|not treated as guaranteed|should not be interpreted|does not provide a detailed|does not provide a complete|does not specify|limited curriculum detail|catalogue entry|supplied record|source listing|actual access and duration|cannot be confirmed|not a currently scheduled live event|eligibility and revenue depend)/i.test(
    sentence
  );
}

export function formatCourseDescription(rawDescription: string): FormattedDescription {
  const input = cleanRawInput(rawDescription);

  if (!input) {
    return {
      summary: 'No description is available for this course yet.',
      paragraphs: ['No description is available for this course yet.'],
      bullets: [],
      note: null,
      hasPinnedLearnHeader: false,
    };
  }

  const hasPinnedLearnHeader = /📌|what you['’]ll learn/i.test(input);

  const rawLines = input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const bulletLines: string[] = [];
  const proseLines: string[] = [];
  const notes: string[] = [];

  for (const line of rawLines) {
    if (isLearnHeadingLine(line)) {
      continue;
    }
    if (/^(?:\[check\]|[✅✔☑️☑•▪▸▹→*]|-\s+)\s*/iu.test(line)) {
      const item = cleanBulletItem(line);
      if (item) bulletLines.push(item);
    } else if (/^\d+[.)]\s+/.test(line)) {
      // Preserve meaningful numbering (e.g., "1. Step one")
      bulletLines.push(line.replace(/\s+/g, ' ').trim());
    } else {
      proseLines.push(line);
    }
  }

  // Case 1: Explicit bullet / checkmark learning points (e.g., 278 Telegram-structured courses)
  if (bulletLines.length > 0) {
    const paragraphs: string[] = [];
    for (const line of proseLines) {
      const stripped = line.replace(/^[🔹🔸]+\s*/u, '').trim();
      if (!stripped) continue;
      if (isDisclaimerSentence(stripped)) {
        notes.push(normalizeProse(stripped));
      } else {
        paragraphs.push(normalizeProse(stripped));
      }
    }

    if (paragraphs.length === 0 && notes.length > 0) {
      paragraphs.push(notes.shift()!);
    }

    return {
      summary: paragraphs[0] || bulletLines[0],
      paragraphs,
      bullets: bulletLines,
      note: notes.length > 0 ? notes.join(' ') : null,
      hasPinnedLearnHeader,
    };
  }

  // Case 2: Standard prose — split into sentences, extract topics list & disclaimer note
  const merged = proseLines
    .map((l) => l.replace(/^[🔹🔸]+\s*/u, '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  const sentences = merged
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const paragraphs: string[] = [];
  const bullets: string[] = [];

  const topicRegex =
    /(?:topics?\s+include|subject\s+areas?\s+include|listed\s+(?:subject\s+areas?|topics?|resources?|modules?|materials?|systems?)\s+include|covers?|focus(?:es)?\s+on|curriculum\s+(?:includes?|covers?|names?)|outline\s+covers?|includes?)\s+([^.]+)\./i;

  for (const sentence of sentences) {
    if (isDisclaimerSentence(sentence)) {
      notes.push(normalizeProse(sentence));
      continue;
    }

    const match = sentence.match(topicRegex);
    if (match && bullets.length === 0) {
      const candidateList = match[1];
      const trimmedList = candidateList.replace(
        /,\s+(?:with|supported by|alongside|together with|intended to|helping|designed to|providing|making|giving|taking|plus|for people|for learners|for creators|for entrepreneurs)\b.*$/i,
        ''
      );
      const commaCount = (trimmedList.match(/,/g) || []).length;
      if (commaCount >= 2) {
        const items = splitListItems(trimmedList);
        if (items.length >= 3 && items.length <= 14) {
          bullets.push(...items);
          paragraphs.push(normalizeProse(sentence));
          continue;
        }
      }
    }

    paragraphs.push(normalizeProse(sentence));
  }

  if (paragraphs.length === 0 && notes.length > 0) {
    paragraphs.push(notes.shift()!);
  }

  const summary =
    paragraphs[0] || normalizeProse(sentences[0] || input.slice(0, 180));

  return {
    summary,
    paragraphs,
    bullets,
    note: notes.length > 0 ? notes.join(' ') : null,
    hasPinnedLearnHeader,
  };
}

/**
 * Returns a short readable snippet from text centered around the first matching token.
 */
export function getMatchSnippet(text: string, query: string, maxLen = 110): string | null {
  const clean = (text || '')
    .replace(/[📌✅✔☑️•]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean || !query.trim()) return null;

  const tokens = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const lower = clean.toLowerCase();
  let firstIdx = -1;
  for (const token of tokens) {
    const idx = lower.indexOf(token);
    if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
      firstIdx = idx;
    }
  }

  if (firstIdx === -1) return null;

  const half = Math.floor(maxLen / 2);
  let start = Math.max(0, firstIdx - half);
  let end = Math.min(clean.length, start + maxLen);

  if (start > 0) {
    const nextSpace = clean.indexOf(' ', start);
    if (nextSpace !== -1 && nextSpace < firstIdx) start = nextSpace + 1;
  }
  if (end < clean.length) {
    const prevSpace = clean.lastIndexOf(' ', end);
    if (prevSpace > firstIdx) end = prevSpace;
  }

  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}
