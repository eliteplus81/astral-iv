import { useState } from 'react';
import { X } from 'lucide-react';
import {
  BODY_FORM_OPTIONS,
  GARMENT_PALETTES,
  HAIR_PRESETS,
  MIXAMO_DIVERSE_PRESETS,
  SKIN_PRESETS,
  type CrownStyleId,
} from '../avatar/avatarConfig';
import { useUniverseStore } from '../store/useUniverseStore';
import { useModalFocus } from './useModalFocus';
import { useSheetDismiss } from './useSwipeGesture';

const CROWN_OPTIONS: readonly { id: CrownStyleId; label: string }[] = [
  { id: 'none', label: 'Natural' },
  { id: 'halo', label: 'Astrolabe' },
  { id: 'crescent', label: 'Crescent' },
  { id: 'prism', label: 'Prism' },
];

/**
 * Interactive Mixamo Avatar Studio Drawer
 * Frames a front-3/4 portrait of the live motion-captured Mixamo Traveler so
 * heritage preset, body form, melanin-calibrated skin tone, hair color,
 * civic wardrobe, and optional accessories update in real time.
 */
export function AvatarAtelierSheet({ readingMode = false }: { readingMode?: boolean } = {}) {
  const atelierOpen = useUniverseStore((s) => s.atelierOpen);
  const avatar = useUniverseStore((s) => s.avatar);
  const updateAvatar = useUniverseStore((s) => s.updateAvatar);
  const closeAtelier = useUniverseStore((s) => s.closeAtelier);

  const sheetRef = useModalFocus<HTMLElement>(atelierOpen, closeAtelier, '#btn-avatar-studio');
  const [handleEl, setHandleEl] = useState<HTMLDivElement | null>(null);
  const { sheetY, isDismissing } = useSheetDismiss(handleEl, closeAtelier);

  if (!atelierOpen) return null;

  return (
    <aside
      ref={sheetRef}
      tabIndex={-1}
      className={`story-reading-sheet atelier-sheet hud-interactive ${isDismissing ? 'is-dismissing' : ''}`}
      style={sheetY > 0 ? { transform: `translate3d(0, ${sheetY}px, 0)` } : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Avatar Studio"
    >
      <div ref={setHandleEl} className="sheet-grab-handle" aria-hidden="true"><span /></div>
      <div className="drawer-head">
        <div>
          <h2 className="drawer-title">Avatar studio</h2>
          <div className="drawer-subline">{readingMode ? 'Choose your traveler’s appearance here. Switch to 3D in Settings to see the result.' : 'Drag the scene to see your traveler from any angle.'}</div>
        </div>
        <button
          type="button"
          id="btn-atelier-close"
          className="drawer-close-btn"
          onClick={closeAtelier}
          aria-label="Close Avatar Studio"
        >
          <X size={16} />
        </button>
      </div>

      <div className="drawer-scroll">
        <div className="drawer-section-stack">
          {/* Body Form */}
          <section className="manual-block">
            <div className="block-label">Body form</div>
            <div className="atelier-pill-row">
              {BODY_FORM_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  id={`btn-avatar-form-${opt.id}`}
                  type="button"
                  className={`atelier-chip ${avatar.bodyForm === opt.id ? 'is-selected' : ''}`}
                  onClick={() => updateAvatar({ avatarStyle: 'mixamo', bodyForm: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Diverse Mixamo Traveler Presets */}
          <section className="manual-block">
            <div className="block-label">Traveler heritage</div>
            <div className="atelier-pill-row">
              {MIXAMO_DIVERSE_PRESETS.map((preset) => {
                const personaName =
                  avatar.bodyForm === 'masculine' ? preset.masculineName : preset.feminineName;
                return (
                  <button
                    key={preset.heritage}
                    id={`btn-avatar-heritage-${preset.heritage}`}
                    type="button"
                    className={`atelier-chip ${avatar.heritage === preset.heritage ? 'is-selected' : ''}`}
                    title={`${personaName} · ${preset.label}`}
                    onClick={() =>
                      updateAvatar({
                        avatarStyle: 'mixamo',
                        heritage: preset.heritage,
                        skinTone: preset.skinTone,
                        hairColor: preset.hairColor,
                        hairStyle: preset.hairStyle,
                        eyeTone: preset.eyeTone,
                        garmentPrimary: preset.garmentPrimary,
                        garmentSecondary: preset.garmentSecondary,
                        trimFinish: preset.trimFinish,
                      })
                    }
                  >
                    <span
                      className="atelier-dot"
                      style={{ backgroundColor: preset.skinTone }}
                      aria-hidden="true"
                    />
                    {personaName} · {preset.short}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Melanin-Calibrated Skin Tone */}
          <section className="manual-block">
            <div className="block-label">Skin tone</div>
            <div className="atelier-swatch-row">
              {SKIN_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`atelier-swatch ${avatar.skinTone.toLowerCase() === p.hex.toLowerCase() ? 'is-selected' : ''}`}
                  style={{ backgroundColor: p.hex }}
                  title={p.label}
                  aria-label={p.label}
                  onClick={() =>
                    updateAvatar({
                      avatarStyle: 'mixamo',
                      skinTone: p.hex,
                      skinCelestialSheen: p.sheen,
                    })
                  }
                />
              ))}
            </div>
          </section>

          {/* Natural Hair Tone */}
          <section className="manual-block">
            <div className="block-label">Hair color</div>
            <div className="atelier-swatch-row">
              {HAIR_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`atelier-swatch ${avatar.hairColor.toLowerCase() === p.hex.toLowerCase() ? 'is-selected' : ''}`}
                  style={{ backgroundColor: p.hex }}
                  title={p.label}
                  aria-label={p.label}
                  onClick={() => updateAvatar({ avatarStyle: 'mixamo', hairColor: p.hex })}
                />
              ))}
            </div>
          </section>

          {/* Civic & Expedition Wardrobe */}
          <section className="manual-block">
            <div className="block-label">Wardrobe palette</div>
            <div className="atelier-swatch-row">
              {GARMENT_PALETTES.map((gp) => (
                <button
                  key={gp.label}
                  type="button"
                  className={`atelier-swatch ${avatar.garmentPrimary.toLowerCase() === gp.primary.toLowerCase() ? 'is-selected' : ''}`}
                  style={{
                    background: `linear-gradient(135deg, ${gp.primary} 55%, ${gp.secondary} 100%)`,
                  }}
                  title={gp.label}
                  aria-label={gp.label}
                  onClick={() =>
                    updateAvatar({
                      avatarStyle: 'mixamo',
                      garmentPrimary: gp.primary,
                      garmentSecondary: gp.secondary,
                    })
                  }
                />
              ))}
            </div>
          </section>

          {/* Accessories */}
          <section className="manual-block">
            <div className="block-label">Accessories</div>
            <div className="atelier-pill-row" style={{ marginBottom: 10 }}>
              {CROWN_OPTIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`atelier-chip ${avatar.crownStyle === c.id ? 'is-selected' : ''}`}
                  onClick={() => updateAvatar({ crownStyle: c.id })}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="atelier-pill-row">
              <button
                type="button"
                className={`atelier-chip ${avatar.showRibbons ? 'is-selected' : ''}`}
                onClick={() => updateAvatar({ showRibbons: !avatar.showRibbons })}
              >
                Ribbons {avatar.showRibbons ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                className={`atelier-chip ${avatar.showOrbitMoons ? 'is-selected' : ''}`}
                onClick={() => updateAvatar({ showOrbitMoons: !avatar.showOrbitMoons })}
              >
                Orbiting moons {avatar.showOrbitMoons ? 'On' : 'Off'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </aside>
  );
}
