import React from 'react';
import {
  INLINE_EMOJI_MATCH_REGEX,
  resolveEmojiIdFromToken,
} from '../data/emojiRegistry';
import AnimatedEmoji from './AnimatedEmoji';

interface RichEmojiTextProps {
  text: string;
  emojiSize?: number;
  eager?: boolean;
}

/**
 * Automatically replaces standard Unicode emojis (e.g. ✅, 📌, 🚀, 👀, 💎, 🔗, ⁉️, ❓, 🚫, 💀)
 * and approved [emojiId] tokens inside text with the corresponding approved AnimatedEmoji.
 */
const RichEmojiText = React.memo(function RichEmojiText({
  text,
  emojiSize = 18,
  eager = false,
}: RichEmojiTextProps) {
  if (!text) return null;

  const parts = text.split(INLINE_EMOJI_MATCH_REGEX);
  if (parts.length === 1) {
    return <>{text}</>;
  }

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        const emojiId = resolveEmojiIdFromToken(part);
        if (emojiId) {
          return (
            <AnimatedEmoji
              key={`${emojiId}-${idx}`}
              id={emojiId}
              size={emojiSize}
              className="clavis-emoji--inline"
              eager={eager}
            />
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
});

export default RichEmojiText;
