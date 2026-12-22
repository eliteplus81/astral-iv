import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

await test('Journal sign practice', async (suite) => {
  const server = await createServer({
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null, ws: false },
  });
  suite.after(() => server.close());
  const { meanings, outdoorCinema, reviewOrder, alignRecall, applicationScenes, closeCalls } =
    await server.ssrLoadModule('/journal/meaning.ts');
  const { ZODIAC_SIGNS } = await server.ssrLoadModule('/src/framework/zodiac.ts');

  await suite.test('each sign has three unique prompts with a named comparison', () => {
    const prompts = new Set();
    assert.equal(meanings.length, 12);
    for (const [i, [theme, ...scenes]] of meanings.entries()) {
      assert.ok(theme);
      assert.equal(scenes.length, 3);
      for (const [line, other, reason] of scenes) {
        assert.notEqual(i, other);
        assert.ok(reason.includes(ZODIAC_SIGNS[other].name), line);
        prompts.add(line);
      }
    }
    assert.equal(prompts.size, 36);
  });

  await suite.test('the film exercise always offers three different actions', () => {
    assert.equal(new Set(outdoorCinema).size, 12);
    meanings.forEach((row, i) => {
      assert.equal(new Set([i, row[1][1], row[2][1]]).size, 3);
    });
  });

  await suite.test('missed signs precede due signs, unseen signs and early repeats', () => {
    const ids = [0, 1, 2, 3, 4];
    const records = {
      0: { outcome: 'recalled', due: 200 },
      2: { outcome: 'assisted', due: 100 },
      3: { outcome: 'review', due: 0 },
    };
    assert.deepEqual(reviewOrder(ids, records, 99), [3, 1, 4, 2, 0]);
    assert.deepEqual(reviewOrder(ids, records, 100), [3, 2, 1, 4, 0]);
    assert.deepEqual(reviewOrder(ids, records, 200), [3, 2, 0, 1, 4]);
  });

  await suite.test('pairs names only once and keeps uncertain lines available for readers', () => {
    const { rows, unmatched } = alignRecall(
      '1. GEMINI — compare\r\n• Gemini: connect\nUnknown\nLeo\n- Cancer care',
      ZODIAC_SIGNS.map((s) => s.name),
    );
    assert.deepEqual(rows[2], ['compare', 'connect']);
    assert.deepEqual(rows[3], ['care']);
    assert.deepEqual(unmatched, ['Unknown', 'Leo']);
    assert.equal(rows.filter((r) => r.length).length, 2);
  });

  await suite.test(
    'each application case has twelve distinct actions and a valid four-role example',
    () => {
      for (const item of applicationScenes) {
        assert.equal(new Set(item.moves).size, 12);
        const ids = Array.from(item.reading.matchAll(/<b>(\w+)<\/b>/g), (m) =>
          ZODIAC_SIGNS.findIndex((s) => s.name === m[1]),
        );
        const [i] = ids;
        assert.ok(i >= 0);
        assert.deepEqual(ids, [i, (i + 3) % 12, (i + 9) % 12, (i + 4) % 12]);
      }
    },
  );

  await suite.test('aim comparisons cover each sign once with distinct advice', () => {
    assert.deepEqual(
      closeCalls.flatMap(([, a, b]) => [a[0], b[0]]).sort((a, b) => a - b),
      Array.from({ length: 12 }, (_, i) => i),
    );
    for (const [, a, b] of closeCalls) {
      assert.notEqual(a[1], b[1]);
      assert.notEqual(a[2], b[2]);
    }
  });
});
