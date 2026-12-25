import React from 'react';
import { cropReturn, FLOOD_HEIGHT, FLOOD_WIDTH, floodScene } from '../labs/models/scattering.js';
import { Arrow, c, CellMark, Curve, Dot, EchoPicture, FigurePlot, Guide, imageGrey, inDisplay, Land, Line, Mark, noEcho, Note, PhasePicture, samples, Span, spread, tone, Tree, } from './parts.jsx';

const noise = spread(900, 17); const bell = (x, y, s) => Math.exp(-(x * x + y * y) / (2 * s * s));
const grid = (n, f) => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, k) => f(k, r, noise[(r * n + k) % 900])));

function FourQuestions() {
  const n = 18; const cell = 4.7; const river = (k, r) => Math.abs(k - 9 - 3 * Math.sin(r / 4)); const x = k => 8 + k * 98;
  return <><EchoPicture x={x(0)} y={30} cell={cell} rows={grid(n, (k, r, u) => river(k, r) < 5 ? 0.05 + 0.08 * u : 0.4 + 0.35 * u)} /><PhasePicture x={x(1)} y={30} cell={cell} rows={grid(n, (k, r) => 11 * bell(k - 8.5, r - 8.5, 4.6))} /><EchoPicture x={x(2)} y={30} cell={cell} rows={grid(n, (k, r, u) => k < 9 ? 0.55 + 0.35 * u : 0.12 + 0.12 * u)} /><EchoPicture x={x(3)} y={30} cell={cell} rows={grid(n, (k, r, u) => (k % 6 === 0 || r % 6 === 0) ? 0.2 : 0.6 + 0.4 * u)} />
    {[['flood', 'low power'], ['ground motion', 'phase'], ['forest', 'VH power'], ['settlement', 'bright corners']].map(([a, b], k) => <g key={a}><Mark x={x(k) + 42} y={20}>{a}</Mark><Mark x={x(k) + 42} y={136}>{b}</Mark></g>)}</>;
}

function DatesAroundEvent() {
  const x = day => 30 + day * 11.4;
  return <><Line d="M24 92H384" width={2} /><rect x={x(12)} y={44} width={x(16) - x(12)} height={48} fill={tone.limit} fillOpacity=".28" /><Mark x={x(14)} y={34} color={tone.limit}>flood</Mark>{[0, 6, 18, 24, 30].map((d, k) => <g key={d}><Arrow x1={x(d)} y1={64} x2={x(d)} y2={90} color={k < 2 ? tone.echo : tone.second} width={2.6} /><Dot x={x(d)} y={92} color={k < 2 ? tone.echo : tone.second} open={k > 1} /></g>)}<Mark x={x(3)} y={118} color={tone.echo}>before</Mark><Mark x={x(24)} y={118} color={tone.second}>after</Mark><Span x1={x(6)} y1={136} x2={x(18)} y2={136} color={tone.total} /><Mark x={x(12)} y={156} color={tone.total}>closest pair around the event</Mark></>;
}

function CaseTimeline() {
  const x = day => 34 + (day - 29) * 13.2; // Day 29 is 29 April. Day 53 is 23 May.
  return <><Line d="M22 96H376" width={2} />{[[32, 32.8, 'flood'], [46, 47.8, 'flood']].map(([a, b, name]) => <g key={a}><rect x={x(a)} y={54} width={x(b) - x(a)} height={42} fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="1.6" /><Mark x={x((a + b) / 2)} y={46} color={tone.limit}>{name}</Mark></g>)}{[[29, '29 April', tone.echo], [41, '11 May', tone.frame], [53, '23 May', tone.echo]].map(([d, name, color]) => <g key={d}><Dot x={x(d)} y={96} color={color} r={6} open={d === 41} /><Mark x={x(d)} y={120}>{name}</Mark></g>)}<Mark x={x(32.4)} y={140}>2 May</Mark><Mark x={x(47)} y={140}>16–17 May</Mark><Span x1={x(29)} y1={160} x2={x(53)} y2={160} color={tone.total} /><Mark x={x(41)} y={180} color={tone.total}>24 days between the two images</Mark></>;
}

function FloodRule() {
  return <FigurePlot x={54} y={36} w={328} h={176} xDomain={[-26, 0]} yDomain={[-26, 0]} xTicks={[[-20, '−20'], [-10, '−10'], [0, '0']]} yTicks={[[-20, '−20'], [-17, '−17'], [-10, '−10'], [0, '0']]} xLabel="Before (dB)" yLabel="After (dB)">{(px, py) => <><path d={`M${px(-21)} ${py(-26)}L${px(-12)} ${py(-17)}L${px(0)} ${py(-17)}L${px(0)} ${py(-26)}Z`} fill={tone.second} fillOpacity=".2" /><Guide d={`M${px(-26)} ${py(-26)}L${px(0)} ${py(0)}`} /><Guide d={`M${px(-26)} ${py(-17)}H${px(0)}`} color={tone.limit} width={2} /><Guide d={`M${px(-21)} ${py(-26)}L${px(0)} ${py(-5)}`} color={tone.total} width={2} /><Dot x={px(-10)} y={py(-19)} color={tone.echo} r={6.5} /><Dot x={px(-20)} y={py(-21)} color={tone.frame} r={6.5} open /><Mark x={px(-9)} y={py(-22.6)} anchor="start" color={tone.second}>new water</Mark><Mark x={px(-9)} y={py(-19.4)} anchor="start" color={tone.echo}>dry to wet</Mark><Mark x={px(-25.6)} y={py(-19.2)} anchor="start">old water</Mark><Mark x={px(-13)} y={py(-7.4)} anchor="end">no change</Mark><Mark x={px(-0.4)} y={py(-13.4)} anchor="end" color={tone.total}>5 dB drop</Mark></>}</FigurePlot>;
}

function LookAlikes() {
  const y = 86; const cell = (k, title, grey, note, art) => <g transform={`translate(${k * 98} 0)`}><Mark x={52} y={20}>{title}</Mark><Land points={[[10, y], [94, y]]} base={y + 10} color={k < 2 ? tone.second : tone.frame} />{art}<rect x={30} y={108} width="44" height="26" fill={grey} stroke={c.axis} strokeWidth="1.4" /><Mark x={52} y={154}>{note}</Mark></g>;
  return <>{cell(0, 'windy water', imageGrey(0.6), 'missed', <><path d={'M' + samples(t => y - 5 * Math.sin(t * 1.4), 0, 27, 60).map(([t, v]) => `${(10 + t * 3.1).toFixed(1)} ${v.toFixed(1)}`).join('L')} fill="none" stroke={tone.second} strokeWidth="2" /><Arrow x1={54} y1={78} x2={34} y2={42} color={tone.echo} /></>)}{cell(1, 'flooded trees', imageGrey(0.9), 'missed', <>{[52, 78].map(x => <Tree key={x} x={x} y={y} h={52} />)}<Line d={`M18 40L38 ${y - 2}L48 62`} color={tone.sent} /><Arrow x1={48} y1={62} x2={35} y2={33} color={tone.echo} width={2.8} /></>)}{cell(2, 'smooth dry', imageGrey(0.12), 'false flood', <><Line d={`M22 42L50 ${y - 2}`} color={tone.sent} /><Arrow x1={50} y1={y - 2} x2={80} y2={42} color={tone.echo} /></>)}{cell(3, 'radar shadow', noEcho, 'false flood', <><path d={`M22 ${y}L46 40L58 ${y}Z`} fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="1.8" /><path d={`M46 40L58 ${y}H84Z`} fill={noEcho} /><Line d={`M36 28L84 ${y}`} color={tone.sent} width={1.6} /></>)}<Note x={200} y={176}>small box: how it looks in the radar image</Note></>;
}

function CanopyLevels() {
  const level = scale => x => 1 - Math.exp(-x / scale);
  return <><FigurePlot x={40} y={36} w={318} h={140} xDomain={[0, 10]} yDomain={[0, 1.1]} xTicks={[[0, 'bare'], [5, 'young'], [10, 'dense']]} yTicks={[]} xLabel="Forest" yLabel="VH return, no scale">{(px, py) => <><Curve points={samples(level(1.5), 0, 10)} px={px} py={py} tone={tone.sent} width={3} /><Curve points={samples(level(5), 0, 10)} px={px} py={py} tone={tone.second} width={3} dash="7 4" /><Mark x={px(3.4)} y={py(1.0)} color={tone.sent}>C-band levels off</Mark><Mark x={px(6)} y={py(0.42)} anchor="start" color={tone.second}>L-band keeps rising</Mark></>}</FigurePlot></>;
}

function CropYear() {
  const day = d => cropReturn({ day: d }); const parts = key => [samples(d => day(d)[key], 0, 159.9, 90), samples(d => day(d)[key], 160, 200, 12)];
  return <><FigurePlot x={48} y={52} w={334} h={134} xDomain={[0, 200]} yDomain={[0, 0.12]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 0.04, [0.1, '0.10']]} xLabel="Day" yLabel="">{(px, py) => <>{parts('vv').map((p, k) => <Curve key={k} points={p} px={px} py={py} tone={tone.echo} width={3} />)}{parts('vh').map((p, k) => <Curve key={k} points={p} px={px} py={py} tone={tone.second} dash="7 4" width={3} />)}<Guide d={`M${px(160)} ${py(0)}V${py(0.12)}`} color={tone.limit} width={2} /><Mark x={px(156)} y={py(0.07)} anchor="end" color={tone.limit}>harvest</Mark><Mark x={px(60)} y={py(0.107)} color={tone.echo}>VV</Mark><Mark x={px(86)} y={py(0.045)} color={tone.second}>VH</Mark></>}</FigurePlot><Mark x={18} y={20} anchor="start">Linear power</Mark>{[[50, 12], [70, 26], [110, 36], [140, 38]].map(([d, h]) => <Tree key={d} x={48 + d * 1.67} y={50} h={h} />)}</>;
}

function WholeFields() {
  const field = (x, held) => { const out = []; for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) { const test = held(r, k, noise[r * 8 + k]); out.push(<rect key={r + '-' + k} x={x + k * 19} y={30 + r * 16} width="19" height="16" fill={test ? tone.second : tone.echo} fillOpacity={test ? 0.7 : 0.22} stroke={c.grid} strokeWidth=".8" />); if (test) out.push(<circle key={`${r}.${k}`} cx={x + k * 19 + 9.5} cy={38 + r * 16} r="2.6" fill={c.ink} />); } return <g>{out}<path d={`M${x + 76} 30V158M${x} 94H${x + 152}`} stroke={c.ink} strokeWidth="2.6" /><rect x={x} y={30} width="152" height="128" fill="none" stroke={c.ink} strokeWidth="2.6" /></g>; };
  return <><Mark x={96} y={20}>cells picked anywhere</Mark>{field(20, (r, k, u) => u < 0.25)}<Mark x={300} y={20}>one whole field kept</Mark>{field(224, (r, k) => r > 3 && k > 3)}<Mark x={96} y={178} color={tone.fault}>neighbours give it away</Mark><Mark x={300} y={178} color={tone.echo}>a fair test</Mark><Note x={200} y={200}>dots: cells kept for testing</Note></>;
}

const texture = (r, k) => 0.12 + 0.8 * noise[(r * 31 + k * 7 + 400) % 900];
function PatchMoved() {
  const rows = shift => Array.from({ length: 9 }, (_, r) => Array.from({ length: 12 }, (_, k) => texture(r, k - shift)));
  return <>{[[20, 0, 'first image'], [212, 3, '12 days later']].map(([x, shift, name]) => <g key={x}><Mark x={x + 84} y={20}>{name}</Mark><EchoPicture x={x} y={30} cell={14} rows={rows(shift)} /><CellMark x={x} y={30} cell={14} row={2} col={2 + shift} rows={4} cols={4} tone={tone.sent} width={3.4} />{shift > 0 && <CellMark x={x} y={30} cell={14} row={2} col={2} rows={4} cols={4} tone={tone.limit} dash="5 4" width={2.4} />}</g>)}<Arrow x1={240} y1={170} x2={282} y2={170} color={tone.sent} width={3} /><Mark x={290} y={175} anchor="start" color={tone.sent}>3 cells = 60 m</Mark><Mark x={104} y={175}>the same texture</Mark></>;
}

function DomeFringes() {
  const n = 40; const cone = x => 118 - 64 * Math.exp(-((x / 52) ** 2));
  return <><Mark x={100} y={20}>the ground, from the side</Mark><Land points={samples(x => cone(x), -88, 88, 60).map(([x, y]) => [100 + x, y + 20])} base={152} /><Line d={'M' + samples(x => cone(x) + 20 - 15 * Math.exp(-((x / 40) ** 2)), -88, 88, 60).map(([x, y]) => `${(100 + x).toFixed(1)} ${y.toFixed(1)}`).join('L')} color={tone.second} dash="6 4" /><Mark x={100} y={174} color={tone.second}>dashed: raised later</Mark><Mark x={300} y={20}>fringes, from above</Mark><PhasePicture x={240} y={32} cell={3} rows={grid(n, (k, r) => -13 * bell(k - 19.5, r - 19.5, 8.5))} /><Mark x={300} y={174}>two rings: two half-waves</Mark></>;
}

function TideLine() {
  const y = x => 60 + (x - 60) * 0.3;
  return <><Land points={[[20, 48], [380, 156]]} base={168} /><Line d={`M150 87H384`} color={tone.second} width={2.4} /><Line d={`M260 120H384`} color={tone.echo} width={2.4} dash="7 4" /><Dot x={150} y={87} color={tone.second} /><Dot x={260} y={120} color={tone.echo} /><Mark x={384} y={78} anchor="end" color={tone.second}>evening, high tide</Mark><Mark x={384} y={112} anchor="end" color={tone.echo}>morning, low tide</Mark><Guide d="M150 87V190M260 120V190" /><Span x1={150} y1={188} x2={260} y2={188} color={tone.total} /><Mark x={205} y={208} color={tone.total}>30 m, and no land lost</Mark><Mark x={30} y={34} anchor="start">shore</Mark></>;
}

function QuakeMaps() {
  const n = 34; const fault = (k, r) => r - 17 + (k - 17) * 0.3; const slip = (k, r) => { const d = fault(k, r); return Math.sign(d) * 11 * Math.exp(-Math.abs(d) / 7) * Math.exp(-(((k - 17) / 14) ** 2)); }; const town = (k, r) => (k - 24) ** 2 + (r - 24) ** 2 < 26;
  return <><Mark x={96} y={20}>phase</Mark><PhasePicture x={28} y={30} cell={4} rows={grid(n, slip)} /><Mark x={304} y={20}>coherence</Mark><EchoPicture x={236} y={30} cell={4} rows={grid(n, (k, r, u) => town(k, r) ? 0.12 + 0.2 * u : 0.72 + 0.24 * u)} /><Line d={`M28 ${30 + 4 * (17 + 5.1)}L164 ${30 + 4 * (17 - 4.8)}`} color={c.ink} dash="3 5" /><circle cx={236 + 98} cy={30 + 98} r="24" fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={96} y={186}>ground moved along a fault</Mark><Mark x={304} y={186}>light = agrees</Mark><Mark x={304} y={204} color={tone.limit}>circle: agreement lost</Mark></>;
}

function TwoPairs() {
  const x = d => 40 + d * 6.4; const row = (y, a, b, name, color, dash) => <g><Line d={`M${x(a)} ${y}H${x(b)}`} color={color} width={3} dash={dash} /><Dot x={x(a)} y={y} color={color} /><Dot x={x(b)} y={y} color={color} /><Mark x={x((a + b) / 2)} y={y - 12} color={color}>{name}</Mark></g>;
  return <><rect x={x(36)} y={24} width={x(39) - x(36)} height={104} fill={tone.limit} fillOpacity=".3" /><Mark x={x(37.5)} y={18} color={tone.limit}>flood</Mark>{row(62, 0, 24, 'pair before: 24 days', tone.second, '7 4')}{row(108, 24, 48, 'pair across: 24 days', tone.echo)}<Mark x={200} y={156} color={tone.total}>change = across − before</Mark></>;
}

function MixedCell() {
  const cell = 46;
  return <><rect x={14} y={16} width={cell * 8} height={cell * 3} fill={tone.frame} fillOpacity=".1" />{Array.from({ length: 24 }, (_, k) => <rect key={k} x={14 + (k % 8) * cell} y={16 + Math.floor(k / 8) * cell} width={cell} height={cell} fill="none" stroke={c.grid} strokeWidth="1.4" />)}<path d="M14 118L382 46M14 128L382 56" stroke={c.ink} strokeWidth="3" />{Array.from({ length: 19 }, (_, k) => <path key={k} d={`M${22 + k * 19.6} ${112 - k * 3.84}l3 16`} stroke={tone.frame} strokeWidth="2.4" />)}{[[60, 40], [120, 124], [250, 120], [330, 122], [180, 36]].map(([x, y]) => <Tree key={x} x={x} y={y + 10} h={28} />)}<Tree x={167} y={83} h={18} /><CellMark x={14} y={16} cell={cell} row={1} col={3} tone={tone.sent} width={4} /><Mark x={200} y={178} color={tone.sent}>one cell holds rail, soil and plants</Mark></>;
}

const paired = floodScene({ wind: 0, vegetation: 0.35, cloud: 45, night: false, threshold: -17 });
function SameSceneTwice() {
  const rows = f => Array.from({ length: FLOOD_HEIGHT }, (_, r) => Array.from({ length: FLOOD_WIDTH }, (_, k) => f(paired.values[r * FLOOD_WIDTH + k]))); const radar = rows(v => v.shadow ? 0 : inDisplay(v.afterDb, -30, 2)); const s = 2.8;
  const colours = new Map(); paired.values.forEach(v => { const name = `rgb(${v.optical.join(' ')})`; colours.set(name, (colours.get(name) ?? '') + `M${(212 + v.x * s).toFixed(1)} ${(30 + v.y * s).toFixed(1)}h${s}v${s}h${-s}z`); });
  return <><Mark x={98} y={20}>radar</Mark><EchoPicture x={8} y={30} cell={s} rows={radar} /><Mark x={302} y={20}>optical, part cloudy</Mark>{[...colours].map(([name, d]) => <path key={name} d={d} fill={name} shapeRendering="crispEdges" />)}<rect x={212} y={30} width={64 * s} height={48 * s} fill="none" stroke={c.axis} strokeWidth="1.4" /><Mark x={98} y={186}>dark water, bright town</Mark><Mark x={302} y={186}>blue water, grey-white cloud</Mark></>;
}

function JointCells() {
  const s = 17; const state = n => n < 65 ? 'both' : n < 90 ? 'cloud' : n < 95 ? 'neither' : 'shadow'; const look = { both: [tone.echo, 0.3], cloud: [c.muted, 0.35], shadow: [tone.fault, 0.3], neither: [c.ink, 0.6] };
  return <>{Array.from({ length: 100 }, (_, n) => { const [fill, opacity] = look[state(n)]; const [x, y] = [18 + (n % 10) * s, 14 + Math.floor(n / 10) * s]; return <g key={n}><rect x={x} y={y} width={s} height={s} fill={fill} fillOpacity={opacity} stroke={c.grid} strokeWidth="1" />{state(n) === 'both' && n < 52 && <circle cx={x + s / 2} cy={y + s / 2} r="3" fill={tone.echo} />}</g>; })}
    {[['both', '65: both sensors see it'], ['cloud', '25: cloud only'], ['shadow', '5: shadow only'], ['neither', '5: neither sees it']].map(([key, text], k) => <g key={key}><rect x={206} y={18 + k * 28} width="16" height="16" fill={look[key][0]} fillOpacity={look[key][1]} stroke={c.axis} strokeWidth="1.2" /><Mark x={230} y={31 + k * 28} anchor="start">{text}</Mark></g>)}<Dot x={214} y={138} r={3.4} color={tone.echo} /><Mark x={230} y={143} anchor="start">52 dots: they agree</Mark><Mark x={206} y={172} anchor="start" color={tone.total}>52 ÷ 65 = 80%</Mark></>;
}

export default {
  'matching-sar-to-the-question': [146, FourQuestions],
  'dates-around-event': [166, DatesAroundEvent],
  'flood-mapping-with-sentinel-1': [190, CaseTimeline],
  'flood-rule': [260, FloodRule],
  'look-alikes': [184, LookAlikes],
  'forests-agriculture-and-land-cover': [224, CanopyLevels],
  'crop-year': [234, CropYear],
  'whole-fields': [208, WholeFields],
  'ice-geology-and-coastal-change': [186, PatchMoved],
  'dome-fringes': [184, DomeFringes],
  'tide-line': [218, TideLine],
  'disasters-and-infrastructure': [212, QuakeMaps],
  'two-pairs': [166, TwoPairs],
  'mixed-cell': [188, MixedCell],
  'sar-and-optical-together': [194, SameSceneTwice],
  'joint-cells': [194, JointCells],
};
