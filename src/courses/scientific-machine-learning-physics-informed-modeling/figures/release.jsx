import React from 'react';
import { Arrow, Block, c, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples } from '../../../components/lab/ModelParts.jsx';
import { exactTemperature, referenceAlpha, rmsError, seededUniform } from '../labs/heat-model.js';
import { applyOperator } from '../labs/operator-model.js';
import { dash, path, tone } from './parts.jsx';

const missAt = third => { const { fitted, reference } = applyOperator(0.7, 0.1, third); return rmsError(fitted, reference); };
function UseBoundary() {
  const [low, high] = [missAt(0), missAt(1)];
  return <FigurePlot x={58} y={34} w={318} h={150} xDomain={[0, 1]} yDomain={[0, 0.08]} xTicks={[0, 0.4, 1]} yTicks={[[0, '0'], [0.03, '0.03'], [0.06, '0.06']]} xLabel="Third shape in the start (K)" yLabel="Error of the fitted map (K)">{(px, py) => <><rect x={px(0)} y={34} width={px(0.4) - px(0)} height="150" fill={tone.learned} fillOpacity=".16" /><Curve points={[[0, low], [1, high]]} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} /><Guide d={`M${px(0)} ${py(0.03)}H${px(1)}`} color={tone.fault} dash="10 3 3 3" width={2.4} /><Mark x={px(0.2)} y={52}>use the map</Mark><Mark x={px(0.62)} y={52}>use the solver</Mark><Mark x={px(1) - 4} y={py(0.03) + 20} anchor="end" color={tone.fault}>limit, 0.03 K</Mark></>}</FigurePlot>;
}

function SameSeed() {
  const rows = [[42, 'today'], [42, 'next year'], [7, 'another seed']];
  return <>{rows.map(([seed, name], k) => { const random = seededUniform(seed); const y = 44 + k * 48; return <g key={name}><Mark x={14} y={y - 4} anchor="start">{name}</Mark><Mark x={14} y={y + 14} anchor="start" color={c.muted}>{`seed ${seed}`}</Mark><Line d={`M122 ${y}H386`} width={1.4} /><Dots points={Array.from({ length: 7 }, (_, n) => [140 + n * 38, y - (2 * random() - 1) * 15])} color={seed === 42 ? tone.learned : tone.fault} r={5} /></g>; })}<Note x={254} y={176}>Errors added to the seven training readings</Note></>;
}

const law = time => Math.exp(-referenceAlpha * Math.PI ** 2 * time);
const mount = time => Math.exp(-(referenceAlpha * Math.PI ** 2 + 0.9) * time);
function TwoGaps() {
  const steps = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].map((time, k) => [time, (1 - 0.25 * referenceAlpha * Math.PI ** 2) ** k]);
  return <><FigurePlot x={48} y={34} w={196} h={186} xDomain={[0, 1.6]} yDomain={[0, 1.08]} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 0.5, 1]} xLabel="Time (s)" yLabel="Middle excess (K)">{(px, py) => <><Curve points={samples(law, 0, 1.6)} px={px} py={py} tone={tone.exact} width={3} /><Curve points={steps} px={px} py={py} tone={tone.solver} dash={dash.solver} /><Dots points={[0.2, 0.5, 0.8, 1.1, 1.4].map((time, k) => [px(time), py(mount(time) + [0.01, -0.01, 0.012, -0.008, 0.006][k])])} color={tone.reading} r={5} /></>}</FigurePlot>
    {[[tone.exact, undefined, 'exact answer', 'of the equation', 50], [tone.solver, dash.solver, 'coarse solver:', 'numerical error', 104]].map(([color, stroke, first, second, y]) => <g key={first}><Line d={`M258 ${y}h28`} color={color} dash={stroke} width={2.8} /><Mark x={294} y={y + 2} anchor="start">{first}</Mark><Mark x={294} y={y + 20} anchor="start">{second}</Mark></g>)}<Dots points={[[272, 158]]} color={tone.reading} r={5} /><Mark x={294} y={160} anchor="start">real mount:</Mark><Mark x={294} y={178} anchor="start">loses heat to air,</Mark><Mark x={294} y={196} anchor="start">model error</Mark></>;
}

function WorstCondition() {
  const rows = [['Familiar starts', 0.01, 0.004], ['New start', 0.055, 0.004]];
  const x = value => 24 + value * 6000;
  return <>{rows.map(([name, field, end], k) => { const y = 22 + k * 116; return <g key={name}><Mark x={14} y={y} anchor="start">{name}</Mark><Line d={`M${x(0)} ${y + 12}v86`} width={1.5} />{[['field', field, 0.03], ['ends', end, 0.01]].map(([what, value, limit], row) => { const at = y + 26 + row * 44; return <g key={what}><Mark x={34} y={at} anchor="start" color={value > limit ? tone.fault : undefined}>{`${what} ${value} K, limit ${limit} K: ${value > limit ? 'fails' : 'passes'}`}</Mark><Block x={x(0)} y={at + 8} w={value * 6000} h={16} color={value > limit ? tone.fault : tone.learned} rx={0} /><Line d={`M${x(limit)} ${at + 5}v22`} color={tone.fault} width={3} /></g>; })}</g>; })}<Line d="M28 244v18" color={tone.fault} width={3} /><Mark x={38} y={258} anchor="start">limit for each check</Mark></>;
}

function HiddenSetup() {
  const scale = 1.6;
  return <><Mark x={14} y={20} anchor="start">What the slide shows</Mark><Block x={14} y={32} w={1 * scale} h={30} color={tone.learned} rx={0} /><Mark x={26} y={52} anchor="start">1 ms for one field</Mark><Mark x={14} y={96} anchor="start">What the first field really took</Mark><Block x={14} y={108} w={140 * scale} h={34} color={tone.solver} rx={0} /><Block x={14 + 140 * scale} y={108} w={50 * scale} h={34} color={tone.learned} dash="4 3" rx={0} /><Block x={14 + 190 * scale} y={108} w={10 * scale} h={34} color={tone.start} rx={0} /><Block x={14 + 200 * scale} y={108} w={scale} h={34} color={tone.learned} rx={0} /><Mark x={14 + 70 * scale} y={130}>example runs, 140 ms</Mark><Mark x={14 + 165 * scale} y={130}>fit, 50</Mark><Mark x={14 + 202 * scale} y={164} anchor="end">loading, 10, and 1 ms for the field</Mark></>;
}

function BreakEven() {
  return <FigurePlot x={56} y={34} w={250} h={180} xDomain={[0, 100]} yDomain={[0, 520]} xTicks={[0, 50, 100]} yTicks={[0, 200, 400]} xLabel="Fields" yLabel="Total time (ms)">{(px, py) => <><Curve points={[[0, 0], [100, 500]]} px={px} py={py} tone={tone.solver} dash={dash.solver} width={2.8} /><Curve points={[[0, 200], [100, 300]]} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} /><Dots points={[[px(50), py(250)]]} color={c.ink} r={5} /><Guide d={`M${px(50)} ${py(250)}V${py(0)}`} /><Mark x={px(50) + 8} y={py(250) + 24} anchor="start">equal at 50</Mark><Mark x={px(100) + 8} y={py(500) + 5} anchor="start" color={tone.solver}>solver</Mark><Mark x={px(100) + 8} y={py(300) + 5} anchor="start" color={tone.learned}>fitted map</Mark></>}</FigurePlot>;
}

function RepeatTimings() {
  const calls = [38, 15, 14, 13, 14, 16, 14, 13, 15, 14, 22, 14];
  return <FigurePlot x={48} y={34} w={328} h={150} xDomain={[0.4, 12.6]} yDomain={[0, 42]} xTicks={[1, 4, 8, 12]} yTicks={[0, 20, 40]} xLabel="Call" yLabel="Time (μs)">{(px, py) => <><Line d={`M${px(1.6)} ${py(14)}H${px(12.5)}`} color={tone.exact} width={2.4} /><Dots points={calls.map((value, k) => [px(k + 1), py(value)])} color={tone.learned} r={5} /><Mark x={px(1) + 12} y={py(38) + 5} anchor="start">first call also loads the model</Mark><Mark x={px(12.4)} y={py(14) + 24} anchor="end" color={tone.exact}>median of the rest: 14</Mark></>}</FigurePlot>;
}

function MatchTheFailure() {
  const shape = (x, y, of, color, stroke) => <g><Line d={`M${x} ${y}h92`} width={1.2} /><path d={path(samples(of, 0, 1, 40).map(([a, b]) => [x + a * 92, y - b * 34]))} fill="none" stroke={color} strokeWidth="2.6" strokeDasharray={stroke} /></g>;
  const rows = [['Start has a new shape', ['solve this case', 'with the grid'], y => shape(20, y, x => exactTemperature(x, 0, referenceAlpha, [0.7, 0.1, 0.7]), tone.start, dash.start)], ['An end may be insulated', ['measure it, then', 'change the model'], y => <>{shape(20, y, x => 0.65 + 0.3 * Math.cos(Math.PI * x), tone.exact)}<rect x="112" y={y - 38} width="8" height="42" fill={tone.start} fillOpacity=".7" /></>], ['Only a reading at 0 s', ['read again', 'at a later time'], y => <>{shape(20, y, x => Math.exp(-2.2 * x), c.muted)}{shape(20, y, x => Math.exp(-0.7 * x), c.muted)}<Dots points={[[20, y - 34]]} color={tone.reading} r={5} /></>]];
  return <>{rows.map(([title, [first, second], draw], k) => { const y = 72 + k * 78; return <g key={title}><Mark x={14} y={y - 50} anchor="start">{title}</Mark>{draw(y)}<Arrow x1={140} y1={y - 16} x2={196} y2={y - 16} color={tone.learned} width={2.8} /><Mark x={210} y={y - 20} anchor="start">{first}</Mark><Mark x={210} y={y - 2} anchor="start">{second}</Mark></g>; })}</>;
}

function OneRow() {
  const x = value => 20 + value * 34000;
  return <><Mark x={14} y={20} anchor="start">Error at the middle, 10 intervals, 0.5 s</Mark><rect x={x(0)} y={40} width={x(0.01) - x(0)} height="34" fill={tone.exact} fillOpacity=".14" stroke={tone.frame} strokeWidth="1.6" /><Block x={x(0)} y={40} w={x(0.001246) - x(0)} h={34} color={tone.solver} rx={0} opacity={0.6} /><Line d={`M${x(0.01)} 34v46`} color={tone.fault} width={3.4} /><Mark x={x(0.001246) + 10} y={62} anchor="start">0.001246 K used</Mark><Mark x={x(0)} y={98} mono>0</Mark><Mark x={x(0.01)} y={98} anchor="end" color={tone.fault}>limit 0.01 K</Mark><Mark x={14} y={132} anchor="start">Whole field: not in this row</Mark><Mark x={14} y={152} anchor="start">Run time: not measured</Mark><Mark x={14} y={172} anchor="start">A real mount: not tested</Mark></>;
}

export default {
  'release-brief': [232, UseBoundary],
  'same-seed': [188, SameSeed],
  'two-gaps': [270, TwoGaps],
  'release-evidence': [270, WorstCondition],
  'hidden-setup': [174, HiddenSetup],
  'compare-cost': [262, BreakEven],
  'repeat-timings': [232, RepeatTimings],
  'station-decision': [248, MatchTheFailure],
  'one-row': [184, OneRow],
};
