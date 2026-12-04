import { lazy, Suspense, useEffect, useState } from 'react';
import { SceneErrorBoundary } from './scene/SceneErrorBoundary';
import { useUniverseStore } from './store/useUniverseStore';
import { CosmicHud } from './ui/CosmicHud';

const CosmicCanvas = lazy(() => import('./scene/CosmicCanvas')
  .then(({ CosmicCanvas: Canvas }) => ({ default: Canvas })));

export function App() {
  const [sceneEnabled, setSceneEnabled] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneAttempt, setSceneAttempt] = useState(0);

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 767px)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => useUniverseStore.setState({
      qualityTier: narrow.matches ? 'balanced' : 'ultra',
      reducedMotion: motion.matches,
    });
    sync();
    narrow.addEventListener('change', sync);
    motion.addEventListener('change', sync);
    return () => {
      narrow.removeEventListener('change', sync);
      motion.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    // Let the reading controls paint before starting the WebGL renderer.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSceneEnabled(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <main className="universe-shell">
      <CosmicHud sceneFailed={sceneFailed} onRetryScene={() => {
        useUniverseStore.setState({ sceneReady: false, webglContextLost: false });
        setSceneFailed(false);
        setSceneAttempt((attempt) => attempt + 1);
      }} />
      {sceneEnabled && (
        <SceneErrorBoundary key={sceneAttempt} onFailure={() => setSceneFailed(true)}>
          <Suspense fallback={null}>
            <CosmicCanvas />
          </Suspense>
        </SceneErrorBoundary>
      )}
    </main>
  );
}

export default App;
