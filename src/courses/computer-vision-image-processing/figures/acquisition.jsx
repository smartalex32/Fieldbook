import React from 'react';
import { capture, codeBlock, codeImage, decodeSrgb, encodeSrgb, foldedFrequency, gaussianNoise, mapImage, toCodes } from '../labs/scene-models.js';
import { corruptedPatch, displayStretch, histogram } from '../labs/image-models.js';
import { Arrow, basin, c, Camera, CellMark, Curve, Dimension, FigurePlot, GridLines, Label, Mark, Note, num, Picture, Pixels, samples, tone } from './parts.jsx';

const patch = basin.slice(5, 9).map(row => row.slice(1, 6));

function SunToNumbers() {
  return <><circle cx="36" cy="34" r="13" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="2" />
    <Arrow x1={52} y1={46} x2={112} y2={140} color={tone.limit} width={2.2} /><Arrow x1={122} y1={140} x2={176} y2={66} color={tone.limit} width={2.2} />
    <path d="M12 146H28Q34 160 52 160H190Q206 160 212 146H226" fill="none" stroke={tone.world} strokeWidth="2.4" /><path d="M34 150H206" stroke={tone.signal} strokeWidth="2" /><ellipse cx="117" cy="149" rx="28" ry="6" fill={tone.reference} fillOpacity=".5" stroke={tone.reference} />
    <Camera x={182} y={58} turn={125} /><Mark x={117} y={180}>floating plants</Mark><Mark x={196} y={18}>camera</Mark><Mark x={62} y={24} anchor="start">sun</Mark>
    <Arrow x1={222} y1={60} x2={250} y2={76} color={tone.signal} width={2.4} /><Pixels x={256} y={42} cell={27} rows={patch} numbers size={13} /><Mark x={323} y={172} color={tone.signal}>stored numbers</Mark></>;
}

function GridAndLevels() {
  const coarse = toCodes(capture(9, 6));
  const banded = toCodes(mapImage(capture(36, 24), value => Math.round(value * 2) / 2));
  return <><Mark x={96} y={20}>few pixels, 256 levels</Mark><Picture x={12} y={32} cell={168 / 9} rows={coarse} /><Mark x={304} y={20}>many pixels, 3 levels</Mark><Picture x={220} y={32} cell={168 / 36} rows={banded} />
    <Note x={96} y={164}>The place is vague.</Note><Note x={304} y={164}>The brightness is vague.</Note></>;
}

/** Two points of the scene spread by a lens over a row of photosites. */
function LensToCodes() {
  const share = k => 0.9 * Math.exp(-((k - 3) ** 2) / 1.1) + 0.35 * Math.exp(-((k - 7) ** 2) / 1.1);
  const site = k => 34 + k * 15.5;
  return <><circle cx="26" cy="146" r="5" fill={tone.signal} /><circle cx="26" cy="74" r="5" fill={tone.signal} fillOpacity=".45" stroke={tone.signal} />
    <path d="M26 146L112 72L236 87M26 146L112 148L236 87" fill="none" stroke={tone.signal} strokeWidth="1.8" /><path d="M26 74L112 72L236 149M26 74L112 148L236 149" fill="none" stroke={tone.signal} strokeWidth="1.4" strokeDasharray="4 4" />
    <ellipse cx="112" cy="110" rx="10" ry="46" fill={tone.weights} fillOpacity=".16" stroke={tone.weights} strokeWidth="2.2" />
    {Array.from({ length: 10 }, (_, k) => <g key={k}><rect x="236" y={site(k)} width="12" height="14" fill={c.plot} stroke={c.ink} strokeWidth="1.4" /><rect x="252" y={site(k) + 2} width={Math.max(1, 66 * share(k))} height="10" fill={tone.result} fillOpacity=".55" /><Label x={388} y={site(k) + 12} anchor="end" size={13} mono>{Math.round(200 * share(k))}</Label></g>)}
    <Mark x={26} y={208}>scene</Mark><Mark x={112} y={208}>lens</Mark><Mark x={238} y={208}>photosites</Mark><Mark x={284} y={24} color={tone.result}>light</Mark><Mark x={388} y={24} anchor="end">code</Mark></>;
}

function RowColumn() {
  const [x, y, cell] = [76, 52, 36];
  return <><GridLines x={x} y={y} cell={cell} cols={7} rows={4} color={c.axis} />{[0, 1, 2, 3, 4, 5, 6].map(k => <Label key={k} x={x + (k + 0.5) * cell} y={y - 10} size={13} mono tone={c.muted}>{k}</Label>)}{[0, 1, 2, 3].map(k => <Label key={k} x={x - 14} y={y + (k + 0.5) * cell + 5} size={13} mono tone={c.muted}>{k}</Label>)}
    <circle cx={x + cell / 2} cy={y + cell / 2} r="4.5" fill={c.ink} /><Mark x={x + cell * 1.05} y={y + cell / 2 + 5} anchor="start">(0, 0)</Mark>
    <rect x={x + 4 * cell} y={y + 2 * cell} width={cell} height={cell} fill={tone.result} fillOpacity=".4" stroke={tone.result} strokeWidth="2.6" /><circle cx={x + 4.5 * cell} cy={y + 2.5 * cell} r="4.5" fill={tone.result} />
    <path d={`M${x + 4.5 * cell} ${y + 2.5 * cell}V204M${x + 4.5 * cell} ${y + 2.5 * cell}`} stroke={tone.result} strokeWidth="1.6" /><Mark x={202} y={222} color={tone.result}>array [2, 4] is row 2, column 4: pixel (u, v) = (4, 2)</Mark>
    <Arrow x1={x} y1={22} x2={x + 90} y2={22} color={c.muted} /><Mark x={x + 98} y={27} anchor="start">u, across</Mark><Arrow x1={26} y1={y} x2={26} y2={y + 90} color={c.muted} /><Mark x={8} y={y + 110} anchor="start">v, down</Mark></>;
}

function ExposureCeiling() {
  const line = slope => samples(ms => Math.min(255, slope * ms), 0, 16, 160);
  return <FigurePlot x={44} y={36} w={336} h={140} xDomain={[0, 16]} yDomain={[0, 330]} xTicks={[0, 4, 8, 12, 16]} yTicks={[0, 80, 160, 255]} xLabel="Exposure time (ms)" yLabel="Stored code">{(px, py) => <>
    <path d={`M${px(0)} ${py(255)}H${px(16)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="7 4" /><Curve points={line(60)} px={px} py={py} tone={tone.unwanted} width={2.8} /><Curve points={line(20)} px={px} py={py} tone={tone.signal} width={2.8} />
    {[4, 8].map(ms => <circle key={ms} cx={px(ms)} cy={py(20 * ms)} r="5.5" fill={tone.signal} />)}{[8, 12].map(ms => <circle key={ms} cx={px(ms)} cy={py(255)} r="5.5" fill={tone.unwanted} />)}
    <Mark x={px(8.4)} y={py(128)} anchor="start" color={tone.signal}>grey patch doubles</Mark><Mark x={px(4.6)} y={py(276)} anchor="start" color={tone.unwanted}>bright patch is stuck at 255</Mark></>}</FigurePlot>;
}

function StripesFold() {
  const wave = f => samples(mm => 0.5 + 0.5 * Math.cos(2 * Math.PI * f * mm), 0, 0.05, 260);
  return <FigurePlot x={24} y={40} w={356} h={118} xDomain={[0, 0.05]} yDomain={[-0.1, 1.1]} xTicks={[[0, '0'], [0.01, '0.01'], [0.02, '0.02'], [0.03, '0.03'], [0.04, '0.04'], [0.05, '0.05']]} xLabel="Position on the sensor (mm)" yLabel={undefined}>{(px, py) => <>
    <Curve points={wave(130)} px={px} py={py} tone={tone.signal} width={1.8} /><Curve points={wave(foldedFrequency(130, 200))} px={px} py={py} tone={tone.unwanted} width={2.8} dash="7 4" />
    {Array.from({ length: 11 }, (_, n) => <circle key={n} cx={px(n * 0.005)} cy={py(0.5 + 0.5 * Math.cos(2 * Math.PI * 130 * n * 0.005))} r="5.4" fill={c.ink} />)}
    <Mark x={px(0)} y={24} anchor="start" color={tone.signal}>130 cycles/mm in the scene</Mark><Mark x={px(0.05)} y={24} anchor="end" color={tone.unwanted}>70 appears</Mark></>}</FigurePlot>;
}

function LevelsOnARamp() {
  const step = 1 / 7;
  const tall = (y, bits) => { const top = 2 ** bits - 1; return <g key={bits}>{Array.from({ length: 72 }, (_, k) => { const g = Math.round(255 * Math.round(k / 71 * top) / top); return <rect key={k} x={92 + 4 * k} y={y} width="4.3" height="24" fill={`rgb(${g} ${g} ${g})`} />; })}<rect x="92" y={y} width="288" height="24" fill="none" stroke={c.axis} /><Mark x={82} y={y + 17} anchor="end">{`${bits} bits`}</Mark></g>; };
  return <>{tall(12, 2)}{tall(44, 3)}{tall(76, 8)}
    <FigurePlot x={92} y={140} w={288} h={120} xDomain={[0, 1]} yDomain={[0, 1]} xTicks={[[0, '0'], [1, 'S']]} yTicks={[[0, '0'], [3 * step, '3'], [1, '7']]} xLabel="Input" yLabel="Code with 3 bits">{(px, py) => <><Curve points={[[0, 0], [1, 1]]} px={px} py={py} tone={tone.signal} width={1.8} dash="5 4" /><Curve points={samples(v => Math.round(v * 7) / 7, 0, 1, 400)} px={px} py={py} tone={tone.result} width={2.8} />
      <Dimension x1={px(5 * step)} y1={py(3 * step)} x2={px(5 * step)} y2={py(4 * step)} offset={0} label="" color={c.ink} /><path d={`M${px(3.5 * step)} ${py(3 * step)}H${px(5.1 * step)}`} stroke={c.muted} strokeDasharray="3 3" /><Mark x={px(5 * step) + 10} y={py(3.4 * step)} anchor="start">one step Δ</Mark></>}</FigurePlot></>;
}

/** Stripes that get finer to the right, then shrunk by keeping or averaging every group of four. */
const chirp = mapImage(Array.from({ length: 24 }, () => Array(144).fill(0)), (_, row, col) => 0.5 + 0.5 * Math.cos(Math.PI * 0.62 * col ** 2 / 144));
function ShrinkMesh() {
  const every = Array.from({ length: 6 }, (_, r) => Array.from({ length: 36 }, (_, k) => chirp[4 * r][4 * k]));
  const mean = Array.from({ length: 6 }, (_, r) => Array.from({ length: 36 }, (_, k) => { let sum = 0; for (let i = 0; i < 4; i++) sum += chirp[4 * r][4 * k + i]; return sum / 4; }));
  return <><Mark x={20} y={20} anchor="start">mesh that gets finer to the right</Mark><Picture x={20} y={28} cell={2.5} rows={toCodes(chirp)} />
    <Mark x={20} y={116} anchor="start" color={tone.unwanted}>keep every fourth pixel: wide false bands</Mark><Picture x={20} y={124} cell={10} rows={toCodes(every)} frame={tone.unwanted} />
    <Mark x={20} y={212} anchor="start" color={tone.reference}>average each four first: fine part turns grey</Mark><Picture x={20} y={220} cell={10} rows={toCodes(mean)} frame={tone.reference} /></>;
}

const filterColor = { R: '#d6453d', G: '#3f9c4b', B: '#3b6fd4' };
function BayerMosaic() {
  const pattern = (r, k) => r % 2 ? (k % 2 ? 'B' : 'G') : (k % 2 ? 'G' : 'R');
  return <><Mark x={90} y={20}>one band per photosite</Mark>{Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, k) => { const band = pattern(r, k); return <g key={r + '-' + k}><rect x={15 + 30 * k} y={32 + 30 * r} width="29" height="29" fill={filterColor[band]} stroke={r === 2 && k === 2 ? c.ink : 'none'} strokeWidth="3" /><text x={29.5 + 30 * k} y={51 + 30 * r} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{band}</text></g>; }))}
    <Arrow x1={178} y1={107} x2={218} y2={107} color={c.muted} /><Mark x={308} y={20}>the outlined pixel</Mark>
    {[['R', 'measured', 0], ['G', 'mean of 4 beside it', 1], ['B', 'mean of 4 corners', 2]].map(([band, text, k]) => <g key={band}><rect x="230" y={44 + 48 * k} width="30" height="30" fill={filterColor[band]} fillOpacity={k ? 0.45 : 1} stroke={filterColor[band]} strokeWidth="2" strokeDasharray={k ? '4 3' : undefined} /><Mark x={270} y={64 + 48 * k} anchor="start">{text}</Mark></g>)}</>;
}

function ChannelOrder() {
  const row = (y, name, order, values, label) => <g><Mark x={14} y={y + 27} anchor="start">{name}</Mark>{order.map((band, k) => <g key={k}><rect x={112 + 54 * k} y={y + 4} width="50" height="36" rx="4" fill={filterColor[band]} fillOpacity=".2" stroke={filterColor[band]} strokeWidth="2.2" /><Label x={137 + 54 * k} y={y + 27} mono>{values[k]}</Label><Mark x={137 + 54 * k} y={y - 4} color={c.muted}>{band}</Mark></g>)}<rect x="300" y={y + 4} width="36" height="36" fill={label[0]} stroke={c.axis} /><Mark x={318} y={y - 4} color={c.muted}>{label[1]}</Mark></g>;
  return <>{row(24, 'OpenCV', ['B', 'G', 'R'], [0, 0, 255], [filterColor.R, 'red'])}{row(98, 'sent as is', ['R', 'G', 'B'], [0, 0, 255], [filterColor.B, 'shows blue'])}{row(172, 'reordered', ['R', 'G', 'B'], [255, 0, 0], [filterColor.R, 'red'])}</>;
}

function MixingLight() {
  const swatch = (x, code, name, color) => <g><rect x={x} y={214} width="44" height="34" fill={`rgb(${code} ${code} ${code})`} stroke={color} strokeWidth="2.6" /><Mark x={x + 54} y={229} anchor="start" color={color}>{name}</Mark><Mark x={x + 54} y={246} anchor="start">{`code ${code}`}</Mark></g>;
  return <><FigurePlot x={52} y={34} w={328} h={132} xDomain={[0, 255]} yDomain={[0, 1]} xTicks={[0, 128, 188, 255]} yTicks={[[0, '0'], [decodeSrgb(128 / 255), '0.22'], [0.5, '0.5'], [1, '1']]} xLabel="Display code" yLabel="Light">{(px, py) => <><Curve points={samples(code => decodeSrgb(code / 255), 0, 255)} px={px} py={py} tone={tone.signal} width={3} />
    <path d={`M${px(0)} ${py(0.5)}H${px(188)}V${py(0)}`} fill="none" stroke={tone.reference} strokeWidth="2" strokeDasharray="5 4" /><path d={`M${px(128)} ${py(0)}V${py(decodeSrgb(128 / 255))}H${px(0)}`} fill="none" stroke={tone.unwanted} strokeWidth="2" strokeDasharray="5 4" />
    <circle cx={px(188)} cy={py(0.5)} r="5.5" fill={tone.reference} /><circle cx={px(128)} cy={py(decodeSrgb(128 / 255))} r="5.5" fill={tone.unwanted} /></>}</FigurePlot>
    {swatch(52, Math.round(255 * encodeSrgb(0.5)), 'half the light', tone.reference)}{swatch(222, 128, 'half the code', tone.unwanted)}</>;
}

function HueWheel() {
  const at = (deg, r, [x, y] = [104, 108]) => [x + r * Math.cos(deg * Math.PI / 180), y - r * Math.sin(deg * Math.PI / 180)];
  return <>{Array.from({ length: 36 }, (_, k) => { const [a, b, d, e] = [at(10 * k, 50), at(10 * k, 82), at(10 * k + 10.4, 82), at(10 * k + 10.4, 50)]; return <path key={k} d={`M${a.join(' ')}L${b.join(' ')}L${d.join(' ')}L${e.join(' ')}Z`} fill={`hsl(${10 * k + 5} 75% 50%)`} />; })}
    {[[4, '4°'], [356, '356°']].map(([deg, text]) => { const [x, y] = at(deg, 66); return <g key={deg}><circle cx={x} cy={y} r="5" fill="#fff" stroke={c.ink} strokeWidth="2.2" /><Mark x={194} y={y + (deg < 90 ? 0 : 11)} anchor="start">{text}</Mark></g>; })}<Mark x={104} y={104}>nearly the</Mark><Mark x={104} y={121}>same red</Mark>
    <Mark x={314} y={34}>two greyish pixels</Mark>{[[122, 118, 119], [118, 122, 119]].map((rgb, k) => <g key={k}><rect x={262 + 62 * k} y="46" width="48" height="48" fill={`rgb(${rgb.join(' ')})`} stroke={c.axis} /></g>)}<Mark x={286} y={116}>345°</Mark><Mark x={348} y={116}>135°</Mark><Note x={314} y={142}>almost no colour,</Note><Note x={314} y={159}>very different hues</Note></>;
}

const noisy = seed => { const next = gaussianNoise(seed); return mapImage(basin, value => Math.max(0, Math.min(255, Math.round(value + 14 * next())))); };
function TwoCaptures() {
  const [first, second] = [noisy(3), noisy(8)];
  const [r, k] = [9, 7];
  return <><Mark x={96} y={20}>first photograph</Mark><Picture x={12} y={30} cell={7} rows={first} /><Mark x={304} y={20}>second photograph</Mark><Picture x={220} y={30} cell={7} rows={second} />
    {[[12, first], [220, second]].map(([x, rows]) => <g key={x}><CellMark x={x} y={30} cell={7} row={r} col={k} rows={1} cols={3} tone={tone.result} /><Pixels x={x + 18} y={166} cell={44} rows={[rows[r].slice(k, k + 3)]} numbers size={15} /><path d={`M${x + 7 * k} ${37 + 7 * r}L${x + 18} 166M${x + 7 * (k + 3)} ${37 + 7 * r}L${x + 150} 166`} stroke={tone.result} strokeWidth="1.4" /></g>)}<Mark x={200} y={234}>same scene, same three pixels, different codes</Mark></>;
}

function MergedByStretch() {
  const codes = [40, 70, 100, 150, 180, 210];
  const out = displayStretch(codes, 3, 40).output;
  const row = (y, values, name) => <><Mark x={14} y={y + 27} anchor="start">{name}</Mark><Pixels x={100} y={y} cell={46} rows={[values]} numbers size={14} /></>;
  return <>{row(18, codes, 'original')}{row(116, out, 'preview')}{codes.map((_, k) => <Arrow key={k} x1={123 + 46 * k} y1={68} x2={123 + 46 * k} y2={112} color={out[k] === 255 ? tone.unwanted : tone.result} />)}<path d="M240 168V176H374V168" fill="none" stroke={tone.unwanted} strokeWidth="2.2" /><Mark x={392} y={194} anchor="end" color={tone.unwanted}>three brightnesses became one</Mark></>;
}

function SameHistogram() {
  const halves = Array.from({ length: 8 }, () => Array.from({ length: 8 }, (_, k) => k < 4 ? 60 : 190));
  const board = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, k) => (r + k) % 2 ? 190 : 60));
  const plot = (x, rows) => { const bins = histogram(rows.flat()); return <FigurePlot x={x} y={182} w={128} h={70} xDomain={[0, 256]} yDomain={[0, 40]} xTicks={[0, [60, '60'], [190, '190']]} yTicks={[32]}>{(px, py) => bins.map((n, k) => n > 0 && <rect key={k} x={px(16 * k)} y={py(n)} width={px(16) - px(0)} height={py(0) - py(n)} fill={tone.signal} fillOpacity=".6" stroke={tone.signal} />)}</FigurePlot>; };
  return <><Picture x={44} y={14} cell={16} rows={halves} /><Picture x={248} y={14} cell={16} rows={board} />{plot(44, halves)}{plot(248, board)}<Mark x={210} y={163}>pixels per code: the same count</Mark><Mark x={210} y={292}>Code</Mark></>;
}

function StretchLine() {
  return <FigurePlot x={48} y={36} w={332} h={150} xDomain={[0, 255]} yDomain={[0, 285]} xTicks={[[0, '0'], [40, '40'], [100, '100'], [150, '150'], [255, '255']]} yTicks={[0, 180, 255]} xLabel="Input code" yLabel="Display code">{(px, py) => <><Curve points={[[0, 0], [255, 255]]} px={px} py={py} tone={c.muted} width={1.6} dash="4 4" /><Curve points={[[0, 0], [40, 0], [125, 255], [255, 255]]} px={px} py={py} tone={tone.result} width={3} />
    <rect x={px(125)} y={py(285)} width={px(255) - px(125)} height={py(0) - py(285)} fill={tone.unwanted} fillOpacity=".1" />{[[20, 0], [100, 180], [150, 255]].map(([a, b]) => <circle key={a} cx={px(a)} cy={py(b)} r="5.5" fill={b === 255 ? tone.unwanted : tone.signal} />)}
    <Mark x={px(190)} y={py(216)} color={tone.unwanted}>all become 255</Mark><Mark x={px(94)} y={py(188)} anchor="end" color={tone.result}>gain 3</Mark><Mark x={px(222)} y={py(150)} color={c.muted}>unchanged</Mark></>}</FigurePlot>;
}

function Equalise() {
  const counts = histogram(basin.flat());
  let sum = 0;
  const cumulative = counts.map(n => (sum += n) / basin.flat().length);
  const table = basin.map(row => row.map(value => Math.round(255 * cumulative[Math.floor(value / 16)])));
  return <><Picture x={12} y={12} cell={7} rows={basin} /><Picture x={220} y={12} cell={7} rows={table} /><Mark x={96} y={142}>before</Mark><Mark x={304} y={142}>after equalisation</Mark>
    <FigurePlot x={48} y={176} w={332} h={96} xDomain={[0, 256]} yDomain={[0, 1]} xTicks={[0, 64, 128, 192, 255]} yTicks={[0, 0.5, 1]} xLabel="Input code">{(px, py) => <>{counts.map((n, k) => <rect key={k} x={px(16 * k)} y={py(n / Math.max(...counts) * 0.9)} width={px(16) - px(0) - 1} height={py(0) - py(n / Math.max(...counts) * 0.9)} fill={tone.signal} fillOpacity=".4" />)}<Curve points={[[0, 0], ...cumulative.map((v, k) => [16 * (k + 1), v])]} px={px} py={py} tone={tone.result} width={3} /><Mark x={px(4)} y={py(0.88)} anchor="start" color={tone.result}>share so far</Mark></>}</FigurePlot></>;
}

function DynamicRange() {
  const px = value => 40 + 80 * Math.log10(value);
  return <><rect x={px(5)} y="52" width={px(20000) - px(5)} height="34" fill={tone.result} fillOpacity=".25" stroke={tone.result} strokeWidth="2" /><path d="M40 100H386" stroke={tone.world} strokeWidth="1.8" />{[1, 10, 100, 1000, 10000].map(v => <g key={v}><path d={`M${px(v)} 100v7`} stroke={tone.world} strokeWidth="1.8" /><Label x={px(v)} y={124} size={13} mono tone={c.muted}>{v.toLocaleString('en-GB')}</Label></g>)}
    <Mark x={px(5)} y={40}>5: noise</Mark><Mark x={390} y={40} anchor="end">20,000: full</Mark><Mark x={(px(5) + px(20000)) / 2} y={74} color={tone.result}>4,000 times larger</Mark><Mark x={200} y={146}>Electrons in one photosite (each mark is ten times the last)</Mark></>;
}

const flat = (columns, rows, change) => Array.from({ length: rows }, (_, r) => Array.from({ length: columns }, (_, k) => change(r, k)));
function NoiseKinds() {
  const next = gaussianNoise(5);
  const poisson = flat(12, 12, (r, k) => { const mean = k < 6 ? 25 : 100; return Math.round(1.6 * (mean + Math.sqrt(mean) * next())); });
  const impulse = corruptedPatch('impulse', 9, 11).image.map(row => row.slice(0, 12));
  const column = flat(12, 12, (r, k) => (k === 7 ? 172 : 128) + Math.round(3 * next()));
  const panels = [[poisson, 'shot noise'], [impulse, 'impulses'], [column, 'fixed pattern']];
  return <>{panels.map(([rows, name], k) => <g key={name}><Mark x={68 + 132 * k} y={20}>{name}</Mark><Picture x={14 + 132 * k} y={32} cell={9} rows={rows} /></g>)}<Note x={68} y={158}>brighter half</Note><Note x={68} y={174}>varies more</Note><Note x={200} y={158}>a few pixels</Note><Note x={200} y={174}>black or white</Note><Note x={332} y={158}>one column is</Note><Note x={332} y={174}>always brighter</Note></>;
}

function AveragingFrames() {
  return <FigurePlot x={44} y={36} w={336} h={140} xDomain={[1, 16]} yDomain={[0, 14]} xTicks={[1, 4, 9, 16]} yTicks={[0, 3, 6, 12]} xLabel="Frames averaged" yLabel="Error (codes)">{(px, py) => <><Curve points={[[1, 3], [16, 3]]} px={px} py={py} tone={tone.unwanted} width={2.8} dash="7 4" /><Curve points={samples(n => 12 / Math.sqrt(n), 1, 16)} px={px} py={py} tone={tone.signal} width={3} />{[1, 4, 16].map(n => <circle key={n} cx={px(n)} cy={py(12 / Math.sqrt(n))} r="5.5" fill={tone.signal} />)}
    <Mark x={px(4.4)} y={py(7)} anchor="start" color={tone.signal}>random part: half of it left after 4</Mark><Mark x={px(3)} y={py(1.2)} anchor="start" color={tone.unwanted}>fixed offset of 3: never shrinks</Mark></>}</FigurePlot>;
}

function ResidualImage() {
  const next = gaussianNoise(21);
  const observed = mapImage(basin, (value, r, k) => Math.max(0, Math.min(255, Math.round(value + 6 * next() + (k === 13 ? 26 : 0)))));
  const residual = mapImage(observed, (value, r, k) => 128 + 3 * (value - basin[r][k]));
  return <>{[[observed, 'recorded'], [basin, 'reference'], [residual, 'difference × 3']].map(([rows, name], k) => <g key={name}><Mark x={68 + 132 * k} y={20}>{name}</Mark><Picture x={8 + 132 * k} y={30} cell={5} rows={rows} /></g>)}<Label x={134} y={76} size={18}>−</Label><Label x={266} y={76} size={18}>=</Label><Arrow x1={340} y1={138} x2={340} y2={113} color={tone.unwanted} /><Mark x={332} y={154} color={tone.unwanted}>hidden stripe</Mark></>;
}

const block = basin.slice(0, 8).map(row => row.slice(16, 24));
export function CoefficientGrid({ x, y, cell, levels }) {
  return <>{levels.map((row, r) => row.map((value, k) => <rect key={r + '-' + k} x={x + k * cell} y={y + r * cell} width={cell - 1} height={cell - 1} fill={value ? tone.weights : c.plot} fillOpacity={value ? 0.3 + Math.min(0.5, Math.abs(value) / 8) : 1} stroke={c.grid} />))}{levels.map((row, r) => row.map((value, k) => value ? <Label key={r + '-' + k} x={x + (k + 0.5) * cell} y={y + (r + 0.5) * cell + 4.5} size={13} mono halo="none">{num(value, 0)}</Label> : null))}</>;
}

function BlockToCoefficients() {
  const coded = codeBlock(block, 20);
  return <><Mark x={82} y={20}>64 pixels</Mark><Picture x={10} y={30} cell={18} rows={block} /><Arrow x1={160} y1={102} x2={196} y2={102} color={c.muted} /><Mark x={292} y={20} color={tone.weights}>{`${coded.kept} numbers that are not 0`}</Mark><CoefficientGrid x={202} y={30} cell={23} levels={coded.levels} /><Mark x={82} y={204}>one block of the picture</Mark><Mark x={294} y={234}>waves, finer to the right and down</Mark></>;
}

const wide = toCodes(capture(48, 32));
function BlocksAndRinging() {
  const { output } = codeImage(wide, 60);
  const r = 23;
  return <><Mark x={96} y={20}>original</Mark><Picture x={12} y={30} cell={3.5} rows={wide} /><Mark x={304} y={20}>coarse steps</Mark><Picture x={220} y={30} cell={3.5} rows={output} />{[12, 220].map(x => <path key={x} d={`M${x} ${30 + 3.5 * (r + 0.5)}h168`} stroke={tone.result} strokeWidth="1.8" strokeDasharray="4 3" />)}
    <FigurePlot x={44} y={184} w={336} h={90} xDomain={[0, 47]} yDomain={[0, 255]} xTicks={[0, 16, 32, 47]} yTicks={[0, 128, 255]} xLabel="Column on the dashed row" yLabel="Code">{(px, py) => <><Curve points={wide[r].map((v, k) => [k, v])} px={px} py={py} tone={tone.signal} width={2.4} dash="6 4" /><Curve points={output[r].map((v, k) => [k, v])} px={px} py={py} tone={tone.unwanted} width={2.4} /></>}</FigurePlot><path d="M112 338h26" stroke={tone.signal} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={144} y={343} anchor="start">original</Mark><path d="M224 338h26" stroke={tone.unwanted} strokeWidth="2.6" /><Mark x={256} y={343} anchor="start">decoded</Mark></>;
}

function WhatEachSaveKeeps() {
  const light = samples(t => 0.25 + 1.1 * Math.exp(-(((t - 0.4) / 0.12) ** 2)) + (Math.abs(t - 0.8) < 0.012 ? 0.25 : 0), 0, 1, 160);
  const clipped = light.map(([t, v]) => [t, Math.min(1, v)]);
  const lossy = clipped.map(([t, v]) => [t, Math.abs(t - 0.8) < 0.03 ? 0.27 : v]);
  const stages = [[light, 'light', tone.signal], [clipped, 'camera', tone.result], [lossy, 'lossy file', tone.unwanted], [lossy, 'lossless copy', tone.unwanted]];
  return <>{stages.map(([points, name, color], k) => { const x = 8 + 99 * k; const px = t => x + 4 + 78 * t; const py = v => 128 - 62 * v; return <g key={name}><Mark x={x + 43} y={20}>{name}</Mark><rect x={x} y="32" width="86" height="100" fill="none" stroke={tone.world} strokeWidth="1.4" /><Curve points={points} px={px} py={py} tone={color} width={2.4} />{k < 3 && <Arrow x1={x + 87} y1={82} x2={x + 99} y2={82} color={c.muted} head={6} />}</g>; })}<Mark x={150} y={152} color={tone.result}>top cut off</Mark><Mark x={252} y={152} color={tone.unwanted}>thin line gone</Mark><Mark x={348} y={152}>no repair</Mark></>;
}

export default {
  'image-acquisition-introduction': [194, SunToNumbers],
  'grid-and-levels': [178, GridAndLevels],
  'digital-image-formation': [222, LensToCodes],
  'row-column-or-uv': [236, RowColumn],
  'exposure-ceiling': [226, ExposureCeiling],
  'sampling-and-quantization': [208, StripesFold],
  'levels-on-a-ramp': [308, LevelsOnARamp],
  'shrink-mesh': [292, ShrinkMesh],
  'color-and-channels': [198, BayerMosaic],
  'channel-order': [228, ChannelOrder],
  'mixing-light': [262, MixingLight],
  'hue-wheel': [204, HueWheel],
  'image-fidelity-introduction': [246, TwoCaptures],
  'merged-by-stretch': [206, MergedByStretch],
  'histograms-and-contrast': [304, SameHistogram],
  'stretch-line': [234, StretchLine],
  equalise: [320, Equalise],
  'dynamic-range': [160, DynamicRange],
  'image-noise': [186, NoiseKinds],
  'averaging-frames': [224, AveragingFrames],
  'residual-image': [166, ResidualImage],
  'image-compression': [246, BlockToCoefficients],
  'blocks-and-ringing': [354, BlocksAndRinging],
  'what-each-save-keeps': [164, WhatEachSaveKeeps],
};
