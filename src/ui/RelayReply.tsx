import { ArrowRight, ArrowUpRight, Compass, RotateCw, Users } from 'lucide-react';
import { JOURNAL_URL } from '../config/app';
import {
  getCivilizationForPlanet,
  getEpilogueTargetPlanet,
  getExecutionForVote,
  getExteriorStoryBeat,
  getMatchedJournalEssay,
  getOriginForElement,
  getReflectionPromptsForVote,
  type MidnightVoteId,
} from '../framework/openChordStory';
import { getArchetypeByExterior } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';
import { ConstellationGeometrySvg } from './ConstellationGeometrySvg';
import { ZodiacGlyph } from './ZodiacGlyph';

interface RelayReplyProps {
  onPracticeChange: (area: string) => void;
  onOpenCompare: () => void;
  onReplayStory: () => void;
  readingMode?: boolean;
}

const BASE_VOTE_OPTIONS: readonly {
  id: MidnightVoteId;
  title: string;
  costNote: string;
}[] = [
  {
    id: 'four_open',
    title: 'Refuse grant · Build the 4-world Open Chord',
    costNote: 'Keep every outer-rim voice ungated on 4 anchors. Accept losing 10 crew contracts and 12-world scale.',
  },
  {
    id: 'twelve_full',
    title: 'Sign grant · Protect all 14 crew',
    costNote: 'Fund 12 worlds and 36 months of payroll. Accept Idris walking, return unconsented tapes, and log Appendix C’s public review trigger.',
  },
];

const STALL_VOTE_OPTION: { id: MidnightVoteId; title: string; costNote: string } = {
  id: 'undecided_silence',
  title: 'Ask Solene for one more hour',
  costNote: 'Refuse both locks past 11:59 PM hoping a painless third way opens. (Board clock closes unsigned at 12:00:00.)',
};

/**
 * Chapter 5 Climax: The Open Chord Irreversible Midnight Vote, Playable Epilogue Walk,
 * and Editorial "Midnight Record" Card (4 Origins · 3 Phase 1 Endings including Ending 5).
 */
export function RelayReply({ onPracticeChange, onOpenCompare, onReplayStory, readingMode = false }: RelayReplyProps) {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const openChord = useUniverseStore((s) => s.openChord);
  const sceneReady = useUniverseStore((s) => s.sceneReady);
  const webglContextLost = useUniverseStore((s) => s.webglContextLost);
  const castMidnightVote = useUniverseStore((s) => s.castMidnightVote);
  const launchEpilogueWalk = useUniverseStore((s) => s.launchEpilogueWalk);

  const arch = getArchetypeByExterior(activeExteriorIndex);
  const origin = getOriginForElement(arch.core.element);
  const beat = getExteriorStoryBeat(activeExteriorIndex);
  const vote = openChord.midnightVote;
  const execution = vote ? getExecutionForVote(activeExteriorIndex, vote) : null;
  const essay = vote ? getMatchedJournalEssay(activeExteriorIndex, openChord) : null;
  const reflections = vote ? getReflectionPromptsForVote(vote, arch.exterior.name) : null;
  const epilogueTarget = vote ? getEpilogueTargetPlanet(vote, activeExteriorIndex) : null;
  const epilogueCiv = epilogueTarget ? getCivilizationForPlanet(epilogueTarget.signIndex) : null;
  const canWalk3D = sceneReady && !webglContextLost && !readingMode;

  const voteOptions =
    openChord.chapter4Call === 'temptation'
      ? [...BASE_VOTE_OPTIONS, STALL_VOTE_OPTION]
      : BASE_VOTE_OPTIONS;

  const trapStatus =
    openChord.chapter4Call === 'temptation'
      ? 'Tested under pressure'
      : openChord.chapter4Call === 'name_cost'
        ? 'Named aloud and bypassed'
        : 'Midnight standoff';

  const kickerRight = !vote
    ? 'IRREVERSIBLE CALL'
    : vote === 'four_open'
      ? 'ENDING 1 · 4-WORLD OPEN CHORD'
      : vote === 'twelve_full'
        ? 'ENDING 2 · 12-WORLD MERIDIAN DEBT'
        : 'ENDING 5 · 12:01 AM UNDECIDED SILENCE';

  const epilogueReadingLine =
    epilogueCiv && vote
      ? vote === 'four_open'
        ? epilogueCiv.murmurFourOpen
        : vote === 'twelve_full'
          ? epilogueCiv.murmurTwelveFull
          : epilogueCiv.murmurSilence
      : null;

  return (
    <section className="open-chord-climax" aria-labelledby="midnight-vote-heading">
      <div className="open-chord-kicker">
        <span>{vote === 'undecided_silence' ? '12:01 AM · THE MIDNIGHT RECORD' : vote ? '00:00 · THE MIDNIGHT RECORD' : '11:59 PM · THE MIDNIGHT VOTE'}</span>{' '}
        <span>{kickerRight}</span>
      </div>

      {!vote ? (
        <div className="open-chord-vote-box">
          <h3 id="midnight-vote-heading" className="open-chord-vote-title">
            Cast the deciding vote
          </h3>
          <p className="open-chord-vote-lead">
            {openChord.chapter4Call === 'temptation'
              ? 'Your buffer is spent—both sides know there is no painless third option. Your call permanently reshapes the ring and the chord.'
              : openChord.chapter4Call === 'name_cost'
                ? 'Both partners heard you name the cost plainly. Put your signature under one side—and carry what it costs without flinching.'
                : 'Solene’s charter closes at midnight. Mara’s fourteen crew and Idris’s ungated outer rim cannot both leave whole. Choose which world you light.'}
          </p>

          <div className="relay-options open-chord-vote-grid" role="group" aria-label="Choose your midnight vote">
            {voteOptions.map((option) => (
              <button
                key={option.id}
                id={`btn-vote-${option.id}`}
                type="button"
                className={`vote-choice-card ${option.id === 'undecided_silence' ? 'is-silence-option' : ''}`}
                onClick={() => {
                  castMidnightVote(option.id);
                  const nextExecution = getExecutionForVote(activeExteriorIndex, option.id);
                  onPracticeChange(nextExecution.matchedPractice);
                }}
              >
                <strong>{option.title}</strong>
                <span>{option.costNote}</span>
              </button>
            ))}
          </div>

          <p className="chord-audio-caption" aria-live="polite">
            {openChord.audioCaption ?? 'Acoustic bridge standing by — vote to reshape the ring and harmonic state.'}
          </p>
        </div>
      ) : (
        execution && essay && reflections && epilogueTarget && (
          <div className="open-chord-resolution" aria-live="polite">
            {/* 1. Bespoke Exterior Midnight Execution & Partner Reply */}
            <div className="open-chord-execution">
              <h3 id="midnight-vote-heading" className="open-chord-vote-title">
                {execution.headline}
              </h3>
              <p className="execution-speech">{execution.speech}</p>
              <p className="execution-reply">
                <strong>{execution.partnerResponseSpeaker}:</strong> {execution.partnerResponse}
              </p>
              <p className="execution-solene">
                <strong>Solene:</strong> {execution.soleneNote}
              </p>
              <p className="chord-audio-caption">{openChord.audioCaption}</p>
            </div>

            {/* 1b. Playable 3D Epilogue Walk (or Reading Mode society reaction) */}
            <div className={`epilogue-cta-banner ${vote === 'undecided_silence' ? 'is-silence' : ''}`}>
              <div className="epilogue-cta-copy">
                <span className="epilogue-cta-eyebrow">
                  {openChord.epilogueWalkDone ? 'EPILOGUE WALK COMPLETED' : 'PLAYABLE EPILOGUE WALK'}
                </span>
                <strong>{epilogueTarget.title}</strong>
                <p>{epilogueTarget.description}</p>
                {!canWalk3D && epilogueCiv && epilogueReadingLine && (
                  <p className="epilogue-reading-murmur">
                    <strong>{epilogueCiv.name}:</strong> {epilogueReadingLine}
                  </p>
                )}
              </div>
              {canWalk3D && (
                <button
                  type="button"
                  id="btn-launch-epilogue"
                  className="lens-btn is-primary"
                  onClick={() => launchEpilogueWalk()}
                >
                  <Compass size={14} aria-hidden="true" />
                  <span>{openChord.epilogueWalkDone ? 'Revisit Epilogue Walk' : 'Begin Epilogue Walk'}</span>
                </button>
              )}
            </div>

            {/* 2. Screenshot-Worthy Editorial Ending Card: THE MIDNIGHT RECORD */}
            <article className="midnight-record-card" aria-labelledby="midnight-record-title">
              <header className="midnight-record-head">
                <div>
                  <span className="midnight-record-eyebrow">
                    ASTRAL IV · THE OPEN CHORD · {vote === 'undecided_silence' ? '12:01 AM' : '00:00'}
                  </span>
                  <h4 id="midnight-record-title" className="midnight-record-title">
                    The Midnight Record
                  </h4>
                </div>
                <div className="midnight-record-glyph">
                  <ConstellationGeometrySvg archetype={arch} midnightVote={vote} compact />
                </div>
              </header>

              <dl className="midnight-record-grid">
                <div>
                  <dt>Origin &amp; artifact</dt>
                  <dd>
                    {origin.title} ({origin.startClock}) · {origin.artifactName}
                    {openChord.originArtifactRecovered ? ' (Recovered)' : ' (Unrecovered)'}
                  </dd>
                </div>
                <div>
                  <dt>Your 4-sign geometry</dt>
                  <dd>
                    <ZodiacGlyph signIndex={arch.core.index} size={13} /> {arch.core.name} → +120° <ZodiacGlyph signIndex={arch.exterior.index} size={13} /> {arch.exterior.name} · ±90° {arch.internals[0].name} / {arch.internals[1].name}
                  </dd>
                </div>
                <div>
                  <dt>Your midnight call</dt>
                  <dd>
                    {vote === 'four_open'
                      ? 'Ending 1 · 4-World Open Chord (Ungated Commons)'
                      : vote === 'twelve_full'
                        ? 'Ending 2 · 12-World Meridian Chord (Outer Debt Logged)'
                        : 'Ending 5 · 12:01 AM Undecided Silence (Unsigned)'}
                  </dd>
                </div>
                <div>
                  <dt>The trap you faced ({trapStatus})</dt>
                  <dd>{beat.trapTitle}</dd>
                </div>
                <div>
                  <dt>The cost you accepted</dt>
                  <dd>{execution.acceptedCost}</dd>
                </div>
              </dl>

              {/* High-velocity organic loops: Rewind (for Ending 5), Compare someone else, Matching Journal essay */}
              <div className="midnight-record-actions">
                {vote === 'undecided_silence' && (
                  <button
                    type="button"
                    id="btn-rewind-1132"
                    className="lens-btn is-primary"
                    onClick={onReplayStory}
                  >
                    <RotateCw size={14} aria-hidden="true" />
                    <span>Rewind to 11:32 PM</span>
                  </button>
                )}
                <button
                  type="button"
                  id="btn-record-compare"
                  className={vote === 'undecided_silence' ? 'lens-btn' : 'lens-btn is-primary'}
                  onClick={onOpenCompare}
                >
                  <Users size={14} aria-hidden="true" />
                  <span>Compare someone else</span>
                </button>
                <a
                  id="link-record-essay"
                  className="lens-btn midnight-essay-link"
                  href={`${JOURNAL_URL}/${essay.slug}/`}
                >
                  <span>Read the essay behind your call</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              </div>
              <p className="midnight-essay-note">
                Matched essay: <strong>{essay.title}</strong> — {essay.reason}
              </p>
            </article>

            {/* 3. Three-question real-world mirror wired into the matching practice guide */}
            <details className="reading-disclosure open-chord-reflection">
              <summary>Three questions for your real week</summary>
              <ol className="chord-reflection-list">
                {reflections.map((prompt) => (
                  <li key={prompt}>{prompt}</li>
                ))}
              </ol>
              <div className="chord-reflection-links">
                <a
                  href="#practice-question"
                  onClick={() => onPracticeChange(essay.practiceArea)}
                >
                  Apply this in the {essay.practiceArea} guide <span aria-hidden="true">↓</span>
                </a>
                <a href={`${JOURNAL_URL}/the-open-chord/`}>
                  Read the complete five-part story in Venus in Drafts <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </details>

            <div className="open-chord-footer-row">
              <button
                type="button"
                id="btn-reset-chord-run"
                className="welcome-sample-link"
                onClick={onReplayStory}
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>Start a fresh midnight run</span>
              </button>
            </div>
          </div>
        )
      )}
    </section>
  );
}
