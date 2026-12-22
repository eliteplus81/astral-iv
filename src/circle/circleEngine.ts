import {
  DEFAULT_AVATAR,
  EYE_TONE_OPTIONS,
  GARMENT_PALETTES,
  HAIR_PRESETS,
  HERITAGE_OPTIONS,
  SKIN_PRESETS,
  TRIM_COLORS,
  type AvatarProfile,
  type AvatarStyleId,
  type BodyFormId,
  type CrownStyleId,
  type EyeToneId,
  type GarmentStyleId,
  type HairStyleId,
  type HeritageId,
  type TrimFinishId,
} from '../avatar/avatarConfig';
import {
  getArchetypeByCore,
  ZODIAC_SIGNS,
  type FourSignArchetype,
  type ZodiacElement,
  type ZodiacModality,
  type ZodiacSignDefinition,
} from '../framework/zodiac';
import { getOperatingManualByExterior } from '../framework/operatingManual';
import { describeTextCrossWires } from '../framework/politeAmbiguity';

export interface CircleMember {
  id: string;
  name: string;
  roleTag: string;
  coreIndex: number; // 0..11
  avatar: AvatarProfile;
  createdAt: number;
}

export type BeamFilter = 'all' | 'exterior' | 'cross' | 'core';

const CIRCLE_STORAGE_KEY = 'astral_iv_circle_v1';

const HAIR_STYLE_LIST: readonly HairStyleId[] = ['swept', 'flowing', 'coils', 'bob', 'braids'];
const GARMENT_STYLE_LIST: readonly GarmentStyleId[] = ['tunic', 'mantle', 'cloak'];
const CROWN_STYLE_LIST: readonly CrownStyleId[] = ['halo', 'crescent', 'prism', 'none'];
const TRIM_LIST: readonly TrimFinishId[] = ['champagne', 'silver', 'bismuth', 'copper'];
const HERITAGE_LIST: readonly HeritageId[] = HERITAGE_OPTIONS.map((h) => h.id);
const EYE_TONE_LIST: readonly EyeToneId[] = EYE_TONE_OPTIONS.map((e) => e.id);
const LEGACY_SKIN_MAP = [6, 5, 3, 1, 7, 7, 8];

/**
 * Privacy-Safe Compact Share Token (Blueprint Safeguard #16)
 * Format (v2, 10 chars): A4-<core><skin><hStyle><hCol><gStyle+form+style><gPal><trim><crown><heritage*5+eye><chk>
 * Backward-compatible: cleanly decodes BOTH 10-char v2 tokens AND legacy 9-char v1 tokens. Zero PII.
 */
export function encodeShareToken(coreIndex: number, avatar: AvatarProfile): string {
  const c = ((coreIndex % 12) + 12) % 12;
  const skinIdx = Math.max(0, SKIN_PRESETS.findIndex((p) => p.hex.toLowerCase() === avatar.skinTone.toLowerCase()));
  const hStyleIdx = Math.max(0, HAIR_STYLE_LIST.indexOf(avatar.hairStyle));
  const hColIdx = Math.max(0, HAIR_PRESETS.findIndex((p) => p.hex.toLowerCase() === avatar.hairColor.toLowerCase()));
  const gStyleIdx = Math.max(0, GARMENT_STYLE_LIST.indexOf(avatar.garmentStyle));
  const styleOffset = avatar.avatarStyle === 'mixamo' ? 12 : avatar.avatarStyle === 'realist' ? 6 : 0;
  const gStylePacked = gStyleIdx + (avatar.bodyForm === 'masculine' ? 3 : 0) + styleOffset;
  const gPalIdx = Math.max(0, GARMENT_PALETTES.findIndex((p) => p.primary.toLowerCase() === avatar.garmentPrimary.toLowerCase()));
  const trimIdx = Math.max(0, TRIM_LIST.indexOf(avatar.trimFinish));
  const crownIdx = Math.max(0, CROWN_STYLE_LIST.indexOf(avatar.crownStyle));
  const herIdx = Math.max(0, HERITAGE_LIST.indexOf(avatar.heritage === 'global' ? 'latine' : (avatar.heritage ?? 'latine')));
  const eyeIdx = Math.max(0, EYE_TONE_LIST.indexOf(avatar.eyeTone ?? 'deep_brown'));
  const featPacked = herIdx * 5 + eyeIdx; // 0..34 (fits cleanly in 1 base-36 char!)

  const digits = [c, skinIdx, hStyleIdx, hColIdx, gStylePacked, gPalIdx, trimIdx, crownIdx, featPacked];
  const checksum = digits.reduce((acc, v, i) => (acc + v * (i + 3)) % 36, 0);
  return 'A4-' + [...digits, checksum].map((n) => n.toString(36).toUpperCase()).join('');
}

export interface DecodedShareToken {
  coreIndex: number;
  avatar: AvatarProfile;
  token: string;
}

export function decodeShareToken(rawInput: string): DecodedShareToken | null {
  const clean = rawInput.trim().toUpperCase();
  const match = clean.match(/A4-([0-9A-Z]{9,10})/);
  if (!match) return null;
  const body = match[1];
  const vals = [...body].map((ch) => parseInt(ch, 36));
  if (vals.some((n) => Number.isNaN(n))) return null;

  const isV2 = vals.length === 10;
  const dataLen = isV2 ? 9 : 8;
  const chk = vals[dataLen];
  const expectedChk = vals.slice(0, dataLen).reduce((acc, v, i) => (acc + v * (i + 3)) % 36, 0);
  const [c, skinRaw, hStyleIdx, hColIdx, gStyleRaw, gPalIdx, trimIdx, crownIdx] = vals;
  if (chk !== expectedChk || c < 0 || c > 11) return null;

  const skinIdx = isV2 ? skinRaw : (LEGACY_SKIN_MAP[skinRaw] ?? 4);
  const skin = SKIN_PRESETS[skinIdx] ?? SKIN_PRESETS[4];
  const hairStyle = HAIR_STYLE_LIST[hStyleIdx] ?? DEFAULT_AVATAR.hairStyle;
  const hairCol = HAIR_PRESETS[hColIdx] ?? HAIR_PRESETS[0];
  const avatarStyle: AvatarStyleId = gStyleRaw >= 12 ? 'mixamo' : gStyleRaw >= 6 ? 'realist' : 'anime';
  const bodyForm: BodyFormId = (gStyleRaw % 6) >= 3 ? 'masculine' : 'feminine';
  const garmentStyle = GARMENT_STYLE_LIST[gStyleRaw % 3] ?? DEFAULT_AVATAR.garmentStyle;
  const gPal = GARMENT_PALETTES[gPalIdx] ?? GARMENT_PALETTES[0];
  const trimFinish = TRIM_LIST[trimIdx] ?? DEFAULT_AVATAR.trimFinish;
  const crownStyle = CROWN_STYLE_LIST[crownIdx] ?? DEFAULT_AVATAR.crownStyle;

  let heritage: HeritageId = 'global';
  let eyeTone: EyeToneId = 'deep_brown';
  if (isV2) {
    const feat = vals[8];
    heritage = HERITAGE_LIST[Math.floor(feat / 5)] ?? 'global';
    eyeTone = EYE_TONE_LIST[feat % 5] ?? 'deep_brown';
  }

  return {
    coreIndex: c,
    token: `A4-${body}`,
    avatar: {
      ...DEFAULT_AVATAR,
      avatarStyle,
      bodyForm,
      heritage,
      eyeTone,
      skinTone: skin.hex,
      skinCelestialSheen: skin.sheen,
      hairStyle,
      hairColor: hairCol.hex,
      garmentStyle,
      garmentPrimary: gPal.primary,
      garmentSecondary: gPal.secondary,
      trimFinish,
      crownStyle,
    },
  };
}

export function buildAvatarForCore(
  coreIndex: number,
  forcedForm?: BodyFormId,
  forcedStyle?: AvatarStyleId,
  overrides?: Partial<AvatarProfile>,
): AvatarProfile {
  const arch = getArchetypeByCore(coreIndex);
  const el = arch.exterior.element;
  const palMap: Record<ZodiacElement, number> = {
    Fire: 2, // Solar Silk
    Earth: 1, // Abyssal Jade
    Air: 0, // Opal Celadon
    Water: 3, // Cerulean Glass
  };
  const pal = GARMENT_PALETTES[palMap[el]];
  const heritage = HERITAGE_LIST[coreIndex % HERITAGE_LIST.length];
  const skinByHeritage: Record<HeritageId, number> = {
    african: 0,
    east_african: 1,
    south_asian: 3,
    east_asian: 6,
    latine: 4,
    mena: 5,
    european: 8,
    global: 4,
  };
  const skin = SKIN_PRESETS[skinByHeritage[heritage]] ?? SKIN_PRESETS[4];
  const hairStyle = HAIR_STYLE_LIST[coreIndex % HAIR_STYLE_LIST.length];
  const hair = HAIR_PRESETS[coreIndex % 3]; // Natural dark/chestnut tones for global defaults
  const eyeTone = EYE_TONE_LIST[coreIndex % 2]; // Deep Brown & Amber Hazel
  const crown = CROWN_STYLE_LIST[coreIndex % 3];
  const trim = TRIM_LIST[coreIndex % TRIM_LIST.length];
  const garment = GARMENT_STYLE_LIST[coreIndex % GARMENT_STYLE_LIST.length];
  return {
    ...DEFAULT_AVATAR,
    avatarStyle: forcedStyle ?? 'mixamo',
    bodyForm: forcedForm ?? (coreIndex % 2 === 0 ? 'feminine' : 'masculine'),
    heritage,
    eyeTone,
    skinTone: skin.hex,
    skinCelestialSheen: skin.sheen,
    hairStyle,
    hairColor: hair.hex,
    garmentStyle: garment,
    garmentPrimary: pal.primary,
    garmentSecondary: pal.secondary,
    trimFinish: trim,
    crownStyle: crown,
    ...overrides,
  };
}

export function loadSavedCircle(): CircleMember[] {
  try {
    const raw = localStorage.getItem(CIRCLE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CircleMember[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m) => typeof m.coreIndex === 'number' && m.coreIndex >= 0 && m.coreIndex <= 11)
      .slice(0, 6);
  } catch {
    return [];
  }
}

export function persistCircle(members: CircleMember[]) {
  try {
    localStorage.setItem(CIRCLE_STORAGE_KEY, JSON.stringify(members.slice(0, 6)));
  } catch {
    // Ignore storage errors
  }
}

/** Curated globally diverse starter presets so users can immediately inspect Dual & Team 3D Constellations */
export const SAMPLE_CIRCLE_PRESETS: readonly {
  id: string;
  label: string;
  description: string;
  members: readonly {
    name: string;
    roleTag: string;
    coreIndex: number;
    bodyForm?: BodyFormId;
    avatarStyle?: AvatarStyleId;
    overrides?: Partial<AvatarProfile>;
  }[];
}[] = [
  {
    id: 'cofounder_duo',
    label: 'Co-Founder Duo',
    description: 'Adds a Taurus Exterior (Capricorn Core — Fixed business-minded operations) beside your architecture.',
    members: [
      {
        name: 'Amara',
        roleTag: 'Operations · Fixed Ext',
        coreIndex: 9,
        bodyForm: 'feminine',
        avatarStyle: 'mixamo',
        overrides: {
          heritage: 'african',
          skinTone: '#3E2318',
          skinCelestialSheen: 0.20,
          hairStyle: 'coils',
          hairColor: '#1B2129',
          eyeTone: 'deep_brown',
        },
      },
    ],
  },
  {
    id: 'four_element_venture',
    label: '4-Element Venture Team',
    description: 'Summons 3 complementary Exteriors (Taurus Earth, Leo Fire, Scorpio Water) across global heritages.',
    members: [
      {
        name: 'Amara',
        roleTag: 'Operations · Taurus Ext',
        coreIndex: 9,
        bodyForm: 'feminine',
        avatarStyle: 'mixamo',
        overrides: {
          heritage: 'african',
          skinTone: '#5C3422',
          skinCelestialSheen: 0.19,
          hairStyle: 'braids',
          hairColor: '#1B2129',
          eyeTone: 'deep_brown',
        },
      },
      {
        name: 'Dev',
        roleTag: 'Brand Lead · Leo Ext',
        coreIndex: 0,
        bodyForm: 'masculine',
        avatarStyle: 'mixamo',
        overrides: {
          heritage: 'south_asian',
          skinTone: '#A96E4B',
          skinCelestialSheen: 0.16,
          hairStyle: 'flowing',
          hairColor: '#1B2129',
          eyeTone: 'deep_brown',
        },
      },
      {
        name: 'Mei',
        roleTag: 'Strategy · Scorpio Ext',
        coreIndex: 3,
        bodyForm: 'feminine',
        avatarStyle: 'mixamo',
        overrides: {
          heritage: 'east_asian',
          skinTone: '#DFB48E',
          skinCelestialSheen: 0.14,
          hairStyle: 'bob',
          hairColor: '#1B2129',
          eyeTone: 'deep_brown',
        },
      },
    ],
  },
];

export interface CrossLayerBridge {
  kind: 'exterior_pair' | 'core_pair' | 'cross_echo';
  fromSign: ZodiacSignDefinition;
  toSign: ZodiacSignDefinition;
  label: string;
  insight: string;
  color: string;
}

export interface DualConstellationAnalysis {
  self: FourSignArchetype;
  other: FourSignArchetype;
  bridges: CrossLayerBridge[];
  exactCrossEchoes: string[];
  modalityNote: string;
  commercialComplement: string;
  textCrossWires: {
    summary: string;
    bridgePrompt: string;
  };
  protocol: {
    leverage: string;
    watchpoint: string;
    ownership: string;
    grounding: string;
  };
}

/**
 * Strictly Framework-Grounded Dual Comparison (Zero fabricated attraction matrices!)
 * Evaluates confirmed 4-sign geometry: Exterior propositions, exact cross-layer sign matches,
 * Modality Inversions, elemental cycles, and Fixed-Exterior business-minded orientation.
 */
export function analyzeDualConstellation(
  selfCoreIndex: number,
  otherCoreIndex: number,
  otherName: string,
  translate: (key: string) => string = (key) => key,
): DualConstellationAnalysis {
  const self = getArchetypeByCore(selfCoreIndex);
  const other = getArchetypeByCore(otherCoreIndex);
  const selfManual = getOperatingManualByExterior(self.exterior.index);
  const otherManual = getOperatingManualByExterior(other.exterior.index);
  const phrase = (template: string, values: Record<string, string>) =>
    translate(template).replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
  const label = (s: string) => translate(s).toLowerCase();
  const firstRisk = label(selfManual.centralRisk.name);
  const secondRisk = label(otherManual.centralRisk.name);

  const bridges: CrossLayerBridge[] = [];
  const exactCrossEchoes: string[] = [];

  // 1. Primary Exterior <-> Exterior Bridge
  bridges.push({
    kind: 'exterior_pair',
    fromSign: self.exterior,
    toSign: other.exterior,
    label: `${self.exterior.name} × ${other.exterior.name} Exterior`,
    insight: `Outward exchange between "${self.exterior.sells}" and "${other.exterior.sells}".`,
    color: '#F0FFF9',
  });

  // 2. Primary Core <-> Core Bridge
  bridges.push({
    kind: 'core_pair',
    fromSign: self.core,
    toSign: other.core,
    label: `${self.core.name} × ${other.core.name} Core`,
    insight: `Underlying engines: ${self.core.modality} ${self.core.element} paired with ${other.core.modality} ${other.core.element}.`,
    color: '#FFE46B',
  });

  // 3. Detect Exact Cross-Layer Structural Echoes (confirmed exact sign geometry!)
  const selfIntIdx = self.internals.map((s) => s.index);
  const otherIntIdx = other.internals.map((s) => s.index);

  if (self.exterior.index === other.exterior.index) {
    exactCrossEchoes.push(
      translate('You share all four signs. Notice when you both fall back on the same habit.'),
    );
  } else {
    if (self.exterior.index === other.core.index) {
      exactCrossEchoes.push(
        phrase("{sign} is your outward style and {name}’s inner drive. Ask whether that feels familiar.", { sign: translate(self.exterior.name), name: otherName }),
      );
      bridges.push({
        kind: 'cross_echo',
        fromSign: self.exterior,
        toSign: other.core,
        label: `Exterior → Core Resonance (${self.exterior.name})`,
        insight: `Your outward ${self.exterior.name} expression aligns directly with ${otherName}'s ${other.core.name} Core.`,
        color: '#FF5C8A',
      });
    }
    if (other.exterior.index === self.core.index) {
      exactCrossEchoes.push(
        phrase("{sign} is {name}’s outward style and your inner drive. When do you keep that trait private?", { sign: translate(other.exterior.name), name: otherName }),
      );
      bridges.push({
        kind: 'cross_echo',
        fromSign: other.exterior,
        toSign: self.core,
        label: `Core ← Exterior Resonance (${self.core.name})`,
        insight: `${otherName}'s outward ${other.exterior.name} expression mirrors your private ${self.core.name} Core.`,
        color: '#FF5C8A',
      });
    }
    if (otherIntIdx.includes(self.exterior.index)) {
      exactCrossEchoes.push(
        phrase("{sign} is your outward style and one of {name}’s balance signs. How do you each use it?", { sign: translate(self.exterior.name), name: otherName }),
      );
      bridges.push({
        kind: 'cross_echo',
        fromSign: self.exterior,
        toSign: other.core,
        label: `Exterior × Internal Echo (${self.exterior.name})`,
        insight: `Your Exterior directly mirrors ${otherName}'s internal ${self.exterior.name} axis.`,
        color: '#38FFD6',
      });
    }
    if (selfIntIdx.includes(other.exterior.index)) {
      exactCrossEchoes.push(
        phrase("{sign} is {name}’s outward style and one of your balance signs. How do you each use it?", { sign: translate(other.exterior.name), name: otherName }),
      );
      bridges.push({
        kind: 'cross_echo',
        fromSign: other.exterior,
        toSign: self.core,
        label: `Internal × Exterior Echo (${other.exterior.name})`,
        insight: `${otherName}'s Exterior mirrors your internal ${other.exterior.name} axis.`,
        color: '#38FFD6',
      });
    }
    const sharedInternals = self.internals.filter((s) => otherIntIdx.includes(s.index));
    if (sharedInternals.length === 2) {
      exactCrossEchoes.push(
        phrase("You share {first} and {second} as balance signs. Consider a decision together from both perspectives.", {
          first: translate(sharedInternals[0].name), second: translate(sharedInternals[1].name),
        }),
      );
    }
    if (self.exterior.element === other.exterior.element) {
      exactCrossEchoes.push(
        phrase("Your outward styles share the same element ({element}). Where do you approach a task in similar ways?", {
          element: translate(self.exterior.element),
        }),
      );
    }
  }

  // Modality pairing note (strictly from confirmed Modality Inversion table)
  const mA = self.exterior.modality;
  const mB = other.exterior.modality;
  const pace = { Cardinal: 'getting started', Fixed: 'keeping things steady', Mutable: 'adapting as you go' };
  const modalityNote =
    mA === mB
      ? phrase("You both tend to favour {first}. Agree who decides if you get stuck.", {
          first: translate(pace[mA]),
        })
      : phrase("You tend to favour {first}. For {name}, the tendency is {second}. When would each approach help?", {
          first: translate(pace[mA]), second: translate(pace[mB]), name: otherName,
        });

  const commercialComplement = `You naturally sell "${self.exterior.sells}" (${selfManual.commercialSpecialization.split(',')[0].toLowerCase()}), while ${otherName} sells "${other.exterior.sells}" (${otherManual.commercialSpecialization.split(',')[0].toLowerCase()}).`;

  const textCrossWires = describeTextCrossWires(selfCoreIndex, otherCoreIndex, otherName);

  return {
    self,
    other,
    bridges,
    exactCrossEchoes,
    modalityNote,
    commercialComplement,
    textCrossWires,
    protocol: {
      leverage: phrase("Your strength is {first}. For {name}, it’s {second}. Choose a task that uses both.", {
        first: label(self.exterior.sells), second: label(other.exterior.sells), name: otherName,
      }),
      watchpoint: phrase(
        firstRisk === secondRisk
          ? "You may both fall into the same trap — {first}. Agree on the scope and deadline first."
          : "Watch for two pitfalls — {first} and {second}. Agree on the scope and deadline first.",
        { first: firstRisk, second: secondRisk },
      ),
      ownership: 'Give each task one owner. Choose based on what each person has shown they can do.',
      grounding: 'Use this as a conversation starter. Base important decisions on what people actually do.',
    },
  };
}

export interface TeamConstellationAnalysis {
  roster: {
    id: string;
    name: string;
    roleTag: string;
    isSelf: boolean;
    archetype: FourSignArchetype;
    avatar: AvatarProfile;
  }[];
  elementCounts: Record<ZodiacElement, number>;
  modalityCounts: Record<ZodiacModality, number>;
  coveredSignIndices: number[];
  missingElements: ZodiacElement[];
  fixedBusinessCount: number;
  propositions: { name: string; sign: string; sells: string }[];
  recommendations: string[];
}

export function analyzeTeamConstellation(
  selfCoreIndex: number,
  selfAvatar: AvatarProfile,
  members: CircleMember[],
): TeamConstellationAnalysis {
  const roster = [
    {
      id: 'self',
      name: 'You',
      roleTag: 'Anchor',
      isSelf: true,
      archetype: getArchetypeByCore(selfCoreIndex),
      avatar: selfAvatar,
    },
    ...members.map((m) => ({
      id: m.id,
      name: m.name,
      roleTag: m.roleTag,
      isSelf: false,
      archetype: getArchetypeByCore(m.coreIndex),
      avatar: m.avatar,
    })),
  ];

  const elementCounts: Record<ZodiacElement, number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  const modalityCounts: Record<ZodiacModality, number> = { Cardinal: 0, Fixed: 0, Mutable: 0 };
  const coveredSet = new Set<number>();
  const propositions: { name: string; sign: string; sells: string }[] = [];

  roster.forEach((r) => {
    const ext = r.archetype.exterior;
    elementCounts[ext.element]++;
    modalityCounts[ext.modality]++;
    coveredSet.add(ext.index);
    propositions.push({ name: r.name, sign: ext.name, sells: ext.sells });
  });

  const missingElements = (['Fire', 'Earth', 'Air', 'Water'] as ZodiacElement[]).filter(
    (el) => elementCounts[el] === 0,
  );
  const fixedBusinessCount = modalityCounts.Fixed;

  const recommendations: string[] = [];
  if (fixedBusinessCount === 0) {
    recommendations.push(
      'No Fixed Exterior (Taurus, Leo, Scorpio, Aquarius) on the roster yet — consider adding proven operational durability and Cardinal-Core commercial drive.',
    );
  } else {
    recommendations.push(
      `${fixedBusinessCount} Fixed Exterior ${fixedBusinessCount === 1 ? 'member anchors' : 'members anchor'} confirmed business-minded steadiness backed by Cardinal Core initiative.`,
    );
  }
  if (missingElements.length > 0) {
    const elRoleHint: Record<ZodiacElement, string> = {
      Fire: 'Fire Exteriors (action, personhood, optimistic expansion)',
      Earth: 'Earth Exteriors (tangibility/results, practical competence, long-term execution)',
      Air: 'Air Exteriors (data clarity, social connection, systems architecture)',
      Water: 'Water Exteriors (emotional bonds, in-depth intuition, creative dreams)',
    };
    recommendations.push(
      `Elemental gap in ${missingElements.join(' & ')} — watch for uncovered leverage in ${missingElements.map((e) => elRoleHint[e]).join('; ')}.`,
    );
  } else {
    recommendations.push(
      'All four Exterior elements (Fire, Earth, Air, Water) are represented — balance clear domain ownership so distinct strengths compound instead of overlapping.',
    );
  }
  recommendations.push(
    'Real-world guardrail: hire and assign ownership strictly on verified competence, evidence, and execution history—keep zodiac coverage distinct from individual capability.',
  );

  return {
    roster,
    elementCounts,
    modalityCounts,
    coveredSignIndices: [...coveredSet],
    missingElements,
    fixedBusinessCount,
    propositions,
    recommendations,
  };
}

export function getSignByIndex(idx: number): ZodiacSignDefinition {
  return ZODIAC_SIGNS[((idx % 12) + 12) % 12];
}

export function getTrimHex(trim: TrimFinishId): string {
  return TRIM_COLORS[trim].hex;
}
