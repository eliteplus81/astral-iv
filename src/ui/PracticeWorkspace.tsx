import { useState } from 'react';
import { ArrowUpRight, Check, Copy, BriefcaseBusiness, HeartHandshake, Compass, HandCoins, BookOpen, Repeat2, Palette } from 'lucide-react';
import { JOURNAL_URL } from '../config/app';
import { PRACTICE_AREAS, SIGN_LENSES } from '../framework/practiceAreas';
import { formatFourSignTakeaway, getPoliteAmbiguityMirror } from '../framework/politeAmbiguity';
import type { ArchetypeOperatingManual } from '../framework/operatingManual';
import type { SignExercise as Exercise } from '../framework/signExercises';
import { t } from '../locale';
import { SignExercise } from './SignExercise';

const guideIcons = [Compass, HeartHandshake, BriefcaseBusiness, HandCoins, BookOpen, Repeat2, Palette];

function PracticeNote({ area }: { area: typeof PRACTICE_AREAS[number] }) {
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  return (
    <details className="practice-note">
      <summary>Write my next step</summary>
      <label htmlFor="next-step">What will you do, and when?</label>
      <textarea id="next-step" value={note} onChange={event => {
        setNote(event.target.value);
        setStatus('');
      }} placeholder={area.id === 'habits' ? 'After I close my laptop, I’ll…' : 'By tomorrow, I’ll…'} />
      <div>
        <small>Copy your note before leaving this guide.</small>
        <button type="button" disabled={!note.trim()} onClick={async () => {
          try {
            await navigator.clipboard.writeText(note);
            setStatus('Copied');
          } catch {
            document.querySelector<HTMLTextAreaElement>('#next-step')?.select();
            setStatus('Use Copy on your device');
          }
        }}>
          {status === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
          <span aria-live="polite">{status || 'Copy note'}</span>
        </button>
      </div>
    </details>
  );
}

interface PracticeWorkspaceProps {
  manual: ArchetypeOperatingManual;
  exercise: Exercise;
  areaId: string;
  onAreaChange: (id: string) => void;
  isSample: boolean;
}

export function PracticeWorkspace({ manual, exercise, areaId, onAreaChange, isSample }: PracticeWorkspaceProps) {
  const area = PRACTICE_AREAS.find(({ id }) => id === areaId) ?? PRACTICE_AREAS[0];
  const { core, exterior, internals } = manual.archetype;
  const protocol = area.protocol ? manual.situations[area.protocol] : null;
  const mirror = getPoliteAmbiguityMirror(core.index);
  const [mirrorCopy, setMirrorCopy] = useState<{ core: number; text: string } | null>(null);
  const mirrorCopied = mirrorCopy?.core === core.index ? mirrorCopy.text : '';

  return (
    <div className="practice-workspace">
      <div className="practice-area-picker">
        <label className="practice-mobile-picker field-group">
          <span className="field-label">Choose a situation</span>
          <select value={area.id} className="field-select" onChange={(event) => onAreaChange(event.currentTarget.value)}>
            {PRACTICE_AREAS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <div className="practice-desktop-picker" role="group" aria-label="Choose a situation">
          <div className="field-label" aria-hidden="true">Choose a situation</div>
          {PRACTICE_AREAS.map((item, index) => {
            const Icon = guideIcons[index] ?? Compass;
            return <button type="button" key={item.id} aria-pressed={item.id === area.id} onClick={() => onAreaChange(item.id)}>
              <Icon size={18} aria-hidden="true" />{item.label}
            </button>;
          })}
          <a className="guide-journal-link" href={JOURNAL_URL} target="_blank" rel="noopener noreferrer"><span translate="no">Venus in Drafts</span> <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>

      <section className="practice-guide" aria-labelledby="practice-question">
        <header className={`practice-guide-intro guide-${area.id}`}>
          <div className="guide-illustration" aria-hidden="true" />
          <h3 id="practice-question" className="sign-exercise-title" aria-live="polite">{area.question}</h3>
          <p>{area.example}</p>
        </header>

        <div className="practice-action">
          <h4>Try this</h4>
          <p>{area.action}</p>
        </div>

        <PracticeNote key={`note-${area.id}`} area={area} />

        <div className="practice-reflection">
          <section aria-labelledby="practice-self-title">
            <h4 id="practice-self-title">Understand yourself</h4>
            <p>{area.reflection[0]}</p>
          </section>
          <section aria-labelledby="practice-other-title">
            <h4 id="practice-other-title">Understand someone else</h4>
            <p>{area.reflection[1]}</p>
          </section>
        </div>

        <details className="reading-disclosure practice-details" key={`example-${area.id}`}>
          <summary>See a worked example</summary>
          <dl className="practice-perspectives practice-worked-example">
            <div><dt>What matters · Inner drive</dt><dd>{area.worked.aim}</dd></div>
            <div>
              <dt>What I checked · Balance</dt>
              <dd>{area.worked.firstCheck}</dd>
              <dd>{area.worked.secondCheck}</dd>
            </div>
            <div className="practice-judgment"><dt>What carries more weight here</dt><dd>{area.worked.judgment}</dd></div>
            <div><dt>What I’ll do · Outward style</dt><dd>{area.worked.nextMove}</dd></div>
          </dl>
        </details>

        <details className="reading-disclosure practice-details" key={`perspectives-${area.id}`}>
          <summary>Work through the four perspectives</summary>
          <p>{isSample ? 'These signs belong to the sample reading.' : 'These signs come from your reading.'} Use Inner drive to set the aim, Balance to weigh what you find, and Outward style to decide how to act. Give each check the weight it earns from the situation.</p>
          <dl className="practice-perspectives">
            <div><dt>Inner drive · {core.name}</dt><dd>{area.aim}</dd><dd>{SIGN_LENSES[core.name][0]}</dd></div>
            <div>
              <dt>Balance · {internals.map((sign) => sign.name).join(' & ')}</dt>
              <dd><ul>{area.checks.map((check) => <li key={check}>{check}</li>)}</ul></dd>
              {internals.map((sign) => <dd key={sign.name}><strong>{sign.name}</strong> · {SIGN_LENSES[sign.name][1]}</dd>)}
            </div>
            <div><dt>Outward style · {exterior.name}</dt><dd>{SIGN_LENSES[exterior.name][2]}</dd><dd>Say what you’ll do, when you’ll do it, and what would make you revisit it.</dd></div>
          </dl>
        </details>

        <section className="practice-review" aria-labelledby="practice-review-title">
          <h4 id="practice-review-title">Check what happened</h4>
          <p>{area.review}</p>
        </section>

        <details className="reading-disclosure practice-details" key={`source-${area.id}`}>
          <summary>Why try this?</summary>
          <p>{area.source.scope}</p>
          <p>The research describes the method. The Four-Sign Framework offers a symbolic way to reflect on it.</p>
          <a href={area.source.url} target="_blank" rel="noopener noreferrer">{area.source.credit}</a>
        </details>

        <section className="practice-further-reading" aria-labelledby="practice-further-title">
          <h4 id="practice-further-title">From Venus in Drafts</h4>
          <a href={`${JOURNAL_URL}/${area.article.slug}/`} target="_blank" rel="noopener noreferrer">{area.article.title} <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href={`${JOURNAL_URL}/${exterior.name.toLowerCase()}-exterior/`} target="_blank" rel="noopener noreferrer">
            Work through a {exterior.name} Exterior case <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </section>

        {protocol && (
          <details className="reading-disclosure practice-details" key={`reading-${area.id}`}>
            <summary>{isSample ? 'See the sample reading' : `Apply this as ${exterior.name} outward style`}</summary>
            <h4>{protocol.headline}</h4>
            <dl className="reading-steps">
              <div><dt>Start here</dt><dd>{protocol.leadWith}</dd></div>
              <div><dt>Check first</dt><dd>{protocol.internalCheck}</dd></div>
              <div><dt>Set a limit</dt><dd>{protocol.hardBoundary}</dd></div>
              <div><dt>Take the next step</dt><dd>{protocol.closingDirective}</dd></div>
            </dl>
          </details>
        )}

        <details className="reading-disclosure practice-details">
          <summary>{isSample ? `${exterior.name} sample exercise` : `Your ${exterior.name} exercise`}</summary>
          <SignExercise exercise={exercise} />
        </details>

        <section className="practice-ambiguity-mirror" aria-labelledby="practice-ambiguity-title">
          <div className="practice-ambiguity-head">
            <span className="practice-ambiguity-kicker">
              <span>Polite ambiguity</span> · <span>{core.name}</span> → <span>{exterior.name}</span>
            </span>
            <h4 id="practice-ambiguity-title">How your texts can be misread</h4>
          </div>
          <blockquote className="practice-ambiguity-quote">{mirror.politeLine}</blockquote>
          <dl className="ambiguity-grid">
            <div><dt>What you meant</dt><dd>{mirror.privateMeaning}</dd></div>
            <div><dt>How it can land</dt><dd>{mirror.outsideReading}</dd></div>
            <div><dt>When it’s too soft</dt><dd>{mirror.tooSoft}</dd></div>
            <div><dt>When it’s too sharp</dt><dd>{mirror.tooSharp}</dd></div>
            <div className="ambiguity-rewrite"><dt>Cleaner phrasing</dt><dd>{mirror.cleanRewrite}</dd></div>
          </dl>
          <div className="practice-ambiguity-actions">
            <button
              type="button"
              className="copy-takeaway-btn"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(formatFourSignTakeaway(core.index, t));
                  setMirrorCopy({
                    core: core.index,
                    text: 'Copied 4-sign takeaway — none of your private notes were included.',
                  });
                } catch {
                  setMirrorCopy({ core: core.index, text: 'Use Copy on your device' });
                }
              }}
            >
              {mirrorCopied.startsWith('Copied') ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span>Copy 4-sign takeaway</span>
            </button>
            {mirrorCopied && <small aria-live="polite">{mirrorCopied}</small>}
          </div>
        </section>

        <div className="practice-replay-embed" data-replay={core.index} />
      </section>
    </div>
  );
}
