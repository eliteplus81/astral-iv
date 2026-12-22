// One entry per prose section, in reading order. The build checks for drift.
// Interior entries are short, story-specific documents, conversations and diagrams.
const stories = {
  'aquarius-exterior': [
    'Ten o’clock. Ali turns the key for the fourth time in two weeks.',
    ['rota', 'Closing shifts', 'Week one|Bea · Ali · Ali', 'Week two|Cam · Ali · Ali'],
    ['rota', 'Trial rotation', 'Week one|Bea · Ali · Cam', 'Week two|Cam · Bea · Ali'],
    'Ali still closes twice. This time, one Friday evening is free.',
  ],
  'aries-exterior': [
    'Friday, minute zero. The old error is still on the screen.',
    [
      'talk',
      'Project chat',
      '“Where did the export fail last time?”',
      '“The second file overwrote the first. Can you keep both?”',
    ],
    [
      'clock',
      'Trial log',
      '00:00|Save the first file',
      '10:00|Ask Lee to save another',
      '20:00|Stop and count the files',
    ],
    'The clock runs out. Two files would justify another test. A single file would tell you where to begin.',
  ],
  'cancer-exterior': [
    'Two servings simmer on Wednesday. Only one person has asked for dinner.',
    [
      'split',
      'Read the message again',
      'What they wrote|“I’m exhausted.”',
      'What I added|They want company tonight.',
    ],
    [
      'talk',
      'Wednesday afternoon',
      '“I can leave soup at the door if you’d like some.”',
      '“Thanks. Could we wait until next week?”',
    ],
    'The second portion goes in the freezer. The offer can wait.',
  ],
  'capricorn-exterior': [
    'The client sees Friday’s summit. Sam holds the first piece of the route.',
    [
      'clock',
      'For a Friday sign-off with two review days',
      'Wednesday evening|Sam sends the figures',
      'Thursday|The team checks the totals',
      'Friday|The reviewer signs off',
    ],
    [
      'receipt',
      'If Sam slips to Thursday with the same two-day review',
      'Ready on Friday|Checked sample',
      'Ready on Monday|Full report',
    ],
    'A sample can be enough for a Friday discussion. A final sign-off needs the whole climb.',
  ],
  'connection-and-compatibility': [
    'In one reading Pisces helps weigh an idea. In the other it is the part a friend can see.',
    [
      'rota',
      'Three shared projects',
      'First|A sketch, no meeting',
      'Second|A meeting, no sketch',
      'Third|A sketch on Tuesday and a meeting on Thursday',
    ],
    'The overlap becomes useful when one friend asks for a sketch and the other makes time to look at it.',
  ],
  'disagree-without-leaving-it-open': [
    'Two pages lie on the desk. You wrote one. A colleague trusted you with the other.',
    [
      'redline',
      'Sharing permissions',
      'Send the whole draft today.',
      'Send my finished section after Friday’s review, with the contributor’s page removed.',
    ],
    'Friday changes the status of your page. Your colleague still decides who sees theirs.',
  ],
  'gemini-exterior': [
    'Three kilometres to the station. The meter comes to $5. The flat fare is $6.',
    ['receipt', 'Where the fares meet', 'Four kilometres|$2 + $4', 'Flat fare|$6', 'Difference|$0'],
    [
      'split',
      'Same taxis, different distance',
      '3 km|The meter saves $1.',
      '5 km|The flat fare saves $1.',
    ],
    'Two more kilometres reverse the answer. What would your partner choose for the return trip?',
  ],
  'how-to-take-an-l-with-dignity': [
    'At 11:54, the offer is still on the table. So are the names of the people it will cost.',
    [
      'redline',
      'Read this from the contributor’s side',
      'It’s a win for everyone.',
      'You were counting on six months of help from us. You’ll be doing that work alone.',
    ],
    [
      'receipt',
      'Studio handover',
      'Paid contract|Three salaries covered',
      'Community project|Support paused for six months',
      'Contributors keep|A runnable copy of the code',
    ],
    [
      'letter',
      'From the studio',
      'The files are yours today. We’ll send the reserve target in writing so you can tell when support could resume.',
    ],
    'A week later, the contributor can still disagree with the decision and have everything needed to keep working.',
  ],
  'initiative-and-consistency': [
    'At five, the shutters are down. The regular delivery has just fallen through.',
    [
      'clock',
      'From the owner’s phone',
      '05:00|Bakery cancels',
      '05:30|Two local bakers answer',
      '06:30|The first trays arrive',
    ],
    [
      'split',
      'Before the counter opens',
      'Owner|Checks the sample and places the order.',
      'Baker|Confirms the price and the next delivery.',
    ],
    'At seven the counter looks exactly as it did yesterday. The first customer never saw the calls.',
  ],
  'learning-and-creative-work': [
    'A route looks obvious when the whole sky is labelled. Can you still trace it when the labels go away?',
    [
      'receipt',
      'One learner’s attempt',
      'Remembered|Sun → Earth → Moon',
      'Shown|Sun → Moon → Earth',
      'First mismatch|The stop after the Sun',
    ],
    [
      'redline',
      'A second attempt tonight',
      'Study the whole map again.',
      'Start at Earth. Name the middle stop before returning to the Sun.',
    ],
    'The journey back tests whether the middle stop stayed with you.',
  ],
  'leo-exterior': [
    'One person stands in the light. Two people built what the audience is about to see.',
    [
      'talk',
      'Before the slides go out',
      'Jo · “Please credit me on the model. I’d rather stay offstage.”',
      'Ren · “I want to explain the results myself.”',
    ],
    [
      'clock',
      'Rehearsal notes',
      '00:00|You open with the question',
      '00:30|Introduce Jo’s model by name',
      '01:30|Hand the results to Ren',
    ],
    'Jo’s name stays on the screen. Ren gets the microphone. You own the handoff.',
  ],
  'libra-exterior': [
    'Tuesday at six has two pencilled names. Only Jo has a confirmed appointment.',
    [
      'split',
      'What carries weight?',
      'In the calendar|Jo confirmed on Monday.',
      'In my head|My friend might be disappointed.',
    ],
    [
      'talk',
      'A clear exchange',
      '“Tuesday is booked. Could Thursday work?”',
      '“I need a ride on Tuesday. I’ll ask someone else.”',
    ],
    'The Tuesday promise stands. Thursday was a real offer, even though it didn’t solve the problem.',
  ],
  'maras-ledger-and-idris-tape': [
    '04:10 on Saturn. The watch has a crack through the four. The ledger has a transfer nobody else can see.',
    [
      'tape',
      'Pluto · Field recording',
      '“Anyone on the inner worlds can hear this if they want?”',
      'One take. No reverb. A promise of free listening.',
    ],
    [
      'split',
      'Two things left out of the summary',
      'Mara|The survey bond covered two missed payroll cycles.',
      'Idris|Four anchors could run on a fifth of the budget.',
    ],
    [
      'talk',
      'A readback they could have tried',
      '“If the money goes, your crew carries the loss. Did I hear that right?”',
      '“And if the charter stays, the singers lose the channel you promised them.”',
    ],
    'The tape and the payroll sheet finally share a desk. Imagine putting them there before the first signature.',
  ],
  'pisces-exterior': [
    'The road is familiar. Warm windows make the house look occupied.',
    [
      'split',
      'Two views of the same gate',
      'Designer|“I want them to hesitate.”',
      'Player|“Someone has left the light on for me.”',
    ],
    [
      'clock',
      'Thirty-second playtest',
      '00:00|Keep the road and house fixed',
      '00:10|Darken the windows',
      '00:30|Ask what the player expected',
    ],
    'The doorway glows blue against the hillside. What would you expect to find on the other side?',
  ],
  'sagittarius-exterior': [
    'The pitch promised a walk through the hills. At the first crossing, both routes look equally inviting.',
    [
      'receipt',
      'An afternoon budget',
      'One junction sketch|1 hour',
      'Two invitations|1 hour',
      'Observe the first turn|1 hour',
      'Time left|1 hour',
    ],
    [
      'map',
      'Friday’s first turn',
      'Walker one|Takes the lower path',
      'Walker two|Stops to ask which way',
      'Next test|Mark the upper trail',
    ],
    'The walkers can now test the sign without the guide pointing. Watch where their feet go.',
  ],
  'scorpio-exterior': [
    'Three signals cross the water. The time between them says little about the person on the other shore.',
    [
      'redline',
      'Replace the guess with a question',
      'You’re losing interest.',
      'Would a Friday check-in fit your shifts better?',
    ],
    ['rota', 'What the messages tell you', 'Reply times|18 h · 23 h · 16 h', 'Still unknown|What changed in their day'],
    'A regular signal is easier to catch. Only the person sending it can say what changed.',
  ],
  'taurus-exterior': [
    'One parcel is ready. The next order arrives after you leave.',
    [
      'receipt',
      'Order seven · first attempt',
      'Last label|MAY–014',
      'New entry|June–7',
      'Unwritten rule|Three letters, three digits',
    ],
    ['redline', 'At the printer', 'June–7', 'JUN–007'],
    'The second box leaves without a phone call. Ask the next colleague to label July order twelve.',
  ],
  'the-120-degree-shift': [
    'One promise leaves the room in two directions. Both listeners have already begun making plans.',
    [
      'split',
      'What each person heard',
      'Mara|The crew can count on three years of funding.',
      'Idris|The recordings will stay free to hear.',
    ],
    [
      'talk',
      'A conversation at launch',
      'Lead · “Let’s make sure the launch feels solid.”',
      'Founder · “Great, I’ll book the campaign.”',
    ],
    [
      'redline',
      'Add the missing boundary',
      'We’ll be ready for launch.',
      'I’ll finish the tests by Friday. Please leave the campaign date open until we see the results.',
    ],
    'The offer has travelled from speaker to listener. Ask which date the listener has actually put in the calendar.',
  ],
  'the-four-roles': [
    'Two trips, one evening. A friend hears an offer while you are still looking at the clock.',
    [
      'letter',
      'Gemini · a private question',
      'Could I fit both trips in if I knew where each person was going?',
    ],
    [
      'split',
      'Two checks on one offer',
      'Virgo checks the time|Six is already promised.',
      'Pisces checks the need|The friend only needs a ride home at eight.',
    ],
    [
      'talk',
      'Libra · the text that goes out',
      '“I can bring you home at eight. You’ll need another way there.”',
      '“Got it. I’ll take the bus there.”',
    ],
    ['map', 'Count from Gemini', 'Three back|Pisces', 'Three forward|Virgo', 'Four forward|Libra'],
    'At eight, the promise becomes something another person can verify. Did the car arrive?',
  ],
  'the-next-person-in-the-chain': [
    'The handoff stops at the file. The editor can see the disputed figure but cannot change it.',
    [
      'talk',
      'At the editing desk',
      '“What would stop you from starting?”',
      '“I need the editable draft, the latest totals and a flag beside the estimate.”',
    ],
    'The editor opens the draft, changes the figure and marks the estimate. That first edit completes the handoff.',
  ],
  'the-open-chord': [
    'The ring stays dark. One key is locked on Pluto and the other on Saturn.',
    [
      'split',
      '11:45 · Playback',
      'Mara heard|Fourteen technicians could depend on the contract.',
      'Idris heard|Four hundred contributors would have a free channel.',
    ],
    [
      'receipt',
      '11:49 · Two files arrive',
      'Survey bond|Sold to cover payroll',
      'Appendix C|Paid access on the rim',
      'Fallback|Four anchors at one fifth of the cost',
    ],
    [
      'clock',
      '11:54 · Board clock',
      'Six minutes left|Appendix C is fixed',
      'At midnight|The funding window closes',
    ],
    'In the charter ending every relay lights. One voice is still missing. At 12:01 the cursor rests on the word “Unanimous.”',
  ],
  'the-quietest-person-already-decided': [
    'Mara gives orders. Solene keeps talking. At the centre, Idris barely speaks.',
    [
      'split',
      'What the room cannot hear',
      'Behind Mara’s certainty|A night spent recalculating the risk.',
      'Behind Solene’s warmth|A deadline her board will not move.',
    ],
    [
      'clock',
      'At the engineering desk',
      'Monday|The engineer listens without interrupting',
      'Wednesday|An alternative specification arrives',
    ],
    [
      'redline',
      'Before another pitch',
      'You haven’t made up your mind yet.',
      'Which alternative have you already tested?',
    ],
    'The quietest seat has a signal of its own. In this room, the fallback bridge was already drawn.',
  ],
  'the-tempo-flip': [
    'A changing plan, a steady delivery and a sudden announcement can all belong to the same week.',
    [
      'clock',
      'From the team’s calendar',
      'Monday|You notice a problem',
      'Tuesday|You compare two dates',
      'Wednesday|The team hears a decision in one message',
    ],
    [
      'letter',
      'A cue for Friday',
      'When I close the laptop, I’ll put Monday’s first task on a note beside the keyboard.',
    ],
    'Move the first update earlier and the same decision gives a colleague time to flag a conflict.',
  ],
  'the-value-people-can-use': [
    'A band has a tour in mind. The first person they ask only needs to hear one song.',
    [
      'receipt',
      'Before you make the offer',
      'A repair|Show the check that passes',
      'A plan|Name the owner and date',
      'A new rule|Show who feels the change',
    ],
    [
      'talk',
      'At rehearsal',
      '“I know a drummer looking for a writing partner. Want an introduction?”',
      '“Yes. Could you ask them before sharing my number?”',
    ],
    [
      'tape',
      'Platform recording · last departure',
      'Steel wheels. A door closing. The first bars of the set.',
      'The venue still needs a date and a head count.',
    ],
    'A sound can sell the journey. A confirmed date lets the venue put it on the board.',
  ],
  'turning-a-decision-into-a-chord': [
    'Follow the high notes. They stand for a recording entrusted to Idris.',
    [
      'tape',
      'Open bridge · four worlds',
      'The melody can still cross the rim.',
      'Ten workbenches fall silent.',
    ],
    ['tape', 'Charter · twelve worlds', 'The backing chord fills out.', 'Idris takes the melody home.'],
    'The outer stations can receive a signal. The missing voice still needs permission to travel.',
  ],
  'understanding-other-people': [
    'Dinner is set for two. For the second time, a message arrives after you have left home.',
    [
      'talk',
      'Checking the story',
      '“It sounds like you usually know by noon. Did I get that right?”',
      '“Most days, yes. On Thursdays they post shifts at two.”',
    ],
    [
      'clock',
      'An agreement for Thursday',
      '2 pm|The shift is posted',
      '2:15 pm|Confirm dinner or release the evening',
    ],
    'Two places at the table again. Ask what made the difference this time before you call it a pattern.',
  ],
  'virgo-exterior': [
    'Twenty-five goes into the form. Two thousand five hundred per cent comes out.',
    [
      'receipt',
      'Reviewer’s work log',
      'Entered|25',
      'Template rule|Multiply by 100',
      'Weekly correction|2,500% → 25%',
    ],
    [
      'redline',
      'Repair the source',
      'Share · enter a fraction',
      'Share (%) · enter 25 for twenty-five per cent',
    ],
    'The reviewer checks the same figure next Friday. This time the correct value arrived without a repair.',
  ],
  'weighing-two-perspectives': [
    'The familiar project looks safer. One missing signature could tip the balance.',
    [
      'split',
      'Imagine both projects failed',
      'Familiar client|Approval never came through.',
      'New client|Two afternoons were needed. Only one was free.',
    ],
    [
      'receipt',
      'Revised offer',
      'Time available|One afternoon',
      'New trial|Half an afternoon',
      'Friday commitment|Protected',
    ],
    'A smaller trial changes the balance. Tell the client what fits and what would require another week.',
  ],
  'when-refining-delays-the-decision': [
    'The draft is open again. The title still bothers you. The reader still needs to know where to begin.',
    [
      'receipt',
      'Release review',
      'Can the reader start?|Yes',
      'Is the main claim accurate?|Check the source',
      'Is the scope covered?|Yes',
      'Lettering|Save for later',
    ],
    'Once the claim checks out, send the draft to one reader. Their first hesitation will tell you where to work next.',
  ],
  'whose-view-is-missing': [
    '3:25 pm. The chair ends the call. One raised hand disappears with the window.',
    [
      'talk',
      'After the meeting',
      '“What was left unresolved?”',
      '“I still don’t know who can sign off on the figures.”',
    ],
    'Next time, stop at 3:23. Two minutes are enough to put a name beside the open question.',
  ],
};

const signs =
  'aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
const actions = [
  'Start the trial',
  'Repeat the label',
  'Compare the fares',
  'Offer supper',
  'Share the stage',
  'Repair the report',
  'Honour the booking',
  'Check the signal',
  'Test the trail',
  'Set a delivery date',
  'Rotate the shifts',
  'Relight the house',
];
// Pair a second work with each optional example instead of repeating its cover.
const companion = {
  'connection-and-compatibility': 'people',
  'disagree-without-leaving-it-open': 'libra-exterior',
  'initiative-and-consistency': 'turning-a-decision-into-a-chord',
  'learning-and-creative-work': 'when-refining-delays-the-decision',
  'the-four-roles': 'the-next-person-in-the-chain',
  'the-next-person-in-the-chain': 'aquarius-exterior',
  'the-tempo-flip': 'aries-exterior',
  'the-value-people-can-use': 'capricorn-exterior',
  'understanding-other-people': 'connection-and-compatibility',
  'weighing-two-perspectives': 'choice',
  'when-refining-delays-the-decision': 'the-four-roles',
  'whose-view-is-missing': 'work',
};
function print(key, caption, style) {
  if(style==='epilogue')return `<aside class="coda">${caption}</aside>`;
  const art = companion[key] ?? key;
  return `<figure class="print prelude"><img src="/art/${art}.webp" loading="lazy" width="613" height="299" alt=""><figcaption>${caption}</figcaption><a class="source-note" href="/artwork/#${art}">Artwork and credits</a></figure>`;
}
function artifact([kind, title, ...lines]) {
  const body = lines
    .map((entry, i) => {
      const [a, b] = entry.split('|');
      if (b) return `<div><dt>${a}</dt><dd>${b}</dd></div>`;
      if (kind === 'redline') return i ? `<ins>${a}</ins>` : `<del>${a}</del>`;
      return `<span>${a}</span>`;
    })
    .join('');
  const tag = lines[0].includes('|') ? 'dl' : 'div';
  const sound =
    kind === 'tape'
      ? `<div class="reel" aria-hidden="true">${Array.from({ length: 56 }, (_, i) => `<i style="height:${12 + Math.round(88 * Math.abs(Math.sin(i * 0.28) * Math.cos(i * title.length * 0.21)))}%"></i>`).join('')}</div>`
      : '';
  return `<figure class="record ${kind}"><figcaption>${title}</figcaption>${sound}<${tag} class="entries">${body}</${tag}></figure>`;
}
export function weave(html, key) {
  const reference = key === 'the-twelve-signs';
  const script = stories[key];
  let i = 0;
  const article = html.replace(/<section([^>]*)>([\s\S]*?)<\/section>/g, (all, attrs, body) => {
    if (attrs.includes('decision') || !body.includes('<h2')) return all;
    const index = i++;
    if (reference) {
      const link = signs[index] + '-exterior';
      return `<section${attrs}><a class="miniature" href="/${link}/"><img loading="lazy" width="613" height="299" src="/art/${link}.webp" alt=""><span>${actions[index]} →</span></a>${body}</section>`;
    }
    const beat = script[index];
    const final = index === script.length - 1;
    const frame =
      typeof beat === 'string'
        ? print(key, beat, final ? 'epilogue' : 'prelude')
        : artifact(beat);
    // Let the reader see a new place first, and see the effect after reading the last passage.
    if (!index) body = body.replace('</h2>', '</h2>' + frame);
    else if (final) body += frame;
    else if (body.includes('</p>') && body.split('</p>').length > 2)
      body = body.replace('</p>', '</p>' + frame);
    else if (['receipt', 'letter', 'map'].includes(beat[0]))
      body = body.replace('</h2>', '</h2>' + frame);
    else body += frame;
    return `<section${attrs}>${body}</section>`;
  });
  if (i !== (reference ? 12 : script.length))
    throw new Error('Story length mismatch for ' + key + ' at ' + i);
  return article.replace('class="post"', `class="post" data-story="${key}"`);
}
