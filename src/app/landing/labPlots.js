// Both demos use the same instrument colors, including when the page is in Field Paper.
const grid = '#233959';
const axis = '#3d5677';
const muted = '#a3b4cb';
const cyan = '#54d4ff';
const amber = '#ffb952';

function makePlot(ctx, width, height, xTicks, yTicks) {
  const left = 30;
  const right = width - 17;
  const top = 15;
  const bottom = height - 23;
  const x = value => left + (right - left) * value;
  const y = value => bottom - (bottom - top) * value;
  ctx.font = '10px "IBM Plex Mono", monospace';
  ctx.lineWidth = 1;
  ctx.strokeStyle = grid;
  ctx.fillStyle = muted;
  ctx.beginPath();
  xTicks.forEach(([value, label]) => {
    ctx.moveTo(x(value), top);
    ctx.lineTo(x(value), bottom);
    ctx.textAlign = 'center';
    if (label) ctx.fillText(label, x(value), bottom + 16);
  });
  yTicks.forEach(([value, label]) => {
    ctx.moveTo(left, y(value));
    ctx.lineTo(right, y(value));
    ctx.textAlign = 'right';
    if (label) ctx.fillText(label, left - 5, y(value) + 3);
  });
  ctx.stroke();
  ctx.strokeStyle = axis;
  ctx.strokeRect(left, top, right - left, bottom - top);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, right - left, bottom - top);
  ctx.clip();
  return { x, y };
}

function plotLine(ctx, points, color, width = 1.5) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function drawRadar(ctx, width, height, elapsed, delay, pulseWidth, snr) {
  const span = 36; // microseconds on the shared trigger axis
  const start = 2;
  const echo = 0.57; // fixed normalized peak, independent of range in this demo
  // Two unit sinusoids give an approximate unit RMS summed noise trace.
  const noiseRms = echo / 10 ** (snr / 20);
  const { x, y } = makePlot(ctx, width, height,
    [0, 6, 12, 18, 24, 30, 36].map(time => [time / span, time === 36 ? '36' : String(time)]),
    [[0.15, '0'], [0.4, ''], [0.65, ''], [0.9, '1']]);
  const vertical = value => y(0.15 + 0.75 * value);
  const timeX = time => x(time / span);

  const samples = Math.min(700, Math.max(200, Math.ceil(width)));
  const phase = elapsed / 220;
  ctx.beginPath();
  ctx.moveTo(x(0), vertical(noiseRms * (Math.sin(phase) + Math.sin(-phase * 1.7))));
  for (let i = 1; i <= samples; i++) {
    const noise = noiseRms * (Math.sin(i * 2.17 + phase) + Math.sin(i * 0.67 - phase * 1.7));
    ctx.lineTo(x(i / samples), vertical(noise));
  }
  ctx.strokeStyle = '#8197b9';
  ctx.lineWidth = 1;
  ctx.stroke();

  function pulse(at, height, color) {
    const fall = at + pulseWidth;
    plotLine(ctx, [[at, 0], [at, height], [fall, height], [fall, 0]]
      .map(([time, amplitude]) => [timeX(time), vertical(amplitude)]), color, 2);
  }
  pulse(start, 1, cyan);
  pulse(start + delay, echo, amber);
  ctx.restore();
}

export function drawDescent(ctx, width, height, points, step, kappa, fraction = 0) {
  const { x, y } = makePlot(ctx, width, height,
    [[0, '−6'], [0.25, '−3'], [0.5, '0'], [0.75, '3'], [1, '6']],
    [[0, '−2'], [0.25, '−1'], [0.5, '0'], [0.75, '1'], [1, '2']]);
  const px = value => x((value + 6) / 12);
  const py = value => y((value + 2) / 4);

  for (const loss of [0.5, 2, 5, 10, 18, 30]) {
    const contour = Array.from({ length: 65 }, (_, i) => {
      const theta = i / 64 * Math.PI * 2;
      return [px(Math.sqrt(2 * loss) * Math.cos(theta)), py(Math.sqrt(2 * loss / kappa) * Math.sin(theta))];
    });
    plotLine(ctx, contour, '#3d587b', 1);
  }
  const path = points.slice(0, step + 1).map(([a, b]) => [px(a), py(b)]);
  if (fraction > 0) {
    const [fromX, fromY] = points[step];
    const [toX, toY] = points[step + 1];
    path.push([px(fromX + (toX - fromX) * fraction), py(fromY + (toY - fromY) * fraction)]);
  }
  plotLine(ctx, path, cyan, 2);
  const [cx, cy] = path.at(-1);
  ctx.fillStyle = amber;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
