import type { ZodiacElement } from './zodiac';

export type ChordPartnerId = 'mara' | 'idris';
export type Chapter2ProbeId = 'promise' | 'fact';
export type HeavierWeightId = 'crew' | 'commons';
export type Chapter4CallId = 'temptation' | 'name_cost';
export type MidnightVoteId = 'four_open' | 'twelve_full' | 'undecided_silence';
export type OpenChordAudioState = 'fractured' | 'four_open' | 'twelve_full' | 'silence';
export type MatchedPracticeAreaId = 'decisions' | 'relationships' | 'teamwork' | 'offers';
export type ElementalOriginId = 'ignition' | 'foundation' | 'signal' | 'deep';
export type HeroNpcId = 'mara' | 'idris' | 'solene';

export interface OverheardMurmur {
  civilization: string;
  line: string;
}

export interface OpenChordState {
  firstCall: ChordPartnerId | null;
  chapter2Probe: Chapter2ProbeId | null;
  inspectedLedger: boolean;
  inspectedSketch: boolean;
  heavierWeight: HeavierWeightId | null;
  chapter4Call: Chapter4CallId | null;
  midnightVote: MidnightVoteId | null;
  audioCaption: string | null;
  /** Phase 1: Level 1 Origin Artifact recovery + Level 2 physical NPC encounter + Epilogue Walk */
  originArtifactRecovered: boolean;
  originLeveragePlayed: boolean;
  spokeWithNpcIds: readonly HeroNpcId[];
  epilogueWalkDone: boolean;
  overheardMurmur: OverheardMurmur | null;
}

export const INITIAL_OPEN_CHORD_STATE: OpenChordState = {
  firstCall: null,
  chapter2Probe: null,
  inspectedLedger: false,
  inspectedSketch: false,
  heavierWeight: null,
  chapter4Call: null,
  midnightVote: null,
  audioCaption: null,
  originArtifactRecovered: false,
  originLeveragePlayed: false,
  spokeWithNpcIds: [],
  epilogueWalkDone: false,
  overheardMurmur: null,
};

export interface ElementalOriginSpec {
  id: ElementalOriginId;
  element: ZodiacElement;
  title: string;
  startClock: string;
  artifactName: string;
  artifactSummary: string;
  openingBeat: string;
  recoveryLine: string;
  leverageLabel: string;
  leverageResponse: string;
}

export const ELEMENTAL_ORIGINS: Readonly<Record<ZodiacElement, ElementalOriginSpec>> = {
  Fire: {
    id: 'ignition',
    element: 'Fire',
    title: 'The Ignition',
    startClock: '11:32 PM',
    artifactName: 'The Live Echo',
    artifactSummary: 'Audio proof of direct outer-rim reception from Pluto before Idris slammed the lock shut.',
    openingBeat: '11:32 PM on your Core ridge. You fired an unauthorized three-second test pulse across the ring—and an outer ice-station on Pluto answered back live before Idris threw the breaker.',
    recoveryLine: 'Recovered The Live Echo: raw waveform telemetry proving a four-anchor open rig already reaches Pluto without Meridian relays.',
    leverageLabel: 'Play The Live Echo telemetry',
    leverageResponse: 'You broadcast the three-second Pluto return waveform across the channel. Solene goes still for a beat: “Your four-world floor actually carries that far. My board’s terms don’t move—but neither side can call Idris’s schematic a fantasy anymore.”',
  },
  Earth: {
    id: 'foundation',
    element: 'Earth',
    title: 'The Foundation',
    startClock: '11:34 PM',
    artifactName: 'The Bond Fragment',
    artifactSummary: 'Maintenance-log receipt proving Mara quietly liquidated her own survey bond to cover spring payroll.',
    openingBeat: '11:34 PM on your Core deck. Fourteen amber crew beacons hum down the line as an unsent bond liquidation receipt slips out of Mara’s maintenance log before she pulls it offline.',
    recoveryLine: 'Recovered The Bond Fragment: proof that Mara burned her own survey bond six months ago so you and Idris wouldn’t panic.',
    leverageLabel: 'Show The Bond Fragment receipt',
    leverageResponse: 'You put the spring bond receipt in front of Idris without accusation. Idris’s posture shifts—the anger drains out of his voice: “She carried two payroll cycles out of her own pocket. All right. She isn’t doing this for prestige. That still doesn’t erase page nine.”',
  },
  Air: {
    id: 'signal',
    element: 'Air',
    title: 'The Signal',
    startClock: '11:35 PM',
    artifactName: 'The March Redline',
    artifactSummary: 'Timestamped charter diff proving Appendix C entered three hours after sunset without partner sign-off.',
    openingBeat: '11:35 PM along the bright/dark ridge. Two mismatched versions of Page 9 sit side by side on your console: the March charter you agreed to versus tonight’s Appendix C.',
    recoveryLine: 'Recovered The March Redline: timestamped diff proving Appendix C was inserted after the outer-rim recordings were already archived.',
    leverageLabel: 'Cite The March Redline diff',
    leverageResponse: 'You lay the March charter beside tonight’s Page 9 timestamp. Solene nods once, cleanly: “Fair catch—my general counsel inserted Appendix C after the spring audit. I cannot strip it at 11:55, which is why I will honor any public sunset review threshold you attach tonight.”',
  },
  Water: {
    id: 'deep',
    element: 'Water',
    title: 'The Deep',
    startClock: '11:33 PM',
    artifactName: 'The Outer Tape',
    artifactSummary: 'Playable live voice recording of a mother’s crossing song captured on the Pluto terminator.',
    openingBeat: '11:33 PM beneath the rising horizon. An unlisted outer-rim tape plays across your headset—a mother’s crossing song from Pluto—followed by Idris whispering: “If they lock her out, I burn the table.”',
    recoveryLine: 'Recovered The Outer Tape: the unedited Pluto crossing song—a human voice no balance sheet can turn into calibration noise.',
    leverageLabel: 'Cue The Outer Tape voice note',
    leverageResponse: 'You let four quiet bars of the crossing song enter the room, then cut it cleanly yourself before it becomes manipulation. Mara lowers her eyes: “I hear her. And I still owe fourteen families a paycheck Monday. Don’t make me pretend either cost isn’t real.”',
  },
};

export interface PlanetaryCivilizationSpec {
  signIndex: number;
  name: string;
  garmentPrimary: string;
  garmentSecondary: string;
  lanternColor: string;
  murmursDefault: readonly [string, string];
  murmurFourOpen: string;
  murmurTwelveFull: string;
  murmurSilence: string;
}

export const PLANETARY_CIVILIZATIONS: readonly PlanetaryCivilizationSpec[] = [
  {
    signIndex: 0, // Mars
    name: 'The Rimwrights',
    garmentPrimary: '#633528',
    garmentSecondary: '#A86749',
    lanternColor: '#FFB36B',
    murmursDefault: [
      '“If Saturn pulls the wire Monday, half this canyon rig goes dark before dawn.”',
      '“Double-check the east tether pin—wind shear picks up when the ring shifts.”',
    ],
    murmurFourOpen: '“Pack the spare harnesses. Four rigs stay live; the rest of us find freight berths.”',
    murmurTwelveFull: '“Meridian wire cleared. Keep the canyon floodlights up through morning shift.”',
    murmurSilence: '“Safe mode across every crane. Nobody signed before midnight.”',
  },
  {
    signIndex: 1, // Venus Highlands
    name: 'The Basalt Foundrymen',
    garmentPrimary: '#4B3B2B',
    garmentSecondary: '#9D7B4A',
    lanternColor: '#FFD07A',
    murmursDefault: [
      '“We cast twelve bronze anchors and got paid for eight. Show us real salvage math.”',
      '“Keep the crucibles banked—no smelter lights until midnight clears.”',
    ],
    murmurFourOpen: '“Salvage manifest is live. Melt the spare eight frames and pay the crew.”',
    murmurTwelveFull: '“Stamp the Meridian foundry seals. All twelve resonators ship at dawn.”',
    murmurSilence: '“Bank the furnaces cold. The midnight charter lapsed.”',
  },
  {
    signIndex: 2, // Mercury Terminator — Solene's Core Story Civilization
    name: 'The Twilight Scribes',
    garmentPrimary: '#2A3446',
    garmentSecondary: '#6F819D',
    lanternColor: '#D6EBFF',
    murmursDefault: [
      '“Page nine changed three hours after sunset—and nobody flagged the rim stations.”',
      '“Keep the glass mirrors rolling with the shadow line. Midnight closes the board.”',
    ],
    murmurFourOpen: '“Log the refusal clean. Four ungated stations—zero Meridian covenants on the books.”',
    murmurTwelveFull: '“Archive the signed twelve-world charter and post the Appendix C review trigger in daylight.”',
    murmurSilence: '“12:01 AM. Board offer expired unsigned. Seal the ledger.”',
  },
  {
    signIndex: 3, // Moon
    name: 'The Earthrise Keepers',
    garmentPrimary: '#363E4D',
    garmentSecondary: '#8C97AB',
    lanternColor: '#DCEEFF',
    murmursDefault: [
      '“Don’t let them play my mother’s voice somewhere our own stations can’t stand.”',
      '“Listen at the cairns when Earth clears the ridge—the outer carrier still hums.”',
    ],
    murmurFourOpen: '“Gather at the cairns. Four worlds are open, and nobody needs a pass to listen.”',
    murmurTwelveFull: '“Veil the unconsented cairns until the archive returns from the inner ring.”',
    murmurSilence: '“Only static on the listening stones tonight.”',
  },
  {
    signIndex: 4, // Sun
    name: 'The Corona Guild',
    garmentPrimary: '#522416',
    garmentSecondary: '#B86A2E',
    lanternColor: '#FFE182',
    murmursDefault: [
      '“Put your own name on the rivet, or don’t sign the bridge.”',
      '“Shield the gold deck—plasma arches peak ten minutes before Alignment.”',
    ],
    murmurFourOpen: '“Small bridge, clean mark. Whoever signed the refusal stood in the open.”',
    murmurTwelveFull: '“Twelve anchors draw full solar load—keep the founder ledger stamped in plain sight.”',
    murmurSilence: '“Stand quiet watch. Nobody put their name under the bridge.”',
  },
  {
    signIndex: 5, // Mercury Caloris
    name: 'The Caloris Measurers',
    garmentPrimary: '#47423C',
    garmentSecondary: '#968B78',
    lanternColor: '#F5E4BE',
    murmursDefault: [
      '“Four seconds of phase lag—one missed number breaks the whole ring.”',
      '“Hold calibration on the inner sundial until both keys drop.”',
    ],
    murmurFourOpen: '“Re-index timing for a four-world polygon. Tolerance holds under forty percent load.”',
    murmurTwelveFull: '“Twelve-station phase lock verified—station seven flagged dark on the rim.”',
    murmurSilence: '“Zero carrier drift to measure. The bridge never lit.”',
  },
  {
    signIndex: 6, // Venus Cloud Deck
    name: 'The Rose-Gold Accord',
    garmentPrimary: '#46374A',
    garmentSecondary: '#B58D86',
    lanternColor: '#FFE0CF',
    murmursDefault: [
      '“Politeness without a closing time isn’t fairness—it’s stalling.”',
      '“Check the wind-trim on both scale arms before midnight.”',
    ],
    murmurFourOpen: '“Uncomfortable terms, cleanly spoken. Keep the open deck lanterns burning.”',
    murmurTwelveFull: '“Twelve worlds funded—keep the outer-rim debt posted where envoys cannot miss it.”',
    murmurSilence: '“Lower the neutral flags. Forty-eight more hours never came.”',
  },
  {
    signIndex: 7, // Pluto — Idris's Core Story Civilization
    name: 'The Rim-Walkers',
    garmentPrimary: '#1A273B',
    garmentSecondary: '#4B6B8E',
    lanternColor: '#FFD088',
    murmursDefault: [
      '“First time in ten years the inner ring might actually hear our crossing songs.”',
      '“Keep the hearth-beacons warm along Sputnik Planitia—Idris promised no turnstile.”',
    ],
    murmurFourOpen: '“Hear that? Pluto’s crossing song just cleared the terminator—free on all four worlds.”',
    murmurTwelveFull: '“Vault lanterns dimmed behind the ◇ Appendix C barrier. Idris is bringing our tapes home.”',
    murmurSilence: '“The ice vaults went dark at 12:01. Nobody picked a side.”',
  },
  {
    signIndex: 8, // Jupiter
    name: 'The Storm-Runners',
    garmentPrimary: '#523A2C',
    garmentSecondary: '#B98762',
    lanternColor: '#FFD699',
    murmursDefault: [
      '“Give us an open lane and we’ll carry the signal past the storm edge.”',
      '“Reef the kite-sails until we know which anchors power up at midnight.”',
    ],
    murmurFourOpen: '“Lean horizon, clean flight. Four beacons are enough to steer by.”',
    murmurTwelveFull: '“Full Meridian beacons burning through the bands—launch the morning skiffs.”',
    murmurSilence: '“Tie down the skiffs. The storm sky stays dark.”',
  },
  {
    signIndex: 9, // Saturn — Mara's Core Story Civilization
    name: 'The Ring-Stewards',
    garmentPrimary: '#222733',
    garmentSecondary: '#5F5140',
    lanternColor: '#FFD88A',
    murmursDefault: [
      '“Two families moved out to the drydocks on Mara’s signature—nobody’s sleeping tonight.”',
      '“Keep Bay 4 rigged under the ring shadow until the wire clears or dies.”',
    ],
    murmurFourOpen: '“Power bays two through twelve down to dusk crew. Severance calls start at 08:00.”',
    murmurTwelveFull: '“Full shift across every drydock—all fourteen technicians keep their three years.”',
    murmurSilence: '“Lock every drydock winch into safe mode. The clock ran out.”',
  },
  {
    signIndex: 10, // Uranus
    name: 'The Tilt-Weavers',
    garmentPrimary: '#223E4C',
    garmentSecondary: '#62A8BC',
    lanternColor: '#96F0FF',
    murmursDefault: [
      '“We don’t need a paywall—we just need to stop routing Pluto through Mercury.”',
      '“Vertical relay chimes are humming—waiting on midnight governance.”',
    ],
    murmurFourOpen: '“Publish the open four-node blueprints—the rim can bolt on without asking permission.”',
    murmurTwelveFull: '“Twelve-world routing locked under Meridian. Log the Appendix C audit threshold publicly.”',
    murmurSilence: '“Vertical chimes shut down at midnight. No governance won.”',
  },
  {
    signIndex: 11, // Neptune
    name: 'The Deep Listeners',
    garmentPrimary: '#1D294D',
    garmentSecondary: '#5878B8',
    lanternColor: '#A9D6FF',
    murmursDefault: [
      '“Even a thin song across the dark means someone remembered we’re here.”',
      '“Watch Triton rise above the wind-harps—the carrier wave is waiting.”',
    ],
    murmurFourOpen: '“Four worlds lit—hear how clearly a single voice travels when nothing gates it.”',
    murmurTwelveFull: '“A grand twelve-world chorus, with one quiet empty chair on the far rim.”',
    murmurSilence: '“Only supersonic wind through the harps. 12:01 AM.”',
  },
];

export const ENDING_FIVE_SILENCE: VoteExecution = {
  headline: '12:01 AM — The Undecided Silence',
  speech: '“Wait—give us one more hour to draft a compromise everyone can live with.” Nobody argues anymore. The midnight tone tolls once across twelve worlds. Solene’s charter window closes automatically. Mara engages safe-mode locks across Saturn’s drydocks. Idris cuts his carrier on Pluto.',
  partnerResponseSpeaker: 'Mara',
  partnerResponse: '“You tried to pay zero cost, so we just paid every cost at once. Ten rigs lock at dawn, and the rim stays dark anyway. Good night.”',
  soleneNote: '“00:01:00. Offer lapsed automatically. Board adjourned.”',
  acceptedCost: 'Stalled past midnight trying to avoid every loss—forfeiting both the fourteen-crew charter and the ungated four-world bridge.',
  matchedPractice: 'decisions',
};

export interface CastProfile {
  id: 'mara' | 'idris' | 'solene';
  name: string;
  role: string;
  symbol: string;
  coreIndex: number;
  exteriorIndex: number;
  balanceIndices: readonly [number, number];
  tempoFlip: string;
  planetLabel: string;
  tasteDetail: string;
}

/**
 * Cast geometries computed strictly from Exterior = (Core + 4) mod 12
 * and Balance = (Core ± 3) mod 12 — spanning all three Modalities and Tempo Flips.
 */
export const OPEN_CHORD_CAST: Readonly<Record<'mara' | 'idris' | 'solene', CastProfile>> = {
  mara: {
    id: 'mara',
    name: 'Mara',
    role: 'Chief Structural Steward',
    symbol: '◆',
    coreIndex: 5, // Virgo (Mutable / Adapter)
    exteriorIndex: 9, // Capricorn · Saturn (Cardinal / Starter)
    balanceIndices: [2, 8], // Gemini & Sagittarius
    tempoFlip: 'Starter outside · Adapter inside',
    planetLabel: 'Capricorn · Saturn',
    tasteDetail: 'Collects hand-painted pocket watches with cracked enamel dials because she trusts visible wear.',
  },
  idris: {
    id: 'idris',
    name: 'Idris',
    role: 'Acoustic Archivist',
    symbol: '◎',
    coreIndex: 3, // Cancer (Cardinal / Starter)
    exteriorIndex: 7, // Scorpio · Pluto (Fixed / Anchor)
    balanceIndices: [0, 6], // Aries & Libra
    tempoFlip: 'Anchor outside · Starter inside',
    planetLabel: 'Scorpio · Pluto',
    tasteDetail: 'Keeps a chipped ceramic tea mug from a retired Ceres mechanic—value comes from the maker’s hand.',
  },
  solene: {
    id: 'solene',
    name: 'Solene',
    role: 'Meridian Consortium Director',
    symbol: '△',
    coreIndex: 10, // Aquarius (Fixed / Anchor)
    exteriorIndex: 2, // Gemini · Mercury (Mutable / Adapter)
    balanceIndices: [1, 7], // Taurus & Scorpio
    tempoFlip: 'Adapter outside · Anchor inside',
    planetLabel: 'Gemini · Mercury',
    tasteDetail: 'Listens to raw, unaccompanied vinyl field recordings of storm surges alone at night.',
  },
};

export interface CastMirrorLines {
  castId: 'mara' | 'idris' | 'solene';
  chapter2: string;
  chapter4: string;
}

export const EXTERIOR_MIRROR_LINES: Readonly<Partial<Record<number, CastMirrorLines>>> = {
  9: {
    castId: 'mara',
    chapter2: 'You recognize Mara’s clipped cadence immediately—it is the exact way you tighten into sequence when you are terrified the floor will drop out.',
    chapter4: 'You know that 4 AM ledger by heart. Mara sounds ironclad on the channel because she has already recalculated ten ways the crew gets hurt.',
  },
  7: {
    castId: 'idris',
    chapter2: 'You recognize Idris’s quiet lock immediately—it is the exact stillness you put on when you already know what page nine costs.',
    chapter4: 'You know why Idris moved first and spoke last. Behind that immovable silence is a Starter who already packed the fallback schematic.',
  },
  2: {
    castId: 'solene',
    chapter2: 'You recognize Solene’s crisp framing immediately—it is the exact conversational clarity you use when your non-negotiable line is already drawn.',
    chapter4: 'You recognize the Anchor under Solene’s easy voice. The options are flexible; the midnight charter wall is not.',
  },
};

export interface VoteExecution {
  headline: string;
  speech: string;
  partnerResponseSpeaker: 'Mara' | 'Idris';
  partnerResponse: string;
  soleneNote: string;
  acceptedCost: string;
  matchedPractice: MatchedPracticeAreaId;
}

export interface ExteriorStoryBeat {
  exteriorIndex: number;
  exteriorName: string;
  /** Chapter 2: Signature offer that misses first + partner playback of your 120°-shifted words */
  signatureOfferTitle: string;
  signatureOfferScene: string;
  promiseReply: string;
  factReply: string;
  /** Chapter 4: Midnight trap (tempting, realistic trade-off) vs. developed move */
  trapTitle: string;
  trapLabel: string;
  trapSpeaker: 'Solene' | 'Mara' | 'Idris';
  trapOutcome: string;
  developedLabel: string;
  developedOutcome: string;
  /** Chapter 5: Bespoke executions for both irreversible midnight votes */
  fourOpen: VoteExecution;
  twelveFull: VoteExecution;
}

export const OPEN_CHORD_CHAPTER_1 = {
  timestamp: '11:40 PM · 20 MINUTES TO MIDNIGHT',
  statusLine: 'IDRIS · LOCKED  ·  MARA · 14 CREW',
  idrisLine: '“Don’t tell me you meant well. Everyone means well at midnight. My half of the Chord stays locked until Appendix C comes off the table.”',
  maraLine: '“Solene’s board closes in twenty minutes. Fourteen technicians turned down other contracts on my word. Answer me first or explain Monday’s wire yourself.”',
  contextLine: 'For two years, you, Mara, and Idris built The Open Chord—an orbital acoustic-and-light bridge across the twelve worlds. Tonight both halves are locked from opposite sides of the ring.',
  firstCallReplies: {
    mara: {
      immediate: 'Mara picks up on the first tone, voice clipped and dry: “Good. At least one of us still hears a clock. Tell Idris an open bridge means nothing if the rigs go dark next month.”',
      secondary: 'Twelve seconds later, Idris’s text hits the lower band: “You called the ledger before you called the lock. Noted.”',
    },
    idris: {
      immediate: 'Idris answers in a low, flat voice: “Good. You didn’t let a closing bell do your thinking for you. Read page nine before you let Mara put a turnstile on the rim.”',
      secondary: 'Twelve seconds later, Mara’s line flashes across the bridge: “You answered him first. Fine—then you sit on Monday’s call with fourteen families.”',
    },
  },
} as const;

export const OPEN_CHORD_CHAPTER_3 = {
  timestamp: '11:49 PM · TWO SUPPRESSED TRUTHS',
  intro: 'Both keys are held by facts nobody put on the table until tonight. Open each record—or land on your Balance worlds to sit with the trade-off.',
  maraLedger: {
    title: 'Mara’s unsent ledger',
    eyebrow: '◆ Mara · Capricorn / Virgo · Starter outside, Adapter inside',
    summary: 'Six months ago, Mara quietly liquidated her own survey bond to cover two missed payroll cycles so you and Idris wouldn’t panic. Fourteen rig technicians—including two who moved their families to the Venus platform on her signature—lose a year of work Monday morning if Solene’s wire does not clear.',
  },
  idrisSketch: {
    title: 'Idris’s night sketch & Appendix C',
    eyebrow: '◎ Idris · Scorpio / Cancer · Anchor outside, Starter inside',
    summary: 'Page nine of Solene’s charter (Appendix C) places outer-rim stations behind a paid institutional tier—locking out the woman on Pluto who sang her mother’s crossing song into Idris’s recorder on his promise of a free channel. Folded behind the clause is Idris’s working 4-world schematic: four anchors, a fifth of the cost, zero grant money.',
  },
  soleneConfirmation: 'Solene joins cleanly, zero malice: “Let’s keep the math honest. An unfunded open bridge collapses in eighteen months and serves nobody. A tiered twelve-world bridge holds for thirty years. Appendix C is board policy, not a bargaining chip.”',
  weightReplies: {
    crew: 'Fourteen real paychecks and Mara’s quiet sacrifice now sit heavier in your hand—not because Idris is wrong about page nine, but because breaking a livelihood is not an abstract cost.',
    commons: 'The Pluto recording and Appendix C now sit heavier in your hand—not because Mara is callous, but because a bridge that locks out the voices that tuned it becomes a different machine.',
  },
} as const;

export const OPEN_CHORD_CHAPTER_4_SHARED = {
  timestamp: '11:54 PM · SIX MINUTES TO MIDNIGHT',
  solene: '“Six minutes. Sign tonight and Meridian funds all twelve anchors, pays all fourteen crew for thirty-six months, and opens to ten million listeners. Decline, and you keep every tape and line of code with zero Meridian money. What’s your call?”',
  idris: '“A woman on Pluto sang her mother’s crossing song into my recorder because I promised anyone on the ring could hear it free. Put a turnstile in front of her voice and I’m out. My four-world schematic runs tonight without a dime from Meridian.”',
  mara: '“And ten of the fourteen people who turned down contracts in March get terminated Monday morning—two with families on the Venus deck on my name. If you walk away, look me in the eye and tell me who signs their severance.”',
} as const;

export const OPEN_CHORD_EXTERIOR_BEATS: readonly ExteriorStoryBeat[] = [
  // 0 — Aries Exterior (Sagittarius Core · Virgo & Pisces Balance)
  {
    exteriorIndex: 0,
    exteriorName: 'Aries',
    signatureOfferTitle: 'Propose a live five-minute test burst right now',
    signatureOfferScene: 'You offer what breaks deadlocks fast: unlock both keys for a five-minute open test burst across the terminator so everyone can hear the bridge live and decide from momentum. Mara cuts in: “You told me last month we wouldn’t flip a switch without three years of runway.” Idris answers from the far band: “And you told me you’d rather run four honest stations than stall for a boardroom.” Both are quoting your own momentum back at you.',
    promiseReply: 'You ask what they heard you promise. Mara says your urgency sounded like backing a twelve-world launch; Idris says it sounded like refusing to wait on gatekeepers. Your Sagittarius hunger for a bigger horizon landed as Aries speed—without ever stating where you would stop.',
    factReply: 'You ask what single fact locked each key. Mara drops her spring payroll ledger onto the channel; Idris transmits page nine of the charter alongside a folded four-anchor schematic.',
    trapTitle: 'Forcing the channel live without keys',
    trapLabel: 'Bypass both locks and fire an unscheduled open test burst',
    trapSpeaker: 'Mara',
    trapOutcome: 'Mara kills the main relay breaker before the carrier stabilizes. “You don’t get to corner fourteen livelihoods with a stunt. Two minutes left—make an actual call.” Your buffer is gone.',
    developedLabel: 'Hold the breaker — commit to one clean sunrise move you personally own',
    developedOutcome: 'You pull your hand off the test switch. “No stunts. One reversible sunrise step, one hard line, and my name on the damage. Here is what we choose at midnight.”',
    fourOpen: {
      headline: 'Sunrise four-world ignition, personal severance floor',
      speech: '“Solene, we decline the charter—thank you for straight numbers. Idris, unlock four anchors on your off-grid schematic for a 06:00 open calibration; if the load drops below spec, I call the abort myself. Mara, we don’t leave ten technicians twisting: put me on the first Monday call, and we convert our hardware deposit into immediate ninety-day severance before we touch a single spare.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“That’s brutal, and ten people still lose a stable year. Show up on Monday at 08:00—not just for the ignition.”',
      soleneNote: '“Clean refusal. My line stays dark after midnight, but I respect a partner who doesn’t bluff.”',
      acceptedCost: 'Declined thirty-six months of twelve-world funding and ended ten technician contracts to keep the four-world channel ungated.',
      matchedPractice: 'decisions',
    },
    twelveFull: {
      headline: 'Immediate signature with a hard tape-removal abort line',
      speech: '“Solene, we sign—with one non-negotiable launch hold I own personally: before we light a single outer anchor, we strip every unconsented outer-rim recording by sunrise and publish the exact user threshold that forces a board vote on Appendix C. Mara, your fourteen crew keep their three years. Idris, I’m not asking you to bless this. Pull your tapes cleanly; I chose the crew over the open door.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“At least you didn’t pretend the lock wasn’t real. Send me the deletion hash by morning—and if you ever hit that review number, send the log.”',
      soleneNote: '“Countersigned. Wire clears at 00:05. Launch hold noted for forty-eight hours.”',
      acceptedCost: 'Accepted Idris’s departure and Appendix C’s outer-rim gate to secure three years of payroll for all fourteen crew.',
      matchedPractice: 'decisions',
    },
  },

  // 1 — Taurus Exterior (Capricorn Core · Aries & Libra Balance)
  {
    exteriorIndex: 1,
    exteriorName: 'Taurus',
    signatureOfferTitle: 'Bring the physical load table and engineering tolerances',
    signatureOfferScene: 'You lay out the physical anchor tolerances, thermal drift curves, and proven bolt clearances—the concrete proof that the twelve-world hardware holds. Idris barely raises his voice: “You told me last winter we only build what endures without rotting.” Mara snaps back: “And you told me durable craft means paying the people who machined every mount.” Each took your quiet insistence on permanence and built a wall against the other.',
    promiseReply: 'You ask what they heard you promise. Mara heard Capricorn endurance as solvency for the full twelve-anchor machine; Idris heard Taurus integrity as never rigging hardware against the people who tuned it. You proved the metal held, but never named what you would refuse to bolt together.',
    factReply: 'You ask which concrete numbers locked their keys. Mara opens her liquidated bond statement; Idris pushes Appendix C’s tier schedule and the four-world parts list across your screen.',
    trapTitle: 'Defending the 12-world spec just because the bolts are cut',
    trapLabel: 'Defend the existing 12-world engineering spec as untouchable',
    trapSpeaker: 'Idris',
    trapOutcome: 'Idris shakes his head slowly. “A bridge that holds mechanically while betraying why we built it isn’t durable—it’s just well-bolted. Four minutes left.” The groove breaks.',
    developedLabel: 'Strip the choice down to what can actually be built and proven by sunrise',
    developedOutcome: 'You close the original spec sheet. “Forget sunk metal. Show me what physically holds at dawn—and I’ll own the half we leave on the floor.”',
    fourOpen: {
      headline: 'Four proven anchors funded by hard frame salvage',
      speech: '“Idris, send me the load sheet on your four-world schematic right now—not the vision, the power draw and parts list. Good. It holds. Solene, we’re out—your terms don’t match what we’re building, and I won’t sign a contract I’d try to work around. Mara, I’m not asking you to live on optimism: four anchors mean four full-time crew, zero debt, and we liquidate the spare eight anchor frames tomorrow to fund six months of bridge pay for the ten we can’t keep. Real metal, real math.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“Six months of bridge pay is real, even if ten people still hate losing the full three years. Send me the salvage manifest at 07:00.”',
      soleneNote: '“Cleanest walk-away I’ve seen all quarter. Send me the manifest if you want a cash buyer for those eight frames.”',
      acceptedCost: 'Walked away from twelve-world scale and liquidated eight anchor frames to keep four ungated worlds debt-free.',
      matchedPractice: 'offers',
    },
    twelveFull: {
      headline: 'Full twelve-anchor build with audited tape return & bond repayment',
      speech: '“Solene, we sign—and we put the real inventory on the page. Every unconsented outer-rim recording comes off the archive tonight with a signed chain-of-custody receipt to Idris, even if recalibrating on synthetic reference tones slips launch fourteen days. Mara, all fourteen crew stay under contract and the first milestone draw retires your liquidated bond in full. Idris—I chose an intact twelve-world machine and fourteen paid hands over an ungated rim. I won’t dress that up.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“Keep the chain-of-custody receipt clean. I’ll clear my racks before sunrise—don’t pretend it’s the same bridge after I go.”',
      soleneNote: '“Fourteen-day recalibration window approved. Wire releases on signature.”',
      acceptedCost: 'Surrendered the ungated outer-rim recordings and Idris’s partnership to preserve the full twelve-anchor machine and crew.',
      matchedPractice: 'offers',
    },
  },

  // 2 — Gemini Exterior (Aquarius Core · Taurus & Scorpio Balance) — Mirrors Solene
  {
    exteriorIndex: 2,
    exteriorName: 'Gemini',
    signatureOfferTitle: 'Map every clause, stakeholder angle, and hybrid tier',
    signatureOfferScene: 'You pull up a side-by-side matrix of charter clauses, relay latencies, and three ways to re-label the institutional tier so everyone sees the full board. Mara rubs her eyes: “Last week you walked us through Solene’s data and called it viable.” Idris fires back: “And two nights ago you sketched how gatekeeping warps a network’s signal.” Both heard your clear synthesis as endorsement of their own side.',
    promiseReply: 'You ask what they heard you promise. Your Aquarius systems view saw every structural consequence at once, and your Gemini fluency laid out every option so clearly that Mara thought you were buying the math while Idris thought you were exposing the trap.',
    factReply: 'You ask which unverified fact locked each key. Mara attaches the private bond liquidation receipt nobody saw; Idris highlights Appendix C’s fee table and his stripped four-anchor topology.',
    trapTitle: 'Flooding the last six minutes with six clever sub-options',
    trapLabel: 'Propose six rapid clause variations and hybrid access tiers',
    trapSpeaker: 'Solene',
    trapOutcome: 'Solene taps her watch gently—almost admiringly. “You are fluent, and every one of those six drafts still violates board policy at midnight. Two minutes left. Stop mapping and pick.”',
    developedLabel: 'Cut the matrix — name the single decisive distinction in two sentences',
    developedOutcome: 'You clear the side-by-side tabs. “There are not six options. There is one choice: an ungated four-world commons or a solvent twelve-world network with a locked rim. Here is where I stand.”',
    fourOpen: {
      headline: 'Two-sentence refusal, transparent open four-world ledger',
      speech: '“Solene, two sentences: we keep the channel ungated for the voices that tuned it, which means declining Meridian’s capital tonight. Idris, unlock the four-world schematic—we publish the full operating numbers publicly tomorrow so nobody ever gets blindsided by page nine again. Mara, I’m not softening this: ten contracts end Monday, we repay your bond from reserve hardware sales first, and every technician gets an honest briefing from me before the market opens.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“At least you stopped spinning options and said the real number aloud. Don’t make me translate that call to the Venus crew alone.”',
      soleneNote: '“Crisp boundary. If your four-world numbers ever need institutional terms without surprises, you know my clock.”',
      acceptedCost: 'Declined twelve-world reach and ended ten contracts to keep the channel’s terms single-tier and transparent.',
      matchedPractice: 'teamwork',
    },
    twelveFull: {
      headline: 'Two-sentence signature with public Appendix C audit & clean tape return',
      speech: '“Solene, two sentences: we sign to keep all twelve anchors and fourteen crew solvent, and we publish Appendix C’s exact review trigger on day one so no listener is misled about the tier. Idris, every unconsented outer-rim recording returns to your sole custody tonight—we won’t blur consent with clever phrasing. Mara, your crew keeps thirty-six months and your bond gets made whole on the first wire.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“Thank you for not calling a paywall ‘tiered access.’ Hand back the drives cleanly; I’m done with the boardroom.”',
      soleneNote: '“Public review trigger is clean disclosure. Charter executed.”',
      acceptedCost: 'Accepted Idris’s exit and a gated outer rim in exchange for full transparency, solvency, and fourteen protected jobs.',
      matchedPractice: 'teamwork',
    },
  },

  // 3 — Cancer Exterior (Pisces Core · Gemini & Sagittarius Balance)
  {
    exteriorIndex: 3,
    exteriorName: 'Cancer',
    signatureOfferTitle: 'Remind them of two years of shared nights and loyalty',
    signatureOfferScene: 'You speak straight to the bond between the three of you—two years of cold terminals, Mara’s midnight repairs, Idris’s month on the Pluto shelf—asking them not to throw away what they built together in twenty minutes. Mara’s voice cracks sharp: “Don’t use loyalty to ask me to bankrupt fourteen families.” Idris answers quieter: “And don’t ask me to betray the people who trusted my word just so the three of us stay comfortable.”',
    promiseReply: 'You ask what they heard you promise. Your Pisces dream of a sanctuary nobody had to leave landed as Cancer protection—so Mara assumed you would always shield the crew first, while Idris assumed you would always shield the vulnerable outer stations first.',
    factReply: 'You ask what concrete fact forced each hand. Mara shows the private bond she burned in silence to spare you worry; Idris opens Appendix C beside his four-world drawing.',
    trapTitle: 'Offering warmth while dodging who absorbs the loss',
    trapLabel: 'Reassure both partners that we’ll find a way to protect everyone tomorrow',
    trapSpeaker: 'Mara',
    trapOutcome: 'Mara goes terribly quiet. “Warmth doesn’t cover Monday’s wire, and it doesn’t unlock Pluto. Stop comforting us and tell us who you are willing to hurt.” Your margin slips to two minutes.',
    developedLabel: 'Keep the care honest — name who takes the blow and stay on the line with them',
    developedOutcome: 'You steady your voice. “I can’t protect everyone tonight, and pretending I can is cruel. Whoever absorbs this loss gets my full truth and my presence on Monday—not a speech.”',
    fourOpen: {
      headline: 'Ungated four-world shelter, staying in the room for Monday’s fallout',
      speech: '“Solene, we’re declining the charter—I cannot ask Idris to break faith with the outer-rim families who gave us their voices. Mara, I know you liquidated your own bond to shelter us while we slept, and this answer guts what you carried. I am not leaving you to face those ten technicians alone: I will repay your bond out of my share first and sit on every single transition call beside you until each person lands.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“You’re breaking a crew that trusted me. If you’re serious about staying in the room, be on the Venus relay at dawn.”',
      soleneNote: '“Understood. You protected one family at the expense of another—at least you didn’t hide from it.”',
      acceptedCost: 'Ended ten technicians’ contracts and hurt Mara deeply in order to keep faith with the outer-rim voices.',
      matchedPractice: 'relationships',
    },
    twelveFull: {
      headline: 'Protecting fourteen households while returning Idris’s tapes untouched',
      speech: '“Solene, we sign—fourteen people moved their lives on Mara’s word, and I will not leave their households stranded Monday morning. Mara, your bond comes back on the first draw; you never carry payroll in secret again. Idris, I know what that Pluto crossing song meant to the woman who sang it. I won’t keep a single unconsented tape behind a paywall—take every drive back tonight, and I accept that I broke what we built.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“You stayed honest instead of begging me to forgive you. Pack the master drives; I’ll pick them up before launch.”',
      soleneNote: '“Charter logged. Payroll clears Monday morning.”',
      acceptedCost: 'Lost Idris’s trust and accepted Appendix C’s outer gate so fourteen crew households stayed whole.',
      matchedPractice: 'relationships',
    },
  },

  // 4 — Leo Exterior (Aries Core · Cancer & Capricorn Balance)
  {
    exteriorIndex: 4,
    exteriorName: 'Leo',
    signatureOfferTitle: 'Put your personal stature and conviction forward to rally the room',
    signatureOfferScene: 'You step into the center of the channel with full conviction—reminding both partners that the three of you built something historic and asking them to back your lead across the finish line. Mara fires back: “Conviction doesn’t sign fourteen paychecks Monday.” Idris adds flatly: “And your banner over the door doesn’t help a listener on Pluto who can’t pay to walk through it.” Your Aries fire arrived as Leo authority—and both saw you claiming ownership over their sacrifice.',
    promiseReply: 'You ask what they heard you promise. Mara heard your bold lead as standing behind a twelve-world monument; Idris heard it as refusing to bow to any patron. Neither knew which sacrifice you were actually willing to put your own name beneath.',
    factReply: 'You ask what broke their trust tonight. Mara slides her liquidated survey bond into view; Idris transmits Appendix C and the four-world off-grid build.',
    trapTitle: 'Treating partner dissent as disloyalty to your leadership',
    trapLabel: 'Remind them whose reputation built this partnership and demand they align',
    trapSpeaker: 'Mara',
    trapOutcome: 'Mara’s voice is ice. “Your name doesn’t make payroll Monday, and it won’t retune Idris’s anchors. Drop the speech and put your skin under one side.” Four minutes gone.',
    developedLabel: 'Step into the center — put your own signature directly under the damage',
    developedOutcome: 'You drop the rhetoric. “No hiding behind ‘the team decided.’ One signature goes at the top of the fallout—mine.”',
    fourOpen: {
      headline: 'Personal signature at the top of Monday’s call, four-world open build',
      speech: '“Solene, thank you for straight numbers—we’re declining the charter. Mara, I’m not making you be the villain in front of your technicians. Put my name at the top of the Monday call, not yours. We keep four rigs alive on Idris’s open schematic, and I will personally sit with every single one of the other ten until they’re placed or paid out of my share—starting with returning your bond first. Idris, unlock your keys. Four worlds, no turnstile.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“You just made our year brutally hard. Don’t disappear when the Monday calls get ugly.”',
      soleneNote: '“Rare to see a founder put their own name above the wreckage. Good luck on four anchors.”',
      acceptedCost: 'Gave up twelve-world prestige and put personal equity and reputation directly in front of ten crew terminations.',
      matchedPractice: 'decisions',
    },
    twelveFull: {
      headline: 'Signing openly in your own name, shielding Mara and freeing Idris’s archive',
      speech: '“Solene, I’m signing the charter in my own name—and I’m attaching a signed public ledger naming me as the partner who accepted Appendix C so neither Mara nor Idris wears it. Mara, your fourteen crew keep three full years and your bond returns first. Idris, take every unconsented outer-rim recording off our servers tonight. I’m choosing the crew over the open door, and I’ll answer for that choice in daylight.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“Putting your own name on the lock instead of blaming ‘the board’ is the only honest move left. Clear my archive; I’m walking.”',
      soleneNote: '“Signature accepted. Public accountability statement filed with the charter.”',
      acceptedCost: 'Placed your own name publicly behind Appendix C and lost Idris in order to keep fourteen crew employed.',
      matchedPractice: 'decisions',
    },
  },

  // 5 — Virgo Exterior (Taurus Core · Leo & Aquarius Balance)
  {
    exteriorIndex: 5,
    exteriorName: 'Virgo',
    signatureOfferTitle: 'Audit Appendix C line by line to hunt for a technical loophole',
    signatureOfferScene: 'You pull up page nine and begin redlining definitions—carrier classification, non-commercial relay exemptions, sub-band licensing—trying to engineer a clean compliance workaround. Solene doesn’t flinch; Idris says coldly: “You promised us clean craftsmanship, not fine print that smuggles a paywall past the rim.” Mara sighs: “And last month you signed off on my staffing tolerances knowing we needed Meridian’s wire.”',
    promiseReply: 'You ask what they heard you promise. Your Taurus drive for something sound landed as Virgo precision—so Mara believed your clean numbers meant you endorsed the funding track, while Idris believed your rigor meant you would never ship a compromised spec.',
    factReply: 'You ask which broken assumption locked each half. Mara exposes her hidden bond liquidation; Idris lays Appendix C directly beside his four-anchor engineering budget.',
    trapTitle: 'Redlining footnotes past 11:59 until the clock expires',
    trapLabel: 'Keep refining Appendix C footnotes and exemption clauses for a loophole',
    trapSpeaker: 'Solene',
    trapOutcome: 'Solene closes the markup window cleanly. “Every footnote you just edited triggers automatic board rejection at 00:00. You cannot edit away a values trade-off. Two minutes.”',
    developedLabel: 'Stop redlining — isolate the one load-bearing break and patch it cleanly',
    developedOutcome: 'You close the redline doc. “No legal tricks. One load-bearing assumption broke—either crew solvency or ungated consent. I’m picking which break we repair at dawn.”',
    fourOpen: {
      headline: 'Clean four-anchor engineering cut with structured crew offboarding',
      speech: '“Solene, we’re declining—patching Appendix C with clever definitions would break the first time a board auditor checked. Idris, unlock the four-world build; we strip out every non-essential subsystem tonight so four anchors run under 40% power margin with zero external debt. Mara, I’m building an itemized placement and payout docket for all ten departing technicians before 09:00, with your liquidated bond as line item one.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“An itemized docket helps them land, even if it doesn’t erase losing a three-year contract. Send it before the morning shift.”',
      soleneNote: '“Better to decline cleanly than sign a loophole neither side intends to honor.”',
      acceptedCost: 'Cut eight worlds and ten positions from the build to avoid shipping a system built on a fragile legal workaround.',
      matchedPractice: 'teamwork',
    },
    twelveFull: {
      headline: 'Audited twelve-world launch with scrubbed archive & measurable review clause',
      speech: '“Solene, we sign—and we fix the one defect we actually control. Tonight I personally audit and purge every outer-rim track lacking explicit tiered-access consent, retune the twelve-world array on clean studio harmonics, and log the exact listener metric that forces an Appendix C board review. Mara, all fourteen technicians stay employed and your bond is refunded first. Idris, I chose solvency over open access; your unconsented archive leaves intact.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“Send me the signed scrub log and the master checksums. I respect a clean cut more than a loophole—even when I hate the cut.”',
      soleneNote: '“Clean audit protocol. Charter executed at 11:59.”',
      acceptedCost: 'Purged the unconsented outer-rim archive and lost Idris’s partnership so the twelve-world system stayed solvent.',
      matchedPractice: 'teamwork',
    },
  },

  // 6 — Libra Exterior (Gemini Core · Virgo & Pisces Balance)
  {
    exteriorIndex: 6,
    exteriorName: 'Libra',
    signatureOfferTitle: 'Offer balanced mediation and a poised three-way settlement table',
    signatureOfferScene: 'You step between Mara and Idris with measured calm, summarizing both positions so accurately that each nods—until you ask them to meet halfway. Mara cuts across you: “Two weeks ago you listened to my crew projections and said ‘that sounds fair.’” Idris answers from Pluto’s delay: “And when I played you the crossing song, you said ‘we won’t lock them out.’ You agreed with both of us because you never said what ‘fair’ ruled out.”',
    promiseReply: 'You ask what they heard you promise. Your Gemini mind held both valid perspectives effortlessly, and your Libra poise made each partner feel deeply understood—without naming which obligation outranked the other when the clock hit zero.',
    factReply: 'You ask which concrete truth neither side has seen. Mara sends the liquidated bond statement; Idris sends page nine of the charter and the four-world sketch.',
    trapTitle: 'Asking for 48 hours of softer compromise wording',
    trapLabel: 'Ask Solene for 48 hours to draft softer compromise wording',
    trapSpeaker: 'Solene',
    trapOutcome: 'Solene says evenly: “I appreciate your poise—truly. And no. Forty-eight hours is how good projects die politely. Four minutes left.” Idris adds flatly: “Stop trying to make a betrayal sound well-mannered. Pick one.”',
    developedLabel: 'Cut the stalling — assign unequal weight and name what each side loses',
    developedOutcome: 'You drop the mediation posture. “No compromise wording. Both costs are real, and smoothing them over insults all three of you. Scales assign weight, not false equality—here is my call.”',
    fourOpen: {
      headline: 'Refusing the charter cleanly without pretending Mara didn’t lose',
      speech: '“Solene, thank you for clear terms—we decline tonight’s charter. Mara, I am not going to tell you this is balanced or painless. I chose an ungated four-world bridge over fourteen three-year contracts, and I know that leaves you holding the sharpest end after you burned your own bond for us. My first repayment covers your bond in full, I will own Monday’s calls directly, and here is the exact reserve target that would let us rehire. Idris—unlock the four worlds.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“You didn’t try to dress up what you’re costing my crew. That’s the only reason I’m still on this channel. Send the bond wire plan by morning.”',
      soleneNote: '“Gracious refusal, zero theater. The board closes at midnight.”',
      acceptedCost: 'Accepted Mara’s loss of ten crew contracts and full twelve-world reach without pretending it was a fair draw.',
      matchedPractice: 'decisions',
    },
    twelveFull: {
      headline: 'Signing for 14 crew, taking the L cleanly with Idris, logging the review trigger',
      speech: '“Solene, we sign—with one condition on record: we remove every outer-rim recording whose contributor didn’t consent to a tiered gate, even if retuning delays launch two weeks, and we publish the exact adoption threshold that triggers a board review of Appendix C. Mara—your crew keeps their three years, and my first draw pays back your bond. Idris—I’m not going to tell you this is fair. I chose fourteen livelihoods over an open door, and I know that breaks what I promised you on the ridge. Take your unconsented tapes cleanly; I won’t touch them.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: 'Three seconds of static. “You didn’t ask me to clap while you did it. That’s worth something. Keep the open-review threshold public—if you ever actually hit it, send me the log.”',
      soleneNote: '“Exact terms, cleanly bounded. Countersigned.”',
      acceptedCost: 'Chose fourteen livelihoods over an open door, accepted Idris’s exit without gaslighting, and logged the public review trigger.',
      matchedPractice: 'decisions',
    },
  },

  // 7 — Scorpio Exterior (Cancer Core · Aries & Libra Balance) — Mirrors Idris
  {
    exteriorIndex: 7,
    exteriorName: 'Scorpio',
    signatureOfferTitle: 'Name the unspoken fear underneath Mara’s urgency and Idris’s lock',
    signatureOfferScene: 'You cut straight beneath the surface noise, naming what neither partner admitted aloud—that Mara is terrified of failing her people and Idris is terrified of becoming a broker who sold out the rim. Mara snaps back: “Stop diagnosing me like I’m hiding a crime—you’re the one who told me to protect the team at all costs.” Idris replies softly: “And you told me never to trust a benefactor who hides terms on page nine.”',
    promiseReply: 'You ask what they heard you promise. Your Cancer fierce loyalty landed as Scorpio depth—both partners felt seen down to the bone, so each assumed your unstated allegiance belonged solely to the wound they were guarding.',
    factReply: 'You ask for hard evidence instead of hunches. Mara drops the liquidated bond receipt you never suspected; Idris transmits Appendix C and the four-world schematic.',
    trapTitle: 'Treating your sharp hunch as proof of bad faith',
    trapLabel: 'Call out Mara’s silence on the ledger as proof she already sided with Solene',
    trapSpeaker: 'Mara',
    trapOutcome: 'Mara’s voice trembles once, then hardens. “I burned my own bond so you two could finish tuning without panic, and you’re calling that bad faith? Check the receipts instead of your suspicion. Two minutes left.”',
    developedLabel: 'Test your read against both hidden facts — then make a clean cut with zero grudge',
    developedOutcome: 'You set the suspicion down. “Nobody here acted in bad faith. Mara bled quietly for the crew; Idris bled for the rim. One of them still loses tonight—and I’ll own that cut cleanly.”',
    fourOpen: {
      headline: 'Clean four-world cut without villainizing Mara or Solene',
      speech: '“Solene, your terms are honest and incompatible with why we tuned this bridge—we’re declining. Mara, I misread your silence earlier; burning your own bond proved your loyalty beyond doubt. I am still choosing the four-world ungated Chord, which costs ten of your crew their year. I won’t twist that into a moral verdict on you: your bond gets repaid first, and I will face the departing crew directly with you Monday.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“Thank you for dropping the trial and owning the damage straight. Ten people still lose their contracts—meet me on the morning channel.”',
      soleneNote: '“No paranoia, no speechifying. Respectable exit.”',
      acceptedCost: 'Declined full funding and ended ten contracts while refusing to cast Mara’s sacrifice as betrayal.',
      matchedPractice: 'relationships',
    },
    twelveFull: {
      headline: 'Signing for crew survival with zero self-deception about Appendix C',
      speech: '“Solene, we sign—and nobody in this room pretends Appendix C is benign. We pull every unconsented outer-rim recording off the bridge tonight and publish the sunset review metric in plain sight. Mara, your fourteen technicians stay paid and your bond returns immediately. Idris, you read page nine accurately and I’m still choosing the crew over the free rim. Take your master archive cleanly; I won’t hold resentment and I won’t ask you to stay.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“At least you looked straight at the scar instead of renaming it. Send the masters home—we’re square on honesty, even if we’re done building.”',
      soleneNote: '“Recorded. Twelve anchors funded.”',
      acceptedCost: 'Accepted Idris’s departure and a gated outer rim with eyes open, refusing to rationalize away the moral cost.',
      matchedPractice: 'relationships',
    },
  },

  // 8 — Sagittarius Exterior (Leo Core · Taurus & Scorpio Balance)
  {
    exteriorIndex: 8,
    exteriorName: 'Sagittarius',
    signatureOfferTitle: 'Paint the five-year horizon of what the Chord becomes',
    signatureOfferScene: 'You widen the frame to Year Five—imagining twelve sanctuaries sharing music, emergency warnings, and science across the solar ring once the bridge proves itself. Mara cuts straight through the optimism: “Two months ago you told me this project would change how crews live out here—that’s why I recruited fourteen people.” Idris adds quietly: “And you told me the whole point of going far was bringing the outer rim inside the circle.”',
    promiseReply: 'You ask what they heard you promise. Your Leo devotion to a singular work arrived as Sagittarius horizon—so grand that neither partner could tell which near-term casualty you were actually willing to tolerate to get there.',
    factReply: 'You ask what hard ground stops the five-year pitch tonight. Mara posts her liquidated survey bond; Idris posts Appendix C and his stripped-down four-world build.',
    trapTitle: 'Selling big optimism about finding new money next month',
    trapLabel: 'Promise to walk away tonight and raise replacement grant money next month',
    trapSpeaker: 'Mara',
    trapOutcome: 'Mara laughs once, humorless. “Ten families cannot eat ‘next month.’ Show me signed wire transfers or tell me what actually happens Monday at nine. Two minutes left.”',
    developedLabel: 'Drop the rescue fantasy — frame the bounded path honestly with a real date',
    developedOutcome: 'You pull back from Year Five to tomorrow morning. “No phantom investors next month. One real scale, one real loss, and a dated check-in everyone can hold me to.”',
    fourOpen: {
      headline: 'Honest four-world horizon with a dated six-month expansion check',
      speech: '“Solene, we’re declining—I won’t trade the outer rim’s open channel for Year-One reach. Mara, I’m not feeding you fairy tales about miracle money next Tuesday: four anchors keep four crew paid, salvage of the other eight funds bridge severance, and we set a hard six-month review date to see whether open subscriptions can ever rehire. Your bond gets paid back first. Idris, open the four-world line.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“No false promises—just a smaller horizon and real pain on Monday. Put that six-month check-in on the public calendar.”',
      soleneNote: '“Refreshing to hear a visionary count the floor instead of the ceiling. Goodbye.”',
      acceptedCost: 'Shrank a twelve-world vision to four ungated worlds and accepted ten immediate layoffs without promising a miracle rescue.',
      matchedPractice: 'offers',
    },
    twelveFull: {
      headline: 'Bounded twelve-world launch with a dated Appendix C review milestone',
      speech: '“Solene, we sign—not because Appendix C is harmless, but because a bridge that dies in eighteen months reaches zero worlds. We pull every unconsented outer-rim recording tonight, protect all fourteen crew and repay Mara’s bond, and publish a dated twelve-month adoption milestone that forces Appendix C back onto the board agenda. Idris—I chose reach and survival over an ungated start. Take your tapes cleanly; if we earn the leverage to open the rim, you’ll see the date.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“At least you gave it a real date instead of ‘someday.’ I’m still walking tonight—don’t lose the calendar.”',
      soleneNote: '“Twelve-month board review trigger acknowledged. Wire initiates.”',
      acceptedCost: 'Accepted Idris leaving and a gated outer rim today in order to keep twelve-world reach and fourteen jobs alive.',
      matchedPractice: 'offers',
    },
  },

  // 9 — Capricorn Exterior (Virgo Core · Gemini & Sagittarius Balance) — Mirrors Mara
  {
    exteriorIndex: 9,
    exteriorName: 'Capricorn',
    signatureOfferTitle: 'Lay down an executive milestone chart to force compliance before midnight',
    signatureOfferScene: 'You snap the conversation into a crisp milestone table—signing sequence, anchor commissioning dates, audit sign-offs—expecting discipline to restore order. Idris answers without blinking: “Last quarter you tore apart a sloppy charter clause in five minutes; why are you rubber-stamping page nine now?” Mara fires back: “Because we both agreed on a two-year launch schedule, and you’re letting him derail it with twenty minutes left!”',
    promiseReply: 'You ask what they heard you promise. Your Virgo insistence on getting the work right landed as Capricorn authority—Mara assumed your discipline protected the master schedule, while Idris assumed it protected the founding charter.',
    factReply: 'You ask which unlogged dependency broke the schedule. Mara reveals her hidden bond sacrifice; Idris reveals Appendix C’s outer-rim lock and the four-anchor contingency.',
    trapTitle: 'Defending the two-year schedule after its premise broke',
    trapLabel: 'Hold everyone to the original 2-year launch plan we signed in Year 1',
    trapSpeaker: 'Idris',
    trapOutcome: 'Idris holds up page nine. “Appendix C already broke the Year-1 plan. Enforcing an old calendar over a changed contract isn’t discipline—it’s denial. Two minutes left.”',
    developedLabel: 'Throw out the broken schedule — rebuild around one named owner and real cost',
    developedOutcome: 'You cross out the old milestone board. “Year 1’s premise is dead. New sequence, one named owner, one honest casualty, and a hard review date.”',
    fourOpen: {
      headline: 'Rebuilt four-world execution plan with phased severance and bond recovery',
      speech: '“Solene, we decline—a thirty-year institution that violates its own founding spec isn’t durable governance. Idris, unlock the four-world schematic; by 08:00 we lock a zero-debt operating schedule for four anchors and four crew. Mara, I’m not asking you to clean up a mess I made: I own the ten offboarding notices, your liquidated bond clears from asset liquidation on Day 1, and we review solvency every ninety days.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“It’s a harsh rebuild, and ten good engineers still walk out Monday. At least the sequence is real. Put your signature on the Day-1 schedule.”',
      soleneNote: '“Disciplined refusal. Most teams sign contracts they already resent.”',
      acceptedCost: 'Cancelled the twelve-world master plan and ten crew roles to rebuild a smaller, debt-free ungated bridge.',
      matchedPractice: 'teamwork',
    },
    twelveFull: {
      headline: 'Twelve-world execution with mandatory tape scrub and board review gate',
      speech: '“Solene, we sign—and the schedule shifts fourteen days starting tonight so every unconsented outer-rim recording returns to Idris cleanly before commissioning. Mara, all fourteen crew stay on a thirty-six-month contract and your bond settles on the first disbursement. Idris—Appendix C stands, and I won’t spin it as victory. I am logging the exact public threshold that reopens board review; take your archive cleanly.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“Clean sequence, ugly trade. Send the returned masters and publish the gate—don’t bury it in quarterly footnotes.”',
      soleneNote: '“Fourteen-day schedule revision logged. Charter executed.”',
      acceptedCost: 'Accepted Idris’s departure and Appendix C’s outer gate to preserve thirty-six-month crew stability and twelve-world scale.',
      matchedPractice: 'teamwork',
    },
  },

  // 10 — Aquarius Exterior (Libra Core · Cancer & Capricorn Balance)
  {
    exteriorIndex: 10,
    exteriorName: 'Aquarius',
    signatureOfferTitle: 'Diagnose the structural flaw in how grants capture public commons',
    signatureOfferScene: 'You step back to the system diagram and show why Meridian’s funding architecture inevitably creates an inner/outer class divide across the twelve worlds. Mara breaks in, furious: “You’re lecturing a room where ten people lose rent Monday! Last month you told me we’d build an arrangement fair to everyone who put in the work.” Idris nods tightly: “And you said a system’s incentives always reveal its real purpose.”',
    promiseReply: 'You ask what they heard you promise. Your Libra desire for a just arrangement arrived as Aquarius systems critique—leaving Mara feeling reduced to a footnote and Idris convinced you already rejected the Consortium.',
    factReply: 'You ask which concrete human facts sit inside the system diagram. Mara reveals her liquidated bond and fourteen families; Idris shares Appendix C and the four-node off-grid architecture.',
    trapTitle: 'Redesigning consortium governance theory at 11:55 PM',
    trapLabel: 'Draft a decentralized co-op governance charter for Solene’s board to adopt',
    trapSpeaker: 'Solene',
    trapOutcome: 'Solene sets her pen down politely. “Fascinating whitepaper. My board does not rewrite its charter at 11:56 PM while fourteen payrolls hang in the air. Two minutes left—vote on the real room.”',
    developedLabel: 'Separate tonight’s human vote from tomorrow’s structural reform',
    developedOutcome: 'You set the governance paper aside. “No theoretical escape hatch. Tonight is a binary human cost—I’ll make the call first, then publish the open architecture record afterward.”',
    fourOpen: {
      headline: 'Four-node ungated protocol plus open public hardware blueprints',
      speech: '“Solene, we’re declining—institutional capture on page nine breaks the protocol’s premise from day one. Idris, open the four-world schematic; we publish the entire low-cost node blueprint under an open license so outer-rim stations can eventually bolt on without asking Meridian’s permission. Mara, theory doesn’t pay rent: four crew stay on, your bond repays first from surplus frame sales, and I’m personally working the placement desk for all ten departing technicians.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“Open blueprints won’t soften Monday morning for ten people—so make sure that placement desk is real, not another manifesto.”',
      soleneNote: '“Clear architectural refusal. Let’s see if an ungated four-node model survives winter.”',
      acceptedCost: 'Declined thirty-six months of funding and cut ten crew contracts to preserve an ungated four-node protocol.',
      matchedPractice: 'decisions',
    },
    twelveFull: {
      headline: 'Signing for crew solvency while publishing an open Appendix C sunset audit',
      speech: '“Solene, we sign—because letting fourteen technicians absorb the crash of an unfunded ideal is its own structural failure. We return every unconsented outer-rim recording to Idris tonight, repay Mara’s bond on Wire 1, and publish the exact network usage threshold that puts Appendix C back before the board. Idris—I chose the living crew inside the system over keeping the architecture pure. Take your tapes cleanly.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“You didn’t hide behind ‘systems are complicated.’ That’s something. Hand back the drives; I’ll watch whether your public audit ever moves a single vote.”',
      soleneNote: '“Charter countersigned. Audit threshold attached to public record.”',
      acceptedCost: 'Accepted a gated outer rim and Idris’s departure rather than letting fourteen workers absorb the cost of systemic purity.',
      matchedPractice: 'decisions',
    },
  },

  // 11 — Pisces Exterior (Scorpio Core · Leo & Aquarius Balance)
  {
    exteriorIndex: 11,
    exteriorName: 'Pisces',
    signatureOfferTitle: 'Invoke the living sound and meaning of the Chord across the dark worlds',
    signatureOfferScene: 'You describe what the ring sounds like when light and voice finally cross the void—trying to pull Mara and Idris back into the shared dream that made two years of exhaustion worth it. Idris’s voice drops: “When I sat in the dark on Pluto, you told me we’d never sell out what hurts.” Mara replies, hoarse: “And when I couldn’t sleep in April, you told me the vision meant making a home the crew could actually live inside.”',
    promiseReply: 'You ask what they heard you promise. Your Scorpio depth felt the stakes silently and your Pisces imagination rendered them so vividly that each partner heard their own dearest truth reflected back—until reality demanded a hard boundary.',
    factReply: 'You ask what plain, unromantic fact broke the dream tonight. Mara shares the bond she liquidated in secret; Idris plays the Pluto crossing song beside page nine’s fee schedule.',
    trapTitle: 'Playing the Pluto song hoping beauty dissolves a financial trade-off',
    trapLabel: 'Play the Pluto crossing song over the open channel to soften the room',
    trapSpeaker: 'Mara',
    trapOutcome: 'The solitary voice crosses the static, achingly clear. Mara listens until the final note, eyes wet and jaw tight. “It’s gorgeous. And it still doesn’t tell me what I say to ten families on Monday. Stop showing me what we’re losing and tell me what we’re choosing.”',
    developedLabel: 'Name tomorrow morning plainly — and own the half you are giving up',
    developedOutcome: 'You mute the playback. “No fog, no hiding inside the music. I can see both tomorrows clearly—and whichever one I pick leaves an empty place I won’t romanticize.”',
    fourOpen: {
      headline: 'Quiet four-world sky where Pluto sings free beside ten dark workbenches',
      speech: '“Solene, we’re declining the charter. Tomorrow morning is going to look like this: four worlds lit, Pluto’s crossing song moving free across the dark, and ten empty workbenches on the main deck because I couldn’t keep everyone. Mara, I won’t poetize what that costs your crew—your bond comes back first out of hardware liquidation, and I stand right beside you on Monday’s calls. Idris, unlock the four worlds.”',
      partnerResponseSpeaker: 'Mara',
      partnerResponse: '“Thank you for seeing the empty benches instead of just the song. Be on the Venus line at 08:00.”',
      soleneNote: '“Unsentimental clarity—rare when people care this much. Good night.”',
      acceptedCost: 'Chose an ungated four-world song and owned the ten dark workbenches left behind without romanticizing the sacrifice.',
      matchedPractice: 'relationships',
    },
    twelveFull: {
      headline: 'Blazing twelve-world chorus with an empty chair where Idris stood',
      speech: '“Solene, we sign. Tomorrow morning is going to look like this: all twelve anchors lit, fourteen technicians walking onto paid shifts, Mara’s bond restored—and an empty chair where Idris used to sit, with a locked gate on the outer rim we haven’t earned open yet. Idris, take every unconsented recording back tonight; we won’t lock that woman’s voice behind glass. I’m publishing the review trigger in daylight and carrying the gap honestly.”',
      partnerResponseSpeaker: 'Idris',
      partnerResponse: '“You didn’t blur the empty chair out of the picture. Send the drives back clean—and don’t forget what you left outside the door.”',
      soleneNote: '“Clear eyes, clear terms. Twelve-world charter executed.”',
      acceptedCost: 'Accepted an empty chair where Idris stood and an outer-rim debt so all twelve worlds and fourteen crew stayed lit.',
      matchedPractice: 'relationships',
    },
  },
];

export interface JournalEssayMatch {
  slug: string;
  title: string;
  reason: string;
  practiceArea: MatchedPracticeAreaId;
}

export function getExteriorStoryBeat(exteriorIndex: number): ExteriorStoryBeat {
  const idx = ((exteriorIndex % 12) + 12) % 12;
  return OPEN_CHORD_EXTERIOR_BEATS[idx];
}

export function getCastMirrorLines(exteriorIndex: number): CastMirrorLines | null {
  const idx = ((exteriorIndex % 12) + 12) % 12;
  return EXTERIOR_MIRROR_LINES[idx] ?? null;
}

export function getOriginForElement(element: ZodiacElement): ElementalOriginSpec {
  return ELEMENTAL_ORIGINS[element];
}

export function getCivilizationForPlanet(signIndex: number): PlanetaryCivilizationSpec {
  const idx = ((signIndex % 12) + 12) % 12;
  return PLANETARY_CIVILIZATIONS[idx];
}

export function getExecutionForVote(exteriorIndex: number, vote: MidnightVoteId): VoteExecution {
  if (vote === 'undecided_silence') return ENDING_FIVE_SILENCE;
  const beat = getExteriorStoryBeat(exteriorIndex);
  return vote === 'four_open' ? beat.fourOpen : beat.twelveFull;
}

export function getEpilogueTargetPlanet(vote: MidnightVoteId, exteriorIndex: number): {
  signIndex: number;
  title: string;
  description: string;
} {
  if (vote === 'four_open') {
    return {
      signIndex: OPEN_CHORD_CAST.idris.exteriorIndex, // Pluto (7)
      title: 'Walk Pluto’s Sputnik Planitia with Idris',
      description: 'See The Rim-Walkers’ hearth-beacons blazing open across the glacier as Pluto’s crossing song travels free.',
    };
  }
  if (vote === 'twelve_full') {
    return {
      signIndex: OPEN_CHORD_CAST.mara.exteriorIndex, // Saturn (9)
      title: 'Walk Saturn’s Drydocks with Mara',
      description: 'See The Ring-Stewards at full shift beneath the Cassini rings—and pause at the overlook where Idris left his key.',
    };
  }
  return {
    signIndex: ((exteriorIndex % 12) + 12) % 12,
    title: 'Walk the Empty Overlook (12:01 AM)',
    description: 'Walk your Exterior landmark alone under dimmed lanterns after the midnight deadline closed unsigned.',
  };
}

export function getAudioCaptionForState(state: OpenChordAudioState): string {
  if (state === 'four_open') {
    return 'Acoustic bridge shifted: four-world open chord — spare, ungated harmonic resonance.';
  }
  if (state === 'twelve_full') {
    return 'Acoustic bridge shifted: twelve-world Meridian chord — full harmonic resonance with an unresolved outer-rim fifth.';
  }
  if (state === 'silence') {
    return 'Acoustic bridge offline: 12:01 AM unresolved wind drone across twelve dark anchors.';
  }
  return 'Acoustic bridge locked: fractured dissonance across opposite sides of the ring.';
}

export function getMatchedJournalEssay(
  exteriorIndex: number,
  chordState: OpenChordState,
): JournalEssayMatch {
  const beat = getExteriorStoryBeat(exteriorIndex);
  const voteExecution =
    chordState.midnightVote === 'undecided_silence'
      ? ENDING_FIVE_SILENCE
      : chordState.midnightVote === 'four_open'
        ? beat.fourOpen
        : beat.twelveFull;

  if (chordState.midnightVote === 'undecided_silence' || chordState.chapter4Call === 'temptation') {
    return {
      slug: 'how-to-take-an-l-with-dignity',
      title: 'How to Take an L With Dignity',
      reason: 'When both sides are right, stalling burns margin, and someone still loses.',
      practiceArea: 'decisions',
    };
  }

  const sharesCastExterior = exteriorIndex === 9 || exteriorIndex === 7 || exteriorIndex === 2;
  const changedLean =
    (chordState.firstCall === 'mara' && chordState.heavierWeight === 'commons') ||
    (chordState.firstCall === 'idris' && chordState.heavierWeight === 'crew');

  if (sharesCastExterior || changedLean) {
    return {
      slug: 'the-quietest-person-already-decided',
      title: 'The Quietest Person Already Decided',
      reason: 'Unpacking Mara’s Starter/Adapter flip and Idris’s Anchor/Starter flip in high-stakes rooms.',
      practiceArea: 'teamwork',
    };
  }

  if (chordState.chapter2Probe === 'promise') {
    return {
      slug: 'the-120-degree-shift',
      title: 'The 120-Degree Shift',
      reason: 'Why what you meant privately landed as a different promise on the other side of the ring.',
      practiceArea: 'relationships',
    };
  }

  if (voteExecution.matchedPractice === 'offers') {
    return {
      slug: 'maras-ledger-and-idris-tape',
      title: 'Mara’s Ledger and Idris’s Tape',
      reason: 'Two honest people building opposite realities out of the exact same silence.',
      practiceArea: 'offers',
    };
  }

  return {
    slug: 'how-to-take-an-l-with-dignity',
    title: 'How to Take an L With Dignity',
    reason: 'Setting a closing time, naming the reopening fact, and keeping courtesy alive after a hard call.',
    practiceArea: voteExecution.matchedPractice,
  };
}

export function getReflectionPromptsForVote(
  vote: MidnightVoteId,
  exteriorName: string,
): readonly [string, string, string] {
  if (vote === 'undecided_silence') {
    return [
      'Think of a decision you postponed past the real closing time hoping a painless third option would appear. What did waiting cost everyone involved?',
      `When you lead with ${exteriorName} outward style, what polite stall sounds most reasonable to you five minutes before a hard deadline?`,
      'What single closing time and non-negotiable criterion will you put in writing before your next difficult trade-off?',
    ];
  }
  if (vote === 'four_open') {
    return [
      'Think of a commitment you recently kept small so it stayed honest. Who absorbed the cost of that boundary, and did you name it plainly?',
      `When you lead with ${exteriorName} outward style, what promise are people most likely to infer unless you state what your offer excludes?`,
      'What concrete date or measurable condition would actually justify scaling back up—without pretending there is no trade-off?',
    ];
  }
  return [
    'Think of a real obligation where protecting the people already depending on you meant accepting an imperfect structure. Did you own the cost without asking the dissenting voice to applaud?',
    `When you lead with ${exteriorName} outward style, how do you keep a temporary compromise from quietly turning into permanent drift?`,
    'What single public threshold or review date would force you to reopen the unpaid debt instead of forgetting it once the noise dies down?',
  ];
}

/**
 * Resolves ?story= query routes:
 * - `chord` is the flagship route
 * - `relay` silently aliases to `chord` so zero legacy bookmarks break
 */
export function readStoryRoute(search: string): 'chord' | null {
  const story = new URLSearchParams(search).get('story');
  if (story === 'chord' || story === 'relay') return 'chord';
  return null;
}
