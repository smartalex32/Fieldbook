import React from 'react';
import { Arrow, Block, c, Cells, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, show } from '../../../components/lab/ModelParts.jsx';
import { compareIntake, createStream, drawWaves, intakeExperiment } from '../labs/models.js';
import { Bay, tone, Truck } from './parts.jsx';

function OptionOrAssumption() {
  return <>
    <Mark x={118} y={22} color={tone.input}>assumed about the morning</Mark><Mark x={330} y={22} color={tone.one}>the option chosen</Mark>
    <Line d="M8 104H236" />{[208, 148, 88, 28].map((x, k) => <Truck key={x} x={x} y={104} color={tone.input} long={k === 1} />)}
    <Arrow x1={176} y1={62} x2={208} y2={62} color={tone.input} width={1.6} /><Arrow x1={176} y1={62} x2={148} y2={62} color={tone.input} width={1.6} /><Mark x={178} y={52} color={tone.input}>60 s apart</Mark>
    <Mark x={148} y={126}>100 s job</Mark><Note x={118} y={148}>other three: 40 s jobs</Note><Note x={118} y={168}>on average, 1 truck in 4 is long</Note>
    <Guide d="M250 32V174" />
    <Bay x={330} y={90} w={64} h={42} name="bay 1" /><Line d="M288 90H374" /><Bay x={330} y={158} w={64} h={42} color={tone.two} name="bay 2?" /><Line d="M288 158H374" />
  </>;
}

const example = [0.12, 0.59, 0.23];
function DrawsToDurations() {
  const x = value => 40 + 320 * value;
  return <>
    <rect x={x(0)} y="36" width={x(0.25) - x(0)} height="22" fill={tone.input} fillOpacity=".3" /><rect x={x(0.25)} y="36" width={x(1) - x(0.25)} height="22" fill={c.axis} fillOpacity=".14" />
    <rect x={x(0)} y="36" width="320" height="22" fill="none" stroke={c.axis} strokeWidth="1.6" /><Guide d={`M${x(0.25)} 28V66`} color={c.ink} dash="none" width={2} />
    <Mark x={x(0.125)} y={24} color={tone.input}>long: 100 s</Mark><Mark x={x(0.62)} y={24}>regular: 40 s</Mark><Mark x={x(0) - 10} y={52} anchor="end" mono>0</Mark><Mark x={x(1) + 10} y={52} anchor="start" mono>1</Mark><Mark x={x(0.25) + 6} y={76} anchor="start" mono>p = 0.25</Mark>
    <Dots points={example.map(value => [x(value), 47])} color={tone.input} r={5} />
    {example.map((value, k) => { const long = value < 0.25; return <g key={value}><Mark x={40} y={112 + 28 * k} anchor="start">{`truck ${k + 1}: ${value.toFixed(2)}`}</Mark><Block x={150} y={98 + 28 * k} w={long ? 190 : 76} h={18} color={long ? tone.input : c.axis} /><Mark x={(long ? 340 : 226) + 8} y={112 + 28 * k} anchor="start" mono>{long ? '100 s' : '40 s'}</Mark></g>; })}
  </>;
}

const strip = seed => { const draw = createStream(seed); return Array.from({ length: 8 }, draw); };
function SeedReplay() {
  return <>{[[2026, 'first run'], [2026, 'same seed again'], [90210, 'different seed']].map(([seed, text], row) => { const y = 34 + 62 * row; return <g key={text}>
    <Mark x={12} y={y} anchor="start" color={tone.input}>{`seed ${seed}`}</Mark><Note x={388} y={y} anchor="end">{text}</Note>
    {strip(seed).map((value, k) => <g key={k}><rect x={12 + 47.4 * k} y={y + 8} width="43" height="26" rx="3" fill={value < 0.25 ? tone.input : c.plot} fillOpacity={value < 0.25 ? 0.35 : 1} stroke={value < 0.25 ? tone.input : c.axis} strokeWidth="1.6" /><Mark x={33.5 + 47.4 * k} y={y + 26} mono>{value.toFixed(2).slice(1)}</Mark></g>)}</g>; })}</>;
}

const fresh = drawWaves({ ...intakeExperiment, replications: 4 });
function FreshInputs() {
  const row = (y, name, waves, color) => <g><Mark x={12} y={y - 8} anchor="start" color={color}>{name}</Mark>{waves.map((wave, k) => <g key={k}>{wave.durations.map((service, j) => <rect key={j} x={12 + 97 * k + 11 * j} y={y + 44 - service * 0.4} width="8.500" height={service * 0.4} fill={service > 40 ? tone.input : c.axis} fillOpacity=".55" stroke={service > 40 ? tone.input : c.axis} strokeWidth="1.4" />)}<Note x={54 + 97 * k} y={y + 62}>{`wave ${k + 1}`}</Note></g>)}<Line d={`M10 ${y + 44}H390`} width={1.4} /></g>;
  return <>{row(30, 'Replications: new draws in every wave', fresh, c.ink)}{row(136, 'Replays: the first wave four times', [0, 0, 0, 0].map(k => fresh[k]), tone.limit)}</>;
}

const outcomes = [['A', 1, 0], ['B', 1, 1], ['C', 1, 0], ['D', 0, 0]];
function PairedWaves() {
  return <>
    <Mark x={86} y={22} anchor="end">wave</Mark><Mark x={148} y={22} color={tone.one}>one bay</Mark><Mark x={236} y={22} color={tone.two}>two bays</Mark><Mark x={336} y={22}>difference D</Mark>
    {outcomes.map(([name, one, two], k) => { const y = 34 + 34 * k; return <g key={name}><Mark x={74} y={y + 18} anchor="end">{name}</Mark>
      {[[one, 148, tone.one], [two, 236, tone.two]].map(([over, x, color]) => <g key={x}><Block x={x - 24} y={y} w={48} h={26} color={over ? tone.limit : color} open={!over} /><Mark x={x} y={y + 18}>{over ? 'over' : 'ok'}</Mark></g>)}
      <Guide d={`M172 ${y + 13}H212M260 ${y + 13}H312`} /><Mark x={336} y={y + 18} mono>{one - two}</Mark></g>; })}
    <Mark x={388} y={192} anchor="end">mean of D: 2 of 4 = 0.50</Mark>
  </>;
}

// Three hundred separate studies of each size, each from its own stretch of one long stream of waves.
// Bars are 1/32 wide and centred on multiples of 1/32, the only results that 32 pairs can give.
const studies = (() => {
  const { runningReduction } = compareIntake({ ...intakeExperiment, seed: 77, replications: 300 * 128 });
  const totals = runningReduction.map((value, index) => value * (index + 1));
  return [32, 128].map(size => Array.from({ length: 300 }, (_, k) => ((totals[(k + 1) * size - 1] - (totals[k * size - 1] ?? 0)) / size)));
})();
export const studySpread = studies.map(values => { const mean = values.reduce((a, b) => a + b, 0) / values.length; return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1)); });
function SpreadOfEstimates() {
  return <>{studies.map((values, row) => { const bins = Array(26).fill(0); values.forEach(value => { bins[Math.floor((Math.round(value * 128) + 2) / 4)] += 1; }); const y = 34 + 112 * row; return <g key={row}>
    <Mark x={12} y={y - 12} anchor="start">{`${[32, 128][row]} wave pairs in each study`}</Mark><Mark x={388} y={y - 12} anchor="end" color={tone.estimate}>{`spread ${show(100 * studySpread[row], 1)} points`}</Mark>
    {bins.map((count, k) => count > 0 && <rect key={k} x={40 + 13.28 * (k - 0.5) + 0.8} y={y + 74 - count * 0.62} width="11.7" height={count * 0.62} fill={tone.estimate} fillOpacity=".45" stroke={tone.estimate} strokeWidth="1.2" />)}<Line d={`M36 ${y + 74}H384`} width={1.4} /></g>; })}
    {[0, 20, 40, 60, 80].map(value => <Mark key={value} x={40 + 4.25 * value} y={240} color={c.muted} mono>{value}</Mark>)}<Note x={200} y={260}>Estimated reduction (percentage points)</Note></>;
}

const spacings = [30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90];
const risk = (arrivalSpacing, longProbability) => compareIntake({ ...intakeExperiment, replications: 256, arrivalSpacing, longProbability });
function SpacingSweep() {
  const points = spacings.map(spacing => [spacing, 100 * risk(spacing, 0.25).oneCount / 256]);
  return <FigurePlot x={46} y={34} w={336} h={160} xDomain={[27, 90]} yDomain={[0, 105]} xTicks={[30, 45, 60, 75, 90]} yTicks={[0, 40, 100]} xLabel="Time between arrivals (s)" yLabel="Waves over the limit (%)">{(px, py) => <>
    <rect x={px(30)} y={py(100)} width={px(90) - px(30)} height={py(40) - py(100)} fill={tone.limit} fillOpacity=".07" /><Guide d={`M${px(30)} ${py(40)}H${px(90)}`} color={tone.limit} width={2} dash="7 4" /><Mark x={px(89)} y={py(40) - 8} anchor="end" color={tone.limit}>one bay fails above 40%</Mark>
    <Curve points={points} px={px} py={py} tone={tone.one} width={2.6} /><Dots points={points.map(([x, y]) => [px(x), py(y)])} color={tone.one} r={3} />
    {[60, 45].map(spacing => <g key={spacing}><circle cx={px(spacing)} cy={py(points[spacings.indexOf(spacing)][1])} r="8" fill="none" stroke={c.ink} strokeWidth="1.8" /></g>)}<Mark x={px(60) + 12} y={py(32.8) + 20} anchor="start">baseline</Mark><Mark x={px(45) + 11} y={py(56.3) - 9} anchor="start">stress</Mark></>}</FigurePlot>;
}

function Interaction() {
  const y = value => 178 - 1.4 * value;
  return <><Mark x={12} y={20} anchor="start">One-bay waves over the limit</Mark><Guide d={`M20 ${y(40)}H384`} color={tone.limit} width={2} dash="7 4" />
    {[[60, 100], [45, 292]].map(([spacing, x]) => { const [low, high] = [0.25, 0.5].map(p => 100 * risk(spacing, p).oneCount / 256); return <g key={spacing}>
      <Block x={x - 62} y={y(low)} w={44} h={y(0) - y(low)} color={tone.one} /><Block x={x + 4} y={y(high)} w={44} h={y(0) - y(high)} color={tone.one} dash="5 3" /><Mark x={x - 40} y={y(low) + 18} mono>{show(low, 1, '%')}</Mark><Mark x={x + 26} y={y(high) + 18} mono>{show(high, 1, '%')}</Mark>
      <Guide d={`M${x - 16} ${y(low)}H${x + 60}`} color={c.ink} /><Arrow x1={x + 57} y1={y(low)} x2={x + 57} y2={y(high)} color={c.ink} width={1.6} /><Mark x={x + 64} y={(y(low) + y(high)) / 2 + 5} anchor="start">{`+${(high - low).toFixed(1)}`}</Mark>
      <Note x={x - 40} y={196}>25% long</Note><Note x={x + 28} y={196}>50% long</Note><Mark x={x - 6} y={218}>{`arrivals ${spacing} s apart`}</Mark></g>; })}<Line d="M20 178H384" width={1.5} /></>;
}

const chances = [0.75, 0.5, 0.25, 0];
const shownSpacings = [30, 35, 45, 60, 75, 90];
const choices = chances.map(p => shownSpacings.map(spacing => { const { oneCount, twoCount } = risk(spacing, p); return oneCount / 256 <= 0.4 ? 1 : twoCount / 256 <= 0.4 ? 2 : 0; }));
function RobustRange() {
  return <><Mark x={66} y={20} anchor="start">Fewest bays that keep the 40% rule</Mark>
    <Cells x={66} y={32} cols={6} rows={4} size={52} h={34} paint={(row, col) => { const pick = choices[row][col]; return [pick === 1 ? tone.one : pick === 2 ? tone.two : tone.limit, pick ? 0.2 : 0.3]; }} />
    {choices.flatMap((row, r) => row.map((pick, k) => <Mark key={r + '-' + k} x={92 + 52 * k} y={54 + 34 * r}>{pick === 0 ? 'none' : pick}</Mark>))}
    {chances.map((p, r) => <Mark key={p} x={58} y={54 + 34 * r} anchor="end" mono>{`${100 * p}%`}</Mark>)}{shownSpacings.map((spacing, k) => <Mark key={spacing} x={92 + 52 * k} y={188} mono>{spacing}</Mark>)}
    <Note x={222} y={210}>Time between arrivals (s). Rows: chance of a long job</Note><rect x={66 + 52 * 3 + 2} y={32 + 34 * 2 + 2} width="48" height="30" fill="none" stroke={c.ink} strokeWidth="2.6" /></>;
}

export default {
  'option-or-assumption': [184, OptionOrAssumption],
  'draws-to-durations': [186, DrawsToDurations],
  'seed-replay': [204, SeedReplay],
  'fresh-inputs': [208, FreshInputs],
  'paired-waves': [202, PairedWaves],
  'spread-of-estimates': [270, SpreadOfEstimates],
  'spacing-sweep': [240, SpacingSweep],
  interaction: [228, Interaction],
  'robust-range': [220, RobustRange],
};
