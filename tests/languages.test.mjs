import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = async (id) =>
  JSON.parse(
    await readFile(new URL('../src/translations/' + id + '.json', import.meta.url), 'utf8'),
  );
const locales = await Promise.all(['pt-PT', 'pt-BR', 'fr', 'es'].map(read));
test('the four translations cover the same entries and keep the 12 signs distinct', () => {
  const signs =
    'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(
      ' ',
    );
  for (const entries of locales) {
    assert.deepEqual(Object.keys(entries).sort(), Object.keys(locales[0]).sort());
    assert.ok(Object.values(entries).every((s) => typeof s === 'string' && s.trim()));
    assert.equal(new Set(signs.map((key) => entries[key])).size, 12);
    for (const sign of signs) {
      assert.ok(entries['Read ' + sign + ' Core'].includes(entries[sign]));
      assert.ok(entries['Explore ' + sign + ' as an action'].includes(entries[sign]));
    }
  }
});
test('Portuguese editions retain regional vocabulary and orthography in plans', () => {
  const [portugal, brazil] = locales;
  assert.deepEqual([portugal.Gemini, brazil.Gemini], ['Gémeos', 'Gêmeos']);
  assert.deepEqual(
    [portugal['Next action —'], brazil['Next action —']],
    ['Próxima acção —', 'Próxima ação —'],
  );
  assert.deepEqual([portugal['Goal —'], brazil['Goal —']], ['Objectivo —', 'Objetivo —']);
  assert.match(portugal['The Last Locker'], /cacifo/);
  assert.match(brazil['The Last Locker'], /armário/);
  assert.equal(portugal.Libra, 'Balança');
  assert.equal(brazil.Libra, 'Libra');
  assert.equal(portugal.Cancer, 'Caranguejo');
  assert.equal(brazil.Cancer, 'Câncer');
  assert.equal(portugal.Aries, 'Carneiro');
  assert.equal(brazil.Aries, 'Áries');
});

test('all four translations are free of corrupt symbols, MT hallucinations, and regional orthography leaks', () => {
  const names = ['pt-PT', 'pt-BR', 'fr', 'es'];
  const forbidden =
    /[їÌ‡]|==|SHITH|4-PORRA|Nations Unies|boyaux|Caixão|Manteiga|Azeitonas|Loira assombrada|pré-virgem|fósforos|Degresos|Degressos|Conde de |pegada às seis|Atala mundial|Extérieur du bassin|pausez|LLAMADA IRREVER|LICAÇÃO IRREVER|LLAMA IRREVER|Praticizar|déménagement de minuit|Regulamento|Reglamento|partida 8401|teor de matérias|Paleta de cacifos|A bala descreve|Núcleo de bala\b|Aparelhos de aquecimento|Aparelhos de iluminação|MOTAÇÃO INITERAL|MENÇÃO INITERAL|EQUILAMENTO|TROUSSES SUPPRESES|Casque d'eau|Aceite caliente|Ochre, querida|Espiga de seda|Cloche de soie|Ataques de estudio/i;
  const requiredNewKeys = [
    'Three beats for a calm clarification',
    'Use this starter',
    'Example from another conversation',
    'For “Maybe next week?”: separate what you actually want from the polite way you phrased it.',
    'Apply this as {sign} outward style',
    'Your {sign} exercise',
    '{sign} sample exercise',
    'Using sample reading',
    'Use your birthday',
    'Continue in the Astral IV app',
    '◆ Mara · ◎ Idris',
    'Type a sign',
    'One sign and one idea per line',
    'My review',
    'INNER ENGINE · BIRTH',
    'OUTER STYLE · +4 STEPS',
    'INNER BALANCE · ±3',
    'Saturn',
    'Natural Coils',
    'Ribbons',
    'Orbiting moons',
    'Polite ambiguity',
    'Text blind spot',
    'How your texts can be misread',
    'Before you hit send · Tone check',
    'Copy 4-sign takeaway',
    'Copy my 4-sign mirror',
    'Copied 4-sign takeaway — none of your private notes were included.',
    'Slack / After hours',
    'Weekend / Plans',
    'Setting a work or Slack boundary',
    'Where your texts can cross wires',
    'Both your {selfSign} style and {otherName}’s {otherSign} style tend to read brief messages as {read}. Say explicitly when a message is still tentative versus settled.',
    'Your {selfSign} messages often land like {selfRead}, while {otherName}’s {otherSign} replies tend to read like {otherRead}. Name whether you are thinking out loud or locking in a plan.',
  ];
  locales.forEach((entries, idx) => {
    const id = names[idx];
    for (const key of requiredNewKeys) {
      assert.ok(entries[key] && entries[key].trim(), `${id} missing required key: ${key}`);
    }
    for (const [k, v] of Object.entries(entries)) {
      assert.doesNotMatch(v, forbidden, `${id}[${k}] matched forbidden hallucination: ${v}`);
      if (/\|\s*Astral IV Journal$/.test(k)) {
        assert.match(
          v,
          /\|\s*(Diário Astral IV|Astral IV Journal|Journal Astral IV|Diario Astral IV)$/,
          `${id}[${k}] missing Journal title suffix: ${v}`,
        );
      }
      if (/\bchecks?\b/i.test(k) && !/\b(paycheck|paychecks|bank|cheque)\b/i.test(k)) {
        assert.doesNotMatch(v, /\b(cheques?|chèques?)\b/i, `${id}[${k}] used bank cheque: ${v}`);
      }
      if (/\bBalance\b/i.test(k)) {
        assert.doesNotMatch(v, /\b(Solde|Saldo|Balanço)\b/i, `${id}[${k}] used financial balance: ${v}`);
      }
      if (k.includes('120°')) {
        assert.match(v, /120\s*°/, `${id}[${k}] altered 120° angle: ${v}`);
      }
      if (k.includes('90°')) {
        assert.match(v, /90\s*°/, `${id}[${k}] altered 90° angle: ${v}`);
      }
      if (id === 'pt-PT') {
        assert.doesNotMatch(
          v,
          /\b(ação|ações|objetivo|objetivos|projeto|projetos|perspetiva|perspetivas|carona|equipe|equipes|idéia|idéias)\b/i,
          `pt-PT[${k}] leaked non-1945/BR form: ${v}`,
        );
      }
      if (id === 'pt-BR') {
        assert.doesNotMatch(
          v,
          /\b(acção|acções|objectivo|objectivos|projecto|projectos|perspetiva|perspetivas|vêem|idéia|idéias|boleia|cacifo|equipa|equipas)\b/i,
          `pt-BR[${k}] leaked PT-PT/pre-AO form: ${v}`,
        );
      }
    }
  });
});
