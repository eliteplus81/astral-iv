import type { SignExercise as Exercise } from '../framework/signExercises';

export function SignExercise({ exercise }: { exercise: Exercise }) {
  return (
    <section className="sign-exercise" aria-label={`${exercise.sign} exercise`}>
      <h3 className="sign-exercise-title">{exercise.title}</h3>
      <p className="sign-exercise-premise">{exercise.premise}</p>
      <dl className="sign-exercise-steps">
        <div><dt>Try it</dt><dd>{exercise.action}</dd></div>
        <div><dt>Review what happened</dt><dd>{exercise.review}</dd></div>
      </dl>
      <details className="reading-disclosure">
        <summary>How the four signs shape this exercise</summary>
        <dl className="sign-exercise-steps">
          <div><dt>Set the aim</dt><dd>{exercise.goal}</dd></div>
          <div>
            <dt>Check both sides</dt>
            <dd><ul>{exercise.checks.map((check) => <li key={check}>{check}</li>)}</ul></dd>
          </div>
        </dl>
      </details>
      <details className="reading-disclosure sign-exercise-source">
        <summary>Research behind the exercise</summary>
        <p className="block-copy">{exercise.source.application}</p>
        <p className="block-copy">The sign pairing comes from the Four-Sign Framework. The source describes the practical method.</p>
        <a href={exercise.source.url} target="_blank" rel="noopener noreferrer">{exercise.source.credit}</a>
      </details>
    </section>
  );
}
