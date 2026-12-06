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
    label: 'Making an offer',
    shortLabel: 'Negotiation',
    context: 'Securing terms, pricing, adoption, or agreement without abandoning your leverage.',
  },
  {
    id: 'leadership',
    label: 'Making a decision',
    shortLabel: 'Decisions',
    context: 'Moving from private analysis to clear, accountable commitment.',
  },
  {
    id: 'creative_block',
    label: 'Getting unstuck',
    shortLabel: 'Unblock',
    context: 'Breaking loops of over-refining, scattering, or waiting for ideal conditions.',
  },
  {
    id: 'relationship',
    label: 'Working through a disagreement',
    shortLabel: 'Friction',
    context: 'Handling disagreement, boundary tension, and mismatched expectations cleanly.',
  },
  {
    id: 'collaboration',
    label: 'Working together',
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
      { role: 'Core', signName: 'Sagittarius', verb: 'Aim', instruction: 'Choose an ambitious goal worth the effort.' },
      { role: 'Internal', signName: 'Pisces', verb: 'Sense', instruction: 'Notice what people are feeling but have not said.' },
      { role: 'Internal', signName: 'Virgo', verb: 'Calibrate', instruction: 'Check the logistics and find a first step you can actually take.' },
      { role: 'Exterior', signName: 'Aries', verb: 'Launch', instruction: 'Make the first move.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Acts before confirming the real objective', developed: 'Moves fast on a clearly verified target' },
      { underdeveloped: 'Confuses friction with progress', developed: 'Applies force only at decisive leverage points' },
      { underdeveloped: 'Abandons execution once novelty fades', developed: 'Converts first-strike energy into finished milestones' },
      { underdeveloped: 'Reacts defensively to slow deliberations', developed: 'Sets clear pace without burning essential alliances' },
    ],
    centralRisk: {
      name: 'Moving too soon',
      mechanism: 'Sagittarius ambition and Aries urgency can fire before Virgo verifies mechanics or Pisces reads the room.',
      counterweights: ['One 10-minute Virgo pre-flight check before launching', 'A single measurable finish line', 'Explicit stop-loss threshold before committing force'],
    },
    governingDirective: 'Let vision pick the battle, precision set the footing, and decisive motion close the gap.',
    situations: {
      negotiation: {
        headline: 'Make a clear offer',
        leadWith: 'Explain what you can start today and why timing matters.',
        internalCheck: 'Check the price and what you can deliver.',
        hardBoundary: 'Give the other person a clear decision window.',
        closingDirective: 'Confirm the first milestone and its date.',
      },
      leadership: {
        headline: 'Turn urgency into a plan',
        leadWith: 'Name the priority and take the first step.',
        internalCheck: 'Check who has room to help and what may block them.',
        hardBoundary: 'Keep only one urgent priority at a time.',
        closingDirective: 'Give the next step an owner and deadline.',
      },
      creative_block: {
        headline: 'Make a rough first version',
        leadWith: 'Set a 25-minute timer and start.',
        internalCheck: 'Save criticism for after you have something to review.',
        hardBoundary: 'Start with what you know today.',
        closingDirective: 'Ask someone to try it, then revise.',
      },
      relationship: {
        headline: 'Say what you need',
        leadWith: 'State what you want in one sentence.',
        internalCheck: 'Ask what is at stake for the other person.',
        hardBoundary: 'Pause if the conversation turns personal.',
        closingDirective: 'Agree on one change you can both make.',
      },
      collaboration: {
        headline: 'Bring someone in to finish',
        leadWith: 'Offer to start work that has stalled.',
        internalCheck: 'Check who can carry it through once it is moving.',
        hardBoundary: 'Agree on what counts as finished.',
        closingDirective: 'Hand over a written next step and due date.',
      },
    },
  },
  // 1: Taurus Exterior (Capricorn Core | Aries, Libra Internals)
  {
    provenanceNote:
      'Built strictly on your established Taurus proposition ("Tangibility, processes and results"), Fixed-Exterior business preference, and 4-sign geometry (Capricorn Core; Aries & Libra Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Operations, tangible assets, reliable production, and durable product quality.',
    operatingSequence: [
      { role: 'Core', signName: 'Capricorn', verb: 'Architect', instruction: 'Choose a goal you can build toward over time.' },
      { role: 'Internal', signName: 'Aries', verb: 'Drive', instruction: 'Name the first action that will get it moving.' },
      { role: 'Internal', signName: 'Libra', verb: 'Weigh', instruction: 'Ask who needs to be involved and how it affects them.' },
      { role: 'Exterior', signName: 'Taurus', verb: 'Materialize', instruction: 'Turn the plan into work you can show.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Defends outdated routines past their usefulness', developed: 'Upgrades processes the moment results plateau' },
      { underdeveloped: 'Equates slowness with thoroughness', developed: 'Combines steady pacing with decisive Cardinal initiation' },
      { underdeveloped: 'Holds onto comfort over strategic growth', developed: 'Builds durable assets that compound over time' },
      { underdeveloped: 'Dismisses abstract strategy too early', developed: 'Tests new ideas rapidly against tangible proof' },
    ],
    centralRisk: {
      name: 'Sticking with an old plan',
      mechanism: 'Taurus attachment to proven grooves can resist necessary structural resets even after Capricorn sees the metric slipping.',
      counterweights: ['Quarterly process audit tied to hard output metrics', 'Scheduled Aries pilot experiments', 'Explicit sunset rule for underperforming workflows'],
    },
    governingDirective: 'Build what endures, prove it with measurable results, and prune what stops working.',
    situations: {
      negotiation: {
        headline: 'Show what already works',
        leadWith: 'Bring a sample or a result you can verify.',
        internalCheck: 'Check the costs and effort behind the offer.',
        hardBoundary: 'Set the price and scope in writing.',
        closingDirective: 'Ask for a small first commitment.',
      },
      leadership: {
        headline: 'Turn a decision into a routine',
        leadWith: 'Choose a step the team can repeat reliably.',
        internalCheck: 'Check whether the old approach still fits.',
        hardBoundary: 'Give new ideas a fair, bounded trial.',
        closingDirective: 'Name who will do the work and when you will review it.',
      },
      creative_block: {
        headline: 'Work with what you have',
        leadWith: 'Make something small using materials already at hand.',
        internalCheck: 'Ask which constraint is actually slowing you down.',
        hardBoundary: 'Keep the trial easy to undo.',
        closingDirective: 'Test one change and record the result.',
      },
      relationship: {
        headline: 'Show care through follow-through',
        leadWith: 'Offer one practical way to help.',
        internalCheck: 'Check how the other person would like to be supported.',
        hardBoundary: 'Say clearly what you can commit to.',
        closingDirective: 'Choose one thing you will do this week.',
      },
      collaboration: {
        headline: 'Give shared work a steady rhythm',
        leadWith: 'Offer a process others can repeat.',
        internalCheck: 'Check whether it reduces effort for the team.',
        hardBoundary: 'Agree on who maintains it.',
        closingDirective: 'Pick a result that will tell you whether it works.',
      },
    },
  },
  // 2: Gemini Exterior (Aquarius Core | Taurus, Scorpio Internals)
  {
    provenanceNote:
      'Built strictly on your established Gemini proposition ("Information and data") and 4-sign geometry (Aquarius Core; Taurus & Scorpio Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Information products, research synthesis, media, communications, and intelligence briefings.',
    operatingSequence: [
      { role: 'Core', signName: 'Aquarius', verb: 'Abstract', instruction: 'Look at how the pieces fit together.' },
      { role: 'Internal', signName: 'Scorpio', verb: 'Probe', instruction: 'Check the facts and the resources you can count on.' },
      { role: 'Internal', signName: 'Taurus', verb: 'Ground', instruction: 'Ask what is driving the situation beneath the surface.' },
      { role: 'Exterior', signName: 'Gemini', verb: 'Transmit', instruction: 'Explain the finding in words someone can act on.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Broadcasts scattered trivia without application', developed: 'Distills high-signal intelligence that drives decisions' },
      { underdeveloped: 'Skims across topics to avoid deep commitment', developed: 'Connects deep research across fields with rigor' },
      { underdeveloped: 'Confuses clever phrasing with real substance', developed: 'Backs every framing with verified evidence and depth' },
      { underdeveloped: 'Changes positions depending on the audience', developed: 'Adapts language while preserving core conviction' },
    ],
    centralRisk: {
      name: 'Spreading your attention too thin',
      mechanism: 'Gemini curiosity and Aquarius abstraction can open ten intellectual threads without Taurus grounding them into one shipped asset.',
      counterweights: ['Cap active research threads to two', 'Require one concrete decision or takeaway per brief', 'Verify assumptions with Scorpio depth before publishing'],
    },
    governingDirective: 'Synthesize deep patterns, verify what is real, and deliver clarity people can act on immediately.',
    situations: {
      negotiation: {
        headline: 'Make the trade-off clear',
        leadWith: 'Show the one fact most relevant to the offer.',
        internalCheck: 'Check the source and test the weak assumption.',
        hardBoundary: 'Keep options to a manageable number.',
        closingDirective: 'Summarize the decision and send a written recap.',
      },
      leadership: {
        headline: 'Give everyone the same facts',
        leadWith: 'Put the decision and key facts in one place.',
        internalCheck: 'Ask what information is still missing.',
        hardBoundary: 'Set a time to decide with what you have.',
        closingDirective: 'Name the owner and share the outcome.',
      },
      creative_block: {
        headline: 'Use what you already know',
        leadWith: 'Pick one question and review your notes.',
        internalCheck: 'Set aside inputs that do not answer it.',
        hardBoundary: 'Put a time limit on research.',
        closingDirective: 'Turn one finding into something you can show.',
      },
      relationship: {
        headline: 'Leave room for feelings',
        leadWith: 'Say what you noticed in plain language.',
        internalCheck: 'Ask how the situation felt to the other person.',
        hardBoundary: 'Let each person finish before responding.',
        closingDirective: 'Reflect back one thing you heard and check it.',
      },
      collaboration: {
        headline: 'Make useful knowledge easy to find',
        leadWith: 'Connect people to the information they need.',
        internalCheck: 'Check what must be verified or kept private.',
        hardBoundary: 'Keep one shared source for decisions.',
        closingDirective: 'Deliver a short brief with a specific next step.',
      },
    },
  },
  // 3: Cancer Exterior (Pisces Core | Gemini, Sagittarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Cancer proposition ("Emotional bonds") and 4-sign geometry (Pisces Core; Gemini & Sagittarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Community architecture, hospitality, client retention, trust-driven brands, and care ecosystems.',
    operatingSequence: [
      { role: 'Core', signName: 'Pisces', verb: 'Feel', instruction: 'Picture a better outcome for the people involved.' },
      { role: 'Internal', signName: 'Gemini', verb: 'Observe', instruction: 'Gather the facts before you decide what someone needs.' },
      { role: 'Internal', signName: 'Sagittarius', verb: 'Expand', instruction: 'Check what you can keep doing without burning out.' },
      { role: 'Exterior', signName: 'Cancer', verb: 'Anchor', instruction: 'Offer care in a way people can rely on.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Lets attachment override sober judgment', developed: 'Combines deep care with clear, objective standards' },
      { underdeveloped: 'Withdraws defensively when hurt or challenged', developed: 'Addresses breaches directly while protecting dignity' },
      { underdeveloped: 'Over-invests in unreciprocated loyalties', developed: 'Reserves inner-circle belonging for proven reciprocity' },
      { underdeveloped: 'Clings to familiar past comfort', developed: 'Builds safe foundations that support bold growth' },
    ],
    centralRisk: {
      name: 'Protecting someone at your own expense',
      mechanism: 'Cancer loyalty and Pisces empathy can excuse poor behavior or delay necessary exits long after Gemini has spotted the warning signs.',
      counterweights: ['Separate warmth from automatic access', 'Audit relationships by demonstrated reciprocity', 'State clear boundaries early before resentment hardens'],
    },
    governingDirective: 'Build real belonging without surrendering discernment; protect what is worthy, release what drains.',
    situations: {
      negotiation: {
        headline: 'Build trust with clear terms',
        leadWith: 'Show how you would support the person after the deal.',
        internalCheck: 'Check whether you can provide that support reliably.',
        hardBoundary: 'Put the limits and response times in writing.',
        closingDirective: 'Agree on a first step that is easy to review.',
      },
      leadership: {
        headline: 'Look after people and the work',
        leadWith: 'Name the standard and explain why it matters.',
        internalCheck: 'Ask who needs help meeting it.',
        hardBoundary: 'Apply the same standard to everyone.',
        closingDirective: 'Check in with one person and agree what needs to change.',
      },
      creative_block: {
        headline: 'Start with one person',
        leadWith: 'Picture a person the work could help.',
        internalCheck: 'Ask what would actually make their day easier.',
        hardBoundary: 'Keep the first version focused on that need.',
        closingDirective: 'Show them a draft and ask one clear question.',
      },
      relationship: {
        headline: 'Say what would help',
        leadWith: 'Share what you need directly.',
        internalCheck: 'Check whether you are reading an intention into a silence.',
        hardBoundary: 'Pause if either person needs time to settle.',
        closingDirective: 'Agree when you will talk again.',
      },
      collaboration: {
        headline: 'Build a place people can return to',
        leadWith: 'Make it easy for people to take part.',
        internalCheck: 'Check whose needs have been missed.',
        hardBoundary: 'Be clear about what support you can offer.',
        closingDirective: 'Create one repeatable way to welcome or follow up.',
      },
    },
  },
  // 4: Leo Exterior (Aries Core | Cancer, Capricorn Internals)
  {
    provenanceNote:
      'Built strictly on your established Leo proposition ("Individual personhood"—not merely attention), Fixed-Exterior business preference, and 4-sign geometry (Aries Core; Cancer & Capricorn Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Personal branding, executive representation, creative leadership, and unmistakable category authority.',
    operatingSequence: [
      { role: 'Core', signName: 'Aries', verb: 'Ignite', instruction: 'Choose something worth doing on your own terms.' },
      { role: 'Internal', signName: 'Cancer', verb: 'Bond', instruction: 'Notice who needs support and who might get overlooked.' },
      { role: 'Internal', signName: 'Capricorn', verb: 'Fortify', instruction: 'Work out the steps and what each one will take.' },
      { role: 'Exterior', signName: 'Leo', verb: 'Embody', instruction: 'Show your point of view and give others room to show theirs.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Depends on applause to confirm worth', developed: 'Commands presence from self-authored conviction' },
      { underdeveloped: 'Confuses spectacle with real stature', developed: 'Backs unmistakable identity with Capricorn substance' },
      { underdeveloped: 'Takes critical feedback as a personal slight', developed: 'Separates ego defense from strategic refinement' },
      { underdeveloped: 'Competes for spotlight inside the team', developed: 'Elevates the personhood and pride of everyone around them' },
    ],
    centralRisk: {
      name: 'Depending on recognition',
      mechanism: 'Leo visibility combined with Cancer sensitivity can tie strategic choices to external validation rather than Capricorn results.',
      counterweights: ['Measure success by real leverage and output before applause', 'Keep one private discipline nobody sees', 'Reward honest dissent inside your inner circle'],
    },
    governingDirective: 'Let undeniable competence anchor your presence; lead by making individual significance visible.',
    situations: {
      negotiation: {
        headline: 'Show what makes the work yours',
        leadWith: 'Lead with a concrete example of your contribution.',
        internalCheck: 'Check what the other person values in it.',
        hardBoundary: 'Agree on credit and ownership before delivery.',
        closingDirective: 'Put the outcome and terms in writing.',
      },
      leadership: {
        headline: 'Set a standard people can see',
        leadWith: 'Show what a good result looks like.',
        internalCheck: 'Name people who have helped reach that standard.',
        hardBoundary: 'Make the standard apply to you as well.',
        closingDirective: 'Give someone room to own the next step.',
      },
      creative_block: {
        headline: 'Make the choice that feels like yours',
        leadWith: 'Pick one detail you are willing to stand behind.',
        internalCheck: 'Ask where you are copying a choice that feels safe.',
        hardBoundary: 'Give yourself a deadline to decide.',
        closingDirective: 'Finish a version that shows your point of view.',
      },
      relationship: {
        headline: 'Offer warmth and ask directly',
        leadWith: 'Tell the person what you appreciate about them.',
        internalCheck: 'Check whether you are waiting for reassurance you have not asked for.',
        hardBoundary: 'Allow the other person room to respond.',
        closingDirective: 'Ask for one thing you would value.',
      },
      collaboration: {
        headline: 'Give the work a clear point of view',
        leadWith: 'Explain what the group wants to be known for.',
        internalCheck: 'Check whether the direction fits the people doing the work.',
        hardBoundary: 'Share credit and make ownership clear.',
        closingDirective: 'Write down the standard the team will use.',
      },
    },
  },
  // 5: Virgo Exterior (Taurus Core | Leo, Aquarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Virgo proposition ("Practical skills and competence") and 4-sign geometry (Taurus Core; Leo & Aquarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Technical mastery, quality assurance, workflow optimization, and precision advisory.',
    operatingSequence: [
      { role: 'Core', signName: 'Taurus', verb: 'Ground', instruction: 'Start with a result people can use.' },
      { role: 'Internal', signName: 'Aquarius', verb: 'Systematize', instruction: 'Choose what you will do first to make it happen.' },
      { role: 'Internal', signName: 'Leo', verb: 'Stand', instruction: 'See how your change affects the rest of the process.' },
      { role: 'Exterior', signName: 'Virgo', verb: 'Perfect', instruction: 'Finish the work and check that it holds up.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Perfectionism blocks shipping', developed: 'Ships cleanly at defined, high-leverage quality bars' },
      { underdeveloped: 'Over-fixes trivial flaws while missing the whole', developed: 'Prioritizes systemic precision that moves real outcomes' },
      { underdeveloped: 'Under-prices mastery out of quiet modesty', developed: 'Commands full value for verified skill and reliability' },
      { underdeveloped: 'Critiques without offering workable paths', developed: 'Pairs every diagnosis with a clean executable remedy' },
    ],
    centralRisk: {
      name: 'Getting stuck on details',
      mechanism: 'Virgo scrutiny combined with Fixed Taurus persistence can polish details indefinitely rather than declaring completion.',
      counterweights: ['Define "done" in writing before starting', 'Allocate 80% effort to structural load-bearing pieces', 'Let internal Leo claim pride in shipped craft'],
    },
    governingDirective: 'Let mastery speak through finished precision—never let perfection sabotage completion.',
    situations: {
      negotiation: {
        headline: 'Show that you can do the work',
        leadWith: 'Bring a sample that shows how you solve the problem.',
        internalCheck: 'Check the work, time, and risks before quoting.',
        hardBoundary: 'Agree on what the client can reasonably expect.',
        closingDirective: 'Define the first deliverable and how it will be reviewed.',
      },
      leadership: {
        headline: 'Improve the process people use',
        leadWith: 'Find the error or delay that keeps repeating.',
        internalCheck: 'Ask the people doing the work where it starts.',
        hardBoundary: 'Let them choose how to meet a clear standard.',
        closingDirective: 'Test one change and check whether the problem improves.',
      },
      creative_block: {
        headline: 'Finish a version you can review',
        leadWith: 'Give the first draft a smaller scope.',
        internalCheck: 'Separate checks that matter now from later refinements.',
        hardBoundary: 'Set a time to stop editing.',
        closingDirective: 'Share the draft and improve it with feedback.',
      },
      relationship: {
        headline: 'Ask what kind of help is wanted',
        leadWith: 'Offer one practical thing you can do.',
        internalCheck: 'Check whether the person wants help or room to talk.',
        hardBoundary: 'Give advice when it is welcome.',
        closingDirective: 'Agree on one way to support them.',
      },
      collaboration: {
        headline: 'Make good work easier to repeat',
        leadWith: 'Choose a part of the process that needs a clear standard.',
        internalCheck: 'Check where existing handoffs fail.',
        hardBoundary: 'Keep checks proportional to the risk.',
        closingDirective: 'Document one check another person can use.',
      },
    },
  },
  // 6: Libra Exterior (Gemini Core | Virgo, Pisces Internals) — User's Personal Archetype
  {
    provenanceNote:
      'Preserves your explicit Libra principles ("Social connection", Scales = proper weight, decisive disagreement / "knowing how to take Ls") and 4-sign architecture (Gemini Core; Virgo & Pisces Internals); extended situation protocols are closed-ended syntheses.',
    commercialSpecialization: 'Partnerships, negotiation, client acquisition, diplomacy, and high-trust deal architecture.',
    operatingSequence: [
      { role: 'Core', signName: 'Gemini', verb: 'Discover', instruction: 'Gather the facts and look at the question from more than one angle.' },
      { role: 'Internal', signName: 'Virgo', verb: 'Examine', instruction: 'Check the terms and look for weak spots.' },
      { role: 'Internal', signName: 'Pisces', verb: 'Imagine', instruction: 'Notice the feelings and unspoken needs involved.' },
      { role: 'Exterior', signName: 'Libra', verb: 'Compose & Connect', instruction: 'Bring people together around terms they can act on.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Seeks approval and accommodates excessively', developed: 'Establishes mutual respect and negotiates clear boundaries' },
      { underdeveloped: 'Avoids necessary disagreement to keep surface peace', developed: 'Engages in decisive disagreement—knows how to take Ls' },
      { underdeveloped: 'Delays judgment while weighing endless options', developed: 'Assigns proper weight via the Scales and decides cleanly' },
      { underdeveloped: 'Attempts to please everyone and dilutes access', developed: 'Distributes courtesy freely; reserves private access for proven trust' },
    ],
    centralRisk: {
      name: 'Refining past the point of deciding',
      mechanism: 'Gemini generates options, Virgo spots flaws, Pisces imagines alternatives, and Libra weighs interpersonal proportion—risking endless refinement without decision.',
      counterweights: ['One single priority at a time', 'A fixed decision deadline', 'A written quality threshold & boundary', 'One completed, shipped result'],
    },
    governingDirective: 'Be gracious in manner, exact in terms, selective in access, just in judgment, and decisive in action.',
    situations: {
      negotiation: {
        headline: 'Be friendly and clear about terms',
        leadWith: 'Name what both sides can gain.',
        internalCheck: 'Check that the outcome works for you too.',
        hardBoundary: 'Know which terms would make you walk away.',
        closingDirective: 'Ask for a clear decision by an agreed date.',
      },
      leadership: {
        headline: 'Weigh the evidence and decide',
        leadWith: 'Name the decision and the criteria that matter.',
        internalCheck: 'Listen to concerns and check which are supported.',
        hardBoundary: 'Give evidence the weight it deserves.',
        closingDirective: 'Make the call and explain what tipped the balance.',
      },
      creative_block: {
        headline: 'Stop refining and share a draft',
        leadWith: 'Pick a version that communicates the idea.',
        internalCheck: 'Ask which change would improve understanding.',
        hardBoundary: 'Give yourself one final editing window.',
        closingDirective: 'Show the draft to someone and ask what they understood.',
      },
      relationship: {
        headline: 'Disagree clearly and kindly',
        leadWith: 'Say what happened and why it mattered to you.',
        internalCheck: 'Ask what the other person understood.',
        hardBoundary: 'State what you need to change for trust to hold.',
        closingDirective: 'Agree on a next step and check back.',
      },
      collaboration: {
        headline: 'Build a partnership with clear roles',
        leadWith: 'Explain what each side can contribute.',
        internalCheck: 'Check whether their skills and commitments hold up in practice.',
        hardBoundary: 'Say who gets access, credit, and decision rights.',
        closingDirective: 'Start with a specific agreement you can review.',
      },
    },
  },
  // 7: Scorpio Exterior (Cancer Core | Aries, Libra Internals)
  {
    provenanceNote:
      'Built strictly on your established Scorpio proposition ("In-depth intuition"), Fixed-Exterior business preference, and 4-sign geometry (Cancer Core; Aries & Libra Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Due diligence, investigation, psychological strategy, risk diagnostics, and high-stakes advisory.',
    operatingSequence: [
      { role: 'Core', signName: 'Cancer', verb: 'Sense', instruction: 'Ask what needs protecting and why.' },
      { role: 'Internal', signName: 'Aries', verb: 'Cut', instruction: 'Keep your attention on evidence you can check.' },
      { role: 'Internal', signName: 'Libra', verb: 'Weigh', instruction: 'Notice where pride or reputation might change your judgment.' },
      { role: 'Exterior', signName: 'Scorpio', verb: 'Penetrate', instruction: 'Act on the cause you can verify.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Confuses suspicion with real intuition', developed: 'Verifies deep insight against concrete observable evidence' },
      { underdeveloped: 'Withholds excessively to maintain control', developed: 'Practices disciplined discretion without self-isolation' },
      { underdeveloped: 'Assumes hidden malice where simple incompetence exists', developed: 'Reads motives accurately with calm Libra proportion' },
      { underdeveloped: 'Uses intensity to intimidate or test people', developed: 'Applies penetrating clarity to unlock transformation' },
    ],
    centralRisk: {
      name: 'Assuming motives you cannot verify',
      mechanism: 'Scorpio depth and Cancer protectiveness can treat every ambiguity as a threat rather than testing hypotheses objectively.',
      counterweights: ['Verify every intuitive hit with two concrete facts', 'Share strategic intent cleanly with proven allies', 'Use Libra fairness to separate caution from paranoia'],
    },
    governingDirective: 'See what others miss, verify it coldly, and act with calm surgical precision.',
    situations: {
      negotiation: {
        headline: 'Find the issue behind the offer',
        leadWith: 'Ask what would make the agreement worthwhile.',
        internalCheck: 'Check your reading of motives against evidence.',
        hardBoundary: 'Share only what the discussion needs.',
        closingDirective: 'Make a clear offer and see how they respond.',
      },
      leadership: {
        headline: 'Find the cause before acting',
        leadWith: 'Name the problem that needs attention now.',
        internalCheck: 'Check which explanation fits what you can verify.',
        hardBoundary: 'Share enough information for people to act safely.',
        closingDirective: 'Give the next step an owner and a review point.',
      },
      creative_block: {
        headline: 'Work on what you have been avoiding',
        leadWith: 'Write down the uncomfortable question.',
        internalCheck: 'Check what you know and what you suspect.',
        hardBoundary: 'Choose a small test before committing.',
        closingDirective: 'Make one change that can confirm or challenge your hunch.',
      },
      relationship: {
        headline: 'Ask instead of testing loyalty',
        leadWith: 'Say what has made you unsure.',
        internalCheck: 'Check your interpretation against what the person says.',
        hardBoundary: 'Keep boundaries clear and avoid secret tests.',
        closingDirective: 'Agree what would rebuild trust over time.',
      },
      collaboration: {
        headline: 'Verify the risks together',
        leadWith: 'Offer to look closely at what could go wrong.',
        internalCheck: 'Ask for evidence that can be checked.',
        hardBoundary: 'Agree who needs to see sensitive information.',
        closingDirective: 'Share one risk and a practical way to reduce it.',
      },
    },
  },
  // 8: Sagittarius Exterior (Leo Core | Taurus, Scorpio Internals)
  {
    provenanceNote:
      'Built strictly on your established Sagittarius proposition ("Excitement and optimism") and 4-sign geometry (Leo Core; Taurus & Scorpio Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Growth marketing, market expansion, evangelism, storytelling, and category momentum.',
    operatingSequence: [
      { role: 'Core', signName: 'Leo', verb: 'Believe', instruction: 'Choose an idea with room to grow.' },
      { role: 'Internal', signName: 'Scorpio', verb: 'Verify', instruction: 'Check that people have a way to make it real.' },
      { role: 'Internal', signName: 'Taurus', verb: 'Build', instruction: 'Notice how the opportunity could help people feel included.' },
      { role: 'Exterior', signName: 'Sagittarius', verb: 'Expand', instruction: 'Invite people into a first step they can try.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Sells excitement without execution backing', developed: 'Backs bold vision with Taurus-grade proof and delivery' },
      { underdeveloped: 'Chases the next horizon before harvesting the last', developed: 'Compounds wins by finishing core campaigns first' },
      { underdeveloped: 'Over-promises in moments of peak enthusiasm', developed: 'Sets ambitious targets grounded in Scorpio realism' },
      { underdeveloped: 'Grows restless under routine operational cadence', developed: 'Delegates/systematizes maintenance while driving growth' },
    ],
    centralRisk: {
      name: 'Promising more than you can finish',
      mechanism: 'Sagittarius expansion and Leo confidence can broadcast huge visions faster than Taurus infrastructure can deliver them.',
      counterweights: ['Verify unit mechanics before public announcement', 'Finish one expansion channel before opening two more', 'Audit optimism quarterly with Scorpio honesty'],
    },
    governingDirective: 'Sell a bigger future—and back every bold promise with tangible proof.',
    situations: {
      negotiation: {
        headline: 'Show the upside and the numbers',
        leadWith: 'Explain what is possible if the idea works.',
        internalCheck: 'Check the costs and the smallest viable result.',
        hardBoundary: 'Keep the promise within your ability to deliver.',
        closingDirective: 'Agree on a first milestone that can prove the idea.',
      },
      leadership: {
        headline: 'Connect the goal to the next step',
        leadWith: 'Explain why the goal is worth pursuing.',
        internalCheck: 'Check what the team can realistically take on.',
        hardBoundary: 'Protect time to finish what has already started.',
        closingDirective: 'Name the first result that would show progress.',
      },
      creative_block: {
        headline: 'Change the frame',
        leadWith: 'Look at the problem from a different place or through a different example.',
        internalCheck: 'Keep the parts that are grounded in evidence.',
        hardBoundary: 'Pick one idea to develop before chasing another.',
        closingDirective: 'Try a quick version and see what you learn.',
      },
      relationship: {
        headline: 'Make room for the hard conversation',
        leadWith: 'Bring warmth and say what needs to be discussed.',
        internalCheck: 'Ask what the other person has been carrying.',
        hardBoundary: 'Let the difficult point get a full answer.',
        closingDirective: 'Agree how you will follow up.',
      },
      collaboration: {
        headline: 'Open a door the team can walk through',
        leadWith: 'Share a new audience or opportunity worth exploring.',
        internalCheck: 'Check who can deliver if it gains traction.',
        hardBoundary: 'Limit the first commitment to what the team can handle.',
        closingDirective: 'Run a pilot that can show real demand.',
      },
    },
  },
  // 9: Capricorn Exterior (Virgo Core | Gemini, Sagittarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Capricorn proposition ("Long-term planning and execution") and 4-sign geometry (Virgo Core; Gemini & Sagittarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Executive management, financial architecture, institutional strategy, and multi-year execution.',
    operatingSequence: [
      { role: 'Core', signName: 'Virgo', verb: 'Audit', instruction: 'Check the details and work out what the task really takes.' },
      { role: 'Internal', signName: 'Gemini', verb: 'Model', instruction: 'Choose the next decision you need to make.' },
      { role: 'Internal', signName: 'Sagittarius', verb: 'Scale', instruction: 'Listen for the people or needs your plan misses.' },
      { role: 'Exterior', signName: 'Capricorn', verb: 'Execute', instruction: 'Turn the plan into milestones someone can own.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Rigidity and achievement divorced from real purpose', developed: 'Disciplined execution aligned with a worthy long-range aim' },
      { underdeveloped: 'Carries every burden alone out of distrust', developed: 'Builds durable systems and delegates clear ownership' },
      { underdeveloped: 'Treats rest or iteration as wasted time', developed: 'Paces multi-year stamina strategically' },
      { underdeveloped: 'Dismisses unconventional ideas too quickly', developed: 'Tests Gemini/Sagittarius options through disciplined pilots' },
    ],
    centralRisk: {
      name: 'Making the plan too rigid',
      mechanism: 'Capricorn control and Virgo scrutiny can harden into joyless over-management that suppresses internal Gemini/Sagittarius adaptability.',
      counterweights: ['Keep 15% strategic capacity reserved for adaptive pilots', 'Audit whether a goal still matters—not just whether it is on schedule', 'Delegate outcomes, not keystrokes'],
    },
    governingDirective: 'Master the mechanics privately, plan for the decade, and execute cleanly without rigidity.',
    situations: {
      negotiation: {
        headline: 'Show how the plan holds up',
        leadWith: 'Present the steps, timing, and expected return.',
        internalCheck: 'Check the assumptions that could change the outcome.',
        hardBoundary: 'Name what varies and what you can commit to.',
        closingDirective: 'Agree on a milestone and how it will be measured.',
      },
      leadership: {
        headline: 'Build a process that can be handed over',
        leadWith: 'Make responsibilities and decisions clear.',
        internalCheck: 'Ask where the plan relies on one person doing everything.',
        hardBoundary: 'Leave room to adapt if the evidence changes.',
        closingDirective: 'Document one process someone else can run.',
      },
      creative_block: {
        headline: 'Give exploration time on the calendar',
        leadWith: 'Set aside a short block to try something different.',
        internalCheck: 'Ask which rules the draft still needs to meet.',
        hardBoundary: 'Let the experiment stay small and reversible.',
        closingDirective: 'Choose what to bring back into the plan.',
      },
      relationship: {
        headline: 'Show up with time and attention',
        leadWith: 'Offer a clear commitment you can keep.',
        internalCheck: 'Ask how the other person would like to spend that time.',
        hardBoundary: 'Leave space for a change of plan.',
        closingDirective: 'Choose a specific time to reconnect.',
      },
      collaboration: {
        headline: 'Turn a long plan into shared work',
        leadWith: 'Set a direction people can act on now.',
        internalCheck: 'Check resources and ownership at each step.',
        hardBoundary: 'Agree when the plan can be revised.',
        closingDirective: 'Start with one delivery date and an owner.',
      },
    },
  },
  // 10: Aquarius Exterior (Libra Core | Cancer, Capricorn Internals)
  {
    provenanceNote:
      'Built strictly on your established Aquarius proposition ("Deep intellectual systems thinking"), Fixed-Exterior business preference, and 4-sign geometry (Libra Core; Cancer & Capricorn Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Technology architecture, structural innovation, intelligence platforms, and category-redefining systems.',
    operatingSequence: [
      { role: 'Core', signName: 'Libra', verb: 'Balance', instruction: 'Bring people or ideas together around a shared goal.' },
      { role: 'Internal', signName: 'Cancer', verb: 'Humanize', instruction: 'Check what resources the plan depends on.' },
      { role: 'Internal', signName: 'Capricorn', verb: 'Operationalize', instruction: 'Look closely at the risks and motives involved.' },
      { role: 'Exterior', signName: 'Aquarius', verb: 'Architect', instruction: 'Build a system that helps people do the work.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Intellectual detachment from immediate human realities', developed: 'Designs breakthrough systems that genuinely serve real people' },
      { underdeveloped: 'Contrarianism for identity rather than utility', developed: 'Breaks convention strictly where superior architecture wins' },
      { underdeveloped: 'Over-abstracts solutions past practical adoption', developed: 'Translates systems thinking into clean, adoptable products' },
      { underdeveloped: 'Appears aloof when others need clear connection', developed: 'Channels Libra Core grace to build broad intellectual alignment' },
    ],
    centralRisk: {
      name: 'Designing without asking users',
      mechanism: 'Aquarius conceptual altitude can design brilliant architectures that ignore Cancer human friction or Capricorn commercial adoption steps.',
      counterweights: ['Test every architecture against one real human user weekly', 'Tie innovation directly to one Capricorn business metric', 'Explain systems in plain language before jargon'],
    },
    governingDirective: 'See the whole machine, design for real humans, and build architectures that actually ship.',
    situations: {
      negotiation: {
        headline: 'Show what improves for everyone',
        leadWith: 'Explain how the proposed change affects the whole process.',
        internalCheck: 'Test the claim with someone who uses the system.',
        hardBoundary: 'Define what the offer includes.',
        closingDirective: 'Show one measurable improvement you can deliver.',
      },
      leadership: {
        headline: 'Fix what makes good work hard',
        leadWith: 'Find the part of the process that keeps causing trouble.',
        internalCheck: 'Ask the people doing the work what they see.',
        hardBoundary: 'Protect people from being blamed for failures in the process.',
        closingDirective: 'Change one step and compare the result.',
      },
      creative_block: {
        headline: 'Step back, then build something small',
        leadWith: 'Draw what connects the parts of the problem.',
        internalCheck: 'Pick the connection you can test first.',
        hardBoundary: 'Keep the experiment within one workable piece.',
        closingDirective: 'Build it and see how it affects the rest.',
      },
      relationship: {
        headline: 'Listen before explaining',
        leadWith: 'Give the other person room to tell you what happened.',
        internalCheck: 'Check how your response lands emotionally.',
        hardBoundary: 'Ask before offering a theory or a fix.',
        closingDirective: 'Say what you heard and ask what would help.',
      },
      collaboration: {
        headline: 'Build around the people who use it',
        leadWith: 'Offer a clearer structure for shared work.',
        internalCheck: 'Check it with the people who will rely on it.',
        hardBoundary: 'Agree how changes will be made and reviewed.',
        closingDirective: 'Test a working piece before proposing more.',
      },
    },
  },
  // 11: Pisces Exterior (Scorpio Core | Leo, Aquarius Internals)
  {
    provenanceNote:
      'Built strictly on your established Pisces proposition ("Dreams") and 4-sign geometry (Scorpio Core; Leo & Aquarius Internals); detailed protocols are framework-derived.',
    commercialSpecialization: 'Creative direction, atmospheric storytelling, brand mythology, and immersive experiences.',
    operatingSequence: [
      { role: 'Core', signName: 'Scorpio', verb: 'Penetrate', instruction: 'Look honestly at the feelings beneath the idea.' },
      { role: 'Internal', signName: 'Aquarius', verb: 'Structure', instruction: 'Give the idea a form people can understand.' },
      { role: 'Internal', signName: 'Leo', verb: 'Claim', instruction: 'Notice the experience from another person’s point of view.' },
      { role: 'Exterior', signName: 'Pisces', verb: 'Enchant', instruction: 'Finish something that brings the idea to life.' },
    ],
    masteryMatrix: [
      { underdeveloped: 'Imagination drifting without practical grounding', developed: 'Channels vivid dreams into unmistakable finished artifacts' },
      { underdeveloped: 'Absorbs everyone’s mood and loses personal edge', developed: 'Stays deeply empathetic while anchored in Scorpio Core resolve' },
      { underdeveloped: 'Avoids commercial reality around creative work', developed: 'Protects artistic vision with crisp structures and pricing' },
      { underdeveloped: 'Leaves ideas half-formed in ethereal mist', developed: 'Uses Aquarius design and Leo boldness to ship complete worlds' },
    ],
    centralRisk: {
      name: 'Letting the idea drift',
      mechanism: 'Pisces boundless imagination can dissolve timelines and boundaries unless Fixed Scorpio Core resolve and Aquarius structure anchor execution.',
      counterweights: ['Translate every vision into a concrete moodboard/spec within 48 hours', 'Protect deep solitary creation blocks', 'Pair creative direction with firm shipping milestones'],
    },
    governingDirective: 'Let Scorpio depth fuel the dream, Aquarius structure shape it, and finished craft make it real.',
    situations: {
      negotiation: {
        headline: 'Give the vision a clear shape',
        leadWith: 'Describe the experience you want to make possible.',
        internalCheck: 'Check the scope, costs, and resources it would take.',
        hardBoundary: 'Put a limit on revisions and extra work.',
        closingDirective: 'Share a concrete sample and agree on next steps.',
      },
      leadership: {
        headline: 'Make the idea clear enough to follow',
        leadWith: 'Show the mood or result you are aiming for.',
        internalCheck: 'Check what the team needs to make it real.',
        hardBoundary: 'Keep deadlines and responsibilities visible.',
        closingDirective: 'Turn the direction into one task someone can own.',
      },
      creative_block: {
        headline: 'Explore first, then choose a form',
        leadWith: 'Spend a short stretch gathering impressions or examples.',
        internalCheck: 'Pick the detail with the most energy.',
        hardBoundary: 'Set a limit on research and keep the draft small.',
        closingDirective: 'Use one medium to make a version you can share.',
      },
      relationship: {
        headline: 'Stay close without taking on everything',
        leadWith: 'Say how you feel and what you can offer.',
        internalCheck: 'Check where your needs differ from theirs.',
        hardBoundary: 'Protect the time or space you need.',
        closingDirective: 'Agree on one way to stay connected.',
      },
      collaboration: {
        headline: 'Give the story a practical home',
        leadWith: 'Bring a clear story or atmosphere to the work.',
        internalCheck: 'Check that the people and time are in place.',
        hardBoundary: 'Agree on where your part ends.',
        closingDirective: 'Finish one piece the whole team can build on.',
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
