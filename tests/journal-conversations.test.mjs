import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { journalTranslations, conversations } from '../journal/everyday.mjs';
import { publish } from '../journal/edition.mjs';

const read = name => readFileSync(new URL('../journal/' + name, import.meta.url));
test('Conversations have five editions, portrait links and private endings', () => {
  const { articles } = JSON.parse(read('everyday.json'));
  const languages = ['en', 'pt-PT', 'pt-BR', 'fr', 'es'].map(journalTranslations);
  assert.equal(Object.keys(articles).length, 6);
  for (const [key, { fields, type, core }] of Object.entries(articles)) {
    assert.equal(fields.length, 14);
    for (const row of fields) assert.deepEqual(languages.map(dict => dict[row[0]]), row);
    const page = publish('<main><article class="post"></article></main>', '/' + key + '/', '');
    assert.ok(page.includes(conversations[key][0]));
    assert.ok(page.includes('/signs/' + core.toLowerCase() + '/#text-pattern'));
    const paths = page.split('class="reply-path"');
    assert.equal(paths.length, 4);
    assert.match(paths[3], /copy-line/);
    assert.match(paths[1], /copy-line/);
    if (['repair','voice'].includes(type)) assert.doesNotMatch(paths[2], /copy-line|textarea/);
    else assert.match(paths[2], /copy-line/);
  }
});

test('Journal art has distinct, credited sources and matches the shipped crops', () => {
  const credits = JSON.parse(read('paintings/credits.json'));
  const works = Object.values(credits);
  const photos = works.filter(w=>w.download);
  assert.equal(works.length-photos.length,38);
  assert.equal(photos.length,133);
  assert.equal(new Set(works.map(w=>w.original)).size,works.length);
  assert.equal(new Set(photos.map(w=>w.source)).size,photos.length);
  for(const photo of photos) {
    assert.ok(!photo.date || (Number(photo.date) >= 2010 && Number(photo.date) <= 2026));
    assert.ok(photo.download.startsWith(photo.source+'?'));
    assert.match(photo.record,/^https:\/\/(www\.)?(pexels|unsplash)\.com\/(license|photos\/)/);
  }
  assert.ok(new Set(works.map(w => w.collection)).size >= 4);
  for (const [key, work] of Object.entries(credits)) {
    assert.ok(work.artist && work.title && work.credit && work.source.startsWith('https://'));
    const hash = createHash('sha256').update(read('paintings/' + key + '.webp')).digest('hex');
    assert.equal(hash, work.sha256, key);
  }
});
