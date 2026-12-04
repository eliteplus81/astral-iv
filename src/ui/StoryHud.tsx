import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronDown,
  Info,
  ShieldAlert,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app';
import { analyzeDualConstellation } from '../circle/circleEngine';
import { BIRTH_MONTHS, COMPARE_NAME_MAX_LENGTH } from '../framework/birthDate';
import { ELEMENT_PLAIN, MODALITY_PLAIN } from '../framework/cosmosConfig';
import {
  getOperatingManualByExterior,
  SITUATIONS,
  type SituationId,
} from '../framework/operatingManual';
import { getArchetypeByCore, ZODIAC_SIGNS } from '../framework/zodiac';
import { useUniverseStore, type StoryStep } from '../store/useUniverseStore';

import { useModalFocus } from './useModalFocus';

const CHAPTERS: readonly { step: StoryStep; short: string }[] = [
  { step: 1, short: '1 · Inner Engine' },
  { step: 2, short: '2 · Outward Style' },
  { step: 3, short: '3 · Balance' },
  { step: 4, short: '4 · Whole Map' },
  { step: 5, short: '5 · Living It' },
];

/**
 * Unified Single-Spine Interactive Reading HUD
 * - Ultra-quiet Top Bar: Brand + Compare Someone + Birthday + Icon-Only Sound
 * - Chapters 1-4: One calm narrative card synced with automatic 3D Traveler glide + 5-chapter bottom progress bar
 * - Chapter 5: One serene scrollable Personal Reading sheet (zero nested tabs)
 * - Compare Someone: Simple 1-on-1 Name + Birthday comparison illuminating 3D relational bridges
 */
export function StoryHud() {
  const storyStep = useUniverseStore((s) => s.storyStep);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const compareOpen = useUniverseStore((s) => s.compareOpen);
  const comparePerson = useUniverseStore((s) => s.comparePerson);
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const userCoreIndex = useUniverseStore((s) => s.userCoreIndex);
  const activeSituation = useUniverseStore((s) => s.activeSituation);
  const audioEnabled = useUniverseStore((s) => s.audioEnabled);

  const setStoryStep = useUniverseStore((s) => s.setStoryStep);
  const nextStoryStep = useUniverseStore((s) => s.nextStoryStep);
  const prevStoryStep = useUniverseStore((s) => s.prevStoryStep);
  const openArrival = useUniverseStore((s) => s.openArrival);
  const openCompare = useUniverseStore((s) => s.openCompare);
  const closeCompare = useUniverseStore((s) => s.closeCompare);
  const setComparePerson = useUniverseStore((s) => s.setComparePerson);
  const clearComparePerson = useUniverseStore((s) => s.clearComparePerson);
  const setActiveSituation = useUniverseStore((s) => s.setActiveSituation);
  const toggleAudio = useUniverseStore((s) => s.toggleAudio);

  const [cmpName, setCmpName] = useState('');
  const [cmpMonth, setCmpMonth] = useState(1);
  const [cmpDay, setCmpDay] = useState(5);
  const [refExpanded, setRefExpanded] = useState(false);
  const compareDialogRef = useModalFocus<HTMLElement>(compareOpen, closeCompare, '#btn-compare-someone');

  useEffect(() => {
    if (compareOpen) compareDialogRef.current?.focus({ preventScroll: true });
  }, [compareDialogRef, compareOpen, comparePerson]);

  const manual = useMemo(
    () => getOperatingManualByExterior(activeExteriorIndex),
    [activeExteriorIndex],
  );
  const arch = manual.archetype;
  const selfCoreIndex = userCoreIndex ?? arch.core.index;
  const extEl = ELEMENT_PLAIN[arch.exterior.element];
  const extMod = MODALITY_PLAIN[arch.exterior.modality];
  const coreMod = MODALITY_PLAIN[arch.core.modality];
  const protocol = manual.situations[activeSituation];

  const dualAnalysis = useMemo(() => {
    if (!comparePerson) return null;
    return analyzeDualConstellation(selfCoreIndex, comparePerson.coreIndex, comparePerson.name);
  }, [selfCoreIndex, comparePerson]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-primary', arch.exterior.visual.secondaryColor);
    document.documentElement.style.setProperty('--accent-secondary', arch.exterior.visual.accentColor);
  }, [arch]);

  const showStoryChrome = !arrivalOpen && storyStep > 0;
  const cmpMaxDays = BIRTH_MONTHS[cmpMonth - 1].days;

  return (
    <div className="hud-layer">
      {/* Ultra-Quiet Persistent Header (ZERO developer toolbar or multi-app tabs) */}
      <header className="hud-top" inert={arrivalOpen || compareOpen}>
        <button
          type="button"
          className="brand-block hud-interactive"
          onClick={() => {
            if (compareOpen) closeCompare();
            else if (storyStep > 0) setStoryStep(4);
          }}
          aria-label="ASTRAL IV Four-Sign Archetype Reading"
        >
          <h1 className="brand-title">{APP_CONFIG.name}</h1>
          <span className="brand-subtitle">{APP_CONFIG.subtitle}</span>
        </button>

        {showStoryChrome && (
          <nav className="utility-cluster hud-interactive" aria-label="Reading actions">
            <button
              type="button"
              id="btn-compare-someone"
              className={`hud-chip ${compareOpen ? 'is-active' : ''}`}
              onClick={() => (compareOpen ? closeCompare() : openCompare())}
            >
              <Users size={14} />
              <span>Compare Someone</span>
            </button>

            <button
              type="button"
              id="btn-change-birthday"
              className="hud-chip"
              onClick={openArrival}
              title="Change birthday"
              aria-label="Change birthday"
            >
              <Calendar size={14} />
              <span>
                {arch.core.glyph}{'\uFE0E'} → {arch.exterior.glyph}{'\uFE0E'}
              </span>
            </button>

            <button
              type="button"
              id="btn-toggle-audio"
              className={`hud-chip is-icon-only ${audioEnabled ? 'is-active' : ''}`}
              onClick={toggleAudio}
              title={audioEnabled ? 'Mute ambient sound' : 'Play calm ambient sound'}
              aria-label={audioEnabled ? 'Mute ambient sound' : 'Play calm ambient sound'}
            >
              {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
          </nav>
        )}
      </header>

      {/* CHAPTERS 1-4: Single Calm Narrative Card Synced With Automatic 3D Traveler Glide */}
      {showStoryChrome && !compareOpen && storyStep >= 1 && storyStep <= 4 && (
        <article className="story-card hud-interactive" aria-live="polite">
          {storyStep === 1 && (
            <>
              <div className="story-eyebrow is-core">Chapter 1 of 5 · Your Inner Engine</div>
              <h2 className="story-title">
                <span style={{ color: '#FFE46B' }}>{arch.core.glyph}{'\uFE0E'}</span>{' '}
                {arch.core.name} — What Drives You Privately
              </h2>
              <p className="story-copy">
                Your birthday begins here. <strong>{arch.core.name}</strong> is your private engine—
                shaped by{' '}
                <strong style={{ color: extEl.color }}>
                  {arch.core.element} ({extEl.shortTag})
                </strong>{' '}
                and {/^[AEIOU]/i.test(coreMod.plainName) ? 'an' : 'a'}{' '}
                <strong>{coreMod.plainName}</strong> rhythm. This is what motivates you inside,
                before people even notice how you show up outwardly.
              </p>
              <div className="story-highlight">
                <span className="story-hl-label">Inner Rhythm</span>
                <p>{coreMod.plainMeaning}</p>
              </div>
            </>
          )}

          {storyStep === 2 && (
            <>
              <div className="story-eyebrow is-ext">Chapter 2 of 5 · Your Outward Style (+4 Steps)</div>
              <h2 className="story-title">
                <span style={{ color: arch.exterior.visual.secondaryColor }}>
                  {arch.exterior.glyph}{'\uFE0E'}
                </span>{' '}
                {arch.exterior.name} — How People Experience You
              </h2>
              <p className="story-copy">
                Follow the golden arc four worlds forward in the same{' '}
                <strong style={{ color: extEl.color }}>{arch.exterior.element}</strong> family.{' '}
                <strong>{arch.exterior.name}</strong> is not a mask—it is the genuine energy people
                feel from you in work, friendship, and life.
              </p>
              <div className="story-highlight is-gift">
                <span className="story-hl-label">What You Naturally Bring</span>
                <div className="story-gift-title">{arch.exterior.sells}</div>
                <div className="story-gift-quote">“{arch.exterior.proposition}”</div>
              </div>
            </>
          )}

          {storyStep === 3 && (
            <>
              <div className="story-eyebrow is-int">Chapter 3 of 5 · Your Balance Scale (±3 Steps)</div>
              <h2 className="story-title">
                <span style={{ color: '#C4B5FD' }}>
                  {arch.internals[0].glyph}{'\uFE0E'} {arch.internals[1].glyph}{'\uFE0E'}
                </span>{' '}
                {arch.internals[0].name} &amp; {arch.internals[1].name}
              </h2>
              <p className="story-copy">
                Two equal opposite worlds lock into place along the violet axis, keeping your
                judgment grounded so your outward momentum never tips out of balance.
              </p>
              <div className="story-balance-pair">
                <div className="story-balance-pill">
                  <strong>
                    {arch.internals[0].glyph}{'\uFE0E'} {arch.internals[0].name}
                  </strong>
                  <span>{arch.internals[0].sells}</span>
                </div>
                <div className="story-balance-pill">
                  <strong>
                    {arch.internals[1].glyph}{'\uFE0E'} {arch.internals[1].name}
                  </strong>
                  <span>{arch.internals[1].sells}</span>
                </div>
              </div>
            </>
          )}

          {storyStep === 4 && (
            <>
              <div className="story-eyebrow">Chapter 4 of 5 · The Complete Picture</div>
              <h2 className="story-title">Your Four-Part Blueprint</h2>
              <blockquote className="story-directive">“{manual.governingDirective}”</blockquote>
              <p className="story-copy">
                Notice your <strong>Tempo Flip</strong>: outwardly you lead with{' '}
                <strong>{extMod.plainName}</strong> ({arch.exterior.name}), while underneath you are
                powered by <strong>{coreMod.plainName}</strong> ({arch.core.name}).
              </p>
              <div className="story-blueprint-row">
                <div>
                  <span>Inner Engine</span>
                  <strong>
                    {arch.core.glyph}{'\uFE0E'} {arch.core.name}
                  </strong>
                </div>
                <div>
                  <span>Outward Style</span>
                  <strong>
                    {arch.exterior.glyph}{'\uFE0E'} {arch.exterior.name}
                  </strong>
                </div>
                <div>
                  <span>Balance (±3)</span>
                  <strong>
                    {arch.internals[0].name} · {arch.internals[1].name}
                  </strong>
                </div>
              </div>
            </>
          )}

          <div className="story-nav-row">
            {storyStep > 1 && (
              <button
                type="button"
                id="btn-story-prev"
                className="lens-btn story-back-btn"
                onClick={prevStoryStep}
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              id="btn-story-next"
              className="lens-btn is-primary"
              onClick={nextStoryStep}
            >
              <span>
                {storyStep === 1
                  ? 'Next: Your Outward Style'
                  : storyStep === 2
                    ? 'Next: Your Balance Scale'
                    : storyStep === 3
                      ? 'Next: See the Whole Map'
                      : 'Next: Living Your Archetype'}
              </span>
              <ArrowRight size={14} />
            </button>
          </div>
        </article>
      )}

      {/* CHAPTER 5: One Clean Scrollable Personal Reading Sheet (Zero Nested Tabs!) */}
      {showStoryChrome && !compareOpen && storyStep === 5 && (
        <aside
          className="story-reading-sheet hud-interactive"
          role="region"
          aria-label="Living Your Archetype Reading"
        >
          <div className="drawer-head">
            <div>
              <div className="drawer-eyebrow">Chapter 5 of 5 · Living Your Archetype</div>
              <div className="drawer-title-row">
                <span
                  className="drawer-glyph"
                  style={{ color: arch.exterior.visual.secondaryColor }}
                >
                  {arch.exterior.glyph}{'\uFE0E'}
                </span>
                <h2 className="drawer-title">{arch.exterior.name} Archetype</h2>
              </div>
              <div className="drawer-subline">
                {arch.core.name} Inner Engine · {arch.internals[0].name} &amp;{' '}
                {arch.internals[1].name} Balance
              </div>
            </div>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={() => setStoryStep(4)}
              aria-label="Back to whole map"
              title="Back to Chapter 4"
            >
              <ArrowLeft size={16} />
            </button>
          </div>

          <div className="drawer-scroll">
            <div className="drawer-section-stack">
              {/* 1. Core Essence */}
              <section className="manual-block">
                <div className="block-label">Governing Principle</div>
                <blockquote className="directive-quote">“{manual.governingDirective}”</blockquote>
                <div className="sells-pill-row">
                  <span className="block-label">What You Naturally Bring</span>
                  <div className="sells-headline">{arch.exterior.sells}</div>
                  <div className="sells-sub">“{arch.exterior.proposition}”</div>
                </div>
              </section>

              {/* 2. How Your 4 Parts Flow Together */}
              <section className="manual-block">
                <div className="block-label">How Your 4 Parts Work Together</div>
                <ol className="sequence-list">
                  {manual.operatingSequence.map((step, i) => (
                    <li key={`${step.signName}-${i}`} className="sequence-item">
                      <span className="seq-index">0{i + 1}</span>
                      <div className="seq-body">
                        <div className="seq-head">
                          <strong>{step.signName}</strong> — {step.verb}
                          <span className="seq-role">{step.role}</span>
                        </div>
                        <p className="seq-copy">{step.instruction}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* 3. Growth Path & Blind Spot */}
              <section className="manual-block">
                <div className="block-label">Growth Path</div>
                <div className="contrast-table">
                  <div className="contrast-head">
                    <span>When Unbalanced</span>
                    <span>When Developed</span>
                  </div>
                  {manual.masteryMatrix.map((row, idx) => (
                    <div key={idx} className="contrast-row">
                      <span className="contrast-weak">{row.underdeveloped}</span>
                      <span className="contrast-strong">{row.developed}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="manual-block">
                <div className="block-label risk-label">
                  <ShieldAlert size={13} />
                  <span>Blind Spot to Watch · {manual.centralRisk.name}</span>
                </div>
                <p className="block-copy">{manual.centralRisk.mechanism}</p>
                <ul className="counterweight-list">
                  {manual.centralRisk.counterweights.map((cw) => (
                    <li key={cw}>{cw}</li>
                  ))}
                </ul>
              </section>

              {/* 4. Practical Everyday Moments (Single Clean Dropdown — Zero Button Wall) */}
              <section className="manual-block">
                <div className="block-label">Practical Guidance by Moment</div>
                <label className="field-group" style={{ marginBottom: 10 }}>
                  <span className="field-label">Choose a real-life moment</span>
                  <select
                    id="select-situation"
                    className="field-select"
                    value={activeSituation}
                    onChange={(e) => setActiveSituation(e.target.value as SituationId)}
                  >
                    {SITUATIONS.map((sit) => (
                      <option key={sit.id} value={sit.id}>
                        {sit.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="protocol-card" style={{ paddingTop: 4, borderTop: 'none' }}>
                  <h3 className="protocol-headline">{protocol.headline}</h3>
                  <div className="protocol-step">
                    <span className="protocol-tag">01 · Lead With {arch.exterior.name}</span>
                    <p>{protocol.leadWith}</p>
                  </div>
                  <div className="protocol-step">
                    <span className="protocol-tag">02 · Check Your Inner Engine &amp; Balance</span>
                    <p>{protocol.internalCheck}</p>
                  </div>
                  <div className="protocol-step is-boundary">
                    <span className="protocol-tag">03 · Clear Boundary</span>
                    <p>{protocol.hardBoundary}</p>
                  </div>
                  <div className="protocol-step is-close">
                    <span className="protocol-tag">04 · Best Next Move</span>
                    <p>{protocol.closingDirective}</p>
                  </div>
                </div>
              </section>

              {/* 5. Work & Natural Edge */}
              <section className="manual-block">
                <div className="block-label">Work &amp; Natural Edge</div>
                <p className="block-copy">{manual.commercialSpecialization}</p>
                <p className="block-copy" style={{ marginTop: 6 }}>
                  {manual.businessOrientationNote}
                </p>
              </section>

              {/* 6. Natural Next Step: Compare With Someone */}
              <section className="manual-block story-compare-cta-box">
                <div className="block-label">Curious About Someone Else?</div>
                <p className="block-copy">
                  Enter a partner, friend, or teammate&apos;s birthday to see how your two four-part
                  archetypes connect across the cosmos.
                </p>
                <button
                  type="button"
                  id="btn-reading-compare"
                  className="lens-btn is-primary"
                  style={{ marginTop: 8 }}
                  onClick={openCompare}
                >
                  <Users size={14} />
                  <span>Compare With Someone</span>
                </button>
              </section>

              {/* 7. Quiet Optional Reference Disclosure + Honest Provenance */}
              <section className="manual-block">
                <button
                  type="button"
                  className="story-ref-toggle"
                  onClick={() => setRefExpanded((v) => !v)}
                  aria-expanded={refExpanded}
                >
                  <span>How all 12 signs follow the +4 rule</span>
                  <ChevronDown
                    size={14}
                    style={{
                      transform: refExpanded ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>
                {refExpanded && (
                  <div className="story-ref-list">
                    {ZODIAC_SIGNS.map((coreSign) => {
                      const mapped = getArchetypeByCore(coreSign.index);
                      const isMine = mapped.exterior.index === activeExteriorIndex;
                      return (
                        <div
                          key={coreSign.name}
                          className={`story-ref-row ${isMine ? 'is-mine' : ''}`}
                        >
                          <span>
                            {coreSign.glyph}{'\uFE0E'} {coreSign.name} →{' '}
                            <strong>
                              {mapped.exterior.glyph}{'\uFE0E'} {mapped.exterior.name}
                            </strong>
                          </span>
                          <span className="story-ref-gift">{mapped.exterior.sells}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <div className="provenance-foot">
                <Info size={13} />
                <span>
                  ASTRAL IV is a custom symbolic four-sign model for reflection—not a clinical
                  personality test. Real decisions should always rest on real-world evidence and
                  character.
                </span>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* SIMPLE 1-ON-1 COMPARE SOMEONE SHEET (Zero Team HR Matrix, Beam Filters, or Token Codes!) */}
      {showStoryChrome && compareOpen && (
        <aside
          ref={compareDialogRef}
          tabIndex={-1}
          className="story-reading-sheet hud-interactive"
          role="dialog"
          aria-modal="true"
          aria-label="Compare With Someone"
        >
          <div className="drawer-head">
            <div>
              <div className="drawer-eyebrow">1-on-1 Connection</div>
              <h2 className="drawer-title">Compare With Someone</h2>
              <div className="drawer-subline">
                Your Anchor: {arch.exterior.glyph}{'\uFE0E'} {arch.exterior.name} ({arch.core.name}{' '}
                Engine)
              </div>
            </div>
            <button
              type="button"
              id="btn-compare-close"
              className="drawer-close-btn"
              onClick={closeCompare}
              aria-label="Close comparison"
            >
              <X size={16} />
            </button>
          </div>

          <div className="drawer-scroll">
            <div className="drawer-section-stack">
              {!comparePerson || !dualAnalysis ? (
                <section className="manual-block">
                  <p className="block-copy" style={{ marginBottom: 12 }}>
                    Enter a partner, friend, family member, or colleague&apos;s birthday to light up
                    the bridge between your two four-part maps.
                  </p>

                  <label className="field-group" style={{ marginBottom: 10 }}>
                    <span className="field-label">Their First Name (Optional)</span>
                    <input
                      id="inp-compare-name"
                      type="text"
                      maxLength={COMPARE_NAME_MAX_LENGTH}
                      className="field-select"
                      placeholder="e.g. Maya"
                      value={cmpName}
                      onChange={(e) => setCmpName(e.target.value)}
                    />
                  </label>

                  <div className="date-select-row" style={{ marginBottom: 14 }}>
                    <label className="field-group">
                      <span className="field-label">Birth Month</span>
                      <select
                        id="sel-compare-month"
                        className="field-select"
                        value={cmpMonth}
                        onChange={(e) => {
                          const nextM = Number(e.target.value);
                          setCmpMonth(nextM);
                          setCmpDay((d) => Math.min(d, BIRTH_MONTHS[nextM - 1].days));
                        }}
                      >
                        {BIRTH_MONTHS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field-group">
                      <span className="field-label">Day</span>
                      <select
                        id="sel-compare-day"
                        className="field-select"
                        value={Math.min(cmpDay, cmpMaxDays)}
                        onChange={(e) => setCmpDay(Number(e.target.value))}
                      >
                        {Array.from({ length: cmpMaxDays }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <button
                    type="button"
                    id="btn-run-compare"
                    className="lens-btn is-primary"
                    onClick={() => setComparePerson(cmpName, cmpMonth, Math.min(cmpDay, cmpMaxDays))}
                  >
                    <span>See Our Connection</span>
                    <ArrowRight size={14} />
                  </button>
                </section>
              ) : (
                <>
                  <section className="manual-block">
                    <div className="compare-pair-banner">
                      <div>
                        <span className="story-hl-label">You</span>
                        <strong>
                          {dualAnalysis.self.exterior.glyph}{'\uFE0E'}{' '}
                          {dualAnalysis.self.exterior.name}
                        </strong>
                        <small>{dualAnalysis.self.exterior.sells}</small>
                      </div>
                      <span className="compare-pair-amp">↔</span>
                      <div>
                        <span className="story-hl-label">{comparePerson.name}</span>
                        <strong>
                          {dualAnalysis.other.exterior.glyph}{'\uFE0E'}{' '}
                          {dualAnalysis.other.exterior.name}
                        </strong>
                        <small>{dualAnalysis.other.exterior.sells}</small>
                      </div>
                    </div>
                  </section>

                  <section className="manual-block">
                    <div className="block-label">How You Show Up Together</div>
                    <p className="block-copy">{dualAnalysis.commercialComplement}</p>
                    <p className="block-copy" style={{ marginTop: 6 }}>
                      {dualAnalysis.modalityNote}
                    </p>
                  </section>

                  {dualAnalysis.exactCrossEchoes.length > 0 && (
                    <section className="manual-block">
                      <div className="block-label">Where Your Maps Directly Meet</div>
                      <ul className="counterweight-list">
                        {dualAnalysis.exactCrossEchoes.map((echo) => (
                          <li key={echo}>{echo}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <section className="manual-block">
                    <div className="block-label">How to Connect Best</div>
                    <div className="protocol-step" style={{ marginBottom: 8 }}>
                      <span className="protocol-tag">Natural Strength</span>
                      <p>{dualAnalysis.protocol.leverage}</p>
                    </div>
                    <div className="protocol-step is-boundary" style={{ marginBottom: 8 }}>
                      <span className="protocol-tag">Watch Out For</span>
                      <p>{dualAnalysis.protocol.watchpoint}</p>
                    </div>
                    <div className="protocol-step is-close">
                      <span className="protocol-tag">Working Rhythm</span>
                      <p>{dualAnalysis.protocol.ownership}</p>
                    </div>
                  </section>

                  <div className="provenance-foot">
                    <Info size={13} />
                    <span>{dualAnalysis.protocol.grounding}</span>
                  </div>

                  <button
                    type="button"
                    id="btn-compare-another"
                    className="lens-btn"
                    onClick={clearComparePerson}
                  >
                    Compare Someone Else
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* WHISPER-CLEAN 5-CHAPTER PROGRESS BAR ALONG BOTTOM (Visible during Chapters 1-5 when not comparing) */}
      {showStoryChrome && !compareOpen && (
        <nav className="story-progress-bar hud-interactive" aria-label="Reading chapters">
          {CHAPTERS.map((ch) => {
            const isCurrent = storyStep === ch.step;
            const isDone = storyStep > ch.step;
            return (
              <button
                key={ch.step}
                type="button"
                id={`chapter-step-${ch.step}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`story-step-pill ${isCurrent ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                onClick={() => setStoryStep(ch.step)}
              >
                {ch.short}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
