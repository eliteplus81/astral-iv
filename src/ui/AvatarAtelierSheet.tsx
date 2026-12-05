import { Sparkles, X } from 'lucide-react';
import {
  AVATAR_STYLE_OPTIONS,
  BODY_FORM_OPTIONS,
  EYE_TONE_OPTIONS,
  GARMENT_PALETTES,
  HAIR_PRESETS,
  HERITAGE_OPTIONS,
  HERITAGE_PRESET_DEFAULTS,
  SKIN_PRESETS,
  type CrownStyleId,
  type GarmentStyleId,
  type HairStyleId,
} from '../avatar/avatarConfig';
import { useUniverseStore } from '../store/useUniverseStore';
import { useModalFocus } from './useModalFocus';

const HAIR_STYLE_LABELS: readonly { id: HairStyleId; label: string }[] = [
  { id: 'flowing', label: 'Natural' },
  { id: 'swept', label: 'Swept' },
  { id: 'coils', label: 'Coils' },
  { id: 'bob', label: 'Bob' },
  { id: 'braids', label: 'Braids' },
];

const GARMENT_STYLE_LABELS: readonly { id: GarmentStyleId; label: string }[] = [
  { id: 'tunic', label: 'Tailored' },
  { id: 'mantle', label: 'Mantle' },
  { id: 'cloak', label: 'Cloak' },
];

const CROWN_OPTIONS: readonly { id: CrownStyleId; label: string }[] = [
  { id: 'none', label: 'Natural' },
  { id: 'halo', label: 'Astrolabe' },
  { id: 'crescent', label: 'Crescent' },
  { id: 'prism', label: 'Prism' },
];

/**
 * Interactive Avatar Studio Drawer
 * Frames a front-3/4 portrait of the live PBR Traveler so skin, heritage, hair, eyes,
 * clothing, and optional celestial accessories update in real time.
 */
export function AvatarAtelierSheet() {
  const atelierOpen = useUniverseStore((s) => s.atelierOpen);
  const avatar = useUniverseStore((s) => s.avatar);
  const updateAvatar = useUniverseStore((s) => s.updateAvatar);
  const closeAtelier = useUniverseStore((s) => s.closeAtelier);

  const sheetRef = useModalFocus<HTMLElement>(atelierOpen, closeAtelier, '#btn-avatar-studio');

  if (!atelierOpen) return null;

  return (
    <aside
      ref={sheetRef}
      tabIndex={-1}
      className="story-reading-sheet atelier-sheet hud-interactive"
      role="dialog"
      aria-modal="true"
      aria-label="Avatar Studio"
    >
      <div className="drawer-head">
        <div>
          <div className="drawer-eyebrow">Traveler Studio · Drag to Inspect 360°</div>
          <h2 className="drawer-title">Customize Avatar</h2>
          <div className="drawer-subline">Live PBR skin, hair, tailored textiles &amp; optional aura</div>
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
          {/* Style & Body Form */}
          <section className="manual-block">
            <div className="block-label">Form &amp; Render Style</div>
            <div className="atelier-pill-row">
              {BODY_FORM_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`atelier-chip ${avatar.bodyForm === opt.id ? 'is-selected' : ''}`}
                  onClick={() => updateAvatar({ bodyForm: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
              {AVATAR_STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`atelier-chip ${avatar.avatarStyle === opt.id ? 'is-selected' : ''}`}
                  onClick={() => updateAvatar({ avatarStyle: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Facial Anthropometry / Heritage Morphs */}
          <section className="manual-block">
            <div className="block-label">Facial Features &amp; Heritage</div>
            <div className="atelier-pill-row">
              {HERITAGE_OPTIONS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`atelier-chip ${avatar.heritage === h.id ? 'is-selected' : ''}`}
                  onClick={() => {
                    const def = HERITAGE_PRESET_DEFAULTS[h.id];
                    updateAvatar({
                      heritage: h.id,
                      skinTone: def.skinTone,
                      hairColor: def.hairColor,
                      hairStyle: def.hairStyle,
                      eyeTone: def.eyeTone,
                    });
                  }}
                >
                  {h.short}
                </button>
              ))}
            </div>
          </section>

          {/* Skin Tone */}
          <section className="manual-block">
            <div className="block-label">Skin Tone</div>
            <div className="atelier-swatch-row">
              {SKIN_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`atelier-swatch ${avatar.skinTone === p.hex ? 'is-selected' : ''}`}
                  style={{ backgroundColor: p.hex }}
                  title={p.label}
                  aria-label={p.label}
                  onClick={() => updateAvatar({ skinTone: p.hex, skinCelestialSheen: p.sheen > 0.4 ? 0.35 : 0.04 })}
                />
              ))}
            </div>
          </section>

          {/* Hair Style & Color */}
          <section className="manual-block">
            <div className="block-label">Hairstyle &amp; Color</div>
            <div className="atelier-pill-row" style={{ marginBottom: 10 }}>
              {HAIR_STYLE_LABELS.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  className={`atelier-chip ${avatar.hairStyle === hs.id ? 'is-selected' : ''}`}
                  onClick={() => updateAvatar({ hairStyle: hs.id })}
                >
                  {hs.label}
                </button>
              ))}
            </div>
            <div className="atelier-swatch-row">
              {HAIR_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className={`atelier-swatch ${avatar.hairColor === p.hex ? 'is-selected' : ''}`}
                  style={{ backgroundColor: p.hex }}
                  title={p.label}
                  aria-label={p.label}
                  onClick={() => updateAvatar({ hairColor: p.hex })}
                />
              ))}
            </div>
          </section>

          {/* Eyes */}
          <section className="manual-block">
            <div className="block-label">Eyes</div>
            <div className="atelier-pill-row">
              {EYE_TONE_OPTIONS.map((eye) => (
                <button
                  key={eye.id}
                  type="button"
                  className={`atelier-chip ${avatar.eyeTone === eye.id ? 'is-selected' : ''}`}
                  onClick={() => updateAvatar({ eyeTone: eye.id })}
                >
                  <span className="atelier-dot" style={{ backgroundColor: eye.hex }} />
                  {eye.label}
                </button>
              ))}
            </div>
          </section>

          {/* Attire */}
          <section className="manual-block">
            <div className="block-label">Attire &amp; Palette</div>
            <div className="atelier-pill-row" style={{ marginBottom: 10 }}>
              {GARMENT_STYLE_LABELS.map((gs) => (
                <button
                  key={gs.id}
                  type="button"
                  className={`atelier-chip ${avatar.garmentStyle === gs.id ? 'is-selected' : ''}`}
                  onClick={() => updateAvatar({ garmentStyle: gs.id })}
                >
                  {gs.label}
                </button>
              ))}
            </div>
            <div className="atelier-swatch-row">
              {GARMENT_PALETTES.map((gp) => (
                <button
                  key={gp.label}
                  type="button"
                  className={`atelier-swatch ${avatar.garmentPrimary === gp.primary ? 'is-selected' : ''}`}
                  style={{
                    background: `linear-gradient(135deg, ${gp.primary} 55%, ${gp.secondary} 100%)`,
                  }}
                  title={gp.label}
                  aria-label={gp.label}
                  onClick={() =>
                    updateAvatar({ garmentPrimary: gp.primary, garmentSecondary: gp.secondary })
                  }
                />
              ))}
            </div>
          </section>

          {/* Optional Celestial Accents */}
          <section className="manual-block">
            <div className="block-label">
              <Sparkles size={12} style={{ display: 'inline', marginRight: 5 }} />
              Optional Celestial Accents
            </div>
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
                Silk Ribbons: {avatar.showRibbons ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                className={`atelier-chip ${avatar.showOrbitMoons ? 'is-selected' : ''}`}
                onClick={() => updateAvatar({ showOrbitMoons: !avatar.showOrbitMoons })}
              >
                Orbit Moons: {avatar.showOrbitMoons ? 'On' : 'Off'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </aside>
  );
}
