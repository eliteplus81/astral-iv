import { useState } from 'react';
import { ArrowRight, Settings, X } from 'lucide-react';
import { APP_CONFIG } from '../config/app';
import { BIRTH_MONTHS } from '../framework/birthDate';
import { getArchetypeByCore, resolveBirthDateToCore, ZODIAC_SIGNS } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';

import { useModalFocus } from './useModalFocus';

/**
 * Pure Single-Purpose Welcome Screen (Zero Configuration Clutter)
 * One human question (Birthday Month & Day) -> Begins the 5-chapter guided cosmic reading.
 */
export function ArrivalPortal({ onOpenSettings }: { onOpenSettings: () => void }) {
  const committedMonth = useUniverseStore((s) => s.birthMonth);
  const committedDay = useUniverseStore((s) => s.birthDay);
  const userCoreIndex = useUniverseStore((s) => s.userCoreIndex);

  const beginStory = useUniverseStore((s) => s.beginStory);
  const previewSampleStory = useUniverseStore((s) => s.previewSampleStory);
  const closeArrival = useUniverseStore((s) => s.closeArrival);

  const [birthMonth, setBirthMonth] = useState(committedMonth);
  const [birthDay, setBirthDay] = useState(committedDay);
  const [cuspChoice, setCuspChoice] = useState(userCoreIndex);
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
      <div className="arrival-card story-welcome-card">
        <div className="arrival-header">
          <div>
            <div className="arrival-eyebrow">{APP_CONFIG.name}</div>
            <h2 id="arrival-heading" className="arrival-title">
              Why One Sign Never Tells Your Whole Story
            </h2>
          </div>
          <div className="arrival-header-actions">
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
          Traditional horoscopes reduce you to a single label. Enter your birthday to glide across
          the <strong>4 connected worlds</strong> that shape what drives you privately, how people
          genuinely experience you outwardly, and what keeps your judgment grounded.
        </p>

        <div className="date-select-row">
          <label className="field-group">
            <span className="field-label">Birth Month</span>
            <select
              id="select-birth-month"
              className="field-select"
              value={birthMonth}
              onChange={(e) => {
                const nextM = Number(e.target.value);
                const nextDay = Math.min(birthDay, BIRTH_MONTHS[nextM - 1].days);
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
              <strong>Boundary date:</strong> Because solar transitions shift slightly by year,
              choose the sign that fits your birthday:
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
                    {s.glyph}{'\uFE0E'} {s.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="welcome-whisper-preview">
          <span>
            {previewArch.core.glyph}{'\uFE0E'} {previewArch.core.name} Inner Engine →{' '}
            <strong>
              {previewArch.exterior.glyph}{'\uFE0E'} {previewArch.exterior.name} Outward Style
            </strong>
          </span>
          <span className="welcome-whisper-sub">
            Outward Gift: {previewArch.exterior.sells}
          </span>
        </div>

        <div className="welcome-cta-stack">
          <button
            id="btn-begin-reading"
            type="button"
            className="lens-btn is-primary welcome-primary-btn"
            onClick={() => beginStory(selectedCoreIndex, birthMonth, birthDay)}
          >
            <span>Begin My Reading</span>
            <ArrowRight size={15} />
          </button>

          {userCoreIndex === null && (
            <button
              id="btn-preview-sample"
              type="button"
              className="welcome-sample-link"
              onClick={previewSampleStory}
            >
              Just curious? Preview a sample reading →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
