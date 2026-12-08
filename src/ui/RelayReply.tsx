import { ArrowRight, RotateCw, Users } from 'lucide-react';
import { JOURNAL_URL } from '../config/app';
import {
  getExteriorStoryBeat,
  getMatchedJournalEssay,
  getReflectionPromptsForVote,
  type MidnightVoteId,
} from '../framework/openChordStory';
import { getArchetypeByExterior } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';
import { ConstellationGeometrySvg } from './ConstellationGeometrySvg';

interface RelayReplyProps {
  onPracticeChange: (area: string) => void;
  onOpenCompare: () => void;
  onReplayStory: () => void;
}

const VOTE_OPTIONS: readonly {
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

/**
 * Chapter 5 Climax: The Open Chord Irreversible Midnight Vote & Editorial "Midnight Record" Card.
 * Casting a vote transforms the live 3D ZodiacRing and etherealAudio harmonic state immediately
 * and surfaces the screenshot-worthy Midnight Record wired to Compare & the matching Journal essay.
 */
export function RelayReply({ onPracticeChange, onOpenCompare, onReplayStory }: RelayReplyProps) {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const openChord = useUniverseStore((s) => s.openChord);
  const castMidnightVote = useUniverseStore((s) => s.castMidnightVote);

  const arch = getArchetypeByExterior(activeExteriorIndex);
  const beat = getExteriorStoryBeat(activeExteriorIndex);
  const vote = openChord.midnightVote;
  const execution = vote === 'four_open' ? beat.fourOpen : vote === 'twelve_full' ? beat.twelveFull : null;
  const essay = vote ? getMatchedJournalEssay(activeExteriorIndex, openChord) : null;
  const reflections = vote ? getReflectionPromptsForVote(vote, arch.exterior.name) : null;

  const trapStatus =
    openChord.chapter4Call === 'temptation'
      ? 'Tested under pressure'
      : openChord.chapter4Call === 'name_cost'
        ? 'Named aloud and bypassed'
        : 'Midnight standoff';

  return (
    <section className="open-chord-climax" aria-labelledby="midnight-vote-heading">
      <div className="open-chord-kicker">
        <span>{vote ? '00:00 · THE MIDNIGHT RECORD' : '11:59 PM · THE MIDNIGHT VOTE'}</span>
        <span>{vote ? (vote === 'four_open' ? '4-WORLD OPEN CHORD' : '12-WORLD MERIDIAN · GAP LOGGED') : 'IRREVERSIBLE CALL'}</span>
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
            {VOTE_OPTIONS.map((option) => (
              <button
                key={option.id}
                id={`btn-vote-${option.id}`}
                type="button"
                className="vote-choice-card"
                onClick={() => {
                  castMidnightVote(option.id);
                  const nextExecution = option.id === 'four_open' ? beat.fourOpen : beat.twelveFull;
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
        execution && essay && reflections && (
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

            {/* 2. Screenshot-Worthy Editorial Ending Card: THE MIDNIGHT RECORD */}
            <article className="midnight-record-card" aria-labelledby="midnight-record-title">
              <header className="midnight-record-head">
                <div>
                  <span className="midnight-record-eyebrow">ASTRAL IV · THE OPEN CHORD · 00:00</span>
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
                  <dt>Your 4-sign geometry</dt>
                  <dd>
                    {arch.core.glyph}{'\uFE0E'} {arch.core.name} → +120° {arch.exterior.glyph}{'\uFE0E'} {arch.exterior.name} · ±90° {arch.internals[0].name} / {arch.internals[1].name}
                  </dd>
                </div>
                <div>
                  <dt>Your midnight call</dt>
                  <dd>
                    {vote === 'four_open'
                      ? '4-World Open Chord · Ungated Commons'
                      : '12-World Meridian Chord · Outer Debt Logged'}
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

              {/* High-velocity organic loops: Compare someone else + Matching Journal essay */}
              <div className="midnight-record-actions">
                <button
                  type="button"
                  id="btn-record-compare"
                  className="lens-btn is-primary"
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
                  Read the complete five-part story in the Journal <span aria-hidden="true">↗</span>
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
