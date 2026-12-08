import { useState } from 'react';
import { JOURNAL_URL } from '../config/app';

const REPLIES = [
  {
    id: 'decisions',
    label: 'Send the corrected heading',
    response: 'You tell Iona to keep the double pulse on her right and look for the amber light. She repeats it back. When you hear her say “Amber in sight,” you know she has a route she can use.',
  },
  {
    id: 'relationships',
    label: 'Ask what she can see',
    response: 'Iona sees the double pulse and a thin amber line. You ask her to keep the pulse on her right and head for amber. “There it is,” she says. This time, you both know which light she means.',
  },
] as const;

export function RelayReply({ onPracticeChange }: { onPracticeChange: (area: string) => void }) {
  const [reply, setReply] = useState<(typeof REPLIES)[number]>();

  return (
    <details className="reading-disclosure relay-reply">
      <summary>The Last Relay · Send your reply</summary>
      <p>Iona is still waiting for a heading. You have a corrected route and one last chance to check it with her.</p>
      <div className="relay-options" role="group" aria-label="Choose your reply to Iona">
        {REPLIES.map((option) => (
          <button key={option.id} className="lens-btn" type="button" aria-pressed={reply?.id === option.id} onClick={() => setReply(option)}>
            {option.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {reply && (
          <>
            <p>{reply.response}</p>
            <a href="#practice-question" onClick={() => onPracticeChange(reply.id)}>
              Try this in everyday life <span aria-hidden="true">↓</span>
            </a>
          </>
        )}
      </div>
      <a href={`${JOURNAL_URL}/the-last-relay/`}>Read the whole story in the journal</a>
    </details>
  );
}
