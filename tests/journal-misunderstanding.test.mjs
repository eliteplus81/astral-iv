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
