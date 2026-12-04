import {
  getArchetypeByExterior,
  type FourSignArchetype,
  type ZodiacModality,
} from './zodiac';

export type SituationId =
  | 'negotiation'
  | 'leadership'
  | 'creative_block'
  | 'relationship'
  | 'collaboration';

export interface SituationMeta {
  id: SituationId;
  label: string;
  shortLabel: string;
  context: string;
}

export const SITUATIONS: readonly SituationMeta[] = [
  {
    id: 'negotiation',
    label: 'Negotiation & Pitching',
    shortLabel: 'Negotiation',
    context: 'Securing terms, pricing, adoption, or agreement without abandoning your leverage.',
  },
  {
    id: 'leadership',
    label: 'Leadership & Decisions',
    shortLabel: 'Decisions',
    context: 'Moving from private analysis to clear, accountable commitment.',
  },
  {
    id: 'creative_block',
    label: 'Creative Block / Stalling',
    shortLabel: 'Unblock',
    context: 'Breaking loops of over-refining, scattering, or waiting for ideal conditions.',
  },
  {
    id: 'relationship',
    label: 'Relationship Friction',
    shortLabel: 'Friction',
    context: 'Handling disagreement, boundary tension, and mismatched expectations cleanly.',
  },
  {
    id: 'collaboration',
    label: 'Hiring & Collaborating',
    shortLabel: 'Collaborate',
    context: 'Evaluating role fit, commercial complementarity, and working boundaries.',
  },
] as const;

export interface ContrastRow {
  underdeveloped: string;
  developed: string;
}

export interface OperatingStep {
  role: 'Core' | 'Internal' | 'Exterior';
  signName: string;
  verb: string;
  instruction: string;
}

export interface SituationProtocol {
  situationId: SituationId;
  headline: string;
  leadWith: string;
  internalCheck: string;
  hardBoundary: string;
  closingDirective: string;
}

export interface ArchetypeOperatingManual {
  exteriorIndex: number;
  archetype: FourSignArchetype;
  /** Distinguishes Libra's user-established extended principles from framework-derived parity syntheses */
  provenanceNote: string;
  /** Commercial functional specialization (distinct from general Fixed-Exterior business-mindedness) */
  commercialSpecialization: string;
  businessOrientationNote: string;
  /** Modality inversion practical breakdown */
  modalityBreakdown: string;
  /** 4-stage integrated operating sequence culminating in Exterior expression */
  operatingSequence: readonly OperatingStep[];
  /** Sharp 4-row developed vs. underdeveloped contrast specific to this Exterior */
  masteryMatrix: readonly ContrastRow[];
  /** Central structural risk and concrete closed-ended counterweights */
  centralRisk: {
    name: string;
    mechanism: string;
    counterweights: readonly string[];
  };
  /** Signature governing maxim */
  governingDirective: string;
  /** 5 concrete real-world closed-ended protocols (Live Situation Lens) */
  situations: Record<SituationId, SituationProtocol>;
}

interface ExteriorManualSeed {
  provenanceNote: string;
  commercialSpecialization: string;
  operatingSequence: readonly OperatingStep[];
  masteryMatrix: readonly ContrastRow[];
  centralRisk: {
    name: string;
    mechanism: string;
    counterweights: readonly string[];
  };
  governingDirective: string;
  situations: Record<SituationId, Omit<SituationProtocol, 'situationId'>>;
}

const MODALITY_BUSINESS_NOTES: Record<ZodiacModality, string> = {
  Fixed:
    'Confirmed user-preferred business-minded group: Fixed Exterior paired with a Cardinal Core (and Cardinal Internals) unites outward reliability with relentless underlying initiative. Match this drive with role-specific skill and real-world performance evidence.',
  Cardinal:
    'Cardinal Exterior paired with a Mutable Core (and Mutable Internals) initiates actively through ideas, timing, and positioning while remaining adaptable underneath. Strong strategic agility; anchor decisions with firm execution structures.',
  Mutable:
    'Mutable Exterior paired with a Fixed Core (and Fixed Internals) projects outward versatility backed by deep private persistence. Leverage flexibility externally without letting hidden stubbornness delay necessary pivots.',
};

const MODALITY_PRACTICAL_BREAKDOWN: Record<ZodiacModality, string> = {
  Cardinal:
    'Outwardly you initiate and set terms; inwardly your Core and Internals are Mutable—constantly scanning, testing, and re-evaluating. Do not mistake private reconsideration for weakness, and do not let internal analysis stall your outward move.',
  Fixed:
    'Outwardly you project steadiness, durability, and clear conviction; inwardly your Core and Internals are Cardinal—actively driving, initiating, and pushing forward. Never mistake your calm exterior composure for passivity.',
  Mutable:
    'Outwardly you adapt cleanly to shifting contexts and audiences; inwardly your Core and Internals are Fixed—anchored in non-negotiable standards and persistence. Use external flexibility as an instrument of your deeper resolve, not a departure from it.',
};

const EXTERIOR_MANUAL_SEEDS: readonly ExteriorManualSeed[] = [
  // 0: Aries Exterior (Sagittarius Core | Virgo, Pisces Internals)
  {
    provenanceNote:
      'Built strictly on your established Aries proposition ("Action") and 4-sign geometry (Sagittarius Core; Virgo & Pisces Internals); detailed protocols are framework-derived syntheses.',
    commercialSpecialization: 'Execution, mobilization, competitive launches, and breaking deadlocks.',
    operatingSequence: [
      { role: 'Core', signName: 'Sagittarius', verb: 'Aim', instruction: 'Lock onto the expansive objective worth charging toward.' },
      { role: 'Internal', signName: 'Pisces', verb: 'Sense', instruction: 'Read the unspoken atmosphere and human resonance behind the move.' },
      { role: 'Internal', signName: 'Virgo', verb: 'Calibrate', instruction: 'Strip out fragile logistics and confirm the first executable step.' },
      { role: 'Exterior', signName: 'Aries', verb: 'Launch', instruction: 'Move decisively so momentum replaces hesitation.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Acts before confirming the real objective', developed: 'Moves fast on a clearly verified target' },
      { underdeveloped: 'Confuses friction with progress', developed: 'Applies force only at decisive leverage points' },
      { underdeveloped: 'Abandons execution once novelty fades', developed: 'Converts first-strike energy into finished milestones' },
      { underdeveloped: 'Reacts defensively to slow deliberations', developed: 'Sets clear pace without burning essential alliances' },
    ],
    centralRisk: {
      name: 'Premature Ignition',
      mechanism: 'Sagittarius ambition and Aries urgency can fire before Virgo verifies mechanics or Pisces reads the room.',
      counterweights: ['One 10-minute Virgo pre-flight check before launching', 'A single measurable finish line', 'Explicit stop-loss threshold before committing force'],
    },
    governingDirective: 'Let vision pick the battle, precision set the footing, and decisive motion close the gap.',
    situations: {
      negotiation: {
        headline: 'Sell decisive momentum—never rush past terms.',
        leadWith: 'Frame the immediate action you can put in motion today and the cost of continued delay.',
        internalCheck: 'Run Virgo scrutiny over deliverables and pricing before making an enthusiastic Sagittarius promise.',
        hardBoundary: 'Refuse drawn-out "maybe" cycles; attach a clear decision window to every offer.',
        closingDirective: 'Close by naming the exact first milestone and date the moment agreement lands.',
      },
      leadership: {
        headline: 'Initiate cleanly, then anchor follow-through.',
        leadWith: 'Cut through stalled debate by naming the priority and taking ownership of step one.',
        internalCheck: 'Consult Pisces sensitivity to see who is overwhelmed and Virgo mechanics to confirm workload reality.',
        hardBoundary: 'Do not substitute constant urgency for clear prioritization.',
        closingDirective: 'Assign one owner, one deadline, and protect the team from mid-sprint scope shifts.',
      },
      creative_block: {
        headline: 'Break inertia through a time-boxed prototype.',
        leadWith: 'Commit to a 25-minute raw first pass—Aries unlocks clarity through motion, not contemplation.',
        internalCheck: 'Suspend Virgo critique until the rough artifact exists; let Sagittarius widen the angle first.',
        hardBoundary: 'Never wait for complete certainty before producing version zero.',
        closingDirective: 'Ship a rough test, inspect real feedback, then refine.',
      },
      relationship: {
        headline: 'Be direct without turning honesty into combat.',
        leadWith: 'State what you want and where you stand plainly instead of letting resentment build.',
        internalCheck: 'Pause long enough for Pisces empathy to register the other person’s emotional stakes.',
        hardBoundary: 'Reject passive-aggressive drift, but refuse to win an argument at the cost of trust.',
        closingDirective: 'Name one concrete behavioral change both sides can act on immediately.',
      },
      collaboration: {
        headline: 'Pair your launch velocity with structural finishers.',
        leadWith: 'Own zero-to-one mobilization, competitive pushes, and rapid prototyping.',
        internalCheck: 'Verify collaborators by completed track record—not shared excitement alone.',
        hardBoundary: 'Do not recruit people solely because they mirror your speed; require operational rigor.',
        closingDirective: 'Define clear handoff points from initiation to sustained operations.',
      },
    },
  },
  // 1: Taurus Exterior (Capricorn Core | Aries, Libra Internals)
  {
    provenanceNote:
      'Built strictly on your established Taurus proposition ("Tangibility, processes and results"), Fixed-Exterior business preference, and 4-sign geometry (Capricorn Core; Aries & Libra Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Operations, tangible assets, reliable production, and durable product quality.',
    operatingSequence: [
      { role: 'Core', signName: 'Capricorn', verb: 'Architect', instruction: 'Define the long-range commercial objective and structural standard.' },
      { role: 'Internal', signName: 'Aries', verb: 'Drive', instruction: 'Supply the private assertive push to claim territory and initiate.' },
      { role: 'Internal', signName: 'Libra', verb: 'Weigh', instruction: 'Evaluate fair exchange, relational proportion, and presentation quality.' },
      { role: 'Exterior', signName: 'Taurus', verb: 'Materialize', instruction: 'Deliver repeatable, tangible processes and undeniable results.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Defends outdated routines past their usefulness', developed: 'Upgrades processes the moment results plateau' },
      { underdeveloped: 'Equates slowness with thoroughness', developed: 'Combines steady pacing with decisive Cardinal initiation' },
      { underdeveloped: 'Holds onto comfort over strategic growth', developed: 'Builds durable assets that compound over time' },
      { underdeveloped: 'Dismisses abstract strategy too early', developed: 'Tests new ideas rapidly against tangible proof' },
    ],
    centralRisk: {
      name: 'Entrenched Inertia',
      mechanism: 'Taurus attachment to proven grooves can resist necessary structural resets even after Capricorn sees the metric slipping.',
      counterweights: ['Quarterly process audit tied to hard output metrics', 'Scheduled Aries pilot experiments', 'Explicit sunset rule for underperforming workflows'],
    },
    governingDirective: 'Build what endures, prove it with measurable results, and prune what stops working.',
    situations: {
      negotiation: {
        headline: 'Sell verifiable proof, craftsmanship, and dependable delivery.',
        leadWith: 'Put concrete deliverables, timelines, and real-world evidence on the table—let tangibility do the persuading.',
        internalCheck: 'Use Libra proportion to structure mutually profitable terms and Capricorn to protect long-term margin.',
        hardBoundary: 'Never discount core quality or accept vague scope that erodes process reliability.',
        closingDirective: 'Lock agreement into a crisp, repeatable schedule with unmistakable milestones.',
      },
      leadership: {
        headline: 'Turn strategy into calm, predictable execution.',
        leadWith: 'Establish clear standards, repeatable cadence, and steady resource allocation.',
        internalCheck: 'Channel internal Aries decisively when a broken process or poor fit requires immediate removal.',
        hardBoundary: 'Refuse to tolerate chronic dysfunction merely to preserve familiarity.',
        closingDirective: 'Codify the winning workflow once it proves itself twice.',
      },
      creative_block: {
        headline: 'Work directly with physical/tangible constraints.',
        leadWith: 'Build one concrete module or working sample instead of theorizing the whole system.',
        internalCheck: 'Trigger internal Aries with a strict 48-hour build sprint to break comfortable delay.',
        hardBoundary: 'Stop polishing secondary details before the core deliverable functions.',
        closingDirective: 'Put a real working version in front of a user and measure reaction.',
      },
      relationship: {
        headline: 'Show devotion through consistent action—not silent stubbornness.',
        leadWith: 'Anchor trust in reliability, follow-through, and steady presence.',
        internalCheck: 'Invite internal Libra to listen openly and rebalance terms rather than digging in defensively.',
        hardBoundary: 'Refuse chaotic unpredictability, while staying willing to renegotiate stale habits.',
        closingDirective: 'Agree on clear, practical commitments both people can visibly keep.',
      },
      collaboration: {
        headline: 'Anchor teams in operations and verified output.',
        leadWith: 'Take ownership of quality control, product durability, and operational backbone.',
        internalCheck: 'Evaluate partners on actual past execution rather than charisma or pitch polish.',
        hardBoundary: 'Do not subsidize teammates who generate hype without shipping tangible work.',
        closingDirective: 'Tie every collaboration to explicit deliverables and shared quality bars.',
      },
    },
  },
  // 2: Gemini Exterior (Aquarius Core | Taurus, Scorpio Internals)
  {
    provenanceNote:
      'Built strictly on your established Gemini proposition ("Information and data") and 4-sign geometry (Aquarius Core; Taurus & Scorpio Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Information products, research synthesis, media, communications, and intelligence briefings.',
    operatingSequence: [
      { role: 'Core', signName: 'Aquarius', verb: 'Abstract', instruction: 'Identify the systemic architecture and underlying pattern across domains.' },
      { role: 'Internal', signName: 'Scorpio', verb: 'Probe', instruction: 'Cut beneath surface noise to verify hidden motives and hard truths.' },
      { role: 'Internal', signName: 'Taurus', verb: 'Ground', instruction: 'Anchor insight into concrete facts, usable data, and real-world value.' },
      { role: 'Exterior', signName: 'Gemini', verb: 'Transmit', instruction: 'Translate complex intelligence into crisp, compelling clarity.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Broadcasts scattered trivia without application', developed: 'Distills high-signal intelligence that drives decisions' },
      { underdeveloped: 'Skims across topics to avoid deep commitment', developed: 'Connects deep research across fields with rigor' },
      { underdeveloped: 'Confuses clever phrasing with real substance', developed: 'Backs every framing with verified evidence and depth' },
      { underdeveloped: 'Changes positions depending on the audience', developed: 'Adapts language while preserving core conviction' },
    ],
    centralRisk: {
      name: 'Unanchored Fragmentation',
      mechanism: 'Gemini curiosity and Aquarius abstraction can open ten intellectual threads without Taurus grounding them into one shipped asset.',
      counterweights: ['Cap active research threads to two', 'Require one concrete decision or takeaway per brief', 'Verify assumptions with Scorpio depth before publishing'],
    },
    governingDirective: 'Synthesize deep patterns, verify what is real, and deliver clarity people can act on immediately.',
    situations: {
      negotiation: {
        headline: 'Win through asymmetric clarity and superior data.',
        leadWith: 'Bring sharp benchmarks, market facts, and clear options that reframe the conversation.',
        internalCheck: 'Use Scorpio discernment to read unspoken leverage and Taurus restraint to hold your bottom line.',
        hardBoundary: 'Do not over-explain or talk past the close once your core point has landed.',
        closingDirective: 'Summarize the exact agreed terms in three crisp bullets and request confirmation.',
      },
      leadership: {
        headline: 'Align people through crisp shared context.',
        leadWith: 'Replace ambiguity with concise written briefs that show how every piece connects.',
        internalCheck: 'Lean on your Fixed Aquarius Core to stay firm on strategic direction even while adapting messaging.',
        hardBoundary: 'Refuse endless brainstorming meetings without a single documented decision.',
        closingDirective: 'Publish one source-of-truth summary with clear owners after every key call.',
      },
      creative_block: {
        headline: 'Narrow inputs and synthesize what you already hold.',
        leadWith: 'Write a 5-bullet raw thesis connecting two seemingly unrelated patterns.',
        internalCheck: 'Let Taurus enforce completion on one piece instead of opening five new tabs.',
        hardBoundary: 'Declare an explicit research freeze until the current draft is finished.',
        closingDirective: 'Ship one focused insight piece before starting the next inquiry.',
      },
      relationship: {
        headline: 'Speak truthfully without intellectualizing feelings away.',
        leadWith: 'Keep communication open, curious, and transparent before small misunderstandings compound.',
        internalCheck: 'Honor internal Scorpio intensity and Taurus loyalty instead of deflecting with surface banter.',
        hardBoundary: 'Refuse games or ambiguity; ask directly for what needs to be clarified.',
        closingDirective: 'Name the actual issue plainly and verify mutual understanding in plain words.',
      },
      collaboration: {
        headline: 'Serve as the connective intelligence engine.',
        leadWith: 'Bridge technical systems, market research, and clear external communication.',
        internalCheck: 'Verify collaborators’ substance beyond verbal fluency—look for executed proof.',
        hardBoundary: 'Avoid partners who mistake constant chatter for real operational progress.',
        closingDirective: 'Pair your discovery and synthesis strength with dedicated execution owners.',
      },
    },
  },
  // 3: Cancer Exterior (Pisces Core | Gemini, Sagittarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Cancer proposition ("Emotional bonds") and 4-sign geometry (Pisces Core; Gemini & Sagittarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Community architecture, hospitality, client retention, trust-driven brands, and care ecosystems.',
    operatingSequence: [
      { role: 'Core', signName: 'Pisces', verb: 'Feel', instruction: 'Attune deeply to emotional meaning, belonging, and unspoken human needs.' },
      { role: 'Internal', signName: 'Gemini', verb: 'Observe', instruction: 'Notice subtle verbal cues, patterns, and shifting interpersonal dynamics.' },
      { role: 'Internal', signName: 'Sagittarius', verb: 'Expand', instruction: 'Hold a generous, forward-looking horizon beyond immediate fear.' },
      { role: 'Exterior', signName: 'Cancer', verb: 'Anchor', instruction: 'Create genuine belonging, loyalty, and protective trust.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Lets attachment override sober judgment', developed: 'Combines deep care with clear, objective standards' },
      { underdeveloped: 'Withdraws defensively when hurt or challenged', developed: 'Addresses breaches directly while protecting dignity' },
      { underdeveloped: 'Over-invests in unreciprocated loyalties', developed: 'Reserves inner-circle belonging for proven reciprocity' },
      { underdeveloped: 'Clings to familiar past comfort', developed: 'Builds safe foundations that support bold growth' },
    ],
    centralRisk: {
      name: 'Protective Attachment Over Judgment',
      mechanism: 'Cancer loyalty and Pisces empathy can excuse poor behavior or delay necessary exits long after Gemini has spotted the warning signs.',
      counterweights: ['Separate warmth from automatic access', 'Audit relationships by demonstrated reciprocity', 'State clear boundaries early before resentment hardens'],
    },
    governingDirective: 'Build real belonging without surrendering discernment; protect what is worthy, release what drains.',
    situations: {
      negotiation: {
        headline: 'Sell enduring trust and felt security—backed by firm terms.',
        leadWith: 'Demonstrate genuine understanding of the other side’s human stakes and long-term continuity.',
        internalCheck: 'Engage internal Gemini to keep terms razor-clear so goodwill never substitutes for written agreement.',
        hardBoundary: 'Never grant concessions out of guilt or desire to keep emotional warmth intact.',
        closingDirective: 'Frame the agreement as the foundation of a durable partnership with clear mutual duties.',
      },
      leadership: {
        headline: 'Lead with fierce loyalty to both people and standards.',
        leadWith: 'Build psychological safety where high-trust teams do their best work.',
        internalCheck: 'Balance Pisces compassion with Sagittarius perspective so you never shield underperformance at the team’s expense.',
        hardBoundary: 'Refuse toxic dynamics inside your circle; care includes protecting the whole group.',
        closingDirective: 'Set expectations warmly, hold them consistently, and celebrate earned trust.',
      },
      creative_block: {
        headline: 'Reconnect the work to one real person it serves.',
        leadWith: 'Stop optimizing for an abstract crowd; craft directly for someone whose experience matters to you.',
        internalCheck: 'Use Gemini curiosity to sketch three fresh angles and Sagittarius optimism to step past perfection dread.',
        hardBoundary: 'Do not retreat into private shell mode when an early draft feels vulnerable.',
        closingDirective: 'Share one honest piece with a trusted sounding board today.',
      },
      relationship: {
        headline: 'Speak needs aloud instead of testing silently.',
        leadWith: 'Offer steady warmth and make room for real emotional honesty.',
        internalCheck: 'Let internal Gemini articulate the boundary clearly rather than pulling back into quiet armor.',
        hardBoundary: 'Do not keep rescuing someone who refuses accountability.',
        closingDirective: 'Name what creates safety for you and verify concrete reciprocity.',
      },
      collaboration: {
        headline: 'Turn customers and teams into loyal communities.',
        leadWith: 'Own retention, high-trust onboarding, culture, and long-horizon client care.',
        internalCheck: 'Assess collaborators on actual reliability and values alignment—not surface friendliness.',
        hardBoundary: 'Never confuse emotional familiarity with professional competence.',
        closingDirective: 'Structure clear roles so care amplifies performance rather than masking gaps.',
      },
    },
  },
  // 4: Leo Exterior (Aries Core | Cancer, Capricorn Internals)
  {
    provenanceNote:
      'Built strictly on your established Leo proposition ("Individual personhood"—not merely attention), Fixed-Exterior business preference, and 4-sign geometry (Aries Core; Cancer & Capricorn Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Personal branding, executive representation, creative leadership, and unmistakable category authority.',
    operatingSequence: [
      { role: 'Core', signName: 'Aries', verb: 'Ignite', instruction: 'Generate original personal conviction and courageous forward drive.' },
      { role: 'Internal', signName: 'Cancer', verb: 'Bond', instruction: 'Anchor ambition in real human pride, care, and loyalty to your people.' },
      { role: 'Internal', signName: 'Capricorn', verb: 'Fortify', instruction: 'Back visibility with discipline, status-worthy execution, and accountability.' },
      { role: 'Exterior', signName: 'Leo', verb: 'Embody', instruction: 'Stand visibly for unmistakable individual personhood and dignity.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Depends on applause to confirm worth', developed: 'Commands presence from self-authored conviction' },
      { underdeveloped: 'Confuses spectacle with real stature', developed: 'Backs unmistakable identity with Capricorn substance' },
      { underdeveloped: 'Takes critical feedback as a personal slight', developed: 'Separates ego defense from strategic refinement' },
      { underdeveloped: 'Competes for spotlight inside the team', developed: 'Elevates the personhood and pride of everyone around them' },
    ],
    centralRisk: {
      name: 'Recognition Dependency',
      mechanism: 'Leo visibility combined with Cancer sensitivity can tie strategic choices to external validation rather than Capricorn results.',
      counterweights: ['Measure success by real leverage and output before applause', 'Keep one private discipline nobody sees', 'Reward honest dissent inside your inner circle'],
    },
    governingDirective: 'Let undeniable competence anchor your presence; lead by making individual significance visible.',
    situations: {
      negotiation: {
        headline: 'Sell singular identity, prestige, and authoritative ownership.',
        leadWith: 'Show up with unmistakable stature—position yourself and the other party as principals, not commodities.',
        internalCheck: 'Anchor Aries boldness in Capricorn numbers and Cancer intuition about what protects the other party’s pride.',
        hardBoundary: 'Never beg for approval or compete solely on lowest price.',
        closingDirective: 'Frame the deal so both sides walk away proud to put their name on it.',
      },
      leadership: {
        headline: 'Set a bold standard and recognize real individuals.',
        leadWith: 'Take visible accountability at the front and make each contributor’s distinct impact unmistakable.',
        internalCheck: 'Channel internal Capricorn into disciplined systems so leadership never depends on charisma alone.',
        hardBoundary: 'Refuse sycophants; demand candid truth delivered with respect.',
        closingDirective: 'Back bold public commitments with quiet, relentless operational execution.',
      },
      creative_block: {
        headline: 'Strip away imitation and sign your true signature.',
        leadWith: 'Ask what only you can say or build with total conviction—Aries Core thrives on originality.',
        internalCheck: 'Bypass Cancer fear of rejection by committing to Capricorn’s daily output quota.',
        hardBoundary: 'Stop measuring your work against crowd metrics mid-creation.',
        closingDirective: 'Publish one unmistakable piece that carries your real voice.',
      },
      relationship: {
        headline: 'Offer generous warmth without demanding constant pedestal worship.',
        leadWith: 'Honor the other person’s full individuality alongside your own.',
        internalCheck: 'Notice when Cancer vulnerability disguises itself as Leo pride—speak the real feeling plainly.',
        hardBoundary: 'Accept zero disrespect, while keeping ego out of honest repair.',
        closingDirective: 'Celebrate mutual dignity and follow grand gestures with steady everyday loyalty.',
      },
      collaboration: {
        headline: 'Lead brand gravity, executive vision, and flagship positioning.',
        leadWith: 'Serve as the unmistakable face, creative standard-setter, and champion of quality.',
        internalCheck: 'Evaluate partners on earned competence and integrity—not flattery.',
        hardBoundary: 'Never share your name or platform with substandard execution.',
        closingDirective: 'Pair your flagship leadership with disciplined operational partners.',
      },
    },
  },
  // 5: Virgo Exterior (Taurus Core | Leo, Aquarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Virgo proposition ("Practical skills and competence") and 4-sign geometry (Taurus Core; Leo & Aquarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Technical mastery, quality assurance, workflow optimization, and precision advisory.',
    operatingSequence: [
      { role: 'Core', signName: 'Taurus', verb: 'Ground', instruction: 'Anchor every effort in durable, real-world utility and solid craft.' },
      { role: 'Internal', signName: 'Aquarius', verb: 'Systematize', instruction: 'See the structural logic and cleaner architecture beneath the details.' },
      { role: 'Internal', signName: 'Leo', verb: 'Stand', instruction: 'Claim proud ownership of your mastery instead of hiding behind utility.' },
      { role: 'Exterior', signName: 'Virgo', verb: 'Perfect', instruction: 'Deliver demonstrable competence, precision, and clean execution.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Perfectionism blocks shipping', developed: 'Ships cleanly at defined, high-leverage quality bars' },
      { underdeveloped: 'Over-fixes trivial flaws while missing the whole', developed: 'Prioritizes systemic precision that moves real outcomes' },
      { underdeveloped: 'Under-prices mastery out of quiet modesty', developed: 'Commands full value for verified skill and reliability' },
      { underdeveloped: 'Critiques without offering workable paths', developed: 'Pairs every diagnosis with a clean executable remedy' },
    ],
    centralRisk: {
      name: 'Precision Paralysis',
      mechanism: 'Virgo scrutiny combined with Fixed Taurus persistence can polish details indefinitely rather than declaring completion.',
      counterweights: ['Define "done" in writing before starting', 'Allocate 80% effort to structural load-bearing pieces', 'Let internal Leo claim pride in shipped craft'],
    },
    governingDirective: 'Let mastery speak through finished precision—never let perfection sabotage completion.',
    situations: {
      negotiation: {
        headline: 'Sell demonstrated competence and zero-drama reliability.',
        leadWith: 'Diagnose one real flaw or inefficiency upfront and outline clearly how you fix it properly.',
        internalCheck: 'Draw on internal Leo pride and Taurus value-sense so you never underprice high-skill work.',
        hardBoundary: 'Refuse chaotic scope or clients who reject the standards required to do the job right.',
        closingDirective: 'Anchor terms in clear specifications, acceptance criteria, and fair compensation.',
      },
      leadership: {
        headline: 'Raise the floor through clean systems, not micromanagement.',
        leadWith: 'Build checklists, clear craft standards, and observable feedback loops.',
        internalCheck: 'Use Aquarius systems thinking to fix root processes instead of manually rescuing every detail.',
        hardBoundary: 'Do not absorb everyone else’s sloppy execution out of frustration.',
        closingDirective: 'Teach the standard once, audit outcomes, and let owners execute.',
      },
      creative_block: {
        headline: 'Lower the threshold for version one—protect craft in revision.',
        leadWith: 'Treat the first draft as raw clay for Taurus persistence to shape later.',
        internalCheck: 'Set a hard timer so Virgo editing only begins after the entire skeleton exists.',
        hardBoundary: 'Forbid editing sentence one before reaching the final paragraph.',
        closingDirective: 'Complete an imperfect whole today, then apply precision systematically tomorrow.',
      },
      relationship: {
        headline: 'Offer practical care without turning love into a performance audit.',
        leadWith: 'Show devotion through thoughtful attention and dependable follow-through.',
        internalCheck: 'Ask whether a critique genuinely serves connection or merely relieves private anxiety.',
        hardBoundary: 'Hold clear standards for mutual respect without keeping a petty ledger.',
        closingDirective: 'Lead with appreciation first, then state one clear practical request.',
      },
      collaboration: {
        headline: 'Own technical excellence, verification, and operational polish.',
        leadWith: 'Turn raw ambition into reliable, high-craft systems that actually work.',
        internalCheck: 'Vet collaborators on actual demonstrated skill—not buzzwords or surface confidence.',
        hardBoundary: 'Refuse partnerships where quality verification is treated as an afterthought.',
        closingDirective: 'Establish clear acceptance bars before building begins.',
      },
    },
  },
  // 6: Libra Exterior (Gemini Core | Virgo, Pisces Internals) — User's Personal Archetype
  {
    provenanceNote:
      'Preserves your explicit Libra principles ("Social connection", Scales = proper weight, decisive disagreement / "knowing how to take Ls") and 4-sign architecture (Gemini Core; Virgo & Pisces Internals); extended situation protocols are closed-ended syntheses.',
    commercialSpecialization: 'Partnerships, negotiation, client acquisition, diplomacy, and high-trust deal architecture.',
    operatingSequence: [
      { role: 'Core', signName: 'Gemini', verb: 'Discover', instruction: 'Gather intelligence, map angles, and synthesize strategic possibilities.' },
      { role: 'Internal', signName: 'Virgo', verb: 'Examine', instruction: 'Audit the mechanics, expose weak terms, and sharpen exact specifications.' },
      { role: 'Internal', signName: 'Pisces', verb: 'Imagine', instruction: 'Sense the human subtext, emotional resonance, and deeper creative vision.' },
      { role: 'Exterior', signName: 'Libra', verb: 'Compose & Connect', instruction: 'Frame balanced terms, initiate relationships, and secure decisive adoption.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Seeks approval and accommodates excessively', developed: 'Establishes mutual respect and negotiates clear boundaries' },
      { underdeveloped: 'Avoids necessary disagreement to keep surface peace', developed: 'Engages in decisive disagreement—knows how to take Ls' },
      { underdeveloped: 'Delays judgment while weighing endless options', developed: 'Assigns proper weight via the Scales and decides cleanly' },
      { underdeveloped: 'Attempts to please everyone and dilutes access', developed: 'Distributes courtesy freely; reserves private access for proven trust' },
    ],
    centralRisk: {
      name: 'Sophisticated Paralysis',
      mechanism: 'Gemini generates options, Virgo spots flaws, Pisces imagines alternatives, and Libra weighs interpersonal proportion—risking endless refinement without decision.',
      counterweights: ['One single priority at a time', 'A fixed decision deadline', 'A written quality threshold & boundary', 'One completed, shipped result'],
    },
    governingDirective: 'Be gracious in manner, exact in terms, selective in access, just in judgment, and decisive in action.',
    situations: {
      negotiation: {
        headline: 'Lead with social proportion—and be fully ready to walk away.',
        leadWith: 'Open with Libra elegance and mutual value ("what we can create together"), framing clear upside for both sides.',
        internalCheck: 'Bring Virgo’s exact written terms and Gemini’s prepared alternatives before entering the room.',
        hardBoundary: 'Master taking the L: accept a failed deal cleanly rather than trading away core terms to preserve surface warmth.',
        closingDirective: 'State exact terms graciously, pause in silence, and let incompatible deals exit without chase.',
      },
      leadership: {
        headline: 'Initiate as Cardinal Air—balance means proper weight, not equal weight.',
        leadWith: 'Actively architect the social environment, alignments, and clear decision frameworks rather than waiting for consensus.',
        internalCheck: 'Use Gemini synthesis to frame the options, Virgo scrutiny to cut weak paths, and Pisces intuition to read human morale.',
        hardBoundary: 'Never delay a necessary exclusion, confrontation, or cutoff just to look agreeable.',
        closingDirective: 'Weigh the evidence once, issue a measured final ruling, and stand calmly by the outcome.',
      },
      creative_block: {
        headline: 'Break sophisticated paralysis by closing the refinement loop.',
        leadWith: 'Pick ONE priority, set a hard ship deadline, and define the exact "good enough to publish" threshold in writing.',
        internalCheck: 'Let Pisces dream and Gemini explore for a fixed window, then lock Virgo into finishing rather than restarting.',
        hardBoundary: 'Forbid reopening core aesthetic or structural decisions once the deadline clock crosses 75%.',
        closingDirective: 'Deliver the finished piece into real social contact—Libra sharpens fastest through live reception.',
      },
      relationship: {
        headline: 'True harmony sometimes requires clean confrontation.',
        leadWith: 'Stay composed, fair, and gracious—never imitate Aries aggression or Scorpio suspicion to assert yourself.',
        internalCheck: 'Listen to Pisces emotional truth and Virgo factual evidence so you name the actual imbalance accurately.',
        hardBoundary: 'Accept that compatibility cannot be forced; taking an honest L early beats resentful over-accommodation.',
        closingDirective: 'State the boundary clearly once, watch demonstrated behavior over words, and calibrate access accordingly.',
      },
      collaboration: {
        headline: 'Translate deep capabilities into aligned partnerships and adoption.',
        leadWith: 'Own relationship architecture, commercial positioning, diplomacy, and bridging distinct worlds.',
        internalCheck: 'Verify collaborators on real performance and execution evidence—not aesthetic rapport or shared charm.',
        hardBoundary: 'Distribute warmth broadly, but grant equity, trust, and inner-circle access strictly on demonstrated delivery.',
        closingDirective: 'Anchor every partnership in explicit written roles, mutual upside, and clean exit terms.',
      },
    },
  },
  // 7: Scorpio Exterior (Cancer Core | Aries, Libra Internals)
  {
    provenanceNote:
      'Built strictly on your established Scorpio proposition ("In-depth intuition"), Fixed-Exterior business preference, and 4-sign geometry (Cancer Core; Aries & Libra Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Due diligence, investigation, psychological strategy, risk diagnostics, and high-stakes advisory.',
    operatingSequence: [
      { role: 'Core', signName: 'Cancer', verb: 'Sense', instruction: 'Register emotional undercurrents, loyalties, and protective stakes.' },
      { role: 'Internal', signName: 'Aries', verb: 'Cut', instruction: 'Generate fearless internal resolve to confront hidden reality.' },
      { role: 'Internal', signName: 'Libra', verb: 'Weigh', instruction: 'Calibrate strategic timing, leverage, and clean diplomacy.' },
      { role: 'Exterior', signName: 'Scorpio', verb: 'Penetrate', instruction: 'Expose what is truly operating beneath surface appearances.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Confuses suspicion with real intuition', developed: 'Verifies deep insight against concrete observable evidence' },
      { underdeveloped: 'Withholds excessively to maintain control', developed: 'Practices disciplined discretion without self-isolation' },
      { underdeveloped: 'Assumes hidden malice where simple incompetence exists', developed: 'Reads motives accurately with calm Libra proportion' },
      { underdeveloped: 'Uses intensity to intimidate or test people', developed: 'Applies penetrating clarity to unlock transformation' },
    ],
    centralRisk: {
      name: 'Over-Control & Unverified Suspicion',
      mechanism: 'Scorpio depth and Cancer protectiveness can treat every ambiguity as a threat rather than testing hypotheses objectively.',
      counterweights: ['Verify every intuitive hit with two concrete facts', 'Share strategic intent cleanly with proven allies', 'Use Libra fairness to separate caution from paranoia'],
    },
    governingDirective: 'See what others miss, verify it coldly, and act with calm surgical precision.',
    situations: {
      negotiation: {
        headline: 'Sell diagnostic depth—win by knowing the unspoken real lever.',
        leadWith: 'Ask the two incisive questions nobody else noticed, instantly establishing strategic authority.',
        internalCheck: 'Balance Cancer protectiveness with Libra diplomacy so leverage feels magnetic rather than adversarial.',
        hardBoundary: 'Never reveal your full hand prematurely or sign before conducting real due diligence.',
        closingDirective: 'Lock in clear protective clauses while leaving the other party feeling deeply understood.',
      },
      leadership: {
        headline: 'Diagnose root causes and lead fearlessly through crises.',
        leadWith: 'Name the elephant in the room calmly and protect the mission from hidden failure modes.',
        internalCheck: 'Channel internal Aries into decisive clean action once investigation confirms the truth.',
        hardBoundary: 'Refuse secrecy games inside your own core team; demand radical integrity.',
        closingDirective: 'Turn every hard diagnosis into a concrete structural safeguard.',
      },
      creative_block: {
        headline: 'Go deeper into the unspoken truth you’ve been sanitizing.',
        leadWith: 'Drop polite surface drafts and write or build the raw, unvarnished core insight.',
        internalCheck: 'Let internal Aries publish without waiting for invulnerable armor.',
        hardBoundary: 'Stop burying strong work in endless private drafts out of control anxiety.',
        closingDirective: 'Release one razor-sharp piece that speaks directly to hidden reality.',
      },
      relationship: {
        headline: 'Trade silent loyalty tests for honest depth.',
        leadWith: 'Bring fierce loyalty and genuine psychological presence.',
        internalCheck: 'Recognize when Cancer vulnerability triggers Scorpio armor—name the real fear cleanly.',
        hardBoundary: 'Accept zero betrayal, but do not punish someone for unstated expectations.',
        closingDirective: 'Build trust through transparent agreements verified consistently over time.',
      },
      collaboration: {
        headline: 'Anchor due diligence, investigative rigor, and strategic defense.',
        leadWith: 'Serve as the reality-checker who spots structural cracks before capital or reputation is risked.',
        internalCheck: 'Separate intuition from evidence—always back warnings with concrete proof.',
        hardBoundary: 'Never partner with anyone whose words diverge consistently from their incentives.',
        closingDirective: 'Pair your investigative sharpness with strong operational and relational builders.',
      },
    },
  },
  // 8: Sagittarius Exterior (Leo Core | Taurus, Scorpio Internals)
  {
    provenanceNote:
      'Built strictly on your established Sagittarius proposition ("Excitement and optimism") and 4-sign geometry (Leo Core; Taurus & Scorpio Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Growth marketing, market expansion, evangelism, storytelling, and category momentum.',
    operatingSequence: [
      { role: 'Core', signName: 'Leo', verb: 'Believe', instruction: 'Anchor expansion in unmistakable personal conviction and bold vision.' },
      { role: 'Internal', signName: 'Scorpio', verb: 'Verify', instruction: 'Stress-test the opportunity for real depth and hidden risks.' },
      { role: 'Internal', signName: 'Taurus', verb: 'Build', instruction: 'Ground optimism in tangible economics, assets, and repeatable execution.' },
      { role: 'Exterior', signName: 'Sagittarius', verb: 'Expand', instruction: 'Project infectious possibility that draws people into a bigger future.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Sells excitement without execution backing', developed: 'Backs bold vision with Taurus-grade proof and delivery' },
      { underdeveloped: 'Chases the next horizon before harvesting the last', developed: 'Compounds wins by finishing core campaigns first' },
      { underdeveloped: 'Over-promises in moments of peak enthusiasm', developed: 'Sets ambitious targets grounded in Scorpio realism' },
      { underdeveloped: 'Grows restless under routine operational cadence', developed: 'Delegates/systematizes maintenance while driving growth' },
    ],
    centralRisk: {
      name: 'Enthusiasm Outrunning Execution',
      mechanism: 'Sagittarius expansion and Leo confidence can broadcast huge visions faster than Taurus infrastructure can deliver them.',
      counterweights: ['Verify unit mechanics before public announcement', 'Finish one expansion channel before opening two more', 'Audit optimism quarterly with Scorpio honesty'],
    },
    governingDirective: 'Sell a bigger future—and back every bold promise with tangible proof.',
    situations: {
      negotiation: {
        headline: 'Sell upside and momentum—anchor terms in solid floor numbers.',
        leadWith: 'Paint the clear asymmetric upside and expansion path waiting on the other side of agreement.',
        internalCheck: 'Let internal Taurus check real delivery capacity and Scorpio check hidden downside before shaking hands.',
        hardBoundary: 'Never over-commit timelines just to sustain high energy in the room.',
        closingDirective: 'Lock the big vision to a concrete, winnable phase-one proof point.',
      },
      leadership: {
        headline: 'Rally people around a worthy horizon and protect execution space.',
        leadWith: 'Keep the mission expansive, energetic, and unmistakably purposeful.',
        internalCheck: 'Honor your Fixed Leo Core by staying steadfast on the flagship objective instead of chasing every tangent.',
        hardBoundary: 'Do not mistake constant pivoting for strategic expansion.',
        closingDirective: 'Pair every inspiring rally with three concrete Taurus deliverables for the week.',
      },
      creative_block: {
        headline: 'Widen the frame and change environments.',
        leadWith: 'Step out of narrow constraints and reconnect with the grand question that excites you.',
        internalCheck: 'Once energy sparks, immediately channel internal Taurus to capture a tangible artifact.',
        hardBoundary: 'Do not confuse consuming new inspiration with producing your own work.',
        closingDirective: 'Turn one spark into a concrete finished outline before moving on.',
      },
      relationship: {
        headline: 'Bring adventure and generosity without dodging heavy conversations.',
        leadWith: 'Infuse relationships with warmth, humor, and shared growth.',
        internalCheck: 'Engage internal Scorpio honesty and Taurus steadiness when friction needs grounded repair.',
        hardBoundary: 'Refuse stifling control, while staying accountable to promises you freely made.',
        closingDirective: 'Pair shared excitement with dependable everyday presence.',
      },
      collaboration: {
        headline: 'Drive evangelism, growth gravity, and new market openings.',
        leadWith: 'Open doors, attract capital/customers, and energize partners around bold territory.',
        internalCheck: 'Evaluate partners on operational dependability—not merely shared enthusiasm.',
        hardBoundary: 'Avoid teams composed solely of visionaries with no operational backbone.',
        closingDirective: 'Link your expansion engine directly to disciplined execution owners.',
      },
    },
  },
  // 9: Capricorn Exterior (Virgo Core | Gemini, Sagittarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Capricorn proposition ("Long-term planning and execution") and 4-sign geometry (Virgo Core; Gemini & Sagittarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Executive management, financial architecture, institutional strategy, and multi-year execution.',
    operatingSequence: [
      { role: 'Core', signName: 'Virgo', verb: 'Audit', instruction: 'Master the real operational mechanics, unit details, and constraints.' },
      { role: 'Internal', signName: 'Gemini', verb: 'Model', instruction: 'Gather intelligence and evaluate strategic options across scenarios.' },
      { role: 'Internal', signName: 'Sagittarius', verb: 'Scale', instruction: 'Keep the horizon ambitious enough to justify disciplined effort.' },
      { role: 'Exterior', signName: 'Capricorn', verb: 'Execute', instruction: 'Architect long-term milestones and deliver them with authority.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Rigidity and achievement divorced from real purpose', developed: 'Disciplined execution aligned with a worthy long-range aim' },
      { underdeveloped: 'Carries every burden alone out of distrust', developed: 'Builds durable systems and delegates clear ownership' },
      { underdeveloped: 'Treats rest or iteration as wasted time', developed: 'Paces multi-year stamina strategically' },
      { underdeveloped: 'Dismisses unconventional ideas too quickly', developed: 'Tests Gemini/Sagittarius options through disciplined pilots' },
    ],
    centralRisk: {
      name: 'Over-Engineered Rigidity',
      mechanism: 'Capricorn control and Virgo scrutiny can harden into joyless over-management that suppresses internal Gemini/Sagittarius adaptability.',
      counterweights: ['Keep 15% strategic capacity reserved for adaptive pilots', 'Audit whether a goal still matters—not just whether it is on schedule', 'Delegate outcomes, not keystrokes'],
    },
    governingDirective: 'Master the mechanics privately, plan for the decade, and execute cleanly without rigidity.',
    situations: {
      negotiation: {
        headline: 'Sell institutional reliability, roadmap clarity, and long-term ROI.',
        leadWith: 'Present a disciplined execution plan, clear risk governance, and concrete multi-stage milestones.',
        internalCheck: 'Use Gemini flexibility to craft creative deal structures when rigid terms hit a wall.',
        hardBoundary: 'Never commit to unworkable economics or undisciplined timelines.',
        closingDirective: 'Secure formal sign-off with transparent governance and review checkpoints.',
      },
      leadership: {
        headline: 'Build enduring structures that outlast individual heroics.',
        leadWith: 'Define unambiguous long-term objectives, KPIs, and clean accountability lines.',
        internalCheck: 'Let internal Sagittarius communicate *why* the climb matters so teams feel inspired, not merely managed.',
        hardBoundary: 'Refuse vague ownership or moving goalposts.',
        closingDirective: 'Review real metrics relentlessly and reward verifiable execution.',
      },
      creative_block: {
        headline: 'Schedule structured space for unscripted exploration.',
        leadWith: 'Give internal Gemini and Sagittarius a bounded 60-minute sandbox free from ROI scoring.',
        internalCheck: 'Notice when Virgo self-criticism kills promising ideas before they mature.',
        hardBoundary: 'Do not force novel creative breakthroughs using brute-force checklist pressure alone.',
        closingDirective: 'Pick the strongest raw concept from the sandbox and move it onto a real schedule.',
      },
      relationship: {
        headline: 'Show care through reliability—and leave space for warmth.',
        leadWith: 'Demonstrate commitment through steady stewardship and long-term investment.',
        internalCheck: 'Avoid treating personal connection like a project plan; bring Gemini playfulness and Sagittarius warmth.',
        hardBoundary: 'Refuse chronic irresponsibility, while letting trusted people see your human side.',
        closingDirective: 'Protect dedicated, unhurried time together with the same rigor you give work.',
      },
      collaboration: {
        headline: 'Anchor management, financial discipline, and multi-year execution.',
        leadWith: 'Provide the roadmap, governance, and delivery backbone that turns ambition into institutions.',
        internalCheck: 'Assess collaborators on verifiable competence and accountability—not polish alone.',
        hardBoundary: 'Never tie long-term reputation to undisciplined operators.',
        closingDirective: 'Establish clear milestones, review rhythms, and commercial ownership upfront.',
      },
    },
  },
  // 10: Aquarius Exterior (Libra Core | Cancer, Capricorn Internals)
  {
    provenanceNote:
      'Built strictly on your established Aquarius proposition ("Deep intellectual systems thinking"), Fixed-Exterior business preference, and 4-sign geometry (Libra Core; Cancer & Capricorn Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Technology architecture, structural innovation, intelligence platforms, and category-redefining systems.',
    operatingSequence: [
      { role: 'Core', signName: 'Libra', verb: 'Balance', instruction: 'Map relationships, incentives, and structural equilibrium across stakeholders.' },
      { role: 'Internal', signName: 'Cancer', verb: 'Humanize', instruction: 'Remember the lived emotional reality of the people inside the system.' },
      { role: 'Internal', signName: 'Capricorn', verb: 'Operationalize', instruction: 'Anchor novel architecture in commercial viability and real-world deployment.' },
      { role: 'Exterior', signName: 'Aquarius', verb: 'Architect', instruction: 'Reveal how everything connects and design a superior system.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Intellectual detachment from immediate human realities', developed: 'Designs breakthrough systems that genuinely serve real people' },
      { underdeveloped: 'Contrarianism for identity rather than utility', developed: 'Breaks convention strictly where superior architecture wins' },
      { underdeveloped: 'Over-abstracts solutions past practical adoption', developed: 'Translates systems thinking into clean, adoptable products' },
      { underdeveloped: 'Appears aloof when others need clear connection', developed: 'Channels Libra Core grace to build broad intellectual alignment' },
    ],
    centralRisk: {
      name: 'Detached Systems Abstraction',
      mechanism: 'Aquarius conceptual altitude can design brilliant architectures that ignore Cancer human friction or Capricorn commercial adoption steps.',
      counterweights: ['Test every architecture against one real human user weekly', 'Tie innovation directly to one Capricorn business metric', 'Explain systems in plain language before jargon'],
    },
    governingDirective: 'See the whole machine, design for real humans, and build architectures that actually ship.',
    situations: {
      negotiation: {
        headline: 'Sell asymmetric leverage—show how your system improves the entire equation.',
        leadWith: 'Map the hidden bottleneck clearly and present the structural upgrade that multiplies outcomes.',
        internalCheck: 'Use your Libra Core to frame balanced win-win terms and Capricorn to prove commercial ROI.',
        hardBoundary: 'Never dumb down core structural integrity just to match broken legacy habits.',
        closingDirective: 'Anchor agreement on a clean pilot that proves the system’s advantage live.',
      },
      leadership: {
        headline: 'Upgrade the system rather than blaming people inside broken workflows.',
        leadWith: 'Clarify the architecture, incentives, and information flows so teams can operate autonomously.',
        internalCheck: 'Check in with Cancer empathy so restructuring never feels cold or alienating.',
        hardBoundary: 'Refuse political patchwork that preserves fundamentally broken incentives.',
        closingDirective: 'Pair every structural upgrade with clear human onboarding and measurable checkpoints.',
      },
      creative_block: {
        headline: 'Reframe the problem at one level higher—then build one concrete node.',
        leadWith: 'Step back to examine the hidden assumption everyone else accepted unquestioningly.',
        internalCheck: 'Engage Capricorn discipline to ship a working prototype rather than admiring the theory.',
        hardBoundary: 'Do not redesign the entire universe when one focused component solves the bottleneck.',
        closingDirective: 'Build and test one minimal working mechanism today.',
      },
      relationship: {
        headline: 'Stay emotionally present—not merely intellectually perceptive.',
        leadWith: 'Bring honesty, spacious respect for individuality, and genuine Libra fairness.',
        internalCheck: 'Let internal Cancer express warmth directly instead of analyzing feelings from orbit.',
        hardBoundary: 'Protect intellectual autonomy while honoring real emotional commitments.',
        closingDirective: 'Validate the human feeling first before offering structural solutions.',
      },
      collaboration: {
        headline: 'Lead systems architecture, innovation, and intelligence infrastructure.',
        leadWith: 'Design scalable technical, analytical, and strategic foundations that compound.',
        internalCheck: 'Evaluate collaborators on real competence, systems literacy, and follow-through.',
        hardBoundary: 'Avoid environments that punish original thinking to preserve outdated hierarchy.',
        closingDirective: 'Pair your architectural blueprint with dedicated commercial and operational execution.',
      },
    },
  },
  // 11: Pisces Exterior (Scorpio Core | Leo, Aquarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Pisces proposition ("Dreams") and 4-sign geometry (Scorpio Core; Leo & Aquarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Creative direction, atmospheric storytelling, brand mythology, and immersive experiences.',
    operatingSequence: [
      { role: 'Core', signName: 'Scorpio', verb: 'Penetrate', instruction: 'Tap fierce emotional truth, intensity, and underlying human desire.' },
      { role: 'Internal', signName: 'Aquarius', verb: 'Structure', instruction: 'Organize raw imagination into coherent patterns and original frameworks.' },
      { role: 'Internal', signName: 'Leo', verb: 'Claim', instruction: 'Step proudly behind the vision with unmistakable creative authority.' },
      { role: 'Exterior', signName: 'Pisces', verb: 'Enchant', instruction: 'Manifest immersive dreams and alternative realities others can feel.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Imagination drifting without practical grounding', developed: 'Channels vivid dreams into unmistakable finished artifacts' },
      { underdeveloped: 'Absorbs everyone’s mood and loses personal edge', developed: 'Stays deeply empathetic while anchored in Scorpio Core resolve' },
      { underdeveloped: 'Avoids commercial reality around creative work', developed: 'Protects artistic vision with crisp structures and pricing' },
      { underdeveloped: 'Leaves ideas half-formed in ethereal mist', developed: 'Uses Aquarius design and Leo boldness to ship complete worlds' },
    ],
    centralRisk: {
      name: 'Unanchored Drift',
      mechanism: 'Pisces boundless imagination can dissolve timelines and boundaries unless Fixed Scorpio Core resolve and Aquarius structure anchor execution.',
      counterweights: ['Translate every vision into a concrete moodboard/spec within 48 hours', 'Protect deep solitary creation blocks', 'Pair creative direction with firm shipping milestones'],
    },
    governingDirective: 'Let Scorpio depth fuel the dream, Aquarius structure shape it, and finished craft make it real.',
    situations: {
      negotiation: {
        headline: 'Sell transcendent vision—protected by Scorpio steel underneath.',
        leadWith: 'Let the other party *experience* the finished world and emotional transformation you create.',
        internalCheck: 'Lean on your Fixed Scorpio Core and Leo self-respect to hold firm terms without apologizing.',
        hardBoundary: 'Never give away original creative direction or IP on vague "exposure" promises.',
        closingDirective: 'Follow the inspiring vision immediately with crisp written milestones and payment terms.',
      },
      leadership: {
        headline: 'Lead through magnetic creative vision backed by quiet resolve.',
        leadWith: 'Paint the emotional and symbolic destination clearly so every contributor feels the soul of the work.',
        internalCheck: 'Engage internal Aquarius to turn artistic intuition into clear briefs and systems.',
        hardBoundary: 'Refuse muddled expectations; kindness requires clear creative direction.',
        closingDirective: 'Protect your team’s creative sanctuary while holding steady on final quality.',
      },
      creative_block: {
        headline: 'Stop forcing output—immerse deeply, then lock a container.',
        leadWith: 'Feed your senses deliberately (music, imagery, solitude) until Scorpio intensity locks onto one true image.',
        internalCheck: 'Use Aquarius structure to define a small frame—one scene, one artifact—so the ocean becomes buildable.',
        hardBoundary: 'Do not confuse passive daydreaming with active world-building.',
        closingDirective: 'Give the dream a tangible boundary and finish one concrete piece.',
      },
      relationship: {
        headline: 'Love deeply without erasing your own boundaries.',
        leadWith: 'Offer rare emotional resonance, grace, and imaginative presence.',
        internalCheck: 'Trust your Scorpio Core’s radar when something feels off—do not romanticize red flags away.',
        hardBoundary: 'Refuse porous boundaries or one-sided emotional rescuing.',
        closingDirective: 'Name your limits gently and keep your inner sanctuary intact.',
      },
      collaboration: {
        headline: 'Direct vision, atmosphere, storytelling, and emotional resonance.',
        leadWith: 'Transform functional products into unforgettable human experiences.',
        internalCheck: 'Evaluate collaborators on reliability and respect for creative craft—not surface hype.',
        hardBoundary: 'Never dilute your core aesthetic under committee-driven mediocrity.',
        closingDirective: 'Pair your visionary creative direction with structured operational partners.',
      },
    },
  },
];

const MANUAL_CACHE = new Map<number, ArchetypeOperatingManual>();

export function getOperatingManualByExterior(exteriorIndex: number): ArchetypeOperatingManual {
  const e = ((exteriorIndex % 12) + 12) % 12;
  const cached = MANUAL_CACHE.get(e);
  if (cached) return cached;

  const archetype = getArchetypeByExterior(e);
  const seed = EXTERIOR_MANUAL_SEEDS[e];
  const mod = archetype.exterior.modality;

  const situations = {} as Record<SituationId, SituationProtocol>;
  for (const sit of SITUATIONS) {
    situations[sit.id] = {
      situationId: sit.id,
      ...seed.situations[sit.id],
    };
  }

  const manual: ArchetypeOperatingManual = {
    exteriorIndex: e,
    archetype,
    provenanceNote: seed.provenanceNote,
    commercialSpecialization: seed.commercialSpecialization,
    businessOrientationNote: MODALITY_BUSINESS_NOTES[mod],
    modalityBreakdown: MODALITY_PRACTICAL_BREAKDOWN[mod],
    operatingSequence: seed.operatingSequence,
    masteryMatrix: seed.masteryMatrix,
    centralRisk: seed.centralRisk,
    governingDirective: seed.governingDirective,
    situations,
  };

  MANUAL_CACHE.set(e, manual);
  return manual;
}
