import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from './FigureKit.jsx';
import { useMeasuredWidth } from './SystemPlot.jsx';

/*
 * Drawing vocabulary for computer systems: devices, packet and register fields,
 * message ladders and execution tracks. Coordinates are SVG units, so the same
 * parts work in a 400-unit StaticFigure and in a measured SectionPlot.
 */

/** Lab drawing in CSS pixels. `children(width, height)` lays out between the side insets, each a fraction of the width. */
export function Drawing({ label, height, minWidth = 256, maxWidth = 760, inset = 0, children }) {
  const [ref, measured] = useMeasuredWidth();
  const width = Math.max(minWidth, Math.min(maxWidth, measured) * (1 - 2 * inset));
  const outerWidth = width / (1 - 2 * inset);
  const drawnHeight = Math.round(typeof height === 'function' ? height(width) : height);
  return <figure ref={ref} className="lab-figure system-drawing">
    <svg viewBox={`${-outerWidth * inset} 0 ${outerWidth} ${drawnHeight}`} role="img" aria-label={label}
      style={{ display: 'block', width: '100%', maxWidth, height: 'auto', marginInline: 'auto' }}>
      {children(width, drawnHeight)}
    </svg>
  </figure>;
}

/** One colour per layer, and one per direction of an exchange, across every course that draws packets. */
export const layerTone = { application: c.accent, transport: c.secondary, internet: c.violet, link: c.primary };
export const exchangeTone = { request: c.accent, reply: c.secondary };

export function Label({ x, y, anchor = 'middle', tone = c.ink, size = 14, weight = 600, mono = false, halo, children }) {
  return <HaloLabel x={x} y={y} anchor={anchor} fill={tone} size={size} weight={weight} mono={mono} halo={halo}>{children}</HaloLabel>;
}

/** Small heading for one region of a figure. */
export function Tag({ x = 8, y, anchor = 'start', tone = c.muted, children }) {
  return <Label x={x} y={y} anchor={anchor} tone={tone} size={13} weight={650} mono>{children}</Label>;
}

export function Box({ x, y, w, h = 40, lines = [], tone = c.primary, dash, strong = false, size = 14, muted = false }) {
  return <g opacity={muted ? 0.55 : 1}>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="6" fill={tone} fillOpacity={strong ? 0.22 : 0.09}
      stroke={tone} strokeWidth={strong ? 2.2 : 1.5} strokeDasharray={dash} />
    {lines.map((line, index) => <HaloLabel key={index} x={x + w / 2}
      y={y + h / 2 + 5 + (index - (lines.length - 1) / 2) * 17}
      size={index === 0 ? size : 13} weight={index === 0 ? 650 : 500} strokeWidth={0}>{line}</HaloLabel>)}
  </g>;
}

/** Boundary around related parts, with its name on the top edge. */
export function Region({ x, y, w, h, label, tone = c.axis, dash = '5 3', anchor = 'start', fill = 0.05 }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={tone} fillOpacity={fill} stroke={tone} strokeWidth="1.4" strokeDasharray={dash} />
    {label && <RegionName x={x} y={y} w={w} anchor={anchor} tone={tone}>{label}</RegionName>}
  </g>;
}

// Clears the border behind the name so the line does not show between words.
function RegionName({ x, y, w, anchor, tone, children }) {
  const width = String(children).length * 6.7 + 8;
  const left = anchor === 'start' ? x + 8 : anchor === 'end' ? x + w - 8 - width : x + (w - width) / 2;
  return <g>
    <rect x={left} y={y - 3} width={width} height="6" fill={c.plot} />
    <Label x={left + width / 2} y={y + 5} size={13} weight={650} tone={tone === c.axis ? c.muted : tone}>{children}</Label>
  </g>;
}

export function Wire({ d, tone = c.axis, width = 2, dash }) {
  return <path d={d} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

export function Cross({ x, y, size = 6, tone = c.danger }) {
  return <path d={`M${x - size} ${y - size}L${x + size} ${y + size}M${x + size} ${y - size}L${x - size} ${y + size}`}
    fill="none" stroke={tone} strokeWidth="2.6" strokeLinecap="round" />;
}

export function Tick({ x, y, size = 6, tone = c.secondary }) {
  return <path d={`M${x - size} ${y}L${x - size * 0.2} ${y + size * 0.8}L${x + size} ${y - size * 0.8}`}
    fill="none" stroke={tone} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />;
}

const glyphs = {
  sensor: tone => <>
    <path d="M0 -15V6" stroke={tone} strokeWidth="2" />
    <circle cx="0" cy="-15" r="3" fill={tone} />
    <path d="M-8 -20a11 11 0 0 0 0 10M8 -20a11 11 0 0 1 0 10" stroke={tone} strokeWidth="1.6" fill="none" />
    <rect x="-9" y="2" width="18" height="13" rx="2" fill={tone} fillOpacity=".18" stroke={tone} strokeWidth="1.7" />
  </>,
  switch: tone => <>
    <rect x="-21" y="-9" width="42" height="18" rx="3" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />
    {[-14, -5, 4, 13].map(x => <rect key={x} x={x - 2.5} y="-2" width="6" height="6" fill={tone} fillOpacity=".7" />)}
  </>,
  router: tone => <>
    <circle r="16" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />
    <path d="M-10 0H-3M-6 -3l3 3-3 3M10 0H3M6 -3l-3 3 3 3M0 -3V-10M-3 -7l3-3 3 3M0 3V10M-3 7l3 3 3-3" fill="none" stroke={tone} strokeWidth="1.7" />
  </>,
  server: tone => <>
    {[-15, -4, 7].map(y => <g key={y}>
      <rect x="-14" y={y} width="28" height="9" rx="1.5" fill={tone} fillOpacity=".18" stroke={tone} strokeWidth="1.6" />
      <circle cx="9" cy={y + 4.5} r="1.6" fill={tone} />
    </g>)}
  </>,
  laptop: tone => <>
    <rect x="-14" y="-13" width="28" height="19" rx="2" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />
    <path d="M-19 10H19L16 14H-16Z" fill={tone} fillOpacity=".3" stroke={tone} strokeWidth="1.5" />
  </>,
  firewall: tone => <>
    <rect x="-17" y="-15" width="34" height="30" rx="2" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />
    <path d="M-17 -5H17M-17 5H17M0 -15V-5M-8 -5V5M8 -5V5M0 5V15" stroke={tone} strokeWidth="1.5" />
  </>,
  database: tone => <>
    <path d="M-14 -11V11c0 6 28 6 28 0V-11" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />
    <ellipse cy="-11" rx="14" ry="5" fill={tone} fillOpacity=".3" stroke={tone} strokeWidth="1.8" />
  </>,
  cloud: tone => <path d="M-13 11a9 9 0 0 1-1-18 12 12 0 0 1 22-3 10 10 0 0 1 6 21Z" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />,
  chip: tone => <>
    <rect x="-12" y="-12" width="24" height="24" rx="2.5" fill={tone} fillOpacity=".18" stroke={tone} strokeWidth="1.8" />
    <path d="M-6 -12V-17M0 -12V-17M6 -12V-17M-6 12V17M0 12V17M6 12V17M-12 -6H-17M-12 0H-17M-12 6H-17M12 -6H17M12 0H17M12 6H17" stroke={tone} strokeWidth="1.6" />
  </>,
  gateway: tone => <>
    <rect x="-18" y="-4" width="36" height="17" rx="3" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.8" />
    <path d="M-11 -4V-16M11 -4V-16" stroke={tone} strokeWidth="1.8" />
    <circle cx="-9" cy="5" r="1.8" fill={tone} /><circle cx="-2" cy="5" r="1.8" fill={tone} />
  </>,
};

/** Recognisable device, about 40 units across, with its name underneath. */
export function Device({ kind, x, y, label, sub, tone = c.primary, muted = false, size = 14, labelY = 34, scale = 1 }) {
  return <g>
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={muted ? 0.45 : 1}>
      <circle r="21" fill={c.plot} />
      {glyphs[kind](tone)}
    </g>
    {label && <Label x={x} y={y + labelY} size={size} tone={muted ? c.muted : c.ink}>{label}</Label>}
    {sub && <Label x={x} y={y + labelY + 16} size={13} weight={500} tone={c.muted}>{sub}</Label>}
  </g>;
}

/**
 * Adjacent fields of a packet, address or register. `size` sets each field's share of
 * the width; the names stay readable because `note` can sit below a narrow field.
 */
export function Fields({ x, y, w, h = 34, items, size = 13, mono = false }) {
  const total = items.reduce((sum, item) => sum + item.size, 0);
  let cursor = x;
  return <g>{items.map((item, index) => {
    const width = w * item.size / total;
    const left = cursor;
    cursor += width;
    const tone = item.tone ?? c.primary;
    return <g key={index}>
      <rect x={left} y={y} width={width} height={h} fill={c.plot} />
      <rect x={left} y={y} width={width} height={h} fill={tone} fillOpacity={item.strong ? 0.28 : 0.1} stroke={tone}
        strokeWidth={item.strong ? 2.2 : 1.4} strokeDasharray={item.dash} />
      {item.label && <HaloLabel x={left + width / 2} y={y + h / 2 + 5} size={item.textSize ?? size} mono={mono} strokeWidth={0}
        weight={item.strong ? 700 : 600}>{item.label}</HaloLabel>}
      {item.above && <Label x={left + width / 2} y={y - 7} size={13} weight={500} tone={c.muted}>{item.above}</Label>}
      {item.note && <Label x={left + width / 2} y={y + h + 17} size={13} weight={550} tone={tone}>{item.note}</Label>}
    </g>;
  })}</g>;
}

/**
 * Messages between lifelines, time running downwards. Each message is
 * { from, to, label, tone, lost, dash, side, sideAt }. `reached` limits how many are drawn.
 */
export function Ladder({ actors, messages, top = 26, step = 42, slope = 14, reached = messages.length, active, ghost = false, bottomPad = 16 }) {
  const bottom = top + 22 + messages.length * step + bottomPad;
  return <g>
    {actors.map(({ x, label, tone = c.axis }) => <g key={label}>
      <line x1={x} x2={x} y1={top} y2={bottom} stroke={tone} strokeWidth="2" />
      <Label x={x} y={top - 9} weight={700}>{label}</Label>
    </g>)}
    {ghost && messages.slice(reached).map((message, index) => {
      const y1 = top + 24 + (reached + index) * step;
      return <g key={index} opacity=".4">
        <Arrow x1={actors[message.from].x} y1={y1} x2={actors[message.to].x} y2={y1 + slope} color={c.axis} width={1.6} dashed="2 5" />
      </g>;
    })}
    {messages.slice(0, reached).map((message, index) => {
      const from = actors[message.from].x;
      const to = actors[message.to].x;
      const y1 = top + 24 + index * step;
      const y2 = y1 + slope;
      const tone = message.lost ? c.danger : message.tone ?? c.primary;
      const stopX = message.lost ? from + (to - from) * 0.55 : to;
      const stopY = message.lost ? y1 + slope * 0.55 : y2;
      return <g key={index}>
        <Arrow x1={from} y1={y1} x2={stopX} y2={stopY} color={tone} width={index === active ? 3.4 : 2}
          dashed={message.lost ? '5 4' : message.dash} />
        {message.lost && <Cross x={stopX + (to > from ? 11 : -11)} y={stopY + 1} />}
        <Label x={(from + to) / 2} y={y1 - 2} size={13} mono={message.mono} tone={message.lost ? c.danger : c.ink}>{message.label}</Label>
        {message.side && <Label x={actors[message.sideAt ?? message.to].x + (message.sideAnchor === 'end' ? -9 : 9)}
          y={y2 + 16} anchor={message.sideAnchor ?? 'start'} size={13} weight={550} tone={c.muted}>{message.side}</Label>}
      </g>;
    })}
  </g>;
}

export const ladderHeight = (count, { top = 26, step = 42, bottomPad = 16 } = {}) => top + 22 + count * step + bottomPad;

/** Work laid out against one clock. Tracks are { label, spans: [{ from, to, label, tone, dash }], marks }. */
export function Tracks({ x = 84, y = 14, w, tracks, limit, domain, ticks, unit, rowHeight = 28, gap = 14, format = String }) {
  const [start, end] = domain;
  const px = value => x + (value - start) * w / (end - start);
  const bottom = y + tracks.length * (rowHeight + gap);
  return <g>
    {ticks.map(tick => <g key={tick}>
      <line x1={px(tick)} x2={px(tick)} y1={y - 4} y2={bottom} stroke={c.grid} strokeWidth="1.2" />
      <Label x={px(tick)} y={bottom + 16} size={13} weight={500} tone={c.muted} mono>{format(tick)}</Label>
    </g>)}
    <line x1={x} x2={x + w} y1={bottom} y2={bottom} stroke={c.axis} />
    {limit && <g>
      <line x1={px(limit.at)} x2={px(limit.at)} y1={y - 6} y2={bottom} stroke={c.danger} strokeWidth="2.2" strokeDasharray="6 4" />
      <Label x={px(limit.at)} y={y - 11} anchor="end" size={13} tone={c.danger}>{limit.label}</Label>
    </g>}
    {unit && <Label x={x + w / 2} y={bottom + 34} size={13} weight={550} tone={c.muted}>{unit}</Label>}
    {tracks.map((track, row) => {
      const top = y + row * (rowHeight + gap);
      return <g key={track.label}>
        <Label x={x - 8} y={top + rowHeight / 2 + 5} anchor="end" size={13}>{track.label}</Label>
        <line x1={x} x2={x + w} y1={top + rowHeight} y2={top + rowHeight} stroke={c.grid} />
        {track.spans.map((span, index) => <g key={index}>
          <rect x={px(span.from)} y={top} width={Math.max(1, px(span.to) - px(span.from))} height={rowHeight} fill={span.tone ?? c.primary}
            fillOpacity={span.dash ? 0.05 : 0.2} stroke={span.tone ?? c.primary} strokeWidth="1.6" strokeDasharray={span.dash} />
          {span.label && <HaloLabel x={(px(span.from) + px(span.to)) / 2} y={top + rowHeight / 2 + 5} size={13} strokeWidth={0}>{span.label}</HaloLabel>}
        </g>)}
        {(track.marks ?? []).map((mark, index) => <g key={index}>
          <line x1={px(mark.at)} x2={px(mark.at)} y1={top - 5} y2={top + rowHeight + 3} stroke={mark.tone ?? c.danger} strokeWidth="2.4" />
          {mark.label && <Label x={px(mark.at) + 5} y={top + rowHeight / 2 + 5} anchor="start" size={13} tone={mark.tone ?? c.danger}>{mark.label}</Label>}
        </g>)}
      </g>;
    })}
  </g>;
}

export { Arrow, c };
