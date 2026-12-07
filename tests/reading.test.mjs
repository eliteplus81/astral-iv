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
  const { getArchetypeByCore, getArchetypeByExterior, resolveBirthDateToCore, ZODIAC_SIGNS } = await server.ssrLoadModule('/src/framework/zodiac.ts');
  const { SIGN_EXERCISES } = await server.ssrLoadModule('/src/framework/signExercises.ts');
  const { decodeSavedProfile } = await server.ssrLoadModule('/src/store/readingProfile.ts');
  const { useUniverseStore } = await server.ssrLoadModule('/src/store/useUniverseStore.ts');
  const { loadSavedAvatar } = await server.ssrLoadModule('/src/avatar/avatarConfig.ts');
  const { analyzeDualConstellation } = await server.ssrLoadModule('/src/circle/circleEngine.ts');
  const {
    PLANETARY_REALMS,
    getRouteCenterX,
    isOnFloatingStructure,
    samplePlanetTerrainHeight,
    sampleTerrainBaseHeight,
  } = await server.ssrLoadModule('/src/scene/planetary/planetaryTerrain.ts');
  const current = useUniverseStore.getState;

  await suite.test('each outward sign has a distinct exercise with correctly mapped perspectives', () => {
    assert.deepEqual(SIGN_EXERCISES.map((entry) => entry.sign), ZODIAC_SIGNS.map((sign) => sign.name));
    assert.equal(new Set(SIGN_EXERCISES.map(({ title }) => title)).size, 12);
    assert.equal(new Set(SIGN_EXERCISES.map(({ source }) => source.url)).size, 12);
    for (const [index, entry] of SIGN_EXERCISES.entries()) {
      const { core, internals } = getArchetypeByExterior(index);
      assert(entry.goal.startsWith(core.name));
      assert.equal(entry.checks.length, 2);
      assert.equal(entry.balanceFocus.length, 2);
      for (const [i, sign] of internals.entries()) assert(entry.checks[i].startsWith(sign.name));
      assert.equal(new URL(entry.source.url).protocol, 'https:');
    }
  });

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

  await suite.test('comparison and Studio preserve the active realm and flight view', () => {
    useUniverseStore.setState({ reducedMotion: true });
    current().enterPlanet(9);
    current().setPlanetFlightMode(true);
    current().openCompare();
    current().setComparePerson('Taylor', 2, 29);
    current().closeCompare();
    assert.deepEqual(current().activeRealm, { kind: 'planet', signIndex: 9 });
    assert.equal(current().planetFlightMode, true);
    const view = current().cameraPreset;
    current().openAtelier();
    current().closeAtelier();
    assert.equal(current().cameraMode, 'flight');
    assert.equal(current().cameraPreset, view);
    current().exitPlanetToOrbit();
    assert.deepEqual(current().autopilotDestination, { kind: 'planet', index: 9 });
  });

  await suite.test('new chapter navigation supersedes queued realm entry and exit', (context) => {
    context.mock.timers.enable({ apis: ['setTimeout'] });
    useUniverseStore.setState({ reducedMotion: false });
    current().enterPlanet(9);
    current().setStoryStep(4);
    context.mock.timers.tick(1000);
    assert.deepEqual(current().activeRealm, { kind: 'space' });
    assert.equal(current().cameraMode, 'overview');
    assert.equal(current().realmTransition, null);

    current().enterPlanet(9);
    context.mock.timers.tick(520);
    context.mock.timers.tick(420);
    assert.deepEqual(current().activeRealm, { kind: 'planet', signIndex: 9 });
    current().exitPlanetToOrbit();
    current().setStoryStep(5);
    context.mock.timers.tick(1000);
    assert.equal(current().storyStep, 5);
    assert.equal(current().cameraMode, 'overview');
    assert.equal(current().autopilotDestination, null);
    assert.equal(current().realmTransition, null);
  });

  await suite.test('custom wardrobe colors survive a new birthday and reload', () => {
    assert.equal(loadSavedAvatar(), null);
    current().updateAvatar({ garmentPrimary: '#123456', garmentSecondary: '#654321' });
    current().beginStory(0, 4, 1);
    assert.equal(current().avatar.garmentPrimary, '#123456');
    assert.equal(current().avatar.garmentSecondary, '#654321');
    assert.equal(loadSavedAvatar()?.garmentPrimary, '#123456');
    assert.equal(loadSavedAvatar()?.garmentSecondary, '#654321');
  });

  await suite.test('reading and planet visits use guided travel unless exploration is chosen', () => {
    useUniverseStore.setState({ reducedMotion: true });
    current().setStoryStep(1);
    const station = current().journeyStationIndex;
    assert.equal(current().manualFlight, false);
    assert.deepEqual(current().autopilotDestination, { kind: 'planet', index: station });
    current().setManualFlight(true);
    current().focusNexus();
    assert.equal(current().storyStep, 1);
    assert.equal(current().manualFlight, true);
    assert.equal(current().autopilotDestination, null);
    current().setManualFlight(false);
    assert.deepEqual(current().autopilotDestination, { kind: 'planet', index: station });

    current().setManualFlight(true);
    current().enterPlanet(9);
    current().focusNexus();
    assert.deepEqual(current().activeRealm, { kind: 'planet', signIndex: 9 });
    assert.equal(current().manualFlight, false);
    current().setManualFlight(true);
    current().setPlanetFlightMode(true);
    current().setManualFlight(false);
    assert.equal(current().planetFlightMode, false);
    assert.equal(current().autopilotDestination, null);
    current().setManualFlight(true);
    current().setHudHidden(true);
    current().exitPlanetToOrbit();
    assert.equal(current().manualFlight, false);
    assert.equal(current().hudHidden, false);
    assert.deepEqual(current().autopilotDestination, { kind: 'planet', index: 9 });
    current().setManualFlight(true);
    current().setStoryStep(2);
    assert.equal(current().manualFlight, false);
  });

  await suite.test('saved progress survives sample play and birthday edits preserve the current landing', () => {
    current().beginStory(2, 6, 10);
    current().setStoryStep(3);
    const key = 'astral_iv_profile_v1';
    const saved = storage.get(key);
    assert.equal(decodeSavedProfile(saved).chapter, 3);
    assert.equal(decodeSavedProfile('{"coreIndex":2,"chapter":6}').chapter, undefined);

    current().enterPlanet(0);
    current().setManualFlight(true);
    current().setPlanetFlightMode(true);
    current().openArrival();
    current().closeArrival();
    assert.deepEqual(current().activeRealm, { kind: 'planet', signIndex: 0 });
    assert.equal(current().manualFlight, true);
    assert.equal(current().planetFlightMode, true);
    assert.equal(current().storyStep, 3);

    current().previewSampleStory();
    current().setStoryStep(5);
    assert.equal(storage.get(key), saved);
    current().beginStory(2, 6, 10);
    assert.equal(decodeSavedProfile(storage.get(key)).chapter, 1);
  });

  await suite.test('all 12 planetary realms provide continuous spawn routes, bridges, and drop-off collision', () => {
    assert.equal(PLANETARY_REALMS.length, 12);
    for (const realm of PLANETARY_REALMS) {
      let prevY = samplePlanetTerrainHeight(realm.signIndex, 0, 12);
      assert(Number.isFinite(prevY) && prevY >= -0.5 && prevY <= 1.5, `spawn height invalid on realm ${realm.signIndex}`);
      for (let z = 11.5; z >= 4.0; z -= 0.5) {
        const y = samplePlanetTerrainHeight(realm.signIndex, 0, z);
        assert(Number.isFinite(y) && y >= -0.5, `guided walk dropped on realm ${realm.signIndex} at z=${z}`);
        assert(Math.abs(y - prevY) < 0.85, `steep cliff during guided walk on realm ${realm.signIndex} at z=${z}`);
        prevY = y;
      }

      if (realm.isFloatingDeck) {
        // Every floating world must have a continuous walkable bridge/walkway out to z=-20 along its centerline
        for (let z = 12; z >= -20; z -= 1) {
          const cx = getRouteCenterX(realm.signIndex, z);
          assert.equal(
            isOnFloatingStructure(realm.signIndex, cx, z),
            true,
            `floating walkway gap on realm ${realm.signIndex} at (${cx}, ${z})`,
          );
        }
        // Stepping far off the edge must drop below -5 to trigger seamless takeoff into flight
        assert(samplePlanetTerrainHeight(realm.signIndex, 32, 0) < -5);
      }
    }

    // Aries · Mars cantilevered bridge sits over a true deep Valles Marineris chasm and allows flying underneath
    assert.equal(samplePlanetTerrainHeight(0, 0, -16, 0.2), 0.22);
    assert(sampleTerrainBaseHeight(0, 0, -28) < -8);
    assert(samplePlanetTerrainHeight(0, 0, -20, -6) < -4);

    // Libra · Venus features twin balanced cantilevered scale wings reaching (±16, -6)
    assert.equal(isOnFloatingStructure(6, -16, -6), true);
    assert.equal(isOnFloatingStructure(6, 16, -6), true);

    // Sagittarius · Jupiter sky bridge rises smoothly at mid-span and Capricorn · Saturn ramp ascends to +2.8
    assert(samplePlanetTerrainHeight(8, 0, -7.5) > 2.2);
    assert(samplePlanetTerrainHeight(9, 0, -20.5) > 2.7);
  });
});
