// ═══════════════════════════════════════════════════════════
// CLAVIS — Deterministic Context-Aware Emoji & Metadata Mapper
// Strictly uses only the 15 approved animated emojis.
// Never invents missing instructors, ratings, or badges.
// ═══════════════════════════════════════════════════════════

import { Course, CourseLink } from '../data/courseSchema';
import { ApprovedEmojiId } from '../data/emojiRegistry';
import { FormattedDescription } from './formatDescription';

export interface PlatformDetection {
  emojiId: ApprovedEmojiId;
  platformName: string;
  hostname: string;
  displayName: string;
}

export interface CourseEmojiContext {
  titleEmoji: ApprovedEmojiId | null;
  overviewEmoji: ApprovedEmojiId | null;
  learnHeaderEmoji: ApprovedEmojiId | null;
  noteEmoji: ApprovedEmojiId | null;
  accessHeaderEmoji: ApprovedEmojiId;
}

const NON_CREATOR_KEYWORDS =
  /\b(academy|agency|agent|agentic|ads|ai|all|automation|automator|blueprint|bootcamp|bundle|business|challenge|client|close|closing|club|code|coders|cohort|cold|complete|consulting|content|copy|copywriting|cortex|course|courses|creator|crypto|cyber|database|deal|digital|edition|eight|elites|email|empire|every|exit|face|faceless|fast|film|filmmaking|fortune|framework|full|funnel|funnels|futrgroup|ghostwriter|gold|gpt|grow|growth|gtm|guide|gumroad|hacker|high|hook|hooks|hour|how|idea|income|inside|insiders|instagram|july|lab|launch|lead|leads|learn|lessons|library|linkedin|lite|live|local|make|management|marketing|master|masterclass|mastermind|mastery|method|million|mind|mindset|models|money|monetize|monetization|one|online|operating|operator|order|outreach|pack|paid|passion|per|phantom|pitch|plan|platinum|playbook|point|premium|pro|profit|profits|program|rank|real|reel|reels|remote|rent|revenue|rich|sales|scale|scaling|school|secrets|sell|seo|set|short|shorts|showing|skyrocket|smart|snapchat|social|society|speaking|startup|step|stop|story|storytelling|strategy|system|systems|the|time|toolkit|trade|trader|trading|transformation|treasure|ugc|ultimate|unlimited|update|updated|usa|vault|vibin|video|viral|volume|webinar|without|workshop|world|writer|your|youtube|100m|100x|10k|500|700)\b/i;

function looksLikeCreatorName(candidate: string): boolean {
  const clean = candidate.replace(/\([^)]*\)/g, '').trim();
  if (!clean || clean.length < 2 || clean.length > 48) return false;
  if (/^\d/.test(clean) || /[$%]/.test(clean)) return false;
  if (NON_CREATOR_KEYWORDS.test(clean)) return false;
  const words = clean.split(/\s+/);
  if (words.length > 5) return false;
  return /^[A-Z]/.test(clean);
}

/**
 * Extracts creator/instructor ONLY when unambiguously present in the
 * existing course title or description. Returns null if not verifiable.
 */
export function extractInstructor(title: string, description: string): string | null {
  const cleanTitle = (title || '').trim();
  const cleanDesc = (description || '').trim();

  // 1. Explicit "by <Creator>" at the end of title (with optional trailing price tag)
  const byMatch = cleanTitle.match(/\s+by\s+([^–—|]+?)(?:\s*\([^)]*\))?$/i);
  if (byMatch) {
    const candidate = byMatch[1].trim();
    if (candidate && candidate.toLowerCase() !== 'anonymous') {
      return candidate;
    }
  }

  // 2. Explicit attribution phrase in description
  const attrMatch = cleanDesc.match(
    /(?:attributed to|led by|associated with)\s+([A-Z][A-Za-zÀ-ÖØ-öø-ÿ'.-]+(?:\s+[A-Z][A-Za-zÀ-ÖØ-öø-ÿ'.-]+){0,3})/
  );
  if (attrMatch && !NON_CREATOR_KEYWORDS.test(attrMatch[1])) {
    return attrMatch[1].trim();
  }

  // 3. Split on en-dash / em-dash (most Clavis titles use "Creator – Course" or "Course – Creator")
  const parts = cleanTitle.split(/\s+[–—]\s+/);
  if (parts.length >= 2) {
    const left = parts[0].trim();
    const right = parts[parts.length - 1].trim();

    // Check if description confirms possessive ("<Name>'s" or "<Name>’s")
    const leftBase = left.replace(/\s*\([^)]*\)\s*/g, '').trim();
    const rightBase = right.replace(/\s*\([^)]*\)\s*/g, '').trim();

    if (
      leftBase.length >= 3 &&
      !NON_CREATOR_KEYWORDS.test(leftBase) &&
      new RegExp(`\\b${leftBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[’']s\\b`, 'i').test(
        cleanDesc
      )
    ) {
      return left;
    }
    if (
      rightBase.length >= 3 &&
      !NON_CREATOR_KEYWORDS.test(rightBase) &&
      new RegExp(`\\b${rightBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[’']s\\b`, 'i').test(
        cleanDesc
      )
    ) {
      return right;
    }

    // Check parenthesized real name like "Carl Faceless (Carl Temming)" or "Prosperity School (Lewis Kelly)"
    const parenLeft = left.match(/^.+?\(([A-Z][A-Za-z'.-]+(?:\s+[A-Z][A-Za-z'.-]+){1,2})\)$/);
    if (parenLeft) return left;

    // Conservative name heuristic for either side
    if (looksLikeCreatorName(left)) return left;
    if (looksLikeCreatorName(right)) return right;
  }

  return null;
}

/**
 * Unwraps redirect links (e.g. https://href.li/?https://mega.nz/...) to inspect
 * the actual destination hostname without mutating the original URL.
 */
function resolveTargetUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname === 'href.li' && parsed.search.startsWith('?http')) {
      return new URL(parsed.search.slice(1));
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Detects resource platform from URL hostname and existing label metadata,
 * mapping strictly to approved emojis: telegram, drive, mega, or chain.
 */
export function detectResourcePlatform(link: CourseLink): PlatformDetection {
  const targetUrl = resolveTargetUrl(link.url);
  const host = (targetUrl?.hostname || '').replace(/^www\./, '').toLowerCase();
  const label = (link.label || '').trim();
  const labelLower = label.toLowerCase();

  if (host === 'mega.nz' || host.endsWith('.mega.nz') || host === 'mega.co.nz' || labelLower.includes('mega')) {
    return {
      emojiId: 'mega',
      platformName: 'MEGA',
      hostname: host || 'mega.nz',
      displayName: label || 'MEGA',
    };
  }

  if (
    host === 'drive.google.com' ||
    host === 'docs.google.com' ||
    labelLower.includes('google drive') ||
    labelLower === 'drive'
  ) {
    return {
      emojiId: 'drive',
      platformName: 'Google Drive',
      hostname: host || 'drive.google.com',
      displayName: label || 'Google Drive',
    };
  }

  if (
    host === 't.me' ||
    host === 'telegram.me' ||
    host === 'telegram.org' ||
    labelLower.includes('telegram')
  ) {
    return {
      emojiId: 'telegram',
      platformName: 'Telegram',
      hostname: host || 't.me',
      displayName: label || 'Telegram',
    };
  }

  if (host.includes('sharepoint.com') || host === 'onedrive.live.com' || host === '1drv.ms') {
    return {
      emojiId: 'chain',
      platformName: 'OneDrive',
      hostname: host,
      displayName: label || 'OneDrive',
    };
  }

  if (host.includes('notion.site') || host.includes('notion.so')) {
    return {
      emojiId: 'chain',
      platformName: 'Notion',
      hostname: host,
      displayName: label || 'Notion',
    };
  }

  return {
    emojiId: 'chain',
    platformName: host || 'External Link',
    hostname: host,
    displayName: label || host || 'Resource Link',
  };
}

/**
 * Deterministic semantic analyzer placing approved animated emojis only where
 * genuinely warranted by existing course text, status, or links.
 */
export function analyzeCourseEmojis(
  course: Course,
  formatted: FormattedDescription
): CourseEmojiContext {
  const titleLower = (course.title || '').toLowerCase();
  const descLower = (course.description || '').toLowerCase();
  const combined = `${titleLower} ${descLower}`;

  // 1. Title context emoji (at most 1, only when explicitly warranted)
  let titleEmoji: ApprovedEmojiId | null = null;
  if (/\bvip\b|exclusive access/.test(titleLower) || /\bvip\b/.test(descLower)) {
    titleEmoji = 'vip';
  } else if (/\bwtf\b|f\*\*/i.test(titleLower)) {
    titleEmoji = 'wtf';
  } else if (/\b(premium|platinum)\b/.test(titleLower)) {
    titleEmoji = 'diamond';
  } else if (/\b(accelerator|launch pad|fast launch|scaling system|skyrocket|100x)\b/.test(titleLower)) {
    titleEmoji = 'rocket';
  }

  // 2. Overview visual context (only for explicit visual/video/filmmaking/preview focus)
  let overviewEmoji: ApprovedEmojiId | null = null;
  if (
    /\b(preview|faceless|filmmaking|animated|animation|cinematic|capcut|premiere pro)\b/.test(
      combined
    )
  ) {
    overviewEmoji = 'eyes';
  }

  // 3. What You'll Learn header emoji (pin only when pinned/key inside marker exists)
  const learnHeaderEmoji: ApprovedEmojiId | null = formatted.hasPinnedLearnHeader ? 'pin' : null;

  // 4. Note / warning / clarification emoji (only if a genuine note exists)
  let noteEmoji: ApprovedEmojiId | null = null;
  if (formatted.note) {
    const noteLower = formatted.note.toLowerCase();
    if (/(discontinued|inactive|not a currently scheduled live event|no longer available)/.test(noteLower)) {
      noteEmoji = 'rip';
    } else if (/(does not specify|cannot be confirmed|provides no syllabus|no detailed)/.test(noteLower)) {
      noteEmoji = 'question';
    } else {
      noteEmoji = 'interrobang';
    }
  }

  // 5. Course Access header emoji
  const hasLinks = (course.links?.length || 0) > 0;
  const accessHeaderEmoji: ApprovedEmojiId = hasLinks ? 'chain' : 'blocked';

  return {
    titleEmoji,
    overviewEmoji,
    learnHeaderEmoji,
    noteEmoji,
    accessHeaderEmoji,
  };
}
