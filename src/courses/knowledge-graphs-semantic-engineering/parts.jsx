import React from 'react';
import { Arrow, c, Label } from '../../components/lab/SystemFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * need: a requirement and its source text. thing: equipment. test: measured evidence, and a check that passed.
 * sim: simulated runs and their predictions. kind: classes and vocabulary, drawn as pills. derived: not recorded,
 * only worked out by a rule or proposed by a tool, always dashed. stop: missing, wrong or refused.
 */
export const tone = {
  need: c.violet, thing: c.primary, test: c.secondary, sim: c.accent, kind: c.axis, derived: c.warning, stop: c.danger,
};

const glyphs = {
  rule: colour => <path d="M-5 -6H5V6H-5ZM-2.5 -2.5H2.5M-2.5 1H2.5" fill="none" stroke={colour} strokeWidth="1.5" />,
  pump: colour => <><circle r="6.5" fill="none" stroke={colour} strokeWidth="1.6" /><path d="M-3 -4.5L5.5 0L-3 4.5Z" fill={colour} /></>,
  gauge: colour => <path d="M-6 4A7 7 0 1 1 6 4M0 1L3.5 -3.5" fill="none" stroke={colour} strokeWidth="1.7" strokeLinecap="round" />,
  page: colour => <path d="M-5 -7H2L5 -4V7H-5ZM-2 -1H2.5M-2 3H2.5" fill="none" stroke={colour} strokeWidth="1.5" />,
  wave: colour => <path d="M-6 -6H6V6H-6ZM-4 1C-2 -5 0 5 4 -2" fill="none" stroke={colour} strokeWidth="1.5" />,
};

const kinds = {
  requirement: ['need', 'rule'], source: ['need', 'page'], pump: ['thing', 'pump'], thing: ['thing'],
  test: ['test', 'gauge'], report: ['test', 'page'], sim: ['sim', 'wave'], model: ['sim', 'page'], class: ['kind'], value: ['kind'],
};

export const nodeWidth = ({ label, kind, icon = true, w }) => w ?? String(label).length * 7.5 + 13 + (icon && kinds[kind][1] ? 20 : 0);

/** One record, class or value, centred on x and y. Records carry a small sign, classes are pills and values have square corners. */
export function Node({ x, y, kind, label, w, h = 30, icon = true, strong = false, dash, tone: colour = tone[kinds[kind][0]], glyph = kinds[kind][1] }) {
  const width = nodeWidth({ label, kind, icon, w });
  const sign = icon && glyph;
  const radius = kind === 'class' ? h / 2 : kind === 'value' ? 0 : 6;
  const shape = { x: x - width / 2, y: y - h / 2, width, height: h, rx: radius };
  return <g>
    <rect {...shape} fill={c.plot} />
    <rect {...shape} fill={colour} fillOpacity={dash ? 0.04 : strong ? 0.3 : 0.12} stroke={colour} strokeWidth={strong ? 2.4 : 1.6} strokeDasharray={dash} />
    {sign && <g transform={`translate(${x - width / 2 + 14} ${y})`}>{glyphs[glyph](colour)}</g>}
    <Label x={x + (sign ? 10 : 0)} y={y + 4.5} size={13} halo="none">{label}</Label>
  </g>;
}

// Where the line from one node to another leaves the first node's box.
function border(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const scale = Math.min((nodeWidth(from) / 2 + 3) / Math.max(1e-6, Math.abs(dx)), ((from.h ?? 30) / 2 + 3) / Math.max(1e-6, Math.abs(dy)));
  return [from.x + dx * scale, from.y + dy * scale];
}

/** Named arrow between two nodes. The name sits above a level arrow, beside an upright one and on a slanted one. */
export function Link({ from, to, label, tone: colour = c.muted, dash, width = 1.8, at = [0, 0], anchor, shift = [0, 0], labelTone }) {
  const [x1, y1] = border(from, to);
  const [x2, y2] = border(to, from);
  const level = Math.abs(y2 - y1) < 6;
  const upright = Math.abs(x2 - x1) < 6;
  return <g>
    <Arrow x1={x1 + shift[0]} y1={y1 + shift[1]} x2={x2 + shift[0]} y2={y2 + shift[1]} color={colour} width={width} dashed={dash} head={9} />
    {label && <Label x={(x1 + x2) / 2 + (upright ? 8 : 0) + at[0] + shift[0]} y={(y1 + y2) / 2 + (level ? -8 : 4.5) + at[1] + shift[1]}
      anchor={anchor ?? (upright ? 'start' : 'middle')} size={13} weight={550} tone={labelTone ?? (dash && colour !== c.muted ? colour : c.ink)}>{label}</Label>}
  </g>;
}

/** Nodes by ID and the arrows between them. Arrows go underneath, so a name is never covered by a line. */
export function Graph({ nodes, links }) {
  return <>
    {links.map(({ from, to, ...link }) => <Link key={from + to + link.label} from={nodes[from]} to={nodes[to]} {...link} />)}
    {Object.entries(nodes).map(([id, node]) => <Node key={id} {...node} />)}
  </>;
}

/** The station graph keeps these places and kinds in every drawing that shows it. */
export function stationNodes({ width = 400, top = 24, rise = 78, icon = true, only } = {}) {
  const columns = [width * 0.12, width * 0.49, width * 0.87];
  const place = {
    'R-17': ['requirement', 0, 0], Pump17: ['pump', 1, 0], Test17: ['test', 2, 0],
    Model17: ['model', 0, 1], Sim17: ['sim', 1, 1], Report17: ['report', 2, 1],
  };
  return Object.fromEntries((only ?? Object.keys(place)).map(id => {
    const [kind, column, row] = place[id];
    return [id, { kind, label: id, icon, x: columns[column], y: top + row * rise }];
  }));
}

/** The two paths through the station graph. The names beside the upright arrows are staggered so they never meet. */
export const evidencePath = [
  { from: 'R-17', to: 'Pump17', label: 'concerns' }, { from: 'Pump17', to: 'Test17', label: 'hasTest' },
  { from: 'Test17', to: 'Report17', label: 'hasReport', anchor: 'end', at: [-16, -11] },
];
export const predictionPath = [{ from: 'Pump17', to: 'Sim17', label: 'hasSimulation', at: [0, 10] }, { from: 'Sim17', to: 'Model17', label: 'hasModel' }];
export const paint = (links, colour, width = 2.4) => links.map(link => ({ ...link, tone: colour, width }));

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 16, size = 13, ...rest }) {
  return lines.map((line, index) => <Label key={index} y={y + index * gap} size={size} {...rest}>{line}</Label>);
}

/** Heading of one part of a drawing. */
export function Head({ x = 8, y, anchor = 'start', tone: colour, children }) {
  return <Label x={x} y={y} anchor={anchor} size={13} weight={700} tone={colour}>{children}</Label>;
}

export function Note({ tone: colour = c.muted, ...rest }) {
  return <Label size={13} weight={550} tone={colour} {...rest} />;
}

export function Rule({ y }) {
  return <path d={`M8 ${y}H392`} stroke={c.line} />;
}

/** One cell of a table. */
export function Cell({ x, y, w, h = 26, tone: colour = tone.thing, strong = false, dash, mono = false, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.3 : 0.12} stroke={colour}
      strokeWidth={strong ? 2 : 1.4} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 5} size={13} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/** Table row. `marks` changes single cells by their position. */
export function Row({ x, y, widths, values, marks = {}, ...rest }) {
  return values.map((value, index) => <Cell key={index} x={x + widths.slice(0, index).reduce((sum, w) => sum + w, 0)} y={y} w={widths[index]}
    {...rest} {...marks[index]}>{value}</Cell>);
}

/** Page with a folded corner: a file, a report or a passage. */
export function Page({ x, y, w, h, tone: colour = tone.test, title, lines = [], dash, strong = false, mono = false, gap = 17 }) {
  const outline = `M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`;
  return <g>
    <path d={outline} fill={c.plot} />
    <path d={outline} fill={colour} fillOpacity={dash ? 0.03 : strong ? 0.24 : 0.08} stroke={colour} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={colour} strokeWidth="1.4" />
    {title && <Label x={x + 9} y={y + 19} anchor="start" size={13} weight={700} tone={colour === tone.kind ? c.ink : colour} halo="none">{title}</Label>}
    <Lines x={x + 9} y={y + (title ? 38 : 20)} anchor="start" lines={lines} gap={gap} weight={550} mono={mono} halo="none" />
  </g>;
}

export function Person({ x, y, tone: colour = tone.kind }) {
  return <g fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="1.8">
    <circle cx={x} cy={y - 9} r="7" />
    <path d={`M${x - 13} ${y + 14}c0 -20 26 -20 26 0Z`} />
  </g>;
}

/** Round mark that carries a number, a tick or a cross. */
export function Disc({ x, y, r = 11, tone: colour = tone.kind, dash, children }) {
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={colour} strokeWidth="2" strokeDasharray={dash} />
    {typeof children === 'string' || typeof children === 'number' ? <Label x={x} y={y + 4.5} size={13} halo="none">{children}</Label> : children}</g>;
}
