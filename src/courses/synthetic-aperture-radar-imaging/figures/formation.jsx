import React from 'react';
import { binStrength, burstBrightness, dopplerShift, foldedDoppler, halfPowerWidth, pointResponse, recordBin } from '../labs/models/aperture.js';
import { BANDS } from '../labs/models/common.js';
import { curvedGeometry } from '../labs/models/geometry.js';
import { AngleArc, Arrow, c, Chain, Cloud, CellMark, Curve, Dial, Dot, Dots, EchoPicture, FigurePlot, Guide, Land, Line, Mark, Note, Plane, radians, samples, Satellite, Span, spread, tone, View, Wave } from './parts.jsx';

const wavelength = BANDS.c.wavelength;
const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
/** Position after `steps` along a ray that leaves (x, y) at `degrees` from straight down, towards the right. */
const along = (x, y, degrees, steps) => [x + steps * Math.sin(radians(degrees)), y + steps * Math.cos(radians(degrees))];

function ThroughCloud() {
  return <><rect x={8} y={8} width={384} height={190} rx="4" fill={c.axis} fillOpacity=".1" />{[[30, 26], [196, 30], [250, 18], [372, 40], [342, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.8" fill={c.muted} />)}
    <Satellite x={92} y={34} /><Mark x={130} y={39} anchor="start">radar</Mark><Satellite x={304} y={34} /><Mark x={342} y={60}>camera</Mark>
    <Cloud x={130} y={100} s={1.4} /><Cloud x={300} y={100} s={1.4} /><Land points={[[8, 176], [392, 176]]} base={198} />
    <Line d="M96 50L176 172" color={tone.sent} width={2.6} /><Arrow x1={160} y1={148} x2={176} y2={172} color={tone.sent} width={2.6} /><Line d="M164 172L84 52" color={tone.echo} width={2.4} dash="6 4" /><Arrow x1={96} y1={70} x2={84} y2={52} color={tone.echo} width={2.4} />
    <Line d="M304 84V52" color={tone.fault} dash="3 4" /><Mark x={304} y={140} color={tone.fault}>no sunlight, and a cloud</Mark><Mark x={176} y={192}>solid: pulse out, dashed: echo back</Mark></>;
}

function SideLooking() {
  const [sx, sy] = [96, 56];
  return <><path d="M112 156L186 220H372L298 156Z" fill={tone.echo} fillOpacity=".16" stroke={tone.echo} strokeWidth="1.8" /><path d="M59 156L133 220" stroke={tone.frame} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={8} y={174} anchor="start">ground</Mark><Mark x={8} y={192} anchor="start">track</Mark><Dot x={sx} y={188} color={tone.frame} />
    <Arrow x1={34} y1={4} x2={166} y2={116} color={tone.frame} width={2.2} /><Mark x={66} y={20} anchor="start">flight path: azimuth</Mark><Guide d={`M${sx} ${sy}V188`} />
    <path d={`M${sx} ${sy}L146 188L332 188Z`} fill={tone.sent} fillOpacity=".14" /><View x1={sx} y1={sy} x2={148} y2={188} at={0.7} /><View x1={sx} y1={sy} x2={334} y2={188} dash="7 4" at={0.72} /><Satellite x={sx} y={sy} s={0.9} />
    <Dots points={[[148, 188], [334, 188]]} color={tone.echo} r={5} /><Mark x={148} y={208}>near</Mark><Mark x={334} y={208}>far</Mark><Mark x={230} y={174}>swath</Mark><Mark x={272} y={132} anchor="start" color={tone.sent}>slant range</Mark><Mark x={88} y={212} anchor="end">nadir</Mark></>;
}

function PlacesAndPhases() {
  return <>{[70, 200, 330].map((x, k) => <g key={x}><Satellite x={x} y={24} s={0.8} /><Line d={`M${x} 34L200 116`} color={tone.echo} dash={k === 1 ? undefined : '5 4'} /><Dial x={x} y={174} degrees={[150, 20, 150][k]} /><Mark x={x} y={216}>{['place 1', 'place 2', 'place 3'][k]}</Mark></g>)}<Line d="M98 24H172M228 24H302" width={1.4} dash="4 4" /><Dot x={200} y={118} r={6} color={tone.echo} /><Mark x={212} y={132} anchor="start">one point</Mark><Mark x={14} y={140} anchor="start">what is kept:</Mark></>;
}

function ComplexArrow() {
  const [x, y, s] = [96, 118, 38];
  return <><Plane x={x} y={y} reach={82} /><Arrow x1={x} y1={y} x2={x + 2 * s * Math.cos(radians(40))} y2={y - 2 * s * Math.sin(radians(40))} color={tone.echo} width={3.4} head={10} /><AngleArc cx={x} cy={y} r={26} startDeg={-40} endDeg={0} color={tone.limit} /><Mark x={x + 32} y={y - 8} anchor="start" color={tone.limit}>phase</Mark><Mark x={x - 8} y={y - 48} anchor="end" color={tone.echo}>length 2</Mark><Mark x={x} y={222}>intensity 2² = 4</Mark>
    <Line d="M204 20V204" color={c.grid} width={1.4} /><Plane x={300} y={y} reach={76} /><Arrow x1={300} y1={y} x2={300 + s * Math.cos(radians(35))} y2={y - s * Math.sin(radians(35))} color={tone.echo} width={3.2} head={10} /><Arrow x1={300} y1={y} x2={300 - s * Math.cos(radians(35))} y2={y + s * Math.sin(radians(35))} color={tone.second} width={3.2} head={10} dashed="6 5" /><Mark x={336} y={90} anchor="start" color={tone.echo}>A: 1</Mark><Mark x={264} y={156} anchor="end" color={tone.second}>B: 1</Mark><Mark x={300} y={222}>A + B = 0</Mark></>;
}

function ThereAndBack() {
  const row = (y, wall, name, turns) => <g><Mark x={16} y={y - 26} anchor="start">{name}</Mark><Line d={`M16 ${y - 16}V${y + 40}`} width={3} /><Wave x1={16} x2={wall} y={y} a={12} cycles={(wall - 16) / 80} color={tone.sent} /><Wave x1={wall} x2={16} y={y + 27} a={12} cycles={(wall - 16) / 80} phase={2 * Math.PI * (wall - 16) / 80} color={tone.echo} dash="6 4" /><Line d={`M${wall} ${y - 18}V${y + 42}`} width={5} /><Mark x={wall + 12} y={y + 18} anchor="start">{turns}</Mark></g>;
  return <>{row(52, 256, 'ground at R', '6 waves in all')}{row(152, 276, 'ground a quarter wave farther', '6½ waves')}<Guide d="M256 30V194" /><Note x={200} y={216}>a quarter wave each way turns the phase by half a turn</Note></>;
}

function ConjugateCompare() {
  const item = (x, degrees, title, value, color, dash) => <g><Mark x={x} y={22}>{title}</Mark><Dial x={x} y={84} r={42} degrees={degrees} color={color} dash={dash} /><Mark x={x} y={148}>{value}</Mark></g>;
  return <>{item(56, 70, 'pass 1', '70°', tone.echo)}<Mark x={114} y={89}>×</Mark>{item(172, -30, 'pass 2, flipped', '30° becomes −30°', tone.second, '5 4')}<Mark x={236} y={89}>=</Mark>{item(306, 40, 'product', '40° difference', tone.total)}<Guide d={`M172 84L${172 + 40 * Math.cos(radians(30))} ${84 - 40 * Math.sin(radians(30))}`} color={tone.second} /></>;
}

function DelayToDistance() {
  const x = ms => 40 + (ms / 7) * 330;
  return <><Line d="M40 96H384" width={2} />{[0, 2, 4, 6].map(t => <g key={t}><Line d={`M${x(t)} 92V100`} width={1.6} /><Mark x={x(t)} y={118} mono>{t}</Mark></g>)}<Mark x={212} y={138}>time after the pulse left (ms)</Mark>
    <path d={`M${x(0) - 6} 96V40H${x(0) + 6}V96Z`} fill={tone.sent} fillOpacity=".5" stroke={tone.sent} strokeWidth="1.8" /><Mark x={x(0) + 14} y={48} anchor="start" color={tone.sent}>pulse</Mark><path d={`M${x(5.8) - 6} 96V66H${x(5.8) + 6}V96Z`} fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.8" /><Mark x={x(5.8)} y={56} color={tone.echo}>echo, 5.8 ms</Mark>
    <Span x1={x(0)} y1={164} x2={x(5.8)} y2={164} /><Mark x={x(2.9)} y={182}>there and back: 1,739 km</Mark><Span x1={x(0)} y1={204} x2={x(2.9)} y2={204} color={tone.total} /><Mark x={x(2.9) + 10} y={209} anchor="start" color={tone.total}>one way: 870 km</Mark></>;
}

function LookAndIncidence() {
  const R = 420; const look = 35; const scale = R / 6371; const H = 693 * scale * 2.1; const centre = [70, 196 + R - 26];
  const h = H / R; const incidence = Math.asin((1 + h) * Math.sin(radians(look))); const arc = incidence - radians(look); const sat = [centre[0], centre[1] - R - H]; const p = [centre[0] + R * Math.sin(arc), centre[1] - R * Math.cos(arc)];
  const up = [Math.sin(arc), -Math.cos(arc)]; const ground = samples(a => a, -0.14, 0.8, 50).map(([a]) => [centre[0] + R * Math.sin(a), centre[1] - R * Math.cos(a)]).filter(([x, y]) => x >= 8 && x <= 392 && y <= 237);
  const edge = Math.atan2(sat[1] - p[1], sat[0] - p[0]) * 180 / Math.PI; const normal = Math.atan2(up[1], up[0]) * 180 / Math.PI;
  return <><Land points={ground} base={238} /><Guide d={`M${sat[0]} ${sat[1]}V${centre[1] - R}`} /><View x1={sat[0]} y1={sat[1]} x2={p[0]} y2={p[1]} at={0.62} /><Guide d={`M${p[0]} ${p[1]}L${p[0] + 96 * up[0]} ${p[1] + 96 * up[1]}`} color={c.ink} /><Satellite x={sat[0]} y={sat[1]} />
    <AngleArc cx={sat[0]} cy={sat[1]} r={44} startDeg={90 - look} endDeg={90} color={tone.limit} width={2.2} /><Mark x={sat[0] + 34} y={sat[1] - 4} anchor="start" color={tone.limit}>look angle</Mark><AngleArc cx={p[0]} cy={p[1]} r={46} startDeg={edge} endDeg={normal} color={tone.total} width={2.2} /><Mark x={p[0] + 22} y={p[1] - 48} anchor="start" color={tone.total}>incidence angle</Mark><Mark x={p[0] + 34} y={p[1] - 88} anchor="start">straight up</Mark><Dot x={p[0]} y={p[1]} color={tone.echo} /><Mark x={sat[0]} y={centre[1] - R + 22}>nadir</Mark><Note x={260} y={20}>height drawn 2.1 times too large</Note></>;
}

function FlatAndCurved() {
  const at = look => curvedGeometry({ altitude: 693_000, lookDeg: look });
  return <FigurePlot x={56} y={36} w={326} h={160} xDomain={[20, 50]} yDomain={[700, 1300]} xTicks={[20, 30, 35, 40, 50].map(v => [v, v + '°'])} yTicks={[700, 900, 1100, 1300]} xLabel="Look angle" yLabel="Slant range (km)">{(px, py) => <><Curve points={samples(a => at(a).flatSlantRange / 1000, 20, 50)} px={px} py={py} tone={tone.limit} dash="7 4" /><Curve points={samples(a => at(a).slantRange / 1000, 20, 50)} px={px} py={py} tone={tone.echo} /><Dots points={[[px(35), py(870)]]} color={tone.echo} r={5} /><Dots points={[[px(35), py(846)]]} color={tone.limit} r={5} /><Mark x={px(35) - 8} y={py(905)} anchor="end" color={tone.echo}>round Earth: 870 km</Mark><Mark x={px(35) + 8} y={py(790)} anchor="start" color={tone.limit}>flat ground: 846 km</Mark></>}</FigurePlot>;
}

function MergedPulses() {
  const plot = (x, gap, title) => <g><Mark x={x + 80} y={20}>{title}</Mark><FigurePlot x={x} y={34} w={160} h={106} xDomain={[-30, 30]} yDomain={[0, 2]} xTicks={[[-gap / 2, 'A'], [gap / 2, 'B']]} yTicks={[]} xLabel="Slant range">{(px, py) => { const one = at => x => sinc((x - at) / 10.63) ** 2; const [a, b] = [one(-gap / 2), one(gap / 2)]; return <><Curve points={samples(a, -30, 30, 120)} px={px} py={py} tone={tone.echo} dash="5 4" width={1.8} /><Curve points={samples(b, -30, 30, 120)} px={px} py={py} tone={tone.second} dash="2 4" width={1.8} /><Curve points={samples(v => a(v) + b(v), -30, 30, 120)} px={px} py={py} tone={tone.total} width={3} /></>; }}</FigurePlot></g>;
  return <>{plot(22, 24, '24 m apart: two peaks')}{plot(218, 7, '7 m apart: one peak')}<Note x={200} y={204}>solid: what is recorded. 14.1 MHz separates 10.6 m.</Note></>;
}

function SlantToGround() {
  const a = 32.9; const y = 168; const p = [150, y]; const s = 7.2; const slant = 10.63 * s; const ground = slant / Math.sin(radians(a)); const d = [Math.sin(radians(a)), Math.cos(radians(a))]; const w = [d[1], -d[0]];
  const q = [p[0] + ground, y]; const foot = [q[0] - slant * d[0], q[1] - slant * d[1]];
  return <><Land points={[[8, y], [392, y]]} base={y + 20} /><View x1={p[0] - 138 * d[0] * 0.95} y1={y - 138 * d[1] * 0.95} x2={p[0]} y2={p[1]} at={0.4} /><View x1={q[0] - 138 * d[0] * 0.95} y1={y - 138 * d[1] * 0.95} x2={q[0]} y2={y} at={0.4} /><Guide d={`M${p[0] - 20 * w[0]} ${p[1] - 20 * w[1]}L${foot[0] + 30 * w[0]} ${foot[1] + 30 * w[1]}`} /><Line d={`M${foot[0]} ${foot[1]}L${q[0]} ${q[1]}`} color={tone.total} width={6} /><Line d={`M${p[0]} ${y}H${q[0]}`} color={tone.echo} width={6} />
    <Mark x={foot[0] + 26} y={foot[1] + 20} anchor="start" color={tone.total}>slant: 10.6 m</Mark><Mark x={(p[0] + q[0]) / 2} y={y + 36} color={tone.echo}>ground: 19.6 m</Mark><Mark x={16} y={42} anchor="start" color={tone.sent}>radar pulses</Mark><Note x={64} y={y - 10}>incidence 32.9°</Note></>;
}

function SamplesOnResponse() {
  const f = x => sinc((x - 3) / 20.4) ** 2; const at = [-40, -30, -20, -10, 0, 10, 20, 30, 40];
  return <FigurePlot x={48} y={36} w={334} h={136} xDomain={[-45, 45]} yDomain={[0, 1]} xTicks={at.filter(v => v % 20 === 0)} yTicks={[0, 0.5, 1]} xLabel="Distance on the ground (m)" yLabel="Response to one bright point">{(px, py) => <><Curve points={samples(f, -45, 45, 160)} px={px} py={py} tone={tone.echo} />{at.map(v => <g key={v}><Guide d={`M${px(v)} ${py(0)}V${py(f(v))}`} dash="0" /><Dot x={px(v)} y={py(f(v))} r={4} color={tone.total} /></g>)}<Span x1={px(-6.05)} y1={py(0.5)} x2={px(12.05)} y2={py(0.5)} color={tone.limit} /><Mark x={px(18)} y={py(0.55)} anchor="start" color={tone.limit}>about 18 m wide</Mark><Mark x={px(-15)} y={py(0.82)} anchor="end" color={tone.total}>samples</Mark><Mark x={px(-15)} y={py(0.82) + 18} anchor="end" color={tone.total}>10 m apart</Mark></>}</FigurePlot>;
}

function Footprint() {
  const beam = (y, half, name, wide, color, dash) => <g><rect x={26} y={y - (half > 20 ? 7 : 14)} width={9} height={half > 20 ? 14 : 28} fill={color} /><path d={`M38 ${y}L318 ${y - half}V${y + half}Z`} fill={color} fillOpacity=".16" stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Line d={`M318 ${y - half}V${y + half}`} color={tone.echo} width={5} /><Mark x={330} y={y + 5} anchor="start">{wide}</Mark><Mark x={20} y={y - 26} anchor="start">{name}</Mark></g>;
  return <>{beam(74, 48, '12.3 m antenna', '3.8 km', tone.sent)}{beam(178, 24, '24.6 m antenna', '1.9 km', tone.second, '7 4')}<Span x1={38} y1={222} x2={318} y2={222} /><Mark x={178} y={241}>850 km to the ground, widths not to scale</Mark><Arrow x1={376} y1={104} x2={376} y2={34} color={tone.frame} /><Mark x={390} y={122} anchor="end">track</Mark></>;
}

function ManyViews() {
  const x0 = [40, 100, 160, 220]; const targets = [[96, 176, tone.echo], [168, 176, tone.second]];
  return <>{x0.map((x, k) => <g key={x}><Dot x={x} y={36} color={tone.sent} />{targets.map(([tx, ty, color], n) => <Line key={n} d={`M${x} 36L${tx} ${ty}`} color={color} width={1.5} dash={n ? '5 4' : undefined} />)}</g>)}<Line d="M20 36H240" width={1.4} /><Arrow x1={228} y1={36} x2={256} y2={36} color={tone.frame} /><Mark x={20} y={20} anchor="start">places along the path</Mark><Land points={[[20, 184], [244, 184]]} base={198} />{targets.map(([tx, ty, color], n) => <g key={n}><Dot x={tx} y={ty} color={color} /><Mark x={tx} y={216}>{'AB'[n]}</Mark></g>)}
    {targets.map(([tx, , color], n) => <g key={n}><Mark x={272} y={56 + n * 90} anchor="start" color={color}>{`echoes from ${'AB'[n]}`}</Mark>{x0.map((x, k) => <Dial key={k} x={280 + k * 30} y={82 + n * 90} r={13} degrees={90 - 0.017 * (x - tx) ** 2} color={color} />)}</g>)}</>;
}

const R0 = 850_000; const halfPath = wavelength * R0 / 12.3 / 2;
function RangeHistory() {
  const px0 = u => 200 + u / halfPath * 150;
  return <>{[-1, -0.5, 0, 0.5, 1].map(u => <g key={u}><Line d={`M${px0(u * halfPath)} 28L200 100`} color={tone.echo} width={1.5} dash={u ? '4 4' : undefined} /><Dot x={px0(u * halfPath)} y={26} r={5} color={tone.sent} /></g>)}<Line d="M36 26H364" width={1.4} /><Dot x={200} y={102} r={6} color={tone.echo} /><Mark x={214} y={108} anchor="start">still point</Mark><Mark x={208} y={18} anchor="start">closest</Mark>
    <FigurePlot x={50} y={146} w={300} h={104} xDomain={[-2000, 2000]} yDomain={[0, 2.5]} xTicks={[[-1917, '−1.9'], [0, '0'], [1917, '1.9']]} yTicks={[0, 1, 2]} xLabel="Place along the path (km)" yLabel="Extra range (m)">{(px, py) => <><Curve points={samples(u => Math.hypot(R0, u) - R0, -halfPath, halfPath)} px={px} py={py} tone={tone.echo} width={3} /><Mark x={px(0)} y={py(1.5)}>2.2 m at each end</Mark></>}</FigurePlot></>;
}

function DopplerLine() {
  const f = t => dopplerShift({ wavelength, range: R0, speed: 7510, time: t }); const end = halfPath / 7510;
  return <FigurePlot x={58} y={36} w={320} h={156} xDomain={[-0.3, 0.3]} yDomain={[-800, 800]} xTicks={[[-0.2, '−0.2'], [0, '0'], [0.2, '0.2']]} yTicks={[[-600, '−600'], [0, '0'], [600, '600']]} xLabel="Time from closest approach (s)" yLabel="Doppler shift (Hz)">{(px, py) => <><Curve points={samples(f, -end, end)} px={px} py={py} tone={tone.echo} width={3} /><Guide d={`M${px(-end)} ${py(610)}H${px(0.29)}M${px(end)} ${py(-610)}H${px(0.29)}`} /><Span x1={px(0.275)} y1={py(610)} x2={px(0.275)} y2={py(-610)} color={tone.total} /><Mark x={px(0.265)} y={py(210)} anchor="end" color={tone.total}>span 1,220 Hz</Mark><Mark x={px(-0.12)} y={py(690)}>approaching</Mark><Mark x={px(0.12)} y={py(-730)}>leaving</Mark></>}</FigurePlot>;
}

function AlignThenAdd() {
  const turns = [-3, -2, -1, 0, 1, 2, 3].map(k => 14 * k * k);
  return <><Mark x={100} y={22}>as recorded</Mark><Chain x={60} y={72} parts={turns.map(a => [22, -a])} /><Mark x={100} y={178}>the arrows curl up</Mark><Line d="M200 16V190" color={c.grid} width={1.4} /><Mark x={300} y={22}>known phase removed</Mark>{turns.map((_, k) => <Arrow key={k} x1={222 + k * 22} y1={90} x2={244 + k * 22} y2={90} color={tone.echo} width={2.4} head={7} />)}<Arrow x1={222} y1={114} x2={376} y2={114} color={tone.total} width={3.6} head={11} /><Mark x={299} y={138} color={tone.total}>sum: 7 times one echo</Mark></>;
}

const responseOf = fraction => pointResponse({ wavelength, range: R0, antennaLength: 12.3, apertureFraction: fraction, halfWidth: 30, imageSamples: 121 });
function LongerRecord() {
  const [full, half] = [responseOf(1), responseOf(0.5)];
  const level = half[60][1];
  return <><FigurePlot x={48} y={36} w={334} h={150} xDomain={[-30, 30]} yDomain={[0, 1]} xTicks={[-30, -20, -10, 0, 10, 20, 30]} yTicks={[0, 0.5, 1]} xLabel="Along the track (m)" yLabel="Response, tallest point = 1">{(px, py) => <><Curve points={half.map(([x, a]) => [x, a / level])} px={px} py={py} tone={tone.second} dash="7 4" /><Curve points={full} px={px} py={py} tone={tone.echo} width={3} /></>}</FigurePlot><Mark x={48} y={246} anchor="start" color={tone.echo}>{`solid: whole path, ${halfPowerWidth(full).toFixed(1)} m wide`}</Mark><Mark x={48} y={266} anchor="start" color={tone.second}>{`dashed: half the path, ${halfPowerWidth(half).toFixed(1)} m wide`}</Mark></>;
}

function FoldedDoppler() {
  const shift = t => -1221 * t; const plot = (y, prf, title) => { const pieces = [[]]; samples(t => foldedDoppler(shift(t), prf), -0.5, 0.5, 240).forEach((p, k, all) => { if (k && Math.abs(p[1] - all[k - 1][1]) > prf / 2) pieces.push([]); pieces.at(-1).push(p); }); return <g><Mark x={58} y={y - 10} anchor="start">{title}</Mark><FigurePlot x={58} y={y} w={320} h={84} xDomain={[-0.5, 0.5]} yDomain={[-700, 700]} yTicks={[[-600, '−600'], [0, '0'], [600, '600']]} xTicks={[]}>{(px, py) => <>{pieces.filter(p => p.length > 1).map((p, k) => <Curve key={k} points={p} px={px} py={py} tone={k === (pieces.length - 1) / 2 ? tone.echo : tone.fault} dash={k === (pieces.length - 1) / 2 ? undefined : '6 4'} width={3} />)}<Guide d={`M${px(-0.5)} ${py(prf / 2)}H${px(0.5)}M${px(-0.5)} ${py(-prf / 2)}H${px(0.5)}`} color={tone.limit} /></>}</FigurePlot></g>; };
  return <>{plot(34, 1260, '1,260 pulses a second: true shift, in Hz')}{plot(152, 800, '800 pulses a second: the ends fold over')}<Mark x={218} y={256}>time in the beam</Mark></>;
}

function RangeWindow() {
  const row = (y, count, name, window) => { const w = 340 / count; return <g><Mark x={30} y={y - 34} anchor="start">{name}</Mark><Line d={`M30 ${y}H370`} width={1.8} />{Array.from({ length: count }, (_, k) => <g key={k}><rect x={30 + k * w - 4} y={y - 26} width="8" height="26" fill={tone.sent} fillOpacity=".55" stroke={tone.sent} strokeWidth="1.6" /><rect x={30 + k * w + 12} y={y - 14} width={w - 20} height="14" fill={tone.echo} fillOpacity=".3" /></g>)}<Span x1={30} y1={y + 14} x2={30 + w} y2={y + 14} color={tone.total} /><Mark x={30 + w + 8} y={y + 19} anchor="start" color={tone.total}>{window}</Mark></g>; };
  return <>{row(62, 2, '1,221 pulses a second', '122.8 km')}{row(148, 4, '2,442 pulses a second', '61.4 km of slant range')}<Note x={200} y={192}>tall blocks: pulses. Low blocks: time for echoes.</Note></>;
}

function CurvedRecord() {
  const pulses = 17; const picture = follow => Array.from({ length: pulses }, (_, r) => { const u = 2 * r / (pulses - 1) - 1; return Array.from({ length: 9 }, (_, k) => binStrength((227 + k) - (follow ? 230 : recordBin(u)))); });
  const one = (x, follow, title) => <g><Mark x={x + 63} y={22}>{title}</Mark><EchoPicture x={x} y={34} cell={14} rows={picture(follow).filter((_, k) => k % 2 === 0)} /><Mark x={x + 7} y={178} mono>227</Mark><Mark x={x + 49} y={178} mono>230</Mark><Mark x={x + 110} y={178} mono>234</Mark><CellMark x={x} y={34} cell={14} row={0} col={3} rows={9} tone={tone.limit} width={2.2} dash="5 3" /></g>;
  return <>{one(48, false, 'before')}<Arrow x1={184} y1={96} x2={216} y2={96} color={tone.total} width={2.6} />{one(226, true, 'after following it')}<Mark x={22} y={52} anchor="start">1</Mark><Mark x={26} y={152} anchor="start">9</Mark><Mark x={42} y={104} anchor="end">pulse</Mark><Mark x={200} y={200}>delay bin (outline: bin 230)</Mark></>;
}

const n = 40;
const field = kind => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, k) => { const u = (r - n / 2 + 0.5) / 11; const bend = 3.4 * u * u; const d = k - n / 2 + 0.5; if (Math.abs(u) > 1.35) return 0.02; if (kind === 'raw') return Math.abs(d - bend) > 9 ? 0.02 : 0.5 + 0.46 * Math.cos(0.075 * Math.PI * (d - bend) ** 2 + 7 * u * u); if (kind === 'range') return sinc((d - bend) / 1.7) ** 2; return 0; }));
const point = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, k) => Math.abs(sinc((r - n / 2 + 0.5) / 1.7) * sinc((k - n / 2 + 0.5) / 1.7))));
function RawToPoint() {
  return <>{[[10, field('raw'), 'raw echoes'], [142, field('range'), 'after range'], [274, point, 'after azimuth']].map(([x, rows, title], k) => <g key={title}><EchoPicture x={x} y={28} cell={2.9} rows={rows} /><Mark x={x + 58} y={18}>{title}</Mark>{k > 0 && <Arrow x1={x - 14} y1={86} x2={x - 2} y2={86} color={tone.total} width={2} head={7} />}</g>)}<Mark x={68} y={164}>delay across</Mark><Mark x={200} y={164}>one curved line</Mark><Mark x={332} y={164}>one point</Mark><Note x={200} y={186}>pulses run down each picture</Note></>;
}

const weighted = x => { let a = 0; let b = 0; for (let k = 0; k < 81; k++) { const p = k / 40 - 1; const w = 0.54 + 0.46 * Math.cos(Math.PI * p); a += w * Math.cos(Math.PI * p * x); b += w; } return Math.abs(a / b); };
function Sidelobes() {
  return <><FigurePlot x={48} y={36} w={334} h={150} xDomain={[-5, 5]} yDomain={[0, 1]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[0, 0.5, 1]} xLabel="Distance, in resolution cells" yLabel="Response to one point">{(px, py) => <><Curve points={samples(x => Math.abs(sinc(x)), -5, 5, 200)} px={px} py={py} tone={tone.echo} /><Curve points={samples(weighted, -5, 5, 200)} px={px} py={py} tone={tone.total} dash="7 4" /><Mark x={px(1.7)} y={py(0.32)} anchor="start">sidelobes</Mark></>}</FigurePlot><Mark x={48} y={246} anchor="start" color={tone.echo}>solid: all samples count equally</Mark><Mark x={48} y={266} anchor="start" color={tone.total}>dashed: samples near the ends count less</Mark></>;
}

function StripmapStrip() {
  return <><Line d="M20 34H380" width={1.4} dash="4 4" />{[70, 200, 330].map((x, k) => <g key={x}><path d={`M${x} 34L${x - 34} 128H${x + 34}Z`} fill={tone.sent} fillOpacity=".15" stroke={tone.sent} strokeWidth="1.8" strokeDasharray={k === 1 ? undefined : '5 4'} /><Satellite x={x} y={30} s={0.75} /></g>)}<rect x={20} y={128} width={360} height={32} fill={tone.echo} fillOpacity=".22" stroke={tone.echo} strokeWidth="2" /><Dot x={200} y={144} color={tone.echo} /><Mark x={200} y={182}>one place enters the beam and leaves it</Mark><Arrow x1={344} y1={202} x2={380} y2={202} color={tone.frame} /><Mark x={336} y={207} anchor="end">track</Mark></>;
}

function ThreeModes() {
  const base = 132; const col = (x, name, note) => <g><Mark x={x} y={20}>{name}</Mark><Line d={`M${x - 52} 44H${x + 52}`} width={1.4} dash="4 4" /><Mark x={x} y={226}>{note}</Mark></g>;
  return <>{col(68, 'Stripmap', 'one long strip')}{col(200, 'Spotlight', 'small, watched long')}{col(332, 'ScanSAR', 'wide, in turns')}
    <path d="M68 44L52 132H84Z" fill={tone.sent} fillOpacity=".18" stroke={tone.sent} strokeWidth="1.6" /><rect x={16} y={base} width={104} height={24} fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2" />
    {[-40, 0, 40].map(d => <path key={d} d={`M${200 + d} 44L186 132H214Z`} fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="1.4" />)}<rect x={184} y={base} width={32} height={24} fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="2" />
    {[-34, 0, 34].map((d, k) => <path key={d} d={`M${332 + d} 44L${324 + d} ${132 + k * 24}H${340 + d}Z`} fill={tone.sent} fillOpacity=".15" stroke={tone.sent} strokeWidth="1.4" />)}{[0, 1, 2].map(k => <g key={k}><rect x={280} y={base + k * 24} width={104} height={24} fill={tone.echo} fillOpacity=".1" stroke={tone.echo} strokeWidth="1.6" strokeDasharray="4 3" /><rect x={315 + (k - 1) * 34} y={base + k * 24} width={34} height={24} fill={tone.echo} fillOpacity=".45" /></g>)}{[68, 200, 332].map(x => <Satellite key={x} x={x} y={44} s={0.7} />)}</>;
}

function WatchingTime() {
  const row = (y, name, blocks, note) => <g><Mark x={14} y={y + 14} anchor="start">{name}</Mark><rect x={112} y={y} width={196} height={20} fill="none" stroke={c.grid} strokeWidth="1.4" />{blocks.map(([from, to]) => <rect key={from} x={112 + 196 * from} y={y} width={196 * (to - from)} height={20} fill={tone.echo} fillOpacity=".45" stroke={tone.echo} strokeWidth="1.6" />)}<Mark x={316} y={y + 14} anchor="start">{note}</Mark></g>;
  return <><Mark x={210} y={22}>time that one place is watched</Mark>{row(36, 'Spotlight', [[0.02, 0.98]], 'finest')}{row(74, 'Stripmap', [[0.3, 0.7]], 'fine')}{row(112, 'Three strips', [[0.43, 0.563]], 'coarser')}<Note x={200} y={158}>longer watching separates closer things along the track</Note></>;
}

function TopsSweep() {
  const f = (x, y, s) => <EchoPicture x={x} y={y} cell={4} rows={Array.from({ length: 9 }, () => Array.from({ length: 41 }, (_, k) => 0.7 * s(x + 4 * k + 2)))} />;
  return <><Mark x={100} y={20}>still beam, short bursts</Mark><Mark x={300} y={20}>beam swept (TOPS)</Mark>{[50, 100, 150].map(x => <path key={x} d={`M${x} 40L${x - 24} 104H${x + 24}Z`} fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="1.5" />)}{[[262, 240], [300, 300], [338, 360]].map(([x, to]) => <path key={x} d={`M${x} 40L${to - 14} 104H${to + 14}Z`} fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="1.5" />)}<Line d="M34 40H166M246 40H354" width={1.4} dash="4 4" />{f(18, 112, at => burstBrightness((at - 50) / 50))}{f(218, 112, () => 0.9)}<Mark x={100} y={168}>darker between beams</Mark><Mark x={300} y={168}>even brightness</Mark><Note x={100} y={190}>three separate bursts</Note><Note x={300} y={190}>three moments in one burst</Note></>;
}

function ModeSizes() {
  const s = 260 / 410; const rows = [['SM', 80, [5, 5]], ['IW', 250, [5, 20]], ['EW', 410, [20, 40]]];
  return <><Mark x={52} y={22} anchor="start">swath width</Mark><Mark x={352} y={22}>smallest cell</Mark>{rows.map(([name, wide, [range, azimuth]], k) => <g key={name}><Mark x={14} y={58 + k * 54} anchor="start">{name}</Mark><rect x={52} y={42 + k * 54} width={wide * s} height={22} fill={tone.echo} fillOpacity=".3" stroke={tone.echo} strokeWidth="1.8" /><Mark x={58} y={80 + k * 54} anchor="start">{`${wide} km`}</Mark><rect x={352 - range / 2} y={53 + k * 54 - azimuth / 2} width={range} height={azimuth} fill={tone.total} fillOpacity=".5" stroke={tone.total} strokeWidth="1.6" /></g>)}<Guide d={`M${52 + 210 * s} 34V186`} color={tone.limit} width={2} /><Mark x={52 + 210 * s} y={204} color={tone.limit}>210 km flood</Mark><Mark x={352} y={204}>up: along track</Mark></>;
}

const speckled = spread(64, 5);
function OnePassTwoProducts() {
  const cells = Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, k) => 0.25 + 0.7 * speckled[r * 4 + k]));
  return <><EchoPicture x={12} y={66} cell={2.7} rows={field('raw')} /><Mark x={66} y={54}>raw echoes</Mark><Arrow x1={126} y1={104} x2={162} y2={62} color={tone.total} /><Arrow x1={126} y1={136} x2={162} y2={178} color={tone.total} />
    <Mark x={222} y={20}>SLC</Mark>{cells.flatMap((row, r) => row.map((v, k) => <g key={r + '-' + k}><rect x={174 + k * 24} y={28 + r * 24} width="24" height="24" fill="none" stroke={c.axis} strokeWidth="1" /><Arrow x1={186 + k * 24 - 9 * v * Math.cos(9 * v * (k + 2))} y1={40 + r * 24 + 9 * v * Math.sin(9 * v * (k + 2))} x2={186 + k * 24 + 9 * v * Math.cos(9 * v * (k + 2))} y2={40 + r * 24 - 9 * v * Math.sin(9 * v * (k + 2))} color={tone.echo} width={1.8} head={6} /></g>))}<Mark x={282} y={66} anchor="start">strength</Mark><Mark x={282} y={84} anchor="start">and phase</Mark>
    <Mark x={222} y={148}>GRD</Mark><EchoPicture x={174} y={156} cell={24} rows={cells.map(row => row.map(v => 0.35 + 0.4 * v))} /><Mark x={282} y={194} anchor="start">strength only,</Mark><Mark x={282} y={212} anchor="start">on ground range</Mark></>;
}

function GranuleName() {
  const parts = [['S1A', 'satellite'], ['IW', 'mode'], ['GRDH', 'product'], ['1SDV', 'level, VV + VH']]; const second = [['20230523T170654', 'start, 23 May 17:06:54 UTC'], ['20230523T170719', 'stop, 17:07:19 UTC'], ['048664', 'orbit'], ['05DA5B', 'datatake'], ['0063', 'product identifier']];
  let x = 24;
  return <>{parts.map(([code, name], k) => { const w = [58, 44, 66, 66][k]; const at = x; x += [74, 66, 86, 90][k] + 12; return <g key={code}><rect x={at} y={18} width={w} height={26} rx="4" fill={tone.echo} fillOpacity=".18" stroke={tone.echo} strokeWidth="1.6" /><Mark x={at + w / 2} y={36} mono>{code}</Mark><Line d={`M${at + w / 2} 44V54`} width={1.6} /><Mark x={at + w / 2} y={70}>{name}</Mark></g>; })}{second.map(([code, name], k) => <g key={code}><rect x={24} y={86 + k * 32} width={140} height={26} rx="4" fill={tone.second} fillOpacity=".14" stroke={tone.second} strokeWidth="1.6" /><Mark x={94} y={104 + k * 32} mono>{code}</Mark><Line d={`M164 ${99 + k * 32}H182`} width={1.6} /><Mark x={190} y={104 + k * 32} anchor="start">{name}</Mark></g>)}</>;
}

export default {
  'radar-through-cloud': [206, ThroughCloud],
  'why-image-with-radar': [230, SideLooking],
  'places-and-phases': [228, PlacesAndPhases],
  'complex-pixels-amplitude-phase': [234, ComplexArrow],
  'there-and-back': [228, ThereAndBack],
  'conjugate-compare': [162, ConjugateCompare],
  'delay-to-distance': [222, DelayToDistance],
  'side-looking-geometry': [240, LookAndIncidence],
  'flat-and-curved': [246, FlatAndCurved],
  'merged-pulses': [214, MergedPulses],
  'range-resolution-and-sampling': [214, SlantToGround],
  'samples-on-response': [222, SamplesOnResponse],
  'why-a-real-antenna-blurs': [250, Footprint],
  'many-views': [226, ManyViews],
  'phase-history-and-doppler': [298, RangeHistory],
  'doppler-line': [242, DopplerLine],
  'align-then-add': [196, AlignThenAdd],
  'azimuth-resolution-and-prf': [276, LongerRecord],
  'folded-doppler': [266, FoldedDoppler],
  'range-window': [202, RangeWindow],
  'image-formation-and-focusing': [210, CurvedRecord],
  'raw-to-point': [196, RawToPoint],
  'sidelobes-weighting': [276, Sidelobes],
  'stripmap-strip': [216, StripmapStrip],
  'choosing-an-imaging-mode': [236, ThreeModes],
  'stripmap-spotlight-wide-swath': [168, WatchingTime],
  'tops-sweep': [200, TopsSweep],
  'mode-sizes': [214, ModeSizes],
  'slc-grd-products-and-metadata': [262, OnePassTwoProducts],
  'granule-name': [250, GranuleName],
};
