import React from 'react';
import { crossCorrelation, linearConvolution, rules, testRule } from '../labs/models.js';
import { Arrow, Box, c, Cross, Curve, FigurePlot, Indices, Label, Mark, num, Note, samples, StemRow, Stems, Tag, Tick, tone, Wire } from './parts.jsx';

function IdentityAndDelay() {
  const row = (y, name, values, color) => <><Mark x={12} y={y + 5} anchor="start" color={color}>{name}</Mark><StemRow x={150} y={y} values={values} step={62} scale={16} tone={color} /></>;
  return <>{row(74, 'readings', [3, 1, 2, 0], tone.signal)}{row(158, 'identity', [3, 1, 2, 0], tone.result)}{row(242, 'one-tick delay', [0, 3, 1, 2], tone.result)}
    <Arrow x1={158} y1={88} x2={204} y2={186} color={c.muted} dashed="4 4" /><Indices x={150} y={270} count={4} step={62} /><Mark x={12} y={270} anchor="start" color={c.muted}>tick</Mark></>;
}

function OneSpikeAverage() {
  return <><Mark x={12} y={60} anchor="start" color={tone.signal}>one reading</Mark><StemRow x={150} y={76} values={[0, 1, 0, 0]} step={62} scale={44} tone={tone.signal} />
    <Mark x={12} y={150} anchor="start" color={tone.result}>average of</Mark><Mark x={12} y={167} anchor="start" color={tone.result}>now and before</Mark><StemRow x={150} y={166} values={rules.average([0, 1, 0, 0])} step={62} scale={44} tone={tone.result} />
    <Indices x={150} y={194} count={4} step={62} /><Mark x={12} y={194} anchor="start" color={c.muted}>tick</Mark></>;
}

const smoother = [0.5, 0.5];

/** Rows of scaled, shifted responses above their sum. */
function CopiesAndSum({ input, names, scale = 26, gap = 74, drop = 0, lower = 0 }) {
  const rows = input.map((value, k) => linearConvolution(input.map((_, n) => n === k ? value : 0), smoother));
  const total = linearConvolution(input, smoother);
  const divider = 22 + input.length * gap;
  const bottom = divider + 52 + lower;
  return <>{rows.map((values, k) => <g key={k}><Mark x={12} y={54 + k * gap} anchor="start" color={tone.weights}>{names[k]}</Mark><StemRow x={180} y={58 + k * gap} values={values} step={76} scale={scale} tone={tone.weights} /></g>)}
    <path d={`M12 ${divider}H388`} stroke={tone.world} strokeWidth="1.4" /><Mark x={12} y={bottom + 4} anchor="start" color={tone.result}>add the columns</Mark><StemRow x={180} y={bottom + 8} values={total} step={76} scale={scale} tone={tone.result} />
    <Indices x={180} y={bottom + 40 + drop} count={total.length} step={76} /><Mark x={12} y={bottom + 40 + drop} anchor="start" color={c.muted}>index</Mark></>;
}

function DelayAndAdd() {
  return <>
    <Label x={36} y={62} size={15} tone={tone.signal}>6 K</Label><Mark x={36} y={82} color={c.muted}>x[n]</Mark>
    <Wire d="M62 58H168M232 58H300V96M86 58V150H98" tone={tone.signal} width={2.6} /><circle cx="86" cy="58" r="4" fill={tone.signal} />
    <Box x={98} y={126} w={96} h={48} lines={['holds 4 K', 'x[n − 1]']} tone={tone.weights} /><Mark x={146} y={194} color={c.muted}>one-tick memory</Mark>
    <Wire d="M194 150H204M260 150H300V126" tone={tone.weights} width={2.6} />
    {[[172, 38], [204, 130]].map(([x, y]) => <g key={y}><rect x={x} y={y} width="56" height="40" rx="5" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><Label x={x + 28} y={y + 25}>× ½</Label></g>)}
    <Mark x={262} y={46} color={tone.signal}>3 K</Mark><Mark x={280} y={142} color={tone.weights} >2 K</Mark>
    <circle cx="300" cy="111" r="16" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M293 111h14M300 104v14" stroke={c.ink} strokeWidth="2.4" />
    <Arrow x1={316} y1={111} x2={354} y2={111} color={tone.result} width={2.8} /><Label x={373} y={108} size={15} tone={tone.result}>5 K</Label><Mark x={373} y={128} color={c.muted}>y[n]</Mark>
  </>;
}

/** The same test on two rules: change first, or change last. */
function TwoRules({ test, left, right, leftName, rightName, scale }) {
  const panel = (x, rule, input, name) => {
    const { before, after, difference } = testRule(rule, input, test);
    const step = 150 / input.length;
    return <g><Mark x={x} y={22} anchor="start">{name}</Mark>
      <Note x={x} y={48} anchor="start">change, then rule</Note><StemRow x={x + 20} y={96} values={before} step={step} scale={scale} tone={tone.result} />
      <Note x={x} y={154} anchor="start">rule, then change</Note><StemRow x={x + 20} y={202} values={after} step={step} scale={scale} tone={difference ? tone.unwanted : tone.result} />
      {difference ? <Cross x={x + 158} y={16} /> : <Tick x={x + 158} y={16} />}</g>;
  };
  return <>{panel(16, left.rule, left.input, leftName)}<path d="M200 12V236" stroke={tone.world} strokeWidth="1.2" />{panel(216, right.rule, right.input, rightName)}</>;
}

function LinearityTest() {
  return <TwoRules test={{ scale: -1 }} left={{ rule: 'average', input: [2, 4, 0] }} right={{ rule: 'magnitude', input: [2, 4, 0] }} leftName="two-point average" rightName="size of each value" scale={5} />;
}

function ShiftTest() {
  return <TwoRules test={{ delay: 1 }} left={{ rule: 'average', input: [1, 1, 0, 0] }} right={{ rule: 'index', input: [1, 1, 0, 0] }} leftName="two-point average" rightName="multiply by index" scale={9} />;
}

function FutureSample() {
  const px = n => 60 + n * 70;
  const centred = [0, 1, 2, 3, 4];
  return <><Mark x={12} y={24} anchor="start">Centred average for tick 2</Mark>
    <path d="M30 100H390" stroke={tone.world} strokeWidth="1.6" />{centred.map(n => <g key={n}><circle cx={px(n)} cy={100} r="8" fill={n < 3 ? tone.signal : c.plot} stroke={n < 3 ? tone.signal : tone.unwanted} strokeWidth="2.2" strokeDasharray={n < 3 ? undefined : '3 3'} /><Label x={px(n)} y={128} size={13} mono tone={c.muted}>{n}</Label></g>)}
    <path d={`M${px(1) - 14} 84V72H${px(3) + 14}V84`} fill="none" stroke={tone.weights} strokeWidth="2.2" /><Mark x={px(2)} y={62} color={tone.weights}>needs all three</Mark>
    <path d={`M${px(2) + 35} 78V146`} stroke={c.ink} strokeWidth="2" strokeDasharray="5 4" /><Mark x={px(2) + 41} y={150} anchor="start" color={tone.unwanted}>not taken yet</Mark><Mark x={px(2) + 29} y={150} anchor="end">now</Mark></>;
}

function BoundedOutput() {
  const input = Array(9).fill(1);
  const panel = (x, rule, name, color) => <FigurePlot x={x} y={40} w={148} h={118} xDomain={[-0.5, 8.5]} yDomain={[0, 10]} xTicks={[0, 4, 8]} yTicks={[0, 5, 10]} xLabel="Tick" yLabel={name}>{(px, py) => <Stems points={rules[rule](input).map((v, n) => [n, v])} px={px} py={py} tone={color} />}</FigurePlot>;
  return <>{panel(38, 'average', 'two-point average', tone.result)}{panel(238, 'sum', 'running sum', tone.unwanted)}</>;
}

const ring = Array.from({ length: 9 }, (_, n) => (n === 0 ? 1 : 0.8 ** n * Math.cos(Math.PI * n / 2.5)));

function TapsAndRings() {
  const [px, py] = [y => n => 40 + n * 25, y => v => y - v * 30];
  const row = (y, points, color, name, r) => <g><path d={`M28 ${y}H388`} stroke={tone.world} strokeWidth="1.3" /><Mark x={12} y={y - 42} anchor="start" color={color}>{name}</Mark><Stems points={points} px={px(y)} py={py(y)} tone={color} r={r} /></g>;
  const second = ring.map((v, n) => [n + 5, 0.5 * v]);
  const both = Array.from({ length: 14 }, (_, n) => [n, (ring[n] ?? 0) + 0.5 * (ring[n - 5] ?? 0)]);
  return <>{row(66, ring.map((v, n) => [n, v]), tone.weights, 'a tap at tick 0: the impulse response', 4)}{row(156, second, tone.weights, 'a tap half as hard at tick 5', 4)}{row(246, both, tone.result, 'both taps: add the two rings', 4)}
    <Mark x={208} y={290}>Tick</Mark></>;
}

const trace = [0, 0, 1, -1, 0];
const template = [1, -1];

function LagAlignment() {
  const scores = new Map(crossCorrelation(trace, template));
  const px = n => 132 + n * 40;
  return <><Mark x={12} y={52} anchor="start" color={tone.signal}>trace</Mark><StemRow x={px(0)} y={48} values={trace} step={40} scale={22} tone={tone.signal} numbers={false} />
    <Indices x={px(0)} y={92} count={5} step={40} /><Mark x={12} y={92} anchor="start" color={c.muted}>index</Mark><Mark x={360} y={92} color={c.muted}>score</Mark>
    {[1, 2, 3].map((lag, k) => { const y = 130 + k * 58; const best = lag === 2; return <g key={lag}>{best && <rect x="6" y={y - 27} width="388" height="54" rx="6" fill={tone.result} fillOpacity=".12" stroke={tone.result} strokeWidth="1.6" />}
      <Mark x={12} y={y + 5} anchor="start" color={tone.reference}>{`lag +${lag}`}</Mark><path d={`M${px(0) - 16} ${y}H${px(4) + 16}`} stroke={tone.world} strokeWidth="1.3" /><Stems points={template.map((v, n) => [n + lag, v])} px={px} py={v => y - v * 18} tone={tone.reference} r={4.6} width={2.6} />
      <Label x={360} y={y + 6} size={16} tone={best ? tone.result : c.ink}>{num(scores.get(lag))}</Label></g>; })}</>;
}

const pulse = [1, 2, 1];

function ScorePanel({ x, y, points, domain, top, low = 0, name, note, color = tone.reference, xLabel = 'Lag (samples)' }) {
  return <g><FigurePlot x={x} y={y} w={150} h={84} xDomain={domain} yDomain={[low, top]} xTicks={[0, 5, 10]} xLabel={xLabel}>{(px, py) => <><path d={`M${px(domain[0])} ${py(0)}H${px(domain[1])}`} stroke={tone.world} strokeWidth="1.2" /><Stems points={points.filter(([lag]) => lag >= domain[0] && lag <= domain[1])} px={px} py={py} tone={color} r={3.2} width={1.8} /></>}</FigurePlot><Mark x={x} y={y - 10} anchor="start">{name}</Mark>{note && <Note x={x + 75} y={y + 142}>{note}</Note>}</g>;
}

function PeaksNeedContext() {
  const repeated = Array.from({ length: 14 }, (_, n) => pulse[(n - 1 + 5) % 5] ?? 0);
  const single = Array.from({ length: 14 }, (_, n) => pulse[n - 4] ?? 0);
  const offset = single.map((v, n) => v + 6 - 0.5 * n);
  const mean = offset.reduce((a, b) => a + b, 0) / offset.length;
  const centredTemplate = pulse.map(v => v - 4 / 3);
  return <><ScorePanel x={30} y={34} points={crossCorrelation(repeated, pulse)} domain={[-0.6, 11.6]} top={8} name="repeating shape" note="Which peak is right?" />
    <ScorePanel x={232} y={34} points={crossCorrelation(offset, pulse)} domain={[-0.6, 11.6]} top={24} name="offset left in" note="The peak is at 0." color={tone.unwanted} />
    <ScorePanel x={232} y={220} points={crossCorrelation(offset.map(v => v - mean), centredTemplate)} domain={[-0.6, 11.6]} top={1} low={-0.6} name="averages removed" note="The peak is at 4." />
    <ScorePanel x={30} y={220} points={offset.map((v, n) => [n, v])} domain={[-0.6, 13.6]} top={7} low={-1} name="the trace with an offset" xLabel="Index" note="The shape starts at 4." color={tone.signal} /></>;
}

export default {
  'what-a-discrete-system-does': [284, IdentityAndDelay],
  'one-spike-average': [206, OneSpikeAverage],
  'sum-of-responses': [288, () => <CopiesAndSum input={[2, 1]} names={['from input 2', 'from input 1']} lower={12} />],
  'discrete-lti-systems': [206, DelayAndAdd],
  'linearity-test': [246, LinearityTest],
  'shift-test': [246, ShiftTest],
  'future-sample': [168, FutureSample],
  'bounded-output': [206, BoundedOutput],
  'impulse-response-and-convolution': [300, TapsAndRings],
  'convolution-copies': [296, () => <CopiesAndSum input={[2, -1]} names={['2 × response', '−1 × response']} scale={24} drop={20} />],
  'correlation-and-lag': [288, LagAlignment],
  'peaks-need-context': [372, PeaksNeedContext],
};
