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
  animatedSrc: string;
  stillSrc: string;
  width: number;
  height: number;
}

export const EMOJI_REGISTRY: Readonly<Record<ApprovedEmojiId, EmojiAssetMeta>> = {
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    animatedSrc: '/emoji/telegram.webp',
    stillSrc: '/emoji/telegram-still.webp',
    width: 144,
    height: 144,
  },
  drive: {
    id: 'drive',
    name: 'Google Drive',
    animatedSrc: '/emoji/drive.webp',
    stillSrc: '/emoji/drive-still.webp',
    width: 144,
    height: 144,
  },
  mega: {
    id: 'mega',
    name: 'MEGA',
    animatedSrc: '/emoji/mega.webp',
    stillSrc: '/emoji/mega-still.webp',
    width: 144,
    height: 144,
  },
  check: {
    id: 'check',
    name: 'Verified learning point',
    animatedSrc: '/emoji/check.webp',
    stillSrc: '/emoji/check-still.webp',
    width: 144,
    height: 144,
  },
  vip: {
    id: 'vip',
    name: 'VIP',
    animatedSrc: '/emoji/vip.webp',
    stillSrc: '/emoji/vip-still.webp',
    width: 144,
    height: 144,
  },
  blocked: {
    id: 'blocked',
    name: 'Unavailable or restricted',
    animatedSrc: '/emoji/blocked.webp',
    stillSrc: '/emoji/blocked-still.webp',
    width: 144,
    height: 144,
  },
  interrobang: {
    id: 'interrobang',
    name: 'Important clarification',
    animatedSrc: '/emoji/interrobang.webp',
    stillSrc: '/emoji/interrobang-still.webp',
    width: 144,
    height: 144,
  },
  question: {
    id: 'question',
    name: 'Clarification or Q&A',
    animatedSrc: '/emoji/question.webp',
    stillSrc: '/emoji/question-still.webp',
    width: 144,
    height: 144,
  },
  wtf: {
    id: 'wtf',
    name: 'Shock / candid emphasis',
    animatedSrc: '/emoji/wtf.webp',
    stillSrc: '/emoji/wtf-still.webp',
    width: 144,
    height: 144,
  },
  rip: {
    id: 'rip',
    name: 'Discontinued or archived',
    animatedSrc: '/emoji/rip.webp',
    stillSrc: '/emoji/rip-still.webp',
    width: 144,
    height: 144,
  },
  eyes: {
    id: 'eyes',
    name: 'Preview or visual focus',
    animatedSrc: '/emoji/eyes.webp',
    stillSrc: '/emoji/eyes-still.webp',
    width: 144,
    height: 144,
  },
  diamond: {
    id: 'diamond',
    name: 'Premium or advanced tier',
    animatedSrc: '/emoji/diamond.webp',
    stillSrc: '/emoji/diamond-still.webp',
    width: 144,
    height: 144,
  },
  pin: {
    id: 'pin',
    name: 'Pinned key highlights',
    animatedSrc: '/emoji/pin.webp',
    stillSrc: '/emoji/pin-still.webp',
    width: 144,
    height: 144,
  },
  chain: {
    id: 'chain',
    name: 'External resource link',
    animatedSrc: '/emoji/chain.webp',
    stillSrc: '/emoji/chain-still.webp',
    width: 144,
    height: 144,
  },
  rocket: {
    id: 'rocket',
    name: 'Growth and scaling',
    animatedSrc: '/emoji/rocket.webp',
    stillSrc: '/emoji/rocket-still.webp',
    width: 144,
    height: 144,
  },
} as const;

export function getEmojiAsset(id: ApprovedEmojiId): EmojiAssetMeta {
  return EMOJI_REGISTRY[id];
}
