import { useEffect, useRef, useState } from 'react';
import { t } from '../locale';

interface ThemeOrbSwitchProps {
  id?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Celestial 3D Sliding-Orb Theme Toggle Switch
 * Smoothly shifts a sculpted 3D Moon/Sun sphere across a starry cosmos <-> sunlit sky capsule
 * with an expanding radial eclipse transition originating from the orb.
 */
export function ThemeOrbSwitch({ id, compact = false, className = '' }: ThemeOrbSwitchProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  );
  const [shifting, setShifting] = useState(false);
  const [, setLangTick] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);
  const pulseTimerRef = useRef<number>(0);

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    };
    const syncLang = () => setLangTick((n) => n + 1);
    window.addEventListener('astral-theme', syncTheme);
    window.addEventListener('astral-language', syncLang);
    return () => {
      window.removeEventListener('astral-theme', syncTheme);
      window.removeEventListener('astral-language', syncLang);
      window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const commitTheme = (next: 'light' | 'dark') => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('astral.theme', next); } catch { /* ignore */ }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = next === 'light' ? '#ebe7f5' : '#060914';
    setTheme(next);
    window.dispatchEvent(new Event('astral-theme'));
  };

  const handleToggle = () => {
    const next: 'light' | 'dark' = theme === 'light' ? 'dark' : 'light';
    const rect = btnRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
    const cy = rect ? rect.top + rect.height / 2 : 36;
    const maxR = Math.ceil(
      Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)),
    );
    document.documentElement.style.setProperty('--theme-x', `${cx}px`);
    document.documentElement.style.setProperty('--theme-y', `${cy}px`);
    document.documentElement.style.setProperty('--theme-r', `${maxR}px`);

    setShifting(false);
    window.clearTimeout(pulseTimerRef.current);
    requestAnimationFrame(() => {
      setShifting(true);
      pulseTimerRef.current = window.setTimeout(() => setShifting(false), 640);
    });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startVT = (document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    }).startViewTransition;

    if (typeof startVT === 'function' && !reduceMotion) {
      document.documentElement.classList.add('theme-transitioning');
      const vt = startVT.call(document, () => commitTheme(next));
      vt.finished.finally(() => {
        document.documentElement.classList.remove('theme-transitioning');
      });
    } else {
      commitTheme(next);
    }
  };

  const nextLabel = theme === 'light' ? t('Dark mode') : t('Light mode');

  return (
    <button
      ref={btnRef}
      type="button"
      id={id}
      role="switch"
      aria-checked={theme === 'light'}
      aria-label={nextLabel}
      title={nextLabel}
      className={`theme-orb-switch ${compact ? 'is-compact' : ''} ${shifting ? 'is-shifting' : ''} ${className}`.trim()}
      onClick={handleToggle}
    >
      <span className="orb-sky" aria-hidden="true">
        <span className="orb-stars"><i /><i /><i /></span>
        <span className="orb-clouds"><i /><i /></span>
      </span>
      <span className="orb-knob" aria-hidden="true">
        <span className="orb-crater c1" />
        <span className="orb-crater c2" />
        <span className="orb-crater c3" />
      </span>
    </button>
  );
}
