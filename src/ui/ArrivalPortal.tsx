import { useState } from 'react';
import { ArrowRight, Settings, X } from 'lucide-react';
import { JOURNAL_URL } from '../config/app';
import { BIRTH_MONTHS } from '../framework/birthDate';
import { getOriginForElement } from '../framework/openChordStory';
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
  const setStoryStep = useUniverseStore((s) => s.setStoryStep);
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
  const previewOrigin = getOriginForElement(previewArch.core.element);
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
            {userCoreIndex === null ? <>Find your <em>four signs</em></> : 'Change your birthday'}
          </h2>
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
          {userCoreIndex === null
            ? 'Twenty minutes before midnight, an orbital acoustic bridge linking twelve worlds fractures between two partners. Enter your birthday to step into the deciding vote through your four-sign map.'
            : 'Changing your date starts a new reading from Chapter 1.'}
        </p>
        </div>

        <div className="arrival-form">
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
                    {s.glyph}{'\uFE0E'} {s.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <dl className="welcome-reading-preview">
          <div><dt>Inner drive</dt><dd>{previewArch.core.name}</dd></div>
          <div><dt>Outward style</dt><dd>{previewArch.exterior.name}</dd></div>
          <div className="welcome-origin-row">
            <dt>Origin · {previewOrigin.startClock}</dt>
            <dd>
              {previewOrigin.title} <span className="welcome-origin-artifact">· {previewOrigin.artifactName}</span>
            </dd>
          </div>
        </dl>

        <div className="welcome-cta-stack">
          <button
            id="btn-begin-reading"
            type="button"
            className="lens-btn is-primary welcome-primary-btn"
            onClick={() => beginStory(selectedCoreIndex, birthMonth, birthDay)}
          >
            <span>{userCoreIndex === null ? 'Start my reading' : 'Start a new reading'}</span>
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
              setStoryStep(5);
            }}>
              Browse practical guides
            </button>
            </div>
          )}
        </div>
        <a href={JOURNAL_URL} className="welcome-sample-link">Read the Astral IV Journal</a>
        <p className="arrival-note">Your reading stays in this browser. It’s a symbolic guide for reflection.</p>
        </div>
      </div>
    </div>
  );
}
