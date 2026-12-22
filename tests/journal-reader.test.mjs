import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { journalTranslations } from '../journal/everyday.mjs';
import { readerEdition, editPair, coreFor, writer, items, edits, exteriorKey, intentions, balanceQuestions, reflections, exteriorLandings } from '../journal/reader.mjs';

test('All personal articles have a distinct edit and five complete versions', () => {
  assert.equal(Object.keys(items).length, 25);
  const dictionaries = ['en','pt-PT','pt-BR','fr','es'].map(journalTranslations);
  for (const [key, rows] of Object.entries(items)) {
    const core = coreFor(key);
    const html = writer(core,key,true);
    assert.match(html, /type="checkbox" checked/);
    assert.match(html, /class="copy-line" disabled/);
    assert.ok(editPair(key).includes(edits[key][1][0]));
    const article = readerEdition('<div class="opening"><h1>Example</h1><div class="reading-tools"></div></div><div class="post-body"></div>',key);
    if (key !== 'the-twelve-signs') {
      assert.ok(article.includes(editPair(key)));
      assert.equal(article.split('data-own-first').length,2);
      assert.ok(article.indexOf('data-own-first') < article.indexOf('class="own-reading"'));
    }
    for (const row of [...rows,...edits[key]]) {
      assert.deepEqual(dictionaries.map(dict => dict[row[0]]), row);
    }
  }
  for (let i=0; i<5; i++)
    assert.equal(new Set(Object.values(edits).map(pair => pair[1][i])).size,25);
});

test('Sign prompts match the replay framework and respect the four-place offset', () => {
  const source = readFileSync(new URL('../src/replay.ts', import.meta.url),'utf8');
  for (const [key, rows] of Object.entries({ intentions, balanceQuestions, reflections, exteriorLandings })) {
    const section = source.split('const '+key+' = [')[1].split('];')[0];
    assert.deepEqual(rows, [...section.matchAll(/  '(.+)',/g)].map(m => m[1]));
  }
  for (let i=0;i<12;i++) {
    assert.equal(coreFor(exteriorKey(i)),i);
    const html = writer(i);
    for (const offset of [3,9]) assert.ok(html.includes(balanceQuestions[(i+offset)%12]));
  }
});
