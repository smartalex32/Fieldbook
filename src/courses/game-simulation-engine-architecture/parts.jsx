import React from 'react';
import { Arrow } from '../../components/lab/FigureKit.jsx';
import { c, Label } from '../../components/lab/SystemFigure.jsx';
import { cellCoordinates } from './examples/hex-world.js';

/*
 * One meaning per colour in every figure and lab of this course.
 * world: committed simulation state, ticks and the authority's copy. view: frames, drawn positions, cameras and local guesses.
 * ask: commands, goals and messages on their way. stock: reed bundles, and time or memory that is left.
 * good: matches, reached or in time. bad: late, missed or wrong. rest: unused or for comparison.
 * Map tiles use their own ground colours in both themes.
 */
export const tone = {
  world: c.primary, view: c.accent, ask: c.violet, stock: c.warning, good: c.secondary, bad: c.danger, rest: c.muted,
};
export const ground = { water: '#8db9cf', land: '#d8c99c', reed: '#a4bd6e', depot: '#c99a56' };
const dark = '#3d3a2c';

export function Text({ size = 13, ...rest }) {
  return <Label size={size} weight={550} {...rest} />;
}
/** Short heading at the left edge of a drawing. */
export function Head({ x = 8, y, anchor = 'start', tone: colour, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={700} tone={colour}>{children}</Label>;
}
export function Dot({ x, y, r = 5, tone: colour = tone.world, open = false }) {
  return <circle cx={x} cy={y} r={r} fill={open ? c.plot : colour} stroke={colour} strokeWidth="2" />;
}
export function Line({ from, to, tone: colour = c.axis, width = 2, dash }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />;
}
export function Ray({ from, to, tone: colour = tone.ask, width = 2.2, dash }) {
  return <Arrow x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={colour} width={width} dashed={dash} />;
}
export function Shape({ points, tone: colour = tone.world, opacity = 0.14, width = 2, dash }) {
  return <polygon points={points.map(p => p.map(value => value.toFixed(1)).join(',')).join(' ')} fill={colour} fillOpacity={opacity} stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}
/** Work, time or storage drawn as a bar whose length has a scale. */
export function Bar({ x, y, w, h = 22, tone: colour = tone.world, strong = false, dash, children }) {
  return <g>
    <rect x={x} y={y} width={Math.max(0, w)} height={h} rx="2" fill={colour} fillOpacity={strong ? 0.4 : 0.17} stroke={colour} strokeWidth="1.5" strokeDasharray={dash} />
    {children && <Label x={x + w / 2} y={y + h / 2 + 4.5} size={13} weight={600}>{children}</Label>}
  </g>;
}
/** Horizontal scale with ticks. `at` maps a value to x. */
export function Scale({ at, from, to, y, ticks, format = value => String(value).replace('-', '−'), label }) {
  return <g>
    <path d={`M${at(from)} ${y}H${at(to)}`} stroke={c.axis} strokeWidth="1.6" />
    {ticks.map(tick => <g key={tick}><path d={`M${at(tick)} ${y - 4}v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={at(tick)} y={y + 20} tone={c.muted}>{format(tick)}</Text></g>)}
    {label && <Text x={(at(from) + at(to)) / 2} y={y + 38} tone={c.muted}>{label}</Text>}
  </g>;
}
/** Bracket over a distance or a length of time. */
export function Span({ x1, x2, y, tone: colour = c.axis, label, below = false }) {
  return <g>
    <path d={`M${x1} ${y - 5}v10M${x1} ${y}H${x2}M${x2} ${y - 5}v10`} stroke={colour} strokeWidth="1.8" fill="none" />
    {label && <Text x={(x1 + x2) / 2} y={below ? y + 19 : y - 9} tone={colour}>{label}</Text>}
  </g>;
}

/** Tied bundle of reeds, about 20 units wide. */
export function Bundle({ x, y, scale = 1, tone: colour = tone.stock, faint = false }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={faint ? 0.35 : 1}>
    <path d="M-10 -5Q0 -2 10 -5V5Q0 2 -10 5Z" fill={colour} fillOpacity=".45" stroke={colour} strokeWidth="1.8" strokeLinejoin="round" strokeDasharray={faint ? '3 2' : undefined} />
    <path d="M0 -4V4" stroke={colour} strokeWidth="2.4" />
  </g>;
}
/** Worker seen from the side, about 44 units tall, with a bundle on the shoulder when `loaded`. */
export function Worker({ x, ground: y, scale = 1, tone: colour = tone.world, loaded = false, faint = false, lean = 0 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${lean})`} opacity={faint ? 0.45 : 1}>
    <path d="M0 -29V-15M0 -15L-6 0M0 -15L6 0M-8 -18L0 -27L8 -19" fill="none" stroke={colour} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={faint ? '4 3' : undefined} />
    <circle cx="0" cy="-36" r="6" fill={c.plot} stroke={colour} strokeWidth="2.6" />
    <path d="M-10 -39Q0 -48 10 -39Z" fill={colour} stroke={colour} strokeWidth="1.5" strokeLinejoin="round" />
    {loaded && <Bundle x={-13} y={-26} scale={0.85} />}
  </g>;
}
/** Open store with a roof. Its floor is at `ground`. */
export function Depot({ x, ground: y, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={tone.stock} strokeWidth="2" strokeLinejoin="round">
    <path d="M-24 0V-26H24V0" fill={tone.stock} fillOpacity=".1" /><path d="M-31 -25L0 -46L31 -25Z" fill={tone.stock} fillOpacity=".35" /><path d="M-24 0H24" />
  </g>;
}
export function Reeds({ x, ground: y, count = 5, height = 30, gap = 6, tone: colour = tone.good }) {
  return <g stroke={colour} strokeWidth="1.8" strokeLinecap="round" fill="none">
    {Array.from({ length: count }, (_, index) => { const at = x + (index - (count - 1) / 2) * gap; const top = y - height * (0.8 + 0.2 * Math.abs(Math.sin(index * 2.3))); const bend = (index % 3 - 1) * 2.5;
      return <g key={index}><path d={`M${at} ${y}Q${at} ${(y + top) / 2} ${at + bend} ${top + 8}`} /><path d={`M${at + bend} ${top + 8}V${top}`} strokeWidth="4.2" /></g>; })}
  </g>;
}
export function Floor({ x1 = 8, x2 = 392, y }) {
  return <path d={`M${x1} ${y}H${x2}`} stroke={c.axis} strokeWidth="2" />;
}
export function Cart({ x, ground: y, scale = 1, tone: colour = tone.world, faint = false }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={faint ? 0.45 : 1}>
    <rect x="-19" y="-24" width="38" height="16" rx="3" fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="2.2" strokeDasharray={faint ? '4 3' : undefined} />
    {[-11, 11].map(at => <circle key={at} cx={at} cy="-6" r="6" fill={c.plot} stroke={colour} strokeWidth="2.4" />)}
  </g>;
}
export function Lantern({ x, y, scale = 1, tone: colour = tone.stock }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={colour} strokeWidth="2" strokeLinejoin="round">
    <path d="M-4 -9Q0 -15 4 -9" fill="none" /><rect x="-6" y="-9" width="12" height="16" rx="2" fill={colour} fillOpacity=".4" /><path d="M-8 8H8M0 -4V3" />
  </g>;
}
/** Display with rounded corners. Children draw in the frame's own coordinates. */
export function Screen({ x, y, w, h, tone: colour = tone.view, children }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx="7" fill={c.plot} stroke={colour} strokeWidth="2.6" />{children}
  </g>;
}
/** Camera. `deg` is the viewing direction, anticlockwise from right. */
export function Eye({ x, y, deg = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${-deg})`}>
    <rect x="-17" y="-7" width="16" height="14" rx="3" fill={tone.view} fillOpacity=".3" stroke={tone.view} strokeWidth="2" /><path d="M-1 -3L6 -7V7L-1 3Z" fill={tone.view} stroke={tone.view} strokeWidth="1" />
  </g>;
}

/** Centre of a hex tile for a map whose first tile centre is at (x, y) and whose tiles have corner radius r. */
export const hexCentre = (cell, { x, y, r }) => { const { q, r: row } = cellCoordinates(cell); return [x + Math.sqrt(3) * r * (q + row / 2), y + 1.5 * r * row]; };
export const hexCorners = ([x, y], r) => Array.from({ length: 6 }, (_, index) => { const angle = (index * 60 - 30) * Math.PI / 180; return [x + r * Math.cos(angle), y + r * Math.sin(angle)]; });
/** Map of the wetland. Water has waves, reed beds have stems and the depot has a roof, so colour is not the only cue. */
export function HexTiles({ terrain, x, y, r, only, dim = [], pick }) {
  return <g>{terrain.map((tile, cell) => {
    if (only && !only.includes(cell)) return null;
    const [cx, cy] = hexCentre(cell, { x, y, r });
    const s = r / 14;
    return <g key={cell} opacity={dim.includes(cell) ? 0.32 : 1} onClick={pick && tile.kind !== 'water' ? () => pick(cell) : undefined} style={pick && tile.kind !== 'water' ? { cursor: 'pointer' } : undefined}>
      <polygon points={hexCorners([cx, cy], r - 0.6).map(p => p.map(value => value.toFixed(1)).join(',')).join(' ')} fill={ground[tile.kind]} stroke={dark} strokeOpacity=".35" strokeWidth="0.8" />
      <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${s.toFixed(3)})`} fill="none" stroke={dark} strokeOpacity=".65" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {tile.kind === 'water' && <path d="M-7 -2q3.5 -3.5 7 0t7 0M-5 4q2.5 -2.5 5 0t5 0" />}
        {tile.kind === 'reed' && tile.stock !== 0 && Array.from({ length: tile.stock ?? 3 }, (_, k) => <path key={k} d={`M${(k - ((tile.stock ?? 3) - 1) / 2) * 5} 6v-7m0 0v-4`} />)}
        {tile.kind === 'reed' && tile.stock === 0 && <path d="M-5 5v-2M0 5v-2M5 5v-2" />}
        {tile.kind === 'depot' && <path d="M-5 6V-1H5V6ZM-8 -1L0 -8L8 -1" fill="#fff" fillOpacity=".5" />}
      </g>
    </g>;
  })}</g>;
}
/** Line through tile centres, ending in an arrow head. */
export function HexPath({ cells, map, tone: colour = tone.world, width = 3, dash, shift = [0, 0] }) {
  const points = cells.map(cell => hexCentre(cell, map).map((value, axis) => value + shift[axis]));
  if (points.length < 2) return null;
  return <g>
    <path d={'M' + points.map(p => p.map(value => value.toFixed(1)).join(' ')).join('L')} fill="none" stroke={c.plot} strokeWidth={width + 2.5} strokeLinejoin="round" strokeLinecap="round" />
    {points.length > 2 && <path d={'M' + points.slice(0, -1).map(p => p.map(value => value.toFixed(1)).join(' ')).join('L')} fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />}
    <Ray from={points.at(-2)} to={points.at(-1)} tone={colour} width={width} dash={dash} />
  </g>;
}
/** Numbered worker on a map. A bundle is shown beside the marker when `loaded`, or by filling the marker when `filled`. */
export function Pawn({ x, y, id, r = 8, tone: colour = tone.world, loaded = false, filled = false }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} stroke={colour} strokeWidth="2.4" />
    {filled && <circle cx={x} cy={y} r={r - 1} fill={tone.stock} fillOpacity=".5" />}
    <text x={x} y={y + 4.7} textAnchor="middle" fill={c.ink} fontSize="13" fontWeight="700" fontFamily="var(--font-sans)">{id}</text>
    {loaded && <Bundle x={x + r + 2} y={y - r + 1} scale={0.62} />}
  </g>;
}

const rad = degrees => degrees * Math.PI / 180;
const reach = ([x, y], angle, length) => [x + length * Math.sin(rad(angle)), y + length * Math.cos(rad(angle))];
/** Figure from the side with joint angles in degrees from straight down. */
export function Stick({ x, y, pose, scale = 1, tone: colour = tone.world }) {
  const hip = [0, 0]; const neck = [0, -34]; const part = (from, a, b, l1, l2) => { const joint = reach(from, a, l1); return [from, joint, reach(joint, a + b, l2)]; };
  const chain = points => 'M' + points.map(p => p.map(value => value.toFixed(1)).join(' ')).join('L');
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={colour} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
    <g strokeOpacity=".5"><path d={chain(part(hip, pose.hipB, pose.kneeB, 20, 20))} /><path d={chain(part(neck, pose.armB, 12, 14, 14))} /></g><path d={chain([hip, neck])} /><path d={chain(part(hip, pose.hipA, pose.kneeA, 20, 20))} /><path d={chain(part(neck, pose.armA, 12, 14, 14))} /><circle cx="1" cy="-44" r="7.5" fill={c.plot} strokeWidth="2.6" />
  </g>;
}
