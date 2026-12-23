import { useEffect } from 'react';
import { FastForward } from 'lucide-react';
import { useUniverseStore } from '../store/useUniverseStore';

/**
 * 2.39:1 Letterbox Bars, Timed Editorial Subtitles & Persistent Skip Chip (`CinematicOverlay`)
 * Works cleanly across desktop, portrait phones, short landscape, and prefers-reduced-motion.
 */
export function CinematicOverlay() {
  const activeCinematic = useUniverseStore((s) => s.activeCinematic);
  const skipCinematic = useUniverseStore((s) => s.skipCinematic);

  useEffect(() => {
    if (!activeCinematic) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        skipCinematic();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCinematic, skipCinematic]);

  if (!activeCinematic) return null;

  const isTwoShot = activeCinematic.id === 'two_shot';

  return (
    <div
      className={`cinematic-overlay ${isTwoShot ? 'is-two-shot' : ''}`}
      role="region"
      aria-label="Cinematic sequence"
    >
      <div className="cinematic-bar is-top" aria-hidden="true" />
      <div className="cinematic-bar is-bottom" aria-hidden="true" />

      <div className="cinematic-controls hud-interactive">
        <button
          type="button"
          id="btn-skip-cinematic"
          className="hud-chip cinematic-skip-btn"
          onClick={skipCinematic}
        >
          <FastForward size={13} aria-hidden="true" />
          <span>{isTwoShot ? 'End conversation' : 'Skip scene'}</span>
        </button>
      </div>

      {!isTwoShot && (
        <div className="cinematic-caption-wrap" aria-live="polite">
          {activeCinematic.subline && (
            <span className="cinematic-subline">{activeCinematic.subline}</span>
          )}
          <p className="cinematic-caption">{activeCinematic.caption}</p>
        </div>
      )}
    </div>
  );
}
