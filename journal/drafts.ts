import { t as translate } from '../src/locale';
// Drafts are plain text. Never interpolate reader input into markup.
type Draft = (v: number[], action: number, text: string[]) => string;
const staff = ['Ali', 'Bea', 'Cam'];
export function phrase(source: string, values: Record<string, string | number>) {
  return translate(source).replace(/\{(\w+)\}/g, (token,key) =>
    Object.hasOwn(values,key) ? String(values[key]) : token);
}
const actions = () => [
  translate('I’ll test it for twenty minutes, then stop.'),
  translate('I’ll give a colleague one example and watch them try a second order alone.'),
  translate('I’ll compare prices at two distances and mark where the cheaper fare changes.'),
  translate('I’ll offer a walk and wait for a yes before heading over.'),
  translate('I’ll name who did the work and ask who wants to present it.'),
  translate('I’ll label the input with its unit and rerun last week’s report.'),
  translate('I’ll check my first booking before offering another time.'),
  translate('I’ll ask what changed before interpreting a late reply.'),
  translate('I’ll show two people one junction and watch which way they turn.'),
  translate('I’ll check when the figures arrive before promising a delivery date.'),
  translate('I’ll compare Friday closings as well as total shifts before we swap.'),
  translate('I’ll show the same scene in two kinds of light and ask what each suggests.'),
];
export const drafts: Record<string, Draft> = {
  'aquarius-exterior': (v) => {
    const loads = staff.map((_, i) => v.filter((x) => x === i).length);
    const heavy = staff[loads.indexOf(Math.max(...loads))],
      light = staff[loads.indexOf(Math.min(...loads))];
    const week = (offset: number) => v.slice(offset, offset+3).map(i=>staff[i]).join(', ');
    return [
      translate("Proposed closing shifts (Mon, Wed, Fri)"),
      translate("Week 1") + ' — ' + week(0),
      translate("Week 2") + ' — ' + week(3),
      staff.map((s,i)=>s+' '+loads[i]).join(' · '),
      heavy === light ? translate("Everyone has two shifts.") : phrase("Could {light} take one closing shift from {heavy}?",{light,heavy}),
      v[2] === v[5] ? phrase("{person} has both Fridays. Could we swap one for another night?",{person:staff[v[2]]}) : translate("Does this split of Fridays work for everyone?")
    ].join('\n');
  },
  'aries-exterior': ([m, yes]) =>
    phrase("Friday test · {used} min used, {left} min left.",{used:m,left:20-m}) + ' ' +
    (m === 20
      ? translate('I’ll stop here, record what happened and ask whether another trial is worth it.')
      : !m
        ? translate('I’ll reproduce the original problem once before testing a change.')
        : !yes
          ? translate(
              'Before restarting, I’ll ask who wants to test the fix. I’ll stop if no one can use it.',
            )
          : phrase("Can you try that step again in the remaining {left} min? We’ll note what changes and stop at twenty minutes.",{left:20-m})),
  'cancer-exterior': ([offer, reply]) =>
    [
      [
        translate('I offered dinner Wednesday.'),
        translate('I suggested a quiet walk.'),
        translate('I offered a call tonight.'),
      ][offer] + translate(' I’ll wait for a yes and give them space in the meantime.'),
      [
        translate('What time should I drop dinner off Wednesday? Anything to avoid?'),
        translate('Where would you like to meet, and how long would feel comfortable?'),
        translate('What time tonight would work for a call?'),
      ][offer],
      translate('I’ll give them the quiet week they asked for and leave the next move to them.'),
    ][reply],
  'gemini-exterior': ([km]) => [
    phrase("At {km} km the meter costs ${cost}. The fixed fare is $6.",{km,cost:km+2}),
    km===4 ? translate("Same price. I’d take the first available car.") : phrase(km<4 ? "I’d use the meter and save ${saved}." : "I’d take the fixed fare and save ${saved}.",{saved:Math.abs(km-4)}),
    km===4 ? '' : translate("Both fares are equal at 4 km.")
  ].filter(Boolean).join(' '),
  'leo-exterior': (v) => {
    const speakers = [translate("Me (presenter)"),'Jo','Ren'];
    return [
      ...["Introducing the team","Explaining the model","Presenting the results"].map((role,i)=>translate(role)+' — '+speakers[v[i]]),
      translate(v[3] ? "Keep Jo’s name on the model slide." : "Credit Jo for the model on the slide."),
      v.slice(0,3).includes(1) ? translate("Check with Jo before confirming a speaking part.") : '',
      translate(v[2]===2 ? "Confirm the results section with Ren." : "Ren asked to present the results. Offer Ren that part.")
    ].filter(Boolean).join('\n');
  },
  'libra-exterior': ([fear, ok, alt]) =>
    (fear ? translate('I know this matters to you. ') : '') +
    (ok
      ? translate('Jo confirmed a different time. Tuesday at six is now free. Does that work?')
      : translate('I’m already booked Tuesday at six. ') +
        (alt
          ? translate('Could we meet Thursday instead?')
          : translate('Please make other arrangements for that hour.'))),
  'pisces-exterior': ([level]) =>
    phrase(level>65 ? "I’ll compare the midnight scene at {level}% darkness with the dusk version." : "I’ll compare the dusk scene at {level}% darkness with the midnight version.",{level}) + ' ' + translate("Before explaining, I’ll ask which door they’d approach and what they expect inside."),
  'sagittarius-exterior': (v) => {
    const hours = v[0] + 4 * v[1] + v[2] + v[3];
    return (
      phrase("Time planned · {hours} h. Time available · 4 h.",{hours}) + ' ' +
      (v[1]
        ? translate('I’ll drop the full map and test just one junction. ')
        : !v[0]
          ? translate('I’ll draw one junction. ')
          : translate('I’ll use the junction sketch. ')) +
      (v[2]
        ? translate('I’ll confirm Friday with both walkers. ')
        : translate('I’ll invite two walkers for Friday. ')) +
      (v[3]
        ? translate('I’ll watch their first turn without helping.')
        : translate('I still need to set aside an hour to watch their first turn.')) +
      translate(' If both miss it, I’ll change the cue before investing more.')
    );
  },
  'scorpio-exterior': ([ask, test]) =>
    !ask
      ? translate(
          'I’ve noticed our messages are farther apart. Has anything changed? What time would work for you?',
        )
      : test
        ? translate(
            'Our Friday replies came sooner. Does that time actually suit you, or would another day work better?',
          )
        : translate(
            'You said Fridays are easier. Would you like to try checking in after five on Friday?',
          ),
  'taurus-exterior': (v) => {
    const missing = ["Give access to the printer.","Show how to write 7 as 007.","Show how to abbreviate June as JUN."].filter((_,i)=>!v[i]).map(s=>translate(s));
    return [
      missing.length ? translate("Before the handover") : translate('The printer produced JUN–007.'),
      ...missing,translate("Could you print order 12 for July and flag anything unclear? The label should read JUL–012.")
    ].join('\n');
  },
  'virgo-exterior': ([unit, pct], a) =>
    (a < 0
      ? translate('I’ll rerun the report. ')
      : pct
        ? translate('The report showed 25%. ')
        : translate('The report showed 2,500%. ')) +
    (!pct ? translate('I’ll set the template to accept 25 as a percentage. ') : '') +
    (!unit ? translate('I’ll label the field “Share (%)”. ') : '') +
    translate('I’ll check that entering 25 prints 25%, then ask a colleague to try 40.'),

  'the-four-roles': ([calendar, asked, six]) =>
    !calendar
      ? translate('I’ll check my calendar before promising ') +
        (asked
          ? six
            ? translate('a ride at six.')
            : translate('a ride home at eight.')
          : translate('a ride. Which trip do you need?'))
      : !asked
        ? translate('I’m booked at six. Do you need a lift there or a ride home?')
        : six
          ? translate('I’m booked at six. Please arrange another ride there.')
          : translate('I can bring you home at eight. You’ll need another way there.'),
  'the-twelve-signs': ([i]) => actions()[i],
  'the-tempo-flip': ([i]) =>
    [
      translate(
        'This may sound sudden. I spent two days comparing options. Before we commit, what did I miss? I can still change the timing today.',
      ),
      translate(
        'I’m checking backup suppliers now. Our usual delivery still stands. I’ll update you by noon before changing the order.',
      ),
      translate(
        'Friday’s delivery is still firm. We can change how we get it there. Which route would work for your team?',
      ),
    ][i],
  'the-120-degree-shift': ([angle, clear]) =>
    clear
      ? translate(
          'We agreed to test only. Please wait for the results and my confirmation before booking a launch date.',
        )
      : (angle >= 90
          ? translate(
              'I may have given you the wrong impression. If you booked the campaign, can we pause it? ',
            )
          : angle >= 40
            ? translate('Let me clarify what I meant. ')
            : translate('Before we start, ')) +
        translate('I’m offering to test the launch. I haven’t approved a campaign date.'),
  'the-open-chord': ([t, sign]) =>
    (t === 4 ? translate('My vote') : translate('My proposed vote')) +
    (sign
      ? translate(
          ' is to sign. That keeps fourteen jobs but puts access behind a paywall. I’ll remove the withdrawn recordings, document the disagreement and tell listeners what changes.',
        )
      : translate(
          ' is to refuse the grant. We can keep free access on four worlds but lose ten jobs. I’ll contact the affected team first and explain what support remains.',
        )),
  'maras-ledger-and-idris-tape': ([m, i]) =>
    m && i
      ? translate(
          'I heard that one of us covered two payrolls and the other found a cheaper way to keep access free. Can we compare costs together and name the terms neither of us can accept?',
        )
      : m
        ? translate(
            'I covered two payrolls myself. Before I commit more money, can we go through your alternatives and decide who covers the next shortfall?',
          )
        : i
          ? translate(
              'I found a four-site option at a fifth of the cost that keeps access free. What have you already paid out of pocket?',
            )
          : translate(
              'Before we decide, can we each bring one cost we’ve kept private and one alternative the other person hasn’t seen?',
            ),
  'turning-a-decision-into-a-chord': (_, a) =>
    [
      translate(
        'I’ll keep the high melody over a sparse backing. I’ll ask a listener what sounds exposed when the other parts fall away.',
      ),
      translate(
        'I’ll build a fuller chord and cut the high melody at the decision. I’ll ask a listener which voice disappeared and when.',
      ),
      translate(
        'I’ll play the melody alone first, then remove it from the full arrangement. I’ll ask who the listener thinks is missing.',
      ),
    ][a] ||
    translate(
      'I’ll choose a melody for the person affected, record two endings with and without it, and ask a listener what changed.',
    ),
  'how-to-take-an-l-with-dignity': (_, _a, text) =>
    [
      'Decision',
      translate('Cost to contributors'),
      translate('What I’ll return'),
      translate('When to revisit'),
    ]
      .map((label, i) => label + ': ' + (text[i] || translate('[add this detail]')))
      .join('\n'),
  'connection-and-compatibility': ([need, offer]) =>
    (need === [1, 0, 2][offer] ? '' : translate("Let me suggest something else.")+' ') +
    [
      translate(
        'Would you like me to sketch what I’m hearing, or leave the idea open a little longer?',
      ),
      translate(
        'Would Tuesday at six work? I’ll wait for your confirmation before sending an invitation.',
      ),
      translate('I’ll listen. What’s been hardest? I’ll hold off on advice unless you ask.'),
    ][need],
  'disagree-without-leaving-it-open': ([a, b, c, d, work]) =>
    [
      a ? translate('Thanks for thinking of me.') : '',
      work
        ? translate('I can’t take on the extra work') + (b ? translate(' this week.') : '.')
        : b
          ? translate('I can’t share the draft before Friday’s review.')
          : translate('I can’t share the draft.'),
      c
        ? work
          ? translate('I can’t discuss a colleague’s availability.')
          : translate('The contributor’s work stays private.')
        : d
          ? work
            ? translate('I can suggest a smaller handoff if that helps.')
            : translate('After review, I can offer my own section for feedback if it’s cleared.')
          : '',
    ]
      .filter(Boolean)
      .join(' '),
  'whose-view-is-missing': ([t, v]) =>
    [
      [
        translate('We have two minutes. What do we still need to decide?'),
        translate('I saw a hand go up. What did we miss?'),
        translate('We ended at 3:25. Did anyone leave without the go-ahead they needed?'),
      ],
      [
        translate('Before we finish, who still needs a decision?'),
        translate('I see your hand. What’s the question we need to capture before we close?'),
        translate(
          'I cut you off to finish on time. What did I miss? I’ll follow up with the person responsible today.',
        ),
      ],
      [
        translate('I need an approver before I can begin. Can we name one now?'),
        translate('Who signs off on the figures?'),
        translate(
          'I left without a name. Could you confirm who approves the figures before I start?',
        ),
      ],
    ][v][t],
  'the-quietest-person-already-decided': ([ask], a) =>
    (ask
      ? [
          translate('We need to keep fourteen people paid. Which costs can we still change?'),
          translate('Could you show us the four-world option before we vote?'),
          translate('The board’s deadline is fixed. Which terms can we still change before then?'),
        ]
      : [
          translate('Which part of the staffing plan are you still weighing?'),
          translate('You’ve been quiet. Is there another option you’d like us to hear?'),
          translate('Which parts of this deadline are already settled?'),
        ])[Math.max(0, a)],
  'initiative-and-consistency': ([t]) =>
    [
      translate('At five I’ll check backup suppliers and tell the team the delivery is at risk.'),
      translate('At 5:30 I’ll ask two suppliers for prices and arrival times.'),
      translate('At six I’ll check the sample, price and delivery window.'),
      translate('At 6:30 I’ll confirm what arrived and tell the team about any shortfall.'),
      translate('At seven I’ll confirm we opened on time and record the backup contact.'),
    ][t] + translate(' I’ll flag any change in cost or opening time before committing.'),
  'the-next-person-in-the-chain': ([edit, figures, notes]) =>
    [
      !edit
        ? translate('I’ll send an editable copy and check your access.')
        : translate('You have the editable copy.'),
      !figures
        ? translate('I’ll attach the current figures before you update the chart.')
        : translate('The current figures are included.'),
      !notes
        ? translate('I still need to mark the claim that needs a source.')
        : translate('I’ve marked the claim that needs a source.'),
      edit && figures && notes
        ? translate('Can you try the first edit now?')
        : translate('Please wait for my update before editing.'),
    ].join(' '),
  'the-value-people-can-use': ([i], a) =>
    (a >= 0 && i !== a ? translate('Let me offer something more useful. ') : '') +
    [
      translate(
        'Would an introduction to a drummer who co-writes help? I’ll ask both of you before connecting you.',
      ),
      translate(
        'Can I play you a short train recording? Tell me which part of the journey you can picture.',
      ),
      translate(
        'Which dates are still open? I’ll send the proposed dates and confirmed head count so you can check room capacity.',
      ),
    ][i],
  'weighing-two-perspectives': ([ok, trial, time]) => {
    const left = ok && time >= 1,
      right = time >= (trial ? 0.5 : 2);
    return time === 0.5 && !trial
      ? translate(
          'I have only half an afternoon. I’ll ask for a smaller trial before accepting either project.',
        )
      : !time
        ? translate(
            'I have no time free before Friday. I’ll ask for a later date before accepting either project.',
          )
        : left && right
          ? time >= 1.5 && trial
            ? translate(
                'Both fit if we reserve one afternoon for the familiar work and half an afternoon for the trial. I’ll confirm the trial scope before booking both.',
              )
            : translate(
                'Either project fits alone. I’ll ask which result matters more and commit to one.',
              )
          : left
            ? translate(
                'I can take the approved project. I’ll ask the new client for a smaller trial or a later date.',
              )
            : right
              ? translate('I can take the ') +
                (trial ? translate('short trial') : translate('two-afternoon project')) +
                translate(
                  '. I’ll leave the familiar project off the calendar until there’s time and approval.',
                )
              : translate(
                  'I’ll wait for approval on the familiar project or ask the new client for a half-afternoon trial before committing.',
                );
  },
  'when-refining-delays-the-decision': (v) => {
    const missing = ["Check that the first step is safe.","Check the main claim against its source.","Check that the draft covers what we agreed."].filter((_,i)=>!v[i]).map(s=>translate(s));
    return [
      missing.length ? translate("Before I share the draft") : translate('I’ll send this to one reader today and ask them to try the first task.'),
      ...missing, v[3] ? '' : translate("The cover lettering can wait.")
    ].filter(Boolean).join('\n');
  },
};
