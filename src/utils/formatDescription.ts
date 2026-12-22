// ═══════════════════════════════════════════════════════════
// CLAVIS — Editorial Description Formatter & Search Snippet
// Turns raw course descriptions into clean, scannable prose
// with proper spacing, punctuation, and bullet highlights.
// ═══════════════════════════════════════════════════════════

export interface FormattedDescription {
  summary: string;
  paragraphs: string[];
  bullets: string[];
  note: string | null;
}

function normalizeSentence(raw: string): string {
  let s = raw
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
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

function splitListItems(rawList: string): string[] {
  // Replace ", and " / " and " only when it separates list items cleanly
  const cleaned = rawList
    .replace(/\.\s*$/, '')
    .replace(/\s+and\s+(?=[a-zA-Z0-9])/gi, ', ')
    .replace(/;\s*/g, ', ');

  const parts = cleaned
    .split(',')
    .map((item) => item.replace(/^and\s+/i, '').trim())
    .filter((item) => item.length >= 3 && item.length <= 90);

  return parts.map((item) => {
    const t = item.replace(/[.;:,]+$/, '').trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
  });
}

function isDisclaimerSentence(sentence: string): boolean {
  return /(promotional claims|not verified|unverified|not guaranteed|guaranteed outcomes|assured results|not treated as guaranteed|should not be interpreted|does not provide a detailed|does not specify|limited curriculum detail|catalogue entry|supplied record|source listing|actual access and duration)/i.test(
    sentence
  );
}

export function formatCourseDescription(rawDescription: string): FormattedDescription {
  const input = (rawDescription || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\r\n/g, '\n')
    .trim();

  if (!input) {
    return {
      summary: 'No description is available for this course yet.',
      paragraphs: ['No description is available for this course yet.'],
      bullets: [],
      note: null,
    };
  }

  // Case 1: Already contains explicit bullet lines (•, -, *)
  const rawLines = input
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const bulletLines: string[] = [];
  const proseLines: string[] = [];

  for (const line of rawLines) {
    if (/^[•\-*]\s+/.test(line)) {
      bulletLines.push(normalizeSentence(line.replace(/^[•\-*]\s+/, '')));
    } else {
      proseLines.push(line);
    }
  }

  if (bulletLines.length >= 2) {
    const paragraphs = proseLines.map((p) => normalizeSentence(p));
    return {
      summary: paragraphs[0] || bulletLines[0],
      paragraphs,
      bullets: bulletLines,
      note: null,
    };
  }

  // Case 2: Standard prose — split into sentences, extract topics list & disclaimer note
  const merged = proseLines.join(' ').replace(/\s+/g, ' ').trim();
  const sentences = merged
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const paragraphs: string[] = [];
  const bullets: string[] = [];
  const notes: string[] = [];

  const topicRegex =
    /(?:topics?\s+include|subject\s+areas?\s+include|listed\s+(?:subject\s+areas?|topics?|resources?|modules?|materials?|systems?)\s+include|covers?|focus(?:es)?\s+on|curriculum\s+(?:includes?|covers?|names?)|outline\s+covers?|includes?)\s+([^.]+)\./i;

  for (const sentence of sentences) {
    if (isDisclaimerSentence(sentence)) {
      notes.push(normalizeSentence(sentence));
      continue;
    }

    const match = sentence.match(topicRegex);
    if (match && bullets.length === 0) {
      const candidateList = match[1];
      // Trim trailing clauses like ", with ...", ", supported by ...", ", alongside ..."
      const trimmedList = candidateList.replace(
        /,\s+(?:with|supported by|alongside|together with|intended to|helping|designed to|providing|making|giving|taking|plus|for people|for learners|for creators|for entrepreneurs)\b.*$/i,
        ''
      );
      const commaCount = (trimmedList.match(/,/g) || []).length;
      if (commaCount >= 2) {
        const items = splitListItems(trimmedList);
        if (items.length >= 3 && items.length <= 14) {
          bullets.push(...items);
          paragraphs.push(normalizeSentence(sentence));
          continue;
        }
      }
    }

    paragraphs.push(normalizeSentence(sentence));
  }

  // Ensure at least one paragraph if everything got classified as notes
  if (paragraphs.length === 0 && notes.length > 0) {
    paragraphs.push(notes.shift()!);
  }

  const summary =
    paragraphs[0] ||
    normalizeSentence(sentences[0] || input.slice(0, 180));

  return {
    summary,
    paragraphs,
    bullets,
    note: notes.length > 0 ? notes.join(' ') : null,
  };
}

/**
 * Returns a short readable snippet from text centered around the first matching token.
 */
export function getMatchSnippet(text: string, query: string, maxLen = 110): string | null {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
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

  // Align to word boundaries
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
