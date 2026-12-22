/**
 * Pure vector zodiac stroke glyphs shared with Venus in Drafts (journal/print-art.mjs).
 * Renders crisp inline SVG icons that never fall back to Apple/system color emojis.
 */
const ZODIAC_GLYPH_PATHS: readonly string[] = [
  // 0 Aries
  'M50 86V49C50 4 5 7 15 38Q18 47 27 48M50 49C50 4 95 7 85 38Q82 47 73 48',
  // 1 Taurus
  'M12 14Q49 60 88 14M50 37a25 25 0 1 1-.1 0',
  // 2 Gemini
  'M18 14Q50 28 82 14M18 86Q50 72 82 86M34 21V79M66 21V79',
  // 3 Cancer
  'M86 33Q51 4 21 32C-3 59 54 65 39 36Q32 25 20 33M14 67Q49 96 79 68C103 41 46 35 61 64Q68 75 80 67',
  // 4 Leo
  'M31 47a14 14 0 1 0 .1 .1M37 49C11-6 91-2 66 50S83 85 86 74',
  // 5 Virgo
  'M10 19Q23 14 23 32V65M23 32Q41 3 41 32V65M41 32Q59 3 59 32V62Q59 80 84 88M50 89Q88 68 82 36Q79 19 59 48',
  // 6 Libra
  'M13 78H87M13 62H39C4 8 96 8 61 62H87',
  // 7 Scorpio
  'M9 20Q22 15 22 35V70M22 35Q40 1 40 35V70M40 35Q58 1 58 35V60Q58 88 89 71L78 69M89 71L85 83',
  // 8 Sagittarius
  'M17 85L82 17L51 17M82 17V48M18 46L54 82',
  // 9 Capricorn
  'M8 27Q21 4 29 29L42 69M29 29Q54 0 55 32L57 63C60 91 98 78 85 56Q69 36 50 77Q40 93 28 85',
  // 10 Aquarius
  'M10 44L28 30L35 44L51 30L59 44L75 30L83 44L93 36M10 70L28 56L35 70L51 56L59 70L75 56L83 70L93 62',
  // 11 Pisces
  'M22 13Q61 50 22 87M78 13Q39 50 78 87M17 50H83',
];

export function ZodiacGlyph({
  signIndex,
  size = 15,
  className = 'zodiac-glyph-svg',
}: {
  signIndex: number;
  size?: number;
  className?: string;
}) {
  const path = ZODIAC_GLYPH_PATHS[((signIndex % 12) + 12) % 12];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={7.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={path} />
    </svg>
  );
}
