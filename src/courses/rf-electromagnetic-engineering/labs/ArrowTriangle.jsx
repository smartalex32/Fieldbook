import React from 'react';
import { Arrow, c, tone } from './LabParts.jsx';

const size = ([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1);

/** Two arrows and their sum from arrowLayout. Thin links join the tips when the arrows are drawn in rows. */
export default function ArrowTriangle({ layout, first = tone.sent, second = tone.back }) {
  const { first: one, second: two, sum, inLine } = layout;
  const draw = (at, props, head) => size(at) >= 1 && <Arrow x1={at[0]} y1={at[1]} x2={at[2]} y2={at[3]} head={Math.min(head, size(at))} {...props} />;
  const tips = [[two[2], two[3], sum[2], sum[3]]];
  const links = size(one) < 1 ? [[two[0], two[1], sum[0], sum[1]], ...tips] : [[one[0], one[1], sum[0], sum[1]], [one[2], one[3], two[0], two[1]], ...tips];
  return <g>
    {inLine && <path d={links.map(([x1, y1, x2, y2]) => `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`).join('')} fill="none" stroke={c.muted} strokeWidth="1.2" />}
    {draw(one, { color: first, width: 3 }, 9)}{draw(two, { color: second, width: 3, dashed: '7 3' }, 9)}
    {size(sum) >= 4 ? draw(sum, { color: tone.total, width: 4 }, 11) : <circle cx={sum[0]} cy={sum[1]} r="4.5" fill={tone.total} />}
  </g>;
}
