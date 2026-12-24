import React, { createContext, useContext } from 'react';
import { c, Cross, Label, Tick } from '../../components/lab/SystemFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * answer (blue): what the system produced, such as an answer, a draft, a score or a candidate release.
 * truth (teal): the reference, current evidence and any result that agrees with them.
 * review (orange, always a diamond): a request that needs human review.
 * human (violet): a decision or rating made by a person.
 * limit (amber): a threshold, gate or interval.
 * fail (rose): wrong, missed, failed or missing.
 * plain (grey): context, a baseline, an old revision or a self-service request.
 */
export const tone = {
  answer: c.primary, truth: c.secondary, review: c.accent, human: c.violet, limit: c.warning, fail: c.danger, plain: c.muted,
};

export const range = count => Array.from({ length: count }, (_, index) => index);

/** Labs draw at screen size. Figures shrink with a phone, so Illustration.jsx sets larger text for them. */
export const TextSize = createContext(13);

/** Label in the text size of its drawing. */
export function Note({ size, ...rest }) {
  const usual = useContext(TextSize);
  return <Label size={size ?? usual} {...rest} />;
}

/** Consecutive lines of one label. */
export function Lines({ y, lines, gap, ...rest }) {
  const size = useContext(TextSize);
  const step = gap ?? size + 3;
  return lines.map((line, index) => <Note key={index} y={y + index * step} {...rest}>{line}</Note>);
}

/** Result of one check. An unknown result is a dashed ring with a question mark, so it never looks like a pass or a failure. */
export function Outcome({ x, y, kind, r = 10 }) {
  const colour = { pass: tone.truth, fail: tone.fail, unknown: c.muted }[kind];
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} />
    <circle cx={x} cy={y} r={r} fill={colour} fillOpacity=".14" stroke={colour} strokeWidth="1.8" strokeDasharray={kind === 'unknown' ? '3 3' : undefined} />
    {kind === 'pass' ? <Tick x={x} y={y} size={r * 0.48} /> : kind === 'fail' ? <Cross x={x} y={y} size={r * 0.42} />
      : <Note x={x} y={y + 5} halo="none" weight={700}>?</Note>}
  </g>;
}

/** Page of a station document. An old revision is grey and dashed. */
export function Page({ x, y, w = 84, h = 74, title, old = false, tone: colour = old ? c.muted : tone.truth, value, note, strong = false }) {
  return <g>
    <path d={`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`} fill={c.plot} />
    <path d={`M${x} ${y}H${x + w - 12}L${x + w} ${y + 12}V${y + h}H${x}Z`} fill={colour} fillOpacity={strong ? 0.2 : 0.08}
      stroke={colour} strokeWidth={strong ? 2.4 : 1.6} strokeDasharray={old ? '5 3' : undefined} strokeLinejoin="round" />
    <path d={`M${x + w - 12} ${y}V${y + 12}H${x + w}`} fill="none" stroke={colour} strokeWidth="1.4" />
    {title && <Note x={x + 7} y={y + 18} anchor="start" weight={700}>{title}</Note>}
    {value && <Label x={x + w / 2} y={y + (note ? h / 2 + 11 : h / 2 + 15)} size={16} weight={700}>{value}</Label>}
    {note && <Note x={x + w / 2} y={y + h - 9} tone={c.muted} weight={550}>{note}</Note>}
  </g>;
}

/** Something the assistant said. The tail points down from `tail`, an x position. */
export function Speech({ x, y, w, lines, tail, tone: colour = tone.answer }) {
  const step = Math.max(17, useContext(TextSize) + 3);
  const h = 31 + (lines.length - 1) * step;
  const d = `M${x + 7} ${y}H${x + w - 7}Q${x + w} ${y} ${x + w} ${y + 7}V${y + h - 7}Q${x + w} ${y + h} ${x + w - 7} ${y + h}`
    + (tail ? `H${tail + 8}L${tail} ${y + h + 10}L${tail - 6} ${y + h}` : '') + `H${x + 7}Q${x} ${y + h} ${x} ${y + h - 7}V${y + 7}Q${x} ${y} ${x + 7} ${y}Z`;
  return <g>
    <path d={d} fill={c.plot} />
    <path d={d} fill={colour} fillOpacity=".1" stroke={colour} strokeWidth="1.6" strokeLinejoin="round" />
    {lines.map((line, index) => <Note key={index} x={x + w / 2} y={y + 21 + index * step} halo="none">{line}</Note>)}
  </g>;
}

export function Person({ x, y, tone: colour = tone.human, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill={colour} fillOpacity=".2" stroke={colour} strokeWidth="1.8">
    <circle cy="-9" r="8" /><path d="M-15 17a15 14 0 0 1 30 0Z" strokeLinejoin="round" />
  </g>;
}

/** One request. Orange diamond: needs human review. Grey disc: self-service. */
export function Request({ x, y, review = false, r = 5, missed = false }) {
  return <g>
    {review ? <path d={`M${x} ${y - r * 1.2}L${x + r * 1.2} ${y}L${x} ${y + r * 1.2}L${x - r * 1.2} ${y}Z`} fill={tone.review} stroke={c.plot} strokeWidth="1" />
      : <circle cx={x} cy={y} r={r * 0.92} fill={tone.plain} fillOpacity=".75" stroke={c.plot} strokeWidth="1" />}
    {missed && <circle cx={x} cy={y} r={r * 1.5} fill="none" stroke={tone.fail} strokeWidth="1.8" />}
  </g>;
}

/** Grid of equal squares. `fill(index)` returns [colour, opacity]. */
export function Squares({ x, y, count, columns, size = 10, gap = 3, fill }) {
  return range(count).map(index => {
    const [colour, opacity = 0.4, dash] = fill(index);
    return <rect key={index} x={x + (index % columns) * (size + gap)} y={y + Math.floor(index / columns) * (size + gap)} width={size} height={size} rx="2"
      fill={colour} fillOpacity={opacity} stroke={colour} strokeWidth="1.3" strokeDasharray={dash} />;
  });
}

/**
 * Chart frame. The plotting area starts at (x, y) and is w by h. Ticks are values or [value, text].
 * Leave about 44 units at the left for tick labels, 20 above for the y title and 38 below for x ticks and title.
 */
export function Chart({ x = 46, y = 30, w, h, xDomain, yDomain, xTicks = [], yTicks = [], xTitle, yTitle, children }) {
  const px = value => x + (value - xDomain[0]) * w / (xDomain[1] - xDomain[0]);
  const py = value => y + h - (value - yDomain[0]) * h / (yDomain[1] - yDomain[0]);
  const pair = tick => Array.isArray(tick) ? tick : [tick, String(tick)];
  return <g>
    {yTicks.map(pair).map(([value, text]) => <g key={value}>
      <path d={`M${x} ${py(value)}H${x + w}`} stroke={c.grid} strokeWidth="1.2" />
      <Note x={x - 7} y={py(value) + 5} anchor="end" weight={500} mono tone={c.muted}>{text}</Note>
    </g>)}
    {xTicks.map(pair).map(([value, text]) => <Note key={value} x={px(value)} y={y + h + 18} weight={500} mono tone={c.muted}>{text}</Note>)}
    <path d={`M${x} ${y}V${y + h}H${x + w}`} fill="none" stroke={c.axis} strokeWidth="1.4" />
    {yTitle && <Note x={x - 36} y={y - 14} anchor="start" weight={550} tone={c.muted}>{yTitle}</Note>}
    {xTitle && <Note x={x + w / 2} y={y + h + (xTicks.length ? 36 : 18)} weight={550} tone={c.muted}>{xTitle}</Note>}
    {children(px, py, { left: x, right: x + w, top: y, bottom: y + h })}
  </g>;
}

/** Line through [x, y] pairs in data units. */
export function Line({ points, px, py, tone: colour = tone.answer, width = 2.4, dash }) {
  return <path d={points.map(([x, y], index) => `${index ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('')}
    fill="none" stroke={colour} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

/** Matched results of two versions. Each task is one line from its baseline result to its candidate result. */
export function PairLines({ x1, x2, y, gap, tasks }) {
  const of = (a, b) => tasks.filter(([, , baseline, candidate]) => baseline === a && candidate === b);
  const both = of(1, 1), better = of(0, 1), worse = of(1, 0), neither = of(0, 0);
  const left = [...both, ...worse], right = [...both, ...better], leftFail = [...better, ...neither], rightFail = [...worse, ...neither];
  const divide = y + Math.max(left.length, right.length) * gap;
  const place = (task, passes, fails) => passes.includes(task) ? y + (passes.indexOf(task) + 0.5) * gap : divide + 12 + (fails.indexOf(task) + 0.5) * gap;
  return <g>
    <path d={`M${x1 - 14} ${divide + 6}H${x2 + 14}`} stroke={c.axis} strokeWidth="1.3" strokeDasharray="4 4" />
    {[[both, c.muted], [neither, c.muted], [better, tone.truth], [worse, tone.fail]].flatMap(([list, colour]) => list.map(task => {
      const from = place(task, left, leftFail), to = place(task, right, rightFail);
      return <g key={task[0]}>
        <path d={`M${x1} ${from}L${x2} ${to}`} stroke={colour} strokeWidth={colour === c.muted ? 1.5 : 2.4} strokeDasharray={colour === tone.fail ? '6 3' : undefined} />
        <circle cx={x1} cy={from} r="4" fill={task[2] ? tone.truth : tone.fail} /><circle cx={x2} cy={to} r="4" fill={task[3] ? tone.truth : tone.fail} />
      </g>;
    }))}
  </g>;
}

/** Height that PairLines needs. */
export const pairHeight = (tasks, gap) => 12 + gap * (Math.max(...[2, 3].map(side => tasks.filter(task => task[side]).length)) + Math.max(...[2, 3].map(side => tasks.filter(task => !task[side]).length)));

/** Head counts of fair tosses. The bars at least as lopsided as `split` are filled. */
export function TossBars({ x, y, w, h, ways, split }) {
  const total = ways.reduce((sum, count) => sum + count, 0);
  const pitch = w / ways.length;
  const most = Math.max(...ways);
  const low = Math.min(split, ways.length - 1 - split);
  return <g>
    {ways.map((count, heads) => {
      const tail = heads <= low || heads >= ways.length - 1 - low;
      const tall = Math.max(1.5, count / most * h);
      const cx = x + (heads + 0.5) * pitch;
      return <g key={heads}>
        <rect x={cx - pitch * 0.36} y={y + h - tall} width={pitch * 0.72} height={tall} fill={tail ? tone.limit : c.muted} fillOpacity={tail ? 0.6 : 0.2} stroke={tail ? tone.limit : c.muted} strokeWidth="1.4" />
        {total < 10000 && <Note x={cx} y={y + h - tall - 6} mono weight={500}>{count}</Note>}
        <Note x={cx} y={y + h + 18} mono weight={heads === split ? 700 : 500} tone={heads === split ? c.ink : c.muted}>{heads}</Note>
      </g>;
    })}
    <path d={`M${x} ${y + h}h${w}`} stroke={c.axis} strokeWidth="1.4" />
  </g>;
}

/** Range on a horizontal axis with a mark for the measured value. */
export function Interval({ from, to, at, y, tone: colour = tone.limit, mark = tone.answer, r = 5 }) {
  return <g>
    <path d={`M${from} ${y}H${to}M${from} ${y - 6}v12M${to} ${y - 6}v12`} stroke={colour} strokeWidth="2.4" strokeLinecap="round" />
    {at !== undefined && <circle cx={at} cy={y} r={r} fill={mark} stroke={c.plot} strokeWidth="1.4" />}
  </g>;
}
