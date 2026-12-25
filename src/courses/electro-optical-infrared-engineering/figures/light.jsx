import React from 'react';
import { coneHalfAngle, peakWavelengthM, planckRadiance, surfaceLight } from '../labs/models.js';
import { AngleArc, Area, Arrow, Bar, c, Curve, Detector, Dot, Fan, FigurePlot, Glass, greyOf, Guide, Label, Leaf, Lens, Line, Mark, Note, Photon, Picture, Pipe, Ray, samples, Slab, Span, Sun, tone, Wave } from './parts.jsx';

const um = 1e-6;
const planck = (micrometres, kelvin) => planckRadiance(micrometres * um, kelvin) * um;

function ReflectAndEmit() {
  return <><Line d="M200 12V166" color={c.grid} width={1.4} /><Mark x={100} y={20}>daylight</Mark><Mark x={300} y={20}>dark room</Mark>
    <Sun x={34} y={50} /><Ray points={[[52, 60], [92, 92]]} color={tone.second} dash="6 4" /><Leaf x={98} y={140} /><Ray points={[[106, 98], [164, 70]]} color={tone.second} /><Mark x={12} y={104} anchor="start" color={tone.second}>sunlight</Mark><Mark x={196} y={58} anchor="end" color={tone.second}>reflected</Mark>
    <rect x={208} y={30} width={184} height={138} rx="4" fill={c.axis} fillOpacity=".16" /><Pipe x={238} y={128} w={122} /><Fan x={300} y={112} angles={[30, 60, 90, 120, 150]} from={8} to={42} /><Mark x={300} y={60} color={tone.light}>its own light</Mark>
    <Mark x={98} y={188}>leaf: sends light back</Mark><Mark x={300} y={188}>warm pipe: gives light out</Mark></>;
}

const smallLeaf = Array.from({ length: 12 }, (_, r) => Array.from({ length: 12 }, (_, k) => Math.hypot((k - 5.5) / 3, (r - 4.8) / 5) < 1 || (r > 8 && Math.abs(k - 5.5) < 1) ? 200 : 60));
function SceneToScreen() {
  const y = 92;
  return <><Leaf x={36} y={y + 30} /><Ray points={[[46, y - 30], [146, y - 24], [212, y + 26]]} /><Ray points={[[40, y + 28], [146, y + 20], [212, y - 24]]} dash="6 4" /><Glass x={98} y={y - 44} w={9} h={88} color={tone.second} /><Lens x={146} y={y} h={92} /><Detector x={212} y={y} h={76} />
    <Arrow x1={240} y1={y} x2={262} y2={y} color={tone.reading} width={2.2} /><g>{[60, 200, 200, 60].map((value, r) => <Label key={r} x={286} y={y - 22 + r * 18} size={13} mono>{String(value)}</Label>)}</g><Arrow x1={308} y1={y} x2={328} y2={y} color={tone.reading} width={2.2} /><Picture x={331} y={y - 30} cell={5} rows={smallLeaf} />
    <Mark x={36} y={164}>scene</Mark><Mark x={102} y={164} color={tone.second}>filter</Mark><Mark x={152} y={30}>lens</Mark><Mark x={218} y={164}>detector</Mark><Mark x={286} y={164}>numbers</Mark><Mark x={362} y={164}>display</Mark></>;
}

function SameBrightness() {
  const spot = x => <g><rect x={x - 32} y={24} width={64} height={64} fill={greyOf(40)} stroke={c.axis} strokeWidth="1.4" /><circle cx={x} cy={56} r={17} fill={greyOf(215)} /></g>;
  return <>{spot(110)}{spot(290)}<Mark x={200} y={52}>same</Mark><Mark x={200} y={70}>reading</Mark><Guide d="M110 94V112M290 94V112" /><Sun x={44} y={126} r={10} /><Ray points={[[60, 134], [104, 152]]} color={tone.second} dash="6 4" /><Leaf x={112} y={188} s={0.85} /><Ray points={[[124, 148], [168, 126]]} color={tone.second} /><Pipe x={240} y={172} w={100} /><Fan x={290} y={158} angles={[50, 90, 130]} from={6} to={34} /><Mark x={110} y={218}>sunlit leaf</Mark><Mark x={290} y={218}>warm pipe</Mark></>;
}

function WaveSpacing() {
  const row = (y, cycles, name, color, dash) => { const step = 340 / cycles; return <g><Mark x={24} y={y - 34} anchor="start" color={color}>{name}</Mark><Wave x1={24} x2={364} y={y} a={20} cycles={cycles} phase={Math.PI / 2} color={color} dash={dash} /><Span x1={24} x2={24 + step} y1={y + 32} y2={y + 32} color={tone.limit} /><Mark x={24 + step + 10} y={y + 37} anchor="start" color={tone.limit}>one wavelength</Mark></g>; };
  return <>{row(62, 2, 'longer waves: 2 pass', tone.light)}{row(172, 4, 'shorter waves: 4 pass', tone.second, '8 4')}<Note x={200} y={236}>both rows move at the same speed for the same time</Note></>;
}

function PowerOnArea() {
  const patch = (x, size, count, name) => { const top = 148; return <g><path d={`M${x} 34L${x - size / 2} ${top}H${x + size / 2}Z`} fill={tone.light} fillOpacity=".18" stroke={tone.light} strokeWidth="1.8" /><circle cx={x} cy={30} r={8} fill={tone.light} /><path d={`M${x - size / 2} ${top}H${x + size / 2}L${x + size / 2 + 18} ${top - 20}H${x - size / 2 + 18}Z`} fill={tone.reading} fillOpacity=".25" stroke={tone.reading} strokeWidth="2" />{Array.from({ length: count }, (_, k) => <circle key={k} cx={x - size / 2 + 9 + (size) * (k + 0.5) / count} cy={top - 10} r={3.4} fill={tone.light} />)}<Mark x={x} y={174}>{name}</Mark></g>; };
  return <>{patch(110, 144, 8, '8 dots on a large patch')}{patch(312, 48, 8, '8 dots, a third of the width')}<Mark x={200} y={34}>equal</Mark><Mark x={200} y={52}>power</Mark><Note x={200} y={200}>closer dots: more power on each square metre</Note></>;
}

function SolidAngle() {
  const cone = (x, sr, name) => { const half = coneHalfAngle(sr); const [r, y] = [76, 98]; const [dx, dy] = [r * Math.cos(half), r * Math.sin(half)]; return <g><circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.6" /><ellipse cx={x} cy={y} rx={r} ry={16} fill="none" stroke={c.grid} strokeWidth="1.4" /><path d={`M${x} ${y}L${x + dx} ${y - dy}A${r} ${r} 0 0 1 ${x + dx} ${y + dy}Z`} fill={tone.light} fillOpacity=".25" /><ellipse cx={x + dx} cy={y} rx={dy * 0.28} ry={dy} fill={tone.light} fillOpacity=".45" stroke={tone.light} strokeWidth="2" /><path d={`M${x + dx} ${y - dy}L${x} ${y}L${x + dx} ${y + dy}`} fill="none" stroke={tone.light} strokeWidth="2.2" /><Dot x={x} y={y} r={4} color={c.ink} /><Mark x={x} y={200}>{name}</Mark></g>; };
  return <>{cone(104, 0.2, 'narrow: 0.2 steradian')}{cone(296, 2, 'wide: 2 steradians')}<Note x={200} y={224}>the whole sphere is about 12.6 steradians</Note></>;
}

function WaveInGlass() {
  const y = 86;
  return <><Glass x={196} y={28} w={150} h={116} /><Wave x1={16} x2={196} y={y} a={26} cycles={2.5} color={tone.light} /><Wave x1={196} x2={346} y={y} a={26} cycles={3.125} phase={Math.PI} color={tone.light} /><Span x1={34} x2={106} y1={128} y2={128} color={tone.limit} /><Mark x={70} y={148} color={tone.limit}>600 nm</Mark><Span x1={220} x2={268} y1={128} y2={128} color={tone.limit} /><Mark x={244} y={164} color={tone.limit}>400 nm</Mark><Mark x={16} y={22} anchor="start">vacuum</Mark><Mark x={271} y={22}>glass, index 1.50</Mark><Note x={200} y={192}>the same number of waves passes every second on both sides</Note></>;
}

function PhotonPackets() {
  return <><Mark x={14} y={24} anchor="start" color={tone.second}>550 nm: one packet</Mark><Photon x={36} y={68} length={320} cycles={9} a={22} color={tone.second} /><Mark x={14} y={124} anchor="start" color={tone.light}>10 µm: 18 packets, same energy in all</Mark>{Array.from({ length: 18 }, (_, k) => <Photon key={k} x={20 + (k % 9) * 41} y={148 + 26 * Math.floor(k / 9)} length={34} cycles={1} a={4} />)}<Note x={200} y={208}>a longer wavelength brings less energy in each packet</Note></>;
}

function BandsAndSources() {
  const light = value => surfaceLight({ wavelengthM: value * um, temperatureK: 300, reflectance: 0.3, sunlit: true });
  const [from, to] = [Math.log10(0.4), Math.log10(14)];
  const floor = 0.01;
  const curve = (key, a, b) => samples(x => Math.log10(Math.max(floor, light(10 ** x)[key] * um)), a, b, 100).filter(([, v]) => v > Math.log10(floor) + 1e-6);
  return <><FigurePlot x={52} y={34} w={332} h={156} xDomain={[from, to]} yDomain={[-2, 3]} xTicks={[0.5, 1, 2, 5, 10].map(v => [Math.log10(v), String(v)])} yTicks={[[-2, '0.01'], [0, '1'], [2, '100']]} xLabel="Wavelength (µm, each step multiplies)" yLabel="Spectral radiance, W/(m²·sr·µm)">{(px, py) => <>
    {[[0.86, 'near'], [1.6, 'short'], [11, 'thermal']].map(([at]) => <rect key={at} x={px(Math.log10(at * 0.95))} y={py(3)} width={px(Math.log10(at * 1.05)) - px(Math.log10(at * 0.95))} height={py(-2) - py(3)} fill={tone.limit} fillOpacity=".35" />)}
    <Curve points={curve('reflected', from, to)} px={px} py={py} tone={tone.second} dash="7 4" /><Curve points={curve('emitted', from, to)} px={px} py={py} tone={tone.light} /><Mark x={px(Math.log10(0.45))} y={py(1.35)} anchor="start" color={tone.second}>reflected</Mark><Mark x={px(Math.log10(5.2))} y={py(1.45)} anchor="start" color={tone.light}>emitted</Mark></>}</FigurePlot><Mark x={52} y={254} anchor="start" color={tone.limit}>shaded: bands near 0.86, 1.6 and 11 µm</Mark></>;
}

function FourQuantities() {
  const cell = (x, y, name, unit, picture) => <g><Mark x={x + 92} y={y + 16}>{name}</Mark>{picture}<Mark x={x + 92} y={y + 116} color={tone.total}>{unit}</Mark></g>;
  return <>{cell(8, 4, 'flux: all the power', 'watts', <><circle cx={100} cy={62} r={7} fill={tone.light} />{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <Arrow key={a} x1={100 + 11 * Math.cos(a * Math.PI / 180)} y1={62 + 11 * Math.sin(a * Math.PI / 180)} x2={100 + 34 * Math.cos(a * Math.PI / 180)} y2={62 + 34 * Math.sin(a * Math.PI / 180)} color={tone.light} head={8} />)}</>)}
    {cell(208, 4, 'irradiance: arriving', 'per receiving m²', <>{[256, 278, 300, 322, 344].map(x => <Arrow key={x} x1={x} y1={32} x2={x} y2={80} color={tone.light} head={8} />)}<Line d="M240 86H360" color={tone.reading} width={5} /></>)}
    {cell(8, 134, 'exitance: leaving', 'per emitting m²', <><Line d="M40 218H160" color={tone.light} width={5} />{[62, 100, 138].map(x => <g key={x}>{[50, 90, 130].map(a => <Arrow key={a} x1={x} y1={214} x2={x + 38 * Math.cos(a * Math.PI / 180)} y2={214 - 38 * Math.sin(a * Math.PI / 180)} color={tone.light} head={8} />)}</g>)}</>)}
    {cell(208, 134, 'intensity: into a cone', 'per steradian', <><circle cx={244} cy={196} r={6} fill={tone.light} /><path d="M248 196L346 172V220Z" fill={tone.light} fillOpacity=".22" stroke={tone.light} strokeWidth="1.8" /><ellipse cx={346} cy={196} rx={7} ry={24} fill={tone.light} fillOpacity=".4" stroke={tone.light} strokeWidth="1.8" /></>)}<Line d="M200 8V256M12 130H388" color={c.grid} width={1.4} /></>;
}

function ReceivingCone() {
  const [x, y] = [262, 124];
  const tilt = 60 * Math.PI / 180;
  const [sx, sy] = [Math.sin(tilt), Math.cos(tilt)];
  const half = 62;
  const normal = [x - 118 * Math.cos(tilt), y - 118 * Math.sin(tilt)];
  return <><path d={`M40 82L${x} ${y}L40 166Z`} fill={tone.light} fillOpacity=".2" /><ellipse cx={40} cy={y} rx={10} ry={42} fill={tone.light} fillOpacity=".3" stroke={tone.light} strokeWidth="2" /><Line d={`M40 82L${x} ${y}L40 166`} color={tone.light} /><Ray points={[[50, y], [x, y]]} width={3} />
    <Line d={`M${x + half * sx} ${y - half * sy}L${x - half * sx} ${y + half * sy}`} color={tone.reading} width={6} /><Guide d={`M${x} ${y}L${normal[0]} ${normal[1]}`} /><AngleArc cx={x} cy={y} r={54} startDeg={180} endDeg={240} color={tone.limit} /><Label x={x - 62} y={y - 30} size={14} tone={tone.limit}>θ</Label><Mark x={normal[0] - 4} y={normal[1] + 2} anchor="end">normal</Mark><Mark x={16} y={60} anchor="start">cone, solid angle Ω</Mark><Mark x={70} y={y - 10} anchor="start">radiance L</Mark><Mark x={x + half * sx + 6} y={y - half * sy - 12}>receiver, area A</Mark>
    <Span x1={334} x2={334} y1={y - half * sy} y2={y + half * sy} color={tone.total} /><Guide d={`M${x + half * sx + 3} ${y - half * sy}H334M${x - half * sx + 4} ${y + half * sy}H334`} /><Mark x={342} y={y + 5} anchor="start" color={tone.total}>A cos θ</Mark><Note x={200} y={216}>at 60° the receiver catches half as much of the beam</Note></>;
}

function DistanceAndWall() {
  const view = (x, y, reach, half, wall, result) => <g>{wall ? <><Slab x={x} y={y} h={72} w={12} color={tone.light} /><path d={`M${x} ${y - half}L${x + reach} ${y}L${x} ${y + half}Z`} fill={tone.light} fillOpacity=".25" stroke={tone.light} strokeWidth="1.6" /></> : <><path d={`M${x} ${y}L${x + reach} ${y - half}V${y + half}Z`} fill={tone.light} fillOpacity=".25" stroke={tone.light} strokeWidth="1.6" /><circle cx={x} cy={y} r={6} fill={tone.light} /></>}<Line d={`M${x + reach + 3} ${y - 9}v18`} color={tone.reading} width={5} /><Mark x={x + reach / 2} y={y + 54}>{result}</Mark></g>;
  return <><Mark x={12} y={20} anchor="start">small source: a thinner cone reaches the receiver</Mark>{view(48, 66, 80, 9, false, 'near: 1')}{view(200, 66, 160, 9, false, 'twice as far: ¼')}<Line d="M10 138H390" color={c.grid} width={1.4} /><Mark x={12} y={160} anchor="start">large wall: it still fills the same view</Mark>{view(48, 210, 80, 15, true, 'near: 1')}{view(200, 210, 160, 30, true, 'twice as far: 1')}</>;
}

const eye = value => Math.exp(-285.4 * (value - 0.559) ** 2);
function EyeWeighting() {
  return <><FigurePlot x={48} y={36} w={336} h={132} xDomain={[0.4, 1]} yDomain={[0, 700]} xTicks={[0.4, 0.555, 0.7, 0.85, 1].map(v => [v, String(Math.round(v * 1000))])} yTicks={[0, 350, 683]} xLabel="Wavelength (nm)" yLabel="Lumens for each watt">{(px, py) => { const top = eye(0.559); const curve = samples(v => 683 * eye(v) / top, 0.4, 1, 120); return <><Area points={curve} px={px} py={py} tone={tone.total} /><Curve points={curve} px={px} py={py} tone={tone.total} /><Dot x={px(0.555)} y={py(683)} color={tone.limit} r={4} /><Mark x={px(0.64)} y={py(560)} anchor="start">0.002 W at 555 nm: 1.37 lm</Mark><Mark x={px(0.76)} y={py(70)} anchor="start">infrared: none</Mark></>; }}</FigurePlot></>;
}

function BandBins() {
  const bins = [[8, 9, 4], [9, 10, 8], [10, 12, 6]];
  return <FigurePlot x={46} y={36} w={336} h={150} xDomain={[7, 13]} yDomain={[0, 10]} xTicks={[7, 8, 9, 10, 11, 12, 13]} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="Wavelength (µm)" yLabel="Spectral radiance, W/(m²·sr·µm)">{(px, py) => <>{bins.map(([a, b, v], k) => <g key={a}><rect x={px(a)} y={py(v)} width={px(b) - px(a)} height={py(0) - py(v)} fill={tone.light} fillOpacity={0.3 + 0.12 * (k % 2)} stroke={tone.light} strokeWidth="2" /><Label x={(px(a) + px(b)) / 2} y={py(v / 2) + 5} size={14} mono>{String(v * (b - a))}</Label></g>)}<Mark x={px(12.9)} y={py(8.8)} anchor="end" color={tone.total}>areas: 4 + 8 + 12 = 24</Mark></>}</FigurePlot>;
}

function PlanckCurves() {
  const rows = [[300, undefined, tone.light], [360, '8 4', tone.second], [420, '2 4', tone.total]];
  return <FigurePlot x={42} y={36} w={342} h={166} xDomain={[2, 20]} yDomain={[0, 60]} xTicks={[2, 5, 10, 15, 20]} yTicks={[0, 20, 40, 60]} xLabel="Wavelength in vacuum (µm)" yLabel="Spectral radiance, W/(m²·sr·µm)">{(px, py) => <>{rows.map(([kelvin, dash, color]) => <g key={kelvin}><Curve points={samples(v => planck(v, kelvin), 2, 20, 120)} px={px} py={py} tone={color} dash={dash} /><Dot x={px(peakWavelengthM(kelvin) / um)} y={py(planck(peakWavelengthM(kelvin) / um, kelvin))} r={4} color={color} /></g>)}<Mark x={px(8.4)} y={py(52)} anchor="start" color={tone.total}>420 K, dotted</Mark><Mark x={px(10.4)} y={py(23.5)} anchor="start" color={tone.second}>360 K, dashed</Mark><Mark x={px(11.6)} y={py(1.8)} color={tone.light}>300 K</Mark></>}</FigurePlot>;
}

function PeakAndTotal() {
  const plate = (x, kelvin, peak, ratio) => <g><Mark x={x} y={168}>{kelvin + ' K'}</Mark><Bar x={x} base={150} w={62} h={110 * (kelvin / 360) ** 4} color={tone.total} text={ratio} /></g>;
  return <>{plate(66, 300, 9.66, '459 W/m²')}{plate(158, 360, 8.05, '952 W/m²')}<Line d="M20 150H204" /><Mark x={112} y={190} color={tone.total}>total light leaving</Mark><Mark x={112} y={208}>2.07 times as much</Mark>
    <FigurePlot x={234} y={56} w={150} h={66} xDomain={[7, 11]} yDomain={[0, 1]} xTicks={[[8.05, '8.05'], [9.66, '9.66']]}>{(px, py) => <><Arrow x1={px(9.66)} y1={py(0.5)} x2={px(8.05) + 7} y2={py(0.5)} color={tone.limit} width={2.4} /><Dot x={px(9.66)} y={py(0.5)} color={tone.light} /><Dot x={px(8.05)} y={py(0.5)} color={tone.second} /><Mark x={px(9.66)} y={py(0.8)}>300 K</Mark><Mark x={px(8.05)} y={py(0.8)}>360 K</Mark></>}</FigurePlot><Mark x={309} y={190} color={tone.limit}>peak wavelength (µm)</Mark><Mark x={309} y={208}>moves to shorter waves</Mark></>;
}

function EmissivityAndBand() {
  return <><FigurePlot x={42} y={36} w={342} h={158} xDomain={[2, 20]} yDomain={[0, 12]} xTicks={[2, 5, 8, 10, 14, 20]} yTicks={[0, 4, 8, 12]} xLabel="Wavelength in vacuum (µm)" yLabel="Spectral radiance, W/(m²·sr·µm)">{(px, py) => { const curve = share => samples(v => share * planck(v, 300), 2, 20, 120); return <><Area points={curve(0.95).filter(([v]) => v >= 8 && v <= 14)} px={px} py={py} tone={tone.reading} opacity={0.28} /><Curve points={curve(1)} px={px} py={py} tone={c.muted} dash="2 4" /><Curve points={curve(0.95)} px={px} py={py} tone={tone.light} /><Curve points={curve(0.55)} px={px} py={py} tone={tone.second} dash="8 4" /><Mark x={px(11)} y={py(1.2)} color={tone.reading}>band kept</Mark><Mark x={px(14.4)} y={py(8.6)} anchor="start" color={tone.light}>0.95, solid</Mark><Mark x={px(14.4)} y={py(10.2)} anchor="start" color={c.muted}>ideal, dotted</Mark><Mark x={px(2.4)} y={py(7)} anchor="start" color={tone.second}>0.55, dashed</Mark></>; }}</FigurePlot></>;
}

export default {
  'reflect-and-emit': [200, ReflectAndEmit],
  'seeing-and-measuring-light': [178, SceneToScreen],
  'same-brightness': [230, SameBrightness],
  'wavelength-power-and-direction': [246, WaveSpacing],
  'power-on-area': [212, PowerOnArea],
  'solid-angle': [236, SolidAngle],
  'wave-in-glass': [204, WaveInGlass],
  'photon-packets': [220, PhotonPackets],
  'light-and-bands': [266, BandsAndSources],
  'four-quantities': [262, FourQuantities],
  'radiometric-quantities': [228, ReceivingCone],
  'distance-and-wall': [272, DistanceAndWall],
  'eye-weighting': [216, EyeWeighting],
  'band-bins': [234, BandBins],
  'thermal-spectra': [250, PlanckCurves],
  'peak-and-total': [220, PeakAndTotal],
  'emissivity-and-band': [242, EmissivityAndBand],
};
