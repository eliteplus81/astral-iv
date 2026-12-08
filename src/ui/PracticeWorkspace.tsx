import { JOURNAL_URL } from '../config/app';
import { PRACTICE_AREAS, SIGN_LENSES } from '../framework/practiceAreas';
import type { ArchetypeOperatingManual } from '../framework/operatingManual';
import type { SignExercise as Exercise } from '../framework/signExercises';
import { SignExercise } from './SignExercise';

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
          {PRACTICE_AREAS.map((item) => (
            <button type="button" key={item.id} aria-pressed={item.id === area.id} onClick={() => onAreaChange(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="practice-guide" aria-labelledby="practice-question">
        <header className="practice-guide-intro">
          <h3 id="practice-question" className="sign-exercise-title" aria-live="polite">{area.question}</h3>
          <p>{area.example}</p>
        </header>

        <div className="practice-action">
          <h4>Try this</h4>
          <p>{area.action}</p>
        </div>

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

        <details className="reading-disclosure practice-details" key={area.id}>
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
          <h4 id="practice-further-title">From the Astral IV Journal</h4>
          <a href={`${JOURNAL_URL}/${area.article.slug}/`}>{area.article.title} <span aria-hidden="true">↗</span></a>
          <a href={`${JOURNAL_URL}/${exterior.name.toLowerCase()}-exterior/`}>
            Work through a {exterior.name} Exterior case <span aria-hidden="true">↗</span>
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
      </section>
    </div>
  );
}
