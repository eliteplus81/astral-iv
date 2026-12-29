import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

await test('Journal custom plan', async (suite) => {
  const server = await createServer({
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null, ws: false },
  });
  suite.after(() => server.close());
  const { compare, messages, refusalPlan } = await server.ssrLoadModule('/journal/compare.ts');
  const { composeReply, addressRecipient, repairOpening, urgentDraft, withQuestion, toneOptions, toneCue } = await server.ssrLoadModule('/journal/reply.ts');
  await suite.test('Rushed messages preserve consent, privacy and who made the offer', () => {
    const id = text => text;
    const limit = composeReply('quero q vc venha sim só n quero transar hj e fiquei sem jeito de falar');
    assert.equal(limit,'Quero que você venha, sim. Só não quero transar hoje. Fiquei sem jeito de falar.');
    assert.deepEqual(toneOptions('Sim, pode vir.',limit,id,false),[]);
    assert.equal(withQuestion(limit,'',id),'');
    assert.equal(withQuestion(composeReply('tou com saudades mas n aguento mais fingir q somos amigos'),'',id),'');
    assert.equal(toneCue('guess you can finally stop pretending'), '');
    assert.equal(toneCue('Qué suerte que te toque hoy.'),'Qué suerte');
    const change = toneOptions('Keep the book.', 'I want my book back. Could you leave it at reception?',id,false);
    assert.equal(change[0][1],'I know I said you could keep it. I do want my book back. Could you leave it at reception?');
    assert.deepEqual(toneOptions('Keep the book.', 'I want my bike back.',id,false),[]);
    assert.deepEqual(toneOptions('Do not keep the key.', 'I want my key back.',id,false),[]);
    const fr = composeReply("j’étais en panique au boulot j’avais plus de batterie je t’en veux pas d’avoir dormi mais putain j’aurais aimé que tu me rappelles");
    assert.ok(toneOptions('comme d’hab',fr,id,false).some(([,v])=>v.includes('comme d’hab') && !v.includes('Putain')));
    assert.equal(composeReply('que sí quiero ir pero me sentí invisible'), 'Sí quiero ir. Me sentí invisible.');
  });
  await suite.test('Replay respects other people, omissions and conditions on consent', () => {
    const id = text => text;
    assert.equal(addressRecipient('I miss you and I do her laundry.', 'en'), '');
    assert.equal(addressRecipient('Te quiero y me preocupa que vuelvas con él.', 'es'), '');
    assert.equal(repairOpening('secret', 'I care.', 'secret', id, 'tone'), 'I’m sorry I spoke to you like that. I care.');
    assert.equal(repairOpening('secret', 'I care.', '', id, 'dig'), 'I’m sorry for the dig. I care.');
    assert.match(repairOpening('private', 'I care.', 'Congrats!', id, 'missing'), /“Congrats!”/);
    assert.equal(repairOpening('no', 'Perdón por eso.', '', id), 'Perdón por eso.');
    assert.equal(urgentDraft('', 'I don’t want my name on the poster until Friday.', id), 'Please leave my name off the poster until Friday.');
    assert.equal(urgentDraft('', 'I don’t want my name removed.', id), 'I don’t want my name removed.');
    assert.equal(withQuestion('Je ne veux pas mentir.', '', id),'');
    assert.equal(composeReply('Es una gran amiga.'), 'Es una gran amiga.');
  });

  await suite.test('An indirect question keeps its topic. Boundaries stay firm.', () => {
    const id = s => s;
    assert.equal(withQuestion('I thought we were going together and I wanna know if I should still get a ticket.', '', id), 'I thought we were going together. Should I still get a ticket?');
    assert.equal(withQuestion('Quiero saber si puedo cambiar la fecha.', '', id),'¿Puedo cambiar la fecha?');
    assert.equal(withQuestion('Eu queria saber se posso sair agora.', '', id),'Posso sair agora?');
    assert.equal(withQuestion('Je voulais savoir si je peux venir.', '', id),'Est-ce que je peux venir ?');
    assert.equal(withQuestion('I don’t want him to have a spare key.', '', id),'');
    assert.equal(withQuestion('Não quero que publiques isso.', '', id),'');
  });
  await suite.test('Direct address is a choice and keeps other people and borrowed objects separate', () => {
    assert.equal(addressRecipient('I miss walking with her.', 'en'), 'I miss walking with you.');
    assert.equal(addressRecipient('She decided to keep it because of her allergies.', 'en'), 'You decided to keep it because of your allergies.');
    assert.equal(addressRecipient('I just don’t want him having a spare key.', 'en'), '');
    assert.equal(addressRecipient('Preciso dela sábado. Até lá podes ficar com ela.', 'pt-PT'), '');
    assert.equal(addressRecipient('Tava torcendo por ela.', 'pt-BR'), 'Tava torcendo por você.');
    assert.equal(addressRecipient('J’étais contente pour elle. Ça faisait un an qu’elle attendait.', 'fr'), 'J’étais contente pour toi. Ça faisait un an que tu attendais.');
    assert.equal(addressRecipient('La extrañé y me dio gusto que me escribiera.', 'es'), 'Te extrañé y me dio gusto que me escribieras.');
    assert.equal(composeReply('Preciso de mais tempo.'),'Preciso de mais tempo.');
    assert.equal(composeReply('Je ne veux pas annuler.'), 'Je ne veux pas annuler.');
  });
  await suite.test('Repair keeps the intended meaning. An urgent request can leave out a private reason.', () => {
    const identity = text => text;
    assert.equal(repairOpening('private source', 'I really missed you.', 'finally', identity),
      'I’m sorry I said “finally” like that. I really missed you.');
    assert.equal(urgentDraft('Take that down', 'The photo shows my street.', identity),
      'Can you take that down now and let me know when it’s gone?');
    assert.ok(urgentDraft('My booking', 'I want to change the design, not cancel.', identity).includes('booking is still in place'));
    assert.ok(!urgentDraft('Photo', 'Please do not delete the photo.', identity).includes('take that down'));
  });
  await suite.test('Drafting preserves scope and conditions across the five language options', () => {
    for (const [intent, reply] of [
      ['I meant I could give feedback but couldn’t own the slides', 'I could give feedback, but I couldn’t take responsibility for the slides.'],
      ['I can review the draft if you send it today but I cannot take over', 'I can review the draft if you send it today, but I cannot take over.'],
      ['I can rent but can’t own a car', 'I can rent, but I can’t own a car.'],
      ['Queria dizer que posso rever os diapositivos mas não posso prepará-los', 'Posso rever os diapositivos, mas não posso prepará-los.'],
      ['Eu quis dizer que posso comentar mas não posso fazer tudo', 'Posso comentar, mas não posso fazer tudo.'],
      ['Je voulais dire que je peux relire mais je ne peux pas tout refaire', 'Je peux relire, mais je ne peux pas tout refaire.'],
      ['Quería decir que puedo revisar pero no puedo hacer todo', 'Puedo revisar, pero no puedo hacer todo.'],
      ['I don’t know yet.', 'I don’t know yet.'],
      ['', ''],
    ]) assert.equal(composeReply(intent), reply);
  });
  const plan = (overrides) =>
    compare({
      goal: 'Make friends',
      first: 'Choir',
      second: 'Café',
      prefer: 'a',
      feasible: 'both',
      method: 'trial',
      ...overrides,
    });
  await suite.test(
    'review depends on the recommendation and options, not the wording of the notes',
    () => {
      const before = plan({}).recommendation;
      for (const changes of [
        { prefer: 'b' },
        { feasible: 'b', accept: 'yes' },
        { first: 'Choir on Saturdays' },
        { second: 'Book club' },
        { method: 'once' },
        { deadline: '4 pm' },
      ]) {
        assert.notEqual(plan(changes).recommendation, before);
      }
      for (const changes of [
        { step: 'Book a ticket' },
        { fallback: 'Walk home' },
        { when: 'Next week' },
        { feasible: 'a' },
      ]) {
        assert.equal(plan(changes).recommendation, before);
      }
      assert.equal(plan({ prefer: '' }).recommendation, undefined);
      const friday = plan({ deadline: 'Friday' }).recommendation;
      assert.notEqual(friday, plan({ deadline: 'Saturday' }).recommendation);
      assert.notEqual(friday, plan({ deadline: '' }).recommendation);
      assert.equal(friday, plan({ deadline: ' Friday ' }).recommendation);
    },
  );
  await suite.test('a refusal keeps private details separate and leaves blank notes out', () => {
    const line = messages.no;
    const quick = refusalPlan('the shift', line, '', '', '');
    assert.equal(quick.split('\n').length, 2);
    assert.ok(quick.endsWith(line));
    const detailed = refusalPlan('the shift', line, '4 pm', 'Call Pat', 'Friday');
    assert.ok(detailed.startsWith('Reply by — 4 pm'));
    assert.ok(detailed.endsWith('Review — Friday'));
    assert.match(detailed, /Fallback — Call Pat/);
  });
  await suite.test('a one-time reply cannot reverse either explicit decision', () => {
    const replyPlan = (first, stance, reply = messages[stance]) =>
      plan({ method: 'once', first, stance, reply, deadline: '4 pm', when: 'Saturday' });
    for (const [decision, ok, bad] of [
      ['Decline the shift', 'no', 'yes'],
      ['Accept the shift', 'yes', 'no'],
    ]) {
      assert.equal(replyPlan(decision, bad).text, '');
      assert.equal(replyPlan(decision, 'own', messages[bad] + ' Extra words.').text, '');
      assert.equal(replyPlan(decision, ok, messages[bad]).text, '');
      const match = replyPlan(decision, ok).text;
      assert.ok(match.startsWith('Act by — 4 pm'));
      assert.ok(match.includes(messages[ok]));
      assert.ok(replyPlan(decision, 'later').text.includes(messages.later));
      assert.ok(!replyPlan(decision, '', messages[bad]).text.includes(messages[bad]));
    }
  });
  await suite.test('an unsettled choice cannot produce an acceptance or refusal starter', () => {
    for (const feasible of ['none', 'unknown', 'b']) {
      for (const stance of ['yes', 'no', 'later']) {
        const result = plan({ method: 'once', feasible, stance, reply: messages[stance] });
        assert.equal(!!result.text, stance === 'later');
      }
    }
  });
  await suite.test('the exam conflict must be resolved before recommending one shift', () => {
    const shifts = {
      goal: 'Cover rent',
      first: 'Take two extra shifts',
      second: 'Take one shift',
      limit: 'The second overlaps my exam',
      feasible: 'b',
      deadline: '4 pm today',
      step: 'Text Pat to confirm Monday only',
    };
    assert.equal(plan(shifts).heading, 'The two checks disagree');
    assert.equal(plan({ ...shifts, accept: 'no' }).heading, 'Change the options');
    const agreed = plan({ ...shifts, accept: 'yes' });
    assert.match(agreed.heading, /Try B/);
    assert.deepEqual(agreed.text.split('\n').slice(0, 2), [
      'Act by — 4 pm today',
      'Next action — Text Pat to confirm Monday only',
    ]);
    assert.ok(agreed.text.indexOf('Private notes') > agreed.text.indexOf(shifts.step));
    assert.doesNotMatch(agreed.text, /spending money|hardest assumption/);
    assert.doesNotMatch(plan({ step: '' }).text, /Next action —|spending money/);
  });
  await suite.test('requires a goal and both judgments', () => {
    for (const key of ['goal', 'first', 'prefer', 'feasible'])
      assert.equal(plan({ [key]: '' }).text, '');
    assert.equal(plan({ second: 'CHOIR' }).text, '');
  });
  await suite.test('compares the actual alternatives with the same measure', () => {
    const result = plan({
      prefer: 'unknown',
      method: 'compare',
      measure: 'Two repeat conversations',
    });
    assert.match(result.text, /Compare “Choir” and “Café”/);
    assert.match(result.text, /Two repeat conversations/);
    assert.doesNotMatch(result.text, /current routine/);
    assert.doesNotMatch(plan({ limit: 'Can I attend?', feasible: 'unknown' }).text, /\?\./);
  });
  await suite.test('does not allocate unavailable space', () => {
    const result = plan({ method: 'capacity', capacity: 'zero', feasible: 'none' });
    assert.match(result.text, /Pause both/);
    assert.doesNotMatch(result.text, /Reserve space|Set uncertain items aside/);
  });
  await suite.test('default waiting path has a trigger and an alternative', () => {
    assert.match(plan({ second: '', feasible: 'b' }).text, /smaller action/);
    assert.match(
      plan({ second: '', feasible: 'b', accept: 'yes' }).text,
      /only if the constraint has changed/,
    );
  });
  await suite.test('a blocked path cannot win, even when preferred', () => {
    const judgments = ['a', 'b', 'both', 'none', 'unknown'];
    for (const prefer of judgments)
      for (const feasible of judgments)
        for (const accept of ['', 'yes', 'no'])
          for (const method of ['trial', 'ask', 'capacity', 'compare']) {
            const { text, heading } = plan({ prefer, feasible, accept, method });
            assert.ok(text && !text.includes('undefined'));
            if (heading.startsWith('Try A')) assert.ok(['a', 'both'].includes(feasible));
            if (heading.startsWith('Try B')) assert.ok(['b', 'both'].includes(feasible));
            if ([prefer, feasible].includes('none')) assert.equal(heading, 'Change the options');
          }
  });
  await suite.test('plans account for refusal and provide a self-controlled next step', () => {
    const askNoFallback = plan({ method: 'ask', fallback: '' });
    assert.match(askNoFallback.text, /If they say no or don’t reply/i);
    assert.match(askNoFallback.text, /control yourself/i);

    const askWithFallback = plan({ method: 'ask', fallback: 'Book a solo table instead' });
    assert.match(askWithFallback.text, /Treat refusal or no reply as a no/);
    assert.match(askWithFallback.text, /Fallback — Book a solo table instead/);

    const onceRefusal = plan({ method: 'once', first: 'Decline the shift', stance: 'no', reply: messages.no, fallback: '' });
    assert.match(onceRefusal.text, /If they push back/i);
    assert.match(onceRefusal.text, /hold your boundary on your own/i);

    const onceAccept = plan({ method: 'once', first: 'Accept the shift', stance: 'yes', reply: messages.yes, fallback: '' });
    assert.match(onceAccept.text, /If they say no or plans fall through/i);
    assert.match(onceAccept.text, /control yourself/i);

    const trialPlan = plan({ method: 'trial', fallback: '' });
    assert.match(trialPlan.text, /If they say no or don’t cooperate/i);
    assert.match(trialPlan.text, /control yourself/i);

    const blockedPlan = plan({ feasible: 'none' });
    assert.match(blockedPlan.text, /smaller step you control yourself/i);
  });

  await suite.test('P1 planner headings stripped from copied text and apology check shown only when relevant', async () => {
    const prevDoc = globalThis.document;
    globalThis.document = { querySelector: () => null, documentElement: { lang: 'en' } };
    try {
      const { stripPlannerHeading, needsApologyActionCheck } = await server.ssrLoadModule('/journal/planner.ts');
      assert.equal(
        stripPlannerHeading('About the chores\n\nI’d like us to share the work fairly.'),
        'I’d like us to share the work fairly.',
      );
      assert.equal(
        stripPlannerHeading('I’d like us to share the work fairly.'),
        'I’d like us to share the work fairly.',
      );

      // Apology check shows ONLY when an apology claims a concrete repair action
      assert.equal(
        needsApologyActionCheck('I didn’t keep my promise. I was wrong. I’m sorry I hurt you. I’ve taken a step to put it right.'),
        true,
      );
      assert.equal(
        needsApologyActionCheck('I didn’t keep my promise and I’m sorry I hurt you. I’m taking care of my part today—you don’t owe me a reply.'),
        true,
      );
      // "I'm not sure yet" ("before I make any promises") and listen-only starter must NOT trigger action-accuracy check
      assert.equal(
        needsApologyActionCheck('What I said was hurtful. I was wrong. I’m sorry I hurt you. I’ll check what I can put right before I make any promises.'),
        false,
      );
      assert.equal(
        needsApologyActionCheck('What I said earlier was hurtful. I was wrong, and I’m ready to listen whenever you’re open to talking.'),
        false,
      );
      assert.equal(
        needsApologyActionCheck('I’m at capacity this week, so I won’t be able to take this on.'),
        false,
      );
    } finally {
      globalThis.document = prevDoc;
    }
  });
});
