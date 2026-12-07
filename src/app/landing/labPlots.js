// Canvas renderers for the landing labs. Colors arrive from LabCanvas as resolved theme tokens.
const mono = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const overlayBand = 46; // px reserved at the top for the formula chip and status badge
const labelBand = 26; // px reserved at the bottom for trace labels

// Detection threshold, in dB above the noise RMS, shared by the plot and the readouts.
export const detectionThresholdDb = 9.5;
// Peak echo amplitude relative to the transmit pulse. Fixed: the demo varies noise, not echo strength.
export const echoAmplitude = 0.57;

function setFont(ctx, size, weight = 500) {
  ctx.font = `${weight} ${size}px ${mono}`;
}

function label(ctx, colors, value, x, y, { align = 'center', color = colors.muted, size = 10, weight = 500 } = {}) {
  setFont(ctx, size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.surface;
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function crisp(value) {
  return Math.round(value) + 0.5;
}

// Square graticule anchored to the given origin so divisions line up with the data scale.
function graticule(ctx, colors, width, height, originX, originY, spacing, highlight = []) {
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

function arrowhead(ctx, x, y, angle, size) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - size * Math.cos(angle - 0.45), y - size * Math.sin(angle - 0.45));
  ctx.lineTo(x - size * Math.cos(angle + 0.45), y - size * Math.sin(angle + 0.45));
  ctx.closePath();
  ctx.fill();
}

// Deterministic pseudo-random value in [-1, 1) so a frame redraws identically.
function hash(index, seed) {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
  return 2 * (value - Math.floor(value)) - 1;
}

// Sum of three uniform values in [-1, 1) has unit variance, so this noise has unit RMS.
function unitNoise(index, seed) {
  return hash(index, seed) + hash(index + 0.37, seed + 1.3) + hash(index + 0.71, seed + 2.9);
}

// Envelope of a pulse with rounded edges, 1 inside the pulse and 0 outside.
function pulseEnvelope(time, start, width) {
  const edge = Math.min(0.3, width / 3);
  const inside = Math.min(time - start, start + width - time);
  return Math.max(0, Math.min(1, inside / edge + 0.5));
}

/**
 * Detected pulse-echo trace on a 36 µs trigger window: transmit pulse at t = 2 µs, echo after the
 * round-trip delay, and additive noise whose RMS sits `snr` dB below the echo peak.
 * The echo crosses the threshold exactly when snr exceeds detectionThresholdDb.
 */
export function drawRadar({ ctx, width, height, elapsed, reducedMotion, colors }, { delay, pulseWidth, snr }) {
  const span = 36; // µs across the plot
  const start = 2; // µs, transmit leading edge
  const divisions = 12; // 3 µs per division
  const noiseRms = echoAmplitude / 10 ** (snr / 20);
  const threshold = noiseRms * 10 ** (detectionThresholdDb / 20);
  const left = 10;
  const right = width - 10;
  const top = overlayBand;
  const baseline = height - labelBand - 4;
  const fullScale = 1.3; // headroom so noise riding on the transmit pulse stays under the overlay chips
  const timeX = time => left + (right - left) * time / span;
  const amplitudeY = amplitude => baseline - (baseline - top) * amplitude / fullScale;
  const spacing = (right - left) / divisions;

  graticule(ctx, colors, width, height, left, baseline, spacing);

  // One continuous detected-video trace, |pulses + noise|, sampled like a digitizer.
  // Rectifying leaves the noise RMS unchanged, so the threshold stays 9.5 dB above it.
  const samples = Math.round(Math.min(280, Math.max(150, width / 2)));
  const seed = reducedMotion ? 0 : Math.floor(elapsed / 90);
  const echoStart = start + delay;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height - labelBand + 4);
  ctx.clip();
  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const time = span * i / samples;
    const signal = pulseEnvelope(time, start, pulseWidth) + echoAmplitude * pulseEnvelope(time, echoStart, pulseWidth);
    const amplitude = Math.abs(signal + noiseRms * unitNoise(i, seed));
    if (i === 0) ctx.moveTo(timeX(time), amplitudeY(amplitude));
    else ctx.lineTo(timeX(time), amplitudeY(amplitude));
  }
  ctx.strokeStyle = colors.wave;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Detection threshold at a fixed margin above the noise RMS.
  const thresholdY = amplitudeY(threshold);
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = colors.signal;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, crisp(thresholdY));
  ctx.lineTo(right, crisp(thresholdY));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Label the threshold in a stretch of trace clear of both pulses.
  const compact = width < 360;
  const thresholdText = compact ? `THRESHOLD ${detectionThresholdDb} dB` : `THRESHOLD (${detectionThresholdDb} dB)`;
  const thresholdLabelY = thresholdY - 7 < top + 4 ? thresholdY + 15 : thresholdY - 7;
  setFont(ctx, 10);
  const thresholdWidth = ctx.measureText(thresholdText).width + 8;
  const afterEcho = right - timeX(echoStart + pulseWidth);
  const betweenPulses = [timeX(start + pulseWidth), timeX(echoStart)];
  const thresholdX = afterEcho >= thresholdWidth || betweenPulses[1] - betweenPulses[0] < thresholdWidth
    ? right - 2 : betweenPulses[1] - 6;
  label(ctx, colors, thresholdText, thresholdX, thresholdLabelY, { align: 'right', color: colors.signalInk });

  // TX and ECHO under their peaks, with the measured round-trip delay between them.
  const labelY = height - 10;
  const txX = timeX(start + pulseWidth / 2);
  const echoX = Math.min(right - 18, timeX(echoStart + pulseWidth / 2));
  label(ctx, colors, 'TX', txX, labelY, { color: colors.ink });
  label(ctx, colors, 'ECHO', echoX, labelY, { color: colors.ink });
  setFont(ctx, 10);
  const gapStart = txX + 14;
  const gapEnd = echoX - 22;
  const delayText = `Δt ${delay.toFixed(2)} µs`;
  const textWidth = ctx.measureText(delayText).width;
  if (gapEnd - gapStart > textWidth + 26) {
    const middle = (gapStart + gapEnd) / 2;
    const lineY = labelY - 3.5;
    ctx.strokeStyle = colors.muted;
    ctx.fillStyle = colors.muted;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gapStart, lineY);
    ctx.lineTo(middle - textWidth / 2 - 5, lineY);
    ctx.moveTo(middle + textWidth / 2 + 5, lineY);
    ctx.lineTo(gapEnd, lineY);
    ctx.stroke();
    arrowhead(ctx, gapStart, lineY, Math.PI, 5);
    arrowhead(ctx, gapEnd, lineY, 0, 5);
    label(ctx, colors, delayText, middle, labelY, { color: colors.muted });
  }
}

/**
 * Loss contours of L(θ) = ½(θ₁² + κθ₂²) drawn at equal scale on both axes, so gradients
 * meet contours at right angles, with the heavy-ball trajectory up to `step`.
 */
export function drawDescent({ ctx, width, height, colors }, { points, step, kappa, fraction = 0 }) {
  const left = 10;
  const right = width - 10;
  const top = overlayBand;
  const bottom = height - labelBand;
  const scale = Math.min((right - left) / 12.5, (bottom - top) / 4.6);
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const px = value => cx + value * scale;
  const py = value => cy - value * scale;
  const compact = width < 360;

  graticule(ctx, colors, width, height, cx, cy, scale, [[0, cy, width, cy], [cx, 0, cx, height]]);
  label(ctx, colors, 'θ₁', right - 4, cy - 6, { align: 'right', size: 11 });
  label(ctx, colors, 'θ₂', cx + 6, top + 10, { align: 'left', size: 11 });

  // Nested level sets, tinted toward the minimum.
  const levels = [60, 32, 18, 10, 5, 2, 0.5];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  levels.forEach(loss => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.sqrt(2 * loss) * scale, Math.sqrt(2 * loss / kappa) * scale, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = colors.wave;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.contour;
    ctx.lineWidth = 1;
    ctx.stroke();
  });
  ctx.restore();
  (compact ? [2, 10] : [2, 5, 10, 18]).forEach((loss, index) => {
    const x = px(Math.sqrt(2 * loss));
    if (x < right - 18) label(ctx, colors, (index === 0 ? 'L=' : '') + loss, x + 3, cy + 12, { align: 'left', size: 9 });
  });

  // Minimum and starting point.
  ctx.strokeStyle = colors.success;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 5);
  ctx.lineTo(cx + 5, cy + 5);
  ctx.moveTo(cx + 5, cy - 5);
  ctx.lineTo(cx - 5, cy + 5);
  ctx.stroke();
  label(ctx, colors, 'θ*', cx + 7, cy - 6, { align: 'left', color: colors.success, size: 11 });
  const [startX, startY] = points[0];
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(px(startX) - 4, py(startY) - 4, 8, 8);
  label(ctx, colors, 'θ₀', px(startX) - 7, py(startY) - 8, { align: 'right', color: colors.ink, size: 11 });

  // Trajectory with every iterate marked.
  const path = points.slice(0, step + 1).map(([a, b]) => [px(a), py(b)]);
  if (fraction > 0 && points[step + 1]) {
    const [fromX, fromY] = points[step];
    const [toX, toY] = points[step + 1];
    path.push([px(fromX + (toX - fromX) * fraction), py(fromY + (toY - fromY) * fraction)]);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, 0, right - left, height);
  ctx.clip();
  ctx.beginPath();
  path.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = colors.wave;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = colors.wave;
  path.slice(0, step + 1).forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  const [currentX, currentY] = path.at(-1);
  const inside = currentX >= left && currentX <= right && currentY >= 0 && currentY <= height;
  if (!inside) {
    // Divergent iterates leave the chart: pin a marker to the edge in their direction.
    const angle = Math.atan2(currentY - cy, currentX - cx);
    const reach = Math.min(Math.abs((right - left) / 2 / Math.cos(angle)) || Infinity,
      Math.abs((height / 2 - 6) / Math.sin(angle)) || Infinity) - 8;
    const edgeX = cx + reach * Math.cos(angle);
    const edgeY = cy + reach * Math.sin(angle);
    ctx.fillStyle = colors.signal;
    arrowhead(ctx, edgeX + 6 * Math.cos(angle), edgeY + 6 * Math.sin(angle), angle, 11);
    label(ctx, colors, 'off-scale', edgeX - 12 * Math.cos(angle), edgeY - 12 * Math.sin(angle) + 3,
      { align: Math.cos(angle) > 0 ? 'right' : 'left', color: colors.signalInk });
    return;
  }

  // Steepest-descent direction at the current iterate.
  const [thetaOne, thetaTwo] = points[Math.min(step + (fraction > 0 ? 1 : 0), points.length - 1)];
  const gradient = [thetaOne, kappa * thetaTwo];
  const magnitude = Math.hypot(...gradient);
  if (magnitude > 0.05) {
    const length = compact ? 20 : 26;
    const dx = -gradient[0] / magnitude * length;
    const dy = gradient[1] / magnitude * length;
    ctx.strokeStyle = colors.signal;
    ctx.fillStyle = colors.signal;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(currentX, currentY);
    ctx.lineTo(currentX + dx, currentY + dy);
    ctx.stroke();
    arrowhead(ctx, currentX + dx, currentY + dy, Math.atan2(dy, dx), 6);
    if (!compact) label(ctx, colors, '−∇L', currentX + dx * 1.25 + 2, currentY + dy * 1.25 + 4,
      { align: dx >= 0 ? 'left' : 'right', color: colors.signalInk });
  }
  ctx.fillStyle = colors.surface;
  ctx.strokeStyle = colors.signal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(currentX, currentY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = colors.signal;
  ctx.beginPath();
  ctx.arc(currentX, currentY, 3, 0, Math.PI * 2);
  ctx.fill();
}
