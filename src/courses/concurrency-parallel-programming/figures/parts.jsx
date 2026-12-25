import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Label, Mark, Note } from './base.jsx';

export * from './base.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A name, dash or shape repeats it.
 * a and b: the first and second thread, worker or request. good: finished, correct or guaranteed.
 * hold: a lock, a limit, a wait for a core, or time spent on preparing and sending. bad: a wrong result or no progress.
 * rest: waiting, empty or not in use.
 */
export const tone = {
  a: c.primary, b: c.violet, good: c.secondary, hold: c.warning, bad: c.danger, rest: c.axis,
};

/** One stretch of a lane. A waiting stretch is dashed and unfilled. */
export function Span({ x, y, w, h = 26, color, wait = false, strong = false, mono = false, children }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} />
    <rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={wait ? 0.03 : strong ? 0.4 : 0.2} stroke={color}
      strokeWidth={wait ? 1.4 : 1.7} strokeDasharray={wait ? '4 3' : undefined} />
    {children !== undefined && children !== '' && <Label x={x + w / 2} y={y + h / 2 + 5} size={13} mono={mono} halo="none">{children}</Label>}
  </g>;
}

/**
 * Threads as lanes, with time running to the right. A lane is [name, colour, spans].
 * A span is [from, to, text, kind]. The kind is 'wait', 'good', 'hold' or 'bad', or left out for running.
 */
export function Lanes({ x = 66, y = 10, w = 324, end, row = 36, h = 26, lanes, ticks, unit, tickText = String }) {
  const px = t => x + t * w / end;
  const bottom = y + lanes.length * row - (row - h) + 4;
  return <g>
    {lanes.map(([name, color, spans], k) => <g key={k}>
      <Label x={x - 8} y={y + k * row + h / 2 + 5} anchor="end" size={13} tone={c.ink}>{name}</Label>
      <line x1={x} x2={x + w} y1={y + k * row + h} y2={y + k * row + h} stroke={c.grid} strokeWidth="1.2" />
      {spans.map(([from, to, text, kind], i) => <Span key={i} x={px(from) + 1} y={y + k * row} w={Math.max(1, px(to) - px(from) - 2)} h={h}
        wait={kind === 'wait'} strong={kind === 'bad' || kind === 'good'} color={kind === 'wait' ? tone.rest : tone[kind] ?? color}>{text}</Span>)}
    </g>)}
    {ticks && <>
      <line x1={x} x2={x + w} y1={bottom} y2={bottom} stroke={c.axis} strokeWidth="1.4" />
      {ticks.map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={bottom} y2={bottom + 5} stroke={c.axis} strokeWidth="1.4" />
        <Label x={px(t)} y={bottom + 19} size={13} weight={500} mono tone={c.muted}>{tickText(t)}</Label></g>)}
      {unit && <Note x={x + w / 2} y={bottom + 36}>{unit}</Note>}
    </>}
  </g>;
}

/** Dashed upright line at one moment, with its name at the top or bottom. */
export function Moment({ x, y1, y2, color = tone.hold, anchor = 'middle', at = 'top', dx = 0, children }) {
  return <g>
    <line x1={x} x2={x} y1={y1} y2={y2} stroke={color} strokeWidth="2" strokeDasharray="5 3" />
    {children && <Mark x={x + dx} y={at === 'top' ? y1 - 6 : y2 + 16} anchor={anchor} color={color}>{children}</Mark>}
  </g>;
}
