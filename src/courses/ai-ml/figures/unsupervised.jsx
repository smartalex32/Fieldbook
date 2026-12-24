import React from 'react';
import { Arrow, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, groupTones, sample, tone } from '../drawing.jsx';
import { kMeans, mixtureHistory, principalProjection } from '../labs/classical/classical-models.js';

/** One reading coloured by its group. The second group is square, so colour is never the only cue. */
function Member({ x, y, group, r = 6 }) {
  return group === 1
    ? <rect x={x - r * 0.9} y={y - r * 0.9} width={r * 1.8} height={r * 1.8} fill={groupTones[1]} stroke={c.plot} strokeWidth="1.2" />
    : <circle cx={x} cy={y} r={r} fill={groupTones[0]} stroke={c.plot} strokeWidth="1.2" />;
}

function Centre({ x, y, group, hollow = false }) {
  return <path d={`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}`} stroke={hollow ? c.axis : groupTones[group]} strokeWidth={hollow ? 2 : 4} strokeLinecap="round" />;
}

function OneRound() {
  const px = value => 34 + value * 28;
  const readings = [2, 3, 9, 10];
  const line = y => <><Wire d={`M34 ${y}H370`} />{[0, 2, 4, 6, 8, 10, 12].map(tick => <Wire key={tick} d={`M${px(tick)} ${y - 4}V${y + 4}`} />)}</>;
  return <>
    <Label x={14} y={20} anchor="start" size={13}>1  Join the nearest centre</Label>
    {line(68)}
    <Wire d={`M${px(6)} 40V88`} dash="5 4" /><Label x={px(6)} y={36} size={13} tone={c.muted}>halfway</Label>
    {readings.map(value => <g key={value}>
      <Wire d={`M${px(value)} 68V52H${px(value < 6 ? 4 : 8)}V68`} tone={groupTones[value < 6 ? 0 : 1]} width={1.6} />
      <Member x={px(value)} y={68} group={value < 6 ? 0 : 1} />
    </g>)}
    <Centre x={px(4)} y={68} group={0} /><Centre x={px(8)} y={68} group={1} />
    <Label x={px(4)} y={94} size={13} mono>4</Label><Label x={px(8)} y={94} size={13} mono>8</Label>
    <Label x={14} y={130} anchor="start" size={13}>2  Move each centre to its group's average</Label>
    {line(168)}
    {readings.map(value => <Member key={value} x={px(value)} y={168} group={value < 6 ? 0 : 1} />)}
    <Arrow x1={px(4)} y1={152} x2={px(2.65)} y2={152} color={groupTones[0]} /><Arrow x1={px(8)} y1={152} x2={px(9.35)} y2={152} color={groupTones[1]} />
    <Centre x={px(2.5)} y={168} group={0} /><Centre x={px(9.5)} y={168} group={1} />
    <Label x={px(2.5)} y={194} size={13} mono>2.5</Label><Label x={px(9.5)} y={194} size={13} mono>9.5</Label>
    <Label x={200} y={222} size={13}>total squared distance: 10 before, 1 after</Label>
  </>;
}

const corners = [[0, 0], [4, 0], [0, 1], [4, 1]];
function StartMatters() {
  return <>{[['stuck', [[2, 0], [2, 1]]], ['better start', [[0, 0.5], [4, 0.5]]]].map(([name, start], index) => {
    const { choices, centers, total } = kMeans(corners, start, 3)[2];
    const x = value => 34 + index * 200 + value * 33;
    const y = value => 122 - value * 60;
    return <g key={name}>
      <Label x={x(2)} y={20} size={13}>{name}</Label>
      <rect x={x(0) - 22} y="34" width="176" height="116" rx="6" fill="none" stroke={c.axis} />
      {corners.map(([a, b], i) => <g key={i}>
        <Wire d={`M${x(a)} ${y(b)}L${x(centers[choices[i]][0])} ${y(centers[choices[i]][1])}`} tone={groupTones[choices[i]]} width={2} dash={choices[i] ? '6 4' : undefined} />
        <Member x={x(a)} y={y(b)} group={choices[i]} />
      </g>)}
      {centers.map(([a, b], group) => <Centre key={group} x={x(a)} y={y(b)} group={group} />)}
      <Label x={x(2)} y={172} size={13} mono>{'total ' + total}</Label>
    </g>;
  })}</>;
}

const bell = (x, middle) => Math.exp(-((x - middle) ** 2) / 2) / Math.sqrt(2 * Math.PI);
function SoftMembership() {
  const first = x => 0.6 * bell(x, 0);
  const second = x => 0.4 * bell(x, 3);
  const share = x => first(x) / (first(x) + second(x));
  return <>
    <Chart box={[30, 30, 384, 146]} xDomain={[-3, 6]} yDomain={[0, 0.26]} yLabel="weighted density">
      {(x, y) => <>
        <Curve points={sample(first, -3, 6)} x={x} y={y} stroke={groupTones[0]} />
        <Curve points={sample(second, -3, 6)} x={x} y={y} stroke={groupTones[1]} dash="7 4" />
        <Wire d={`M${x(1.5)} ${y(0.26)}V${y(0)}`} dash="4 4" />
        <circle cx={x(1.5)} cy={y(first(1.5))} r="5" fill={groupTones[0]} stroke={c.plot} />
        <circle cx={x(1.5)} cy={y(second(1.5))} r="5" fill={groupTones[1]} stroke={c.plot} />
        <Label x={x(-0.7)} y={y(0.06)} size={13} tone={groupTones[0]}>group 1</Label>
        <Label x={x(3.3)} y={y(0.05)} size={13} tone={groupTones[1]}>group 2</Label>
        <Label x={x(1.75)} y={y(0.225)} anchor="start" size={13}>reading at 1.5</Label>
      </>}
    </Chart>
    <Label x={30} y={172} anchor="start" size={13} tone={c.muted}>share of each reading given to group 1</Label>
    {[-1, 0, 1.5, 3, 4].map(value => {
      const x = 30 + (value + 3) * 354 / 9;
      const part = share(value);
      const angle = 2 * Math.PI * part;
      const [r, y] = [13, 198];
      return <g key={value}>
        <circle cx={x} cy={y} r={r} fill={groupTones[1]} fillOpacity=".55" stroke={c.ink} strokeWidth="1.2" />
        {part > 0.995
          ? <circle cx={x} cy={y} r={r} fill={groupTones[0]} stroke={c.ink} strokeWidth="1.2" />
          : <path d={`M${x} ${y}V${y - r}A${r} ${r} 0 ${part > 0.5 ? 1 : 0} 1 ${x + r * Math.sin(angle)} ${y - r * Math.cos(angle)}Z`} fill={groupTones[0]} />}
        {value !== 1.5 && <Label x={x} y={230} size={13} mono tone={c.muted}>{String(value).replace('-', '−')}</Label>}
        {value === 1.5 && <Label x={x} y={230} size={13} mono>60%</Label>}
      </g>;
    })}
  </>;
}

const studies = [1, 2, 3, 4, 5, 6].map(count => {
  const { history, parameters, points } = mixtureHistory(count, false);
  return { count, misfit: -2 * history[25].likelihood, charge: parameters * Math.log(points.length) };
});
function BicBalance() {
  return <>
    <Chart box={[48, 34, 384, 184]} xDomain={[0.4, 6.6]} yDomain={[0, 800]} xTicks={[1, 2, 3, 4, 5, 6]} yTicks={[0, 200, 400, 600, 800]} xLabel="number of groups" yLabel="BIC, lower is better"
      over={(x, y) => studies.map(({ count, misfit, charge }) => <Label key={count} x={x(count)} y={y(misfit + charge) - 7} size={13} mono weight={count === 3 ? 750 : 550}>{Math.round(misfit + charge)}</Label>)}>
      {(x, y) => studies.map(({ count, misfit, charge }) => <g key={count}>
        <rect x={x(count) - 17} y={y(misfit)} width="34" height={y(0) - y(misfit)} fill={tone.error} fillOpacity={count === 3 ? 0.5 : 0.25} stroke={tone.error} />
        <rect x={x(count) - 17} y={y(misfit + charge)} width="34" height={y(misfit) - y(misfit + charge)} fill={tone.limit} fillOpacity={count === 3 ? 0.6 : 0.3} stroke={tone.limit} />
      </g>)}
    </Chart>
    <rect x="70" y="236" width="13" height="13" fill={tone.error} fillOpacity=".35" stroke={tone.error} /><Label x={89} y={247} anchor="start" size={13}>misfit</Label>
    <rect x="166" y="236" width="13" height="13" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} /><Label x={185} y={247} anchor="start" size={13}>charge for settings</Label>
  </>;
}

// The lab's fifty readings, rescaled so their covariance is exactly [[5, 2], [2, 2]].
const axis = [2 / Math.sqrt(5), 1 / Math.sqrt(5)];
const long = principalProjection(30).scores.map(score => score / 2 * Math.sqrt(6));
const short = principalProjection(120).scores;
const cloud = long.map((score, i) => [score * axis[0] - short[i] * axis[1], score * axis[1] + short[i] * axis[0]]);
function MainDirections() {
  const spread = Math.sqrt(6);
  return <Chart box={[34, 34, 384, 226]} xDomain={[-7, 7]} yDomain={[-3.84, 3.84]} xTicks={[-6, -3, 0, 3, 6]} yTicks={[-3, 0, 3]} xLabel="sensor 1, minus its average" yLabel="sensor 2, minus its average"
    over={(x, y) => <>
      <Arrow x1={x(0)} y1={y(0)} x2={x(2 * spread * axis[0])} y2={y(2 * spread * axis[1])} color={tone.model} width={3.4} />
      <Arrow x1={x(0)} y1={y(0)} x2={x(-2 * axis[1])} y2={y(2 * axis[0])} color={tone.limit} width={3.4} />
      <Label x={x(6.8)} y={y(3.1)} anchor="end" size={13} tone={tone.model}>1st: variance 6</Label>
      <Label x={x(-1.3)} y={y(2.35)} anchor="end" size={13} tone={tone.limit}>2nd: variance 1</Label>
    </>}>
    {(x, y) => <>
      {cloud.map(([a, b], i) => <circle key={i} cx={x(a)} cy={y(b)} r="4" fill={tone.data} stroke={c.plot} />)}
    </>}
  </Chart>;
}

function ProjectAndRebuild() {
  return <Chart box={[34, 34, 384, 242]} xDomain={[0, 4]} yDomain={[0, 2.377]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 1, 2]} xLabel="sensor 1, minus its average" yLabel="sensor 2, minus its average"
    over={(x, y) => <>
      <Label x={x(3) + 12} y={y(1) + 5} anchor="start" size={13} tone={tone.data}>reading (3, 1)</Label>
      <Label x={x(2.8) - 6} y={y(1.4) - 14} anchor="end" size={13} tone={tone.model}>rebuilt (2.8, 1.4)</Label>
      <Label x={x(2.93)} y={y(1.22) + 3} anchor="start" size={13} tone={tone.error}>lost 0.45</Label>
      <Label x={x(1.55)} y={y(0.5)} anchor="start" size={13} tone={tone.model}>score 3.13</Label>
    </>}>
    {(x, y) => <>
      <Curve points={[[0, 0], [4.6, 2.3]]} x={x} y={y} width={1.8} dash="6 4" />
      <Curve points={[[0, 0], [2.8, 1.4]]} x={x} y={y} width={4} />
      <Curve points={[[3, 1], [2.8, 1.4]]} x={x} y={y} stroke={tone.error} width={3} />
      <circle cx={x(3)} cy={y(1)} r="6.5" fill={tone.data} stroke={c.plot} strokeWidth="1.5" />
      <circle cx={x(2.8)} cy={y(1.4)} r="6.5" fill={tone.model} stroke={c.plot} strokeWidth="1.5" />
    </>}
  </Chart>;
}

function HowManyDirections() {
  const values = [8, 1, 0.5, 0.3, 0.2];
  const kept = values.map((_, index) => values.slice(0, index + 1).reduce((sum, value) => sum + value, 0) * 10);
  return <>
    <Chart box={[44, 34, 384, 188]} xDomain={[0.5, 5.5]} yDomain={[0, 109]} xTicks={[1, 2, 3, 4, 5]} yTicks={[0, 50, 100]} xLabel="components kept" yLabel="share of the variance, %"
      over={(x, y) => kept.map((value, index) => <Label key={index} x={x(index + 1)} y={y(value) - 11} size={13} mono>{Math.round(value)}</Label>)}>
      {(x, y) => <>
        {values.map((value, index) => <rect key={index} x={x(index + 1) - 20} y={y(value * 10)} width="40" height={y(0) - y(value * 10)} fill={tone.model} fillOpacity=".3" stroke={tone.model} />)}
        <Curve points={kept.map((value, index) => [index + 1, value])} x={x} y={y} stroke={tone.check} />
        {kept.map((value, index) => <circle key={index} cx={x(index + 1)} cy={y(value)} r="5" fill={tone.check} stroke={c.plot} />)}
      </>}
    </Chart>
    <rect x="66" y="236" width="13" height="13" fill={tone.model} fillOpacity=".3" stroke={tone.model} /><Label x={85} y={247} anchor="start" size={13}>this component</Label>
    <circle cx="222" cy="243" r="5" fill={tone.check} /><Label x={233} y={247} anchor="start" size={13}>kept so far</Label>
  </>;
}

// A spiral with radius growing steadily. Arc length is summed numerically.
const roll = angle => [14 + 5.8 * angle, angle];
const spot = angle => { const [r] = roll(angle); return [120 + r * Math.cos(angle), 112 + r * Math.sin(angle)]; };
const [inner, outer] = [2.5 * Math.PI, 4.5 * Math.PI];
const start = 1.2;
const end = 5 * Math.PI;
const along = angle => sample(spot, start, angle, 400).map(([, point]) => point)
  .reduce((sum, point, i, all) => i ? sum + Math.hypot(point[0] - all[i - 1][0], point[1] - all[i - 1][1]) : 0, 0);
const stretch = 356 / along(end);
function RolledSheet() {
  const [a, b] = [spot(inner), spot(outer)];
  const [left, right] = [22 + along(inner) * stretch, 22 + along(outer) * stretch];
  const path = (from, to) => 'M' + sample(spot, from, to, 160).map(([, [px, py]]) => px.toFixed(1) + ' ' + py.toFixed(1)).join('L');
  return <>
    <Wire d={path(start, end)} tone={tone.data} width={4} />
    <Wire d={path(inner, outer)} tone={tone.check} width={4} />
    <Wire d={`M${a}L${b}`} tone={tone.error} width={3} dash="4 4" />
    {[[a, 'A'], [b, 'B']].map(([[px, py], name]) => <g key={name}><circle cx={px} cy={py} r="7" fill={tone.model} stroke={c.plot} strokeWidth="1.5" /><Label x={px} y={py + (name === 'B' ? 23 : -13)} size={13}>{name}</Label></g>)}
    <Label x={236} y={62} anchor="start" size={13}>the sheet, end on</Label>
    <Wire d="M236 90H262" tone={tone.error} width={3} dash="4 4" /><Label x={270} y={95} anchor="start" size={13} tone={tone.error}>through the air</Label>
    <Wire d="M236 116H262" tone={tone.check} width={4} /><Label x={270} y={121} anchor="start" size={13} tone={tone.check}>along the sheet</Label>
    <Label x={22} y={246} anchor="start" size={13}>unrolled</Label>
    <Wire d="M22 274H378" tone={tone.data} width={4} /><Wire d={`M${left} 274H${right}`} tone={tone.check} width={4} />
    {[[left, 'A'], [right, 'B']].map(([px, name]) => <g key={name}><circle cx={px} cy="274" r="7" fill={tone.model} stroke={c.plot} strokeWidth="1.5" /><Label x={px} y={298} size={13}>{name}</Label></g>)}
  </>;
}

function MapDistortion() {
  const seeds = Array.from({ length: 14 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 14); const a = i * 2.4; return [r * Math.cos(a), r * Math.sin(a)]; });
  const group = (cx, cy, radius, index) => seeds.map(([a, b], i) => index === 2
    ? <path key={i} d={`M${cx + a * radius} ${cy + b * radius - 4}l4 7h-8Z`} fill={groupTones[2]} />
    : <Member key={i} x={cx + a * radius} y={cy + b * radius} group={index} r={index ? 3.2 : 3.6} />);
  return <>
    <Label x={100} y={20} size={13}>original space</Label><Label x={300} y={20} size={13}>map</Label>
    <rect x="12" y="32" width="176" height="160" rx="6" fill="none" stroke={c.axis} /><rect x="212" y="32" width="176" height="160" rx="6" fill="none" stroke={c.axis} />
    {group(42, 160, 11, 0)}{group(78, 118, 34, 1)}{group(168, 52, 12, 2)}
    {group(252, 146, 25, 0)}{group(274, 74, 26, 1)}{group(346, 112, 25, 2)}
    <Label x={100} y={214} size={13} tone={c.muted}>one wide group, one far</Label><Label x={300} y={214} size={13} tone={c.muted}>similar sizes and gaps</Label>
  </>;
}

export default {
  'classical-unsup-cluster': [232, OneRound],
  'kmeans-start': [184, StartMatters],
  'soft-membership': [240, SoftMembership],
  'bic-balance': [258, BicBalance],
  'classical-unsup-dimred': [270, MainDirections],
  'project-and-rebuild': [286, ProjectAndRebuild],
  scree: [258, HowManyDirections],
  'rolled-sheet': [310, RolledSheet],
  'map-distortion': [224, MapDistortion],
};
