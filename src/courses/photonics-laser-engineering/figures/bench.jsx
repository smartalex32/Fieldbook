import React from 'react';
import { airyAngleMrad, airyBrightness, gaussianBeam, slitBrightness, surfaceRay } from '../labs/models.js';
import { AngleArc, Area, Arrow, Beam, c, Curve, Detector, Dot, FieldArrow, FigurePlot, Glass, Guide, Label, Lens, Line, linePath, Mark, Mirror, Note, Picture, Ray, samples, show, Span, Strip, tone } from './parts.jsx';

const radians = degrees => degrees * Math.PI / 180;

function LensAndMirror() {
  return <><Lens x={76} y={74} h={92} />{[-28, 0, 28].map(dy => <g key={dy}><Ray points={[[12, 74 + dy], [76, 74 + dy]]} /><Line d={`M76 ${74 + dy}L178 ${74 - dy * 0.275}`} color={tone.light} width={2.4} /></g>)}<Dot x={156} y={74} r={4} color={tone.limit} /><Mark x={156} y={100} color={tone.limit}>focus</Mark><Mark x={76} y={144}>a lens bends rays</Mark>
    <Mirror x={318} y={74} h={92} turn={45} /><Ray points={[[226, 74], [318, 74], [318, 16]]} /><Guide d="M318 74L262 18" /><Mark x={272} y={48} anchor="end">normal</Mark><Mark x={318} y={144}>a mirror turns them back</Mark><Line d="M200 12V150" color={c.grid} width={1.4} /></>;
}

function BenchOverview() {
  const [y, spot] = [92, 326];
  return <><Line d="M8 92H392" color={c.grid} width={1.4} dash="4 5" />{[-46, -24, 24, 46].map(dy => <Ray key={dy} points={Math.abs(dy) > 30 ? [[12, y + dy], [92, y + dy]] : [[12, y + dy], [184, y + dy]]} color={Math.abs(dy) > 30 ? tone.fault : tone.light} dash={Math.abs(dy) > 30 ? '6 4' : undefined} />)}
    <Line d={`M96 ${y - 62}V${y - 32}M96 ${y + 32}V${y + 62}`} width={7} /><Lens x={184} y={y} h={92} />{[-24, 24].map(dy => <Line key={dy} d={`M184 ${y + dy}L${spot} ${y}`} color={tone.light} width={2.4} />)}<Detector x={spot} y={y} h={76} />
    <Mark x={96} y={20}>stop</Mark><Mark x={184} y={34}>lens</Mark><Mark x={326} y={34}>detector</Mark><Mark x={8} y={172} anchor="start" color={tone.fault}>dashed: blocked</Mark><path d={`M${spot - 34} 174` + samples(t => Math.exp(-(((t - 0.5) / 0.16) ** 2)), 0, 1, 40).map(([t, v]) => `L${(spot - 34 + 68 * t).toFixed(1)} ${(174 - 30 * v).toFixed(1)}`).join('') + 'Z'} fill={tone.total} fillOpacity=".25" stroke={tone.total} strokeWidth="2.2" /><Mark x={284} y={166} anchor="end" color={tone.total}>spot profile, enlarged</Mark></>;
}

const [air, glass] = [1, 1.5];
function RayAtSurface() {
  const [x, y] = [196, 104];
  const { transmittedDeg } = surfaceRay(air, glass, 30);
  const out = (angle, length, down = 1, right = 1) => [x + right * length * Math.sin(radians(angle)), y + down * length * Math.cos(radians(angle))];
  return <><Glass x={8} y={y} w={384} h={98} /><Guide d={`M${x} 20V198`} /><Mark x={x} y={14}>normal</Mark><Ray points={[out(30, 98, -1, -1), [x, y]]} width={3} /><Ray points={[[x, y], out(30, 98, -1, 1)]} color={tone.second} dash="6 4" /><Ray points={[[x, y], out(transmittedDeg, 98)]} width={3} />
    <AngleArc cx={x} cy={y} r={42} startDeg={-120} endDeg={-90} color={tone.limit} /><Label x={x - 22} y={y - 50} size={13} tone={tone.limit}>30°</Label><AngleArc cx={x} cy={y} r={42} startDeg={90 - transmittedDeg} endDeg={90} color={tone.limit} /><Label x={x + 14} y={y + 60} size={13} tone={tone.limit} anchor="start">19.5°</Label>
    <Mark x={14} y={92} anchor="start">air, index 1.00</Mark><Mark x={14} y={126} anchor="start">glass, index 1.50</Mark><Mark x={120} y={36} anchor="end">ray in</Mark><Mark x={258} y={36} anchor="start" color={tone.second}>reflected, 30°</Mark><Mark x={246} y={184} anchor="start">transmitted</Mark></>;
}

function CrestsAtSurface() {
  const y = 100;
  const { transmittedDeg } = surfaceRay(air, glass, 30);
  const [inside, outside] = [radians(transmittedDeg), radians(30)];
  return <><Glass x={8} y={y} w={384} h={92} />{[-2, -1, 0, 1, 2].map(k => { const x = 190 + 56 * k; return <g key={k}><Line d={`M${x} ${y}L${x + 88 * Math.cos(outside)} ${y - 88 * Math.sin(outside)}M${x} ${y}L${x - 72 * Math.cos(inside)} ${y + 72 * Math.sin(inside)}`} color={tone.light} width={2.4} /><Dot x={x} y={y} r={4} color={tone.limit} /></g>; })}
    <Arrow x1={138} y1={22} x2={172} y2={22 + 34 / Math.tan(outside)} color={tone.light} width={3} head={10} /><Arrow x1={276} y1={132} x2={276 + 50 * Math.tan(inside)} y2={182} color={tone.light} width={3} head={10} /><Mark x={14} y={24} anchor="start">air: crests far apart</Mark><Mark x={310} y={184} anchor="start">glass: closer</Mark><Note x={200} y={214}>dots: each crest is unbroken where it meets the surface</Note></>;
}

function CriticalAngle() {
  const y = 86;
  const rays = [[84, 30, 'part gets out'], [210, 41.8, 'along the surface'], [334, 50, 'none gets out']];
  return <><Glass x={8} y={y} w={384} h={92} /><Mark x={14} y={22} anchor="start">air</Mark><Mark x={14} y={168} anchor="start">glass</Mark><rect x="288" y={y - 9} width="92" height="9" fill={tone.light} fillOpacity=".3" />{rays.map(([x, angle, text]) => { const { transmittedDeg } = surfaceRay(glass, air, angle); const deep = Math.min(62, 50 / Math.tan(radians(angle))); const dx = deep * Math.tan(radians(angle)); return <g key={x}><Guide d={`M${x} ${y - 46}V${y + 62}`} /><Ray points={[[x - dx, y + deep], [x, y]]} width={3} />
    {angle < 41 && <Ray points={[[x, y], [x + 52 * Math.tan(radians(transmittedDeg)), y - 52]]} />}{angle === 41.8 && <Arrow x1={x} y1={y - 2} x2={x + 66} y2={y - 2} color={tone.light} width={2.6} />}<Ray points={[[x, y], [x + dx, y + deep]]} color={tone.second} dash="6 4" width={angle > 41 ? 3 : 1.8} /><Label x={x - 6} y={y + 40} size={13} tone={tone.limit} anchor="end" mono>{angle + '°'}</Label><Mark x={x + (angle < 41 ? -4 : 0)} y={198}>{text}</Mark></g>; })}<Mark x={384} y={66} anchor="end">edge field</Mark></>;
}

function WindowReflection() {
  const row = (y, name, index, share) => { const h = 46; return <g><Mark x={14} y={y - 12} anchor="start">{name}</Mark><rect x="200" y={y} width="186" height={h + 22} fill={tone.glass} fillOpacity=".2" stroke={tone.glass} strokeWidth="1.8" /><Label x={378} y={y + h + 14} size={13} anchor="end">glass, 1.50</Label><path d={`M14 ${y}H200V${y + h}H14Z`} fill={tone.light} fillOpacity=".32" /><path d={`M200 ${y}H352L366 ${y + h / 2}L352 ${y + h}H200Z`} fill={tone.light} fillOpacity=".32" /><Mark x={104} y={y + 28}>100 in</Mark><Mark x={276} y={y + 28}>{show(100 - 100 * share, 1) + ' on'}</Mark>
    <path d={`M200 ${y + h + 10}H34`} stroke={tone.second} strokeWidth={Math.max(0.6, h * share)} /><Arrow x1={40} y1={y + h + 10} x2={24} y2={y + h + 10} color={tone.second} width={0.1} head={9} /><Label x={110} y={y + h + 28} size={13} tone={tone.second}>{show(100 * share, 1) + ' back'}</Label></g>; };
  return <>{row(32, 'from air, 1.00', 1, 0.04)}{row(146, 'from liquid, 1.40', 1.4, (0.1 / 2.9) ** 2)}<Note x={200} y={248}>band thickness follows the power</Note></>;
}

function SmallOpening() {
  const row = (y, gap, ring, text) => { const [stop, screen] = [96, 300]; const scale = ring / 1.22; const reach = ring * 1.45; return <g><Mark x={12} y={y - 51} anchor="start">{text}</Mark>{[28, 44, 60, 76].map(x => <Line key={x} d={`M${x} ${y - 36}V${y + 36}`} color={tone.light} width={1.8} />)}<Line d={`M${stop} ${y - 44}V${y - gap / 2}M${stop} ${y + gap / 2}V${y + 44}`} width={6} />
    <path d={`M${stop} ${y - gap / 2}L${screen} ${y - ring}V${y + ring}L${stop} ${y + gap / 2}Z`} fill={tone.light} fillOpacity=".16" /><Line d={`M${stop} ${y - gap / 2}L${screen} ${y - ring}M${stop} ${y + gap / 2}L${screen} ${y + ring}`} color={tone.light} width={1.8} dash="6 4" /><Line d={`M${screen} ${y - reach}V${y + reach}`} width={2} /><path d={'M' + samples(t => t, -reach, reach, 120).map(([dy]) => `${(screen + 62 * airyBrightness(dy / scale)).toFixed(1)} ${(y + dy).toFixed(1)}`).join('L')} fill="none" stroke={tone.total} strokeWidth="2.6" strokeLinejoin="round" /></g>; };
  return <>{row(66, 44, 30, 'wide opening: narrow spread')}{row(208, 22, 60, 'half as wide: twice the spread')}<Mark x={376} y={138} anchor="end" color={tone.total}>brightness</Mark><Note x={12} y={296} anchor="start">dashed lines lead to the first dark ring, angles enlarged</Note></>;
}

function NearAndFar() {
  const views = [[10, 'close by'], [2, 'farther'], [0.2, 'far away']];
  return <>{views.map(([number, name], k) => { const x = 32 + k * 126; return <g key={name}><Mark x={x + 54} y={18}>{name}</Mark><FigurePlot x={x} y={32} w={108} h={96} xDomain={[-4, 4]} yDomain={[0, 1.6]} xTicks={[-2, 0, 2]} yTicks={k ? [] : [0, 1]}>{(px, py) => <><rect x={px(-1)} y={py(1.6)} width={px(1) - px(-1)} height={py(0) - py(1.6)} fill={tone.frame} fillOpacity=".18" /><Curve points={samples(at => slitBrightness(at, number), -4, 4, 200)} px={px} py={py} tone={tone.light} width={2.2} /></>}</FigurePlot></g>; })}<Mark x={206} y={170}>position across the screen (half-widths of the slit)</Mark><Note x={206} y={192}>shaded: the slit’s own width</Note></>;
}

const airyRows = Array.from({ length: 49 }, (_, r) => Array.from({ length: 49 }, (_, k) => airyBrightness(Math.hypot(r - 24, k - 24) / 8.2) ** 0.35));
function AiryPattern() {
  return <><Picture x={10} y={30} cell={3} rows={airyRows} max={1} /><Mark x={84} y={20}>seen face on</Mark><circle cx={83.5} cy={103.5} r={1.22 * 8.2 * 3} fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="4 4" /><Note x={84} y={196}>rings brightened to show</Note>
    <FigurePlot x={194} y={34} w={190} h={126} xDomain={[-2.8, 2.8]} yDomain={[0, 1.05]} xTicks={[[-1.22, '−1.22'], 0, [1.22, '1.22']]} yTicks={[]} xLabel="angle ÷ (λ/D)">{(px, py) => <><Curve points={samples(airyBrightness, -2.8, 2.8, 140)} px={px} py={py} tone={tone.total} /><Guide d={`M${px(-1.22)} ${py(0)}V${py(0.5)}M${px(1.22)} ${py(0)}V${py(0.5)}`} color={tone.limit} width={2} /><Mark x={px(1.3)} y={py(0.55)} anchor="start" color={tone.limit}>dark ring</Mark></>}</FigurePlot><Mark x={290} y={20}>brightness across it</Mark></>;
}

const profile = r => Math.exp(-2 * (r / 0.5) ** 2);
function GaussianProfile() {
  return <><FigurePlot x={40} y={34} w={340} h={132} xDomain={[-1.2, 1.2]} yDomain={[0, 1]} xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={[[0.135, '13.5%'], [1, '100%']].map(([v, t]) => [v, t.replace('%', '')])} xLabel="Distance from the centre (mm)" yLabel="Brightness (%)">{(px, py) => <><Area points={samples(profile, -1.2, 1.2, 100)} px={px} py={py} tone={tone.light} /><Curve points={samples(profile, -1.2, 1.2, 100)} px={px} py={py} tone={tone.light} /><Guide d={`M${px(-0.5)} ${py(0)}V${py(0.74)}M${px(0.5)} ${py(0)}V${py(0.74)}`} color={tone.limit} width={2} /><Span x1={px(0)} x2={px(0.5)} y1={py(0.3)} y2={py(0.3)} color={tone.limit} /><Mark x={px(0.56)} y={py(0.32)} anchor="start" color={tone.limit}>radius 0.50 mm</Mark><Mark x={px(0.56)} y={py(0.74)} anchor="start">diameter</Mark><Mark x={px(0.56)} y={py(0.6)} anchor="start">1.00 mm</Mark></>}</FigurePlot><Strip x={40} y={216} w={340} h={26} value={t => profile(2.4 * (t - 0.5))} cells={120} /></>;
}

const bench = z => gaussianBeam(632.8, 0.5, z);
function BeamWaist() {
  const { rayleighM } = bench(0);
  return <FigurePlot x={48} y={34} w={330} h={150} xDomain={[-2.6, 2.6]} yDomain={[-1.4, 1.4]} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-1, 0, 1]} xLabel="Distance from the waist (m)" yLabel="Distance off axis (mm)">{(px, py) => { const radius = z => bench(z).radiusMm; const upper = samples(radius, -2.6, 2.6, 80); const lower = upper.map(([z, r]) => [z, -r]); return <><path d={linePath([...upper, ...lower.toReversed()], px, py) + 'Z'} fill={tone.light} fillOpacity=".18" /><Curve points={upper} px={px} py={py} tone={tone.light} /><Curve points={lower} px={px} py={py} tone={tone.light} /><Span x1={px(0)} x2={px(0)} y1={py(0)} y2={py(0.5)} color={tone.limit} /><Mark x={px(-0.08)} y={py(0.72)} color={tone.limit}>waist 0.50</Mark><Guide d={`M${px(rayleighM)} ${py(1.35)}V${py(-1.35)}`} color={tone.total} width={2} /><Span x1={px(rayleighM)} x2={px(rayleighM)} y1={py(0)} y2={py(radius(rayleighM))} color={tone.total} /><Mark x={px(rayleighM) + 7} y={py(0.1)} anchor="start" color={tone.total}>0.71</Mark><Mark x={px(rayleighM) + 7} y={py(-1.15)} anchor="start" color={tone.total}>1.24 m</Mark></>; }}</FigurePlot>;
}

function BeamFronts() {
  const [zero, y, w0, zr] = [170, 116, 30, 56];
  const width = z => w0 * Math.hypot(1, z / zr);
  const front = z => { const w = width(z); const bend = z ? 1 / (2 * (z + zr * zr / z)) : 0; return 'M' + samples(r => z - r * r * bend, -w, w, 24).map(([r, at]) => `${(zero + at).toFixed(1)} ${(y + r).toFixed(1)}`).join('L'); };
  return <><Beam x1={20} x2={352} y={y} radius={t => width(20 + 332 * t - zero)} fill={0.12} /><Line d="M10 116H392" color={c.grid} width={1.4} dash="4 5" />{[-130, -90, -48, 0, 48, 90, 130, 170].map(z => <Line key={z} d={front(z)} color={z ? tone.second : tone.limit} width={2.4} />)}<Arrow x1={360} y1={y} x2={392} y2={y} color={tone.light} width={3} /><Mark x={zero} y={22} color={tone.limit}>flat at the waist</Mark><Guide d={`M${zero} 28V${y - w0 - 3}`} color={tone.limit} /><Mark x={62} y={230} color={tone.second}>closing in</Mark><Mark x={286} y={230} color={tone.second}>spreading, curved outward</Mark></>;
}

function ThinLens() {
  const [x, y, s] = [200, 92, 1.5];
  const at = mm => x + mm * s;
  const h = 40;
  return <><Line d={`M10 ${y}H390`} color={c.grid} width={1.6} /><Lens x={x} y={y} h={128} /><Arrow x1={at(-100)} y1={y} x2={at(-100)} y2={y - h} color={c.ink} width={3.4} head={10} /><Arrow x1={at(100)} y1={y} x2={at(100)} y2={y + h} color={tone.total} width={3.4} head={10} />
    <Ray points={[[at(-100), y - h], [x, y - h], [at(100), y + h]]} /><Ray points={[[at(-100), y - h], [at(100), y + h]]} color={tone.second} dash="7 4" /><Ray points={[[at(-100), y - h], [x, y + h], [at(100), y + h]]} color={tone.light} />
    {[-50, 50].map(mm => <g key={mm}><Dot x={at(mm)} y={y} r={4} color={tone.limit} /><Mark x={at(mm) + (mm < 0 ? -26 : 26)} y={y + (mm < 0 ? 19 : -9)} color={tone.limit}>focus</Mark></g>)}<Mark x={at(-100)} y={y - h - 12}>object</Mark><Mark x={at(100)} y={y + h + 20} color={tone.total}>image</Mark><Span x1={at(-100)} x2={x} y1={176} y2={176} /><Span x1={x} x2={at(100)} y1={176} y2={176} /><Mark x={at(-50)} y={196}>100 mm</Mark><Mark x={at(50)} y={196}>100 mm</Mark></>;
}

const spot = (mm) => { const ring = airyAngleMrad(550, mm) * 50; return r => airyBrightness(1.22 * r / ring); };
function SpotSize() {
  return <><FigurePlot x={20} y={48} w={360} h={124} xDomain={[-22, 22]} yDomain={[0, 1.05]} xTicks={[-20, -10, 0, 10, 20]} xLabel="Distance across the focal plane (µm)">{(px, py) => <><Curve points={samples(spot(5), -22, 22, 160)} px={px} py={py} tone={tone.light} /><Curve points={samples(spot(2.5), -22, 22, 160)} px={px} py={py} tone={tone.second} dash="7 4" /><Guide d={`M${px(6.71)} ${py(0)}V${py(0.62)}M${px(13.42)} ${py(0)}V${py(0.3)}`} color={tone.limit} width={2} /><Mark x={px(7.4)} y={py(0.64)} anchor="start" color={tone.limit}>6.71 µm</Mark><Mark x={px(12.2)} y={py(0.35)} anchor="start" color={tone.limit}>13.4 µm</Mark></>}</FigurePlot><Mark x={20} y={20} anchor="start">5.0 mm opening, solid</Mark><Mark x={20} y={39} anchor="start" color={tone.second}>2.5 mm opening, dashed</Mark></>;
}

function Defocus() {
  const bundle = (y, sensor, ends) => <><Lens x={70} y={y} h={88} />{ends.map(([dy, focus]) => <g key={dy}><Line d={`M14 ${y + dy}H70L${sensor} ${y + dy * (1 - (sensor - 70) / (focus - 70))}`} color={Math.abs(dy) > 30 ? tone.light : tone.second} width={2} dash={Math.abs(dy) > 30 ? undefined : '6 4'} /></g>)}<Line d={`M${sensor} ${y - 40}V${y + 40}`} color={tone.reading} width={4} /></>;
  const same = focus => [[-36, focus], [-18, focus], [18, focus], [36, focus]];
  return <><g><Mark x={14} y={20} anchor="start">sensor behind the focus: every point blurs</Mark>{bundle(74, 290, same(230))}<Line d="M230 38V110" color={tone.limit} dash="5 4" /><Mark x={230} y={134} color={tone.limit}>true focus</Mark><Span x1={302} x2={302} y1={74 - 13.5} y2={74 + 13.5} color={tone.fault} /><Mark x={312} y={79} anchor="start" color={tone.fault}>blur</Mark></g>
    <g><Mark x={14} y={166} anchor="start">edge rays focus nearer: no plane is sharp</Mark>{bundle(222, 260, [[-36, 190], [-18, 260], [18, 260], [36, 190]])}<Mark x={164} y={286}>edge focus</Mark><Mark x={272} y={286}>middle focus</Mark><Dot x={190} y={222} r={4} color={tone.limit} /><Dot x={260} y={222} r={4} color={tone.limit} /><Mark x={272} y={226} anchor="start" color={tone.fault}>halo of blur</Mark></g></>;
}

export default {
  'lens-and-mirror': [158, LensAndMirror],
  'bench-overview': [186, BenchOverview],
  'refraction-and-rays': [210, RayAtSurface],
  'crests-at-surface': [224, CrestsAtSurface],
  'critical-angle': [210, CriticalAngle],
  'window-reflection': [258, WindowReflection],
  'diffraction-and-divergence': [308, SmallOpening],
  'near-and-far': [204, NearAndFar],
  'airy-pattern': [210, AiryPattern],
  'gaussian-beams': [250, GaussianProfile],
  'beam-waist': [230, BeamWaist],
  'beam-fronts': [244, BeamFronts],
  'focus-and-resolution': [208, ThinLens],
  'spot-size': [222, SpotSize],
  'defocus': [296, Defocus],
};
