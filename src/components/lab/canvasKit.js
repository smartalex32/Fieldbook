/**
 * Pure Canvas 2D drawing primitives modeled on the landing page benchtop plots.
 * Colors come from LabCanvas as resolved theme tokens.
 */
export const MONO_FONT = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
export const SANS_FONT = '"Manrope Variable", Manrope, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export function crisp(value) {
  return Math.round(value) + 0.5;
}

export function setMonoFont(ctx, size, weight = 500) {
  ctx.font = `${weight} ${size}px ${MONO_FONT}`;
}

export function haloLabel(ctx, colors, text, x, y, {
  align = 'center',
  baseline = 'alphabetic',
  color = colors.muted,
  size = 10.5,
  weight = 500,
  haloWidth = 4,
  mono = true,
} = {}) {
  ctx.font = `${weight} ${size}px ${mono ? MONO_FONT : SANS_FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = 'round';
  ctx.lineWidth = haloWidth;
  ctx.strokeStyle = colors.surface;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function graticule(ctx, colors, width, height, originX, originY, spacing, highlight = []) {
  ctx.lineWidth = 1;
  ctx.strokeStyle = colors.grid;
  ctx.beginPath();
  const first = originX - Math.floor(originX / spacing) * spacing;
  for (let x = first; x <= width; x += spacing) {
    ctx.moveTo(crisp(x), 0);
    ctx.lineTo(crisp(x), height);
  }
  const top = originY - Math.floor(originY / spacing) * spacing;
  for (let y = top; y <= height; y += spacing) {
    ctx.moveTo(0, crisp(y));
    ctx.lineTo(width, crisp(y));
  }
  ctx.stroke();
  if (!highlight.length) return;
  ctx.strokeStyle = colors.axis;
  ctx.beginPath();
  highlight.forEach(([x1, y1, x2, y2]) => {
    ctx.moveTo(crisp(x1), crisp(y1));
    ctx.lineTo(crisp(x2), crisp(y2));
  });
  ctx.stroke();
}

export function arrowhead(ctx, x, y, angle, size = 6) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - size * Math.cos(angle - 0.45), y - size * Math.sin(angle - 0.45));
  ctx.lineTo(x - size * Math.cos(angle + 0.45), y - size * Math.sin(angle + 0.45));
  ctx.closePath();
  ctx.fill();
}

export function drawVector(ctx, colors, x1, y1, x2, y2, {
  color = colors.wave,
  width = 2,
  headSize = 7,
  label,
  labelDx = 0,
  labelDy = -6,
  align = 'center',
  dashed = false,
} = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const angle = Math.atan2(dy, dx);
  const stopX = x2 - (headSize * 0.65) * Math.cos(angle);
  const stopY = y2 - (headSize * 0.65) * Math.sin(angle);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(stopX, stopY);
  ctx.stroke();
  ctx.setLineDash([]);
  arrowhead(ctx, x2, y2, angle, headSize);
  ctx.restore();
  if (label) {
    haloLabel(ctx, colors, label, x2 + labelDx, y2 + labelDy, { align, color, size: 10.5, weight: 600 });
  }
}

export function drawDimension(ctx, colors, x1, y1, x2, y2, text, {
  color = colors.muted,
  headSize = 5,
  gap = 6,
} = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 12) return;
  const angle = Math.atan2(dy, dx);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  setMonoFont(ctx, 10, 500);
  const textW = text ? ctx.measureText(text).width + gap * 2 : 0;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (text && len > textW + 18) {
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx - ux * (textW / 2), my - uy * (textW / 2));
    ctx.moveTo(mx + ux * (textW / 2), my + uy * (textW / 2));
    ctx.lineTo(x2, y2);
  } else {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
  arrowhead(ctx, x1, y1, angle + Math.PI, headSize);
  arrowhead(ctx, x2, y2, angle, headSize);
  ctx.restore();
  if (text && len > textW + 14) {
    haloLabel(ctx, colors, text, mx, my + 3.5, { color, size: 10 });
  }
}

export function drawEarthDisc(ctx, colors, cx, cy, radius, {
  sunAngle = Math.PI,
  showGrid = true,
  label = 'Earth',
} = {}) {
  if (radius <= 0) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = colors.card;
  ctx.fill();
  ctx.save();
  ctx.clip();

  // Subtle sunlit vs night-side hemisphere shading.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sunAngle);
  ctx.fillStyle = colors.secondary;
  ctx.globalAlpha = 0.14;
  ctx.fillRect(0, -radius, radius, radius * 2);
  ctx.fillStyle = colors.ink;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(-radius, -radius, radius, radius * 2);
  ctx.restore();

  if (showGrid && radius >= 14) {
    ctx.strokeStyle = colors.secondary;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius, radius * 0.32, 0, 0, Math.PI * 2);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  if (label && radius >= 14) {
    haloLabel(ctx, colors, label, cx, cy + 3.5, { color: colors.ink, size: radius < 24 ? 9 : 10, weight: 600 });
  }
}
