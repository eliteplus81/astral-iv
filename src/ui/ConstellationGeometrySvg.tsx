import { useId } from 'react';
import { OPEN_CHORD_CAST, type MidnightVoteId } from '../framework/openChordStory';
import { ZODIAC_SIGNS, type FourSignArchetype } from '../framework/zodiac';

interface ConstellationGeometrySvgProps {
  archetype: FourSignArchetype;
  midnightVote: MidnightVoteId | null;
  compact?: boolean;
}

const CX = 210;
const CY = 122;
const RX = 152;
const RY = 86;

function stationPoint(index: number): { x: number; y: number } {
  // Match 3D clockwise ring orientation around the solar nexus
  const angle = (index / 12) * Math.PI * 2 - Math.PI * 0.5;
  return {
    x: CX + Math.cos(angle) * RX,
    y: CY + Math.sin(angle) * RY,
  };
}

/**
 * Semantic, static SVG constellation geometry diagram providing full visual parity
 * for ?mode=reading, reduced-motion, and the Chapter 5 Midnight Record card.
 * Uses distinct non-hue shapes: ◆ Mara (Capricorn), ◎ Idris (Scorpio), ◇ Outer-Rim Debt Gap.
 */
export function ConstellationGeometrySvg({
  archetype,
  midnightVote,
  compact = false,
}: ConstellationGeometrySvgProps) {
  const uid = useId();
  const titleId = `chord-svg-title-${uid}`;
  const descId = `chord-svg-desc-${uid}`;

  const coreIdx = archetype.core.index;
  const extIdx = archetype.exterior.index;
  const intAIdx = archetype.internals[0].index;
  const intBIdx = archetype.internals[1].index;
  const maraIdx = OPEN_CHORD_CAST.mara.exteriorIndex; // 9 Capricorn
  const idrisIdx = OPEN_CHORD_CAST.idris.exteriorIndex; // 7 Scorpio (Pluto)

  const corePt = stationPoint(coreIdx);
  const extPt = stationPoint(extIdx);
  const intAPt = stationPoint(intAIdx);
  const intBPt = stationPoint(intBIdx);
  const maraPt = stationPoint(maraIdx);
  const idrisPt = stationPoint(idrisIdx);

  // Curved +120° Core -> Exterior arc bent slightly inward toward the central star
  const midCE = {
    x: (corePt.x + extPt.x) * 0.5 * 0.8 + CX * 0.2,
    y: (corePt.y + extPt.y) * 0.5 * 0.8 + CY * 0.2,
  };

  // Twelve-world Meridian path skipping Pluto (index 7) to show the exact Outer-Rim Debt gap
  const meridianOrder = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6];
  const meridianPath = meridianOrder
    .map((idx, i) => {
      const p = stationPoint(idx);
      return `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    })
    .join(' ');

  // Four-world open chord polygon connecting the player's 4 stations
  const openChordPolygon = `${corePt.x.toFixed(1)},${corePt.y.toFixed(1)} ${intAPt.x.toFixed(1)},${intAPt.y.toFixed(1)} ${extPt.x.toFixed(1)},${extPt.y.toFixed(1)} ${intBPt.x.toFixed(1)},${intBPt.y.toFixed(1)}`;

  const isSilence = midnightVote === 'undecided_silence';

  const stateDescription =
    midnightVote === 'four_open'
      ? `Four-world Open Chord lit across ${archetype.core.name}, ${archetype.exterior.name}, ${archetype.internals[0].name}, and ${archetype.internals[1].name}; outer twelve-world ring dimmed.`
      : midnightVote === 'twelve_full'
        ? 'Twelve-world Meridian Chord lit across eleven stations with a severed outer-rim debt gap at Scorpio · Pluto.'
        : isSilence
          ? '12:01 AM Undecided Silence: the midnight deadline passed unsigned and all twelve planetary anchors dimmed to cold silver starlight.'
          : `Twelve-world ring showing your Core (${archetype.core.name}), +120° Exterior (${archetype.exterior.name}), ±90° Balance (${archetype.internals[0].name} and ${archetype.internals[1].name}), Mara at Capricorn, and Idris at Scorpio.`;

  return (
    <figure className={`chord-geometry-figure ${compact ? 'is-compact' : ''} ${isSilence ? 'is-silence' : ''}`}>
      <svg
        viewBox="0 0 420 244"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="chord-geometry-svg"
      >
        <title id={titleId}>
          {midnightVote === 'four_open'
            ? 'Four-World Open Chord geometry'
            : midnightVote === 'twelve_full'
              ? 'Twelve-World Meridian Chord with outer-rim gap'
              : isSilence
                ? '12:01 AM Undecided Silence — twelve anchors dimmed'
                : 'Twelve-world alignment map'}
        </title>
        <desc id={descId}>{stateDescription}</desc>

        {/* Central solar core */}
        <circle
          cx={CX}
          cy={CY}
          r={compact ? 9 : 11}
          fill={isSilence ? '#8E9BB6' : '#F1DDC2'}
          fillOpacity={isSilence ? '0.1' : '0.22'}
          stroke={isSilence ? '#8E9BB6' : '#F1DDC2'}
          strokeOpacity={isSilence ? '0.28' : '0.55'}
          strokeWidth="1"
        />
        <circle cx={CX} cy={CY} r={compact ? 3.5 : 4.2} fill={isSilence ? '#98A8C9' : '#FFF4D6'} fillOpacity={isSilence ? '0.55' : '1'} />

        {/* Base 12-planet orbital ring */}
        <ellipse
          cx={CX}
          cy={CY}
          rx={RX}
          ry={RY}
          fill="none"
          stroke={isSilence ? '#7A89A8' : '#E8C568'}
          strokeWidth={isSilence || midnightVote === 'four_open' ? '0.9' : '1.2'}
          strokeDasharray={isSilence ? '2 6' : midnightVote === 'twelve_full' ? '3 5' : undefined}
          strokeOpacity={isSilence ? '0.28' : midnightVote === 'four_open' ? '0.2' : midnightVote === 'twelve_full' ? '0.22' : '0.42'}
        />

        {/* Twelve-world Meridian blazing arc with explicit Pluto gap */}
        {midnightVote === 'twelve_full' && (
          <path
            d={meridianPath}
            fill="none"
            stroke="#FFE28A"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.92"
          />
        )}

        {/* Four-world ungated open chord polygon */}
        {midnightVote === 'four_open' && (
          <polygon
            points={openChordPolygon}
            fill="#FFE8A3"
            fillOpacity="0.09"
            stroke="#FFF0BF"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        )}

        {/* ±90° Balance lines */}
        <line
          x1={corePt.x}
          y1={corePt.y}
          x2={intAPt.x}
          y2={intAPt.y}
          stroke={isSilence ? '#7A89A8' : '#B794FF'}
          strokeWidth="1.35"
          strokeDasharray="4 3"
          strokeOpacity={isSilence ? '0.25' : midnightVote === 'four_open' ? '0.95' : '0.78'}
        />
        <line
          x1={corePt.x}
          y1={corePt.y}
          x2={intBPt.x}
          y2={intBPt.y}
          stroke={isSilence ? '#7A89A8' : '#B794FF'}
          strokeWidth="1.35"
          strokeDasharray="4 3"
          strokeOpacity={isSilence ? '0.25' : midnightVote === 'four_open' ? '0.95' : '0.78'}
        />

        {/* +120° Core -> Exterior golden chord */}
        <path
          d={`M ${corePt.x.toFixed(1)} ${corePt.y.toFixed(1)} Q ${midCE.x.toFixed(1)} ${midCE.y.toFixed(1)} ${extPt.x.toFixed(1)} ${extPt.y.toFixed(1)}`}
          fill="none"
          stroke={isSilence ? '#7A89A8' : '#FFC538'}
          strokeWidth={isSilence ? '1.3' : '2.3'}
          strokeDasharray={isSilence ? '3 5' : undefined}
          strokeOpacity={isSilence ? '0.38' : '1'}
          strokeLinecap="round"
        />

        {/* All 12 planetary stations (proportional radii scaled cleanly for SVG readability) */}
        {ZODIAC_SIGNS.map((sign) => {
          const pt = stationPoint(sign.index);
          const isPlayerNode =
            sign.index === coreIdx || sign.index === extIdx || sign.index === intAIdx || sign.index === intBIdx;
          const isGap = midnightVote === 'twelve_full' && sign.index === idrisIdx;
          const rDot = Math.max(2.6, Math.min(6.4, 2.2 + Math.sqrt(sign.visual.radius) * 0.22));
          const dimmed = isSilence || (midnightVote === 'four_open' && !isPlayerNode);
          return (
            <g key={sign.name} opacity={isSilence ? (isPlayerNode ? 0.55 : 0.28) : dimmed ? 0.3 : 1}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={rDot}
                fill={
                  isSilence
                    ? '#7A89A8'
                    : isGap
                      ? '#090D1C'
                      : sign.index === extIdx
                        ? '#FFF4D2'
                        : sign.index === coreIdx
                          ? '#FFC538'
                          : sign.index === intAIdx || sign.index === intBIdx
                            ? '#C4B5FD'
                            : '#98A8C9'
                }
                stroke={isGap ? '#FFAE8E' : isPlayerNode && !isSilence ? '#FFFFFF' : 'none'}
                strokeWidth={isGap ? 1.6 : 1}
              />
            </g>
          );
        })}

        {/* Non-hue-dependent cast markers: ◆ Mara (Capricorn) */}
        <polygon
          points={`${maraPt.x},${maraPt.y - 10} ${maraPt.x + 10},${maraPt.y} ${maraPt.x},${maraPt.y + 10} ${maraPt.x - 10},${maraPt.y}`}
          fill="none"
          stroke={isSilence ? '#7A89A8' : '#F1DDC2'}
          strokeOpacity={isSilence ? '0.5' : '1'}
          strokeWidth="1.5"
        />

        {/* ◎ Idris (Scorpio) or ◇ Outer-Rim Debt Gap */}
        {midnightVote === 'twelve_full' ? (
          <polygon
            points={`${idrisPt.x},${idrisPt.y - 11} ${idrisPt.x + 11},${idrisPt.y} ${idrisPt.x},${idrisPt.y + 11} ${idrisPt.x - 11},${idrisPt.y}`}
            fill="none"
            stroke="#FFAE8E"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
        ) : (
          <g opacity={isSilence ? 0.45 : 1}>
            <circle cx={idrisPt.x} cy={idrisPt.y} r="9.5" fill="none" stroke={isSilence ? '#7A89A8' : '#A8D8FF'} strokeWidth="1.35" />
            <circle cx={idrisPt.x} cy={idrisPt.y} r="13" fill="none" stroke={isSilence ? '#7A89A8' : '#A8D8FF'} strokeWidth="0.9" strokeOpacity="0.65" />
          </g>
        )}

        {/* Crisp callout labels for Core, Exterior, Mara, and Idris / Outer Gap */}
        {!compact && (
          <g className="chord-svg-labels">
            <text x={corePt.x} y={corePt.y < CY ? corePt.y - 13 : corePt.y + 20} textAnchor="middle" fill="#FFE484">
              CORE · {archetype.core.name.toUpperCase()}
            </text>
            <text x={extPt.x} y={extPt.y < CY ? extPt.y - 13 : extPt.y + 20} textAnchor="middle" fill="#FFFFFF">
              +120° · {archetype.exterior.name.toUpperCase()}
            </text>
            <text x={maraPt.x - 14} y={maraPt.y + 22} textAnchor="end" fill="#F1DDC2">
              ◆ MARA
            </text>
            <text x={idrisPt.x - 14} y={idrisPt.y - 14} textAnchor="end" fill={midnightVote === 'twelve_full' ? '#FFAE8E' : '#A8D8FF'}>
              {midnightVote === 'twelve_full' ? '◇ OUTER GAP' : '◎ IDRIS'}
            </text>
          </g>
        )}
      </svg>

      {!compact && (
        <figcaption className="chord-geometry-legend">
          {isSilence ? (
            <>
              <span><strong>12:01 AM</strong> Ring offline · unsigned</span>
              <span><strong>◆</strong> Mara (safe mode)</span>
              <span><strong>◎</strong> Idris (channel closed)</span>
            </>
          ) : (
            <>
              <span><strong>—</strong> +120° Core→Exterior</span>
              <span><strong>┄</strong> ±90° Balance</span>
              <span><strong>◆</strong> Mara (Capricorn)</span>
              <span>
                {midnightVote === 'twelve_full'
                  ? <><strong>◇</strong> Outer-Rim Debt (Pluto)</>
                  : <><strong>◎</strong> Idris (Scorpio)</>}
              </span>
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}
