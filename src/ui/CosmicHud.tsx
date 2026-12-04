import { useUniverseStore } from '../store/useUniverseStore';
import { ArrivalPortal } from './ArrivalPortal';
import { StoryHud } from './StoryHud';

export function CosmicHud({ sceneFailed, onRetryScene }: {
  sceneFailed: boolean;
  onRetryScene: () => void;
}) {
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const compareOpen = useUniverseStore((s) => s.compareOpen);
  const sceneReady = useUniverseStore((s) => s.sceneReady);
  const webglContextLost = useUniverseStore((s) => s.webglContextLost);
  const unavailable = sceneFailed || webglContextLost;

  return (
    <>
      {(!sceneReady || unavailable) && (
        <div className="scene-status">
          <span role="status">
            {unavailable ? '3D unavailable. Your reading is still available.' : 'Preparing the 3D scene…'}
          </span>
          {unavailable && !arrivalOpen && !compareOpen && (
            <button type="button" onClick={onRetryScene}>Retry 3D</button>
          )}
        </div>
      )}
      <StoryHud />
      {arrivalOpen && <ArrivalPortal />}
    </>
  );
}
