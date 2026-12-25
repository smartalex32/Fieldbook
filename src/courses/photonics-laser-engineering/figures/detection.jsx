import React from 'react';
import { absorbanceReading, detectorReading, normalNoise, poisson, smoothedSquare } from '../labs/models.js';
import { Arrow, Bar, bump, c, Cross, Curve, Detector, Dot, Dots, FigurePlot, Glass, Guide, Label, Line, linePath, Mark, Note, Photon, Ray, samples, Span, tone, Unit } from './parts.jsx';

function TwoInstruments() {
  const plain = v => v;
  const burst = t => [0.14, 0.39, 0.64, 0.89].reduce((sum, at) => sum + bump(t, at, 0.05), 0);
  const trace = (y, fn, color, h) => <path d={linePath(samples(fn, 0, 1, 240).map(([t, v]) => [226 + 150 * t, y - h * v]), plain, plain)} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />;
  const average = 4 * 0.05 * 1.0645;
  return <><Mark x={62} y={52}>light pulses</Mark><path d={linePath(samples(burst, 0, 1, 240).map(([t, v]) => [12 + 100 * t, 108 - 40 * v]), plain, plain)} fill="none" stroke={tone.light} strokeWidth="2.4" strokeLinejoin="round" /><Arrow x1={118} y1={92} x2={150} y2={56} color={tone.light} /><Arrow x1={118} y1={100} x2={150} y2={136} color={tone.light} /><Unit x={182} y={52} w={58}>slow</Unit><Unit x={182} y={140} w={58}>fast</Unit>
    <Line d="M226 72H380M226 160H380" width={1.4} />{trace(72, () => average, tone.reading, 40)}{trace(160, burst, tone.reading, 40)}<Mark x={302} y={24}>one steady value</Mark><Mark x={302} y={186}>each pulse in turn</Mark></>;
}

function UsefulRange() {
  const reading = p => Math.log10(Math.min(1000, Math.hypot(1, 10 ** p)));
  return <FigurePlot x={44} y={34} w={336} h={138} xDomain={[-2, 5]} yDomain={[-0.5, 3.6]} xTicks={[]} yTicks={[]} xLabel="Light arriving, from faint to bright" yLabel="Reading">{(px, py) => <><rect x={px(0.3)} y={py(3.6)} width={px(3) - px(0.3)} height={py(-0.5) - py(3.6)} fill={tone.reading} fillOpacity=".12" /><Curve points={samples(reading, -2, 5, 160)} px={px} py={py} tone={tone.reading} width={3} /><Mark x={px(-0.9)} y={py(0.45)} color={tone.fault}>lost in noise</Mark><Mark x={px(4.02)} y={py(2.55)} color={tone.fault}>at the limit</Mark><Mark x={px(1.75)} y={py(0.35)} color={tone.reading}>useful range</Mark></>}</FigurePlot>;
}

function PhotonsToPairs() {
  return <><Mark x={62} y={20}>10 photons arrive</Mark>{Array.from({ length: 10 }, (_, k) => { const y = 40 + 14 * k; const lost = k === 2 || k === 7; return <g key={k}><Photon x={12} y={y} length={lost ? 98 : 92} a={3.5} cycles={4} color={lost ? tone.fault : tone.light} /></g>; })}
    <rect x="116" y="32" width="24" height="142" fill={tone.second} fillOpacity=".3" stroke={tone.second} strokeWidth="1.6" /><rect x="140" y="32" width="112" height="142" fill={tone.glass} fillOpacity=".12" stroke={tone.glass} strokeWidth="1.6" /><rect x="252" y="32" width="24" height="142" fill={tone.fault} fillOpacity=".16" stroke={tone.frame} strokeWidth="1.6" /><Mark x={128} y={192}>p</Mark><Mark x={196} y={192}>i: absorbs light</Mark><Mark x={264} y={192}>n</Mark><Note x={196} y={216}>solid: electron to n, dashed: hole to p</Note>
    {Array.from({ length: 10 }, (_, k) => k).filter(k => k !== 2 && k !== 7).map(k => { const y = 40 + 14 * k; const x = 172 + 9 * (k % 4); return <g key={k}><Arrow x1={x} y1={y} x2={248} y2={y} color={tone.reading} width={1.6} /><Dot x={x} y={y} r={3.6} color={tone.reading} /><Arrow x1={x - 5} y1={y} x2={146} y2={y} color={tone.reading} width={1.4} dashed="3 2" /></g>; })}
    <Line d="M276 60H316V104M276 146H316V126" color={tone.reading} /><Unit x={334} y={115} w={78} color={tone.reading}>current</Unit><Mark x={334} y={44} color={tone.reading}>8 pairs</Mark><Mark x={334} y={176} color={tone.fault}>2 missed</Mark></>;
}

function Smoothing() {
  return <><FigurePlot x={40} y={56} w={340} h={104} xDomain={[0, 3]} yDomain={[0, 1.05]} xTicks={[0, 1, 2, 3]} yTicks={[0, 1]} xLabel="Time (switching periods)">{(px, py) => <><path d={[0, 1, 2].map(k => `M${px(k)} ${py(0)}V${py(1)}H${px(k + 0.5)}V${py(0)}H${px(k + 1)}`).join('')} fill="none" stroke={tone.light} strokeWidth="1.8" strokeDasharray="4 3" /><Curve points={samples(t => smoothedSquare(Math.min(t, 2.9999), 0.04), 0, 3, 300)} px={px} py={py} tone={tone.reading} /><Curve points={samples(t => smoothedSquare(Math.min(t, 2.9999), 0.5), 0, 3, 300)} px={px} py={py} tone={tone.fault} dash="8 4" /></>}</FigurePlot><Mark x={16} y={20} anchor="start">light: dotted. <tspan fill={tone.reading}>fast receiver: solid</tspan></Mark><Mark x={16} y={39} anchor="start" color={tone.fault}>slow receiver, long dashes: never settles</Mark></>;
}

function ReadoutCeiling() {
  return <FigurePlot x={40} y={34} w={340} h={136} xDomain={[0, 40]} yDomain={[0, 16]} xTicks={[0, 10, 20, 25, 30, 40]} yTicks={[0, 5, 10, 15]} xLabel="Light in (µW)" yLabel="Current (µA)">{(px, py) => <><Curve points={[[25, 10], [40, 16]]} px={px} py={py} tone={tone.light} dash="6 4" /><Curve points={[[0, 0], [25, 10], [40, 10]]} px={px} py={py} tone={tone.reading} width={3} /><Dot x={px(1)} y={py(detectorReading(1, 1000).outputUa)} color={tone.reading} /><Mark x={px(5)} y={py(0.55)} anchor="start">1 µW: 0.4</Mark><Dot x={px(30)} y={py(12)} color={tone.light} open /><Dot x={px(30)} y={py(10)} color={tone.reading} /><Span x1={px(30)} x2={px(30)} y1={py(11.7)} y2={py(10.4)} color={tone.fault} width={1.4} head={5} /><Mark x={px(28.500)} y={py(12.6)} anchor="end" color={tone.light}>should be 12</Mark><Mark x={px(31)} y={py(8.200)} anchor="start" color={tone.reading}>reads 10</Mark></>}</FigurePlot>;
}

const jitter = normalNoise(120, 8);
function DarkAndLight() {
  const trace = (y, level, size, color) => <path d={'M' + jitter.map((n, k) => `${(20 + 230 * k / 119).toFixed(1)} ${(y - level - size * n).toFixed(1)}`).join('L')} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />;
  return <><Mark x={20} y={20} anchor="start">light blocked</Mark><Line d="M20 76H250" width={1.4} />{trace(76, 12, 5, tone.fault)}<Guide d="M20 64H270" color={tone.limit} /><Mark x={276} y={60} anchor="start" color={tone.limit}>average: dark</Mark><Mark x={276} y={77} anchor="start" color={tone.limit}>current</Mark><Mark x={20} y={106} anchor="start">light on</Mark><Line d="M20 196H250" width={1.4} />{trace(196, 62, 7, tone.reading)}<Guide d="M20 134H270" color={tone.limit} /><Span x1={260} x2={260} y1={134} y2={184} color={tone.reading} /><Guide d="M20 184H270" color={c.muted} /><Mark x={276} y={154} anchor="start" color={tone.reading}>signal</Mark><Mark x={276} y={194} anchor="start">dark level</Mark><Note x={20} y={218} anchor="start">subtracting the average leaves the jitter</Note></>;
}

function NoiseTriangle() {
  const [x, y, s] = [150, 172, 11];
  const [a, b] = [11.3 * s, 5 * s];
  return <><path d={`M${x} ${y}h${a}v${-b}Z`} fill={tone.total} fillOpacity=".16" stroke={tone.frame} strokeWidth="1.4" /><Line d={`M${x} ${y}h${a}`} color={tone.light} width={4} /><Line d={`M${x + a} ${y}v${-b}`} color={tone.fault} width={4} /><Line d={`M${x} ${y}l${a} ${-b}`} color={tone.total} width={4} /><path d={`M${x + a - 10} ${y}v-10h10`} fill="none" stroke={c.axis} strokeWidth="1.6" /><Mark x={x + a / 2} y={y + 24} color={tone.light}>shot noise 11.3 pA</Mark><Mark x={x + a + 10} y={y - b / 2 + 4} anchor="start" color={tone.fault}>electronics 5</Mark><Mark x={x + a / 2 - 12} y={y - b / 2 - 16} anchor="end" color={tone.total}>together 12.4 pA</Mark><Mark x={200} y={26}>square, add, then take the root</Mark><Label x={200} y={52} size={13} mono>11.3² + 5² = 12.4²</Label></>;
}

function CountingSpread() {
  const counts = Array.from({ length: 31 }, (_, k) => k + 10);
  return <FigurePlot x={24} y={34} w={352} h={130} xDomain={[9.500, 40.500]} yDomain={[0, 0.1]} xTicks={[10, 15, 20, 25, 30, 35, 40]} yTicks={[]} xLabel="Photons counted in one frame">{(px, py) => <><rect x={px(20)} y={py(0.1)} width={px(30) - px(20)} height={py(0) - py(0.1)} fill={tone.limit} fillOpacity=".14" />{counts.map(n => <rect key={n} x={px(n) - 4} y={py(poisson(n, 25))} width="8" height={py(0) - py(poisson(n, 25))} fill={tone.reading} fillOpacity=".6" stroke={tone.reading} />)}<Span x1={px(20)} x2={px(30)} y1={py(0.091)} y2={py(0.091)} color={tone.limit} /><Mark x={px(25)} y={22} color={tone.limit}>25 ± 5</Mark><Mark x={px(31)} y={py(0.07)} anchor="start">about 2 frames</Mark><Mark x={px(31)} y={py(0.056)} anchor="start">in 3 fall here</Mark></>}</FigurePlot>;
}

function Spectrometer() {
  return <><Unit x={36} y={76} w={56}>lamp</Unit><Ray points={[[66, 76], [120, 76]]} width={4} /><rect x="122" y="46" width="34" height="60" rx="3" fill={tone.glass} fillOpacity=".3" stroke={tone.glass} strokeWidth="2" /><Mark x={139} y={126}>sample</Mark><Ray points={[[158, 76], [222, 76]]} width={3} /><path d="M222 44L240 108" stroke={tone.frame} strokeWidth="6" /><path d={Array.from({ length: 7 }, (_, k) => `M${223.5 + 2.300 * k} ${50 + 8.200 * k}l-7 2`).join('')} stroke={tone.frame} strokeWidth="2" /><Mark x={236} y={128}>grating</Mark>
    {[[20, tone.second, '6 3', 0.9], [58, tone.light, undefined, 0.25], [96, tone.total, '2 3', 0.85]].map(([y, color, dash, h]) => <g key={y}><Line d={`M231 76L326 ${y + 14}`} color={color} width={2.6} dash={dash} /><rect x="328" y={y} width="12" height="28" rx="2" fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="1.8" /><rect x="346" y={y + 6} width={40 * h} height="16" fill={tone.reading} fillOpacity=".5" stroke={tone.reading} /></g>)}<Mark x={352} y={146}>one reading</Mark><Mark x={352} y={163}>for each colour</Mark><Note x={20} y={163} anchor="start">middle colour: strongly absorbed</Note></>;
}

function EqualSteps() {
  const row = (y, cells, out, absorbance) => { const w = 54; const end = 128 + cells * w; return <g><path d={`M14 ${y - 20}H128V${y + 20}H14Z`} fill={tone.light} fillOpacity=".4" />{Array.from({ length: cells }, (_, k) => <g key={k}><path d={'M' + samples(t => 40 * 0.25 ** (k + t), 0, 1, 12).map(([t, h]) => `${128 + (k + t) * w} ${y - h / 2}`).join('L') + 'L' + samples(t => 40 * 0.25 ** (k + 1 - t), 0, 1, 12).map(([t, h]) => `${128 + (k + 1 - t) * w} ${y + h / 2}`).join('L') + 'Z'} fill={tone.light} fillOpacity=".4" /><Glass x={128 + k * w} y={y - 26} w={w} h={52} /></g>)}<rect x={end} y={y - out / 2} width={266 - end + 14} height={out} fill={tone.light} fillOpacity=".5" /><Mark x={64} y={y + 5}>40 µW</Mark><Mark x={290} y={y - 3} anchor="start">{out + ' µW'}</Mark><Mark x={290} y={y + 16} anchor="start" color={tone.total}>{'A = ' + absorbance}</Mark></g>; };
  return <><Mark x={155} y={20}>one cell</Mark>{row(56, 1, 10, '0.602')}<Mark x={182} y={112}>the same sample, twice as long</Mark>{row(148, 2, 2.5, '1.204')}<Note x={200} y={198}>each cell passes one quarter of what enters it</Note></>;
}

function StrayFloor() {
  return <><FigurePlot x={40} y={56} w={340} h={124} xDomain={[0, 4]} yDomain={[0, 4]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 1, 2, 3, 4]} xLabel="True absorbance">{(px, py) => <><Curve points={[[0, 0], [4, 4]]} px={px} py={py} tone={tone.light} dash="6 4" /><Curve points={samples(a => absorbanceReading(a, 0.01).shownAbsorbance, 0, 4)} px={px} py={py} tone={tone.reading} width={3} /><Mark x={px(3.95)} y={py(1.35)} anchor="end" color={tone.reading}>flattens near 2</Mark></>}</FigurePlot><Mark x={16} y={20} anchor="start">no stray light: dashed</Mark><Mark x={16} y={39} anchor="start" color={tone.reading}>1% of the light goes round the sample: solid</Mark></>;
}

export default {
  'detection-overview': [196, TwoInstruments],
  'useful-range': [218, UsefulRange],
  'photodiode-response': [226, PhotonsToPairs],
  'receiver-smoothing': [206, Smoothing],
  'readout-ceiling': [216, ReadoutCeiling],
  'detector-noise': [228, DarkAndLight],
  'noise-triangle': [208, NoiseTriangle],
  'counting-spread': [210, CountingSpread],
  'optical-spectroscopy': [174, Spectrometer],
  'equal-steps': [208, EqualSteps],
  'stray-floor': [226, StrayFloor],
};
