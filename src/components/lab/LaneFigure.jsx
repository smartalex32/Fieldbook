import React from 'react';
import { LabInstrument, PlaybackBar, usePlayhead } from './LabBench.jsx';
import { Metrics } from './PlotKit.jsx';
import { Arrow, c, Cross, Label } from './SystemFigure.jsx';
import './lane-lab.css';

/*
 * Machines as horizontal lanes against one clock, with the messages between them. Coordinates are
 * SVG units, so the parts work in a 400-unit StaticFigure and in a measured lab Drawing.
 */

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap = 16, size = 13, ...rest }) {
  return lines.map((line, index) => <Label key={index} y={y + index * gap} size={size} {...rest}>{line}</Label>);
}

/** Quiet supporting label. */
export function Note({ tone = c.muted, ...rest }) {
  return <Label size={13} weight={550} tone={tone} {...rest} />;
}

/** Heading of one part of a drawing. */
export function Head({ x = 8, anchor = 'start', tone = c.ink, ...rest }) {
  return <Label x={x} anchor={anchor} size={13} weight={700} tone={tone} {...rest} />;
}

export const Rule = ({ y, x1 = 8, x2 = 392 }) => <path d={`M${x1} ${y}H${x2}`} stroke={c.line} />;

/** One stored value, queued message or log entry. */
export function Cell({ x, y, w = 30, h = 26, tone = c.primary, strong = false, dash, mono = false, size = 13, ink = c.ink, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={tone} fillOpacity={dash ? 0.03 : strong ? 0.32 : 0.13} stroke={tone}
      strokeWidth={strong ? 2.2 : 1.5} strokeDasharray={dash} />
    {children !== undefined && <Label x={x + w / 2} y={y + h / 2 + 4.8} size={size} mono={mono} halo="none" tone={ink}>{children}</Label>}
  </g>;
}

/** Row of adjacent cells: a queue, a log or a partition. An item is a label or { label, ...cell props }. */
export function Slots({ x, y, w = 30, h = 26, gap = 0, items, from, ...rest }) {
  return items.map((entry, index) => {
    const { label, ...own } = typeof entry === 'object' && entry !== null ? entry : { label: entry };
    return <g key={index}>
      <Cell x={x + index * (w + gap)} y={y} w={w} h={h} {...rest} {...own}>{label}</Cell>
      {from !== undefined && <Note x={x + index * (w + gap) + w / 2} y={y + h + 15} mono>{from + index}</Note>}
    </g>;
  });
}

/** Mark that points at one cell from above, or from below with `up`. (x, y) is the tip. */
export function Pointer({ x, y, up = false, length = 16, tone = c.accent, label, anchor = 'middle', dx = 0 }) {
  const far = up ? y + length : y - length;
  return <g>
    <Arrow x1={x} y1={far} x2={x} y2={y} color={tone} width={2.2} />
    {label && <Label x={x + dx} y={up ? far + 14 : far - 5} anchor={anchor} size={13} tone={tone}>{label}</Label>}
  </g>;
}

/** Display of a kiosk or phone, with a few lines of text. */
export function Screen({ x, y, w = 96, h = 56, lines = [], tone = c.axis, title }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} stroke={tone} strokeWidth="2.2" />
    <path d={`M${x + w / 2 - 9} ${y + h}v6M${x + w / 2 + 9} ${y + h}v6M${x + w / 2 - 17} ${y + h + 6}h34`} stroke={tone} strokeWidth="2" fill="none" />
    {title && <Label x={x + w / 2} y={y - 7} size={13} weight={700}>{title}</Label>}
    <Lines x={x + w / 2} y={y + h / 2 + 5 - (lines.length - 1) * 8} lines={lines} halo="none" />
  </g>;
}

/** Page with a folded corner: a record, a contract or a report. */
export function Page({ x, y, w, h, tone = c.axis, title, lines = [], dash, strong = false, mono = false, gap = 17 }) {
  const outline = `M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`;
  return <g>
    <path d={outline} fill={c.plot} />
    <path d={outline} fill={tone} fillOpacity={dash ? 0.03 : strong ? 0.24 : 0.08} stroke={tone} strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={tone} strokeWidth="1.4" />
    {title && <Label x={x + 8} y={y + 18} anchor="start" size={13} weight={700} halo="none">{title}</Label>}
    <Lines x={x + 8} y={y + (title ? 36 : 19)} anchor="start" lines={lines} gap={gap} weight={550} mono={mono} halo="none" />
  </g>;
}

/** Message as an envelope centred on (x, y). */
export function Envelope({ x, y, w = 26, h = 17, tone = c.accent, dash }) {
  return <g>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="2" fill={c.plot} />
    <path d={`M${x - w / 2} ${y - h / 2}h${w}v${h}h${-w}ZL${x} ${y + 1}L${x + w / 2} ${y - h / 2}`} fill={tone} fillOpacity=".22" stroke={tone}
      strokeWidth="1.6" strokeLinejoin="round" strokeDasharray={dash} />
  </g>;
}

export function Padlock({ x, y, tone = c.warning, open = false }) {
  return <g fill="none" stroke={tone} strokeWidth="1.8">
    <path d={`M${x - 5} ${y - 2}v-5a5 5 0 0 1 10 0${open ? '' : 'v5'}`} />
    <rect x={x - 8} y={y - 2} width="16" height="12" rx="2" fill={tone} fillOpacity=".3" />
  </g>;
}

export const lanesHeight = (count, { y = 26, gap = 62, foot = 26, unit = true } = {}) => y + (count - 1) * gap + foot + (unit ? 40 : 22);

function Message({ x1, y1, x2, y2, message, at, now, ghost }) {
  const { arrive, label, tone = c.accent, lost, dash, side = 'right', along = 0.5, dx = 0, dy = 0 } = message;
  if (at > now) return ghost ? <g opacity=".45"><Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={c.axis} width={1.6} dashed="2 5" /></g> : null;
  const stop = lost ? 0.55 : 1;
  const done = Math.min(stop, arrive > at ? (now - at) / (arrive - at) : 1);
  const [ex, ey] = [x1 + (x2 - x1) * done, y1 + (y2 - y1) * done];
  const colour = lost && done >= stop ? c.danger : tone;
  const down = y2 > y1;
  const right = side === 'right';
  return <g>
    {done < stop ? <>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={colour} strokeWidth="2.4" />
      <circle cx={ex} cy={ey} r="5.5" fill={colour} stroke={c.plot} strokeWidth="1.6" />
    </> : <Arrow x1={x1} y1={y1} x2={ex} y2={ey} color={colour} width={2.3} dashed={lost ? '5 4' : dash} />}
    {lost && done >= stop && <Cross x={ex + (x2 - x1) * 0.06} y={ey + (y2 - y1) * 0.14} />}
    {label && done > 0 && <Label x={x1 + (x2 - x1) * along + (right ? 7 : -7) + dx} y={y1 + (y2 - y1) * along + (down === right ? -3 : 13) + dy}
      anchor={right ? 'start' : 'end'} size={13} tone={lost && done >= stop ? c.danger : c.ink}>{label}</Label>}
  </g>;
}

/**
 * Lanes take { name, sub, down: [[from, to]] }. Messages take { from, to, at, arrive, label, tone, lost, dash, side, along, dx, dy },
 * spans { lane, from, to, label, tone, dash }, events { lane, at, label, tone, below, anchor, hollow } and marks { at, label, tone, lanes }.
 * Nothing after `now` is drawn, except as a faint outline with `ghost`. `children(px, laneY)` adds more on the same scales.
 */
export function Lanes({ x = 72, y = 26, w = 316, gap = 62, foot = 26, lanes, domain, ticks = [], unit, format = String,
  messages = [], spans = [], events = [], marks = [], now = Infinity, ghost = false, cursor = false, children }) {
  const [start, end] = domain;
  const px = time => x + (time - start) * w / (end - start);
  const laneY = index => y + index * gap;
  const bottom = laneY(lanes.length - 1) + foot;
  return <g>
    {ticks.map(tick => <g key={tick}>
      <line x1={px(tick)} x2={px(tick)} y1={y - 8} y2={bottom} stroke={c.grid} strokeWidth="1.2" />
      <Note x={px(tick)} y={bottom + 15} weight={500} mono>{format(tick)}</Note>
    </g>)}
    {ticks.length > 0 && <line x1={x} x2={x + w} y1={bottom} y2={bottom} stroke={c.axis} />}
    {unit && <Note x={x + w / 2} y={bottom + 33}>{unit}</Note>}
    {marks.filter(({ at }) => at <= now || ghost).map(({ at, label, tone = c.warning, lanes: [first, last] = [0, lanes.length - 1], anchor = 'middle', labelY }) => <g key={at + label}>
      <line x1={px(at)} x2={px(at)} y1={laneY(first) - 15} y2={laneY(last) + 15} stroke={tone} strokeWidth="2.2" strokeDasharray="5 4" />
      {label && <Label x={px(at) + (anchor === 'start' ? -4 : anchor === 'end' ? 4 : 0)} y={labelY ?? laneY(first) - 19} anchor={anchor} size={13} tone={tone}>{label}</Label>}
    </g>)}
    {lanes.map(({ name, sub, tone = c.axis, down = [] }, index) => <g key={name}>
      <line x1={x} x2={x + w} y1={laneY(index)} y2={laneY(index)} stroke={tone} strokeWidth="2.2" />
      {down.filter(([from]) => from <= now).map(([from, to = end]) => <g key={from}>
        <line x1={px(from)} x2={px(Math.min(to, now))} y1={laneY(index)} y2={laneY(index)} stroke={c.plot} strokeWidth="5" />
        <line x1={px(from)} x2={px(Math.min(to, now))} y1={laneY(index)} y2={laneY(index)} stroke={c.danger} strokeWidth="2" strokeDasharray="2 5" />
        <Cross x={px(from)} y={laneY(index)} />
      </g>)}
      <Label x={x - 8} y={laneY(index) + (sub ? -2 : 5)} anchor="end" size={13} weight={700}>{name}</Label>
      {sub && <Note x={x - 8} y={laneY(index) + 14} anchor="end">{sub}</Note>}
    </g>)}
    {spans.filter(({ from }) => from < now || (ghost && from !== undefined)).map(({ lane, from, to, label, tone = c.primary, dash }, index) => {
      const early = from >= now;
      const right = px(early ? to : Math.min(to, now));
      return <g key={index} opacity={early ? 0.4 : 1}>
        <rect x={px(from)} y={laneY(lane) - 9} width={Math.max(1, right - px(from))} height="18" rx="2" fill={c.plot} />
        <rect x={px(from)} y={laneY(lane) - 9} width={Math.max(1, right - px(from))} height="18" rx="2" fill={tone} fillOpacity={dash || early ? 0.05 : 0.25} stroke={tone}
          strokeWidth="1.5" strokeDasharray={early ? '2 4' : dash} />
        {label && !early && now >= to && <Label x={(px(from) + px(to)) / 2} y={laneY(lane) + 4.8} size={13} halo="none">{label}</Label>}
      </g>;
    })}
    {messages.map((message, index) => <Message key={index} message={message} at={message.at} now={now} ghost={ghost}
      x1={px(message.at)} y1={laneY(message.from)} x2={px(message.arrive)} y2={laneY(message.to)} />)}
    {events.filter(({ at }) => at <= now).map(({ lane, at, label, tone = c.ink, below = false, anchor = 'middle', hollow = false, dx = 0, dy = 0 }, index) => <g key={index}>
      <circle cx={px(at)} cy={laneY(lane)} r="4.8" fill={hollow ? c.plot : tone} stroke={tone} strokeWidth="2" />
      {label && <Label x={px(at) + (anchor === 'start' ? -5 : anchor === 'end' ? 5 : 0) + dx} y={laneY(lane) + (below ? 20 : -11) + dy} anchor={anchor} size={13} tone={tone}>{label}</Label>}
    </g>)}
    {cursor && Number.isFinite(now) && <line x1={px(Math.min(now, end))} x2={px(Math.min(now, end))} y1={y - 8} y2={bottom} stroke={c.ink} strokeWidth="1.6" />}
    {children?.(px, laneY)}
  </g>;
}

/** Playhead over a history. A step goes to the next listed moment, and a step from the last one starts again. */
export function useMoments(times, { rate = times.at(-1) / 6, initial = times[0] } = {}) {
  const clock = usePlayhead({ duration: times.at(-1), rate, initial });
  const next = times.find(time => time > clock.time + 1e-6);
  return { ...clock, step: () => clock.seek(next ?? times[0]), reset: () => clock.seek(times[0]) };
}

/** Lab surface for the lane drawings, ending with one caption. */
export function LaneLab({ children, caption }) {
  return <LabInstrument className="system-lab lane-lab">
    {children}
    <p className="lab-caption">{caption}</p>
  </LabInstrument>;
}

export function LanePlayback({ clock, stepLabel = 'Next step', readout }) {
  return <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel={stepLabel} readout={readout} />;
}

/** One sentence about the current state, followed by its numbers. */
export function Outcome({ children, items, quiet = false }) {
  return <div className="lane-outcome" aria-live={quiet ? 'off' : 'polite'}>
    <p>{children}</p>
    <Metrics items={items} />
  </div>;
}
