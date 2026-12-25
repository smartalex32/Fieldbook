import React from 'react';
import { exposureBudget } from '../labs/models.js';
import { Arrow, c, Curve, Dot, Dots, FigurePlot, Guide, Label, Line, Mark, Note, Photon, Picture, Pixels, samples, Span, spread, tone, Well } from './parts.jsx';

const inLeaf = (x, y) => Math.hypot(x / 0.5, (y + 0.08) / 0.78) < 1 || (Math.abs(x) < 0.06 && y > 0.6);
const leafImage = cells => Array.from({ length: cells }, (_, r) => Array.from({ length: cells }, (_, k) => { let sum = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) sum += inLeaf(((k + (a + 0.5) / 4) * 2) / cells - 1, ((r + (b + 0.5) / 4) * 2) / cells - 1) ? 210 : 50; return sum / 16; }));
function GridOfPixels() {
  const small = leafImage(6).map(row => row.map(v => Math.round(v / 10) * 10));
  return <><Mark x={76} y={20}>image on the sensor</Mark><Picture x={16} y={32} cell={3} rows={leafImage(40)} /><g stroke={tone.reading} strokeWidth="1.6">{Array.from({ length: 7 }, (_, k) => <path key={k} d={`M${16 + 20 * k} 32v120M16 ${32 + 20 * k}h120`} />)}</g><Arrow x1={146} y1={92} x2={176} y2={92} color={tone.reading} width={2.6} /><Mark x={286} y={20}>one number for each element</Mark><Pixels x={188} y={32} cell={32} rows={small} numbers size={13} /><Note x={12} y={176} anchor="start">green lines: the elements</Note></>;
}

function ReadingBuilds() {
  return <>{[0.2, 0.5, 0.8].map((level, k) => { const x = 58 + 104 * k; return <g key={level}>{Array.from({ length: 3 }, (_, i) => <Photon key={i} x={x - 16 + 16 * i} y={22 + 5 * (i % 2)} length={26} turn={90} cycles={2} a={3} />)}<Well x={x} y={62} h={76} parts={[[level, tone.reading]]} /><Mark x={x} y={164}>{['early', 'later', 'at the end'][k]}</Mark></g>; })}<Arrow x1={312} y1={102} x2={336} y2={102} color={tone.reading} width={2.6} /><rect x={340} y={84} width={50} height={36} rx="4" fill={c.plot} stroke={tone.reading} strokeWidth="2" /><Label x={365} y={107} size={14} mono>160</Label><Mark x={365} y={140}>number</Mark><Mark x={162} y={188}>one exposure: charge collects while light arrives</Mark></>;
}

const scatter = spread(24, 4).map((v, k) => 100 + 8 * (v + spread(24, 9)[k] - 1));
function RepeatedReadings() {
  const mean = scatter.reduce((a, b) => a + b, 0) / scatter.length;
  return <FigurePlot x={46} y={36} w={336} h={126} xDomain={[0, 25]} yDomain={[85, 115]} xTicks={[1, 5, 10, 15, 20, 24]} yTicks={[90, 100, 110]} xLabel="Reading, one after another" yLabel="Recorded value, steady light">{(px, py) => <><rect x={px(0)} y={py(104)} width={px(25) - px(0)} height={py(96) - py(104)} fill={tone.fault} fillOpacity=".12" /><Line d={`M${px(0)} ${py(mean)}H${px(25)}`} color={tone.total} dash="7 4" /><Dots points={scatter.map((v, k) => [px(k + 1), py(v)])} color={tone.reading} r={3.8} /><Mark x={px(24.6)} y={py(110.5)} anchor="end" color={tone.total}>dashed: the signal</Mark><Mark x={px(24.6)} y={py(88)} anchor="end" color={tone.fault}>shaded: spread from noise</Mark></>}</FigurePlot>;
}

function BandgapStep() {
  const panel = (x, tall, name, result) => <g><Mark x={x + 85} y={20}>{name}</Mark><rect x={x + 62} y={38} width={104} height={22} fill={tone.reading} fillOpacity=".18" stroke={tone.reading} strokeWidth="1.6" /><rect x={x + 62} y={120} width={104} height={22} fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.6" /><Dots points={[0, 1, 2, 3].map(k => [x + 78 + 24 * k, 131])} color={tone.frame} r={4.5} /><Photon x={x + 2} y={131} length={52} cycles={tall ? 5 : 2.5} a={tall ? 8 : 6} color={tall ? tone.light : tone.second} />{tall ? <><Arrow x1={x + 102} y1={124} x2={x + 102} y2={56} color={tone.light} width={2.8} /><Dot x={x + 102} y={49} r={4.5} color={tone.reading} /></> : <Arrow x1={x + 102} y1={124} x2={x + 102} y2={92} color={tone.second} width={2.8} dashed="4 3" />}<Mark x={x + 85} y={166}>{result}</Mark></g>;
  return <>{panel(12, true, 'shorter wave', 'an electron moves free')}{panel(212, false, 'longer wave', 'too little energy: no signal')}<Line d="M198 14V172" color={c.grid} width={1.4} /><Span x1={186} x2={186} y1={62} y2={118} color={tone.limit} /><Note x={200} y={194} color={tone.limit}>arrow at the side: the energy threshold, or bandgap</Note></>;
}

function Bolometer() {
  return <><Mark x={92} y={20}>one element, side view</Mark>{[52, 82, 112].map((x, k) => <Photon key={x} x={x} y={32 + 4 * (k % 2)} length={34} turn={90} cycles={3} a={3.5} />)}<rect x={34} y={78} width={104} height={13} fill={tone.light} fillOpacity=".4" stroke={tone.light} strokeWidth="2" /><Line d="M42 91V130M130 91V130" width={3} /><rect x={14} y={130} width={156} height={20} fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.6" /><Mark x={86} y={116}>thin legs</Mark><Mark x={92} y={172}>readout below</Mark>
    <FigurePlot x={222} y={44} w={160} h={106} xDomain={[0, 6]} yDomain={[0, 1.1]} xTicks={[]} yTicks={[]}>{(px, py) => <><rect x={px(1)} y={py(1.1)} width={px(6) - px(1)} height={py(0) - py(1.1)} fill={tone.light} fillOpacity=".1" /><Curve points={samples(t => t < 1 ? 0 : 1 - Math.exp(-(t - 1)), 0, 6, 80)} px={px} py={py} tone={tone.reading} /></>}</FigurePlot><Mark x={302} y={30} color={tone.reading}>temperature rise</Mark><Mark x={302} y={172}>time, light on when shaded</Mark></>;
}

function PixelToNumber() {
  return <><g>{[0, 1, 2].map(k => <g key={k}><rect x={14 + 44 * k} y={86} width={44} height={16} fill={c.plot} stroke={tone.frame} strokeWidth="1.6" /><rect x={18 + 44 * k} y={86} width={30} height={16} fill={tone.reading} fillOpacity=".4" stroke={tone.reading} strokeWidth="1.6" /></g>)}{[33, 77, 121].map(x => <Arrow key={x} x1={x} y1={52} x2={x} y2={80} color={tone.light} width={2.2} />)}</g><Span x1={33} x2={77} y1={118} y2={118} color={tone.limit} /><Mark x={55} y={138} color={tone.limit}>pitch</Mark><Mark x={80} y={40}>light</Mark><Mark x={80} y={166}>green: part that</Mark><Mark x={80} y={183}>senses light</Mark>
    <Arrow x1={152} y1={94} x2={172} y2={94} color={tone.reading} width={2.4} />{[['1,385', 'photons', tone.light], ['830', 'electrons', tone.reading], ['volts', 'readout', tone.reading], ['DN', 'number', tone.reading]].map(([value, name, color], k) => <g key={name}><rect x={178} y={14 + 46 * k} width={82} height={32} rx="5" fill={color} fillOpacity=".14" stroke={color} strokeWidth="1.8" /><Label x={219} y={35 + 46 * k} size={14} mono>{value}</Label><Mark x={270} y={35 + 46 * k} anchor="start">{name}</Mark>{k < 3 && <Arrow x1={219} y1={47 + 46 * k} x2={219} y2={59 + 46 * k} color={c.axis} head={7} />}</g>)}<Mark x={334} y={58}>60% counted</Mark></>;
}

function SpreadOfThree() {
  const x = v => 200 + (v - 100) * 62;
  return <><Line d="M46 96H354" />{[98, 99, 100, 101, 102].map(v => <g key={v}><Line d={`M${x(v)} 92v8`} width={1.6} /><Label x={x(v)} y={120} size={13} mono weight={500} tone={c.muted}>{String(v)}</Label></g>)}<Dots points={[98, 100, 102].map(v => [x(v), 96])} color={tone.reading} r={7} /><Span x1={x(98)} x2={x(100)} y1={66} y2={66} color={tone.fault} /><Span x1={x(100)} x2={x(102)} y1={66} y2={66} color={tone.fault} /><Mark x={x(99)} y={54} color={tone.fault}>−2</Mark><Mark x={x(101)} y={54} color={tone.fault}>+2</Mark><Guide d={`M${x(100)} 24V88`} color={tone.total} /><Mark x={x(100)} y={18} color={tone.total}>mean 100</Mark><Mark x={200} y={146}>charge reading (electrons)</Mark><rect x={x(100 - 1.63)} y={160} width={x(101.63) - x(98.37)} height={12} fill={tone.fault} fillOpacity=".35" stroke={tone.fault} strokeWidth="1.6" /><Mark x={200} y={192} color={tone.fault}>standard deviation 1.63 each way</Mark></>;
}

function VariancesAdd() {
  const parts = [[400, 'signal 400', tone.light], [100, 'background 100', tone.second], [9, 'dark 9', tone.frame], [25, 'read 5² = 25', tone.fault]];
  let x = 16;
  return <><Mark x={16} y={22} anchor="start">squared noise from each source adds</Mark>{parts.map(([size, name, color], k) => { const w = size * 368 / 534; const from = x; x += w; const tx = [16 + 138, 292 + 34, 330, 384][k]; return <g key={name}><rect x={from} y={36} width={w} height={34} fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.6" />{k === 0 ? <Mark x={tx} y={58}>{name}</Mark> : null}</g>; })}<Mark x={326} y={90} color={tone.second}>background 100</Mark><Mark x={240} y={90} anchor="end" color={tone.frame}>then dark 9 and read 25</Mark><Mark x={16} y={118} anchor="start" color={tone.total}>total 534, and its square root is 23.1</Mark>
    <Mark x={16} y={154} anchor="start">signal 400 electrons</Mark><rect x={16} y={162} width={368} height={20} fill={tone.light} fillOpacity=".45" stroke={tone.light} strokeWidth="1.6" /><Mark x={16} y={206} anchor="start" color={tone.fault}>noise 23.1 electrons, on the same scale</Mark><rect x={16} y={214} width={368 * 23.1 / 400} height={20} fill={tone.fault} fillOpacity=".45" stroke={tone.fault} strokeWidth="1.6" /><Mark x={384} y={230} anchor="end" color={tone.total}>400 ÷ 23.1 = 17.3</Mark></>;
}

const ratio = ms => exposureBudget({ exposureS: ms / 1000, signalRate: 80000, backgroundRate: 20000, darkRate: 1800, readNoise: 5, fullWell: 6000 });
function ExposureGain() {
  const end = 6000 / 101.8;
  return <FigurePlot x={42} y={36} w={342} h={150} xDomain={[0, 70]} yDomain={[0, 80]} xTicks={[0, 5, 10, 20, 40, 60]} yTicks={[0, 20, 40, 60, 80]} xLabel="Exposure (ms)" yLabel="Signal-to-noise ratio">{(px, py) => <><rect x={px(end)} y={py(80)} width={px(70) - px(end)} height={py(0) - py(80)} fill={tone.fault} fillOpacity=".2" /><Curve points={samples(t => ratio(t).snr ?? 0, 0, end - 0.01, 120)} px={px} py={py} tone={tone.reading} /><Dot x={px(5)} y={py(17.3)} color={tone.total} r={4.5} /><Dot x={px(10)} y={py(24.8)} color={tone.total} r={4.5} /><Mark x={px(7)} y={py(12)} anchor="start" color={tone.total}>5 ms: 17.3</Mark><Mark x={px(12.5)} y={py(21.5)} anchor="start" color={tone.total}>10 ms: 24.8</Mark><Mark x={px(56)} y={py(6)} anchor="end" color={tone.fault}>shaded: the pixel is full</Mark></>}</FigurePlot>;
}

function TemperatureNoise() {
  return <FigurePlot x={52} y={36} w={316} h={148} xDomain={[299.5, 300.5]} yDomain={[985, 1015]} xTicks={[299.5, 300, 300.5]} yTicks={[990, 1000, 1010]} xLabel="Temperature of the reference (K)" yLabel="Output (DN)">{(px, py) => <><Curve points={[[299.5, 987.5], [300.5, 1012.5]]} px={px} py={py} tone={tone.reading} /><path d={`M${px(299.5)} ${py(1001.5)}H${px(300.06)}V${py(985)}H${px(299.94)}V${py(998.5)}H${px(299.5)}Z`} fill={tone.fault} fillOpacity=".22" /><Mark x={px(299.52)} y={py(1003.4)} anchor="start" color={tone.fault}>noise: 3 DN tall</Mark><Mark x={px(300.08)} y={py(987.5)} anchor="start" color={tone.fault}>0.12 K wide</Mark><Mark x={px(300.2)} y={py(1001.5)} anchor="start" color={tone.reading}>slope: 25 DN</Mark><Mark x={px(300.2)} y={py(998.1)} anchor="start" color={tone.reading}>for each kelvin</Mark></>}</FigurePlot>;
}

export default {
  'grid-of-pixels': [236, GridOfPixels],
  'from-light-to-pixel-readings': [198, ReadingBuilds],
  'repeated-readings': [210, RepeatedReadings],
  'bandgap-step': [206, BandgapStep],
  'bolometer': [184, Bolometer],
  'focal-plane-arrays': [204, PixelToNumber],
  'spread-of-three': [204, SpreadOfThree],
  'signal-and-noise': [246, VariancesAdd],
  'exposure-gain': [234, ExposureGain],
  'temperature-noise': [232, TemperatureNoise],
};
