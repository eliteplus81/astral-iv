import { getArchetypeByCore } from './zodiac';

export interface PoliteAmbiguityMirror {
  coreIndex: number;
  /** The everyday polite-ambiguous text this Core -> Exterior pairing tends to send. */
  politeLine: string;
  /** What the sender privately meant (Core motive). */
  privateMeaning: string;
  /** How that exact phrasing often lands on someone else's screen (Exterior style). */
  outsideReading: string;
  /** How the wording misses when over-smoothed to avoid friction. */
  tooSoft: string;
  /** How the wording misses when over-corrected under pressure. */
  tooSharp: string;
  /** One clear, calm, zero-apology-spiral alternative. */
  cleanRewrite: string;
}

/**
 * Twelve Core -> Exterior polite-ambiguity mirrors.
 * Ordered strictly by Core zodiac index (0 Aries .. 11 Pisces).
 * Each entry reflects the real gap between private Core intention and visible +120° Exterior landing,
 * without clichés, mind-reading claims, or compatibility scores.
 */
export const POLITE_AMBIGUITY_MIRRORS: readonly PoliteAmbiguityMirror[] = [
  {
    coreIndex: 0, // Aries Core -> Leo Exterior
    politeLine: '“I went ahead and put something on the calendar—totally fine if we move it!”',
    privateMeaning: 'You wanted to end the stalled back-and-forth so plans actually happened.',
    outsideReading: 'From outside, Leo warmth can read like you already claimed the decision for everyone.',
    tooSoft: 'Dropping your preference completely so nobody thinks you are pushy.',
    tooSharp: 'Locking in time and place before asking whether they even want to go.',
    cleanRewrite: '“I’d love to see you Thursday at 7. Does that work, or would another night be better?”',
  },
  {
    coreIndex: 1, // Taurus Core -> Virgo Exterior
    politeLine: '“No worries, I can clean up the rest of the deck tonight.”',
    privateMeaning: 'You wanted a steady, reliable result you would not have to redo tomorrow.',
    outsideReading: 'Virgo competence lands like effortless volunteering—so people miss how stretched you are.',
    tooSoft: 'Absorbing extra work quietly to keep the group calm and predictable.',
    tooSharp: 'Listing every flaw in their draft instead of stating your own time limit.',
    cleanRewrite: '“I can review section two by noon tomorrow, and I’ll leave the rest of the edits with you.”',
  },
  {
    coreIndex: 2, // Gemini Core -> Libra Exterior
    politeLine: '“Either one works for me! Honestly whatever you’re in the mood for.”',
    privateMeaning: 'You were genuinely open and still weighing how both options fit the evening.',
    outsideReading: 'Libra poise smooths out your curiosity until it sounds like polite indifference.',
    tooSoft: 'Keeping every option open so long that the other person stops guessing what you want.',
    tooSharp: 'Pivoting suddenly to a firm no after sounding enthusiastic two messages earlier.',
    cleanRewrite: '“I’m leaning toward the quiet dinner spot, though I’m open to drinks if you’d rather keep it short.”',
  },
  {
    coreIndex: 3, // Cancer Core -> Scorpio Exterior
    politeLine: '“All good! Totally get that you’ve been slammed lately.”',
    privateMeaning: 'You felt the distance and wanted reassurance without making them feel guilty.',
    outsideReading: 'Scorpio restraint hides the warmth, so a brief message can read as cool or testing.',
    tooSoft: 'Reassuring them you are fine while quietly pulling back from the connection.',
    tooSharp: 'Reading silence as a verdict before asking what actually changed.',
    cleanRewrite: '“No rush if this week is packed—I’ve missed catching up and would love to pick a day next week.”',
  },
  {
    coreIndex: 4, // Leo Core -> Sagittarius Exterior
    politeLine: '“Yes! Let’s definitely do something fun soon!”',
    privateMeaning: 'You wanted genuine warmth and to feel chosen, not just pencilled in.',
    outsideReading: 'Sagittarius breeze sounds upbeat and non-committal—like a friendly brush-off.',
    tooSoft: 'Keeping the tone light and breezy so nobody sees how much the invite mattered.',
    tooSharp: 'Assuming they lost interest when they simply did not know which day you meant.',
    cleanRewrite: '“I’d genuinely love to do dinner next week—are you free Tuesday or Thursday?”',
  },
  {
    coreIndex: 5, // Virgo Core -> Capricorn Exterior
    politeLine: '“Happy to jump in and send a quick pass before end of day.”',
    privateMeaning: 'You spotted one small detail that would save everyone a headache later.',
    outsideReading: 'Capricorn structure lands like an executive takeover, even when you meant a small fix.',
    tooSoft: 'Over-delivering on someone else’s scope because it feels faster than negotiating.',
    tooSharp: 'Sending a crisp checklist with zero warmth when someone only wanted reassurance.',
    cleanRewrite: '“I caught two timing mismatches I can flag in ten minutes—want me to leave comments only?”',
  },
  {
    coreIndex: 6, // Libra Core -> Aquarius Exterior
    politeLine: '“No worries at all—let’s just play it by ear.”',
    privateMeaning: 'You wanted both sides to feel unpressured and genuinely happy with the plan.',
    outsideReading: 'Aquarius cool makes diplomatic flexibility sound detached—like you are opting out.',
    tooSoft: 'Erasing your own preference to keep the tone balanced and friction-free.',
    tooSharp: 'Rewriting the whole dynamic abruptly once quiet resentment finally tips over.',
    cleanRewrite: '“I want to keep the balance fair for both of us—I can do Friday, or let’s pick next week cleanly.”',
  },
  {
    coreIndex: 7, // Scorpio Core -> Pisces Exterior
    politeLine: '“It’s fine, honestly don’t even worry about it.”',
    privateMeaning: 'You noticed something felt off and wanted to see if they would name it themselves.',
    outsideReading: 'Pisces softness cushions the signal so well that they think the issue is completely gone.',
    tooSoft: 'Letting something slide on screen while keeping a private ledger of the slight.',
    tooSharp: 'Confronting the hidden motive you suspect instead of the concrete moment that happened.',
    cleanRewrite: '“I noticed things went quiet after Tuesday—I might be misreading it, so I wanted to check in plainly.”',
  },
  {
    coreIndex: 8, // Sagittarius Core -> Aries Exterior
    politeLine: '“We should totally test that idea—let’s do it!”',
    privateMeaning: 'You were energized by a fresh possibility and exploring where it could lead.',
    outsideReading: 'Aries directness makes a brainstorm sound like a green light and a firm commitment.',
    tooSoft: 'Floating big ideas without saying whether you actually have time to own them.',
    tooSharp: 'Pulling back bluntly once the logistics start feeling heavier than the spark.',
    cleanRewrite: '“I love this direction as an experiment—I can test a rough version Friday before we commit.”',
  },
  {
    coreIndex: 9, // Capricorn Core -> Taurus Exterior
    politeLine: '“Sure, I’ll handle it—send me the link whenever.”',
    privateMeaning: 'You wanted a clean outcome on time without an unnecessary meeting.',
    outsideReading: 'Taurus steadiness makes it look effortless—so nobody realizes you are already at capacity.',
    tooSoft: 'Saying yes to protect reliability even when the timeline is quietly unworkable.',
    tooSharp: 'Answering only with deadlines and logistics while leaving appreciation unspoken.',
    cleanRewrite: '“I want this to land well. I’m full through Wednesday, so I can take it Thursday—or pass it back.”',
  },
  {
    coreIndex: 10, // Aquarius Core -> Gemini Exterior
    politeLine: '“Interesting—there are a few ways we could approach that.”',
    privateMeaning: 'You saw a recurring pattern you wanted to redesign rather than patch once.',
    outsideReading: 'Gemini agility sounds conversational and open, hiding the firm boundary you already set.',
    tooSoft: 'Turning a clear personal limit into an abstract discussion of options.',
    tooSharp: 'Detaching into system analysis when the other person wants to know where you stand.',
    cleanRewrite: '“This setup keeps burning us both out. I’d like to switch to rotating turns starting next week.”',
  },
  {
    coreIndex: 11, // Pisces Core -> Cancer Exterior
    politeLine: '“Of course! Take all the time you need, I’m here.”',
    privateMeaning: 'You pictured how stressed they felt and did not want to add one more demand.',
    outsideReading: 'Cancer care sounds endlessly available, hiding the fact that you also need an answer.',
    tooSoft: 'Saying yes to soften their disappointment before checking what you actually want.',
    tooSharp: 'Going suddenly silent when your unspoken limit is crossed.',
    cleanRewrite: '“I know this week is heavy—no pressure at all, just let me know by Thursday so I can plan my weekend.”',
  },
];

export function getPoliteAmbiguityMirror(coreIndex: number): PoliteAmbiguityMirror {
  const safe = ((Math.trunc(coreIndex) % 12) + 12) % 12;
  return POLITE_AMBIGUITY_MIRRORS[safe];
}

/**
 * Strictly framework-only 4-sign takeaway text for sharing with a friend or keeping in notes.
 * NEVER includes any reader-authored text or personal messages.
 */
export function formatFourSignTakeaway(
  coreIndex: number,
  translate: (s: string) => string = (s) => s,
): string {
  const arch = getArchetypeByCore(coreIndex);
  const mirror = getPoliteAmbiguityMirror(coreIndex);
  const core = translate(arch.core.name);
  const bal = `${translate(arch.internals[0].name)} & ${translate(arch.internals[1].name)}`;
  const ext = translate(arch.exterior.name);
  return [
    `${translate('Astral IV · Four-Sign Mirror')} (${core} → ${ext})`,
    `${translate('Inner drive')} (${translate('Core')}): ${core}`,
    `${translate('Balance')}: ${bal}`,
    `${translate('Outward style')} (${translate('Exterior')}): ${ext}`,
    `${translate('Polite text pattern')}: ${translate(mirror.politeLine)}`,
    `${translate('What it meant')}: ${translate(mirror.privateMeaning)}`,
    `${translate('How it can land')}: ${translate(mirror.outsideReading)}`,
  ].join('\n');
}

/**
 * Pairwise texting / communication bridge for 1-on-1 comparison (zero compatibility scores).
 */
export function describeTextCrossWires(
  selfCoreIndex: number,
  otherCoreIndex: number,
  otherName: string,
): {
  summary: string;
  bridgePrompt: string;
} {
  const selfArch = getArchetypeByCore(selfCoreIndex);
  const otherArch = getArchetypeByCore(otherCoreIndex);
  const selfExt = selfArch.exterior;
  const otherExt = otherArch.exterior;

  const styleRead: Record<'Cardinal' | 'Fixed' | 'Mutable', string> = {
    Cardinal: 'a clear opening move or firm decision',
    Fixed: 'a steady stance or already-settled limit',
    Mutable: 'an open draft still being shaped',
  };

  const summary =
    selfExt.modality === otherExt.modality
      ? `Both your ${selfExt.name} style and ${otherName}’s ${otherExt.name} style tend to read brief messages as ${styleRead[selfExt.modality]}. Say explicitly when a message is still tentative versus settled.`
      : `Your ${selfExt.name} messages often land like ${styleRead[selfExt.modality]}, while ${otherName}’s ${otherExt.name} replies tend to read like ${styleRead[otherExt.modality]}. Name whether you are thinking out loud or locking in a plan.`;

  const bridgePrompt =
    'Try ending ambiguous texts with one plain tag: “Still thinking out loud—no rush” or “Here’s what works for me—does that fit?”';

  return { summary, bridgePrompt };
}
