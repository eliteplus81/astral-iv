import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

const storage = new Map();
const server = await createServer({
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
});

await test('Astral IV reading regression checks', async (suite) => {
  suite.after(() => server.close());
  globalThis.localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  };
  suite.after(() => { delete globalThis.localStorage; });

  const { validateBirthDate } = await server.ssrLoadModule('/src/framework/birthDate.ts');
  const { getArchetypeByCore, resolveBirthDateToCore } = await server.ssrLoadModule('/src/framework/zodiac.ts');
  const { decodeSavedProfile } = await server.ssrLoadModule('/src/store/readingProfile.ts');
  const { useUniverseStore } = await server.ssrLoadModule('/src/store/useUniverseStore.ts');
  const { analyzeDualConstellation } = await server.ssrLoadModule('/src/circle/circleEngine.ts');
  const current = useUniverseStore.getState;

  await suite.test('calendar boundaries, leap day, and all four-sign rotations', () => {
    const starts = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22];
    for (const [index, start] of starts.entries()) {
      const month = index + 1;
      const next = (month + 9) % 12;
      const previous = (next + 11) % 12;
      const days = new Date(Date.UTC(2024, month, 0)).getUTCDate();
      for (let day = 1; day <= days; day += 1) {
        const result = resolveBirthDateToCore(month, day);
        assert.equal(result.coreIndex, day >= start ? next : previous);
        assert.equal(result.isCusp, Math.abs(day - start) <= 1);
        assert.deepEqual(validateBirthDate(month, day), { month, day });
      }
      assert.equal(validateBirthDate(month, days + 1), null);
      const archetype = getArchetypeByCore(index);
      assert.equal(archetype.exterior.index, (index + 4) % 12);
      assert.deepEqual(archetype.internals.map((sign) => sign.index), [(index + 3) % 12, (index + 9) % 12]);
    }
  });

  await suite.test('legacy profiles survive invalid dates, malformed sign indices are rejected', () => {
    assert.equal(decodeSavedProfile('{'), null);
    assert.equal(decodeSavedProfile('{"coreIndex":2.5,"month":6,"day":10}'), null);
    assert.equal(decodeSavedProfile('{"coreIndex":12}'), null);
    assert.deepEqual(decodeSavedProfile('{"coreIndex":2,"month":13,"day":47}'), {
      coreIndex: 2, month: null, day: null,
    });
    assert.deepEqual(decodeSavedProfile('{"coreIndex":10,"month":2,"day":19}'), {
      coreIndex: 10, month: 2, day: 19,
    });
  });

  await suite.test('sample, saved cusp choice, and return from birthday editing', () => {
    current().previewSampleStory();
    assert.equal(storage.size, 0);
    current().beginStory(10, 2, 19);
    assert.equal(current().userCoreIndex, 10);
    assert.equal(current().activeExteriorIndex, 2);
    const saved = storage.get('astral_iv_profile_v1');
    current().openArrival();
    current().closeArrival();
    assert.equal(current().userCoreIndex, 10);
    assert.equal(current().activeExteriorIndex, 2);
    assert.equal(storage.get('astral_iv_profile_v1'), saved);
    current().beginStory(2, 2, 30);
    assert.equal(storage.get('astral_iv_profile_v1'), saved);
  });

  await suite.test('comparison restores the current chapter and keeps names within display bounds', () => {
    current().setStoryStep(2);
    current().openCompare();
    current().setComparePerson('Å'.repeat(160), 2, 29);
    assert.equal(current().comparePerson.name.length, 48);
    current().setComparePerson('invalid date', 2, 30);
    assert.equal(current().comparePerson.day, 29);
    current().closeCompare();
    assert.equal(current().compareOpen, false);
    assert.equal(current().storyStep, 2);
    assert.deepEqual(current().autopilotDestination, { kind: 'planet', index: 2 });
    for (let self = 0; self < 12; self += 1) {
      for (let other = 0; other < 12; other += 1) {
        const result = analyzeDualConstellation(self, other, 'Taylor');
        assert.equal(result.self.core.index, self);
        assert.equal(result.other.core.index, other);
        assert.ok(Object.values(result.protocol).every(Boolean));
      }
    }
  });
});
