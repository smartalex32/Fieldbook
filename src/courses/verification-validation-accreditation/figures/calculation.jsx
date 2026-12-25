import React from 'react';
import { Arrow, c, Column, Cross, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, show, Span, Tick } from '../../../components/lab/ModelParts.jsx';
import { convergenceStudy, cooling, eulerPath, numericalBudget, runWithFault } from '../labs/models.js';
import { tone } from './parts.jsx';

const records = runWithFault('none', 'cooling').expected;

function PickTheRecord() {
  const x = [80, 200, 320];
  return <><Mark x={12} y={20} anchor="start">Asked for: the excess at 600 s</Mark>
    {records.map((value, k) => <g key={k}><Column x={x[k]} base={130} w={54} h={value * 7} color={k === 2 ? tone.exact : c.axis} text={`${value} K`} /><Mark x={x[k]} y={148} mono>{`${300 * k} s`}</Mark></g>)}<Line d="M30 130H372" />
    <Arrow x1={320} y1={190} x2={320} y2={156} color={tone.exact} /><Tick x={302} y={176} /><Mark x={320} y={206}>right record</Mark><Arrow x1={200} y1={190} x2={200} y2={156} color={tone.limit} /><Cross x={182} y={176} /><Mark x={200} y={206} color={tone.limit}>one step early</Mark></>;
}

function BothFall() {
  const right = eulerPath(8);
  const doubled = eulerPath(8, { rate: 1 / 300 });
  return <FigurePlot x={44} y={34} w={296} h={150} xDomain={[0, 600]} yDomain={[0, 10.4]} xTicks={[0, 300, 600]} yTicks={[0, 5, 10]} xLabel="Time (s)" yLabel="Excess (K)">{(px, py) => <>
    <Curve points={right} px={px} py={py} tone={tone.model} /><Dots points={right.map(([a, b]) => [px(a), py(b)])} color={tone.model} r={3.4} /><Curve points={doubled} px={px} py={py} tone={tone.limit} dash="6 4" /><Dots points={doubled.map(([a, b]) => [px(a), py(b)])} color={tone.limit} open r={3.4} />
    <Mark x={px(230)} y={py(7.4)} anchor="start" color={tone.model}>right rate</Mark><Mark x={px(60)} y={py(1.1)} anchor="start" color={tone.limit}>rate doubled</Mark><Mark x={px(600) + 8} y={py(right.at(-1)[1]) + 5} anchor="start" color={tone.model}>{show(right.at(-1)[1], 1)}</Mark><Mark x={px(600) + 8} y={py(doubled.at(-1)[1]) + 2} anchor="start" color={tone.limit}>{show(doubled.at(-1)[1], 1)}</Mark></>}</FigurePlot>;
}

function Snapshot() {
  const bar = (x, value, color, dash, lines) => <g><Column x={x} base={140} w={64} h={value * 18} color={color} dash={dash} text={`${value} K`} />{lines.map((line, k) => <Mark key={line} x={x} y={160 + 17 * k}>{line}</Mark>)}</g>;
  return <><Line d="M24 140H376" />{bar(76, 5, tone.model, '5 3', ['saved run,', 'last month'])}{bar(180, 5, tone.model, undefined, ['today’s', 'run'])}{bar(316, 2.5, tone.exact, undefined, ['worked', 'by hand'])}
    <Line d="M76 26v-8H180v8" color={c.muted} width={1.6} /><Mark x={128} y={36}>match</Mark><Cross x={248} y={106} /><Mark x={248} y={90} color={tone.limit}>differ</Mark></>;
}

const twoSteps = eulerPath(4).slice(0, 3);
function TwoEulerSteps() {
  return <FigurePlot x={44} y={34} w={340} h={166} xDomain={[0, 330]} yDomain={[4, 10.4]} xTicks={[0, 150, 300]} yTicks={[4, 6, 8, 10]} xLabel="Time (s)" yLabel="Excess (K), axis from 4">{(px, py) => <>
    <Curve points={samples(time => cooling(time), 0, 330)} px={px} py={py} tone={tone.exact} width={2.8} /><Curve points={twoSteps} px={px} py={py} tone={tone.model} dash="7 4" width={2.6} /><Dots points={twoSteps.map(([a, b]) => [px(a), py(b)])} color={tone.model} />
    <Mark x={px(70)} y={py(9.5)} anchor="start" color={tone.exact}>solid: exact curve</Mark><Mark x={px(12)} y={py(7.15)} anchor="start" color={tone.model}>falls 2.5</Mark><Mark x={px(158)} y={py(5.9)} anchor="end" color={tone.model}>falls 1.875</Mark>
    <Mark x={px(156)} y={py(8.25)} anchor="start" color={tone.model}>7.5</Mark><Mark x={px(300)} y={py(5.0)} color={tone.model}>5.625</Mark></>}</FigurePlot>;
}

const studies = [...convergenceStudy(4).runs, convergenceStudy(8).runs[2]];
function HalvingTheStep() {
  return <><Mark x={12} y={20} anchor="start">Error at 600 s, in kelvins</Mark>{studies.map(({ steps, error }, k) => <g key={steps}><Column x={62 + 92 * k} base={180} w={50} h={error * 250} color={tone.model} text={k < 3 && show(error, 3)} />{k === 3 && <Mark x={338} y={147} mono>{show(error, 3)}</Mark>}<Mark x={62 + 92 * k} y={198} mono>{`${steps} steps`}</Mark></g>)}
    <Line d="M20 180H380" width={1.6} /><Guide d={`M20 ${180 - numericalBudget * 250}H380`} color={tone.limit} width={2} dash="7 4" /><Mark x={384} y={122} anchor="end" color={tone.limit}>allowed: 0.10 K</Mark></>;
}

function WithoutExact() {
  const x = value => 30 + (value - 3.36) * 1000;
  return <><Line d={`M20 92H384`} />{[3.4, 3.55, 3.62].map((value, k) => <g key={value}><Dots points={[[x(value), 92]]} color={tone.model} r={6} /><Mark x={x(value)} y={118} mono>{value.toFixed(2)}</Mark><Mark x={x(value)} y={136}>{['coarse', 'medium', 'fine'][k]}</Mark></g>)}
    <Span x1={x(3.4) + 6} y1={66} x2={x(3.55) - 3} y2={66} color={tone.model} /><Mark x={x(3.475)} y={56} color={tone.model}>+0.15 K</Mark><Span x1={x(3.55) + 3} y1={66} x2={x(3.62) - 2} y2={66} color={tone.model} /><Mark x={x(3.585)} y={56} color={tone.model}>+0.07 K</Mark>
    <path d={`M${x(3.62) + 8} 92H384`} stroke={tone.gap} strokeWidth="6" strokeOpacity=".7" strokeDasharray="4 4" /><Mark x={x(3.656)} y={78} color={tone.gap}>about 0.07?</Mark><Note x={200} y={164}>Excess at 600 s (K), with the step halved each time</Note></>;
}

export default {
  'software-verification': [216, PickTheRecord],
  'both-fall': [234, BothFall],
  'saved-snapshot': [186, Snapshot],
  'two-euler-steps': [250, TwoEulerSteps],
  'halving-the-step': [208, HalvingTheStep],
  'without-exact': [174, WithoutExact],
};
