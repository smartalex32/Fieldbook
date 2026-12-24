import React from 'react';
import { Arrow, c, Curve, Diamond, Dots, FigurePlot, Label, Mark, Note, Person, samples, Tick, tone } from './parts.jsx';

const line = t => 0.6 + 0.05 * t;
const calibrationTicks = { xTicks: [10, 20, 30], yTicks: [[1, '1.0'], [1.5, '1.5'], [2, '2.0']], xLabel: 'Temperature (°C)', yLabel: 'Voltage (V)' };

function AgreeAtOnePoint() {
  return <FigurePlot x={54} y={34} w={322} h={122} xDomain={[8, 32]} yDomain={[0.9, 2.5]} {...calibrationTicks}>{(px, py) => <>
    <Curve points={[[10, 1.1], [30, 2.1]]} px={px} py={py} tone={tone.reading} /><Curve points={[[10, 1.1], [30, 2.4]]} px={px} py={py} tone={tone.reading} dash="7 4" />
    <Dots points={[10, 20, 30].map(t => [px(t), py(line(t))])} /><Dots points={[10, 20, 30].map(t => [px(t), py(1.1 + 0.065 * (t - 10))])} open />
    <Mark x={px(8.8)} y={py(1.5)} anchor="start">agree at 10 °C</Mark><Mark x={px(31)} y={py(1.34)} anchor="end">apart in the warm bath</Mark><path d={`M${px(30)} ${py(2.16)}V${py(2.33)}`} stroke={tone.fault} strokeWidth="3" /></>}</FigurePlot>;
}

function ThreeActions() {
  const panel = (x, title, note, children) => <g transform={`translate(${x} 0)`}><Mark x={60} y={20}>{title}</Mark><path d="M8 34V128H116" fill="none" stroke={c.axis} strokeWidth="1.8" />{children}<Note x={62} y={150}>{note}</Note></g>;
  return <>
    {panel(4, 'calibrate', 'find the relation', <><Dots points={[[24, 112], [60, 84], [96, 56]]} /><path d="M14 120L108 46" stroke={tone.model} strokeWidth="2.6" strokeDasharray="6 4" /></>)}
    {panel(138, 'adjust', 'change the settings', <><path d="M14 104L108 30" stroke={tone.reading} strokeWidth="2.2" strokeDasharray="3 4" /><path d="M14 120L108 46" stroke={tone.reading} strokeWidth="2.8" />{[36, 78].map(x => <Arrow key={x} x1={x} y1={88 - (x - 14) * 0.787 + 18} x2={x} y2={116 - (x - 14) * 0.787 + 4} color={tone.model} width={2.4} />)}</>)}
    {panel(272, 'verify', 'test a requirement', <><path d="M14 132L108 58V34L14 108Z" fill={tone.limit} fillOpacity=".22" /><Dots points={[[52, 92], [84, 64]]} open color={tone.truth} /><Tick x={26} y={52} size={8} /></>)}
  </>;
}

function BeforeAdjusting() {
  const panel = (x, title, errors, color) => <FigurePlot x={x} y={48} w={136} h={88} xDomain={[8, 32]} yDomain={[-0.2, 0.6]} xTicks={[10, 20, 30]} yTicks={[[0, '0'], [0.4, '0.4']]} xLabel="Bath (°C)" yLabel="Error (°C)">{(px, py) => <><path d={`M${px(8)} ${py(0)}H${px(32)}`} stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" /><Dots points={errors.map((e, k) => [px(10 + 10 * k), py(e)])} color={color} /><Mark x={px(20)} y={18}>{title}</Mark></>}</FigurePlot>;
  return <>{panel(44, 'as found', [0.38, 0.4, 0.42], tone.reading)}{panel(244, 'after adjusting', [-0.02, 0, 0.02], tone.reading)}</>;
}

function ReadUphill() {
  return <FigurePlot x={54} y={34} w={322} h={132} xDomain={[0, 32]} yDomain={[0, 2.4]} xTicks={[0, 10, 20, 30]} yTicks={[0, 1, 2]} xLabel="Reference temperature (°C)" yLabel="Voltage (V)">{(px, py) => <>
    <Curve points={[[0, 0.6], [10, 1.1]]} px={px} py={py} tone={tone.model} dash="5 5" /><Curve points={[[10, 1.1], [30, 2.1]]} px={px} py={py} tone={tone.model} width={3} /><Dots points={[[px(10), py(1.1)], [px(30), py(2.1)]]} color={tone.truth} />
    <path d={`M${px(10)} ${py(1.1)}H${px(30)}V${py(2.1)}`} fill="none" stroke={c.ink} strokeWidth="1.8" /><Mark x={px(20)} y={py(1.1) + 18}>20 °C along</Mark><Mark x={px(29.4)} y={py(1.52)} anchor="end">1 V up</Mark><circle cx={px(0)} cy={py(0.6)} r="5" fill={tone.model} /><Mark x={px(0.8)} y={py(0.6) + 22} anchor="start">intercept 0.60 V</Mark><Mark x={px(2)} y={py(2.1)} anchor="start">slope 1/20 = 0.05 V/°C</Mark></>}</FigurePlot>;
}

function ReadBack() {
  return <FigurePlot x={54} y={34} w={322} h={122} xDomain={[8, 32]} yDomain={[0.9, 2.3]} {...calibrationTicks}>{(px, py) => <>
    <Curve points={[[10, 1.1], [30, 2.1]]} px={px} py={py} tone={tone.model} width={3} /><Arrow x1={px(8)} y1={py(1.6)} x2={px(20) - 5} y2={py(1.6)} color={tone.reading} width={2.8} /><Arrow x1={px(20)} y1={py(1.6) + 5} x2={px(20)} y2={py(0.9)} color={tone.reading} width={2.8} /><Diamond x={px(20)} y={py(1.6)} />
    <Mark x={px(8.6)} y={py(1.6) - 9} anchor="start">1 start at 1.60 V</Mark><Mark x={px(20.7)} y={py(1.1)} anchor="start">2 read down: 20 °C</Mark></>}</FigurePlot>;
}

function SteepAndFlat() {
  const panel = (x, title, slope, half) => <FigurePlot x={x} y={48} w={140} h={98} xDomain={[14, 26]} yDomain={[1.3, 1.9]} xTicks={[16, 20, 24]} yTicks={[[1.4, '1.4'], [1.6, '1.6'], [1.8, '1.8']]} xLabel="°C" yLabel="V">{(px, py) => <>
    <rect x={px(14)} y={py(1.62)} width={px(26) - px(14)} height={py(1.58) - py(1.62)} fill={tone.reading} fillOpacity=".28" /><rect x={px(20 - half)} y={py(1.6)} width={px(half) - px(-half)} height={py(1.3) - py(1.6)} fill={tone.spread} fillOpacity=".28" /><Curve points={[[14, 1.6 - 6 * slope], [26, 1.6 + 6 * slope]]} px={px} py={py} tone={tone.model} width={3} /><Mark x={px(20)} y={20}>{title}</Mark></>}</FigurePlot>;
  return <>{panel(44, '±0.4 °C', 0.05, 0.4)}{panel(244, '±2 °C', 0.01, 2)}</>;
}

function MissedDistance() {
  return <FigurePlot x={54} y={34} w={322} h={122} xDomain={[8, 32]} yDomain={[0.9, 2.3]} {...calibrationTicks}>{(px, py) => <>
    <Curve points={[[10, 1.1], [30, 2.1]]} px={px} py={py} tone={tone.model} dash="6 4" /><path d={`M${px(15)} ${py(line(15))}V${py(1.55)}M${px(20)} ${py(1.6)}V${py(1.85)}M${px(25)} ${py(line(25))}V${py(2.02)}`} stroke={tone.fault} strokeWidth="3" /><Dots points={[[px(10), py(1.1)], [px(15), py(1.55)], [px(20), py(1.85)], [px(25), py(2.02)], [px(30), py(2.1)]]} />
    <Mark x={px(17.8)} y={py(1.98)} anchor="end" color={tone.fault}>residual</Mark><Mark x={px(21)} y={py(1.44)} anchor="start" color={tone.model}>line predicts</Mark><Mark x={px(31.5)} y={py(1.1)} anchor="end">the misses form a curve</Mark></>}</FigurePlot>;
}

function EndpointFit() {
  return <FigurePlot x={54} y={34} w={322} h={122} xDomain={[8, 32]} yDomain={[0.9, 2.3]} {...calibrationTicks}>{(px, py) => <>
    <Curve points={[[10, 1.1], [30, 2.1]]} px={px} py={py} tone={tone.model} dash="6 4" /><rect x={px(10) - 6} y={py(1.1) - 6} width="12" height="12" fill={tone.truth} /><rect x={px(30) - 6} y={py(2.1) - 6} width="12" height="12" fill={tone.truth} /><circle cx={px(20)} cy={py(1.64)} r="5.5" fill={c.plot} stroke={tone.truth} strokeWidth="2.6" />
    <Mark x={px(11)} y={py(1.1) + 14} anchor="start">1.10 V</Mark><Mark x={px(29)} y={py(2.1) - 4} anchor="end">2.10 V</Mark><Mark x={px(19.4)} y={py(1.78)} anchor="end">new check: 1.64 V</Mark><Mark x={px(21)} y={py(1.42)} anchor="start">line predicts 1.60 V</Mark></>}</FigurePlot>;
}

const fivePoints = [0.04, 1.03, 2.06, 3.04, 4.08];

function LeastSquares() {
  const panel = (x, title, intercept, slope) => <FigurePlot x={x} y={48} w={146} h={104} xDomain={[-20, 120]} yDomain={[-0.6, 4.8]} xTicks={[0, 50, 100]} yTicks={[0, 2, 4]} xLabel="Temperature (°C)" yLabel="V">{(px, py) => <>
    <Curve points={[[-6, intercept - 6 * slope], [106, intercept + 106 * slope]]} px={px} py={py} tone={tone.model} dash="6 4" />{fivePoints.map((v, k) => { const p = intercept + slope * 25 * k; const size = Math.abs(py(v) - py(p)); return size > 1 && <rect key={k} x={v > p ? px(25 * k) - size : px(25 * k)} y={Math.min(py(v), py(p))} width={size} height={size} fill={tone.fault} fillOpacity=".28" stroke={tone.fault} strokeWidth="1.4" />; })}
    <Dots points={fivePoints.map((v, k) => [px(25 * k), py(v)])} r={4} /><Mark x={px(50)} y={20}>{title}</Mark></>}</FigurePlot>;
  return <>{panel(40, 'a poor line', 0.95, 0.022)}{panel(244, 'the least-squares line', 0.032, 0.04036)}</>;
}

function InsideAndOutside() {
  const real = t => line(t) - (t > 30 ? 0.006 * (t - 30) ** 2 : 0);
  return <FigurePlot x={54} y={34} w={322} h={132} xDomain={[0, 40]} yDomain={[0.4, 2.8]} xTicks={[10, 20, 30, 40]} yTicks={[[1, '1.0'], [2, '2.0']]} xLabel="Temperature (°C)" yLabel="Voltage (V)">{(px, py) => <>
    <rect x={px(10)} y={py(2.8)} width={px(30) - px(10)} height={py(0.4) - py(2.8)} fill={tone.truth} fillOpacity=".12" /><Curve points={[[0, 0.6], [40, 2.6]]} px={px} py={py} tone={tone.model} dash="6 4" /><Curve points={samples(real, 10, 40)} px={px} py={py} tone={tone.reading} width={3} /><Dots points={[10, 15, 20, 25, 30].map(t => [px(t), py(line(t))])} color={tone.truth} />
    <Mark x={px(20)} y={py(2.42)}>tested range</Mark><Mark x={px(35)} y={py(1.36)}>untested</Mark><path d={`M${px(39)} ${py(real(39))}V${py(line(39))}`} stroke={tone.fault} strokeWidth="3" /></>}</FigurePlot>;
}

function TwoApproaches() {
  const loop = Array.from({ length: 31 }, (_, k) => k / 30);
  return <FigurePlot x={54} y={34} w={322} h={126} xDomain={[0, 10]} yDomain={[-0.6, 0.6]} xTicks={[0, 5, 10]} yTicks={[[-0.4, '−0.4'], [0, '0'], [0.4, '0.4']]} xLabel="Applied pressure (bar)" yLabel="Error (bar)">{(px, py) => <>
    <Curve points={loop.map(k => [10 * k, -0.2 * Math.sin(Math.PI * k)])} px={px} py={py} tone={tone.reading} width={3} /><Curve points={loop.map(k => [10 * k, 0.2 * Math.sin(Math.PI * k)])} px={px} py={py} tone={tone.reading} width={3} dash="7 4" />
    <Arrow x1={px(2.2)} y1={py(-0.127)} x2={px(3)} y2={py(-0.162)} color={tone.reading} width={3} head={11} /><Arrow x1={px(3)} y1={py(0.162)} x2={px(2.2)} y2={py(0.127)} color={tone.reading} width={3} head={11} /><path d={`M${px(5)} ${py(0.2)}V${py(-0.2)}`} stroke={tone.fault} strokeWidth="3" /><Mark x={px(5)} y={py(0.3)}>pressure falling</Mark><Mark x={px(5)} y={py(-0.42)}>pressure rising</Mark><Mark x={px(5.2)} y={py(0) + 5} anchor="start" color={tone.fault}>gap 0.4</Mark></>}</FigurePlot>;
}

function OffsetOrSensitivity() {
  const panel = (x, title, later) => <FigurePlot x={x} y={48} w={140} h={92} xDomain={[8, 32]} yDomain={[-0.1, 0.7]} xTicks={[10, 20, 30]} yTicks={[[0, '0'], [0.3, '0.3'], [0.6, '0.6']]} xLabel="Reference (°C)" yLabel="Error (°C)">{(px, py) => <><Dots points={[10, 20, 30].map(t => [px(t), py(0)])} color={tone.truth} />{[10, 20, 30].map((t, k) => <Arrow key={t} x1={px(t)} y1={py(0) - 6} x2={px(t)} y2={py(later[k]) + 6} color={tone.fault} width={2.4} />)}<Dots points={later.map((e, k) => [px(10 + 10 * k), py(e)])} /><Mark x={px(20)} y={20}>{title}</Mark></>}</FigurePlot>;
  return <>{panel(44, 'same shift everywhere', [0.3, 0.3, 0.3])}{panel(244, 'shift grows', [0.2, 0.4, 0.6])}</>;
}

function EnclosureAndWater() {
  const box = h => 25 + 9 * Math.sin((h - 9) * Math.PI / 12);
  const row = (y, label, yDomain, yTicks, fn, color, note) => <FigurePlot x={58} y={y} w={318} h={44} xDomain={[6, 24]} yDomain={yDomain} xTicks={[]} yTicks={yTicks} yLabel={label}>{(px, py) => <><Curve points={samples(fn, 6, 24)} px={px} py={py} tone={color} width={3} /><Mark x={px(23.8)} y={y - 10} anchor="end" color={color}>{note}</Mark></>}</FigurePlot>;
  return <>{row(28, 'Water (°C)', [18, 22], [20], () => 20, tone.truth, 'steady')}{row(104, 'Logger box (°C)', [14, 36], [20, 30], box, tone.limit, 'follows the day')}{row(180, 'Indication (V)', [1.57, 1.65], [[1.6, '1.60'], [1.64, '1.64']], h => 1.6 + 0.003 * (box(h) - 25), tone.reading, 'moves with the box')}<Mark x={70} y={244} anchor="start" color={c.muted}>06:00</Mark><Mark x={374} y={244} anchor="end" color={c.muted}>24:00</Mark></>;
}

function CrossedGrid() {
  const cell = (x, y, values, open) => <g><rect x={x} y={y} width="118" height="46" fill={c.axis} fillOpacity=".08" stroke={c.axis} strokeWidth="1.6" /><Dots points={values.map((v, k) => [x + 59 + (v - 20.25) * 200, y + 18 + k * 12])} open={open} /></g>;
  return <>
    <Person x={62} ground={90} scale={0.8} /><Person x={62} ground={146} scale={0.8} /><Mark x={18} y={74} anchor="start">A</Mark><Mark x={18} y={130} anchor="start">B</Mark><Mark x={167} y={30}>probe 1</Mark><Mark x={295} y={30}>probe 2</Mark>
    {cell(108, 42, [20.1, 20.2])}{cell(236, 42, [20.2, 20.3])}{cell(108, 98, [20.3, 20.4], true)}{cell(236, 98, [20.22, 20.32], true)}<Note x={231} y={166}>Every operator uses every probe, twice.</Note>
  </>;
}

function ConfoundedAndBlocked() {
  const trend = 'M96 0L380 -30';
  const slot = (x, who, y) => <g key={x + who}><rect x={x - 15} y={y - 15} width="30" height="30" rx="5" fill={who === 'A' ? tone.reading : c.plot} fillOpacity={who === 'A' ? 0.35 : 1} stroke={tone.reading} strokeWidth="2.2" /><Label x={x} y={y + 5} size={14}>{who}</Label></g>;
  const row = (y, order) => <g><path d={trend} transform={`translate(0 ${y - 32})`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />{order.map((who, k) => slot(112 + k * 34 + (k > 3 ? 20 : 0), who, y))}</g>;
  return <>
    <Mark x={182} y={18}>morning</Mark><Mark x={320} y={18}>afternoon</Mark><path d="M241 28V192" stroke={c.axis} strokeWidth="1.6" strokeDasharray="3 5" />
    {row(88, 'AAAABBBB'.split(''))}{row(172, 'ABBABAAB'.split(''))}<Mark x={8} y={82} anchor="start">cannot be</Mark><Mark x={8} y={99} anchor="start">separated</Mark><Mark x={8} y={166} anchor="start">both in</Mark><Mark x={8} y={183} anchor="start">each block</Mark><Note x={246} y={214}>dashed: the equipment slowly warms up</Note>
  </>;
}

function SamplesAndRuns() {
  const px = v => 80 + (v - 19.6) * 290 / 0.9;
  return <>
    {[[20.02, 40], [20.31, 80], [19.83, 120]].map(([centre, y], run) => <g key={run}><Mark x={8} y={y + 5} anchor="start">{`run ${run + 1}`}</Mark><Dots points={[-0.03, -0.018, -0.006, 0.006, 0.018, 0.03].map((d, k) => [px(centre + d), y + (k % 2 ? 5 : -5)])} r={3.6} /></g>)}
    <Arrow x1={px(19.83)} y1={146} x2={px(20.31)} y2={146} color={tone.spread} width={2.6} doubleEnded /><Mark x={px(20.07)} y={168} color={tone.spread}>spread between runs</Mark><Mark x={px(20.02) + 26} y={45} anchor="start">one tight group</Mark>
  </>;
}

export default {
  'why-calibrate': [202, AgreeAtOnePoint], 'three-actions': [162, ThreeActions], 'before-adjusting': [182, BeforeAdjusting],
  'read-a-calibration-curve': [212, ReadUphill], 'read-back': [202, ReadBack], 'steep-and-flat': [194, SteepAndFlat], 'missed-distance': [202, MissedDistance],
  'endpoint-fit': [202, EndpointFit], 'least-squares': [198, LeastSquares], 'inside-and-outside': [212, InsideAndOutside],
  'two-approaches': [206, TwoApproaches], 'offset-or-sensitivity': [188, OffsetOrSensitivity], 'enclosure-and-water': [252, EnclosureAndWater],
  'crossed-grid': [176, CrossedGrid], 'design-a-measurement-study': [222, ConfoundedAndBlocked], 'samples-and-runs': [178, SamplesAndRuns],
};
