import React from 'react';
import { equalDetour, fringePieces, fringeProfile, groundTime, seaEcho, speckleField } from '../labs/applications/earth-models.js';
import { AngleArc, Arrow, c, Curve, Dial, Dish, Dots, Element, FigurePlot, Fronts, Guide, ImageCells, imageGrey, Land, Line, Mark, noEcho, Note, Plane, radians, samples, Satellite, Span, spread, Tick, tone } from './parts-b.jsx';

const path = points => 'M' + points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
const Panel = ({ x, y, w, h, color = tone.frame, dash }) => <rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;
const Tree = ({ x, y, s = 1, color = tone.frame }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.8"><path d="M-3 0V-26H3V0Z" /><ellipse cx="0" cy="-46" rx="20" ry="24" /></g>;
const chop = (x, w, y, h) => path(samples(t => y - h * Math.sin(t * 40) * (0.6 + 0.4 * Math.sin(t * 13)), 0, 1, 120).map(([t, v]) => [x + t * w, v]));

function Pixels() {
  const rows = Array.from({ length: 7 }, (_, j) => Array.from({ length: 9 }, (_, i) => { const river = Math.abs(i - (2 + j * 0.75)) < 0.8; return river ? 0.04 : 0.3 + 0.5 * spread(63, 4)[j * 9 + i]; }));
  return <><Satellite x={62} y={34} s={0.8} /><Arrow x1={78} y1={54} x2={122} y2={104} color={tone.sent} width={2.6} /><path d="M52 112H188L160 178H24Z" fill={tone.frame} fillOpacity=".18" stroke={tone.frame} strokeWidth="1.6" /><path d="M84 112Q96 146 112 178" fill="none" stroke={tone.truth} strokeWidth="9" strokeOpacity=".5" /><Mark x={106} y={200}>ground with a river</Mark><Arrow x1={196} y1={104} x2={226} y2={104} color={c.ink} /><ImageCells x={238} y={36} w={16} rows={rows} /><Mark x={310} y={170}>image: river dark</Mark><Line d="M238 28H254M238 24V32M254 24V32" color={c.ink} width={1.4} /><Mark x={262} y={30} anchor="start">one pixel</Mark></>;
}

function SmoothRough() {
  const side = (x, rough) => <g><Element x={x + 18} y={44} /><Arrow x1={x + 28} y1={38} x2={x + 88} y2={112} color={tone.sent} width={2.8} />{rough ? <><Line d={chop(x + 4, 176, 124, 5)} color={tone.frame} width={2.4} /><Arrow x1={x + 74} y1={112} x2={x + 22} y2={50} color={tone.echo} width={2.8} /><Arrow x1={x + 100} y1={114} x2={x + 134} y2={74} color={tone.echo} width={1.7} /><Arrow x1={x + 94} y1={112} x2={x + 92} y2={68} color={tone.echo} width={1.7} /></> : <><Line d={`M${x + 4} 122H${x + 180}`} color={tone.truth} width={2.6} /><Arrow x1={x + 92} y1={116} x2={x + 152} y2={42} color={tone.echo} width={2.8} /></>}<rect x={x + 62} y={138} width="52" height="28" fill={imageGrey(rough ? 0.85 : 0.04)} stroke={tone.frame} strokeWidth="1.6" /><Mark x={x + 88} y={186}>{rough ? 'rough: bright' : 'smooth: dark'}</Mark></g>;
  return <>{side(8, false)}{side(206, true)}</>;
}

function SlantedPath() {
  const land = [[10, 176], [120, 176], [190, 96], [252, 176], [392, 176]];
  return <><Satellite x={36} y={30} s={0.8} /><Land points={land} base={198} /><Arrow x1={50} y1={46} x2={112} y2={166} color={tone.sent} width={2.6} /><Mark x={12} y={112} anchor="start">time gives</Mark><Mark x={12} y={129} anchor="start">this length</Mark><path d="M191 97L391 176H252Z" fill={noEcho} stroke={tone.frame} strokeWidth="1.6" /><Guide d="M54 42L391 176" color={tone.sent} /><Mark x={330} y={193}>hidden</Mark><circle cx={120} cy={176} r="6" fill={tone.echo} /><Guide d="M36 142V206" /><Line d="M36 206H120M36 201V211M120 201V211" color={tone.truth} width={2} /><Mark x={128} y={214} anchor="start" color={tone.truth}>a map needs this one</Mark></>;
}

function GroundCells() {
  const side = (x, deg, title) => { const s = Math.sin(radians(deg)); const co = Math.cos(radians(deg)); const step = 15 / s; const n = Math.floor(170 / step); return <g><Mark x={x + 88} y={20}>{title}</Mark><Line d={`M${x} 146H${x + 176}`} />{Array.from({ length: n + 1 }, (_, k) => { const at = x + 2 + k * step; return <Line key={k} d={`M${at} 146l${(40 * co).toFixed(1)} ${(-40 * s).toFixed(1)}`} color={tone.sent} width={1.6} />; }).slice(0, deg > 40 ? -1 : undefined)}<Arrow x1={x + 14} y1={34} x2={x + 14 + 42 * s} y2={34 + 42 * co} color={tone.sent} width={3} /><Line d={`M${x + 2 + 2 * step} 158H${x + 2 + 3 * step}M${x + 2 + 2 * step} 152V164M${x + 2 + 3 * step} 152V164`} color={tone.echo} width={2.4} /><Mark x={x + 2 + 2.5 * step} y={182}>{`${(1.5 / s).toFixed(1)} m`}</Mark></g>; };
  return <>{side(10, 20, '20° from vertical')}{side(212, 50, '50° from vertical')}<Note x={200} y={204}>both 1.5 m along the view</Note></>;
}

function Mountain() {
  // Near and far half-widths differ, so that only the named slope is steeper than the view 35° from vertical.
  const hill = (x, h, near, far, title, note, shadow, color) => { const top = [x + (near - far) / 2, 130 - h]; const [foot, end] = [top[0] - near, top[0] + far]; return <g><Land points={[[x - 58, 130], [foot, 130], top, [end, 130], [x + 58, 130]]} base={150} />{shadow && <path d={`M${top}L${end} 130H${top[0] + h * Math.tan(radians(35))}Z`} fill={noEcho} stroke={tone.frame} strokeWidth="1.8" strokeLinejoin="round" />}<Line d={`M${foot} 130L${top}`} color={color} width={5} /><Arrow x1={x - 62} y1={34} x2={x - 38} y2={68} color={tone.sent} width={2.4} /><Mark x={x} y={20}>{title}</Mark><Note x={x} y={174}>{note[0]}</Note><Note x={x} y={191}>{note[1]}</Note></g>; };
  return <>{hill(70, 26, 46, 46, 'foreshortening', ['near slope', 'too short'], false, tone.echo)}{hill(204, 48, 24, 52, 'layover', ['top comes', 'before the foot'], false, tone.fault)}{hill(334, 36, 54, 22, 'shadow', ['far slope', 'gets no wave'], true, tone.echo)}</>;
}

function Speckle() {
  const { one, averaged } = speckleField(); const shade = rows => rows.map(row => row.map(v => v * 0.38));
  return <><Mark x={98} y={20}>one look</Mark><ImageCells x={14} y={32} w={10.5} h={112 / 12} rows={shade(one)} /><Mark x={302} y={20}>16 pixels averaged</Mark><ImageCells x={218} y={32} w={42} h={112 / 3} rows={shade(averaged)} /><Note x={98} y={166}>the same field everywhere</Note><Note x={302} y={166}>smoother, with larger pixels</Note></>;
}

function ForestDepth() {
  return <><Line d="M10 160H392" width={2} />{[[66, 'X band', '3 cm', 74], [200, 'C band', '5.6 cm', 104], [334, 'L band', '24 cm', 152]].map(([x, name, size, end]) => <g key={name}>{[-32, 0, 32].map(d => <Tree key={d} x={x + d} y={160} s={1.18} color={tone.frame} />)}<Arrow x1={x - 22} y1={44} x2={x} y2={end} color={tone.sent} width={3.4} /><circle cx={x} cy={end} r="5" fill={tone.echo} /><Mark x={x} y={20}>{name}</Mark><Note x={x} y={37}>{size}</Note></g>)}<Mark x={66} y={184}>top</Mark><Mark x={200} y={184}>branches</Mark><Mark x={334} y={184}>trunks, ground</Mark></>;
}

function OneFringe() {
  return <FigurePlot x={58} y={34} w={318} h={150} xDomain={[0, 8.4]} yDomain={[-190, 300]} xTicks={[[0, '0'], [2.8, '2.8'], [5.6, '5.6'], [8.4, '8.4']]} yTicks={[[-180, '−180°'], [0, '0°'], [180, '180°']]} xLabel="Movement along the line of sight (cm)" yLabel="Phase">{(px, py) => <>{fringePieces(3).map(piece => <Curve key={piece[0][0]} points={piece} px={px} py={py} tone={tone.echo} width={3} />)}<Dots points={[0, 1, 2, 3].map(k => [px(k * 2.8), py(0)])} r={4.6} />{[0, 1, 2].map(k => <g key={k}><Span x1={px(k * 2.8) + 3} y1={py(222)} x2={px((k + 1) * 2.8) - 3} y2={py(222)} /><Mark x={px((k + 0.5) * 2.8)} y={py(246)}>{`fringe ${k + 1}`}</Mark></g>)}</>}</FigurePlot>;
}

function ThreeHeights() {
  return <><Satellite x={150} y={34} s={0.9} /><Line d={path(samples(x => 150 + 4 * Math.sin(x * 0.12), 60, 392, 120))} color={tone.truth} width={2.6} /><Guide d="M20 196H392" color={c.ink} width={1.8} dash="8 5" /><Mark x={296} y={214}>reference level</Mark><Span x1={92} y1={36} x2={92} y2={194} /><Mark x={84} y={116} anchor="end">H, orbit</Mark><Span x1={150} y1={50} x2={150} y2={146} color={tone.echo} width={2.4} /><Mark x={160} y={100} anchor="start" color={tone.echo}>R, measured</Mark><Span x1={250} y1={154} x2={250} y2={194} color={tone.truth} width={2.4} /><Mark x={262} y={179} anchor="start" color={tone.truth}>h, sea height</Mark></>;
}

function Corrections() {
  const rows = [['dry air', 230, 'about 2.3 m'], ['water vapour', 40, 'up to 0.4 m'], ['ionosphere', 20, 'up to 0.2 m'], ['waves', 10, 'about 0.1 m']];
  return <><Mark x={12} y={22} anchor="start">Range seems too long by</Mark>{rows.map(([name, w, text], k) => <g key={name}><Mark x={108} y={54 + k * 32} anchor="end">{name}</Mark><rect x={116} y={38 + k * 32} width={w * 0.72} height="22" fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.8" /><Mark x={124 + w * 0.72} y={54 + k * 32} anchor="start">{text}</Mark></g>)}<Line d="M116 30V168" width={1.6} /></>;
}

function LeadingEdge() {
  return <FigurePlot x={48} y={34} w={328} h={146} xDomain={[-22, 34]} yDomain={[0, 1.08]} xTicks={[[-20, '−20'], [0, '0'], [20, '20']]} yTicks={[[0.5, 'half'], [1, 'full']]} xLabel="Time (ns)" yLabel="Echo">{(px, py) => <><Curve points={samples(t => seaEcho(t, 1, 0), -22, 34, 160)} px={px} py={py} tone={tone.truth} dash="7 4" width={2.6} /><Curve points={samples(t => seaEcho(t, 8, 0), -22, 34, 160)} px={px} py={py} tone={tone.echo} width={2.8} /><Guide d={`M${px(0)} ${py(1.08)}V${py(0)}`} /><Dots points={[[px(0), py(0.5)]]} color={c.ink} r={5} /><Mark x={px(1.5)} y={py(0.42)} anchor="start">same middle: same range</Mark><Mark x={px(-9)} y={py(0.45)} anchor="end">8 m waves</Mark><Mark x={px(-3)} y={py(0.88)} anchor="end" color={tone.truth}>1 m waves</Mark></>}</FigurePlot>;
}

function AircraftHeights() {
  return <><Guide d="M10 178H392" color={tone.truth} width={2} dash="7 5" /><Mark x={18} y={196} anchor="start" color={tone.truth}>agreed pressure level</Mark><Land points={[[10, 166], [150, 162], [226, 104], [270, 98], [340, 150], [392, 154]]} base={178} /><Plane x={250} y={36} s={1} /><Span x1={226} y1={50} x2={226} y2={176} color={tone.truth} width={2.4} /><Span x1={262} y1={50} x2={262} y2={97} color={tone.echo} width={2.4} /><Mark x={216} y={80} anchor="end" color={tone.truth}>pressure height</Mark><Mark x={272} y={78} anchor="start" color={tone.echo}>radar height</Mark></>;
}

function BuriedBoundary() {
  return <><Land points={[[10, 44], [390, 44]]} base={116} color={tone.sent} fill={0.12} /><rect x={10} y={116} width="380" height="74" fill={tone.truth} fillOpacity=".2" /><Line d="M10 116H390" color={tone.truth} width={2.4} /><rect x={118} y={28} width="34" height="15" fill={c.ink} /><Mark x={135} y={20}>antenna</Mark><Arrow x1={128} y1={48} x2={128} y2={112} color={tone.sent} width={4} head={10} /><Arrow x1={146} y1={112} x2={146} y2={50} color={tone.echo} width={2.2} /><Arrow x1={128} y1={120} x2={128} y2={176} color={tone.sent} width={2.8} /><Mark x={160} y={86} anchor="start">part returns</Mark><Mark x={142} y={158} anchor="start">the rest goes on</Mark><Mark x={330} y={86}>dry sand</Mark><Mark x={330} y={158}>wet clay</Mark></>;
}

function SlowFast() {
  const side = (x, name, depth, text, color) => <g><Land points={[[x, 40], [x + 178, 40]]} base={196} color={color} fill={0.14} /><Mark x={x + 89} y={26}>{name}</Mark><Arrow x1={x + 60} y1={44} x2={x + 60} y2={36 + depth} color={tone.sent} width={2.6} /><Arrow x1={x + 74} y1={36 + depth} x2={x + 74} y2={46} color={tone.echo} width={2.6} /><Line d={`M${x + 24} ${40 + depth}H${x + 154}`} color={c.ink} width={3} /><Mark x={x + 88} y={34 + depth * 0.6} anchor="start">{text}</Mark></g>;
  return <>{side(12, 'fast, dry ground', 126, '1.5 m', tone.frame)}{side(210, 'slow, wet ground', 63, '0.75 m', tone.truth)}<Mark x={200} y={218}>the echo returns after 20 ns in both</Mark></>;
}

function Section() {
  const trace = k => { const t = 62 + Math.hypot(46, (k - 4) * 20) - 0; return path(samples(y => 40 + k * 40 + 11 * Math.exp(-(((y - t) / 5) ** 2)) * Math.cos((y - t) * 0.55) + 0.8 * Math.sin(y * 0.8 + k), 40, 184, 180).map(([y, x]) => [x, y])); };
  return <><Line d="M20 40H384" width={1.8} />{Array.from({ length: 9 }, (_, k) => <g key={k}><Line d={trace(k)} color={tone.echo} width={2} /></g>)}<rect x={26} y={24} width="28" height="13" fill={c.ink} /><Arrow x1={66} y1={30} x2={126} y2={30} color={c.ink} /><Mark x={136} y={34} anchor="start">Position on the line</Mark><Line d={path(Array.from({ length: 41 }, (_, i) => i / 5).map(k => [40 + k * 40, 62 + Math.hypot(46, (k - 4) * 20)]))} color={tone.truth} width={1.8} dash="5 4" /><Mark x={200} y={204}>Time runs down the page</Mark></>;
}

function Speeds() {
  return <><Mark x={12} y={22} anchor="start">Distance covered in 1 ns</Mark>{[['air', 30, '30 cm', tone.sent], ['dry sand', 15, '15 cm', tone.echo], ['concrete', 11, '10 to 12 cm', tone.echo], ['water', 3.3, '3.3 cm', tone.truth]].map(([name, cm, text, color], k) => <g key={name}><Mark x={88} y={54 + k * 34} anchor="end">{name}</Mark><rect x={98} y={37 + k * 34} width={cm * 7.6} height="24" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" /><Mark x={106 + cm * 7.6} y={54 + k * 34} anchor="start">{text}</Mark></g>)}<Line d="M98 30V172" width={1.6} /></>;
}

function PartReturns() {
  const item = (x, top, bottom, back, text, note) => <g><rect x={x} y={34} width="118" height="60" fill={tone.frame} fillOpacity=".08" /><rect x={x} y={94} width="118" height="54" fill={tone.frame} fillOpacity=".3" /><Line d={`M${x} 94H${x + 118}`} /><Mark x={x + 59} y={26}>{top}</Mark><Mark x={x + 59} y={134}>{bottom}</Mark><Arrow x1={x + 38} y1={38} x2={x + 38} y2={90} color={tone.sent} width={6} head={12} /><Arrow x1={x + 82} y1={90} x2={x + 82} y2={40} color={tone.echo} width={Math.max(1.4, back * 6)} head={Math.max(6, back * 12)} /><Mark x={x + 59} y={170}>{text}</Mark><Note x={x + 59} y={188}>{note}</Note></g>;
  return <>{item(8, 'air', 'dry sand', 0.33, '11% of power', 'turned over')}{item(141, 'sand', 'moist soil', 0.24, '6% of power', 'turned over')}{item(274, 'concrete', 'steel', 1, 'almost all', 'nothing below')}</>;
}

function DepthDetail() {
  return <><Land points={[[10, 40], [390, 40]]} base={196} fill={0.14} /><rect x={82} y={26} width="40" height="13" fill={c.ink} /><rect x={290} y={30} width="18" height="9" fill={c.ink} /><Mark x={102} y={18}>100 MHz</Mark><Mark x={299} y={18}>1.6 GHz</Mark><Fronts x={102} y={40} from={26} step={24} count={5} deg={90} half={34} /><Fronts x={299} y={40} from={8} step={5} count={8} deg={90} half={34} /><Mark x={102} y={188}>reaches metres</Mark><Mark x={299} y={108}>stops at about 0.4 m</Mark><circle cx={278} cy={66} r="3" fill={tone.echo} /><circle cx={299} cy={72} r="3" fill={tone.echo} /><circle cx={320} cy={66} r="3" fill={tone.echo} /><Mark x={299} y={128}>but shows thin bars</Mark></>;
}

function Arc() {
  const x = m => 200 + m * 150; const arc = samples(m => 134 + (groundTime(0.5, m, 9) - 0) * 3.1, -1, 1, 60).map(([m, v]) => [x(m), v]); const at = [-0.8, -0.4, 0, 0.4, 0.8];
  return <><Line d="M20 40H380" width={2} />{at.map(m => <g key={m}><rect x={x(m) - 9} y={28} width="18" height="11" fill={c.ink} /><Line d={`M${x(m)} 41L200 102`} color={tone.sent} width={1.8} /></g>)}<circle cx={200} cy={106} r="8" fill={c.plot} stroke={tone.echo} strokeWidth="3.4" /><Mark x={216} y={118} anchor="start">pipe</Mark><Mark x={14} y={22} anchor="start">antenna at five places</Mark><Line d="M20 134H380" width={1.6} /><Line d={path(arc)} color={tone.echo} width={2.8} /><Dots points={at.map(m => [x(m), 134 + groundTime(0.5, m, 9) * 3.1])} /><Mark x={200} y={156}>what the radar draws</Mark><Mark x={26} y={152} anchor="start">Time</Mark><Arrow x1={42} y1={158} x2={42} y2={196} color={c.ink} width={1.6} /></>;
}

function Checks() {
  return <>{[['survey', 'an arc in the picture', tone.echo], ['plans', 'a pipe is drawn nearby', tone.truth], ['test hole', 'the pipe is seen', tone.truth]].map(([a, b, color], k) => <g key={a}><Panel x={12} y={16 + k * 54} w={110} h={38} color={color} /><Mark x={67} y={40 + k * 54}>{a}</Mark><Mark x={138} y={40 + k * 54} anchor="start">{b}</Mark>{k < 2 && <Arrow x1={67} y1={56 + k * 54} x2={67} y2={68 + k * 54} color={tone.frame} head={6} />}</g>)}<Panel x={12} y={184} w={376} h={36} color={tone.fault} dash="6 4" /><Mark x={200} y={207}>before digging: ask the utility service</Mark></>;
}

function Focus() {
  const heads = [0, 1, 2, 3, 4]; return <><Mark x={60} y={20}>as received</Mark><Mark x={196} y={20}>lined up</Mark><Mark x={330} y={20}>added</Mark>{heads.map(k => <g key={k}><Dial x={60} y={48 + k * 34} r={14} deg={80 - ((k - 2) ** 2) * 46} /><Dial x={196} y={48 + k * 34} r={14} deg={0} /></g>)}<Arrow x1={92} y1={116} x2={160} y2={116} color={c.ink} /><Note x={126} y={136}>orbit,</Note><Note x={126} y={152}>times</Note><Arrow x1={226} y1={116} x2={258} y2={116} color={c.ink} /><Arrow x1={268} y1={116} x2={388} y2={116} color={tone.echo} width={4.4} head={11} /><Mark x={330} y={142}>one bright pixel</Mark></>;
}

function WhatIsKept() {
  const rows = [['raw data', [0, 1, 0, 0]], ['SLC', [1, 1, 1, 0]], ['GRD', [1, 1, 0, 0]], ['RTC', [1, 1, 0, 1]]]; const heads = [['a clear', 'image'], ['echo', 'strength'], ['phase of', 'a pixel'], ['terrain', 'corrected']];
  return <>{heads.map(([a, b], k) => <g key={a}><Note x={142 + k * 74} y={20}>{a}</Note><Note x={142 + k * 74} y={37}>{b}</Note></g>)}{rows.map(([name, has], j) => <g key={name}><Line d={`M10 ${48 + j * 34}H392`} color={c.grid} width={1} /><Mark x={12} y={70 + j * 34} anchor="start">{name}</Mark>{has.map((yes, k) => j === 0 && k === 1 ? <Note key={k} x={142 + k * 74} y={70 + j * 34}>unsorted</Note> : j === 0 && k === 2 ? <Note key={k} x={142 + k * 74} y={70 + j * 34}>unsorted</Note> : yes ? <Tick key={k} x={142 + k * 74} y={65 + j * 34} size={7} tone={tone.echo} /> : <Line key={k} d={`M${137 + k * 74} ${65 + j * 34}h10`} width={1.8} />)}</g>)}</>;
}

function ThreeWaysBack() {
  const bars = (x, co, cross) => <g><rect x={x - 26} y={186 - co} width="20" height={co} fill={tone.echo} fillOpacity=".6" /><rect x={x + 6} y={186 - cross} width="20" height={cross} fill={tone.truth} fillOpacity=".6" /><Line d={`M${x - 36} 186H${x + 36}`} width={1.4} /></g>;
  return <><Mark x={66} y={20}>smooth water</Mark><Mark x={200} y={20}>branches</Mark><Mark x={334} y={20}>water and trunk</Mark><Line d="M18 116H114M286 116H382" color={tone.truth} width={2.4} /><Line d="M152 116H248" /><Arrow x1={30} y1={48} x2={64} y2={112} color={tone.sent} width={2.4} /><Arrow x1={68} y1={112} x2={102} y2={48} color={tone.echo} width={2.4} /><Tree x={200} y={116} s={1.05} /><Arrow x1={158} y1={34} x2={188} y2={64} color={tone.sent} width={2.4} /><Line d="M190 66L212 58L204 78" color={tone.sent} width={2} /><Arrow x1={204} y1={78} x2={164} y2={58} color={tone.echo} width={2.4} /><Line d="M352 114V44" width={8} /><Line d="M292 58L330 112" color={tone.sent} width={2.4} /><Line d="M330 112L347 88" color={tone.sent} width={2.4} /><Arrow x1={347} y1={88} x2={310} y2={38} color={tone.echo} width={2.4} />
    {bars(66, 3, 2)}{bars(200, 26, 20)}{bars(334, 48, 7)}<rect x={64} y={200} width="13" height="13" fill={tone.echo} fillOpacity=".6" /><Mark x={84} y={212} anchor="start">same direction</Mark><rect x={220} y={200} width="13" height="13" fill={tone.truth} fillOpacity=".6" /><Mark x={240} y={212} anchor="start">crossed</Mark></>;
}

function TwoPasses() {
  return <><Satellite x={60} y={32} s={0.75} /><Mark x={92} y={26} anchor="start">pass 1 and, later, pass 2</Mark><Arrow x1={70} y1={48} x2={222} y2={126} color={tone.sent} width={2.4} /><Arrow x1={62} y1={50} x2={222} y2={164} color={tone.echo} width={2.4} /><Line d="M140 134H392" color={tone.sent} width={2.4} /><Line d="M140 134C190 134 200 172 260 172S330 134 392 134" color={tone.echo} width={2.4} dash="7 4" /><Mark x={284} y={124}>ground before</Mark><Mark x={264} y={194}>after sinking</Mark><Mark x={96} y={118} anchor="end">longer</Mark><Mark x={96} y={135} anchor="end">path</Mark></>;
}

function Agreement() {
  const cells = (x, turn, title, note) => <g><Mark x={x + 66} y={20}>{title}</Mark>{Array.from({ length: 9 }, (_, k) => <Dial key={k} x={x + 22 + (k % 3) * 44} y={54 + Math.floor(k / 3) * 44} r={18} deg={turn(k)} />)}<Mark x={x + 66} y={184}>{note}</Mark></g>;
  return <>{cells(30, k => 40 + (spread(9, 3)[k] - 0.5) * 36, 'rock', 'coherence near 1')}{cells(238, k => spread(9, 7)[k] * 360, 'water', 'coherence near 0')}</>;
}

function Staircase() {
  const rows = fringeProfile({ sunk: 90, gap: false }); const pieces = rows.reduce((list, p, k) => { if (k && Math.abs(p.phase - rows[k - 1].phase) > 180) list.push([]); list.at(-1).push([p.place, p.phase]); return list; }, [[]]);
  return <><FigurePlot x={58} y={34} w={318} h={76} xDomain={[0, 1]} yDomain={[-190, 190]} xTicks={[]} yTicks={[[-180, '−180°'], [180, '180°']]} yLabel="Phase measured">{(px, py) => pieces.map((piece, k) => <Curve key={k} points={piece} px={px} py={py} tone={tone.echo} width={2.6} />)}</FigurePlot><FigurePlot x={58} y={152} w={318} h={80} xDomain={[0, 1]} yDomain={[0, 84]} xTicks={[]} yTicks={[[0, '0'], [28, '28'], [56, '56'], [84, '84']]} xLabel="Place, left to right" yLabel="Turns added (mm)">{(px, py) => <Curve points={rows.map(p => [p.place, p.joined])} px={px} py={py} tone={tone.truth} width={2.8} />}</FigurePlot></>;
}

function OneView() {
  const s = Math.sin(radians(35)); const co = Math.cos(radians(35)); const at = [190, 108]; const L = 60; const tip = [at[0] + L * s, at[1] + L * co]; const down = [at[0], at[1] + L / co]; const side = [at[0] + L / s, at[1]];
  return <><Satellite x={134} y={28} s={0.75} /><Guide d={`M144 42L${at[0]} ${at[1]}`} color={tone.sent} width={2} /><Guide d={`M${down}L${tip}L${side}`} width={1.4} dash="3 3" /><circle cx={at[0]} cy={at[1]} r="6" fill={c.ink} /><Arrow x1={at[0]} y1={at[1]} x2={tip[0]} y2={tip[1]} color={tone.echo} width={4} head={10} /><Mark x={246} y={174} anchor="start" color={tone.echo}>measured part</Mark><Arrow x1={at[0]} y1={at[1]} x2={down[0]} y2={down[1]} color={tone.truth} width={2.6} /><Mark x={180} y={184} anchor="end" color={tone.truth}>straight down?</Mark><Arrow x1={at[0]} y1={at[1]} x2={side[0]} y2={side[1]} color={tone.truth} width={2.6} /><Mark x={302} y={113} anchor="start" color={tone.truth}>sideways?</Mark><Mark x={176} y={70} anchor="start">line of sight</Mark></>;
}

function Trend() {
  const wet = [0, -3, 1, 14, -2, 3, -4, 2, -11, 1]; const pts = wet.map((v, k) => [k * 0.4, k * 0.4 * 11 + v]);
  return <FigurePlot x={48} y={34} w={328} h={146} xDomain={[0, 4]} yDomain={[-6, 50]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 20, 40]} xLabel="Time (years)" yLabel="Away from radar (mm)">{(px, py) => <><Curve points={[[0, 0], [4, 44]]} px={px} py={py} tone={tone.truth} dash="7 4" width={2.4} /><Dots points={pts.map(([a, b]) => [px(a), py(b)])} r={5} /><Mark x={px(1.2)} y={py(35)}>wet air that day</Mark><Mark x={px(2.75)} y={py(12)} anchor="start" color={tone.truth}>11 mm per year</Mark></>}</FigurePlot>;
}

function Grid() {
  return <><rect x={48} y={24} width="236" height="140" fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.8" />{[0, 1, 2, 3, 4].map(k => <Line key={k} d={`M48 ${40 + k * 27}H284`} color={tone.sent} width={1.8} dash="6 4" />)}{[0, 1, 2, 3, 4, 5].map(k => <Line key={k} d={`M${68 + k * 39} 24V164`} color={tone.truth} width={1.8} dash="2 4" />)}<Line d="M190 24V164" color={tone.echo} width={5} /><Mark x={296} y={50} anchor="start" color={tone.sent}>lines along</Mark><Mark x={296} y={84} anchor="start" color={tone.truth}>lines across</Mark><Mark x={296} y={118} anchor="start" color={tone.echo}>a known pipe</Mark><Mark x={166} y={188}>bridge deck from above</Mark></>;
}

function KnownLayer() {
  return <><Land points={[[20, 46], [190, 46]]} base={128} fill={0.16} /><rect x={20} y={128} width="170" height="30" fill={tone.truth} fillOpacity=".25" /><Line d="M20 128H190" color={tone.truth} width={2.4} /><rect x={90} y={32} width="30" height="13" fill={c.ink} /><Arrow x1={98} y1={48} x2={98} y2={124} color={tone.sent} width={2.4} /><Arrow x1={112} y1={124} x2={112} y2={50} color={tone.echo} width={2.4} /><Mark x={50} y={92}>12 cm</Mark><Mark x={122} y={92} anchor="start">2.4 ns</Mark><Mark x={105} y={178}>known layer</Mark><Mark x={214} y={62} anchor="start">24 cm ÷ 2.4 ns</Mark><Mark x={214} y={86} anchor="start">= 10 cm per ns</Mark><Mark x={214} y={122} anchor="start" color={tone.echo}>permittivity about 9</Mark></>;
}

function FocusShapes() {
  const item = (x, title, bend, note) => <g><Mark x={x} y={20}>{title}</Mark><rect x={x - 58} y={32} width="116" height="90" fill={c.plot} stroke={tone.frame} strokeWidth="1.6" />{bend === 0 ? <circle cx={x} cy={76} r="6" fill={tone.echo} /> : <Line d={path(samples(t => 76 + bend * (t / 38) ** 2 * 22 - bend * 4, -38, 38, 30).map(([t, v]) => [x + t, v]))} color={tone.fault} width={4} />}<Mark x={x} y={144}>{note}</Mark></g>;
  return <>{item(70, 'speed too low', 1, 'frown')}{item(200, 'speed right', 0, 'point')}{item(330, 'speed too high', -1, 'smile')}</>;
}

function ThreeAnswers() {
  return <><rect x={14} y={24} width="220" height="140" fill={tone.echo} fillOpacity=".14" stroke={tone.frame} strokeWidth="1.8" /><path d="M150 24H234V104Q190 100 150 70Z" fill={tone.clutter} fillOpacity=".4" /><Line d="M150 24V70Q190 100 234 104" color={tone.clutter} width={1.8} dash="5 4" />{[[54, 60], [90, 126]].map(([x, y]) => <rect key={x} x={x - 13} y={y - 10} width="26" height="20" fill={tone.fault} fillOpacity=".6" stroke={tone.fault} strokeWidth="1.8" />)}{[[54, tone.fault, 'something found'], [92, tone.echo, 'inspected, nothing'], [130, tone.clutter, 'not inspected well']].map(([y, color, text]) => <g key={text}><rect x={250} y={y - 12} width="16" height="16" fill={color} fillOpacity={color === tone.echo ? 0.2 : 0.5} stroke={color} strokeWidth="1.6" /><Mark x={274} y={y + 1} anchor="start">{text}</Mark></g>)}<Mark x={124} y={186}>map of a bridge deck</Mark></>;
}

function TwoCopies() {
  return <><path d="M40 160V60M28 160L40 60L52 160M33 118H47" fill="none" stroke={tone.frame} strokeWidth="2.2" /><Fronts x={40} y={58} count={3} from={10} step={7} deg={-90} half={50} /><Mark x={56} y={180}>broadcast tower</Mark><Line d="M10 162H392" width={1.8} /><Element x={340} y={160} color={tone.echo} s={1.5} /><Mark x={340} y={180}>receiver</Mark><Arrow x1={56} y1={76} x2={318} y2={138} color={tone.truth} width={3} /><Mark x={160} y={128} color={tone.truth}>direct copy</Mark><Plane x={226} y={30} s={0.9} /><Line d="M54 62L204 36" color={tone.sent} width={2.2} /><Arrow x1={240} y1={44} x2={334} y2={126} color={tone.echo} width={2.2} /><Mark x={312} y={78} anchor="start">reflected</Mark><Mark x={312} y={95} anchor="start">copy</Mark></>;
}

function Ellipse() {
  const [cx, cy] = [200, 92]; const { a, b, focus } = equalDetour; const p = t => [cx + a * Math.cos(radians(t)), cy - b * Math.sin(radians(t))];
  return <><ellipse cx={cx} cy={cy} rx={a} ry={b} fill={tone.echo} fillOpacity=".07" stroke={tone.echo} strokeWidth="2.4" strokeDasharray="7 4" />{[118, 50].map((t, k) => <g key={t}><Line d={`M${cx - focus} ${cy}L${p(t)}L${cx + focus} ${cy}`} color={k ? tone.truth : tone.sent} width={2} dash={k ? '5 4' : undefined} /><circle cx={p(t)[0]} cy={p(t)[1]} r="7" fill={k ? tone.truth : tone.sent} /></g>)}<Element x={cx - focus} y={cy + 12} /><Element x={cx + focus} y={cy + 12} /><Mark x={cx - focus + 10} y={cy + 20} anchor="start">transmitter</Mark><Mark x={cx + focus - 10} y={cy + 20} anchor="end">receiver</Mark><Mark x={200} y={200}>both detours are equally long</Mark></>;
}

function NoDoppler() {
  return <><Element x={50} y={164} /><Element x={350} y={164} /><Mark x={50} y={184}>transmitter</Mark><Mark x={350} y={184}>receiver</Mark><Line d="M50 146L200 54" color={tone.sent} width={2.4} /><Line d="M200 54L350 146" color={tone.echo} width={2.4} /><Plane x={200} y={42} s={0.9} /><Arrow x1={234} y1={40} x2={290} y2={40} color={c.ink} width={2.8} /><Mark x={112} y={88} anchor="end">gets longer</Mark><Mark x={288} y={88} anchor="start">gets shorter</Mark><Mark x={200} y={136}>together: no change</Mark></>;
}

function Peaks() {
  const bump = (t, at, w, h) => h * Math.exp(-(((t - at) / w) ** 2)); const f = t => bump(t, 0, 0.9, 1) + bump(t, 3.2, 0.8, 0.2) + bump(t, 6, 0.8, 0.13) + bump(t, 11, 0.9, 0.34) + bump(t, 24, 0.9, 0.17) + 0.02 * (1 + Math.sin(t * 5));
  return <FigurePlot x={34} y={34} w={344} h={146} xDomain={[-3, 32]} yDomain={[0, 1.08]} xTicks={[0, 10, 20, 30]} yTicks={[]} xLabel="Extra time (µs)" yLabel="Match">{(px, py) => <><Curve points={samples(f, -3, 32, 400)} px={px} py={py} tone={tone.echo} width={2.6} /><Mark x={px(1.6)} y={py(0.92)} anchor="start" color={tone.truth}>direct signal</Mark><Mark x={px(4.6)} y={py(0.27)} color={tone.clutter}>side peaks</Mark><Mark x={px(12)} y={py(0.42)} anchor="start">hill</Mark><Mark x={px(24)} y={py(0.25)}>moving object</Mark></>}</FigurePlot>;
}

function Rock({ x, y, s = 1 }) { return <path transform={`translate(${x} ${y}) scale(${s})`} d="M-30 -8Q-26 -26 -4 -24Q18 -28 28 -10Q36 8 18 20Q-2 30 -20 18Q-36 8 -30 -8Z" fill={tone.frame} fillOpacity=".35" stroke={tone.frame} strokeWidth="1.8" />; }
function TwoMeasurements() {
  return <><Mark x={96} y={20}>telescope</Mark><Mark x={304} y={20}>radar</Mark>{spread(14, 2).map((v, k) => <circle key={k} cx={14 + v * 166} cy={34 + spread(14, 8)[k] * 74} r="1.7" fill={tone.clutter} />)}<Rock x={128} y={64} s={0.35} /><Line d="M40 164L122 74M40 164L70 62" color={tone.truth} width={2} dash="6 4" /><AngleArc cx={40} cy={164} r={56} startDeg={-73} endDeg={-48} color={tone.truth} /><Mark x={102} y={150} anchor="start" color={tone.truth}>direction</Mark><Rock x={352} y={64} s={0.5} /><Dish x={230} y={174} s={0.9} tilt={42} /><Span x1={250} y1={128} x2={334} y2={74} color={tone.echo} width={2.6} /><Mark x={278} y={92} anchor="end" color={tone.echo}>distance</Mark><Arrow x1={348} y1={88} x2={309} y2={113} color={c.ink} width={2.6} /><Mark x={390} y={140} anchor="end">closing speed</Mark></>;
}

function DelayDoppler() {
  const [x, y, r] = [100, 112, 64]; const at = (deg, k = 1) => [x + r * k * Math.sin(radians(deg)), y + r * k * Math.cos(radians(deg))];
  return <><Mark x={100} y={20}>seen from above</Mark><Mark x={302} y={20}>in the radar image</Mark><circle cx={x} cy={y} r={r} fill={tone.frame} fillOpacity=".2" stroke={tone.frame} strokeWidth="2" />{[38, 60, 80].map(d => <Guide key={d} d={`M${x - 84} ${y + d - 14}H${x + 84}`} color={tone.sent} width={1.2} />)}<circle cx={at(0)[0]} cy={at(0)[1]} r="6" fill={tone.sent} /><circle cx={at(50)[0]} cy={at(50)[1]} r="6" fill={tone.echo} /><circle cx={at(-50)[0]} cy={at(-50)[1]} r="6" fill={tone.truth} /><path d={`M${x + 22} ${y - 20}A30 30 0 1 0 ${x + 28} ${y + 8}`} fill="none" stroke={c.ink} strokeWidth="2" /><path d={`M${x + 28} ${y + 2}l5 9h-11Z`} fill={c.ink} /><Mark x={100} y={206}>radar is down here</Mark>
    <FigurePlot x={232} y={40} w={146} h={126} xDomain={[-1.15, 1.15]} yDomain={[1.05, -0.1]} xTicks={[]} yTicks={[]} xLabel="Closing speed" yLabel="">{(px, py) => <><Curve points={samples(v => 1 - Math.sqrt(1 - v * v), -1, 1, 100)} px={px} py={py} tone={tone.clutter} width={2.2} />{[[0, tone.sent], [-50, tone.echo], [50, tone.truth]].map(([d, color]) => <circle key={d} cx={px(Math.sin(radians(d)))} cy={py(1 - Math.cos(radians(d)))} r="6" fill={color} />)}</>}</FigurePlot><Mark x={226} y={62} anchor="end">near</Mark><Mark x={226} y={162} anchor="end">far</Mark></>;
}

function Turning() {
  return <FigurePlot x={58} y={34} w={318} h={140} xDomain={[-45, 45]} yDomain={[1050, -60]} xTicks={[[-40, '−40'], [0, '0'], [40, '40']]} yTicks={[[0, '0'], [500, '500'], [1000, '1,000']]} xLabel="Closing speed (cm/s)" yLabel="Distance behind the nearest point (m)">{(px, py) => <>{[[0, tone.echo], [60, tone.truth]].map(([lat, color]) => { const f = turn => { const [a, b] = [radians(lat), radians(turn)]; return [-43.6 * Math.cos(a) * Math.sin(b), 1000 * (1 - Math.cos(a) * Math.cos(b))]; }; return <g key={lat}><Curve points={samples(t => t, -88, 88, 80).map(([t]) => f(t))} px={px} py={py} tone={color} width={2.4} dash={lat ? '6 4' : undefined} /><Dots points={[-60, -30, 0, 30, 60].map(t => f(t)).map(([a, b]) => [px(a), py(b)])} color={color} /></g>; })}<Mark x={px(0)} y={py(270)}>spot on the equator</Mark><Mark x={px(0)} y={py(430)} color={tone.truth}>spot at 60° north</Mark></>}</FigurePlot>;
}

function ModelLoop() {
  const box = (x, y, text, color) => <g><Panel x={x} y={y} w={124} h={44} color={color} />{text.map((t, k) => <Mark key={t} x={x + 62} y={y + (text.length > 1 ? 19 : 27) + k * 16}>{t}</Mark>)}</g>;
  return <>{box(12, 24, ['guess of the shape', 'and rotation'], tone.truth)}{box(264, 24, ['images it', 'would give'], tone.truth)}{box(264, 124, ['images recorded'], tone.echo)}{box(12, 124, ['improve', 'the guess'], tone.frame)}<Arrow x1={142} y1={46} x2={258} y2={46} color={c.ink} /><Mark x={200} y={36}>calculate</Mark><Span x1={326} y1={72} x2={326} y2={120} /><Mark x={316} y={101} anchor="end">compare</Mark><Arrow x1={258} y1={146} x2={142} y2={146} color={c.ink} /><Mark x={200} y={166}>difference</Mark><Arrow x1={74} y1={120} x2={74} y2={72} color={c.ink} /></>;
}

export default {
  'surface-pixels': [208, Pixels],
  'surface-smooth-rough': [194, SmoothRough],
  'surface-slanted-path': [222, SlantedPath],
  'sar-ground-cells': [212, GroundCells],
  'sar-mountain': [200, Mountain],
  'sar-speckle': [176, Speckle],
  'sar-forest-depth': [194, ForestDepth],
  'sar-one-fringe': [234, OneFringe],
  'altimeter-three-heights': [222, ThreeHeights],
  'altimeter-corrections': [176, Corrections],
  'altimeter-leading-edge': [230, LeadingEdge],
  'altimeter-aircraft': [204, AircraftHeights],
  'buried-boundary': [196, BuriedBoundary],
  'buried-slow-or-fast': [226, SlowFast],
  'buried-section': [212, Section],
  'gpr-speeds': [180, Speeds],
  'gpr-part-returns': [198, PartReturns],
  'gpr-depth-or-detail': [204, DepthDetail],
  'gpr-arc': [206, Arc],
  'gpr-checks': [228, Checks],
  'products-focus': [206, Focus],
  'products-what-is-kept': [186, WhatIsKept],
  'polar-three-ways-back': [222, ThreeWaysBack],
  'insar-two-passes': [202, TwoPasses],
  'insar-agreement': [194, Agreement],
  'insar-staircase': [288, Staircase],
  'insar-one-view': [204, OneView],
  'insar-trend': [230, Trend],
  'survey-grid': [196, Grid],
  'survey-known-layer': [188, KnownLayer],
  'survey-focus': [154, FocusShapes],
  'survey-three-answers': [194, ThreeAnswers],
  'passive-two-copies': [190, TwoCopies],
  'passive-ellipse': [210, Ellipse],
  'passive-no-doppler': [194, NoDoppler],
  'passive-peaks': [230, Peaks],
  'planet-two-measurements': [184, TwoMeasurements],
  'planet-delay-doppler': [214, DelayDoppler],
  'planet-turning': [224, Turning],
  'planet-model-loop': [180, ModelLoop],
};
