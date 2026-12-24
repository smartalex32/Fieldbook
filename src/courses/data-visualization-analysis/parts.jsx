import React from 'react';
import { c, Cross, Label, Tick } from '../../components/lab/SystemFigure.jsx';
import { clearSpot, cyclicColour, cyclicHue } from './labs/space-models.js';

/*
 * One meaning per colour in every figure and lab of this course.
 * data: readings when the terrain does not matter. valley, ridge: readings of that terrain.
 * model: forecasts and fitted lines. reference: a baseline or context in the background.
 * limit: thresholds, windows, bands and the selected range. stop: missing, flagged or misleading.
 * Exposure is a shape: a ring is an open station and a filled diamond a shaded one.
 */
export const tone = {
  data: c.primary, valley: c.secondary, ridge: c.accent, model: c.violet, reference: c.muted, limit: c.warning, stop: c.danger,
};

export const terrainTone = { Valley: tone.valley, Ridge: tone.ridge };

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 16, size = 13, ...rest }) {
  return lines.map((line, index) => <Label key={index} y={y + index * gap} size={size} {...rest}>{line}</Label>);
}

/** Small label in the text size used by every chart. */
export function Note({ size = 13, ...rest }) {
  return <Label size={size} {...rest} />;
}

/** Heading that says whether a chart is the misleading version. */
export function Verdict({ x = 8, y = 16, bad = false, children }) {
  const Mark = bad ? Cross : Tick;
  return <g>
    <Mark x={x + 6} y={y - 5} size={5} tone={bad ? tone.stop : c.ink} />
    <Note x={x + 18} y={y} anchor="start" weight={700} tone={bad ? tone.stop : c.ink}>{children}</Note>
  </g>;
}

const scale = ([d0, d1], [r0, r1], log) => {
  const f = log ? Math.log10 : value => value;
  return value => r0 + (f(value) - f(d0)) * (r1 - r0) / (f(d1) - f(d0));
};

/**
 * Chart frame. The plotting area starts at (x, y) and is w by h. Leave about 42 units at the left for
 * tick labels, 20 above for the y title and 38 below for x ticks and title.
 * Ticks are values or [value, text]. `children(px, py, box)` draws the data.
 */
export function Chart({ x = 44, y = 30, w, h, xDomain, yDomain, xTicks = [], yTicks = [], xTitle, yTitle, xLog, yLog, xGrid = false, children }) {
  const px = scale(xDomain, [x, x + w], xLog);
  const py = scale(yDomain, [y + h, y], yLog);
  const pair = tick => Array.isArray(tick) ? tick : [tick, String(tick).replace('-', '−')];
  return <g>
    {yTicks.map(pair).map(([value, text]) => <g key={value}>
      <line x1={x} x2={x + w} y1={py(value)} y2={py(value)} stroke={c.grid} strokeWidth="1.2" />
      <Note x={x - 7} y={py(value) + 5} anchor="end" weight={500} mono tone={c.muted}>{text}</Note>
    </g>)}
    {xTicks.map(pair).map(([value, text]) => <g key={value}>
      {xGrid && <line x1={px(value)} x2={px(value)} y1={y} y2={y + h} stroke={c.grid} strokeWidth="1.2" />}
      <Note x={px(value)} y={y + h + 18} weight={500} mono tone={c.muted}>{text}</Note>
    </g>)}
    <path d={`M${x} ${y}V${y + h}H${x + w}`} fill="none" stroke={c.axis} strokeWidth="1.4" />
    {yTitle && <Note x={x - 36} y={y - 11} anchor="start" weight={550} tone={c.muted}>{yTitle}</Note>}
    {xTitle && <Note x={x + w / 2} y={y + h + (xTicks.length ? 36 : 18)} weight={550} tone={c.muted}>{xTitle}</Note>}
    {children(px, py, { left: x, right: x + w, top: y, bottom: y + h })}
  </g>;
}

const symbols = {
  dot: (r, colour) => <circle r={r} fill={colour} stroke={c.plot} strokeWidth="1.2" />,
  ring: (r, colour) => <circle r={r} fill={c.plot} stroke={colour} strokeWidth="2.2" />,
  diamond: (r, colour) => <path d={`M0 ${-r * 1.25}L${r * 1.25} 0L0 ${r * 1.25}L${-r * 1.25} 0Z`} fill={colour} stroke={c.plot} strokeWidth="1.2" />,
  square: (r, colour) => <rect x={-r} y={-r} width={2 * r} height={2 * r} fill={colour} stroke={c.plot} strokeWidth="1.2" />,
};

/** One observation. */
export function Mark({ x, y, r = 5, shape = 'dot', tone: colour = tone.data, opacity }) {
  return <g transform={`translate(${x} ${y})`} opacity={opacity}>{symbols[shape](r, colour)}</g>;
}

export const exposureShape = { Open: 'ring', Shade: 'diamond' };

/** Line through [x, y] pairs in data units. A null y leaves a gap. */
export function Line({ points, px, py, tone: colour = tone.data, width = 2.4, dash, opacity }) {
  let pen = 'M';
  const d = points.map(([x, y]) => {
    if (y === null) { pen = 'M'; return ''; }
    const step = `${pen}${px(x).toFixed(1)} ${py(y).toFixed(1)}`;
    pen = 'L';
    return step;
  }).join('');
  return <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />;
}

/** Filled region between a lower and an upper curve, both arrays of [x, y] pairs. */
export function Band({ lower, upper, px, py, tone: colour = tone.limit, fill = 0.18 }) {
  const d = [...upper, ...lower.toReversed()].map(([x, y], index) => `${index ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('') + 'Z';
  return <path d={d} fill={colour} fillOpacity={fill} stroke="none" />;
}

/** Rectangle between two corners in screen units, whichever way round they are given. */
export function Bar({ x, w, from, to, tone: colour = tone.data, fill = 0.32, dash }) {
  return <rect x={x} width={w} y={Math.min(from, to)} height={Math.abs(from - to)} fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="1.6" strokeDasharray={dash} />;
}

/** Slot of a schedule in which no value can be used. */
export function EmptySlot({ x, y, size = 9, tone: colour = tone.stop, dash = '3 3' }) {
  return <rect x={x - size} y={y - size} width={2 * size} height={2 * size} rx="3" fill="none" stroke={colour} strokeWidth="1.6" strokeDasharray={dash} />;
}

const mix = (colour, share) => `color-mix(in oklab, ${c.plot}, ${colour} ${(share * 100).toFixed(1)}%)`;

/**
 * Fill for a position from 0 to 1 on a colour scale. Signed scales run from cool to warm through a neutral middle.
 * `rainbow` and `redgreen` exist only as examples of scales that fail.
 */
export function scaleColour(position, palette = 'sequential') {
  if (palette === 'sequential') return mix(tone.data, 0.06 + 0.94 * position);
  if (palette === 'rainbow') return `hsl(${Math.round(250 - 250 * position)} 80% 52%)`;
  const [low, high] = palette === 'redgreen' ? ['#4f8f2f', '#c2502e'] : [tone.data, tone.ridge];
  return mix(position < 0.5 ? low : high, Math.abs(position - 0.5) * 2);
}

/** Fill for a direction, as a share of a full turn. */
export const directionColour = turn => `oklch(${cyclicColour.lightness} ${cyclicColour.chroma} ${cyclicHue(turn)})`;

const nearBlack = '#111';

// The text colour that stands out from scaleColour(position, palette). The limits hold in both themes, where strong
// blue is dark in one and light in the other, while strong orange, green and red always need dark text.
function cellInk(position, palette) {
  const strength = palette === 'sequential' ? position : Math.abs(position - 0.5) * 2;
  if (palette === 'rainbow') return position < 0.13 ? '#fff' : nearBlack;
  if (palette === 'redgreen') return strength > 0.85 ? nearBlack : c.ink;
  if (palette === 'diverging' && position > 0.5) return strength > 0.55 ? nearBlack : c.ink;
  return strength > 0.7 ? c.plot : c.ink;
}

/** Number on a coloured cell. Its colour follows the fill, so it needs no halo. */
export function CellText({ position, palette = 'sequential', ...rest }) {
  const colour = cellInk(position, palette);
  return <Note mono weight={700} halo="none" tone={colour} {...rest} />;
}

/** Cell value in the first part of a square cell that the lines and arrows, given as screen points, leave free. */
export function ClearCellText({ x, y, cell, obstacles, children, ...rest }) {
  const halfWidth = 4 * String(children).length;
  const [sideways, down] = [cell / 2 - halfWidth - 3, cell / 2 - 9];
  const spots = [[0, down], [-sideways, down], [sideways, down], [-sideways, -down], [sideways, -down], [0, -down]].map(([dx, dy]) => [x + dx, y + dy]);
  const [left, middle] = clearSpot(spots, obstacles, [halfWidth, 5]);
  return <CellText x={left} y={middle + 5} {...rest}>{children}</CellText>;
}

/** Colour bar with ticks, each [position from 0 to 1, text]. */
export function ColourBar({ x, y, w, h = 12, palette, ticks }) {
  const count = 60;
  return <g>
    {Array.from({ length: count }, (_, index) => <rect key={index} x={x + index * w / count} y={y} width={w / count + 0.6} height={h} shapeRendering="crispEdges" fill={scaleColour(index / (count - 1), palette)} />)}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={c.axis} />
    {ticks.map(([position, text]) => <Note key={text} x={x + position * w} y={y + h + 17} mono weight={500} tone={c.muted}>{text}</Note>)}
  </g>;
}

/** Cell without a value, hatched so that it cannot be read as a colour. */
export function MissingCell({ x, y, w, h }) {
  const lines = [];
  for (let at = -h + 7; at < w; at += 9) lines.push(`M${x + Math.max(0, at)} ${y + h - Math.max(0, -at)}L${x + Math.min(w, at + h)} ${y + Math.max(0, at + h - w)}`);
  return <g><rect x={x} y={y} width={w} height={h} fill={c.plot} /><path d={lines.join('')} stroke={tone.stop} strokeWidth="1.3" /><rect x={x} y={y} width={w} height={h} fill="none" stroke={tone.stop} strokeWidth="1.5" strokeDasharray="4 3" /></g>;
}
