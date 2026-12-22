import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { portraitPages } from '../journal/portraits.mjs';

test('Core portraits use the game geometry and keep the personal reading complete without scripts', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => server.close());
  const zodiac = await server.ssrLoadModule('/src/framework/zodiac.ts');
  const pages = portraitPages(
    zodiac,
    await server.ssrLoadModule('/src/framework/operatingManual.ts'),
    await server.ssrLoadModule('/src/framework/politeAmbiguity.ts'),
  );
  assert.equal(pages.size, 13);
  const openings = new Set();
  const situations = new Set();
  const outcomes = new Set();
  const rhythms = new Set();
  for (const { name, index } of zodiac.ZODIAC_SIGNS) {
    const route = '/signs/' + name.toLowerCase() + '/';
    assert.ok(pages.get('/signs/').includes('href="' + route + '"'));
    const html = pages.get(route);
    const chart = [...html.matchAll(/<strong>([A-Za-z]+)<\/strong>/g)].map((m) => m[1]);
    assert.deepEqual(
      chart,
      [0, 3, 9, 4].map((offset) => zodiac.ZODIAC_SIGNS[(index + offset) % 12].name),
    );
    const responseButtons = [...html.matchAll(/data-response="([^"]+)"/g)];
    assert.equal(new Set(responseButtons.map((m) => m[1])).size, 3);
    assert.ok(html.indexOf('class="portrait-opening"') < html.indexOf('class="scene-choice"'));
    // Readers can finish the portrait before choosing to practise.
    assert.ok(html.indexOf('id="inner"') < html.indexOf('id="deeper"'));
    assert.ok(html.indexOf('id="deeper"') < html.indexOf('class="portrait-opening"'));
    assert.equal(html.match(/class="portrait-situation"/g)?.length, 5);
    assert.doesNotMatch(html, /undefined|\[object Object\]/);
    for (const id of [
      'inner',
      'balance',
      'second-view',
      'outer',
      'text-pattern',
      'quiet',
      'work',
      'close',
      'pressure',
      'deeper',
    ])
      assert.ok(html.includes('id="' + id + '"'));
    assert.ok(html.indexOf('class="portrait-key"') < html.indexOf('class="portrait-orbit"'));
    assert.ok(html.includes('id="contrast"') && html.includes('id="situations"'));
    assert.ok(html.includes('class="copy-portrait-mirror"'));
    assert.ok(html.includes('href="#text-pattern"'));
    const turns = [
      ...html.matchAll(/<details><summary>[^<]+<\/summary><p>([^<]+)<\/p><\/details>/g),
    ];
    assert.equal(turns.length, 2);
    turns.forEach(([, text], side) => {
      assert.ok(text.includes(chart[side + 1]));
      outcomes.add(text);
    });
    const peer = html.match(/class="another-motive".*?href="([^"]+)#inner"/)[1];
    assert.ok(pages.has(peer) && peer !== route);
    for (const [, example] of html.matchAll(/class="portrait-situation">.*?<p>([^<]+)<\/p>/g))
      situations.add(example);
    rhythms.add(html.match(/inside, [a-z]+ outside<\/h3><p>([^<]+)/)[1]);
    openings.add(html.match(/class="portrait-opening">([^<]+)/)[1]);
    assert.ok(
      html
        .replace(/<[^>]+>/g, ' ')
        .trim()
        .split(/\s+/).length > 1000,
    );
  }
  assert.equal(openings.size, 12);
  assert.equal(outcomes.size, 24);
  assert.equal(rhythms.size, 12);
  assert.equal(situations.size, 60);
});
