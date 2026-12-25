// ═══════════════════════════════════════════════════════════
// CLAVIS — Approved Animated Emoji Registry (15 Emojis Only)
// Assets derived from CLAVIS_Animated_Emoji_Assets.zip
// ═══════════════════════════════════════════════════════════

export type ApprovedEmojiId =
  | 'telegram'
  | 'drive'
  | 'mega'
  | 'check'
  | 'vip'
  | 'blocked'
  | 'interrobang'
  | 'question'
  | 'wtf'
  | 'rip'
  | 'eyes'
  | 'diamond'
  | 'pin'
  | 'chain'
  | 'rocket';

export interface EmojiAssetMeta {
  id: ApprovedEmojiId;
  name: string;
  insertToken: string;
  animatedSrc: string;
  stillSrc: string;
  width: number;
  height: number;
}

export const EMOJI_REGISTRY: Readonly<Record<ApprovedEmojiId, EmojiAssetMeta>> = {
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    insertToken: '[telegram]',
    animatedSrc: '/emoji/telegram.webp',
    stillSrc: '/emoji/telegram-still.webp',
    width: 144,
    height: 144,
  },
  drive: {
    id: 'drive',
    name: 'Google Drive',
    insertToken: '[drive]',
    animatedSrc: '/emoji/drive.webp',
    stillSrc: '/emoji/drive-still.webp',
    width: 144,
    height: 144,
  },
  mega: {
    id: 'mega',
    name: 'MEGA',
    insertToken: '[mega]',
    animatedSrc: '/emoji/mega.webp',
    stillSrc: '/emoji/mega-still.webp',
    width: 144,
    height: 144,
  },
  check: {
    id: 'check',
    name: 'Green checkmark',
    insertToken: '✅',
    animatedSrc: '/emoji/check.webp',
    stillSrc: '/emoji/check-still.webp',
    width: 144,
    height: 144,
  },
  vip: {
    id: 'vip',
    name: 'VIP badge',
    insertToken: '[vip]',
    animatedSrc: '/emoji/vip.webp',
    stillSrc: '/emoji/vip-still.webp',
    width: 144,
    height: 144,
  },
  blocked: {
    id: 'blocked',
    name: 'Prohibited / blocked',
    insertToken: '🚫',
    animatedSrc: '/emoji/blocked.webp',
    stillSrc: '/emoji/blocked-still.webp',
    width: 144,
    height: 144,
  },
  interrobang: {
    id: 'interrobang',
    name: 'Warning / !?',
    insertToken: '⁉️',
    animatedSrc: '/emoji/interrobang.webp',
    stillSrc: '/emoji/interrobang-still.webp',
    width: 144,
    height: 144,
  },
  question: {
    id: 'question',
    name: 'Question mark',
    insertToken: '❓',
    animatedSrc: '/emoji/question.webp',
    stillSrc: '/emoji/question-still.webp',
    width: 144,
    height: 144,
  },
  wtf: {
    id: 'wtf',
    name: 'Pixel WTF',
    insertToken: '[wtf]',
    animatedSrc: '/emoji/wtf.webp',
    stillSrc: '/emoji/wtf-still.webp',
    width: 144,
    height: 144,
  },
  rip: {
    id: 'rip',
    name: 'Pixel RIP',
    insertToken: '💀',
    animatedSrc: '/emoji/rip.webp',
    stillSrc: '/emoji/rip-still.webp',
    width: 144,
    height: 144,
  },
  eyes: {
    id: 'eyes',
    name: 'Eyes / Preview',
    insertToken: '👀',
    animatedSrc: '/emoji/eyes.webp',
    stillSrc: '/emoji/eyes-still.webp',
    width: 144,
    height: 144,
  },
  diamond: {
    id: 'diamond',
    name: 'Blue diamond',
    insertToken: '💎',
    animatedSrc: '/emoji/diamond.webp',
    stillSrc: '/emoji/diamond-still.webp',
    width: 144,
    height: 144,
  },
  pin: {
    id: 'pin',
    name: 'Pushpin',
    insertToken: '📌',
    animatedSrc: '/emoji/pin.webp',
    stillSrc: '/emoji/pin-still.webp',
    width: 144,
    height: 144,
  },
  chain: {
    id: 'chain',
    name: 'Chain link',
    insertToken: '🔗',
    animatedSrc: '/emoji/chain.webp',
    stillSrc: '/emoji/chain-still.webp',
    width: 144,
    height: 144,
  },
  rocket: {
    id: 'rocket',
    name: 'Rocket',
    insertToken: '🚀',
    animatedSrc: '/emoji/rocket.webp',
    stillSrc: '/emoji/rocket-still.webp',
    width: 144,
    height: 144,
  },
} as const;

export const APPROVED_EMOJI_LIST: readonly EmojiAssetMeta[] = [
  EMOJI_REGISTRY.check,
  EMOJI_REGISTRY.pin,
  EMOJI_REGISTRY.rocket,
  EMOJI_REGISTRY.diamond,
  EMOJI_REGISTRY.eyes,
  EMOJI_REGISTRY.chain,
  EMOJI_REGISTRY.vip,
  EMOJI_REGISTRY.interrobang,
  EMOJI_REGISTRY.question,
  EMOJI_REGISTRY.blocked,
  EMOJI_REGISTRY.rip,
  EMOJI_REGISTRY.wtf,
  EMOJI_REGISTRY.telegram,
  EMOJI_REGISTRY.drive,
  EMOJI_REGISTRY.mega,
];

const UNICODE_TO_EMOJI_ID: Record<string, ApprovedEmojiId> = {
  '✅': 'check',
  '✔️': 'check',
  '✔': 'check',
  '☑️': 'check',
  '☑': 'check',
  '📌': 'pin',
  '📍': 'pin',
  '🚀': 'rocket',
  '💎': 'diamond',
  '💠': 'diamond',
  '👀': 'eyes',
  '👁️': 'eyes',
  '👁': 'eyes',
  '🔗': 'chain',
  '⁉️': 'interrobang',
  '⁉': 'interrobang',
  '⚠️': 'interrobang',
  '⚠': 'interrobang',
  '❓': 'question',
  '❔': 'question',
  '🚫': 'blocked',
  '⛔': 'blocked',
  '❌': 'blocked',
  '✖️': 'blocked',
  '✖': 'blocked',
  '💀': 'rip',
  '☠️': 'rip',
  '☠': 'rip',
  '🪦': 'rip',
};

const SHORTCODE_REGEX =
  /\[(telegram|drive|mega|check|vip|blocked|interrobang|question|wtf|rip|eyes|diamond|pin|chain|rocket)\]/gi;

export const INLINE_EMOJI_MATCH_REGEX =
  /(\[(?:telegram|drive|mega|check|vip|blocked|interrobang|question|wtf|rip|eyes|diamond|pin|chain|rocket)\]|✅|✔️|✔|☑️|☑|📌|📍|🚀|💎|💠|👀|👁️|👁|🔗|⁉️|⁉|⚠️|⚠|❓|❔|🚫|⛔|❌|✖️|✖|💀|☠️|☠|🪦)/gi;

export function resolveEmojiIdFromToken(token: string): ApprovedEmojiId | null {
  if (!token) return null;
  if (token.startsWith('[') && token.endsWith(']')) {
    const inner = token.slice(1, -1).toLowerCase() as ApprovedEmojiId;
    return inner in EMOJI_REGISTRY ? inner : null;
  }
  return UNICODE_TO_EMOJI_ID[token] || null;
}

export function stripEmojiShortcodes(text: string): string {
  return (text || '')
    .replace(SHORTCODE_REGEX, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getEmojiAsset(id: ApprovedEmojiId): EmojiAssetMeta {
  return EMOJI_REGISTRY[id];
}
