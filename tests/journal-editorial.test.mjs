import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { journalTranslations } from '../journal/everyday.mjs';
import { takeaway, practiceDrafts } from '../journal/practice.mjs';
import { items, moments, situations } from '../journal/reader.mjs';

const load = file => JSON.parse(readFileSync(new URL('../journal/' + file, import.meta.url), 'utf8'));
const placeholders = s => (s.match(/\{\w+\}/g) || []).sort();

test('Every article and portrait has complete editorial text in the five journal editions', () => {
  const phrases = load('exercise-phrases.json');
  const leads = [
    ...Object.values(items).map(rows => rows[1]),
    ...Object.values(load('everyday.json').articles).map(article => article.fields[1]),
  ];
  assert.equal(leads.length, 31);
  const groups = Object.values(situations);
  assert.equal(groups.length, 12);
  for (const group of groups) assert.equal(Object.keys(group).length, 5);
  for (const section of [moments.work, moments.openings, moments.outward]) assert.equal(section.length, 12);
  assert.deepEqual(Object.keys(practiceDrafts).sort(), Object.keys(items).sort());
  for (const [key, draft] of Object.entries(practiceDrafts)) {
    assert.ok(takeaway(key).includes('<template>' + draft[0] + '</template>'), key);
  }
  const rows = [...leads, ...groups.flatMap(Object.values), ...moments.openings, ...moments.work,
    ...moments.outward, ...Object.values(practiceDrafts), ...phrases];
  for (const [i, locale] of ['en','pt-PT','pt-BR','fr','es'].entries()) {
    const dictionary = journalTranslations(locale);
    for (const row of rows) {
      assert.equal(row.length, 5);
      assert.ok(row[i].trim());
      assert.equal(dictionary[row[0]], row[i], locale + ' / ' + row[0]);
      assert.deepEqual(placeholders(row[i]), placeholders(row[0]), locale + ' / ' + row[0]);
    }
  }
});

test('Long reads cover every Core, its two Balance signs and its Exterior', () => {
  const { essays, contrast } = load('essays.json');
  const names = load('../src/framework/signExercises.json').map(s => s.sign);
  const sections = Object.values(essays).flatMap(e => e.sections);
  assert.deepEqual(sections.map(s=>s.core).sort((a,b)=>a-b), names.map((_,i)=>i));
  const rows = [...contrast,...load('exterior-life.json'),...Object.values(load('transitions.json')).flat()];
  for (const {core,lines} of sections) {
    const text = lines.map(r=>r[0]).join(' ');
    for (const offset of [0,3,9,4]) assert.ok(text.includes(names[(core+offset)%12]), names[core]);
    rows.push(...lines);
  }
  for (const e of Object.values(essays)) rows.push(e.title,e.intro,...e.opening,...e.ending);
  for (const [i,locale] of ['en','pt-PT','pt-BR','fr','es'].entries()) {
    const dictionary = journalTranslations(locale);
    for (const row of rows) assert.equal(dictionary[row[0]],row[i],locale+' / '+row[0]);
  }
});

test('Portraits and Exterior pages tell different stories and link to each original essay once', async () => {
  const { dualReading, essays, essayBody, contrast } = await import('../journal/essays.mjs');
  const { scenes, heard, notes, rewrite, nearby } = load('reading-scenes.json');
  assert.equal(scenes.length,12);
  assert.equal(heard.length,12);
  for (const [i,locale] of ['en','pt-PT','pt-BR','fr','es'].entries()) {
    const dictionary = journalTranslations(locale);
    for (const row of [...scenes,...heard,...notes,...Object.values(rewrite),...Object.values(nearby)])
      assert.equal(dictionary[row[0]],row[i]);
  }
  for (const [slug,essay] of Object.entries(essays)) {
    const body = essayBody(slug,()=> '');
    for (const {core,lines} of essay.sections) {
      const portrait = dualReading(core);
      const exterior = dualReading(core,true);
      assert.ok(portrait.includes(contrast[core][0]));
      assert.ok(exterior.includes(scenes[core][0]));
      assert.ok(body.includes(lines[1][0]));
      for (const html of [portrait,exterior]) {
        assert.ok(!html.includes(lines[1][0]));
        const links = Array.from(html.matchAll(/href="\/([^/]+)\/#(path-[a-z]+)"/g));
        assert.equal(links.length,2);
        for (const [,path,anchor] of links) assert.ok(essayBody(path,()=> '').includes('id="'+anchor+'"'));
      }
    }
  }
});

test('Reading sections and dynamic sign links are available in all five editions', () => {
  const sections = load('photo-context.json');
  assert.equal(Object.keys(sections).length,23);
  const sources = load('evidence.json').briefs;
  for (const [i,lang] of ['en','pt-PT','pt-BR','fr','es'].entries()){
    const dict=journalTranslations(lang);
    for (const [slug,rows] of Object.entries(sections)){
      assert.ok(sources[slug],slug);
      for(const row of rows) assert.equal(dict[row[0]],row[i]);
    }
    for(const {name} of load('portraits.json')){
      const key = 'Why these four signs? See the '+name+' map →';
      assert.ok(dict[key] && !dict[key].includes('{sign}'));
      if(i)assert.notEqual(dict[key],key);
    }
    assert.ok(dict['{n} min read'].includes('{n}'));
    for(let k=0;k<=8;k++)assert.ok(dict[k+' km · Flat $6 · Meter $'+(k+2)]);
  }
});
