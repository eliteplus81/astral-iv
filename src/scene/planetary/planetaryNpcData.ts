import type { AvatarProfile } from '../../avatar/avatarConfig';
import type { AvatarEmoteId } from '../../avatar/humanKinematics';
import {
  OPEN_CHORD_CAST,
  type ChordPartnerId,
  type HeroNpcId,
  type MidnightVoteId,
} from '../../framework/openChordStory';
import {
  getRouteCenterX,
  sampleFloatingStructureHeight,
  samplePlanetTerrainHeight,
} from './planetaryTerrain';

export interface ActivePlanetNpcSpec {
  id: HeroNpcId;
  name: string;
  roleTitle: string;
  position: readonly [number, number, number];
  baseYaw: number;
  avatar: AvatarProfile;
  coreIndex: number;
  idleEmote: AvatarEmoteId;
}

/** Bespoke racially diverse Mixamo AvatarProfile looks for Mara, Idris, and Solene */
export const HERO_NPC_AVATARS: Readonly<Record<HeroNpcId, AvatarProfile>> = {
  mara: {
    avatarStyle: 'mixamo',
    bodyForm: 'feminine',
    heritage: 'latine',
    eyeTone: 'deep_brown',
    skinTone: '#A86D4A',
    skinCelestialSheen: 0.16,
    hairStyle: 'swept',
    hairColor: '#241812',
    garmentStyle: 'tunic',
    garmentPrimary: '#2A313D',
    garmentSecondary: '#D8BA88',
    iridescence: 0.08,
    trimFinish: 'champagne',
    crownStyle: 'none',
    showRibbons: false,
    showOrbitMoons: false,
  },
  idris: {
    avatarStyle: 'mixamo',
    bodyForm: 'masculine',
    heritage: 'east_african',
    eyeTone: 'deep_brown',
    skinTone: '#4E2B1C',
    skinCelestialSheen: 0.20,
    hairStyle: 'coils',
    hairColor: '#131417',
    garmentStyle: 'tunic',
    garmentPrimary: '#1D2E42',
    garmentSecondary: '#90B8DC',
    iridescence: 0.08,
    trimFinish: 'silver',
    crownStyle: 'none',
    showRibbons: false,
    showOrbitMoons: false,
  },
  solene: {
    avatarStyle: 'mixamo',
    bodyForm: 'feminine',
    heritage: 'east_asian',
    eyeTone: 'amber',
    skinTone: '#DCAC86',
    skinCelestialSheen: 0.14,
    hairStyle: 'swept',
    hairColor: '#16181F',
    garmentStyle: 'tunic',
    garmentPrimary: '#1D2434',
    garmentSecondary: '#CFDCEB',
    iridescence: 0.10,
    trimFinish: 'silver',
    crownStyle: 'none',
    showRibbons: false,
    showOrbitMoons: false,
  },
};

function resolveLandmarkCoords(signIndex: number, offsetX = 0, targetZ = -17.5): [number, number, number] {
  const baseX = getRouteCenterX(signIndex, targetZ);
  let x = baseX + offsetX;
  const z = targetZ;
  const floatingY = sampleFloatingStructureHeight(signIndex, x, z);
  if (floatingY !== null) {
    return [x, floatingY, z];
  }
  const centerFloatY = sampleFloatingStructureHeight(signIndex, baseX, targetZ);
  if (centerFloatY !== null) {
    x = baseX;
    return [x, centerFloatY, z];
  }
  const y = samplePlanetTerrainHeight(signIndex, x, z);
  return [x, y, z];
}

export function getOriginLandmarkCoords(signIndex: number): [number, number, number] {
  const z = signIndex === 0 ? -17.5 : -15.5;
  return resolveLandmarkCoords(signIndex, 0, z);
}

/**
 * Resolves the grounded Hero NPCs for the currently active planet, strictly respecting:
 * - Max 1 skinned Hero NPC on Balanced/mobile (`!detailedGraphics`)
 * - Up to 2–3 on Detailed desktop for multi-character Epilogue Walks
 * - Empty overlook (`[]`) on Ending 5 (`undecided_silence`)
 */
export function getActivePlanetNpcs(params: {
  signIndex: number;
  coreIndex: number;
  exteriorIndex: number;
  firstCall: ChordPartnerId | null;
  midnightVote: MidnightVoteId | null;
  isEpilogueWalk: boolean;
  detailedGraphics: boolean;
}): ActivePlanetNpcSpec[] {
  const { signIndex, exteriorIndex, firstCall, midnightVote, isEpilogueWalk, detailedGraphics } = params;

  if (midnightVote === 'undecided_silence' && isEpilogueWalk) {
    return [];
  }

  const makeSpec = (id: HeroNpcId, offsetX = 0, z = -17.5, idleEmote: AvatarEmoteId = 'none'): ActivePlanetNpcSpec => {
    const [x, groundY, pz] = resolveLandmarkCoords(signIndex, offsetX, z);
    const cast = OPEN_CHORD_CAST[id];
    return {
      id,
      name: cast.name,
      roleTitle: cast.role,
      position: [x, groundY + 0.92, pz],
      baseYaw: Math.PI,
      avatar: HERO_NPC_AVATARS[id],
      coreIndex: cast.coreIndex,
      idleEmote,
    };
  };

  const list: ActivePlanetNpcSpec[] = [];

  if (signIndex === 9) {
    list.push(makeSpec('mara', 0, -19.2, midnightVote === 'twelve_full' ? 'inspect' : 'none'));
    if (detailedGraphics && midnightVote === 'twelve_full' && isEpilogueWalk) {
      list.push(makeSpec('idris', 3.4, -17.2, 'meditate'));
    }
  } else if (signIndex === 7) {
    if (!(midnightVote === 'twelve_full' && isEpilogueWalk)) {
      list.push(makeSpec('idris', 0, -17.5, midnightVote === 'four_open' ? 'wave' : 'inspect'));
    }
  } else if (signIndex === 2) {
    list.push(makeSpec('solene', 0, -17.5, 'inspect'));
  } else if (signIndex === exteriorIndex) {
    const partner: HeroNpcId = firstCall === 'mara' ? 'mara' : 'idris';
    list.push(makeSpec(partner, 0, -16.5, 'inspect'));
  }

  return detailedGraphics ? list.slice(0, 3) : list.slice(0, 1);
}

export function getHeroNpcDialogueLines(
  npcId: HeroNpcId,
  params: {
    exteriorName: string;
    firstCall: ChordPartnerId | null;
    midnightVote: MidnightVoteId | null;
    originArtifactRecovered: boolean;
    artifactName: string;
    isEpilogueWalk: boolean;
  },
): { heading: string; quote: string; followUp: string } {
  const { exteriorName, firstCall, midnightVote, originArtifactRecovered, artifactName, isEpilogueWalk } = params;

  if (midnightVote === 'four_open' && isEpilogueWalk) {
    if (npcId === 'idris') {
      return {
        heading: 'Idris · Sputnik Planitia Overlook',
        quote: '“Listen across the glacier. The woman from Station Four just heard her mother’s song clear the terminator—no turnstile, no clearance. Four anchors hold.”',
        followUp: '“Mara will hate this week, and ten people still need real placement on Monday. Don’t let the quiet sky make you forget what we asked her crew to carry.”',
      };
    }
    return {
      heading: 'Mara · Saturn Drydock Bay 4',
      quote: '“The spare bays are powered down to skeleton dusk crew. You kept your word to Pluto—now show up at 08:00 and sit beside me on every single severance call.”',
      followUp: '“At least you walked down here in person instead of hiding behind an orbital memo.”',
    };
  }

  if (midnightVote === 'twelve_full' && isEpilogueWalk) {
    if (npcId === 'mara') {
      return {
        heading: 'Mara · Saturn Ring-Watcher Plaza',
        quote: '“All fourteen crew cleared their morning rosters, and the wire settled my bond at 00:05. The drydocks are alive—and Idris left his anchor key on the rail before boarding the shuttle.”',
        followUp: '“Keep that Appendix C review threshold posted in daylight. If we hit the number, I’ll stand beside you when we force the board vote.”',
      };
    }
    if (npcId === 'idris') {
      return {
        heading: 'Idris · Departure Airlock',
        quote: '“Every unconsented master drive is packed in my case. You didn’t lie about what you chose, and you didn’t ask me to clap for it.”',
        followUp: '“When you ever actually open that dark gap over Pluto, send me the public log. Until then, keep the crew whole.”',
      };
    }
  }

  if (npcId === 'mara') {
    return {
      heading: 'Mara · Chief Structural Steward',
      quote:
        firstCall === 'mara'
          ? `“You called me first, and now you’re standing on the deck—good. Look out at these drydocks: fourteen technicians left safer jobs on my name, and your ${exteriorName} offer never once said what happens to them if we walk.”`
          : `“You answered Idris before you called me, and now you’re here. Fine—look at the rigs with your own eyes before you sign ten families out of a year’s work.”`,
      followUp: originArtifactRecovered
        ? `“I see you pulled ${artifactName} off the ridge. Keep it ready for 11:54—Solene respects hard records more than speeches.”`
        : '“Check my unsent spring ledger before midnight. I burned my own bond so you two wouldn’t panic.”',
    };
  }

  if (npcId === 'idris') {
    return {
      heading: 'Idris · Acoustic Archivist',
      quote:
        firstCall === 'idris'
          ? `“You heard the lock before you chased the clock. Stand here and listen to the Rim-Walkers—they sang into my recorder because your ${exteriorName} promise sounded like an open door.”`
          : `“You called Mara’s ledger before you called me. Now you’re standing on the rim—read page nine and tell these families why their own voices belong behind a paywall.”`,
      followUp: originArtifactRecovered
        ? `“You brought ${artifactName}. Good—put it on the midnight table before Solene tells us there’s only one math.”`
        : '“Look at my four-world sketch in Chapter 3. Four anchors, zero Consortium money, nobody locked outside.”',
    };
  }

  return {
    heading: 'Solene · Meridian Consortium Director',
    quote: '“Welcome to the terminator ridge. My scribes tracked every line of the charter—an unfunded commons dies in eighteen months; a twelve-world Meridian bridge holds for thirty years.”',
    followUp: originArtifactRecovered
      ? `“I heard you recovered ${artifactName}. Bring verifiable numbers to 11:54 PM, not requests for forty-eight more hours.”`
      : '“Midnight is board policy, not theatrics. Decide what you are willing to lose before the clock hits zero.”',
  };
}
