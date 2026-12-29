import React from 'react';
import { Arrow, Block, c, Cross, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, Span, Tick } from '../../../components/lab/ModelParts.jsx';
import { cooling, factorialComparison, generator, loggedExcess, loggerShutoff } from '../labs/models.js';
import { Rig, tone } from './parts.jsx';

function DifferentClocks() {
  const plot = (x, title, points, other) => <g><Mark x={x + 78} y={20}>{title}</Mark><FigurePlot x={x} y={34} w={156} h={120} xDomain={[0, 700]} yDomain={[0, 10.6]} xTicks={[0, 300, 600]} yTicks={x < 100 ? [0, 5, 10] : []} xLabel="Time (s)">{(px, py) => <>
    <Curve points={points} px={px} py={py} tone={tone.bench} /><Curve points={other} px={px} py={py} tone={c.ink} dash="6 4" /></>}</FigurePlot></g>;
  const own = samples(loggedExcess, 0, 700);
  const shifted = samples(time => loggedExcess(time + loggerShutoff), 0, 650);
  return <>{plot(34, 'logger clocks', own, shifted)}{plot(228, 'since shutoff', shifted, shifted)}</>;
}

function MissingRuns() {
  const cell = (col, row) => [130 + 62 * col, 52 + 40 * row];
  const openings = ['0.1', '0.4', '0.7', '1.0'];
  return <><Mark x={12} y={20} anchor="start">Planned runs: a dot means the log exists</Mark>{['low fan', 'high fan'].map((name, row) => <Mark key={name} x={84} y={cell(0, row)[1] + 5} anchor="end">{name}</Mark>)}
    {openings.flatMap((name, col) => [0, 1].map(row => { const [x, y] = cell(col, row); return <g key={name + row}><rect x={x - 31} y={y - 20} width="62" height="40" fill="none" stroke={c.axis} strokeWidth="1.2" />{col === 0 ? <Cross x={x} y={y} /> : <Dots points={[[x - 12, y], [x, y], [x + 12, y]]} color={tone.bench} r={4} />}</g>; }))}
    {openings.map((name, col) => <Mark key={name} x={130 + 62 * col} y={132} mono>{name}</Mark>)}<Note x={223} y={152}>Vent opening (fraction of full)</Note><Mark x={130} y={174} color={tone.limit}>no evidence here</Mark></>;
}

function RecoverTheClock() {
  const x = clock => 24 + clock * 0.52;
  return <><Curve points={samples(loggedExcess, 0, 690)} px={x} py={value => 118 - value * 7} tone={tone.bench} width={2.8} /><Line d={`M${x(0)} 118H${x(690)}`} width={1.6} />
    <Guide d={`M${x(45)} 28V166`} color={c.ink} /><Mark x={x(45) + 8} y={26} anchor="start">heater off at 45 s</Mark><Guide d={`M${x(645)} 78V166`} color={c.ink} /><Dots points={[[x(645), 118 - 3.8 * 7]]} color={tone.bench} r={5} />
    <Mark x={x(645) - 8} y={48} anchor="end">293.8 K − 290.0 K = 3.8 K</Mark><Guide d={`M${x(610)} 54L${x(642)} 84`} />
    <Mark x={x(45)} y={182} mono>45 s</Mark><Mark x={x(645)} y={182} mono>645 s</Mark><Span x1={x(45) + 2} y1={146} x2={x(645) - 2} y2={146} /><Mark x={x(345)} y={138}>600 s after shutoff</Mark><Note x={200} y={204}>Time on the logger clock</Note></>;
}

function ThreeRoles() {
  const run = (y, start, end, title, color, dash) => { const at = (time, value) => `${150 + time * 0.3} ${y + 46 - value * 3.6}`; const rate = -Math.log(end / start) / 600; return <g><Mark x={12} y={y + 18} anchor="start">{title[0]}</Mark><Mark x={12} y={y + 35} anchor="start">{title[1]}</Mark>
    <Line d={'M' + samples(time => cooling(time, { start, rate }), 0, 600, 24).map(([time, value]) => at(time, value)).join('L')} color={color} dash={dash} /><Line d={`M150 ${y + 46}H336`} width={1.4} /></g>; };
  const dot = (y, start, end) => [[150, y + 46 - start * 3.6], [330, y + 46 - end * 3.6]];
  const [a, b] = [dot(24, 10, 4), dot(108, 12, 5.3)];
  return <>{run(24, 10, 4, ['Run A', 'for fitting'], tone.model)}{run(108, 12, 5.3, ['Run B', 'kept back'], tone.bench, '6 4')}
    {[a, b].map(([start], k) => <path key={k} d={`M${start[0] - 5} ${start[1] - 5}h10v10h-10Z`} fill={c.plot} stroke={c.ink} strokeWidth="2" />)}<Mark x={164} y={18} anchor="start">10 K: input</Mark><Mark x={164} y={98} anchor="start">12 K: input</Mark><Dots points={[a[1]]} color={tone.model} r={5.5} /><Dots points={[b[1]]} open color={tone.bench} r={5.5} />
    <Mark x={318} y={36} color={tone.model}>4.0 K sets the rate</Mark><Mark x={318} y={114} color={tone.bench}>5.3 K tests it</Mark></>;
}

function OneRunManySamples() {
  const path = (x, scale, shift, points) => <><Curve points={samples(time => cooling(time), 0, 600, 20)} px={time => x + time * scale} py={value => shift - value * 8} tone={tone.bench} />{points && <Dots points={samples(time => cooling(time), 0, 600, 20).map(([time, value]) => [x + time * scale, shift - value * 8])} color={tone.bench} r={2.6} />}</>;
  return <><Mark x={98} y={20}>one run, 601 samples</Mark>{path(24, 0.24, 128, true)}<Line d="M24 130H180" width={1.4} /><circle cx={168} cy={128 - 3.68 * 8} r="7" fill="none" stroke={c.ink} strokeWidth="2" /><Mark x={98} y={154}>1 endpoint</Mark>
    <Mark x={300} y={20}>five separate runs</Mark>{[3.4, 4, 3.6, 4.2, 3.7].map((end, k) => { const x = 224 + 33 * k; return <g key={k}><Curve points={samples(time => cooling(time, { rate: -Math.log(end / 10) / 600 }), 0, 600, 12)} px={time => x + time * 0.036} py={value => 128 - value * 8} tone={tone.bench} /><circle cx={x + 22} cy={128 - end * 8} r="5" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Line d={`M${x} 130h24`} width={1.4} /></g>; })}<Mark x={300} y={154}>5 endpoints</Mark></>;
}

const corners = factorialComparison(1, 2);
function FourCorners() {
  const cell = (x, y, high, opening, value) => <g key={x + '-' + y}><Rig x={x} y={y} w={82} h={52} opening={opening} high={high} heater={false} /><Mark x={x + 46} y={y - 21} mono>{`${value} K`}</Mark></g>;
  return <><Mark x={142} y={20} color={tone.low}>low fan</Mark><Mark x={272} y={20} color={tone.high}>high fan</Mark><Mark x={10} y={62} anchor="start">vent shut</Mark><Mark x={10} y={142} anchor="start">vent open</Mark>
    {cell(100, 86, false, 0, corners.shut[0])}{cell(230, 86, true, 0, corners.shut[1])}{cell(100, 166, false, 1, corners.open[0])}{cell(230, 166, true, 1, corners.open[1])}
    <Mark x={362} y={56}>fan saves</Mark><Mark x={362} y={74} mono>{`${corners.shutEffect} K`}</Mark><Mark x={362} y={136}>fan saves</Mark><Mark x={362} y={154} mono>{`${corners.openEffect} K`}</Mark><Note x={200} y={192}>Number inside each rig: excess at 600 s</Note></>;
}

function Blocks() {
  const row = (y, title, order, good) => <g><Mark x={12} y={y - 10} anchor="start">{title}</Mark>{order.map((high, k) => <g key={k}><Block x={26 + 42 * k + (k > 3 ? 16 : 0)} y={y} w={36} h={34} color={high ? tone.high : tone.low} dash={high ? '5 3' : undefined} /><Mark x={44 + 42 * k + (k > 3 ? 16 : 0)} y={y + 22}>{high ? 'high' : 'low'}</Mark></g>)}{good ? <Tick x={384} y={y + 17} /> : <Cross x={384} y={y + 17} />}</g>;
  return <>{row(34, 'Fan setting and time of day change together', [0, 0, 0, 0, 1, 1, 1, 1], false)}{row(104, 'Both settings run in each half of the day', [0, 1, 1, 0, 1, 0, 0, 1], true)}<Mark x={107} y={160}>morning</Mark><Mark x={291} y={160}>afternoon</Mark><Guide d="M200 32V70M200 102V146" /></>;
}

function TwoSlopes() {
  return <FigurePlot x={44} y={34} w={250} h={160} xDomain={[0, 1]} yDomain={[0, 6.4]} xTicks={[0, 0.5, 1]} yTicks={[0, 2, 4, 6]} xLabel="Vent opening (fraction of full)" yLabel="Excess at 600 s (K)">{(px, py) => <>
    <Curve points={[[0, 6], [1, 5]]} px={px} py={py} tone={tone.low} width={2.8} /><Curve points={[[0, 4], [1, 1]]} px={px} py={py} tone={tone.high} dash="7 4" width={2.8} />
    <Mark x={px(1) + 10} y={py(5) + 5} anchor="start" color={tone.low}>low fan: −1</Mark><Mark x={px(1) + 10} y={py(1) + 5} anchor="start" color={tone.high}>high fan: −3</Mark><Mark x={px(1) + 10} y={py(3) + 5} anchor="start">K per unit</Mark></>}</FigurePlot>;
}

function BuildTheResponse() {
  const parts = [['start', 0, 6, c.axis], ['high fan', 4, 6, tone.high], ['open vent', 3, 4, c.ink], ['both', 1, 3, tone.limit], ['result', 0, 1, tone.model]];
  const y = value => 150 - value * 20;
  return <><Line d="M20 150H384" />{parts.map(([name, low, high, color], k) => { const x = 28 + 72 * k; return <g key={name}><Block x={x} y={y(high)} w={48} h={(high - low) * 20} color={color} dash={k === 3 ? '5 3' : undefined} /><Mark x={x + 24} y={y(high) - 7} mono>{k === 0 || k === 4 ? `${high}` : `−${high - low}`}</Mark><Mark x={x + 24} y={168}>{name}</Mark>{k < 4 && <Guide d={`M${x + 48} ${y(k === 0 ? 6 : low)}H${x + 72}`} />}</g>; })}<Note x={200} y={190}>Excess at 600 s (K), vent fully open, I = 2 K</Note></>;
}

function LeadAndShift() {
  const x = value => 40 + value * 1000;
  return <><Line d={`M${x(0)} 24V128`} /><Block x={x(0)} y={36} w={250} h={26} color={tone.high} /><Mark x={x(0.125)} y={54}>lead over the other option</Mark><Mark x={x(0.25) + 8} y={54} anchor="start" mono>0.25 K</Mark><Block x={x(0)} y={84} w={300} h={26} color={tone.limit} dash="6 4" /><Mark x={x(0.15)} y={102}>opening wrong by 0.10 of full</Mark><Mark x={x(0.3) + 8} y={102} anchor="start" mono>0.30 K</Mark><Note x={200} y={150}>High fan, 3 K per unit of opening: 3 × 0.10 = 0.30 K</Note></>;
}

const line = generator(11);
const spread = (count, half) => Array.from({ length: count }, () => 2 * half * line() - half);
const starts = spread(9, 2);
function FourSources() {
  const mini = (col, row, title, note, children) => <g transform={`translate(${20 + 196 * col} ${28 + 128 * row})`}><Mark x={0} y={-10} anchor="start">{title}</Mark><Line d="M0 0V76H164" width={1.5} />{children}<Note x={82} y={94}>{note}</Note></g>;
  const d = (fn, count = 24) => 'M' + samples(fn, 0, 600, count).map(([time, value]) => `${time * 0.26} ${76 - value * 5.6}`).join('L');
  return <>{mini(0, 0, 'Starts differ', 'variability', starts.map((shift, k) => <Line key={k} d={d(time => cooling(time, { start: 10 + shift }))} color={tone.bench} width={1.4} />))}
    {mini(1, 0, 'Cooling rate unsure', 'parameter', <><path d={d(time => cooling(time, { rate: 0.0015 })) + 'L' + samples(time => cooling(600 - time, { rate: 0.002 }), 0, 600, 24).map(([time, value]) => `${(600 - time) * 0.26} ${76 - value * 5.6}`).join('L') + 'Z'} fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="1.8" /></>)}
    {mini(0, 1, 'Heat path left out', 'discrepancy', <><Line d={d(time => cooling(time))} color={tone.model} /><Dots points={[60, 180, 300, 420, 540].map(time => [time * 0.26, 76 - (cooling(time) + 1.7 * (1 - Math.exp(-time / 150))) * 5.6])} color={tone.bench} r={3.6} /></>)}
    {mini(1, 1, 'Time step too long', 'numerical error', <><Line d={d(time => cooling(time))} color={tone.exact} /><Line d={d(time => 10 * 0.5 ** (time / 300), 2)} color={tone.model} dash="6 4" /></>)}</>;
}

function RateRange() {
  return <FigurePlot x={44} y={34} w={290} h={156} xDomain={[0, 600]} yDomain={[0, 10.4]} xTicks={[0, 300, 600]} yTicks={[0, 5, 10]} xLabel="Time since heater shutoff (s)" yLabel="Excess (K)">{(px, py) => <>
    <path d={'M' + [...samples(time => cooling(time, { rate: 0.0015 }), 0, 600, 30), ...samples(time => cooling(time, { rate: 0.002 }), 0, 600, 30).reverse()].map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + 'Z'} fill={tone.model} fillOpacity=".22" />
    <Curve points={samples(time => cooling(time, { rate: 0.0015 }), 0, 600)} px={px} py={py} tone={tone.model} /><Curve points={samples(time => cooling(time, { rate: 0.002 }), 0, 600)} px={px} py={py} tone={tone.model} dash="6 4" />
    <Mark x={px(230)} y={py(8)} anchor="start" color={tone.model}>slow, 0.0015 s⁻¹</Mark><Mark x={px(24)} y={py(2.6)} anchor="start" color={tone.model}>fast, 0.0020 s⁻¹</Mark><Mark x={px(600) + 8} y={py(4.07)} anchor="start" mono>4.07</Mark><Mark x={px(600) + 8} y={py(3.01) + 10} anchor="start" mono>3.01</Mark></>}</FigurePlot>;
}

function LedgerToScale() {
  const rows = [['start 8–12 K', 10 * (0.4) * Math.exp(-1), tone.bench, '1.47 K'], ['cooling rate', cooling(600, { rate: 0.0015 }) - cooling(600, { rate: 0.002 }), tone.model, '1.05 K'], ['sampling', 0.37, tone.bench, '0.37 K'], ['probe offset', 0.2, tone.bench, '0.20 K'], ['time step', 0.2, tone.model, '0.20 K'], ['warm corner', 0, tone.gap, 'not measured']];
  return <><Mark x={12} y={20} anchor="start">Full width of each effect at 600 s</Mark>{rows.map(([name, width, color, text], k) => <g key={name}><Mark x={104} y={49 + 28 * k} anchor="end">{name}</Mark>{width > 0 ? <Block x={114} y={35 + 28 * k} w={width * 140} h={19} color={color} /> : <Block x={114} y={35 + 28 * k} w={150} h={19} color={color} dash="5 4" open />}<Mark x={width > 0 ? 122 + width * 140 : 189} y={49 + 28 * k} anchor={width > 0 ? 'start' : 'middle'} mono={width > 0}>{text}</Mark></g>)}<Line d="M114 30V202" width={1.6} /></>;
}

export default {
  'different-clocks': [194, DifferentClocks],
  'missing-runs': [184, MissingRuns],
  'data-provenance': [214, RecoverTheClock],
  'three-roles': [170, ThreeRoles],
  'one-run-many-samples': [164, OneRunManySamples],
  'four-corners': [202, FourCorners],
  'time-of-day': [170, Blocks],
  'two-slopes': [240, TwoSlopes],
  'build-the-response': [200, BuildTheResponse],
  'lead-and-shift': [160, LeadAndShift],
  'four-sources': [264, FourSources],
  'rate-range': [238, RateRange],
  'ledger-to-scale': [212, LedgerToScale],
};
