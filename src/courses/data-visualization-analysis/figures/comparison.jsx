import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { repeatedIntervals, resampleMeans, rootMeanSquare, stationImprovements, wholeCurveFactor } from '../labs/evidence-models.js';
import { compareForecasts, distribution, intervalHalfWidth, mean, normalSamples } from '../labs/models.js';
import { Band, Bar, Chart, EmptySlot, Line, Lines, Mark, Note, tone, Verdict } from '../parts.jsx';

const signedText = value => (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value);
const errors = (model, regime) => compareForecasts(model, regime, 0);

function MeanOrNext() {
  const readings = normalSamples(30, 11, 1.5).map(value => 22 + value);
  const middle = mean(readings);
  const [narrow, wide] = [1.96 * 1.5 / Math.sqrt(30), 1.96 * 1.5 * Math.sqrt(1 + 1 / 30)];
  return <Chart x={20} y={20} w={360} h={140} xDomain={[16.5, 27.5]} yDomain={[0, 3]} xTicks={[18, 20, 22, 24, 26]} xTitle="temperature at noon (°C)">
    {px => <>{readings.map((value, index) => <Mark key={index} x={px(value)} y={36 + (index % 4) * 7} r={4} />)}
      {[[92, narrow, 'where the mean of many noons lies'], [138, wide, 'where one more noon may fall']].map(([y, half, text]) => <g key={text}><rect x={px(middle - half)} y={y - 7} width={px(middle + half) - px(middle - half)} height="14" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" /><path d={`M${px(middle)} ${y - 7}v14`} stroke={tone.limit} strokeWidth="2.4" /><Note x={200} y={y - 13} tone={tone.limit}>{text}</Note></g>)}</>}
  </Chart>;
}

function AverageHides() {
  const groups = ['All', 'Calm', 'Windy'];
  return <Chart x={44} y={32} w={250} h={130} xDomain={[0, 3]} yDomain={[0, 5.2]} yTicks={[0, 1, 2, 3, 4]} yTitle="mean absolute error (K)">
    {(px, py) => <>{groups.map((name, index) => <g key={name}><Note x={px(index + 0.5)} y={py(0) + 19}>{name === 'All' ? 'all hours' : name.toLowerCase()}</Note>
      {['baseline', 'candidate'].map((model, side) => { const value = errors(model, name).maeK; return <g key={model}><Bar x={px(index + 0.5) - 32 + side * 33} w={30} from={py(0)} to={py(value)} tone={side ? tone.model : tone.reference} /><Note x={px(index + 0.5) - 17 + side * 33} y={py(value) - 5} mono>{value}</Note></g>; })}</g>)}
      <rect x="312" y="60" width="14" height="14" fill={tone.reference} fillOpacity=".32" stroke={tone.reference} strokeWidth="1.6" /><Note x={332} y={72} anchor="start">old</Note><rect x="312" y="86" width="14" height="14" fill={tone.model} fillOpacity=".32" stroke={tone.model} strokeWidth="1.6" /><Note x={332} y={98} anchor="start">new</Note></>}
  </Chart>;
}

function TwentyIntervals() {
  const intervals = repeatedIntervals(20, 4, 1.5, 21);
  return <Chart x={20} y={24} w={360} h={136} xDomain={[0, 21]} yDomain={[-3.4, 3.4]} xTitle="20 repeats of the same small study">
    {(px, py) => <><path d={`M${px(0)} ${py(0)}H${px(21)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="7 4" />
      {intervals.map(({ estimateK, halfWidthK, covers }, index) => <g key={index}><path d={`M${px(index + 1)} ${py(estimateK - halfWidthK)}V${py(estimateK + halfWidthK)}`} stroke={covers ? tone.limit : tone.stop} strokeWidth={covers ? 2.4 : 4} /><Mark x={px(index + 1)} y={py(estimateK)} r={3.8} tone={covers ? tone.model : tone.stop} /></g>)}
      <Note x={20} y={16} anchor="start">dashed: the true value</Note><Note x={380} y={16} anchor="end" tone={tone.stop}>{intervals.filter(({ covers }) => !covers).length} of 20 misses it</Note></>}
  </Chart>;
}

function WidthAndCount() {
  const counts = Array.from({ length: 30 }, (_, index) => index + 1);
  const curve = target => counts.map(count => [count, intervalHalfWidth(1.5, target, count)]);
  return <Chart x={44} y={32} w={336} h={132} xDomain={[1, 30]} yDomain={[0, 4.4]} yTicks={[0, 1, 2, 3, 4]} xTicks={[1, 4, 10, 20, 30]} xTitle="number of calibration errors n" yTitle="half-width of the 95% interval (K)">
    {(px, py) => <><path d={`M${px(1)} ${py(1.96 * 1.5)}H${px(30)}`} stroke={tone.reference} strokeWidth="1.6" strokeDasharray="3 4" /><Line points={curve('prediction')} px={px} py={py} tone={tone.data} width={2.8} /><Line points={curve('mean')} px={px} py={py} tone={tone.limit} width={2.8} />
      {['mean', 'prediction'].map(target => { const half = intervalHalfWidth(1.5, target); return <g key={target}><Mark x={px(4)} y={py(half)} tone={target === 'mean' ? tone.limit : tone.data} /><Note x={px(4) + 9} y={py(half) - 7} mono anchor="start">{half.toFixed(2)}</Note></g>; })}
      <Note x={px(19)} y={py(3.35)} tone={tone.data}>one new reading</Note><Note x={px(19)} y={py(0.95)} tone={tone.limit}>mean response</Note></>}
  </Chart>;
}

const bandHours = Array.from({ length: 20 }, (_, index) => index + 1);
const bandForecast = hour => 20 + 3 * Math.sin((hour - 4) * Math.PI / 14);
const bandErrors = normalSamples(bandHours.length, 30, 1);

function WholeCurveBand() {
  const [each, whole] = [wholeCurveFactor(1), wholeCurveFactor(bandHours.length)];
  const edge = distance => bandHours.map(hour => [hour, bandForecast(hour) + distance]);
  return <Chart x={44} y={70} w={336} h={150} xDomain={[0.5, 20.5]} yDomain={[13, 27]} yTicks={[15, 20, 25]} xTicks={[1, 5, 10, 15, 20]} xTitle="hours ahead" yTitle="temperature (°C)">
    {(px, py) => <><Band lower={edge(-whole)} upper={edge(whole)} px={px} py={py} fill={0.12} /><Band lower={edge(-each)} upper={edge(each)} px={px} py={py} fill={0.26} />
      {[-whole, whole].map(distance => <Line key={distance} points={edge(distance)} px={px} py={py} tone={tone.limit} width={1.6} dash="5 4" />)}<Line points={edge(0)} px={px} py={py} tone={tone.model} />
      {bandHours.map((hour, index) => { const outside = Math.abs(bandErrors[index]) > each; return <Mark key={hour} x={px(hour)} y={py(bandForecast(hour) + bandErrors[index])} r={outside ? 6 : 4} tone={outside ? tone.stop : tone.data} />; })}
      <Note x={8} y={18} anchor="start" tone={tone.limit}>dark band: each hour by itself, ±{each.toFixed(2)} spreads</Note><Note x={8} y={35} anchor="start" tone={tone.limit}>dashed edge: all 20 hours at once, ±{whole.toFixed(2)} spreads</Note></>}
  </Chart>;
}

function EffectAndThreshold() {
  const rows = [['pilot', 0.7, 1.3], ['real but too small', 0.05, 0.35], ['measure more', -0.3, 1.2], ['worse', -0.8, -0.2]];
  return <Chart x={136} y={22} w={246} h={152} xDomain={[-1, 1.5]} yDomain={[0, 4]} xTicks={[-1, 0, 0.5, 1]} xTitle="improvement (K)">
    {(px, py, box) => <><rect x={px(0.5)} y={box.top} width={box.right - px(0.5)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".12" /><path d={`M${px(0.5)} ${box.top}V${box.bottom}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><path d={`M${px(0)} ${box.top}V${box.bottom}`} stroke={c.ink} strokeWidth="1.6" />
      <Note x={px(0.5) + 6} y={14} anchor="start" tone={tone.limit}>worth it</Note>
      {rows.map(([name, low, high], index) => { const y = 42 + index * 37; return <g key={name}><Note x={128} y={y + 5} anchor="end">{name}</Note><path d={`M${px(low)} ${y}H${px(high)}M${px(low)} ${y - 6}v12M${px(high)} ${y - 6}v12`} stroke={tone.model} strokeWidth="2.4" /><Mark x={px((low + high) / 2)} y={y} tone={tone.model} /></g>; })}</>}
  </Chart>;
}

function PairedSlopes() {
  const [old, next] = ['baseline', 'candidate'].map(model => errors(model, 'All').rows);
  return <Chart x={44} y={32} w={336} h={130} xDomain={[0.4, 8.6]} yDomain={[0, 5.2]} yTicks={[0, 1, 2, 3, 4]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} xTitle="the same eight cases" yTitle="absolute error (K)">
    {(px, py) => <>{old.map((row, index) => {
      const [from, to] = [Math.abs(row.residualK), Math.abs(next[index].residualK)];
      const x = px(row.caseNumber);
      return <g key={row.id}><Arrow x1={x} y1={py(from) + Math.sign(from - to) * 7} x2={x} y2={py(to) - Math.sign(from - to) * 8} color={from > to ? c.ink : tone.stop} width={2} /><Mark x={x} y={py(from)} shape="ring" tone={tone.reference} r={5.5} /><Mark x={x} y={py(to)} tone={tone.model} r={6} /></g>;
    })}<Note x={px(2.5)} y={py(2.75)} tone={tone.stop}>calm: 1 K worse</Note><Note x={px(6.5)} y={py(4.5)}>windy: 3 K better</Note></>}
  </Chart>;
}

function HoldOutStations() {
  const panel = (x, title, bad, test, note) => <g><Verdict x={x} y={18} bad={bad}>{title}</Verdict>{[0, 1, 2, 3].map(row => <g key={row}><Note x={x + 24} y={48 + row * 26} anchor="end" mono>S{row + 1}</Note>{[0, 1, 2, 3, 4, 5].map(column => test(row, column) ? <Mark key={column} x={x + 42 + column * 24} y={43 + row * 26} r={8} shape="square" tone={tone.data} /> : <EmptySlot key={column} x={x + 42 + column * 24} y={43 + row * 26} size={8} tone={tone.reference} dash="0" />)}</g>)}<Lines x={x + 90} y={152} lines={note} tone={c.muted} /></g>;
  return <>{panel(4, 'Random hours', true, (row, column) => (row * 5 + column * 3) % 4 === 1, ['neighbouring hours give', 'the answer away'])}{panel(210, 'A whole station', false, row => row === 3, ['the test asks about', 'a place never seen'])}
    <Mark x={114} y={196} r={7} shape="square" /><Note x={126} y={201} anchor="start">kept for testing</Note><EmptySlot x={252} y={196} size={7} tone={tone.reference} dash="0" /><Note x={264} y={201} anchor="start">used for fitting</Note></>;
}

function ResidualPatterns() {
  const noise = [0.6, -1.1, 0.2, 1.3, -0.5, -1.4, 0.9, -0.2, 1.1, -0.8, 0.4, -1.2, 1.4, -0.6, 0.1, 1, -1.3, 0.5];
  const panels = [['no pattern', noise.map(value => value * 0.9)], ['drift', noise.map((value, index) => value * 0.45 + (index - 8.5) * 0.25)], ['growing spread', noise.map((value, index) => value * (0.2 + index * 0.12))]];
  return <>{panels.map(([name, values], panel) => <Chart key={name} x={16 + panel * 129} y={32} w={112} h={104} xDomain={[-0.7, 17.7]} yDomain={[-3.6, 3.6]} xTitle="time">
    {(px, py) => <><path d={`M${px(-0.7)} ${py(0)}H${px(17.7)}`} stroke={c.ink} strokeWidth="1.4" />{values.map((value, index) => <Mark key={index} x={px(index)} y={py(value)} r={3.8} tone={tone.model} />)}<Note x={px(8.5)} y={20} weight={700}>{name}</Note></>}
  </Chart>)}<Note x={200} y={176} tone={c.muted}>up: reading above the forecast, line: zero</Note></>;
}

function MeanOrRootMean() {
  const panel = (x, values, title) => <g><Label x={x + 6} y={18} anchor="start" weight={700}>{title}</Label><Chart x={x + 42} y={48} w={136} h={100} xDomain={[0, 4]} yDomain={[0, 5.4]} yTicks={[0, 2, 4]} xTicks={[1, 2, 3, 4].map(number => [number - 0.5, number])} xTitle="case" yTitle="absolute error (K)">
    {(px, py) => <>{values.map((value, index) => <Bar key={index} x={px(index) + 6} w={22} from={py(0)} to={py(value)} tone={tone.model} />)}</>}
  </Chart><Note x={x + 110} y={208} mono>MAE  {mean(values).toFixed(1)} K</Note><Note x={x + 110} y={227} mono tone={tone.stop}>RMSE {rootMeanSquare(values).toFixed(1)} K</Note></g>;
  return <>{panel(4, [2, 2, 2, 2], 'four equal errors')}{panel(208, [1, 1, 1, 5], 'one large error')}</>;
}

function OneChange() {
  const calm = errors('baseline', 'Calm').maeK - errors('candidate', 'Calm').maeK;
  const windy = errors('baseline', 'Windy').maeK - errors('candidate', 'Windy').maeK;
  const rows = [['only windy hours', windy], ['half calm, as tested', (calm + windy) / 2], ['three quarters calm', 0.75 * calm + 0.25 * windy], ['only calm hours', calm]];
  return <Chart x={152} y={24} w={230} h={140} xDomain={[-1.8, 3.5]} yDomain={[0, 4]} xTicks={[-1, 0, 1, 2, 3]} xTitle="improvement (K)">
    {(px, py, box) => <><rect x={px(0.5)} y={box.top} width={box.right - px(0.5)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".12" /><path d={`M${px(0.5)} ${box.top}V${box.bottom}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><path d={`M${px(0)} ${box.top}V${box.bottom}`} stroke={c.ink} strokeWidth="1.6" />
      <Note x={px(0.5) + 6} y={16} anchor="start" tone={tone.limit}>pilot from 0.5 K</Note>
      {rows.map(([name, value], index) => { const y = 44 + index * 33; const good = value >= 0.5; return <g key={name}><Note x={144} y={y + 5} anchor="end">{name}</Note><path d={`M${px(0)} ${y}H${px(value)}`} stroke={good ? tone.model : tone.stop} strokeWidth="3" /><Mark x={px(value)} y={y} r={6} tone={good ? tone.model : tone.stop} /><Note x={px(value) + (value <= 0 ? -10 : 12)} y={y + (value === 3 ? 21 : 5)} anchor={value <= 0 ? 'end' : value === 3 ? 'middle' : 'start'} mono>{signedText(value)}</Note></g>; })}</>}
  </Chart>;
}

function BootstrapStations() {
  const draws = resampleMeans(stationImprovements, 2, 4);
  const many = resampleMeans(stationImprovements, 2000, 4).map(({ meanK }) => meanK);
  const { bins } = distribution(many, Array.from({ length: 21 }, (_, index) => -0.3 + index * 0.1));
  const row = (y, name, indexes, meanK) => <g><Note x={8} y={y + 18} anchor="start">{name}</Note>{indexes.map((station, index) => <g key={index}><rect x={92 + index * 38} y={y} width="35" height="26" rx="3" fill={tone.model} fillOpacity=".14" stroke={tone.model} strokeWidth="1.2" /><Note x={109.5 + index * 38} y={y + 18} mono>{signedText(stationImprovements[station])}</Note></g>)}<Arrow x1={322} y1={y + 13} x2={338} y2={y + 13} color={c.axis} /><Note x={366} y={y + 18} mono weight={700}>{meanK.toFixed(2)}</Note></g>;
  return <><Note x={204} y={16} tone={c.muted}>improvement at six stations (K)</Note><Note x={366} y={16} tone={c.muted}>mean</Note>
    {row(24, 'measured', [0, 1, 2, 3, 4, 5], mean(stationImprovements))}{draws.map(({ drawn, meanK }, index) => <g key={index}>{row(64 + index * 32, `redraw ${index + 1}`, drawn, meanK)}</g>)}
    <Chart x={44} y={160} w={336} h={78} xDomain={[-0.3, 1.7]} yDomain={[0, Math.max(...bins.map(bin => bin.count)) * 1.1]} yTicks={[0, 200]} xTicks={[0, 0.5, 1, 1.5]} xTitle="means of 2000 redraws (K)" yTitle="redraws">
      {(px, py) => bins.filter(bin => bin.count).map(bin => <Bar key={bin.left} x={px(bin.left)} w={px(bin.right) - px(bin.left)} from={py(0)} to={py(bin.count)} tone={tone.model} />)}
    </Chart></>;
}

export default {
  'mean-or-next': [202, MeanOrNext],
  'average-hides': [188, AverageHides],
  'show-uncertainty': [186, TwentyIntervals],
  'width-and-count': [206, WidthAndCount],
  'whole-curve-band': [264, WholeCurveBand],
  'effect-and-threshold': [218, EffectAndThreshold],
  'compare-models-and-experiments': [204, PairedSlopes],
  'hold-out-stations': [212, HoldOutStations],
  'residual-patterns': [188, ResidualPatterns],
  'mean-or-root-mean': [238, MeanOrRootMean],
  'one-change-at-a-time': [208, OneChange],
  'bootstrap-stations': [282, BootstrapStations],
};
