import { useEffect, useState } from 'react';
import { ArrowRight, Moon, Settings, Sun, X } from 'lucide-react';
import { JOURNAL_URL } from '../config/app';
import { BIRTH_MONTHS } from '../framework/birthDate';

import { getArchetypeByCore, resolveBirthDateToCore, ZODIAC_SIGNS } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';

import { useModalFocus } from './useModalFocus';
import { ZodiacGlyph } from './ZodiacGlyph';

/**
 * The conversation preview uses the draft birthday.
 * Only starting the story commits the reading.
 */
export function ArrivalPortal({ onOpenSettings }: { onOpenSettings: () => void }) {
  const committedMonth = useUniverseStore((s) => s.birthMonth);
  const committedDay = useUniverseStore((s) => s.birthDay);
  const userCoreIndex = useUniverseStore((s) => s.userCoreIndex);

  const beginStory = useUniverseStore((s) => s.beginStory);
  const previewSampleStory = useUniverseStore((s) => s.previewSampleStory);
  const setStoryStep = useUniverseStore((s) => s.setStoryStep);
  const closeArrival = useUniverseStore((s) => s.closeArrival);

  const [sampleDate, setSampleDate] = useState(userCoreIndex === null);
  const [birthMonth, setBirthMonth] = useState(committedMonth);
  const [birthDay, setBirthDay] = useState(committedDay);
  const [cuspChoice, setCuspChoice] = useState(userCoreIndex);
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  );
  useEffect(() => {
    const sync = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    window.addEventListener('astral-theme', sync);
    return () => window.removeEventListener('astral-theme', sync);
  }, []);
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('astral.theme', next); } catch { /* ignore */ }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = next === 'light' ? '#ebe7f5' : '#060914';
    setTheme(next);
    window.dispatchEvent(new Event('astral-theme'));
  };
  const dialogRef = useModalFocus<HTMLDivElement>(
    true, userCoreIndex === null ? undefined : closeArrival, '#btn-change-birthday',
  );
  const dateRes = resolveBirthDateToCore(birthMonth, birthDay);
  const selectedCoreIndex = cuspChoice !== null && cuspChoice === dateRes.cuspAlternateCoreIndex
    ? cuspChoice : dateRes.coreIndex;
  const previewArch = getArchetypeByCore(selectedCoreIndex);

  const maxDays = BIRTH_MONTHS[birthMonth - 1].days;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="arrival-backdrop hud-interactive"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arrival-heading"
    >
      <div className={`arrival-card story-welcome-card ${userCoreIndex === null ? 'is-first-arrival' : ''}`}>
        <div className="arrival-intro">
        <div className="arrival-header">
          <h2 id="arrival-heading" className="arrival-title">
            {userCoreIndex === null ? '“That’s not how I meant to come across.”' : 'Change your birthday'}
          </h2>
          <div className="arrival-header-actions">
            <button
              type="button"
              className="drawer-close-btn"
              onClick={toggleTheme}
              aria-pressed={theme === 'light'}
              aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            </button>
            <button type="button" className="drawer-close-btn" onClick={onOpenSettings} aria-label="Settings" title="Settings">
              <Settings size={16} />
            </button>
          {userCoreIndex !== null && (
            <button
              type="button"
              className="drawer-close-btn"
              onClick={closeArrival}
              aria-label="Return to reading"
            >
              <X size={16} />
            </button>
          )}
          </div>
        </div>

        <p className="arrival-lead">
          {userCoreIndex === null
            ? 'Still thinking about that text? Try two ways it could sound, then decide whether to follow up. Your sign offers a symbolic perspective.'
            : 'Changing your date starts a new reading from Chapter 1.'}
        </p>
        </div>

        <div className="arrival-form">
        {sampleDate && <small className="arrival-note">Change the sample date to your birthday.</small>}
        <div className="date-select-row">
          <label className="field-group">
            <span className="field-label">Birth month</span>
            <select
              id="select-birth-month"
              className="field-select"
              value={birthMonth}
              onChange={(e) => {
                const nextM = Number(e.target.value);
                const nextDay = Math.min(birthDay, BIRTH_MONTHS[nextM - 1].days);
                setSampleDate(false);
                setCuspChoice(null);
                setBirthMonth(nextM);
                setBirthDay(nextDay);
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
              id="select-birth-day"
              className="field-select"
              value={Math.min(birthDay, maxDays)}
              onChange={(e) => {
                setSampleDate(false);
                setCuspChoice(null);
                setBirthDay(Number(e.target.value));
              }}
            >
              {Array.from({ length: maxDays }, (_, idx) => idx + 1).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        </div>

        {dateRes.isCusp && dateRes.cuspAlternateCoreIndex !== null && (
          <div className="cusp-alert">
            <span className="cusp-text">
              Your birthday falls near a sign change. If you know your birth sign, select it here.
            </span>
            <div className="cusp-toggle-row">
              {[dateRes.coreIndex, dateRes.cuspAlternateCoreIndex].map((ci) => {
                const s = ZODIAC_SIGNS[ci];
                return (
                  <button
                    key={ci}
                    type="button"
                    className={`cusp-pill ${selectedCoreIndex === ci ? 'is-selected' : ''}`}
                      aria-pressed={selectedCoreIndex === ci}
                    onClick={() => setCuspChoice(ci)}
                  >
                    <ZodiacGlyph signIndex={s.index} size={14} /> <span>{s.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <dl className="welcome-reading-preview">
          <div><dt>What I meant</dt><dd>{previewArch.core.name}</dd></div>
          <div><dt>How it sounded</dt><dd>{previewArch.exterior.name}</dd></div>
        </dl>
        <div data-replay={selectedCoreIndex} />
        <a href={JOURNAL_URL+'/signs/'+previewArch.core.name.toLowerCase()+'/'} className="welcome-sample-link">Read your sign portrait</a>
        <div className="welcome-cta-stack">
          <button
            id="btn-begin-reading"
            type="button"
            className="lens-btn welcome-primary-btn"
            onClick={() => beginStory(selectedCoreIndex, birthMonth, birthDay)}
          >
            <span>{userCoreIndex === null ? 'Explore my story' : 'Start a new reading'}</span>
            <ArrowRight size={15} />
          </button>

          {userCoreIndex === null && (
            <div className="arrival-secondary-actions">
            <button
              id="btn-preview-sample"
              type="button"
              className="welcome-sample-link"
              onClick={previewSampleStory}
            >
              Try a sample
            </button>
            <button type="button" className="welcome-sample-link" onClick={() => {
              previewSampleStory();
              setStoryStep(5, false, true);
            }}>
              Browse practical guides
            </button>
            </div>
          )}
        </div>
        <a href={JOURNAL_URL} className="welcome-sample-link">Read Venus in Drafts</a>
        <p className="arrival-note">Your reading stays in this browser. It’s a symbolic guide for reflection.</p>
        </div>
      </div>
    </div>
  );
}
