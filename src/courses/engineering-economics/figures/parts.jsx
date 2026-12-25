import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Mark } from '../../../components/lab/SceneFigure.jsx';

export { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
export { Mark, Note, Tank, Water } from '../../../components/lab/SceneFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Area } from '../../../components/lab/MotionFigure.jsx';
export { Bar, Colleague, Guide, Reach, Sheet, Strip, Text } from '../../../components/lab/WorkFigure.jsx';

/*
 * One meaning per colour in every figure and lab of this course. Direction, dash or label repeats it.
 * out: money paid. in: money received or saved. today: a value moved to today, and any total of such values.
 * first: the standard or existing option. second: the efficient or new option.
 * upkeep: maintenance, where it is shown apart from other payments.
 * limit: a required level, a break-even point or a switch. wrong: infeasible, double counted or missing.
 */
export const tone = {
  out: c.accent, in: c.secondary, today: c.primary, first: c.ink, second: c.violet, upkeep: c.cyan, limit: c.warning, wrong: c.danger, frame: c.axis,
};

/** Number with fixed digits and a true minus sign. */
export const show = (value, digits = 2) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace('-', '−');

/** Line of years. `at(year)` gives the horizontal position. */
export function Years({ y, at, years, x2, labelY = y + 18, name = true, labelled = true }) {
  return <g>
    <path d={`M${at(years[0])} ${y}H${x2 ?? at(years.at(-1))}`} stroke={c.axis} strokeWidth="2" />
    {years.map(year => <g key={year}><path d={`M${at(year)} ${y - 4}v8`} stroke={c.axis} strokeWidth="2" />
      {labelled && <Label x={at(year)} y={labelY} size={13} weight={500} tone={c.muted} mono>{name && year === years[0] ? 'year ' + year : year}</Label>}</g>)}
  </g>;
}

/** Payment below the line or receipt above it. `scale` is units of length per unit of money. */
export function Flow({ x, y, amount, scale = 1, color, text, dx = 0, width = 3, side }) {
  const end = y - amount * scale;
  return <g>
    <Arrow x1={x} y1={y} x2={x} y2={end} color={color ?? (amount < 0 ? tone.out : tone.in)} width={width} head={9} />
    {text !== undefined && <Label x={x + dx + (side ? 9 : 0)} y={side ? (y + end) / 2 + 5 : amount < 0 ? end + 16 : end - 7} anchor={side ? 'start' : 'middle'} size={13} mono>{text}</Label>}
  </g>;
}

/** Pump seen from the side, about 44 units wide, standing on y. */
export function Pump({ x, y, s = 1, color = tone.first, dash }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} fillOpacity={dash ? 0.03 : 0.18} stroke={color} strokeWidth="2" strokeDasharray={dash} strokeLinejoin="round">
    <path d="M-26 0H24M-20 0v-6M18 0v-6" fill="none" />
    <circle cx="-12" cy="-17" r="12" /><path d="M-12 -29H-4V-38" fill="none" strokeWidth="3" /><rect x="0" y="-26" width="24" height="18" rx="3" />
    <path d="M6 -26v18M12 -26v18M18 -26v18" strokeWidth="1.2" /><circle cx="-12" cy="-17" r="3.5" fillOpacity="1" />
  </g>;
}

/** Small tag that hangs from an object and shows its price. */
export function Price({ x, y, text, color = tone.out }) {
  const w = text.length * 8.4 + 22;
  return <g><path d={`M${x} ${y}l9 -11H${x + w}v22H${x + 9}Z`} fill={c.plot} stroke={color} strokeWidth="1.7" /><circle cx={x + 9} cy={y} r="2" fill={color} />
    <Label x={x + 7 + w / 2} y={y + 4.5} size={13} mono halo="none">{text}</Label></g>;
}

/** Round key: a coloured square and a name. */
export function KeyItem({ x, y, color, children, dash }) {
  return <g><rect x={x} y={y - 10} width="12" height="12" rx="2" fill={color} fillOpacity={dash ? 0.06 : 0.36} stroke={color} strokeWidth="1.6" strokeDasharray={dash} /><Mark x={x + 18} y={y} anchor="start">{children}</Mark></g>;
}
