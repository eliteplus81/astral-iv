import { t } from '../src/locale';
export type Comparison = {
  goal: string;
  first: string;
  second: string;
  benefit: string;
  limit: string;
  prefer: string;
  feasible: string;
  accept: string;
  method: string;
  capacity: string;
  when: string;
  measure?: string;
  scheduleOwner?: string;
  reminderOwner?: string;
  reply?: string;
  stance?: string;
  deadline?: string;
  step?: string;
  fallback?: string;
};
export const messages: Record<string, string> = {
  yes: 'Yes, I can help. Let’s confirm the time and what you’ll need from me.',
  no: 'Thanks for asking, but I can’t take this on.',
  later: 'I need to check before I commit. When do you need a firm answer?',
};
export function replyIssue(choice: string, stance: string, reply: string) {
  if (!stance) return '';
  if (
    (!choice || choice === 'Wait for now' || choice === t('Wait for now')) &&
    (stance === 'yes' || stance === 'no')
  )
    return 'The checks haven’t settled a decision yet. Ask for time or keep the plan private.';
  if (!reply.trim()) return 'Write a reply or select a private plan.';
  // Only catch explicit conflicting labels. Never guess a stance for unstructured options.
  const verb =
    /^(?:(?:i (?:will )?|eu |je |yo ))?(accept|aceit[oa]|aceitar|aceptar|acepto|accepter|accepte)\b/i.test(
      choice,
    )
      ? 'accept'
      : /^(?:i (?:will )?)?(decline|recusar|recuso|refuser|refuse|rechazar|rechazo)\b/i.test(choice)
        ? 'decline'
        : '';
  if ((verb === 'decline' && stance === 'yes') || (verb === 'accept' && stance === 'no'))
    return 'The selected response conflicts with the decision. Change the response or revise the option before copying.';
  const exact = Object.keys(messages).find((k) =>
    [messages[k], t(messages[k])].some((line) =>
      reply.trim().toLowerCase().startsWith(line.split('.')[0].toLowerCase()),
    ),
  );
  if (
    exact &&
    ((stance !== 'own' && exact !== stance) ||
      (exact === 'yes' && verb === 'decline') ||
      (exact === 'no' && verb === 'accept'))
  )
    return 'That starting line belongs to a different response. Review your choice before copying.';
  return '';
}
export function refusalPlan(
  request: string,
  reply: string,
  deadline: string,
  fallback: string,
  when: string,
) {
  return [
    deadline && t('Reply by — ') + deadline,
    t('Decision — Decline ') + (request || t('the request')),
    t('Reply — ') + reply,
    fallback && t('Fallback — ') + fallback,
    when && t('Review — ') + when,
  ]
    .filter(Boolean)
    .join('\n');
}
export function compare(p: Comparison) {
  const { goal, first, second, benefit, limit, prefer, feasible, method, capacity, accept } = p;
  const options = { a: first, b: second || t('Wait for now') };
  const name = (k: string) => (k === 'a' ? options.a : options.b);
  const conflict = (prefer === 'a' && feasible === 'b') || (prefer === 'b' && feasible === 'a');
  const tie = prefer === 'both' && feasible === 'both';
  const clear = prefer === 'a' || prefer === 'b';
  const target = feasible === 'both' || feasible === 'unknown' ? prefer : feasible;
  const when = p.when;
  const waiting = target === 'b' && !second;

  const compareBoth = feasible === 'both' && (method === 'compare' || prefer === 'unknown' || tie);
  const prompt = !goal
    ? t('Name the outcome you want.')
    : !first
      ? t('Add one possible action in A.')
      : first.toLowerCase() === options.b.toLowerCase()
        ? t('Give A and B different actions.')
        : !prefer
          ? t('Which path serves your goal? Choose “I’m unsure” if you need evidence.')
          : !feasible
            ? t('Which path fits your real limits? Choose “I need to check” if that’s still open.')
            : '';
  if (prompt)
    return {
      heading: t('Complete the comparison'),
      reason: prompt,
      text: '',
      follow: t('A decision will appear once you’ve made both judgments.'),
      conflict: false,
    };
  const neither = feasible === 'none' || prefer === 'none';
  const missing = feasible === 'unknown' || prefer === 'unknown';
  const focus = target === 'a' || target === 'b' ? '“' + name(target) + '”' : t('both options');
  const alternate = target === 'a' ? options.b : options.a;
  let heading: string, reason: string, action: string, rule: string;
  let choice = '';
  const blocked = neither || (conflict && accept === 'no');
  if (blocked) {
    heading = t('Change the options');
    reason =
      prefer === 'none'
        ? t('Neither option delivers what matters.')
        : feasible === 'none'
          ? t('Both options run into a firm limit.')
          : t('The only workable option falls short of your minimum.');
    action =
      feasible === 'none'
        ? t(
            'Pause both options. Identify one constraint that could change and one alternative that works without changing it.',
          )
        : t('Leave both options open for now. Describe a different way to protect “') +
          goal +
          t('” within your limits.');
    rule = t(
      'Reconsider a blocked option only when the limit changes. Until then, pick one smaller step you control yourself—or defer the decision.',
    );
  } else if (compareBoth && (prefer === 'unknown' || tie)) {
    heading = t('Compare both options');
    reason = tie
      ? t('Both help and both fit. A shared test can break the tie.')
      : t('Both fit. Check which one actually delivers the benefit.');
    action =
      t('Compare “') +
      first +
      t('” and “') +
      options.b +
      t('” over equal periods. Record the same result for each.');
    rule =
      t('Choose the one that better supports “') +
      goal +
      t('”. If they tie, favor the easier one to reverse. If neither helps, change the options.');
  } else if (missing) {
    heading = feasible === 'unknown' ? t('Check the limit first') : t('Test the benefit first');
    reason =
      feasible === 'unknown'
        ? t(
            'The goal alone can’t tell you what will work. Verify the constraint before committing.',
          )
        : t('You know what fits. Find out whether it would actually help.');
    action =
      feasible === 'unknown'
        ? t('Find out whether ') +
          focus +
          t(' can work within ') +
          (limit
            ? t('this limit — ') + limit + (/[.!?]$/.test(limit) ? '' : '.')
            : t('the available time, space or support.'))
        : t('Look for one observable sign that ') + focus + t(' would help with “') + goal + '”.';
    rule =
      feasible === 'unknown' && clear
        ? t('If ') +
          focus +
          t(' fits, try it once. Otherwise, check whether “') +
          alternate +
          t('” meets the same goal before switching.')
        : t('If the check fails, hold off. If it passes, update both judgments before committing.');
  } else if (conflict && !accept) {
    heading = t('The two checks disagree');
    reason =
      '“' + name(prefer) + t('” serves the goal better. Only ') + focus + t(' fits your limit.');
    action = p.measure
      ? t('Check whether ') + focus + t(' can deliver “') + p.measure + '”.'
      : t('Define the minimum outcome that would make ') +
        focus +
        t(' worthwhile. Compare that with what it can realistically deliver.');
    rule = waiting
      ? t(
          'If waiting protects the goal, set a date to check the limit again. If delay would cost too much, find a smaller action that fits now.',
        )
      : t(
          'If it clears that minimum, try it. Otherwise look for another approach within the limit.',
        );
  } else {
    heading = t('Try ') + target.toUpperCase() + ' · ' + name(target);
    reason = conflict
      ? t('You said the workable alternative still meets your minimum.')
      : feasible === 'both'
        ? t('Both fit. Your goal breaks the tie.')
        : prefer === 'both'
          ? t('Either helps. The practical limit breaks the tie.')
          : t('The option you prefer also fits your limit.');
    action =
      target === 'b' && !second
        ? t('Name one change that would make it worth trying “') + first + '”.'
        : t('Start with one reversible step toward ') + focus + '.';
    rule = waiting
      ? t(
          'At the review, reconsider A only if the constraint has changed. Otherwise look for a smaller step that fits.',
        )
      : t('If it supports “') +
        goal +
        t('” within the limit, continue. Otherwise pause. ') +
        (feasible === 'both'
          ? t('Compare the other option.')
          : t('Reconsider the other option only if the constraint changes.'));
  }
  if (method === 'once' && !blocked) {
    if (!conflict || accept === 'yes') {
      if (missing || tie) {
        heading = t('Check before committing');
        action = t(
          'Name the one cost you could not undo. Check it against both options before answering.',
        );
        rule = t(
          'If the facts are still unclear, tell the person when you can give a definite answer.',
        );
      } else {
        choice = name(target);
        heading = t('Choose ') + target.toUpperCase() + ' · ' + name(target);
        action = p.reply
          ? t('Use the confirmed reply before the other person makes plans.')
          : t('Keep this decision in your private plan.');
        rule = t('If anything changes, let the person relying on you know before the deadline.');
      }
    }
  }
  const test =
    method === 'once'
      ? !p.reply
        ? t('Check that the action matches your decision.')
        : t(
            'Read the reply from their side. Could they reasonably expect something you haven’t offered?',
          )
      : blocked
        ? method === 'capacity'
          ? t(
              'Do not assume spare capacity. Make a list of what would be hardest to replace before you release anything.',
            )
          : t('Check the new alternative against both the goal and the limit before acting.')
        : conflict && !accept
          ? t('Check what you would lose by ruling out the other option.')
          : waiting && !missing
            ? t('Until then, keep your time and resources free.')
            : method === 'capacity'
              ? feasible === 'unknown'
                ? t('Verify the available capacity before allocating anything.')
                : t(
                    'Rank candidates by what would be hardest to replace. Stop at the limit. List the undecided ones separately before making a permanent choice.',
                  )
              : method === 'ask'
                ? p.fallback
                  ? t(
                      'Ask the person whose answer matters what they can commit to. Treat refusal or no reply as a no, and move to your fallback on your own.',
                    )
                  : t(
                      'Ask the person whose answer matters what they can commit to. If they say no or don’t reply, take the next step you control yourself rather than waiting on them.',
                    )
                : method === 'compare' && compareBoth
                  ? t('Try A and B twice each if possible. Use the same measure each time.')
                  : method === 'compare'
                    ? t(
                        'Compare the options on paper first. Only test a choice that fits the limit.',
                      )
                    : compareBoth
                      ? t('Record what happened after each trial before choosing.')
                      : '';
  const stance = p.stance ?? (p.reply ? 'own' : '');
  const invalid = method === 'once' && replyIssue(choice, stance, p.reply || '');
  const refusalStep = p.fallback
    ? ''
    : method === 'once' && choice
      ? stance === 'no'
        ? t(
            'If they push back — Repeat your answer once without adding extra reasons, and hold your boundary on your own.',
          )
        : t(
            'If they say no or plans fall through — Move to a next step you control yourself without waiting on them.',
          )
      : method !== 'once' && method !== 'ask' && !blocked && !missing && !(conflict && !accept)
        ? t(
            'If they say no or don’t cooperate — Take the next step you control yourself rather than waiting for them to agree.',
          )
        : '';
  const text = [
    p.deadline && t('Act by — ') + p.deadline,
    p.step && t('Next action — ') + p.step,
    heading,
    method === 'once' && stance && p.reply && t('Reply — ') + p.reply,
    p.fallback && t('Fallback — ') + p.fallback,
    when && t('Review — ') + when,
    (!p.step || blocked || missing || tie || (conflict && !accept)) &&
      (method !== 'once' || !choice) &&
      action,
    method === 'capacity' && capacity && t('Capacity — ') + capacity,
    method !== 'once' && test,
    p.measure && t('What to look for — ') + p.measure,
    (method !== 'once' || !choice) && rule,
    refusalStep,
    '',
    t('\nPrivate notes'),
    t('Goal — ') + goal,
    t('A — ') + first,
    t('B — ') + options.b,
    p.scheduleOwner && t('Schedule') + ' — ' + p.scheduleOwner,
    p.reminderOwner && t('Reminders and follow-up') + ' — ' + p.reminderOwner,
    benefit && t('Benefit — ') + benefit,
    limit && t('Limit — ') + limit,
    reason,
  ]
    .filter(Boolean)
    .join('\n');
  return {
    heading,
    reason,
    text: invalid ? '' : text,
    // A transient incomplete comparison has no new recommendation. Never parse the reader's prose.
    recommendation: JSON.stringify([
      goal,
      first,
      second,
      method,
      target,
      blocked,
      missing,
      tie,
      conflict && !accept,
      p.deadline?.trim() || '',
      ...((p.scheduleOwner || p.reminderOwner) ? [p.scheduleOwner || '',p.reminderOwner || ''] : []),
    ]),
    follow: t('At your review, record one thing that happened. Which check did it change?'),
    conflict,
    choice,
  };
}
