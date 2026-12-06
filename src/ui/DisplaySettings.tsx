import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { COSMOS_THEMES, type CosmosSettings } from '../framework/cosmosConfig';
import { useUniverseStore } from '../store/useUniverseStore';

export type DisplayMode = 'balanced' | 'detailed' | 'reading';

export function DisplaySettings({
  displayMode, reduceMotion, onDisplayChange, onMotionChange, onClose,
}: {
  displayMode: DisplayMode;
  reduceMotion: boolean;
  onDisplayChange: (mode: DisplayMode) => void;
  onMotionChange: (enabled: boolean) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cosmos = useUniverseStore((state) => state.cosmos);
  const updateCosmos = useUniverseStore((state) => state.updateCosmos);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className="display-settings" aria-labelledby="display-settings-title" onClose={onClose}>
      <div className="display-settings-header">
        <h2 id="display-settings-title">Settings</h2>
        <button type="button" className="drawer-close-btn" aria-label="Close settings"
          onClick={() => dialogRef.current?.close()}>
          <X size={16} />
        </button>
      </div>
      <label className="field-group">
        <span className="field-label">Graphics</span>
        <select className="field-select" value={displayMode}
          onChange={(event) => onDisplayChange(event.currentTarget.value as DisplayMode)}>
          <option value="balanced">Balanced 3D</option>
          <option value="detailed">Detailed 3D</option>
          <option value="reading">Reading mode (no 3D)</option>
        </select>
      </label>
      <label className="display-settings-check">
        <input type="checkbox" checked={reduceMotion} onChange={(event) => onMotionChange(event.currentTarget.checked)} />
        Reduce motion
      </label>
      <details>
        <summary>Space appearance</summary>
        <div className="display-settings-options">
          <label className="field-group">
            <span className="field-label">Sky</span>
            <select className="field-select" value={cosmos.themeId} onChange={(event) =>
              updateCosmos({ themeId: event.currentTarget.value as CosmosSettings['themeId'] })}>
              {COSMOS_THEMES.map((theme) => <option key={theme.id} value={theme.id}>{theme.label}</option>)}
            </select>
          </label>
          <label className="field-group">
            <span className="field-label">Planet labels</span>
            <select className="field-select" value={cosmos.labelMode} onChange={(event) =>
              updateCosmos({ labelMode: event.currentTarget.value as CosmosSettings['labelMode'] })}>
              <option value="roles">Worlds in your reading</option>
              <option value="all">All planets</option>
              <option value="off">Off</option>
            </select>
          </label>
          <label className="display-settings-check">
            <input type="checkbox" checked={cosmos.showOrbitGuides} onChange={(event) =>
              updateCosmos({ showOrbitGuides: event.currentTarget.checked })} />
            Orbit guides
          </label>
        </div>
      </details>
    </dialog>
  );
}
