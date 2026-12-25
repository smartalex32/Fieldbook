import React from 'react';
import { calibratedArray, circularPupilMtf } from '../labs/models.js';
import { Arrow, c, CellMark, Cross, Curve, Dot, Dots, FigurePlot, greyOf, Guide, Label, Line, Mark, Note, Picture, samples, show, Span, Strip, stripe, Tick, tone, Trace } from './parts.jsx';

function ContrastAndBlur() {
  const row = (y, modulation, name, contrast) => <g><Mark x={14} y={y} anchor="start">{name}</Mark><Strip x={14} y={y + 10} w={230} h={34} value={t => stripe(5 * t, modulation)} cells={115} /><Trace value={t => 2 * stripe(5 * t, modulation) - 1} x1={14} x2={244} y={y + 78} a={24} color={tone.light} /><Span x1={264} x2={264} y1={y + 78 - 24 * modulation} y2={y + 78 + 24 * modulation} color={tone.total} /><Mark x={276} y={y + 74} anchor="start" color={tone.total}>difference</Mark><Mark x={276} y={y + 91} anchor="start" color={tone.total}>{contrast}</Mark></g>;
  return <>{row(22, 0.9, 'sharp: high contrast', 'is large')}{row(148, 0.3, 'blurred: light has spread', 'is small')}</>;
}

function GridSamples() {
  const [cycles, count, w] = [14, 16, 368];
  const at = k => stripe(cycles * (k + 0.5) / count - 0.5 * cycles / count);
  return <><Mark x={16} y={20} anchor="start">14 stripes on the sensor</Mark><Strip x={16} y={30} w={w} h={36} value={t => stripe(cycles * t - 0.5 * cycles / count)} cells={184} /><Mark x={16} y={92} anchor="start" color={tone.reading}>16 elements each take one sample, at the dots</Mark><Dots points={Array.from({ length: count }, (_, k) => [16 + (k + 0.5) * w / count, 106])} color={tone.reading} r={4} />{Array.from({ length: count }, (_, k) => <g key={k}><rect x={16 + k * w / count} y={120} width={w / count + 0.3} height={36} fill={greyOf(255 * at(k))} /></g>)}<rect x={16} y={120} width={w} height={36} fill="none" stroke={c.axis} strokeWidth="1.4" /><Mark x={16} y={180} anchor="start">the recorded picture shows only 2 broad stripes</Mark></>;
}

function CountsTwoWays() {
  const values = [30, 60, 90, 120, 90, 60];
  const patch = (y, fill, name) => <g>{values.map((v, k) => <rect key={k} x={262 + 20 * k} y={y} width={20.3} height={26} fill={greyOf(fill(v))} />)}<rect x={262} y={y} width={120} height={26} fill="none" stroke={c.axis} strokeWidth="1.4" /><Mark x={322} y={y + 44}>{name}</Mark></g>;
  return <><Mark x={200} y={20}>recorded counts</Mark>{values.map((v, k) => <g key={k}><rect x={110 + 30 * k} y={30} width={30} height={26} fill={c.plot} stroke={tone.reading} strokeWidth="1.6" /><Label x={125 + 30 * k} y={48} size={13} mono>{String(v)}</Label></g>)}<Arrow x1={150} y1={62} x2={106} y2={88} color={tone.total} width={2.6} /><Arrow x1={252} y1={62} x2={296} y2={88} color={tone.second} width={2.6} /><Mark x={104} y={80} anchor="end" color={tone.total}>calibration</Mark><Mark x={300} y={80} anchor="start" color={tone.second}>display</Mark>
    <FigurePlot x={44} y={102} w={136} h={78} xDomain={[0, 130]} yDomain={[0, 13]} xTicks={[[60, '60'], [120, '120']]} yTicks={[]}>{(px, py) => <><Curve points={[[0, 0], [130, 13]]} px={px} py={py} tone={tone.total} /><Dots points={[30, 60, 90, 120].map(v => [px(v), py(v / 10)])} color={tone.reading} /></>}</FigurePlot><Mark x={50} y={116} anchor="start" color={tone.total}>light</Mark><Mark x={112} y={218}>counts give light</Mark>{patch(102, v => v * 255 / 255, 'dim display range')}{patch(162, v => (v - 30) * 255 / 90, 'stretched range')}<Mark x={322} y={230}>same counts</Mark></>;
}

const repeat = values => [...values, ...values, ...values];
function BlurThenSample() {
  const [sharp, blurred] = [repeat([8, 8, 2, 2]), repeat([6.5, 6.5, 3.5, 3.5])];
  const row = (y, values, name, color, keep) => <g><Mark x={14} y={y - 58} anchor="start">{name}</Mark><Line d={`M14 ${y}H386`} width={1.4} />{values.map((v, k) => { const on = !keep || k % 4 === 0; return <g key={k}><rect x={18 + 30.5 * k} y={y - 4.4 * v} width={26} height={4.4 * v} fill={color} fillOpacity={on ? 0.45 : 0.08} stroke={on ? color : c.grid} strokeWidth="1.6" />{on && <Label x={31 + 30.5 * k} y={y - 4.4 * v - 5} size={13} mono>{String(v)}</Label>}</g>; })}</g>;
  return <>{row(76, sharp, 'the stripes', tone.light)}{row(172, blurred, 'after the blur: still striped', tone.light)}{row(268, blurred, 'every fourth value: no stripes left', tone.reading, true)}</>;
}

const blurOf = (cyclesPerWidth, width) => Math.exp(-2 * (Math.PI * cyclesPerWidth * width) ** 2);
// One blur for the whole drawing: 0.036 of a strip 234 units wide, in picture cells of 3 units.
const blurShare = 0.036;
const spotCells = blurShare * 234 / 3;
function PointToContrast() {
  const row = (y, cycles, name) => { const kept = blurOf(cycles, blurShare); return <g><Mark x={150} y={y - 8} anchor="start">{name}</Mark><Strip x={150} y={y} w={234} h={24} value={t => stripe(cycles * t)} cells={117} /><Strip x={150} y={y + 30} w={234} h={24} value={t => stripe(cycles * t, kept)} cells={117} /><Mark x={384} y={y + 72} anchor="end" color={tone.total}>{`contrast kept: ${show(100 * kept, 0, '%')}`}</Mark></g>; };
  const dot = Array.from({ length: 27 }, (_, r) => Array.from({ length: 27 }, (_, k) => Math.exp(-((r - 13) ** 2 + (k - 13) ** 2) / (2 * spotCells ** 2))));
  return <><Mark x={58} y={22}>one point</Mark><Picture x={17} y={32} cell={3} rows={Array.from({ length: 27 }, (_, r) => Array.from({ length: 27 }, (_, k) => Math.hypot(r - 13, k - 13) < 1.5 ? 1 : 0))} max={1} /><Arrow x1={58} y1={118} x2={58} y2={134} color={c.axis} width={2.4} /><Picture x={17} y={140} cell={3} rows={dot} max={1} /><Mark x={58} y={240}>its blurred spot</Mark>{row(32, 3, 'wide stripes, before and after')}{row(156, 9, 'fine stripes, before and after')}</>;
}

const pixel = (perMm, pitchMm) => { const x = Math.PI * perMm * pitchMm; return x === 0 ? 1 : Math.abs(Math.sin(x) / x); };
function TransferCurves() {
  return <FigurePlot x={42} y={36} w={342} h={150} xDomain={[0, 500]} yDomain={[0, 1]} xTicks={[[50, '50'], 200, 300, 455]} yTicks={[0, 0.5, 1]} xLabel="Stripes for each millimetre (cycles/mm)" yLabel="Share of contrast kept">{(px, py) => <><Curve points={samples(v => circularPupilMtf(v, 1 / (0.00055 * 4)), 0, 500, 100)} px={px} py={py} tone={tone.light} /><Curve points={samples(v => pixel(v, 0.01), 0, 500, 160)} px={px} py={py} tone={tone.reading} dash="8 4" /><Curve points={samples(v => pixel(v, 0.01) * circularPupilMtf(v, 1 / (0.00055 * 4)), 0, 500, 160)} px={px} py={py} tone={tone.total} width={3} dash="2 4" /><Guide d={`M${px(50)} ${py(0)}V${py(1)}`} color={tone.limit} width={2} /><Mark x={px(60)} y={py(0.94)} anchor="start" color={tone.limit}>grid limit</Mark><Mark x={px(170)} y={py(0.72)} anchor="start" color={tone.light}>lens, solid</Mark><Mark x={px(170)} y={py(0.86)} anchor="start" color={tone.reading}>pixel, dashed</Mark><Mark x={px(250)} y={py(0.58)} anchor="start" color={tone.total}>both, dotted</Mark></>}</FigurePlot>;
}

function FalseStripes() {
  const wave = perMm => at => Math.cos(2 * Math.PI * perMm * at);
  return <><Mark x={14} y={20} anchor="start" color={tone.light}>real pattern, solid: 70 cycles/mm</Mark><Mark x={14} y={39} anchor="start" color={tone.total}>pattern seen, dashed: 30 cycles/mm</Mark><FigurePlot x={24} y={54} w={352} h={104} xDomain={[0, 0.1]} yDomain={[-1.1, 1.1]} xTicks={[0, 0.02, 0.04, 0.06, 0.08, 0.1]} xLabel="Position on the sensor (mm)">{(px, py) => <><Curve points={samples(wave(70), 0, 0.1, 320)} px={px} py={py} tone={tone.light} width={1.8} /><Curve points={samples(wave(30), 0, 0.1, 160)} px={px} py={py} tone={tone.total} dash="7 4" width={2.8} /><Dots points={Array.from({ length: 11 }, (_, k) => [px(k / 100), py(wave(70)(k / 100))])} color={tone.reading} r={5} /></>}</FigurePlot><Mark x={200} y={222} color={tone.reading}>dots: one sample every 0.01 mm fits both</Mark></>;
}

function TwoReferences() {
  return <FigurePlot x={50} y={36} w={334} h={160} xDomain={[0, 60]} yDomain={[0, 700]} xTicks={[0, 30, 41, 50]} yTicks={[0, 120, 420, 530, 620]} xLabel="Band radiance, W/(m²·sr)" yLabel="Reading (DN)">{(px, py) => <><Curve points={[[0, 120], [58, 700]]} px={px} py={py} tone={tone.total} /><path d={`M${px(0)} ${py(530)}H${px(41)}V${py(0)}`} fill="none" stroke={tone.reading} strokeWidth="2.2" strokeDasharray="7 4" />{[[30, 420], [50, 620]].map(p => <Dot key={p[0]} x={px(p[0])} y={py(p[1])} color={tone.limit} r={5.5} />)}<Dot x={px(41)} y={py(530)} color={tone.reading} /><Mark x={px(31)} y={py(355)} anchor="start" color={tone.limit}>low reference</Mark><Mark x={px(50) + 8} y={py(560)} anchor="start" color={tone.limit}>high</Mark><Mark x={px(1.5)} y={py(40)} anchor="start" color={tone.total}>offset 120</Mark><Mark x={px(42.5)} y={py(60)} anchor="start" color={tone.reading}>530 means 41</Mark></>}</FigurePlot>;
}

const array = calibratedArray();
const values = key => array.pixels.map(row => row.map(pixel => pixel[key]));
const stretched = (key, low, high) => values(key).map(row => row.map(v => (v - low) / (high - low)));
function RemoveTheStripes() {
  const view = (x, key, low, high, name, unit) => <g><Mark x={x + 81} y={20}>{name}</Mark><Picture x={x} y={30} cell={9} rows={stretched(key, low, high)} max={1} /><CellMark x={x} y={30} cell={9} row={5} col={0} cols={18} tone={tone.limit} width={2} /><FigurePlot x={x} y={158} w={162} h={58} xDomain={[-0.5, 17.5]} yDomain={[low, high]}>{(px, py) => <Curve points={values(key)[5].map((v, k) => [k, v])} px={px} py={py} tone={tone.reading} />}</FigurePlot><Mark x={x + 81} y={236}>{unit}</Mark></g>;
  return <>{view(16, 'raw', 430, 640, 'raw readings', 'outlined row: uneven')}{view(222, 'corrected', 34, 48, 'corrected', 'outlined row: even')}</>;
}

function ImageAtEachStep() {
  const cell = 5;
  const w = 18 * cell;
  const bad = [3, 4];
  const step = (k, rows, name, line, mark) => { const x = 6 + k * 99; return <g key={name}><Mark x={x + w / 2} y={20}>{name}</Mark><Picture x={x} y={32} cell={cell} rows={rows} max={1} />{mark && <CellMark x={x} y={32} cell={cell} row={bad[0]} col={bad[1]} tone={tone.fault} width={2.4} />}<Mark x={x + w / 2} y={112}>{line[0]}</Mark><Mark x={x + w / 2} y={129}>{line[1]}</Mark>{k < 3 && <Arrow x1={x + w + 1} y1={62} x2={x + w + 8} y2={62} color={tone.reading} width={2} head={6} />}</g>; };
  const spoil = rows => rows.map((row, r) => row.map((v, k) => r === bad[0] && k === bad[1] ? 1 : v));
  return <>{step(0, spoil(stretched('raw', 430, 640)), 'raw', ['counts and', 'settings'], true)}{step(1, spoil(stretched('corrected', 0, 60)), 'corrected', ['radiance', 'with units'], true)}{step(2, array.pixels.map((row, r) => row.map((_, k) => r === bad[0] && k === bad[1] ? 0 : 1)), 'mask', ['black: do', 'not use'], true)}{step(3, stretched('corrected', 38, 45), 'display', ['stretched to', 'show the patch'])}<Note x={200} y={156}>red outline: a pixel that is always full</Note></>;
}

function ClearButWrong() {
  const rows = Array.from({ length: 24 }, (_, r) => Array.from({ length: 30 }, (_, k) => Math.hypot((k - 14.5) / 9, (r - 11.5) / 7) < 1 ? 205 : 55));
  return <><Mark x={104} y={20}>a crisp picture</Mark><Picture x={14} y={32} cell={6} rows={rows} /><rect x={62} y={90} width={84} height={26} rx="4" fill={c.plot} stroke={tone.reading} strokeWidth="1.8" /><Label x={104} y={108} size={14} mono>303.4 K</Label><Mark x={308} y={20}>the plate itself</Mark><circle cx={308} cy={96} r={46} fill={tone.light} fillOpacity=".25" stroke={tone.light} strokeWidth="2.2" /><Line d="M308 96L350 48" color={tone.limit} width={3} /><circle cx={308} cy={96} r={5} fill={tone.limit} /><rect x={318} y={28} width={70} height={26} rx="4" fill={c.plot} stroke={tone.limit} strokeWidth="1.8" /><Label x={353} y={46} size={14} mono>303.0</Label><Mark x={308} y={164} color={tone.limit}>independent probe, K</Mark><Mark x={200} y={200} color={tone.fault}>the picture reads 0.4 K too high</Mark></>;
}

function TwoTargets() {
  return <><Mark x={100} y={20}>striped card</Mark><Strip x={20} y={32} w={160} h={36} value={t => stripe(6 * t)} cells={96} /><Arrow x1={100} y1={76} x2={100} y2={96} color={c.axis} width={2.4} /><Strip x={20} y={104} w={160} h={36} value={t => stripe(6 * t, 0.35)} cells={96} /><Mark x={100} y={162}>shows contrast</Mark><Mark x={100} y={179}>lost to blur</Mark><Line d="M200 12V184" color={c.grid} width={1.4} />
    <Mark x={302} y={20}>plate of known light</Mark><FigurePlot x={236} y={34} w={146} h={106} xDomain={[0, 10]} yDomain={[0, 10]}>{(px, py) => <><Curve points={[[0, 0], [10, 10]]} px={px} py={py} tone={tone.limit} dash="6 4" /><Dots points={[[2, 3], [5, 6], [8, 9]].map(([a, b]) => [px(a), py(b)])} color={tone.reading} r={5} /></>}</FigurePlot><Mark x={302} y={162}>shows readings</Mark><Mark x={302} y={179}>that sit too high</Mark></>;
}

function ThreeLimits() {
  const rows = [['width of view', 0.9, 0.45], ['fine detail', 0.35, 0.85], ['clean signal', 0.6, 0.7]];
  return <><Mark x={180} y={20} anchor="start" color={tone.light}>solid: instrument A</Mark><Mark x={180} y={38} anchor="start" color={tone.second}>dashed: instrument B</Mark>{rows.map(([name, a, b], k) => { const y = 62 + 50 * k; return <g key={name}><Mark x={132} y={y + 18} anchor="end">{name}</Mark><rect x={144} y={y} width={240 * a} height={13} fill={tone.light} fillOpacity=".45" stroke={tone.light} strokeWidth="1.6" /><rect x={144} y={y + 17} width={240 * b} height={13} fill={tone.second} fillOpacity=".3" stroke={tone.second} strokeWidth="1.6" strokeDasharray="5 3" /></g>; })}<Line d="M144 52V204" width={1.6} /><Note x={264} y={222}>longer is better</Note></>;
}

function ClaimRange() {
  const points = [[288, 2], [288, 6], [300, 4], [312, 2], [312, 6]];
  return <FigurePlot x={44} y={36} w={340} h={146} xDomain={[270, 330]} yDomain={[0, 10]} xTicks={[270, 285, 300, 315, 330]} yTicks={[0, 2, 4, 6, 8, 10]} xLabel="Surface temperature (K)" yLabel="Distance (m)">{(px, py) => <><rect x={px(285)} y={py(7)} width={px(315) - px(285)} height={py(1) - py(7)} fill={tone.reading} fillOpacity=".2" stroke={tone.reading} strokeWidth="2.2" /><Dots points={points.map(([a, b]) => [px(a), py(b)])} color={tone.reading} r={5} /><Dot x={px(324)} y={py(8.4)} color={tone.fault} open /><Mark x={px(300)} y={py(7.6)} color={tone.reading}>claim covers this range</Mark><Mark x={px(328)} y={py(8.4) + 22} anchor="end" color={tone.fault}>not tested</Mark><Mark x={px(300)} y={py(5)}>dots: checks</Mark></>}</FigurePlot>;
}

function EdgeToContrast() {
  const width = 0.8;
  const bell = v => Math.exp(-(v ** 2) / (2 * width ** 2));
  const step = v => 1 / (1 + Math.exp(-1.7 * v / width));
  const panel = (k, name, line, fn, color, domain) => { const x = 12 + 131 * k; return <g key={name}><Mark x={x + 57} y={20}>{name}</Mark><FigurePlot x={x} y={32} w={114} h={86} xDomain={domain} yDomain={[0, 1.05]}>{(px, py) => <><Curve points={samples(fn, ...domain, 80)} px={px} py={py} tone={color} /></>}</FigurePlot><Mark x={x + 57} y={138}>{line[0]}</Mark><Mark x={x + 57} y={155}>{line[1]}</Mark>{k < 2 && <Arrow x1={x + 116} y1={74} x2={x + 128} y2={74} color={c.axis} width={2.2} head={7} />}</g>; };
  return <>{panel(0, 'edge', ['light across', 'a sharp edge'], step, tone.light, [-4, 4])}{panel(1, 'its slope', ['how fast it', 'changes'], bell, tone.second, [-4, 4])}{panel(2, 'contrast', ['kept, coarse', 'to fine detail'], v => Math.exp(-((v * width) ** 2) / 2), tone.total, [0, 4])}</>;
}

function BiasAndSpread() {
  const x = v => 40 + (v - 302.8) * 400;
  return <><Line d="M20 92H380" />{[303, 303.2, 303.4, 303.6].map(v => <g key={v}><Line d={`M${x(v)} 88v8`} width={1.6} /><Label x={x(v)} y={114} size={13} mono weight={500} tone={c.muted}>{v.toFixed(1)}</Label></g>)}<Guide d={`M${x(303)} 34V88`} color={tone.limit} width={2.4} /><Mark x={x(303) - 4} y={26} color={tone.limit}>reference</Mark><Dots points={[303.5, 303.3, 303.4].map(v => [x(v), 92])} color={tone.reading} r={6.5} /><Span x1={x(303)} x2={x(303.4)} y1={62} y2={62} color={tone.fault} /><Mark x={x(303.2)} y={52} color={tone.fault}>bias +0.4 K</Mark><Mark x={x(303.5) + 4} y={72} color={tone.reading}>readings</Mark><Mark x={200} y={138}>temperature (K)</Mark>
    <g transform="translate(0 6)"><Line d="M120 220V188H184" color={tone.fault} width={0.01} /><Line d="M120 160V188" color={tone.reading} width={3.4} /><Line d="M120 188H176" color={tone.limit} width={3.4} /><Line d="M120 160L176 188" color={tone.total} width={3.4} /><Mark x={110} y={179} anchor="end" color={tone.reading}>0.10 repeat</Mark><Mark x={148} y={208} color={tone.limit}>0.20 reference</Mark><Mark x={166} y={168} anchor="start" color={tone.total}>together 0.22 K</Mark></g></>;
}

function FollowTheLight() {
  const steps = [['0.50', 'scene radiance, W/(m²·sr)', tone.light], ['0.0196', 'at the sensor, W/m²', tone.glass], ['2,720', 'photons in one pixel', tone.light], ['1,630', 'electrons', tone.reading], ['36.2', 'signal-to-noise ratio', tone.total]];
  return <>{steps.map(([value, name, color], k) => { const y = 10 + 44 * k; return <g key={name}><rect x={16} y={y} width={92} height={30} rx="5" fill={color} fillOpacity=".14" stroke={color} strokeWidth="1.8" /><Label x={62} y={y + 20} size={14} mono>{value}</Label><Mark x={120} y={y + 20} anchor="start">{name}</Mark>{k < 4 && <Arrow x1={62} y1={y + 31} x2={62} y2={y + 42} color={c.axis} head={7} />}</g>; })}<Mark x={300} y={52} anchor="start" color={c.muted}>f/4 lens</Mark><Mark x={300} y={96} anchor="start" color={c.muted}>5 µm, 2 ms</Mark><Mark x={300} y={140} anchor="start" color={c.muted}>60% counted</Mark><Mark x={300} y={184} anchor="start" color={c.muted}>noise added</Mark></>;
}

function TwoOpenings() {
  const kept = cutoff => v => circularPupilMtf(v, cutoff) * pixel(v, 0.012);
  return <FigurePlot x={42} y={36} w={342} h={150} xDomain={[0, 100]} yDomain={[0, 1]} xTicks={[0, 20, [41.7, '41.7'], 60, 80, 100]} yTicks={[0, 0.5, 1]} xLabel="Stripes for each millimetre (cycles/mm)" yLabel="Share of contrast kept">{(px, py) => <><rect x={px(41.7)} y={py(1)} width={px(100) - px(41.7)} height={py(0) - py(1)} fill={tone.fault} fillOpacity=".12" /><Curve points={samples(kept(100), 0, 100, 100)} px={px} py={py} tone={tone.light} /><Curve points={samples(kept(50), 0, 100, 100)} px={px} py={py} tone={tone.second} dash="8 4" /><Dot x={px(20)} y={py(kept(100)(20))} color={tone.light} /><Dot x={px(20)} y={py(kept(50)(20))} color={tone.second} /><Mark x={px(23)} y={py(0.72)} anchor="start" color={tone.light}>24 mm opening: 0.68</Mark><Mark x={px(2)} y={py(0.2)} anchor="start" color={tone.second}>12 mm: 0.46</Mark><Mark x={px(99)} y={py(0.9)} anchor="end" color={tone.fault}>shaded: false stripes</Mark></>}</FigurePlot>;
}

function SeparateTests() {
  const row = (y, name, size, pass, color) => <g><Mark x={16} y={y + 14} anchor="start">{name}</Mark><rect x={132} y={y} width={size} height={18} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" />{pass ? <Tick x={372} y={y + 9} /> : <Cross x={372} y={y + 9} />}</g>;
  const at = 132 + 0.6 * 220;
  return <><Mark x={16} y={20} anchor="start">contrast test: reach at least 0.60</Mark>{row(34, '12 mm opening', 0.46 * 220, false, tone.second)}{row(62, '24 mm opening', 0.68 * 220, true, tone.light)}<Line d={`M${at} 28V86`} color={tone.limit} width={2.4} dash="5 3" /><Line d="M12 104H388" color={c.grid} width={1.4} /><Mark x={16} y={128} anchor="start">temperature test: error below the limit</Mark>{row(142, 'painted wall', 44, true, tone.reading)}{row(170, 'bare frame', 190, false, tone.fault)}<Line d="M232 136V194" color={tone.limit} width={2.4} dash="5 3" /><Note x={200} y={216}>a wider opening does not mend the second failure</Note></>;
}

export default {
  'detail-readings-and-calibration': [256, ContrastAndBlur],
  'grid-samples': [192, GridSamples],
  'counts-two-ways': [240, CountsTwoWays],
  'blur-then-sample': [278, BlurThenSample],
  'point-to-contrast': [250, PointToContrast],
  'transfer-curves': [236, TransferCurves],
  'contrast-and-sampling': [232, FalseStripes],
  'two-references': [246, TwoReferences],
  'remove-the-stripes': [246, RemoveTheStripes],
  'calibrated-imagery': [166, ImageAtEachStep],
  'how-we-know-an-image-measures': [212, ClearButWrong],
  'two-targets': [190, TwoTargets],
  'three-limits': [232, ThreeLimits],
  'claim-range': [230, ClaimRange],
  'edge-to-contrast': [164, EdgeToContrast],
  'validating-performance': [230, BiasAndSpread],
  'follow-the-light': [226, FollowTheLight],
  'design-tradeoffs': [236, TwoOpenings],
  'separate-tests': [226, SeparateTests],
};
