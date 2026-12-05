import { useUniverseStore } from '../store/useUniverseStore';
import { ArrivalPortal } from './ArrivalPortal';
import { StoryHud } from './StoryHud';

export function CosmicHud({
  sceneFailed, readingMode, sceneTimedOut, softwareDeferred,
  onEnable3D, onRetryScene, onUseReadingMode, onOpenSettings,
}: {
  sceneFailed: boolean;
  readingMode: boolean;
  softwareDeferred: boolean;
  sceneTimedOut: boolean;
  onEnable3D: () => void;
  onRetryScene: () => void;
  onUseReadingMode: () => void;
  onOpenSettings: () => void;
}) {
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const compareOpen = useUniverseStore((s) => s.compareOpen);
  const sceneReady = useUniverseStore((s) => s.sceneReady);
  const webglContextLost = useUniverseStore((s) => s.webglContextLost);
  const isInsidePlanet = useUniverseStore((s) => s.activeRealm.kind === 'planet');
  const unavailable = sceneFailed || webglContextLost;
  const status = unavailable ? '3D unavailable. Your reading is still available.'
    : sceneTimedOut ? '3D took too long to start. Reading mode is active.'
    : readingMode ? 'Reading mode.'
    : softwareDeferred ? 'Software graphics detected. Your reading is ready.'
    : 'Preparing the 3D scene…';

  return (
    <>
      {(!sceneReady || unavailable) && (
        <div className={isInsidePlanet ? 'scene-status is-in-realm' : 'scene-status'}>
          <span role="status">{status}</span>
          {unavailable && !arrivalOpen && !compareOpen && (
            <button type="button" onClick={onRetryScene}>Retry 3D</button>
          )}
          {(softwareDeferred || readingMode) && !unavailable && !arrivalOpen && !compareOpen && (
            <button type="button" onClick={onEnable3D}>Enable 3D</button>
          )}
          {!readingMode && !unavailable && !softwareDeferred && !arrivalOpen && !compareOpen && (
            <button type="button" onClick={onUseReadingMode}>Use reading mode</button>
          )}
        </div>
      )}
      <StoryHud onOpenSettings={onOpenSettings} />
      {arrivalOpen && <ArrivalPortal onOpenSettings={onOpenSettings} />}
    </>
  );
}
