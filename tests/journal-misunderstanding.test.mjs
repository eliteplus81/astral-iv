import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
after(() => server.close());

const { messageDraft, toneOptions } = await server.ssrLoadModule('/journal/reply.ts');
const { interpretMessage, buildSignBridge } = await server.ssrLoadModule('/journal/interpret.ts');
const setLang = (lang) => { global.document = { documentElement: { lang } }; };

test('Short-film voicemail misunderstanding bridges what was said with what was meant', () => {
  setLang('en');
  const said = 'yeah idk if we should submit this anymore';
  const meant = "I actually want to submit our short film after removing a private voicemail from my mother. I'm not ready for strangers to hear her voice.";

  const interp = interpretMessage(said, meant, 6);
  assert.ok(interp);
  assert.equal(interp.kind, 'retreat');
  assert.ok(interp.angles.length >= 2);
  assert.match(interp.disclaimer, /possibilities/i);
  assert.ok(interp.signBridge);
  assert.match(interp.signBridge.heading, /Libra.*Aquarius/);

  const draft = messageDraft(meant, (s) => s, said);
  assert.equal(draft.kind, 'draft');
  assert.match(draft.line, /^I do want to submit our short film\./);
  assert.match(draft.line, /When I said that/i);
  assert.match(draft.line, /voicemail/i);
  assert.match(draft.line, /strangers to hear her voice/i);
});

test('Apologizing to a sister converts third-person notes into direct first-person speech and never passes raw as clear', () => {
  setLang('en');
  const note = 'I owe my sister an apology for snapping at her. I still need her to check with me before she lends my stuff to anyone.';
  const draft = messageDraft(note, (s) => s);
  assert.equal(draft.kind, 'draft');
  assert.equal(
    draft.line,
    'I’m sorry for snapping at you. I still need you to check with me before you lend my stuff to anyone.',
  );
  assert.doesNotMatch(draft.line, /\bmy sister\b|\bat her\b|\bneed her\b|\bshe lends\b/i);

  // Local tone options are generated without requiring AI / network calls.
  const tones = toneOptions('', draft.line, (s) => s, false);
  assert.ok(tones.length >= 1, 'Expected instant local tone options for apology + boundary draft');
});

test('Graduation photograph permissions produce clean recipient-ready drafts instead of blanks', () => {
  setLang('en');
  const cases = [
    [
      "My cousin posted my graduation photos on Instagram without asking. I'm fine with the group photo, but I don't want the solo photos up. Can she take them down?",
      /group photo.*solo photos.*take down|take them down/i,
    ],
    [
      'My mom posted graduation photos of me on Facebook without asking. I want her to take them down and ask me before posting photos of me.',
      /graduation photos.*Facebook.*take.*down.*ask me before posting/i,
    ],
    [
      'I said my friend could share a graduation photo with family, not post it publicly. Can she take it down or untag me?',
      /graduation photo with family.*publicly.*(?:untag|take)/i,
    ],
    [
      "The department used my graduation photo on their website without asking me. I want them to remove it.",
      /graduation photo.*website.*remove/i,
    ],
  ];
  for (const [input, expected] of cases) {
    const res = messageDraft(input, (s) => s);
    assert.equal(res.kind, 'draft', `Expected draft, got ${res.kind}: ${input}`);
    assert.match(res.line, expected, `Unexpected line for ${input}: ${res.line}`);
    assert.doesNotMatch(res.line, /\bmy cousin\b|\bmy mom\b|\bcan she\b|\bwant her to\b|have don[’']t want|take down (?:it|them)\b/i);
  }
});

test('Friends joking about being single produce calm boundaries instead of blanks across languages', () => {
  const cases = [
    ['en', "My friends keep joking about me being single and it's getting old. I want them to stop.", /being single.*stop/i],
    ['en', 'My friends were joking about me being single at dinner. I laughed along, but it actually bothered me and I want them to drop it.', /laughed.*being single.*drop/i],
    ['en', "My friends keep making jokes about my dating life and being single whenever we hang out. I don't want to make it awkward, I just want them to lay off.", /dating life.*drop/i],
    ['es', 'Mis amigas siempre hacen bromas sobre que estoy soltera y ya me molesta. Quiero que paren.', /soltera.*dejar/i],
    ['fr', 'Mes amis font tout le temps des blagues sur le fait que je suis célibataire et ça commence à me peser. Je veux qu’ils arrêtent.', /célibataire/i],
    ['pt-BR', 'Minhas amigas ficam fazendo piada de eu estar solteira e já está chato. Quero que elas parem.', /solteira/i],
  ];
  for (const [lang, input, expected] of cases) {
    setLang(lang);
    const res = messageDraft(input, (s) => s);
    assert.equal(res.kind, 'draft', `Expected draft (${lang}): ${input}`);
    assert.match(res.line, expected, `Unexpected (${lang}): ${res.line}`);
  }
});

test('Spanish housemate disputes produce natural informal tú messages', () => {
  setLang('es');
  const cases = [
    [
      'Quiero decirle a mi compañera de piso que necesito que lave sus platos y recoja la cocina después de cenar.',
      /laves tus platos.*recojas la cocina/i,
    ],
    [
      'Quiero pedirle a mi compañera de piso que avise antes de traer gente a casa.',
      /avises antes de traer gente/i,
    ],
    [
      'Le dije a mi compañera de piso que no pasaba nada, pero estoy cansada de limpiar siempre yo la cocina. Quiero que nos repartamos las tareas por turnos.',
      /no pasaba nada.*limpiando.*repartirnos las tareas por turnos/i,
    ],
    [
      'Le debo una disculpa a mi hermana por contestarle mal. Sigo necesitando que me pregunte antes de prestar mis cosas.',
      /Perdón por contestarte mal.*preguntes antes de prestar mis cosas/i,
    ],
  ];
  for (const [input, expected] of cases) {
    const res = messageDraft(input, (s) => s);
    assert.equal(res.kind, 'draft', `Expected draft (es): ${input}`);
    assert.match(res.line, expected, `Unexpected (es): ${res.line}`);
    assert.doesNotMatch(res.line, /compañera de piso|mi hermana|sus platos/i);
  }
});

test('InterpretMessage detects deferrals like "let’s just play it by ear" and personalizes across all 12 signs and 5 languages', () => {
  for (const lang of ['en', 'pt-PT', 'pt-BR', 'fr', 'es']) {
    setLang(lang);
    const reading = interpretMessage("No worries at all—let's just play it by ear.", '', 6);
    assert.ok(reading);
    assert.equal(reading.kind, 'deferral');
    assert.equal(reading.angles.length, 2);
    assert.ok(reading.signBridge);
    assert.ok(reading.signBridge.coreLine.length > 10);
    assert.ok(reading.signBridge.exteriorLine.length > 10);
  }
  setLang('en');
  for (let i = 0; i < 12; i++) {
    const bridge = buildSignBridge(i, 'sure, sounds good', '');
    assert.ok(bridge);
    assert.ok(bridge.heading.includes('→'));
  }
});

test('Emotional interpretation never misclassifies shock/refusals as yes, catches EN/FR sarcasm, and asks a clarifying question when uncertain', () => {
  setLang('en');
  // 1. Direct shock / accusation (previously matched "I can" inside "I can't"!)
  const shock = interpretMessage('I can’t believe you did that.');
  assert.ok(shock);
  assert.equal(shock.kind, 'accusation');
  assert.doesNotMatch(shock.headline, /warm, easy yes/i);
  assert.match(shock.cue, /I can['’]t believe/i);

  // 2. Explicit refusal vs enthusiastic permission vs uncertain statement produce 3 distinct readings
  const refusal = interpretMessage('I can’t make it Friday.');
  const perm = interpretMessage('Sure, use whichever photos you like!');
  const ambiguous = interpretMessage('We talked about this last Tuesday.');
  assert.equal(refusal.kind, 'refusal');
  assert.equal(perm.kind, 'permissionYes');
  assert.equal(ambiguous.kind, 'uncertain');
  assert.equal(ambiguous.uncertain, true);
  assert.ok(ambiguous.clarifyingQuestion.length > 10);
  assert.equal(ambiguous.clarifyOptions.length, 3);
  assert.equal(new Set([refusal.headline, perm.headline, ambiguous.headline]).size, 3);

  // User tone override immediately refines an uncertain reading
  const clarified = interpretMessage('We talked about this last Tuesday.', '', -1, 'sarcasm');
  assert.equal(clarified.kind, 'sarcasm');
  assert.equal(clarified.uncertain, false);

  // 3. Friendship sarcasm + guilt-trip double reading + repair draft
  const sarcasticLine = 'Guess I’ll have to make an appointment to see you once you move in with him lol.';
  const sarcasticMeant = "I'm actually really excited for her, I'm just afraid of losing our Sunday breakfasts.";
  const sarcInterp = interpretMessage(sarcasticLine, sarcasticMeant);
  assert.equal(sarcInterp.kind, 'sarcasm');
  assert.match(sarcInterp.headline, /guilt trip/i);
  assert.ok(sarcInterp.cue.length > 0);
  const sarcDraft = messageDraft(sarcasticMeant, (s) => s, sarcasticLine);
  assert.equal(sarcDraft.kind, 'draft');
  assert.match(sarcDraft.line, /sharper than I meant.*excited for you.*Sunday breakfasts/i);

  // 4. French sarcasm (pottery / friendship)
  setLang('fr');
  const frSarc = interpretMessage('Sympa de prévenir au dernier moment mdr');
  assert.equal(frSarc.kind, 'sarcasm');
  assert.match(frSarc.cue, /Sympa de prévenir/i);
  const frSarc2 = interpretMessage('Merci d’avoir demandé avant de toucher à ma pièce mdr');
  assert.equal(frSarc2.kind, 'sarcasm');
});

test('Unfamiliar situations (car lending, $25 dinner limit, declining aunt introduction) produce natural drafts instead of blanks', () => {
  setLang('en');
  const car = messageDraft(
    'My brother wants to borrow my car this weekend. I can lend it Saturday until 6pm, but no smoking and I need it back with a full tank.',
    (s) => s,
  );
  assert.equal(car.kind, 'draft');
  assert.match(car.line, /lend you my car Saturday until 6pm.*smoking.*full tank/i);
  assert.doesNotMatch(car.line, /\bmy brother\b/i);

  const dinner = messageDraft(
    "I want to go to dinner with my friends Friday, but I can only spend $25 and don't want to split drinks.",
    (s) => s,
  );
  assert.equal(dinner.kind, 'draft');
  assert.match(dinner.line, /dinner Friday.*\$25.*drinks/i);

  const aunt = messageDraft(
    "My aunt offered to introduce me to her boss at the firm. I appreciate the thought, I'm just not looking to switch jobs right now.",
    (s) => s,
  );
  assert.equal(aunt.kind, 'draft');
  assert.match(aunt.line, /Thank you.*introduction.*pass.*not looking to switch jobs right now/i);
  assert.doesNotMatch(aunt.line, /\bmy aunt\b|\bDear\b|Best regards/i);
});

test('All twelve signs give distinct, disappointment-specific reflections instead of generic fallback prompts', async () => {
  setLang('en');
  const { observe } = await server.ssrLoadModule('/journal/context.ts');
  const { situationReading } = await server.ssrLoadModule('/journal/perspective.ts');
  const scene = observe('My date gave away my concert ticket and my sister forgot to pick me up after work. I felt really disappointed.', 'No worries, it’s fine!');
  assert.equal(scene.situation, 'disappointment');
  const readings = Array.from({ length: 12 }, (_, i) => situationReading(scene, i, 0));
  assert.equal(new Set(readings).size, 12);
  // Virgo (5), Sagittarius (8), Pisces (11) must all be grounded in disappointment, never generic prompts.
  assert.match(readings[5], /let down|hurt/i);
  assert.match(readings[8], /disappointment|hurt/i);
  assert.match(readings[11], /disappointment|guilty/i);
  assert.doesNotMatch(readings[5], /Which one detail makes the next step possible/i);
  assert.doesNotMatch(readings[8], /Does the promise leave you the freedom you need/i);
});

test('Context-sensitive interpretation distinguishes gratitude from anger on the same words', () => {
  setLang('en');
  const anger = interpretMessage('I can’t believe you did that.', 'Anger over borrowed belongings');
  assert.equal(anger.kind, 'accusation');
  assert.match(anger.headline, /blame|heat/i);
  assert.ok(anger.contradiction.length > 0);

  const gratitude = interpretMessage('I can’t believe you did that.', 'Gratitude for travelling to my graduation');
  assert.equal(gratitude.kind, 'warmShock');
  assert.match(gratitude.headline, /gratitude|amazement/i);
  assert.match(gratitude.contradiction, /gratitude/i);

  const gratDraft = messageDraft('Gratitude for travelling to my graduation', (s) => s, 'I can’t believe you did that.');
  assert.equal(gratDraft.kind, 'draft');
  assert.match(gratDraft.line, /best way.*thank you.*travelling to my graduation/i);
});

test('Aquarius sarcasm + $85 groceries debt drafts a repair owning the joke and asking directly', () => {
  setLang('en');
  const said = 'must be nice to have concert money lol';
  const meant = 'My sister owes me $85 and I need it for groceries.';
  const interp = interpretMessage(said, meant, 10);
  assert.equal(interp.kind, 'sarcasm');
  assert.match(interp.contradiction, /practical need/i);

  const draft = messageDraft(meant, (s) => s, said);
  assert.equal(draft.kind, 'draft');
  assert.match(draft.line, /sharper than I meant.*\$85.*groceries/i);
  assert.doesNotMatch(draft.line, /\bmy sister\b|\bshe\b/i);
});

test('Capricorn cool boundary reveals unspoken affection and signGuidedDraft actively improves the reply', async () => {
  setLang('en');
  const { signGuidedDraft } = await server.ssrLoadModule('/journal/interpret.ts');
  const said = 'You can head home after dinner. I like sleeping alone on Sundays.';
  const meant = 'I want emotional closeness with him while keeping my independence to sleep alone on Sundays.';
  const interp = interpretMessage(said, meant, 9);
  assert.equal(interp.kind, 'coolBoundary');
  assert.match(interp.contradiction, /closeness.*exit time/i);

  const draft = messageDraft(meant, (s) => s, said);
  assert.equal(draft.kind, 'draft');
  assert.match(draft.line, /stay close.*sleep alone on Sundays.*after dinner/i);

  // Even when a user writes a raw cool boundary draft, Capricorn's signGuidedDraft actively adds their stated closeness!
  const upgraded = signGuidedDraft(9, said, meant, 'You can head home after dinner. I like sleeping alone on Sundays.');
  assert.ok(upgraded);
  assert.equal(upgraded.signName, 'Capricorn');
  assert.match(upgraded.why, /Capricorn lens.*affection/i);
  assert.match(upgraded.line, /love spending time together.*stay close.*sleeping alone on Sundays/i);
});

test('Portuguese internship ownership drafts professional direct speech and never suggests handing off work', async () => {
  setLang('pt-PT');
  const { observe } = await server.ssrLoadModule('/journal/context.ts');
  const { pathway } = await server.ssrLoadModule('/journal/pathways.ts');
  const { localText } = await server.ssrLoadModule('/journal/intent.ts');
  const ptNote = 'O meu orientador disse que ia apresentar o meu projecto de estágio na sexta, mas fui eu que o desenvolvi e quero ser eu a apresentá-lo.';
  const ptDraft = messageDraft(ptNote, (s) => s);
  assert.equal(ptDraft.kind, 'draft');
  assert.match(ptDraft.line, /projecto de estágio.*sexta/i);
  assert.doesNotMatch(ptDraft.line, /\borientador\b|\bele\b/i);

  const scene = observe(ptNote, '');
  assert.equal(scene.situation, 'ownership');
  const leoPath = pathway(ptNote, 4, localText);
  assert.doesNotMatch(leoPath, /etapa seguinte|outra pessoa/i);
  assert.match(leoPath, /apresentar/i);

  // Also test PT-BR supervisor variant and verify bare third-person supervisor background never passes as clear!
  setLang('pt-BR');
  const brNote = 'Quero falar com meu supervisor que gostaria de apresentar meu projeto de estágio porque eu desenvolvi o projeto.';
  const brDraft = messageDraft(brNote, (s) => s);
  assert.equal(brDraft.kind, 'draft');
  assert.match(brDraft.line, /projeto de estágio/i);
  assert.doesNotMatch(brDraft.line, /\bsupervisor\b|\bele\b/i);

  const rawSup = messageDraft('O meu orientador decidiu mudar tudo.', (s) => s);
  assert.notEqual(rawSup.kind, 'clear');
});

test('P0 dating regression: blocks third-person notes, mixed pronouns, and private fears from recipient-facing drafts', async () => {
  setLang('en');
  const { unsafeRecipientDraft } = await server.ssrLoadModule('/journal/message-roles.ts');

  // 1. Exact dating scenario: private fears + third-person + mixed pronouns must all be blocked
  const datingPrivateFear = "He hasn't texted since Saturday and I'm scared he's losing interest. I want to ask if we're still on for Thursday without sounding clingy.";
  const datingMixedPronouns = "You haven't texted since Saturday and I want to ask him if we're still on for Thursday.";
  const datingThirdPerson = "He cancelled twice this week and I don't know if he actually wants to see me. Tell him I'm free Friday if he still wants to meet.";
  const datingDirectWithFear = "Are we still on for Thursday? I'm scared you're losing interest and I don't want to sound clingy.";
  const rawSisterNotes = "I owe my sister an apology for snapping at her. I still need her to check with me before she lends my stuff to anyone.";

  assert.equal(unsafeRecipientDraft(datingPrivateFear), 'private-fear');
  assert.equal(unsafeRecipientDraft(datingMixedPronouns), 'mixed-pronouns');
  assert.equal(unsafeRecipientDraft(datingThirdPerson), 'third-person');
  assert.equal(unsafeRecipientDraft(datingDirectWithFear), 'private-fear');
  assert.equal(unsafeRecipientDraft(rawSisterNotes), 'third-person');

  // 2. messageDraft never passes raw dating notes as 'clear' and never leaks unsafe text into .line
  for (const raw of [datingPrivateFear, datingMixedPronouns, datingThirdPerson, datingDirectWithFear]) {
    const res = messageDraft(raw, (s) => s);
    assert.notEqual(res.kind, 'clear', `Dating note must never be declared clear: ${raw}`);
    if (res.line) {
      assert.equal(unsafeRecipientDraft(res.line), '', `Draft line leaked unsafe text: ${res.line}`);
    } else {
      assert.equal(res.kind, 'question');
      assert.ok(res.hint && res.hint.length > 20);
    }
  }

  // 3. Legitimate first-person texts and legitimate named third parties stay allowed
  const safeTexts = [
    'Hey—are we still on for Thursday?',
    'I’m happy you’re moving in with him, and I’m sad about losing our Sunday breakfasts.',
    'I can host your parents on Saturday, but I need them to leave by 8.',
    'I do want to submit our short film. When I said that, I was thinking about Mum’s voicemail. I’m not ready for strangers to hear her voice.',
    'I’m sorry for snapping at you. I still need you to check with me before you lend my stuff to anyone.',
  ];
  for (const ok of safeTexts) {
    assert.equal(unsafeRecipientDraft(ok), '', `Legitimate reply falsely flagged: ${ok}`);
  }

  // 4. Reviewer exact messy dating note: wanting to see someone again, Thursday after 6 for an hour, worrying about sounding desperate
  const { addressRecipient } = await server.ssrLoadModule('/journal/reply.ts');
  const messyThirdPersonCases = [
    'She wants to see him again, is available Thursday after 6 for an hour, and is worrying about sounding desperate.',
    'I want to see him again. I’m available Thursday after 6 for an hour, and I’m worried about sounding desperate.',
    'She is available Thursday after 6 for an hour and wants to see him again.',
    'I want to see him again and I’m available Thursday after 6 for an hour.',
  ];
  for (const messy of messyThirdPersonCases) {
    assert.notEqual(unsafeRecipientDraft(messy), '', `Messy dating note must be flagged unsafe: ${messy}`);
    const draft = messageDraft(messy, (s) => s);
    assert.notEqual(draft.kind, 'clear', `Messy dating note must NEVER be labelled clear: ${messy}`);
    if (draft.line) {
      assert.equal(unsafeRecipientDraft(draft.line), '', `Draft leaked unsafe text: ${draft.line}`);
    }
    const addr = addressRecipient(messy, 'en');
    if (addr) {
      assert.notEqual(unsafeRecipientDraft(addr), 'mixed-pronouns', `addressRecipient produced mixed pronouns: ${addr}`);
    }
  }
  // Explicitly verify addressRecipient never produces a mixed she/him/you hybrid
  assert.equal(
    addressRecipient('She wants to see him again and she is available Thursday after 6 for an hour.', 'en'),
    '',
  );
});

test('Mixed joy + friendship hurt (Instagram engagement), early Libra question, single clarifier, and FR prior commitment', async () => {
  const { buildSignBridge, missingDetailPrompt } = await server.ssrLoadModule('/journal/interpret.ts');
  const { toneOptions } = await server.ssrLoadModule('/journal/reply.ts');
  const { gaps, frame } = await server.ssrLoadModule('/journal/meaning-check.js');

  // 1. EN Instagram engagement: works even BEFORE sending (said === ''), offers 2 tracks + 2 draft starters, never fails gaps('instagram')
  setLang('en');
  const igMeant = 'I just found out my close friend got engaged on Instagram. I am genuinely happy for her, but I also feel hurt about our changing friendship.';
  const igReading = interpretMessage('', igMeant, 6);
  assert.ok(igReading);
  assert.equal(igReading.kind, 'mixedJoyHurt');
  assert.equal(igReading.angles.length, 2);
  assert.match(igReading.angles[0].title, /today’s congratulations/i);
  assert.match(igReading.angles[1].title, /separate conversation/i);
  assert.equal(igReading.draftStarters?.length, 2);
  assert.match(igReading.draftStarters[0].line, /Congratulations on your engagement/i);
  assert.deepEqual(gaps(igMeant, igReading.draftStarters[0].line), []);

  const igDraft = messageDraft(igMeant, (s) => s, '');
  assert.equal(igDraft.kind, 'draft');
  assert.match(igDraft.line, /Congratulations on your engagement.*catch up/i);

  // 2. Early astrology question: Libra immediately exposes "If it felt fair to you too, what would you ask for?"
  const libraEarly = buildSignBridge(6, '', '');
  assert.ok(libraEarly);
  assert.equal(libraEarly.signName, 'Libra');
  assert.match(libraEarly.coreQuestion, /If it felt fair to you too, what would you ask for\?/i);

  // 3. Proactive single clarifying prompt selects the ONE right missing detail
  assert.equal(missingDetailPrompt('', 'I am worried about sounding needy if I text.', '', 'private-fear').key, 'private');
  assert.equal(missingDetailPrompt('', 'She forgot to call me back and I want her to know.', '', 'third-person').key, 'addressee');
  assert.equal(missingDetailPrompt('', 'I changed my mind and need to reschedule.', '', '').key, 'promise');
  assert.equal(missingDetailPrompt('', 'Everything feels tense lately.', '', '').key, 'want');

  // 4. FR prior commitment is bridged locally and flagged as shift === 'commitment'
  setLang('fr');
  const frPrior = 'Oui bien sûr, je peux t’aider samedi.';
  const frNow = 'Finalement je ne peux pas rester tout l’après-midi, je peux seulement venir le matin.';
  assert.equal(frame(frNow, frPrior).shift, 'commitment');
  const frDraft = messageDraft(frNow, (s) => s, frPrior);
  assert.equal(frDraft.kind, 'draft');
  assert.match(frDraft.line, /j’avais dit oui.*ne peux pas/i);

  // 5. PT-PT deterministic tone alternatives avoid repeating original wording verbatim
  setLang('pt-PT');
  const ptTones = toneOptions('', 'Não consigo ir amanhã.', (s) => s, false);
  assert.ok(ptTones.length >= 1);
  assert.notEqual(ptTones[0][1], 'Não consigo ir amanhã.');
});

