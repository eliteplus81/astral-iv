import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

test('Customizable circular avatar agent covers personas, SVG portraits, onboarding, exercises, and inline drafting', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => server.close());

  const {
    DEFAULT_CONFIG,
    SKIN_PALETTES,
    HAIR_STYLES,
    HAIR_COLORS,
    AURA_PALETTES,
    renderAvatarSvg,
    getOnboardingSteps,
    getContextBrief,
    answerAvatarQuery,
  } = await server.ssrLoadModule('/journal/avatar.ts');

  // 1. Visual diversity & customizable circular portrait SVG with animated mouth
  assert.equal(Object.keys(SKIN_PALETTES).length, 6);
  assert.equal(Object.keys(HAIR_STYLES).length, 5);
  assert.equal(Object.keys(HAIR_COLORS).length, 4);
  assert.equal(Object.keys(AURA_PALETTES).length, 4);

  for (const skin of Object.keys(SKIN_PALETTES)) {
    for (const hair of Object.keys(HAIR_STYLES)) {
      const svg = renderAvatarSvg({ ...DEFAULT_CONFIG, skin, hair }, `${skin}-${hair}`);
      assert.match(svg, /<svg[^>]+class="va-face-svg"/);
      assert.match(svg, /class="va-mouth-rest"/);
      assert.match(svg, /class="va-mouth-talk"/);
      assert.match(svg, /class="va-eyes"/);
    }
  }

  // 2. Onboarding tour uses custom avatar name and has 4 guided steps
  const customCfg = { ...DEFAULT_CONFIG, name: 'Nadia', style: 'coach' };
  const steps = getOnboardingSteps(customCfg);
  assert.equal(steps.length, 4);
  assert.ok(steps[0].text.includes('Nadia'));
  assert.equal(steps[0].tourStep, 1);
  assert.equal(steps[3].tourStep, 4);

  // 3. Context-aware coaching across core pages & exercises
  const lockerChoose = getContextBrief({ kind: 'casebook-locker', lockerStage: 'choose' }, customCfg);
  assert.match(lockerChoose.text, /Last Locker/i);

  const lockerReview = getContextBrief({ kind: 'casebook-locker', lockerStage: 'review' }, customCfg);
  assert.match(lockerReview.text, /space to time/i);

  const mapBrief = getContextBrief({ kind: 'map', sign: 'Libra' }, customCfg);
  assert.match(mapBrief.text, /Libra/);

  const choresBrief = getContextBrief({ kind: 'plan-chores' }, customCfg);
  assert.match(choresBrief.text, /control yourself/i);

  // 4. Inline messy third-person note drafting right inside the speech bubble
  const inline = answerAvatarQuery(
    "Need to tell Sarah I can't make dinner Saturday, budget is tight, still want to catch up next week",
    { kind: 'home' },
    customCfg,
  );
  assert.equal(inline.draft, 'I can’t make dinner Saturday. Budget is tight. I still want to catch up next week.');
  assert.ok(inline.actions?.some((a) => a.run === 'act:copy-inline-draft'));

  // Raw note with no constraints never produces a bogus draft
  const rawOnly = answerAvatarQuery('Tell my boss about the launch', { kind: 'home' }, customCfg);
  assert.equal(rawOnly.draft, undefined);
  assert.match(rawOnly.text, /background notes/i);

  // 5. Knowledge routing: 4-sign model, privacy, refusal, customization, dark mode
  assert.match(answerAvatarQuery('how does the 4-sign model work?', { kind: 'home' }, customCfg).text, /Core.*Balance.*Exterior/i);
  assert.match(answerAvatarQuery('is my text private?', { kind: 'home' }, customCfg).text, /device|browser/i);
  assert.match(answerAvatarQuery('how do I say no if they push back?', { kind: 'home' }, customCfg).text, /control yourself/i);
  assert.ok(answerAvatarQuery('change your voice and hair', { kind: 'home' }, customCfg).actions?.some((a) => a.run === 'open:customize'));
  assert.ok(answerAvatarQuery('switch dark mode', { kind: 'home' }, customCfg).actions?.some((a) => a.run === 'act:toggle-theme'));
});
