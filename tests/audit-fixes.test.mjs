import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createServer } from 'vite';

const read = (rel) => readFile(new URL('../' + rel, import.meta.url), 'utf8');

test('Replay a text exposes 12 sign balance questions, exterior landings, 7 scenario bridges, tone check, and labeled fields', async () => {
  const src = await read('src/replay.ts');
  const extractArrayCount = (name) => {
    const m = src.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\];`));
    assert.ok(m, `Missing array ${name}`);
    return [...m[1].matchAll(/^\s*'[^']+',$/gm)].length;
  };
  assert.equal(extractArrayCount('intentions'), 12);
  assert.equal(extractArrayCount('balanceQuestions'), 12);
  assert.equal(extractArrayCount('exteriorLandings'), 12);
  assert.equal(extractArrayCount('examples'), 12);
  assert.equal(extractArrayCount('reflections'), 12);
  assert.equal(extractArrayCount('sceneBridges'), 7);
  assert.match(src, /'Slack \/ After hours'/);
  assert.match(src, /'Weekend \/ Plans'/);
  assert.match(src, /Before you hit send · Tone check/);
  assert.match(src, /Copy 4-sign takeaway/);
  assert.match(src, /<label for="\$\{uid\}-said">What did you say\?<\/label>/);
  assert.match(src, /<label for="\$\{uid\}-meant">What did you mean\?<\/label>/);
  assert.match(src, /<label for="\$\{uid\}-other">What else could explain their reaction\?<\/label>/);
  assert.match(src, /<label for="\$\{uid\}-clarify">My clarification<\/label>/);
  assert.match(src, /Three beats for a calm clarification/);
  assert.doesNotMatch(src, /<textarea[^>]+translate="no"/);
});

test('Polite ambiguity module covers all 12 signs, framework-only takeaway, and score-free cross-wires', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => server.close());
  const mod = await server.ssrLoadModule('/src/framework/politeAmbiguity.ts');
  assert.equal(mod.POLITE_AMBIGUITY_MIRRORS.length, 12);
  const lines = new Set();
  for (let i = 0; i < 12; i++) {
    const m = mod.getPoliteAmbiguityMirror(i);
    assert.equal(m.coreIndex, i);
    for (const field of [
      'politeLine',
      'privateMeaning',
      'outsideReading',
      'tooSoft',
      'tooSharp',
      'cleanRewrite',
    ]) {
      assert.ok(typeof m[field] === 'string' && m[field].trim().length > 12, `Mirror ${i}.${field}`);
    }
    lines.add(m.politeLine);
  }
  assert.equal(lines.size, 12);
  const takeaway = mod.formatFourSignTakeaway(4);
  assert.match(takeaway, /Leo → Sagittarius/);
  assert.match(takeaway, /Balance: Scorpio & Taurus/);
  assert.match(takeaway, /Polite text pattern:/);
  const same = mod.describeTextCrossWires(0, 3, 'Maya'); // Leo (Fixed) & Scorpio (Fixed)
  assert.match(same.summary, /Both your Leo style and Maya’s Scorpio style/);
  assert.doesNotMatch(same.summary, /%|\bscore\b|\bcompatible\b/i);
  const diff = mod.describeTextCrossWires(4, 0, 'Sam'); // Sagittarius Exterior (Mutable) & Leo Exterior (Fixed)
  assert.match(diff.summary, /Your Sagittarius messages often land like/);
  assert.match(diff.summary, /Sam’s Leo replies/);
  assert.ok(diff.bridgePrompt.includes('Still thinking out loud'));
});

test('PracticeWorkspace embeds polite-ambiguity mirror and Replay engine without sibling key collisions', async () => {
  const src = await read('src/ui/PracticeWorkspace.tsx');
  assert.match(src, /key=\{`note-\$\{area\.id\}`\}/);
  assert.match(src, /key=\{`perspectives-\$\{area\.id\}`\}/);
  assert.match(src, /target="_blank"\s+rel="noopener noreferrer"/);
  assert.match(src, /className="practice-ambiguity-mirror"/);
  assert.match(src, /data-replay=\{core\.index\}/);
});

test('All 144 comparison pairs localize their guidance and preserve literal names', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => server.close());
  const { analyzeDualConstellation } = await server.ssrLoadModule('/src/circle/circleEngine.ts');
  for (const lang of ['en', 'pt-PT', 'pt-BR', 'fr', 'es']) {
    const dictionary = lang === 'en' ? null : JSON.parse(await read(`src/translations/${lang}.json`));
    const translate = (key) => {
      if (!dictionary) return key;
      assert.ok(Object.hasOwn(dictionary, key), `${lang} missing ${key}`);
      return dictionary[key];
    };
    for (let a = 0; a < 12; a++) {
      for (let b = 0; b < 12; b++) {
        const name = 'Maya $& {first}';
        const result = analyzeDualConstellation(a, b, name, translate);
        assert.ok(result.protocol.leverage.includes(name));
        for (const line of [result.modalityNote, ...result.exactCrossEchoes, ...Object.values(result.protocol)]) {
          assert.doesNotMatch(line.replaceAll(name, ''), /\{\w+\}|undefined|\d+%/);
        }
      }
    }
  }
});

test('StoryHud Compare sheet renders texting cross-wires without compatibility scores', async () => {
  const src = await read('src/ui/StoryHud.tsx');
  assert.match(src, /Where your texts can cross wires/);
  assert.match(src, /dualAnalysis\.textCrossWires\.summary/);
  assert.match(src, /dualAnalysis\.textCrossWires\.bridgePrompt/);
});

test('Offline edition preserves pinch-zoom accessibility, mobile guards, ambiguity mirror, Replay, and cross-wires', async () => {
  const html = await read('standalone/astral_iv_offline.html');
  assert.doesNotMatch(html, /user-scalable=no|maximum-scale=1(\.0)?/i);
  assert.match(html, /window\.AstralLanguages\.t/);
  assert.match(html, /@media \(max-width: 520px\)/);
  assert.match(html, /offline-ambiguity-mirror/);
  assert.match(html, /data-replay="\$\{arch\.core\.index\}"/);
  assert.match(html, /Where your texts can cross wires/);
});

test('Journal shell and planner include aria-current navigation, new-tab app links, and Slack boundary preset', async () => {
  const edition = await read('journal/edition.mjs');
  assert.match(edition, /aria-current="page"/);
  assert.match(edition, /<summary>Continue in the Astral IV app<\/summary>/);
  assert.match(edition, /target="_blank" rel="noopener noreferrer"/);
  const plannerHtml = await read('journal/planner.mjs');
  assert.match(plannerHtml, /value="capacity">Setting a work or Slack boundary<\/option>/);
  assert.match(plannerHtml, /I’m at capacity this week, so I won’t be able to jump in\./);
  const plannerTs = await read('journal/planner.ts');
  assert.match(plannerTs, /capacity:\s*\{/);
  assert.match(plannerTs, /slack\|after hours\|capacity/);
  const browseTs = await read('journal/browse.ts');
  assert.match(browseTs, /Set a work or Slack boundary/);
});

test('Locale sync stamps cross-origin ?lang= links, wires details aria-expanded, and translates cross-wires templates', async () => {
  const src = await read('src/locale.ts');
  assert.match(src, /url\.searchParams\.set\('lang', locale\)/);
  assert.match(src, /function wireDetails/);
  assert.match(src, /Apply this as \{sign\} outward style/);
  assert.match(src, /wiresSameMatch/);
  assert.match(src, /wiresDiffMatch/);
  assert.match(src, /describeTextCrossWires/);
});
