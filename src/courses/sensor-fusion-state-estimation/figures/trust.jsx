import React from 'react';
import { normalSampler } from '../labs/noise.js';
import { Arrow, c, Curve, Dots, Ellipse, FigurePlot, Ground, Label, Rail, RoverSide, samples, Tag, tone } from './parts.jsx';

function DriftTogether() {
  return <FigurePlot x={44} y={34} w={334} h={140} xDomain={[0, 10]} yDomain={[0, 7]} xTicks={[0, 5, 10]} yTicks={[0, 3, 6]} yLabel="Position (m)" xLabel="Time (s)">{(px, py) => <>
    <Curve points={[[0, 0], [10, 4]]} px={px} py={py} tone={tone.truth} width={3} />
    <Curve points={[[0, 0], [10, 6]]} px={px} py={py} tone={tone.after} width={3} dash="7 4" />
    <Dots points={[1, 2, 3, 4, 5, 6, 7, 8, 9].map(t => [px(t), py(0.6 * t + (t % 2 ? 0.15 : -0.15))])} color={tone.reading} r={4.5} hollow />
    <Arrow x1={px(9.6)} y1={py(3.95)} x2={px(9.6)} y2={py(5.65)} color={tone.fault} doubleEnded width={2.2} />
    <Label x={px(0.3)} y={py(5.9)} anchor="start" size={13} tone={tone.after}>estimate fits the wheel</Label><Label x={px(0.3)} y={py(5.1)} anchor="start" size={13} tone={tone.after}>readings very well</Label>
    <Label x={px(5)} y={py(1)} anchor="start" size={13} tone={tone.truth}>where the cart really was</Label>
  </>}</FigurePlot>;
}

function ErrorAndBand() {
  const errors = [0.4, -0.9, 1.1, -0.3, 0.8, -1.3, 0.6, 1.5, -0.7, -1.1];
  const panel = (x, half, title, note, color) => {
    const py = v => 98 - v * 26;
    const inside = errors.filter(e => Math.abs(e) <= half).length;
    return <g><Tag x={x} y={18}>{title}</Tag><rect x={x} y={py(half)} width="174" height={py(-half) - py(half)} fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.8" /><line x1={x} x2={x + 174} y1="98" y2="98" stroke={tone.world} strokeWidth="1.6" />
      {errors.map((e, k) => <circle key={k} cx={x + 14 + k * 16} cy={py(e)} r="4.6" fill={Math.abs(e) <= half ? tone.truth : tone.fault} />)}<Label x={x + 87} y={172} size={13}>{`${inside} of 10 inside`}</Label><Label x={x + 87} y={190} size={13} tone={c.muted}>{note}</Label></g>;
  };
  return <>
    {panel(12, 1.8, 'HONEST BAND', 'the band can be trusted', tone.after)}{panel(214, 0.5, 'BAND TOO NARROW', 'same errors, false claim', tone.fault)}
  </>;
}

function VariedConditions() {
  const parts = [['steady', 0, 3], ['wheel slips', 3, 5], ['steady', 5, 7], ['no camera', 7, 10]];
  const error = [[0, 0.2], [1, 0.3], [2, 0.2], [3, 0.25], [3.6, 1.3], [4.4, 1.7], [5, 0.9], [5.6, 0.3], [7, 0.2], [8, 0.5], [9, 0.9], [10, 1.2]];
  const band = [[0, 0.6], [5, 0.6], [7, 0.6], [8.5, 1.2], [10, 1.9]];
  return <FigurePlot x={44} y={56} w={334} h={120} xDomain={[0, 10]} yDomain={[0, 2]} xTicks={[0, 5, 10]} yTicks={[0, 1, 2]} yLabel="" xLabel="Time (s)">{(px, py) => <>
    {parts.map(([name, a, b], k) => <g key={k}><rect x={px(a)} y="56" width={px(b) - px(a)} height="120" fill={k % 2 ? tone.limit : 'none'} fillOpacity=".14" /><Label x={px((a + b) / 2)} y={48} size={13} tone={k % 2 ? tone.limit : c.muted}>{name}</Label></g>)}
    <Curve points={band} px={px} py={py} tone={tone.after} dash="7 4" width={2.8} /><Curve points={error} px={px} py={py} tone={tone.truth} width={2.8} />
    <Label x={14} y={20} anchor="start" size={13}>Error (m), and the bound the filter claims (dashed)</Label>
    <Label x={px(4)} y={py(1.8)} size={13} tone={tone.fault}>missed</Label><Label x={px(7.15)} y={py(1.55)} anchor="start" size={13}>covered</Label>
  </>}</FigurePlot>;
}

function SameSizeErrors() {
  const next = normalSampler(41);
  const points = Array.from({ length: 26 }, () => [next(), next()]);
  const panel = (x, variance, title, color) => {
    const inside = points.filter(([a, b]) => (a * a + b * b) / variance <= 5.991).length;
    return <g><Tag x={x - 88} y={18}>{title}</Tag><Arrow x1={x - 80} y1={108} x2={x + 82} y2={108} width={1.2} /><Arrow x1={x} y1={184} x2={x} y2={32} width={1.2} />
      <Ellipse cx={x} cy={108} covariance={[variance, 0, variance]} scale={27} color={color} />{points.map(([a, b], k) => <circle key={k} cx={x + a * 27} cy={108 - b * 27} r="3.8" fill={(a * a + b * b) / variance <= 5.991 ? tone.truth : tone.fault} />)}
      <Label x={x} y={206} size={13}>{`${inside} of 26 inside`}</Label></g>;
  };
  return <>
    {panel(100, 1, 'CLAIMS ± 1 M', tone.after)}{panel(300, 0.16, 'CLAIMS ± 0.4 M', tone.fault)}
    <Label x={200} y={230} size={13} tone={c.muted}>the errors are the same dots, so RMSE is the same too</Label>
  </>;
}

function TwoQuestions() {
  const at = m => 44 + (m - 4) * 52;
  const row = (y, title, a, b, sa, sb, spread, text, result, dash) => <g>
    <Tag x={12} y={y - 58}>{title}</Tag>
    <rect x={at(a - spread)} y={y - 34} width={at(a + spread) - at(a - spread)} height="34" fill={sa} fillOpacity=".2" /><line x1="24" x2="376" y1={y} y2={y} stroke={tone.world} strokeWidth="2" />
    <path d={`M${at(a)} ${y - 38}V${y}`} stroke={sa} strokeWidth="4" /><path d={`M${at(b)} ${y - 38}V${y}`} stroke={sb} strokeWidth="4" strokeDasharray={dash} />
    <Arrow x1={at(a)} y1={y - 18} x2={at(b) - 3} y2={y - 18} color={tone.fault} width={2.4} />
    <Label x={24} y={y + 20} anchor="start" size={13}>{text}</Label><Label x={388} y={y + 20} anchor="end" size={13} mono>{result}</Label>
  </g>;
  return <>
    {row(76, 'NIS: IS THE READING A SURPRISE?', 6, 8, tone.before, tone.reading, 2, '2 m off, spread 2 m', '4 / 4 = 1', '3 3')}
    {row(186, 'NEES: IS THE ESTIMATE HONEST?', 8, 9, tone.after, tone.truth, 0.5, '1 m off, spread 0.5 m', '1 / 0.25 = 4')}
    <Label x={at(6) - 8} y={36} anchor="end" size={13} tone={tone.before}>predicted</Label><Label x={at(8) + 8} y={54} anchor="start" size={13} tone={tone.reading}>reading</Label>
    <Label x={at(8) - 8} y={148} anchor="end" size={13} tone={tone.after}>estimate</Label><Label x={at(9) + 8} y={164} anchor="start" size={13} tone={tone.truth}>truth</Label>
  </>;
}

function ThreeSigns() {
  const panel = (x, title, errors, note) => {
    const py = v => 92 - v * 17;
    return <g><Tag x={x} y={18}>{title}</Tag>
      <rect x={x} y={py(2)} width="120" height={py(-2) - py(2)} fill={tone.after} fillOpacity=".18" stroke={tone.after} strokeWidth="1.8" /><line x1={x} x2={x + 120} y1={py(0)} y2={py(0)} stroke={tone.world} strokeWidth="1.6" />
      <Curve points={errors.map((e, k) => [x + 9 + k * 11.3, py(e)])} px={v => v} py={v => v} tone={c.muted} width={1.3} />
      {errors.map((e, k) => <circle key={k} cx={x + 9 + k * 11.3} cy={py(e)} r="4.2" fill={Math.abs(e) <= 2 ? tone.truth : tone.fault} />)}
      {note.map((line, k) => <Label key={k} x={x + 60} y={176 + k * 17} size={13}>{line}</Label>)}</g>;
  };
  return <>
    {panel(8, 'OFF-CENTRE', [1.3, 0.6, 1.7, 1, 1.5, 0.4, 1.8, 0.9, 1.4, 1.1], ['the average', 'is not zero'])}
    {panel(140, 'TOO LARGE', [2.8, -1.2, -3.1, 0.9, 3.3, -2.6, 1.4, -0.6, -2.9, 2.5], ['too many', 'leave the band'])}
    {panel(272, 'WANDERING', [0.2, 0.8, 1.3, 1.6, 1.4, 0.8, 0, -0.8, -1.4, -1.6], ['each follows', 'the one before'])}
  </>;
}

function RunsNotSteps() {
  const one = [0.2, 0.5, 0.9, 1.2, 1.5, 1.6, 1.4, 1.1, 0.9, 0.6];
  const many = [0.6, -0.9, 1.3, -0.2, -1.4, 0.3, 0.9, -0.6, 0.1, -1.1];
  const panel = (y, title, values, line, color, note, below = 48) => <g><Tag x={12} y={y - 52}>{title}</Tag><line x1="30" x2="388" y1={y} y2={y} stroke={tone.world} strokeWidth="1.8" />
    {line && <Curve points={values.map((v, k) => [k, v])} px={k => 46 + k * 36} py={v => y - v * 22} tone={color} width={2} />}<Dots points={values.map((v, k) => [46 + k * 36, y - v * 22])} color={color} r={5} /><Label x={12} y={y + below} anchor="start" size={13} tone={c.muted}>{note}</Label></g>;
  return <>
    {panel(76, 'ONE RUN, TEN MOMENTS', one, true, tone.fault, 'each error carries on from the last: not ten trials', 24)}{panel(178, 'TEN RUNS, SAME MOMENT', many, false, tone.after, 'each run has its own noise: ten separate trials')}
  </>;
}

export default {
  'drift-together': [226, DriftTogether],
  'error-and-band': [200, ErrorAndBand],
  'varied-conditions': [226, VariedConditions],
  'same-size-errors': [240, SameSizeErrors],
  'two-questions': [218, TwoQuestions],
  'three-signs': [206, ThreeSigns],
  'runs-not-steps': [236, RunsNotSteps],
};
