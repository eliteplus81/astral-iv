import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

test('3D volumetric avatar agent covers sculpted + crystal orbs, 5-language natural voice ranking, preset zero-AI commands, birthdays, signs, essays, and inline drafting', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => server.close());

  const {
    DEFAULT_CONFIG,
    SKIN_PALETTES,
    HAIR_STYLES,
    HAIR_COLORS,
    AURA_PALETTES,
    renderAvatarSvg,
    getOnboardingSteps,
    getContextBrief,
    answerAvatarQuery,
    filterAndRankAppVoices,
    prepareSpokenText,
  } = await server.ssrLoadModule('/journal/avatar.ts');

  // 1. Visual diversity & true 3D crystal-dome SVGs (both sculpted portrait & 3D crystal orb, NO flat startled O mouth)
  assert.equal(Object.keys(SKIN_PALETTES).length, 6);
  assert.equal(Object.keys(HAIR_STYLES).length, 5);
  assert.equal(Object.keys(HAIR_COLORS).length, 4);
  assert.equal(Object.keys(AURA_PALETTES).length, 4);

  for (const skin of Object.keys(SKIN_PALETTES)) {
    for (const hair of Object.keys(HAIR_STYLES)) {
      const svg = renderAvatarSvg({ ...DEFAULT_CONFIG, form: 'sculpted', skin, hair }, `${skin}-${hair}`);
      assert.match(svg, /<svg[^>]+class="va-face-svg va-form-sculpted"/);
      assert.match(svg, /va-[^"]+-fresnel/);
      assert.match(svg, /va-[^"]+-glass/);
      assert.match(svg, /va-[^"]+-rim/);
      assert.match(svg, /class="va-mouth-rest"/);
      assert.match(svg, /class="va-mouth-talk"/);
      assert.match(svg, /class="va-eyes"/);
      assert.doesNotMatch(svg, /<ellipse class="va-mouth-talk"/);
    }
  }

  const crystalSvg = renderAvatarSvg({ ...DEFAULT_CONFIG, form: 'crystal', aura: 'iris' }, 'crystal');
  assert.match(crystalSvg, /va-form-crystal/);
  assert.match(crystalSvg, /class="va-mouth-talk"/);

  // 2. Strict local-only & 5-language voice filtering (never sends user text to cloud TTS voices!)
  const mockVoices = [
    { name: 'Microsoft David Desktop', lang: 'en-US', localService: true },
    { name: 'Samantha (Enhanced)', lang: 'en-US', localService: true },
    { name: 'Microsoft Aria Online (Natural)', lang: 'en-US', localService: false },
    { name: 'Anna', lang: 'de-DE', localService: true },
    { name: 'Kyoko', lang: 'ja-JP', localService: true },
    { name: 'Joana (Enhanced)', lang: 'pt-PT', localService: true },
    { name: 'Microsoft Raquel Online (Natural)', lang: 'pt-PT', localService: false },
    { name: 'Luciana', lang: 'pt-BR', localService: true },
    { name: 'Microsoft Francisca Online (Natural)', lang: 'pt-BR', localService: false },
    { name: 'Microsoft Hortense Desktop', lang: 'fr-FR', localService: true },
    { name: 'Amélie (Enhanced)', lang: 'fr-FR', localService: true },
    { name: 'Lucía (Enhanced)', lang: 'es-ES', localService: true },
  ];
  const enRanked = filterAndRankAppVoices(mockVoices, 'en');
  assert.equal(enRanked.length, 7); // Strictly excludes cloud Online voices, de-DE, and ja-JP!
  assert.ok(enRanked.every((v) => v.localService === true), 'Every returned voice must stay strictly on-device');
  assert.equal(enRanked[0].name, 'Samantha (Enhanced)'); // Enhanced local ranked above David Desktop!
  const ptPtRanked = filterAndRankAppVoices(mockVoices, 'pt-PT');
  assert.equal(ptPtRanked[0].name, 'Joana (Enhanced)'); // Exact local pt-PT before pt-BR!
  const frRanked = filterAndRankAppVoices(mockVoices, 'fr');
  assert.equal(frRanked[0].name, 'Amélie (Enhanced)'); // Enhanced local ranked above Hortense Desktop!

  // Clean spoken prose removes UI arrows & dots
  assert.equal(prepareSpokenText('Next → Check · Plan — done'), 'Next Check Plan, done');

  // 3. Warm non-robotic onboarding & sign-specific portrait coaching
  const customCfg = { ...DEFAULT_CONFIG, name: 'Nadia', style: 'coach' };
  const steps = getOnboardingSteps(customCfg);
  assert.equal(steps.length, 4);
  assert.ok(steps[0].text.includes('Nadia'));
  assert.match(steps[0].text, /private on your device/i);

  const cancerBrief = getContextBrief({ kind: 'sign-portrait', sign: 'Cancer' }, customCfg);
  assert.match(cancerBrief.text, /Scorpio restraint hides the warmth/i); // Real sign-specific coaching, NOT robotic tooltip!

  const lockerReview = getContextBrief({ kind: 'casebook-locker', lockerStage: 'review' }, customCfg);
  assert.match(lockerReview.text, /space.*time/i);

  const choresBrief = getContextBrief({ kind: 'plan-chores' }, customCfg);
  assert.match(choresBrief.text, /control yourself/i);

  // 4. Live app request fulfillment (theme, 5 languages, voice, rename, crystal form, library search)
  assert.equal(answerAvatarQuery('switch to dark mode', { kind: 'home' }, customCfg).execute, 'act:set-theme:dark');
  assert.equal(answerAvatarQuery('light mode please', { kind: 'home' }, customCfg).execute, 'act:set-theme:light');
  assert.equal(answerAvatarQuery('switch to French', { kind: 'home' }, customCfg).execute, 'act:set-lang:fr');
  assert.equal(answerAvatarQuery('português de Portugal', { kind: 'home' }, customCfg).execute, 'act:set-lang:pt-PT');
  assert.equal(answerAvatarQuery('português do Brasil', { kind: 'home' }, customCfg).execute, 'act:set-lang:pt-BR');
  assert.equal(answerAvatarQuery('habla español', { kind: 'home' }, customCfg).execute, 'act:set-lang:es');
  assert.match(answerAvatarQuery('switch to German', { kind: 'home' }, customCfg).text, /five languages/i);
  assert.equal(answerAvatarQuery('call yourself Maya', { kind: 'home' }, customCfg).execute, 'act:rename:Maya');
  assert.equal(answerAvatarQuery('speak slower', { kind: 'home' }, customCfg).execute, 'act:voice:slower');
  assert.equal(answerAvatarQuery('mute voice', { kind: 'home' }, customCfg).execute, 'act:voice:off');
  assert.equal(answerAvatarQuery('crystal orb', { kind: 'home' }, customCfg).execute, 'act:form:crystal');
  assert.equal(answerAvatarQuery('search dinner bill', { kind: 'home' }, customCfg).execute, 'act:search:dinner bill');

  // 5. Instant 5-language birthday & 12-sign resolver (Zero AI!)
  const oct14 = answerAvatarQuery('My birthday is Oct 14', { kind: 'home' }, customCfg);
  assert.match(oct14.text, /Libra/i);
  assert.ok(oct14.draft);
  assert.ok(oct14.actions?.some((a) => a.run === 'go:/signs/libra/'));

  const ptBday = answerAvatarQuery('Nasci a 14 de outubro', { kind: 'home' }, customCfg);
  assert.match(ptBday.text, /Libra/i);

  const frSign = answerAvatarQuery('Parle-moi du Verseau', { kind: 'home' }, customCfg);
  assert.match(frSign.text, /Aquarius/i);
  assert.ok(frSign.actions?.some((a) => a.run === 'go:/signs/aquarius/'));

  // 6. Inline messy third-person note drafting & raw-note guardrail
  const inline = answerAvatarQuery(
    "Need to tell Sarah I can't make dinner Saturday, budget is tight, still want to catch up next week",
    { kind: 'home' },
    customCfg,
  );
  assert.equal(inline.draft, 'I can’t make dinner Saturday. Budget is tight. I still want to catch up next week.');
  assert.ok(inline.actions?.some((a) => a.run === 'act:copy-inline-draft'));

  const rawOnly = answerAvatarQuery('Tell my boss about the launch', { kind: 'home' }, customCfg);
  assert.equal(rawOnly.draft, undefined);
  assert.match(rawOnly.text, /background notes/i);

  // 7. Complete preset guide routing (zero AI!)
  assert.ok(answerAvatarQuery('How do I handle splitting an expensive dinner bill?', { kind: 'home' }, customCfg).actions?.some((a) => a.run === 'go:/sharing-costs/'));
  assert.ok(answerAvatarQuery('Nobody replied in my quiet group chat', { kind: 'home' }, customCfg).actions?.some((a) => a.run === 'go:/the-quietest-person-already-decided/'));
  assert.ok(answerAvatarQuery('My family expects me on call all day', { kind: 'home' }, customCfg).actions?.some((a) => a.run === 'go:/family-on-call/'));
  assert.ok(answerAvatarQuery('Three late replies in a row, partner texting less', { kind: 'home' }, customCfg).actions?.some((a) => a.run === 'go:/scorpio-exterior/'));
  assert.match(answerAvatarQuery('Are you AI or ChatGPT?', { kind: 'home' }, customCfg).text, /local rules.*separately request.*Cloudflare Workers AI/i);
  assert.match(answerAvatarQuery('I want her to remove the photo of me in the kitchen. The account is public.', {kind:'home'}, customCfg).draft, /take down the photo/i);
  assert.equal(answerAvatarQuery('Ask her to send the invoice Monday', {kind:'home',spaceLocked:true}, customCfg).draft,undefined);
  assert.match(answerAvatarQuery('Is this therapy? What is the main focus?', { kind: 'home' }, customCfg).text, /self-guided communication studio.*behavioral psychology/i);
  const grounded = answerAvatarQuery('I feel anxious and spiraling about this text', { kind: 'home' }, customCfg);
  assert.equal(grounded.tourStep, 1);
  assert.equal(grounded.tourTotal, 3);
  assert.equal(grounded.breathing, true);
  assert.match(grounded.text, /shoulders/i);
  const panicRead = answerAvatarQuery(
    "I'm panicking because my sister left me on read after I said no to babysitting",
    { kind: 'home' },
    customCfg,
  );
  assert.equal(panicRead.breathing, true);

  // Meta-question guardrail: never echo app-directed "how do I say no..." as a sendable text
  const { messageDraft } = await server.ssrLoadModule('/journal/reply.ts');
  const thanksgiving = messageDraft(
    'My sister keeps volunteering me to host Thanksgiving and I am exhausted, how do I say no without starting drama',
    (s) => s,
  );
  assert.equal(thanksgiving.kind, 'draft');
  assert.match(thanksgiving.line, /exhausted/i);
  assert.match(thanksgiving.line, /host Thanksgiving/i);
  assert.doesNotMatch(thanksgiving.line, /how do i|drama/i);
  const pureMeta = messageDraft('how do I say no without starting drama', (s) => s);
  assert.equal(pureMeta.kind, 'question');
  assert.equal(pureMeta.line, '');
  const singleSentenceMeta = messageDraft(
    "How do I tell my mom I can't host Thanksgiving this year because I'm burned out and need a quiet weekend?",
    (s) => s,
  );
  assert.equal(singleSentenceMeta.kind, 'draft');
  assert.match(singleSentenceMeta.line, /Thanksgiving/i);
  assert.match(singleSentenceMeta.line, /burned out/i);
  assert.match(singleSentenceMeta.line, /quiet weekend/i);
  assert.doesNotMatch(singleSentenceMeta.line, /how do i|\?/i);
  const bossBoundary = messageDraft(
    'My boss keeps texting me at 9pm on Sundays. How do I set a boundary without looking lazy?',
    (s) => s,
  );
  assert.equal(bossBoundary.kind, 'draft');
  assert.match(bossBoundary.line, /9pm on Sundays/i);
  assert.doesNotMatch(bossBoundary.line, /how do i|lazy/i);
  const frSample = messageDraft(
    'Il faut dire à Alex que je ne peux pas couvrir samedi soir, je suis à bout de souffle cette semaine, mais ok pour échanger vendredi prochain',
    (s) => s,
  );
  assert.equal(frSample.kind, 'draft');
  assert.match(frSample.line, /^Je ne peux pas couvrir samedi soir/i);
  assert.doesNotMatch(frSample.line, /Il faut dire/i);
  const emojiBullets = messageDraft("- Can't make dinner 😅\n- Tight budget this week", (s) => s);
  assert.equal(emojiBullets.kind, 'draft');
  assert.match(emojiBullets.line, /dinner\.\s*😅\s+Tight budget/i);
  assert.match(answerAvatarQuery('is my text private?', { kind: 'home' }, customCfg).text, /device/i);
  assert.match(answerAvatarQuery('how do I say no if they push back?', { kind: 'home' }, customCfg).text, /control yourself/i);
});

test('Full in-bubble avatar therapy studio runs all 8 modalities without leaving the bubble across all 5 languages', async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => server.close());

  const {
    DEFAULT_CONFIG,
    answerAvatarQuery,
    runTherapyCommand,
    getTherapyStudioMenu,
    STUDIO_DECK,
    APP_LOCALES,
  } = await server.ssrLoadModule('/journal/avatar.ts');

  // 1. Studio menu exposes all 8 in-bubble therapy flows via the swipeable 3D card deck in every language
  assert.equal(STUDIO_DECK.length, 8);
  for (const locale of APP_LOCALES) {
    const menu = getTherapyStudioMenu('Vesper', locale);
    assert.equal(menu.showDeck, true);
    assert.ok(menu.stage && menu.stage.length > 8, `${locale} studio missing stage orientation`);
    assert.ok(menu.why && menu.why.length > 40, `${locale} studio missing how-this-works explanation`);
    assert.ok(menu.text.includes('Vesper'));
    for (const prefix of ['tx:ground:', 'tx:check:', 'tx:draft:', 'tx:bound:', 'tx:repair:', 'tx:decide:', 'tx:rehearse:', 'tx:pattern:']) {
      assert.ok(menu.actions?.some((a) => a.run.startsWith(prefix)), `${locale} studio menu missing ${prefix}`);
    }
  }

  // 2. Module 1 — 4-step somatic grounding & spiral reset
  const g0 = runTherapyCommand('tx:ground:0', { locale: 'en' });
  assert.equal(g0?.tab, 'ground');
  assert.equal(g0?.reply.breathing, true);
  assert.equal(g0?.reply.tourTotal, 4);
  const g1 = runTherapyCommand('tx:ground:1', { locale: 'en' });
  assert.match(g1?.reply.text || '', /feet flat|floor/i);
  const g2 = runTherapyCommand('tx:ground:2', { locale: 'en' });
  assert.ok(g2?.reply.actions?.some((a) => a.run === 'tx:check:anxious'));

  // 3. Module 2 — In-bubble "Do I need to reply?" including permission NOT to send & space lock
  const cSilence = runTherapyCommand('tx:check:silence', { locale: 'en' });
  assert.match(cSilence?.reply.text || '', /permission NOT to send/i);
  const cSpace = runTherapyCommand('tx:check:space', { locale: 'en' });
  assert.equal(cSpace?.reply.privateDraft, true);
  assert.ok(!cSpace?.reply.actions?.some((a) => a.run === 'act:copy-inline-draft'));

  // 4. Module 3 — In-bubble freeform drafting (including constraint-bearing meta-questions!) + live tone transforms
  const metaDraft = answerAvatarQuery(
    "How do I tell my mom I can't host Thanksgiving this year because I'm burned out and need a quiet weekend?",
    { kind: 'home' },
    DEFAULT_CONFIG,
  );
  assert.ok(metaDraft.draft);
  assert.match(metaDraft.draft || '', /Thanksgiving/i);
  assert.doesNotMatch(metaDraft.draft || '', /how do i/i);
  assert.ok(metaDraft.actions?.some((a) => a.run === 'tx:draft:soft'));
  assert.ok(metaDraft.actions?.some((a) => a.run === 'tx:draft:firm'));

  const softened = runTherapyCommand('tx:draft:soft', {
    locale: 'en',
    currentDraft: metaDraft.draft,
    originalDraft: metaDraft.draft,
  });
  assert.ok(softened?.reply.draft && softened.reply.draft !== metaDraft.draft);
  const asked = runTherapyCommand('tx:draft:ask', {
    locale: 'en',
    currentDraft: 'I can cover Monday morning.',
    originalDraft: 'I can cover Monday morning.',
  });
  assert.match(asked?.reply.draft || '', /\?$/);
  const reset = runTherapyCommand('tx:draft:reset', {
    locale: 'en',
    currentDraft: softened?.reply.draft,
    originalDraft: metaDraft.draft,
  });
  assert.equal(reset?.reply.draft, metaDraft.draft);

  // Soft & Firm transforms on already-warm drafts never duplicate grammar across all 5 languages
  for (const locale of APP_LOCALES) {
    const warmDecline = runTherapyCommand('tx:bound:decline:warm', { locale });
    assert.ok(warmDecline?.reply.draft);
    const softWarm = runTherapyCommand('tx:draft:soft', {
      locale,
      currentDraft: warmDecline.reply.draft,
      originalDraft: warmDecline.reply.draft,
    });
    assert.ok(softWarm?.reply.draft);
    assert.doesNotMatch(softWarm.reply.draft, /able to be able to/i, `${locale} soft transform duplicated words: ${softWarm.reply.draft}`);
    assert.doesNotMatch(softWarm.reply.draft, /—i(?:\s|['’])/, `${locale} soft transform lowercased English I: ${softWarm.reply.draft}`);
    const firmWarm = runTherapyCommand('tx:draft:firm', {
      locale,
      currentDraft: warmDecline.reply.draft,
      originalDraft: warmDecline.reply.draft,
    });
    assert.ok(firmWarm?.reply.draft);
    assert.doesNotMatch(firmWarm.reply.draft, /^(?:thanks for|obrigad|merci|gracias)/i, `${locale} firm transform kept warm opener: ${firmWarm.reply.draft}`);
  }

  // 5. Module 4 — Boundaries, chores refusal self-controlled fallback & pushback script
  const choresRefuse = runTherapyCommand('tx:bound:chores:refuse', { locale: 'en' });
  assert.ok(choresRefuse?.reply.stage);
  assert.match(choresRefuse?.reply.fallback || '', /stop sending reminders/i);
  assert.match(choresRefuse?.reply.draft || '', /my own share/i);
  const pushback = runTherapyCommand('tx:bound:pushback', { locale: 'en' });
  assert.ok(pushback?.reply.why);
  assert.ok(pushback?.reply.fallback);
  assert.ok(pushback?.reply.draft);
  assert.match(pushback?.reply.draft || '', /still not able/i);

  // 6. Module 5 — 3-step Trust Repair & Space Protocol
  const repOpen = runTherapyCommand('tx:repair:3:promise:act:open', { locale: 'en' });
  assert.match(repOpen?.reply.draft || '', /didn’t keep my promise/i);
  assert.match(repOpen?.reply.draft || '', /ready to listen/i);
  const repSpace = runTherapyCommand('tx:repair:3:secret:check:space', { locale: 'en' });
  assert.equal(repSpace?.reply.privateDraft, true);
  assert.match(repSpace?.reply.draft || '', /won’t contact them/i);

  // 7. Module 6 — Hard Choice Untangler with self-controlled fallback
  const decLimit = runTherapyCommand('tx:decide:2:guilt:limit', { locale: 'en' });
  assert.match(decLimit?.reply.text || '', /Self-controlled fallback/i);
  assert.ok(decLimit?.reply.draft);

  // 8. Module 7 — Interactive Rehearsals (The Last Locker 3-step shift + Quiet Group Chat + Dinner Split)
  const lock0 = runTherapyCommand('tx:rehearse:locker:0', { locale: 'en' });
  assert.equal(lock0?.reply.tourStep, 1);
  const lock1 = runTherapyCommand('tx:rehearse:locker:1:track', { locale: 'en' });
  assert.match(lock1?.reply.text || '', /space.*time/i);
  const lock2 = runTherapyCommand('tx:rehearse:locker:2', { locale: 'en' });
  assert.ok(lock2?.reply.draft);
  const group1 = runTherapyCommand('tx:rehearse:group:1:retreat', { locale: 'en' });
  assert.ok(group1?.reply.draft);

  // 9. Module 8 — 12-Sign Patterns & Polite Ambiguity Mirror cycling inside the bubble
  const pat6 = runTherapyCommand('tx:pattern:sign:6', { locale: 'en' });
  assert.equal(pat6?.reply.tourStep, 7);
  assert.equal(pat6?.reply.tourTotal, 12);
  assert.ok(pat6?.reply.draft);
  assert.ok(pat6?.reply.actions?.some((a) => a.run === 'tx:pattern:sign:7'));

  // 10. Strict 5-language orthography & register check (pt-PT 1945+tu vs pt-BR você vs fr tu vs es tú)
  const ptPt = runTherapyCommand('tx:ground:2', { locale: 'pt-PT' });
  assert.match(ptPt?.reply.text || '', /\bSepara\b/);
  assert.doesNotMatch(ptPt?.reply.text || '', /\bvocê\b/i);
  const ptPtLocker = runTherapyCommand('tx:rehearse:locker:1:track', { locale: 'pt-PT' });
  assert.match(ptPtLocker?.reply.text || '', /\bfacto\b/);
  const ptBr = runTherapyCommand('tx:ground:2', { locale: 'pt-BR' });
  assert.match(ptBr?.reply.text || '', /você/);
  const ptBrLocker = runTherapyCommand('tx:rehearse:locker:1:track', { locale: 'pt-BR' });
  assert.match(ptBrLocker?.reply.text || '', /\bfato\b/);
  const frCheck = runTherapyCommand('tx:check:0', { locale: 'fr' });
  assert.match(frCheck?.reply.text || '', /\bvérifie\b/);
  assert.match(frCheck?.reply.text || '', / :/);
  const esMenu = getTherapyStudioMenu('Vesper', 'es');
  assert.match(esMenu.text, /te pesa/);

  // 11. P1 relationship-sensitive tone: dating/friends never receive stiff corporate "Thanks for reaching out—"
  const { detectRelationship } = await server.ssrLoadModule('/journal/avatar-therapy.ts');
  assert.equal(detectRelationship('My manager asked about the Friday shift schedule'), 'work');
  assert.equal(detectRelationship('My date has not texted since Saturday'), 'dating');
  assert.equal(detectRelationship('My sister borrowed my coat again'), 'family');
  assert.equal(detectRelationship('Dinner on Saturday with Maya'), 'friend');

  const softDating = runTherapyCommand('tx:draft:soft', {
    locale: 'en',
    currentDraft: 'I want to see you Thursday.',
    originalDraft: 'I want to see you Thursday.',
    sourceNote: 'My date has not texted since Tuesday.',
  });
  assert.doesNotMatch(softDating?.reply.draft || '', /thanks for reaching out/i);
  assert.match(softDating?.reply.draft || '', /^Hey—/);

  const softWork = runTherapyCommand('tx:draft:soft', {
    locale: 'en',
    currentDraft: 'I can review the slides Monday.',
    originalDraft: 'I can review the slides Monday.',
    sourceNote: 'My manager asked about the slides deadline.',
  });
  assert.match(softWork?.reply.draft || '', /^Thanks for reaching out—/);

  const askDating = runTherapyCommand('tx:draft:ask', {
    locale: 'en',
    currentDraft: 'I can meet around seven.',
    originalDraft: 'I can meet around seven.',
    sourceNote: 'Seeing my boyfriend after dinner.',
  });
  assert.match(askDating?.reply.draft || '', /How does that sound to you\?$/);

  // 12. P2 Grounding honesty: zero physiological guarantee claims across all 5 languages
  const physRe = /adrenaline|adrenalina|adrénaline|fight-or-flight|nervous system|sistema nervoso|système nerveux|sistema nervioso|heart rate|\bpulso\b|\bpouls\b/i;
  for (const locale of APP_LOCALES) {
    for (const cmd of ['tx:ground:0', 'tx:ground:1', 'tx:check:stung', 'tx:check:anxious', 'tx:check:wait']) {
      const step = runTherapyCommand(cmd, { locale });
      const blob = `${step?.reply.text || ''} ${step?.reply.why || ''} ${step?.reply.fallback || ''}`;
      assert.doesNotMatch(blob, physRe, `Physiological guarantee found in ${cmd} (${locale}): ${blob}`);
    }
  }

  // 13. P1 Vesper first-try coffee invitation drafting (never asks user to paste details again!)
  const { answerAvatarQuery: askAvatar, DEFAULT_CONFIG: baseCfg } = await server.ssrLoadModule('/journal/avatar.ts');
  const coffeeBare = askAvatar('Draft a coffee invitation', { kind: 'home' }, baseCfg);
  assert.ok(coffeeBare.draft, 'Vesper should return an immediate editable draft for a coffee invitation');
  assert.match(coffeeBare.draft, /coffee/i);
  assert.doesNotMatch(coffeeBare.text, /paste your rough/i);

  const coffeeTimed = askAvatar(
    'Draft a coffee invitation for Thursday after 6 for an hour, worried about sounding desperate',
    { kind: 'home' },
    baseCfg,
  );
  assert.ok(coffeeTimed.draft);
  assert.match(coffeeTimed.draft, /coffee.*Thursday after 6 for an hour/i);
  assert.doesNotMatch(coffeeTimed.draft, /desperate|worried/i);

  const coffeeMaya = askAvatar(
    'Help me draft a coffee invitation to Maya for Saturday morning',
    { kind: 'home' },
    baseCfg,
  );
  assert.ok(coffeeMaya.draft);
  assert.match(coffeeMaya.draft, /coffee.*Saturday morning/i);

  // Explicit "draft a text ..." requests carry text straight into an editable draft or labeled private note on turn 1
  const draftShift = askAvatar(
    "Draft a text to my manager: I can't cover Saturday's shift, I can work Thursday instead.",
    { kind: 'home' },
    baseCfg,
  );
  assert.ok(draftShift.draft, 'Explicit draft-a-text request must open prefilled immediately');
  assert.match(draftShift.draft, /Saturday/i);
  assert.match(draftShift.draft, /Thursday/i);
  assert.doesNotMatch(draftShift.draft, /manager/i);
  assert.doesNotMatch(draftShift.text, /paste your rough/i);

  const draftMessy = askAvatar(
    "I need to write a text about seeing him again Thursday after 6, worried about sounding desperate",
    { kind: 'home' },
    baseCfg,
  );
  assert.equal(draftMessy.privateDraft, true, 'Unsafe explicit draft request must carry forward as private note, not empty editor');
  assert.ok(draftMessy.draft && /Thursday after 6/i.test(draftMessy.draft));
});
