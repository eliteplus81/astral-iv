import { readFileSync } from 'node:fs';
export const practiceDrafts = JSON.parse(readFileSync(new URL('./practice-drafts.json', import.meta.url),'utf8'));
// The question, an editable example and a way to check the result.
const practice = {
  'aquarius-exterior': [
    'Which burden does the schedule hide?',
    practiceDrafts['aquarius-exterior'][0],
    'After two weeks, ask the person who covered the most Fridays whether the new split helped.',
  ],
  'aries-exterior': [
    'What can you test before asking everyone to restart?',
    practiceDrafts['aries-exterior'][0],
    'Decide what result would justify a second trial.',
  ],
  'cancer-exterior': [
    'What will you do after making the offer?',
    practiceDrafts['cancer-exterior'][0],
    'If they decline, can you accept that without asking them to explain?',
  ],
  'capricorn-exterior': [
    'What can you deliver by Friday, and what depends on someone else?',
    practiceDrafts['capricorn-exterior'][0],
    'Replace Sam and the dates with your own details. If the numbers are late, update the person waiting before the promised date.',
  ],
  'connection-and-compatibility': [
    'What kind of help would fit this moment?',
    practiceDrafts['connection-and-compatibility'][0],
    'At the end, ask which part was useful. Their answer matters more than the sign match.',
  ],
  'disagree-without-leaving-it-open': [
    'How can you say no without leaving a false opening?',
    practiceDrafts['disagree-without-leaving-it-open'][0],
    'Read it as the recipient. Is it clear what they can count on and when?',
  ],
  'gemini-exterior': [
    'Which single detail changes your recommendation?',
    practiceDrafts['gemini-exterior'][0],
    'Ask the other person to choose for a different example and tell you why.',
  ],
  'how-to-take-an-l-with-dignity': [
    'Which decision do you owe someone in writing?',
    'We’re taking the contract. You’ll lose six months of support. I’ll hand over the files today. We’ll reconsider when three salaries are covered.',
    'A week later, ask if they have what they need to continue. They can still disagree.',
  ],
  'initiative-and-consistency': [
    'What can you start quietly, and when should others know?',
    practiceDrafts['initiative-and-consistency'][0],
    'At the end of the week, check whether anyone needed an earlier warning.',
  ],
  'learning-and-creative-work': [
    'Which exam question will you try with your notes closed tonight?',
    practiceDrafts['learning-and-creative-work'][0],
    'Could you do that step on the second question without looking? If you could, move on. Otherwise write down the exact question you still have.',
  ],
  'leo-exterior': [
    'How will you credit the work and share the floor?',
    practiceDrafts['leo-exterior'][0],
    'Confirm the order with each person before the rehearsal.',
  ],
  'libra-exterior': [
    'Which promise stays in place?',
    practiceDrafts['libra-exterior'][0],
    'Ask them to repeat the agreed day and time before either of you makes plans.',
  ],
  'maras-ledger-and-idris-tape': [
    'What have you been carrying alone?',
    'I’ve covered the last two invoices myself. Before we renew, can we agree who pays if the next transfer is late?',
    'Ask your partner to repeat what they heard. Then do the same for them.',
  ],
  'pisces-exterior': [
    'What one detail will you change in the next version?',
    practiceDrafts['pisces-exterior'][0],
    'Write down their first words before you explain what you intended.',
  ],
  'sagittarius-exterior': [
    'What is the smallest test of your idea?',
    practiceDrafts['sagittarius-exterior'][0],
    'What would you change if both people went the wrong way?',
  ],
  'scorpio-exterior': [
    'What would you ask instead of guessing why replies took longer?',
    practiceDrafts['scorpio-exterior'][0],
    'After the next two check-ins, compare what happened with what you expected.',
  ],
  'taurus-exterior': [
    'What should someone be able to repeat without you?',
    practiceDrafts['taurus-exterior'][0],
    'Watch one more order go through after you fix that step.',
  ],
  'the-120-degree-shift': [
    'What does your offer leave out?',
    'I’ll finish testing by Friday. I haven’t confirmed a launch date. What are you planning around?',
    'Check whether the date they repeat is the date you promised.',
  ],
  'the-four-roles': [
    'What could someone rely on after your next message?',
    practiceDrafts['the-four-roles'][0],
    'Ask what they’ll do next. Did they hear the same commitment you meant to make?',
  ],
  'the-next-person-in-the-chain': [
    'What does the next person need to start?',
    practiceDrafts['the-next-person-in-the-chain'][0],
    'Can they complete the first step without asking for another file or permission?',
  ],
  'the-open-chord': [
    'Who bears the cost of a choice you’re facing?',
    'I’m keeping the free service open, so we’ll postpone the expansion. I’ll call the people who were counting on that work today.',
    'Give the affected person a chance to describe what your decision costs them.',
  ],
  'the-quietest-person-already-decided': [
    'What could you ask a quiet teammate?',
    'We’ve heard a few proposals. What have you already tried, and what should we rule out?',
    'Write down one thing you learned that you couldn’t tell from their tone.',
  ],
  'the-tempo-flip': [
    'When will others hear about a change?',
    practiceDrafts['the-tempo-flip'][0],
    'Ask the person waiting if the warning gave them time to adjust.',
  ],
  'the-twelve-signs': [
    'Which action could you try without knowing your sign?',
    practiceDrafts['the-twelve-signs'][0],
    'What changed after you tried the action? Ask the person affected what they noticed.',
  ],
  'the-value-people-can-use': [
    'What would help the other person decide?',
    practiceDrafts['the-value-people-can-use'][0],
    'Check whether your next offer lets them do something they couldn’t do before.',
  ],
  'turning-a-decision-into-a-chord': [
    'How could a listener hear what your choice costs?',
    'Before we publish the recording, I’ll ask the singers whether they agree to the new access rules. I’ll leave their tracks out until they confirm.',
    'Play both versions without explaining them. Which change did your listener notice first?',
  ],
  'understanding-other-people': [
    'What would you like to ask your friend?',
    practiceDrafts['understanding-other-people'][0],
    'If they don’t reply, leave the next invitation with them. If they do, check whether you both understood the same plan.',
  ],
  'virgo-exterior': [
    'Which recurring correction could you prevent?',
    practiceDrafts['virgo-exterior'][0],
    'Ask the reviewer to test a different number without your help.',
  ],
  'weighing-two-perspectives': [
    'What can you take on without breaking an existing promise?',
    practiceDrafts['weighing-two-perspectives'][0],
    'Check the time commitment against your real calendar. Confirm any flexible arrangements before accepting.',
  ],
  'when-refining-delays-the-decision': [
    'What would make the draft ready to share?',
    practiceDrafts['when-refining-delays-the-decision'][0],
    'Ask where they first got stuck. Fix that before polishing the cover.',
  ],
  'whose-view-is-missing': [
    'Which question got cut off?',
    practiceDrafts['whose-view-is-missing'][0],
    'At the next meeting, check whether every open question has an owner.',
  ],
};
const bridge = {
  'aquarius-exterior':
    'If you want a fair shift schedule, compare total shifts with the nights people find hardest. Propose one swap and check with both people.',
  'aries-exterior':
    'Choose one failed step from your own project. Weigh the time left against who can test it. Set a stopping point before you restart.',
  'cancer-exterior':
    'Let your wish to help guide the offer. Let their reply decide what happens next. Silence is a reason to wait.',
  'gemini-exterior':
    'Choose what you’re trying to save. Compare the fixed cost with the part that grows each time you use it. Say when your recommendation changes.',
  'leo-exterior':
    'Separate who did the work from who wants to speak. Treat the order below as a proposal until everyone agrees.',
  'libra-exterior':
    'Check the booking and the other person’s actual answer. Only offer time that has really opened up.',
  'pisces-exterior':
    'Choose the feeling you want to create. Keep the scene fixed, change one cue and watch what a player does first.',
  'sagittarius-exterior':
    'Replace the junction with the most uncertain part of your idea. Decide what someone would do if your guess were wrong.',
  'scorpio-exterior':
    'Separate a change you noticed from the reason you imagined. Ask about timing, then check whether the arrangement suits both of you.',
  'taurus-exterior':
    'Use your own routine task. Check access and the rule you take for granted. Let a new person try the next example alone.',
  'virgo-exterior':
    'Choose a correction you keep making. Check what someone enters and what the system expects. Try a second value before adopting the fix.',
  'the-four-roles':
    'Your motive is the Core. Your calendar and your friend’s actual request are the two Balance checks. The reply they can act on is the Exterior.',
  'the-twelve-signs':
    'Start with the action you chose. Name why it matters, check both perspectives in the sign entry and try the action once.',
  'the-tempo-flip':
    'Compare how long you’ve known about the change with how long others have had to adjust. Name what they can still influence.',
  'the-120-degree-shift':
    'Compare what you meant with the next step someone else might take. Say exactly what they can count on.',
  'the-open-chord':
    'Replace the charter with an offer you’re considering. Who gains security? Who loses access? Name both before announcing your choice.',
  'maras-ledger-and-idris-tape':
    'Start with one cost you can document. Ask what your partner has been carrying and agree on what to check together.',
  'turning-a-decision-into-a-chord':
    'Choose a person whose voice matters. Give them a musical part, then make the consequence of the choice audible.',
  'how-to-take-an-l-with-dignity':
    'Name your decision and its cost to the person reading it. Offer something you control and a specific condition for reviewing the decision.',
  'connection-and-compatibility':
    'Compare the support you want to offer with what the other person asked for. Let their answer guide the next sentence.',
  'disagree-without-leaving-it-open':
    'Name the limit you need to protect. Check what you have permission to offer and what the recipient could reasonably expect.',
  'whose-view-is-missing':
    'Separate what a camera could show from what each person knew. Choose the viewpoint you want to speak from.',
  'the-quietest-person-already-decided':
    'Pick the person whose position you’re still guessing at. Ask what they’ve already settled and what remains open.',
  'initiative-and-consistency':
    'Work backwards from what others count on. Identify the first change in cost or timing that would affect them.',
  'the-next-person-in-the-chain':
    'Name the next person’s first task. Check that they have access and enough context to do it.',
  'the-value-people-can-use':
    'Name what you hope to contribute. Compare your offer with the recipient’s next decision. Adjust the offer if they still can’t act.',
  'weighing-two-perspectives':
    'Decide what you want to protect. Check both the benefit and the time it takes. Make a commitment only after checking the real constraints.',
  'when-refining-delays-the-decision':
    'Choose what your reader must be able to do. Separate a missing requirement from a cosmetic change before you send the draft.',
  'learning-and-creative-work':
    'Pick one thing you want to do on the exam (Core). Compare your closed-notes attempt with the worked answer (Balance). Practice the first missing step on a fresh question tonight (Exterior).',
  'understanding-other-people':
    'Name what you need (Core). Weigh the two cancellations against what your friend actually says (Balance). Ask once and give them room to answer (Exterior).',
  'capricorn-exterior':
    'Decide what needs checking (Core). Weigh the time you need against what the client needs on Friday (Balance). Offer a date and say what it depends on (Exterior).',
};
export function takeaway(key) {
  const [question, example, check] = practice[key];
  if (!bridge[key]) throw new Error('Missing real-life example for ' + key);
  return `<section class="takeaway" id="apply"><h2>Try it in your life</h2>
    ${bridge[key] ? '<div class="transfer">' + bridge[key] + '</div>' : ''}
    <label for="response">${question}</label>
    <textarea rows="4" id="response" maxlength="1400" placeholder="Write your own next step…"></textarea>
    <div class="plan-tools" hidden><button type="button" data-example>Use an example</button><button type="button" data-copy disabled>Copy my plan</button></div>
    <template>${example}</template>
    <small><a href="#decision">Change exercise choices</a> · <a href="/plan/">Start my own situation</a><br>Copy before leaving. Saving the article won’t save your writing.</small>
    <p><strong>Follow up</strong> ${check}</p>${key === 'understanding-other-people' ? '<a href="/cancer-exterior/">How to help a friend who’s gone quiet →</a>' : ''}</section>`;
}

// The sign is a lens for a situation. Use the same example on the map and in the article.
export const situations = {
  'aries-exterior': [
    'practice',
    'Restart a stalled project',
    'What failed last time?',
    'Who wants to try again?',
    'project start starting stuck restart trial bug test',
  ],
  'taurus-exterior': [
    'practice',
    'Help someone repeat a task',
    'Can they try it once?',
    'What gets in their way?',
    'training process handoff handover label repeat teach steps',
  ],
  'gemini-exterior': [
    'framework',
    'Compare two options',
    'Which example worked?',
    'What change would reverse the choice?',
    'taxi price fares compare choices cheaper options',
  ],
  'cancer-exterior': [
    'people',
    'Help a friend who’s gone quiet',
    'What did they ask for?',
    'What would give them room?',
    'support help friend quiet care space overwhelmed give back off',
  ],
  'leo-exterior': [
    'practice',
    'Give teammates credit',
    'Who needs acknowledgment?',
    'Who can rehearse in time?',
    'presentation credit teamwork leadership recognition',
  ],
  'virgo-exterior': [
    'practice',
    'Fix a recurring mistake',
    'Who keeps correcting it?',
    'Which rule causes the error?',
    'report error mistakes fixing quality recurring',
  ],
  'libra-exterior': [
    'people',
    'Keep a promise under pressure',
    'What have you already agreed to?',
    'What reaction are you imagining?',
    'promise double booked appointment schedule cannot keep conflict boundaries',
  ],
  'scorpio-exterior': [
    'people',
    'When replies slow down',
    'Which question could test your guess?',
    'What timing could work for both of you?',
    'late messages texts replies replying stopped ghosting losing interest',
  ],
  'sagittarius-exterior': [
    'practice',
    'Test an idea in one afternoon',
    'What can you build today?',
    'What might prove your idea wrong?',
    'idea pitch prototype project testing feedback',
  ],
  'capricorn-exterior': [
    'practice',
    'Set a deadline you can meet',
    'Who can confirm the missing input?',
    'Would a smaller delivery help?',
    'deadlines missing miss late schedule plan delays work boss manager friday report numbers waiting deliver input extension client due dependency data figures delayed thursday',
  ],
  'aquarius-exterior': [
    'practice',
    'Share difficult shifts fairly',
    'Who bears the cost?',
    'Can the team keep this up?',
    'fairness unfair shifts rota schedule team rotation',
  ],
  'pisces-exterior': [
    'practice',
    'Show someone your creative idea',
    'Whose point of view comes through?',
    'Which cue changes how they react?',
    'game atmosphere art design mood creative feedback',
  ],
};
export function primer(key) {
  const fiction = [
    'the-open-chord',
    'the-120-degree-shift',
    'how-to-take-an-l-with-dignity',
    'the-quietest-person-already-decided',
    'maras-ledger-and-idris-tape',
    'turning-a-decision-into-a-chord',
  ].includes(key);
  const intro = fiction
    ? '<p><em>The Open Chord</em> is a fictional story. Mara promised jobs, Idris promised free access to recordings and Solene offers funding with a paywall. You can follow the dilemma without playing the game.</p>'
    : '';
  return `<details class="primer"><summary>${fiction ? 'New to the story?' : 'How do the four roles connect to the signs?'}</summary>${intro}
 <p>Venus in Drafts uses zodiac signs as prompts for thinking through a choice. You can try any example without knowing your sign.</p>
 <dl><div><dt>Core</dt><dd>What do I want, and why?</dd></div><div><dt>Check 1</dt><dd>What would get me closer to that goal?</dd></div><div><dt>Check 2</dt><dd>What limits or other people’s needs could change my choice?</dd></div><div><dt>Exterior</dt><dd>What will I actually do or say?</dd></div></dl>
 <p>The two checks together are called <b>Balance</b>. Give more weight to the stronger evidence. On the <a href="/#map">sign map</a>, start at the Core. Count three places in either direction for the checks and four forward for the Exterior.</p>
 <p>The <b>Tempo Flip</b> is the difference between the pace of your private thinking and the pace others see. A sign can suggest a question. It can’t predict someone’s behavior.</p>
 ${key === 'the-four-roles' ? '' : '<a href="/the-four-roles/">See a worked example →</a>'}</details>`;
}
