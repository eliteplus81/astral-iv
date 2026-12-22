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
  const status = unavailable ? '3D stopped. You can keep reading.'
    : sceneTimedOut ? '3D took too long to load. Reading mode is on.'
    : softwareDeferred ? 'Your device is using software graphics. Reading mode is ready.'
    : 'Loading the 3D scene…';

  const sceneStatus = (unavailable || sceneTimedOut || (!readingMode && !sceneReady)) && (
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
  );
  return (
    <>
      <StoryHud onOpenSettings={onOpenSettings} readingMode={readingMode} sceneStatus={sceneStatus} />
      {arrivalOpen && <ArrivalPortal onOpenSettings={onOpenSettings} />}
    </>
  );
}
