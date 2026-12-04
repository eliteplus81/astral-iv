import { getArchetypeByCore, ZODIAC_SIGNS } from '../framework/zodiac';
import { getOperatingManualByExterior } from '../framework/operatingManual';
import type { CircleMember } from '../circle/circleEngine';

export interface SnapshotCardOptions {
  glCanvas: HTMLCanvasElement | null;
  selfCoreIndex: number;
  shareToken: string;
  companion?: CircleMember | null;
  teamCount?: number;
}

/**
 * Ethereal Constellation Snapshot Card Exporter (Blueprint Safeguard #16)
 * Composites a freshly-drawn WebGL frame (zero blank PNG trap!) with a crisp
 * editorial 12-Sign geometric wheel, confirmed Exterior proposition, governing directive,
 * and compact privacy-safe Traveler Beacon token onto a high-DPI 1080x1440 PNG.
 */
export function renderConstellationCardDataUrl(opts: SnapshotCardOptions): string {
  const W = 1080;
  const H = 1440;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  if (!ctx) return '';

  const selfArch = getArchetypeByCore(opts.selfCoreIndex);
  const ext = selfArch.exterior;
  const manual = getOperatingManualByExterior(ext.index);
  const compArch = opts.companion ? getArchetypeByCore(opts.companion.coreIndex) : null;

  // 1. Deep Ethereal Abyssal Velvet Void Base
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.34, 40, W * 0.5, H * 0.48, H * 0.85);
  bg.addColorStop(0, '#0a2b31');
  bg.addColorStop(0.55, '#041316');
  bg.addColorStop(1, '#02090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Composite Live 3D WebGL Frame (center-cropped cleanly into upper editorial window)
  if (opts.glCanvas && opts.glCanvas.width > 0 && opts.glCanvas.height > 0) {
    try {
      const cw = opts.glCanvas.width;
      const ch = opts.glCanvas.height;
      const targetAspect = W / (H * 0.62);
      const srcAspect = cw / ch;
      let sx = 0,
        sy = 0,
        sw = cw,
        sh = ch;
      if (srcAspect > targetAspect) {
        sw = ch * targetAspect;
        sx = (cw - sw) * 0.5;
      } else {
        sh = cw / targetAspect;
        sy = (ch - sh) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.drawImage(opts.glCanvas, sx, sy, sw, sh, 0, 0, W, H * 0.62);
      ctx.restore();
    } catch {
      // Fallback gracefully to procedural astral backdrop
    }
  }

  // 3. Ethereal Luminous Fog Gradient Transition into Editorial Lower Card
  const veil = ctx.createLinearGradient(0, H * 0.30, 0, H * 0.62);
  veil.addColorStop(0, 'rgba(4, 19, 22, 0.0)');
  veil.addColorStop(0.55, 'rgba(4, 19, 22, 0.76)');
  veil.addColorStop(1, 'rgba(4, 19, 22, 0.98)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, H * 0.28, W, H * 0.72);

  // Soft outer luminous hairline frame
  ctx.strokeStyle = 'rgba(240, 255, 249, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(36, 36, W - 72, H - 72, 42);
  ctx.stroke();

  // Top Header Wordmark
  ctx.fillStyle = '#F2FBF9';
  ctx.font = '500 34px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.fillText('A S T R A L   I V', 82, 108);

  ctx.fillStyle = ext.visual.secondaryColor;
  ctx.font = '600 18px ui-monospace, monospace';
  ctx.textAlign = 'right';
  const modeLabel = compArch
    ? 'DUAL CONSTELLATION'
    : opts.teamCount && opts.teamCount > 1
      ? `TEAM CONSTELLATION · ${opts.teamCount + 1}`
      : 'FOUR-SIGN ARCHITECTURE';
  ctx.fillText(modeLabel, W - 82, 106);

  // 4. Crisp Ethereal 12-Sign Geometric Wheel Diagram (top-right floating emblem)
  const cx = W - 210;
  const cy = 285;
  const wr = 112;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 16, 20, 0.62)';
  ctx.strokeStyle = 'rgba(240, 255, 249, 0.20)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, wr + 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(229, 193, 88, 0.32)';
  ctx.beginPath();
  ctx.arc(cx, cy, wr, 0, Math.PI * 2);
  ctx.stroke();

  const pt = (idx: number) => {
    const a = (idx / 12) * Math.PI * 2 - Math.PI * 0.5;
    return [cx + Math.cos(a) * wr, cy + Math.sin(a) * wr];
  };

  // Draw self +120° Core -> Exterior arc & ±90° internal lines
  const pCore = pt(selfArch.core.index);
  const pExt = pt(selfArch.exterior.index);
  const pInt0 = pt(selfArch.internals[0].index);
  const pInt1 = pt(selfArch.internals[1].index);

  ctx.strokeStyle = '#38FFD6';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(pCore[0], pCore[1]);
  ctx.lineTo(pInt0[0], pInt0[1]);
  ctx.moveTo(pCore[0], pCore[1]);
  ctx.lineTo(pInt1[0], pInt1[1]);
  ctx.stroke();

  ctx.strokeStyle = '#FFE46B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pCore[0], pCore[1]);
  ctx.quadraticCurveTo(cx, cy, pExt[0], pExt[1]);
  ctx.stroke();

  if (compArch) {
    const cCore = pt(compArch.core.index);
    const cExt = pt(compArch.exterior.index);
    ctx.strokeStyle = '#FF5C8A';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(pExt[0], pExt[1]);
    ctx.lineTo(cExt[0], cExt[1]);
    ctx.moveTo(cCore[0], cCore[1]);
    ctx.quadraticCurveTo(cx, cy, cExt[0], cExt[1]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ZODIAC_SIGNS.forEach((s) => {
    const [x, y] = pt(s.index);
    const isExt = s.index === selfArch.exterior.index;
    const isCore = s.index === selfArch.core.index;
    const isInt = selfArch.internals.some((i) => i.index === s.index);
    const isCompExt = compArch && s.index === compArch.exterior.index;
    ctx.fillStyle = isExt
      ? ext.visual.secondaryColor
      : isCore
        ? '#FFE46B'
        : isCompExt
          ? '#FF5C8A'
          : isInt
            ? '#38FFD6'
            : 'rgba(242, 251, 249, 0.30)';
    ctx.beginPath();
    ctx.arc(x, y, isExt || isCore || isCompExt ? 7.5 : isInt ? 5.5 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // 5. Lower Editorial Architecture Block (calibrated for up to 3 wrapped directive lines above footer)
  let y = H * 0.565;
  ctx.textAlign = 'left';

  ctx.fillStyle = ext.visual.secondaryColor;
  ctx.font = '600 20px ui-monospace, monospace';
  ctx.fillText(
    `${ext.modality.toUpperCase()} ${ext.element.toUpperCase()} EXTERIOR  ·  +120° FORWARD LEAP`,
    82,
    y,
  );
  y += 70;

  ctx.fillStyle = '#F2FBF9';
  ctx.font = '500 70px Georgia, "Times New Roman", serif';
  ctx.fillText(
    compArch
      ? `${ext.name}  ×  ${compArch.exterior.name}`
      : `${ext.glyph}\uFE0E ${ext.name} Exterior`,
    82,
    y,
  );
  y += 44;

  ctx.fillStyle = 'rgba(226, 244, 240, 0.80)';
  ctx.font = '400 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    compArch && opts.companion
      ? `You (${selfArch.core.name} Core)  ↔  ${opts.companion.name} (${compArch.core.name} Core)`
      : `${selfArch.core.name} Core  ·  ${selfArch.internals[0].name} & ${selfArch.internals[1].name} Internals (±90°)`,
    82,
    y,
  );
  y += 46;

  // Sells Glass Panel
  ctx.fillStyle = 'rgba(242, 251, 249, 0.06)';
  ctx.strokeStyle = 'rgba(240, 255, 249, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(82, y, W - 164, 138, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(190, 224, 219, 0.68)';
  ctx.font = '600 17px ui-monospace, monospace';
  ctx.fillText('WHAT THIS EXTERIOR SELLS', 112, y + 36);

  ctx.fillStyle = ext.visual.secondaryColor;
  ctx.font = '600 33px system-ui, -apple-system, sans-serif';
  ctx.fillText(ext.sells, 112, y + 80);

  ctx.fillStyle = 'rgba(232, 247, 244, 0.84)';
  ctx.font = 'italic 25px Georgia, "Times New Roman", serif';
  ctx.fillText(`“${ext.proposition}”`, 112, y + 118);
  y += 178;

  // Governing Directive (wrapped cleanly with guaranteed margin above footer)
  ctx.fillStyle = 'rgba(190, 224, 219, 0.65)';
  ctx.font = '600 17px ui-monospace, monospace';
  ctx.fillText('GOVERNING DIRECTIVE', 82, y);
  y += 36;

  ctx.fillStyle = '#F2FBF9';
  ctx.font = 'italic 29px Georgia, "Times New Roman", serif';
  const words = `“${manual.governingDirective}”`.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > W - 164) {
      ctx.fillText(line, 82, y);
      line = word;
      y += 38;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 82, y);

  // Footer Privacy-Safe Beacon Token
  const footY = H - 78;
  ctx.strokeStyle = 'rgba(240, 255, 249, 0.14)';
  ctx.beginPath();
  ctx.moveTo(82, footY - 38);
  ctx.lineTo(W - 82, footY - 38);
  ctx.stroke();

  ctx.fillStyle = 'rgba(190, 224, 219, 0.62)';
  ctx.font = '500 18px ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FOUR-SIGN ZODIAC ARCHETYPE FRAMEWORK', 82, footY);

  ctx.fillStyle = '#FFE46B';
  ctx.font = '600 22px ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`BEACON: ${opts.shareToken}`, W - 82, footY);

  return out.toDataURL('image/png');
}
