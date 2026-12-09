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
  const { PRACTICE_AREAS, SIGN_LENSES } = await server.ssrLoadModule('/src/framework/practiceAreas.ts');
  const { SITUATIONS } = await server.ssrLoadModule('/src/framework/operatingManual.ts');
  const { decodeSavedProfile } = await server.ssrLoadModule('/src/store/readingProfile.ts');
  const { useUniverseStore } = await server.ssrLoadModule('/src/store/useUniverseStore.ts');
  const {
    DEFAULT_AVATAR,
    MIXAMO_DIVERSE_PRESETS,
    SKIN_PRESETS,
    getAvailableAvatarStyleOptions,
    loadSavedAvatar,
    persistAvatar,
  } = await server.ssrLoadModule('/src/avatar/avatarConfig.ts');
  const { setMixamoRuntimeManifestOverride } = await server.ssrLoadModule('/src/avatar/mixamoManifest.ts');
  const { unpackRuntimeAsset } = await server.ssrLoadModule('/src/avatar/runtimePackCodec.ts');
  const {
    analyzeDualConstellation,
    decodeShareToken,
    encodeShareToken,
  } = await server.ssrLoadModule('/src/circle/circleEngine.ts');
  const { packGlbBufferToApak } = await import('../scripts/mixamoRuntimePlugin.mjs');
  const { default: runtimeWorker } = await import('../cloudflare/runtime-worker.mjs');
  const {
    PLANETARY_REALMS,
    getRouteCenterX,
    isOnFloatingStructure,
    samplePlanetTerrainHeight,
    sampleTerrainBaseHeight,
  } = await server.ssrLoadModule('/src/scene/planetary/planetaryTerrain.ts');
  const current = useUniverseStore.getState;

  await suite.test('practical guides cover the seven uses and keep the twelve sign perspectives available', () => {
    assert.equal(new Set(PRACTICE_AREAS.map(({ id }) => id)).size, 7);
    assert.equal(new Set(PRACTICE_AREAS.map(({ source }) => source.url)).size, 7);
    assert.equal(new Set(PRACTICE_AREAS.flatMap(({ reflection }) => reflection)).size, 14);
    assert.equal(new Set(PRACTICE_AREAS.map(({ worked }) => worked.judgment)).size, 7);
    assert.deepEqual(PRACTICE_AREAS.flatMap(({ protocol }) => protocol ?? []).sort(), SITUATIONS.map(({ id }) => id).sort());
    assert.deepEqual(Object.keys(SIGN_LENSES), ZODIAC_SIGNS.map(({ name }) => name));
    for (const area of PRACTICE_AREAS) {
      assert.equal(area.checks.length, 2);
      assert(area.action && area.review);
      assert(area.reflection.every((prompt) => prompt.trim()));
      assert(Object.values(area.worked).every((step) => step.trim()));
      assert.equal(new URL(area.source.url).protocol, 'https:');
    }
  });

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

  await suite.test('Mixamo-only diverse avatars and compiled runtime packs round-trip cleanly and fall back safely', async () => {
    // 1. All 7 diverse Mixamo heritage presets across both body forms round-trip cleanly via share tokens
    assert(MIXAMO_DIVERSE_PRESETS.length >= 7);
    assert(SKIN_PRESETS.length >= 9);
    for (const preset of MIXAMO_DIVERSE_PRESETS) {
      for (const bodyForm of ['masculine', 'feminine']) {
        const profile = {
          ...DEFAULT_AVATAR,
          avatarStyle: 'mixamo',
          bodyForm,
          heritage: preset.heritage,
          skinTone: preset.skinTone,
          hairColor: preset.hairColor,
          garmentPrimary: preset.garmentPrimary,
          garmentSecondary: preset.garmentSecondary,
          trimFinish: preset.trimFinish,
          eyeTone: preset.eyeTone,
          hairStyle: preset.hairStyle,
        };
        const token = encodeShareToken(3, profile);
        const decoded = decodeShareToken(token);
        assert.ok(decoded, `failed to decode share token for ${preset.heritage}/${bodyForm}`);
        assert.equal(decoded.coreIndex, 3);
        assert.equal(decoded.avatar.avatarStyle, 'mixamo');
        assert.equal(decoded.avatar.bodyForm, bodyForm);
        assert.equal(decoded.avatar.heritage, preset.heritage);
        assert.equal(decoded.avatar.skinTone, preset.skinTone);
        assert.equal(decoded.avatar.hairColor, preset.hairColor);
      }
    }
    // Legacy share tokens referencing realist/anime still decode cleanly without crashing
    for (const legacyStyle of ['realist', 'anime']) {
      const legacyToken = encodeShareToken(3, { ...DEFAULT_AVATAR, avatarStyle: legacyStyle });
      const decoded = decodeShareToken(legacyToken);
      assert.ok(decoded);
      assert.equal(decoded.avatar.avatarStyle, legacyStyle);
    }

    // 2. Compiled AIVP v1 runtime container masks glTF bytes on the wire and verifies integrity on unpack
    const fakeGlb = new Uint8Array(64);
    fakeGlb.set([0x67, 0x6c, 0x54, 0x46, 0x02, 0x00, 0x00, 0x00, 64, 0, 0, 0], 0);
    for (let i = 12; i < fakeGlb.length; i += 1) fakeGlb[i] = (i * 17) & 0xff;
    const keyHex = '0123456789abcdef0123456789abcdef';
    const { packed } = packGlbBufferToApak(fakeGlb, keyHex);
    assert.equal(packed.subarray(0, 4).toString('ascii'), 'AIVP');
    assert.equal(packed.includes(Buffer.from('glTF')), false);

    const packedAb = packed.buffer.slice(packed.byteOffset, packed.byteOffset + packed.byteLength);
    const unpacked = new Uint8Array(await unpackRuntimeAsset(packedAb, keyHex));
    assert.deepEqual(unpacked, fakeGlb);

    // Wrong key or tampered byte must fail cleanly
    await assert.rejects(() => unpackRuntimeAsset(packedAb, 'fedcba9876543210fedcba9876543210'));
    const tampered = new Uint8Array(packed);
    tampered[tampered.length - 1] ^= 0xff;
    await assert.rejects(() => unpackRuntimeAsset(tampered.buffer, keyHex));

    // 3. Mixamo-only style options: exposes only 'mixamo' when runtime packs exist; legacy saved non-Mixamo migrates to 'mixamo'
    persistAvatar({ ...DEFAULT_AVATAR, avatarStyle: 'realist', bodyForm: 'feminine' });
    setMixamoRuntimeManifestOverride({
      available: true,
      m: '/runtime/traveler-m-test.apak',
      f: '/runtime/traveler-f-test.apak',
      key: keyHex,
    });
    assert.equal(loadSavedAvatar()?.avatarStyle, 'mixamo');
    assert.deepEqual(
      getAvailableAvatarStyleOptions().map((o) => o.id),
      ['mixamo'],
    );
    // When runtime packs are absent (e.g., public GitHub CI build), saved mixamo falls back safely without exposing legacy options
    persistAvatar({ ...DEFAULT_AVATAR, avatarStyle: 'mixamo', bodyForm: 'feminine' });
    setMixamoRuntimeManifestOverride({ available: false, m: null, f: null, key: '' });
    assert.equal(loadSavedAvatar()?.avatarStyle, 'realist');
    assert.deepEqual(
      getAvailableAvatarStyleOptions().map((o) => o.id),
      [],
    );
    setMixamoRuntimeManifestOverride(null);

    // 4. Cloudflare edge guard blocks direct downloads & cross-site hotlinks while allowing in-app fetches
    const mockEnv = {
      ASSETS: {
        fetch: async () => new Response(packed, { status: 200 }),
      },
    };
    const directRes = await runtimeWorker.fetch(
      new Request('https://astral-iv.pages.dev/runtime/traveler-m-test.apak'),
      mockEnv,
    );
    assert.equal(directRes.status, 403);

    const navRes = await runtimeWorker.fetch(
      new Request('https://astral-iv.pages.dev/runtime/traveler-m-test.apak', {
        headers: { 'X-Astral-Client': '1', 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Dest': 'document' },
      }),
      mockEnv,
    );
    assert.equal(navRes.status, 403);

    const crossOriginRes = await runtimeWorker.fetch(
      new Request('https://astral-iv.pages.dev/runtime/traveler-m-test.apak', {
        headers: { 'X-Astral-Client': '1', 'Sec-Fetch-Site': 'cross-site' },
      }),
      mockEnv,
    );
    assert.equal(crossOriginRes.status, 403);

    const appRes = await runtimeWorker.fetch(
      new Request('https://astral-iv.pages.dev/runtime/traveler-m-test.apak', {
        headers: {
          'X-Astral-Client': '1',
          'Sec-Fetch-Site': 'same-origin',
          'Sec-Fetch-Mode': 'cors',
          Referer: 'https://astral-iv.pages.dev/',
        },
      }),
      mockEnv,
    );
    assert.equal(appRes.status, 200);
    assert.equal(appRes.headers.get('Content-Type'), 'application/octet-stream');
    assert.equal(appRes.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  });

  await suite.test('planets preserve real astronomical size order, dwarf the avatar, and clear neighbors', async () => {
    const { UNIVERSE_SCALE } = await server.ssrLoadModule('/src/config/app.ts');
    const bySign = Object.fromEntries(ZODIAC_SIGNS.map((s) => [s.name, s]));
    const avatarHeight = 1.75;

    // Every celestial body diameter must be dramatically larger than the 1.75m Traveler
    for (const sign of ZODIAC_SIGNS) {
      assert(
        sign.visual.radius * 2 >= avatarHeight * 40,
        `${sign.name} (${sign.rulingPlanet}) is too small relative to avatar: R=${sign.visual.radius}`,
      );
    }

    // Strict NASA equatorial size order: Pluto < Moon < Mercury < Mars < Venus < Neptune < Uranus < Saturn < Jupiter < Sun
    const ordered = [
      bySign.Scorpio.visual.radius,     // Pluto
      bySign.Cancer.visual.radius,      // Moon
      bySign.Gemini.visual.radius,      // Mercury
      bySign.Aries.visual.radius,       // Mars
      bySign.Taurus.visual.radius,      // Venus
      bySign.Pisces.visual.radius,      // Neptune
      bySign.Aquarius.visual.radius,    // Uranus
      bySign.Capricorn.visual.radius,   // Saturn
      bySign.Sagittarius.visual.radius, // Jupiter
      bySign.Leo.visual.radius,         // Sun (ring station)
      UNIVERSE_SCALE.centralStarRadius, // Central Sun
    ];
    for (let i = 1; i < ordered.length; i += 1) {
      assert(ordered[i] > ordered[i - 1], `Astronomical order broken at step ${i}: ${ordered[i - 1]} -> ${ordered[i]}`);
    }
    assert.equal(bySign.Gemini.visual.radius, bySign.Virgo.visual.radius);
    assert.equal(bySign.Taurus.visual.radius, bySign.Libra.visual.radius);

    // Adjacent stations on the zodiac ring never overlap even at grand (1.18x) planet scale + Cassini rings
    const grand = 1.18;
    for (let i = 0; i < ZODIAC_SIGNS.length; i += 1) {
      const a = ZODIAC_SIGNS[i];
      const b = ZODIAC_SIGNS[(i + 1) % ZODIAC_SIGNS.length];
      const dist = Math.hypot(
        a.position[0] - b.position[0],
        a.position[1] - b.position[1],
        a.position[2] - b.position[2],
      );
      const extA = a.visual.radius * grand * (a.visual.ringStyle === 'saturnCassini' ? 2.38 : a.visual.ringStyle === 'uranusVertical' ? 1.94 : 1.35);
      const extB = b.visual.radius * grand * (b.visual.ringStyle === 'saturnCassini' ? 2.38 : b.visual.ringStyle === 'uranusVertical' ? 1.94 : 1.35);
      assert(dist > extA + extB, `Adjacent stations ${a.name} and ${b.name} overlap: dist=${dist}, need>${extA + extB}`);
    }
  });

  await suite.test('The Open Chord covers all 12 bespoke Exteriors, cast geometry, irreversible vote, and route aliases', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    const {
      OPEN_CHORD_CAST,
      OPEN_CHORD_EXTERIOR_BEATS,
      getCastMirrorLines,
      getMatchedJournalEssay,
      getReflectionPromptsForVote,
      readStoryRoute,
    } = await server.ssrLoadModule('/src/framework/openChordStory.ts');

    // 1. Flagship route + silent backwards-compatible alias
    assert.equal(readStoryRoute('?story=chord'), 'chord');
    assert.equal(readStoryRoute('?story=relay'), 'chord');
    assert.equal(readStoryRoute('?mode=reading&story=relay'), 'chord');
    assert.equal(readStoryRoute('?practice=decisions'), null);

    // 2. Cast Four-Sign math spans all 3 modalities strictly
    const castModalities = new Set();
    for (const member of Object.values(OPEN_CHORD_CAST)) {
      const arch = getArchetypeByCore(member.coreIndex);
      assert.equal(arch.exterior.index, member.exteriorIndex, `${member.name} exterior mismatch`);
      assert.deepEqual(
        [...arch.internals.map((s) => s.index)].sort((a, b) => a - b),
        [...member.balanceIndices].sort((a, b) => a - b),
        `${member.name} balance mismatch`,
      );
      castModalities.add(arch.exterior.modality);
    }
    assert.equal(castModalities.size, 3);

    // 3. Mirror lines exist for Mara (Capricorn=9), Idris (Scorpio=7), Solene (Gemini=2)
    assert.equal(getCastMirrorLines(9)?.castId, 'mara');
    assert.equal(getCastMirrorLines(7)?.castId, 'idris');
    assert.equal(getCastMirrorLines(2)?.castId, 'solene');
    assert.equal(getCastMirrorLines(6), null);

    // 4. All 12 Exteriors have distinct offers, traps, and both vote executions
    assert.equal(OPEN_CHORD_EXTERIOR_BEATS.length, 12);
    assert.equal(new Set(OPEN_CHORD_EXTERIOR_BEATS.map((b) => b.signatureOfferTitle)).size, 12);
    assert.equal(new Set(OPEN_CHORD_EXTERIOR_BEATS.map((b) => b.trapLabel)).size, 12);
    assert.equal(new Set(OPEN_CHORD_EXTERIOR_BEATS.map((b) => b.fourOpen.headline)).size, 12);
    assert.equal(new Set(OPEN_CHORD_EXTERIOR_BEATS.map((b) => b.twelveFull.headline)).size, 12);

    const validAreas = new Set(['decisions', 'relationships', 'teamwork', 'offers']);
    for (const [idx, beat] of OPEN_CHORD_EXTERIOR_BEATS.entries()) {
      assert.equal(beat.exteriorIndex, idx);
      assert.equal(beat.exteriorName, ZODIAC_SIGNS[idx].name);
      assert(validAreas.has(beat.fourOpen.matchedPractice));
      assert(validAreas.has(beat.twelveFull.matchedPractice));
      assert(beat.fourOpen.speech.length > 60 && beat.twelveFull.speech.length > 60);
      assert.equal(getReflectionPromptsForVote('four_open', beat.exteriorName).length, 3);
      assert.equal(getReflectionPromptsForVote('twelve_full', beat.exteriorName).length, 3);
    }

    // 5. Ephemeral store progression + irreversible vote until reset + zero localStorage leakage
    current().beginStory(2, 6, 10); // Gemini Core -> Libra Exterior
    const savedBefore = storage.get('astral_iv_profile_v1');
    current().chooseFirstCall('mara');
    current().chooseChapter2Probe('promise');
    current().inspectChordEvidence('ledger');
    current().inspectChordEvidence('sketch');
    current().chooseHeavierWeight('commons');
    current().chooseChapter4Call('temptation');
    current().castMidnightVote('four_open');
    assert.equal(current().openChord.midnightVote, 'four_open');
    // Irreversible during active run
    current().castMidnightVote('twelve_full');
    assert.equal(current().openChord.midnightVote, 'four_open');
    // Never persisted to localStorage
    assert.equal(storage.get('astral_iv_profile_v1'), savedBefore);
    assert(!String(storage.get('astral_iv_profile_v1')).includes('four_open'));

    // Matched essay resolves to a real authored Journal page
    const matched = getMatchedJournalEssay(6, current().openChord);
    assert(existsSync(`public/field-notes/${matched.slug}/index.html`), `Missing Journal page ${matched.slug}`);

    // Reset clears the session cleanly
    current().resetOpenChord();
    assert.equal(current().openChord.midnightVote, null);
    assert.equal(current().openChord.firstCall, null);

    // 6. Flagship replacement: the-last-relay page removed, redirects configured, all 6 Open Chord essays present
    assert.equal(existsSync('public/field-notes/the-last-relay/index.html'), false);
    for (const slug of [
      'the-open-chord',
      'the-120-degree-shift',
      'the-quietest-person-already-decided',
      'how-to-take-an-l-with-dignity',
      'maras-ledger-and-idris-tape',
      'turning-a-decision-into-a-chord',
    ]) {
      assert(existsSync(`public/field-notes/${slug}/index.html`), `Missing companion essay ${slug}`);
    }
    const appRedirects = readFileSync('public/_redirects', 'utf8');
    assert(appRedirects.includes('/field-notes/the-last-relay/ https://astral-iv-journal.pages.dev/the-open-chord/ 301'));
  });

  await suite.test('Phase 1: 4 Elemental Origins, 12 Civilizations, Balanced NPC caps, Ending 5, and Epilogue Walks', async () => {
    const {
      ELEMENTAL_ORIGINS,
      PLANETARY_CIVILIZATIONS,
      getCivilizationForPlanet,
      getEpilogueTargetPlanet,
      getExecutionForVote,
      getOriginForElement,
      getReflectionPromptsForVote,
    } = await server.ssrLoadModule('/src/framework/openChordStory.ts');
    const { getActivePlanetNpcs, getHeroNpcDialogueLines } = await server.ssrLoadModule(
      '/src/scene/planetary/PlanetaryNpc.tsx',
    );

    // 1. All 4 Elemental Origins are bespoke and keyed cleanly by element
    const elements = ['Fire', 'Earth', 'Air', 'Water'];
    const origins = elements.map((el) => getOriginForElement(el));
    assert.equal(Object.keys(ELEMENTAL_ORIGINS).length, 4);
    assert.equal(new Set(origins.map((o) => o.title)).size, 4);
    assert.equal(new Set(origins.map((o) => o.artifactName)).size, 4);
    assert.equal(new Set(origins.map((o) => o.startClock)).size, 4);

    // 2. All 12 Planetary Civilizations exist with distinct names and ending-reactive murmurs
    assert.equal(PLANETARY_CIVILIZATIONS.length, 12);
    assert.equal(new Set(PLANETARY_CIVILIZATIONS.map((c) => c.name)).size, 12);
    assert.equal(getCivilizationForPlanet(9).name, 'The Ring-Stewards');
    assert.equal(getCivilizationForPlanet(7).name, 'The Rim-Walkers');
    assert.equal(getCivilizationForPlanet(2).name, 'The Twilight Scribes');
    for (const civ of PLANETARY_CIVILIZATIONS) {
      assert.equal(civ.murmursDefault.length, 2);
      assert(civ.murmurFourOpen.length > 10);
      assert(civ.murmurTwelveFull.length > 10);
      assert(civ.murmurSilence.length > 10);
    }

    // 3. Hero NPC budget contract: max 1 on Balanced/mobile across all planets, multi-NPC Epilogue on Detailed Saturn, empty on Ending 5
    for (let signIndex = 0; signIndex < 12; signIndex += 1) {
      const balancedNpcs = getActivePlanetNpcs({
        signIndex,
        coreIndex: 2,
        exteriorIndex: 6,
        firstCall: 'mara',
        midnightVote: 'twelve_full',
        isEpilogueWalk: true,
        detailedGraphics: false,
      });
      assert(balancedNpcs.length <= 1, `Balanced NPC cap exceeded on planet ${signIndex}: ${balancedNpcs.length}`);
    }
    const saturnDetailedEpilogue = getActivePlanetNpcs({
      signIndex: 9,
      coreIndex: 2,
      exteriorIndex: 6,
      firstCall: 'mara',
      midnightVote: 'twelve_full',
      isEpilogueWalk: true,
      detailedGraphics: true,
    });
    assert.equal(saturnDetailedEpilogue.length, 2);
    assert.deepEqual(saturnDetailedEpilogue.map((n) => n.id), ['mara', 'idris']);

    const silenceEpilogueNpcs = getActivePlanetNpcs({
      signIndex: 6,
      coreIndex: 2,
      exteriorIndex: 6,
      firstCall: 'idris',
      midnightVote: 'undecided_silence',
      isEpilogueWalk: true,
      detailedGraphics: true,
    });
    assert.equal(silenceEpilogueNpcs.length, 0);

    // Dialogue reflects Epilogue & artifact state
    const maraEpilogueDlg = getHeroNpcDialogueLines('mara', {
      exteriorName: 'Libra',
      firstCall: 'mara',
      midnightVote: 'twelve_full',
      originArtifactRecovered: true,
      artifactName: 'The March Redline',
      isEpilogueWalk: true,
    });
    assert(maraEpilogueDlg.heading.includes('Mara'));
    assert(maraEpilogueDlg.quote.includes('fourteen'));

    // 4. Store flow: Origin artifact recovery, leverage, two-shot NPC dialogue, Ending 5, Epilogue Walk, and clean reset
    current().setSceneReady(true);
    current().beginStory(2, 6, 10); // Air Core (Gemini) -> Libra Exterior
    assert.equal(current().openChord.originArtifactRecovered, false);
    current().recoverOriginArtifact();
    assert.equal(current().openChord.originArtifactRecovered, true);
    current().deployOriginLeverage();
    assert.equal(current().openChord.originLeveragePlayed, true);

    // Enter Saturn (instant under reducedMotion) and speak with Mara -> triggers two_shot framing
    useUniverseStore.setState({ reducedMotion: true });
    current().enterPlanet(9);
    assert.equal(current().activeRealm.kind, 'planet');
    current().openNpcDialogue('mara', [0, 1, -18]);
    assert.equal(current().activeNpcDialogue, 'mara');
    assert.equal(current().activeCinematic?.id, 'two_shot');
    assert(current().openChord.spokeWithNpcIds.includes('mara'));
    current().closeNpcDialogue();
    assert.equal(current().activeNpcDialogue, null);
    assert.equal(current().activeCinematic, null);
    current().exitPlanetToOrbit();

    // Ending 5: 12:01 AM Undecided Silence -> triggers midnight_crane when sceneReady & standard motion
    useUniverseStore.setState({ reducedMotion: false });
    current().chooseChapter4Call('temptation');
    current().castMidnightVote('undecided_silence');
    assert.equal(current().openChord.midnightVote, 'undecided_silence');
    assert.equal(current().activeCinematic?.id, 'midnight_crane');
    assert.equal(getExecutionForVote(6, 'undecided_silence').headline.includes('12:01 AM'), true);
    assert.equal(getReflectionPromptsForVote('undecided_silence', 'Libra').length, 3);
    assert.equal(getEpilogueTargetPlanet('undecided_silence', 6).signIndex, 6);
    assert.equal(getEpilogueTargetPlanet('four_open', 6).signIndex, 7);
    assert.equal(getEpilogueTargetPlanet('twelve_full', 6).signIndex, 9);

    // Irreversible during active run
    current().castMidnightVote('four_open');
    assert.equal(current().openChord.midnightVote, 'undecided_silence');

    // Launch Epilogue Walk -> lands on target planet and sets isEpilogueWalk
    useUniverseStore.setState({ reducedMotion: true });
    current().launchEpilogueWalk();
    assert.equal(current().isEpilogueWalk, true);
    assert.equal(current().activeRealm.kind, 'planet');
    current().finishEpilogueWalkToRecord();
    assert.equal(current().isEpilogueWalk, false);
    assert.equal(current().openChord.epilogueWalkDone, true);
    assert.equal(current().storyStep, 5);

    // Rewind resets everything cleanly
    useUniverseStore.setState({ reducedMotion: false, sceneReady: false });
    current().resetOpenChord();
    assert.equal(current().openChord.midnightVote, null);
    assert.equal(current().openChord.originArtifactRecovered, false);
    assert.equal(current().openChord.epilogueWalkDone, false);
    assert.equal(current().openChord.spokeWithNpcIds.length, 0);
  });
});
