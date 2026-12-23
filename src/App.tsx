import { lazy, Suspense, useEffect, useState } from 'react';
import { SceneErrorBoundary } from './scene/SceneErrorBoundary';
import { useUniverseStore } from './store/useUniverseStore';
import { CosmicHud } from './ui/CosmicHud';
import type { DisplayMode } from './ui/DisplaySettings';

const CosmicCanvas = lazy(() => import('./scene/CosmicCanvas')
  .then(({ CosmicCanvas: Canvas }) => ({ default: Canvas })));
const DisplaySettings = lazy(() => import('./ui/DisplaySettings')
  .then(({ DisplaySettings: Settings }) => ({ default: Settings })));

function savedPreference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function savePreference(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Storage may be disabled. */ }
}

export function App() {
  const [sceneEnabled, setSceneEnabled] = useState(false);
  const [displayMode, setDisplayMode] = useState<DisplayMode>(() => {
    if (new URLSearchParams(window.location.search).get('mode') === 'reading') return 'reading';
    const saved = savedPreference('astral_iv_display');
    return saved === 'reading' || saved === 'detailed' ? saved : 'balanced';
  });
  const [reduceMotion, setReduceMotion] = useState(() => savedPreference('astral_iv_motion') === 'reduced');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneTimedOut, setSceneTimedOut] = useState(false);
  const [sceneAttempt, setSceneAttempt] = useState(0);
  const [softwareRenderer, setSoftwareRenderer] = useState(false);
  const [softwareAccepted, setSoftwareAccepted] = useState(false);
  const sceneReady = useUniverseStore((s) => s.sceneReady);
  const readingMode = displayMode === 'reading' || sceneTimedOut;
  const softwareDeferred = softwareRenderer && !softwareAccepted;

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => useUniverseStore.setState({
      qualityTier: displayMode === 'detailed' ? 'ultra' : 'balanced',
      reducedMotion: reduceMotion || motion.matches,
    });
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, [displayMode, reduceMotion]);

  useEffect(() => {
    if (readingMode) return;
    // Let the reading controls paint and settle interactively before starting WebGL compilation.
    let cancelled = false;
    let idleId: number | null = null;
    let timerId: number | null = null;
    const enable = () => {
      if (!cancelled) setSceneEnabled(true);
    };
    const rIC = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    }).requestIdleCallback;
    const frame = requestAnimationFrame(() => {
      if (typeof rIC === 'function') {
        idleId = rIC(enable, { timeout: 220 });
      } else {
        timerId = window.setTimeout(enable, 120);
      }
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (idleId !== null) (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(idleId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [readingMode]);

  useEffect(() => {
    if (!sceneEnabled || readingMode || sceneReady || sceneFailed || softwareDeferred) return;
    let timer: number | undefined;
    const checkVisibility = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => {
        const scene = useUniverseStore.getState();
        if (!scene.sceneReady && !scene.webglContextLost) setSceneTimedOut(true);
      }, 15000);
    };
    checkVisibility();
    document.addEventListener('visibilitychange', checkVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', checkVisibility);
    };
  }, [readingMode, sceneEnabled, sceneFailed, sceneReady, softwareDeferred]);

  function changeDisplay(next: DisplayMode) {
    savePreference('astral_iv_display', next);
    if (next === displayMode && !sceneFailed && !sceneTimedOut && !softwareDeferred) return;
    setDisplayMode(next);
    setSceneFailed(false);
    setSceneTimedOut(false);
    setSoftwareAccepted(true);
    if (next === 'reading' || readingMode || sceneFailed) {
      useUniverseStore.setState({ sceneReady: false, webglContextLost: false });
      setSceneAttempt((attempt) => attempt + 1);
    }
  }

  return (
    <main className="universe-shell">
      <CosmicHud sceneFailed={sceneFailed} readingMode={readingMode} sceneTimedOut={sceneTimedOut}
        softwareDeferred={softwareDeferred}
        onOpenSettings={() => setSettingsOpen(true)}
        onEnable3D={() => changeDisplay('balanced')}
        onRetryScene={() => {
          useUniverseStore.setState({ sceneReady: false, webglContextLost: false });
          setSceneFailed(false);
          setSoftwareAccepted(true);
          setSceneAttempt((attempt) => attempt + 1);
        }}
        onUseReadingMode={() => changeDisplay('reading')} />
      {sceneEnabled && !readingMode && (
        <SceneErrorBoundary key={sceneAttempt} onFailure={() => setSceneFailed(true)}>
          <Suspense fallback={null}>
            <CosmicCanvas softwareRenderer={softwareRenderer} softwareAccepted={softwareAccepted}
              onDetectSoftware={setSoftwareRenderer} />
          </Suspense>
        </SceneErrorBoundary>
      )}
      {settingsOpen && (
        <Suspense fallback={null}>
          <DisplaySettings displayMode={readingMode ? 'reading' : displayMode} reduceMotion={reduceMotion}
            onDisplayChange={changeDisplay} onMotionChange={(enabled) => {
              setReduceMotion(enabled);
              savePreference('astral_iv_motion', enabled ? 'reduced' : 'system');
            }} onClose={() => setSettingsOpen(false)} />
        </Suspense>
      )}
    </main>
  );
}

export default App;
