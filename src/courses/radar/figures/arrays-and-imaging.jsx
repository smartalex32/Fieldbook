import React from 'react';
import { arrayPower, groundClosing, lineArray, nulledResponse, rangeHistory, slantPosition, toDb, virtualPositions } from '../labs/applications/array-models.js';
import { Area, Arrow, Block, c, Cells, Curve, Dial, Dots, Element, FigurePlot, Fronts, Guide, Label, Land, Line, Mark, Note, Plane, PlaneTop, radians, samples, Span, spread, tone } from './parts-b.jsx';

const wave = (x, w, y, height, phase, cycles = 2) => 'M' + samples(t => y - height * Math.sin(2 * Math.PI * (cycles * t) + phase), 0, 1, 60).map(([t, v]) => `${(x + t * w).toFixed(1)} ${v.toFixed(1)}`).join('L');

function SlantedCrest() {
  const xs = [44, 92, 140, 188];
  const slope = Math.tan(radians(30));
  return <>
    {[0, 34, 68].map((back, k) => { const at = x => 122 - back / Math.cos(radians(30)) + (x - 188) * slope; const x0 = Math.max(12, 188 + (14 - 122 + back / Math.cos(radians(30))) / slope); return <Line key={k} d={`M${x0} ${at(x0)}L214 ${at(214)}`} color={tone.echo} width={k ? 1.8 : 3} />; })}
    <Arrow x1={226} y1={22} x2={206} y2={56} color={tone.echo} width={2.6} />
    {xs.map((x, k) => <g key={x}><Element x={x} y={150} /><Mark x={x} y={169}>{k + 1}</Mark></g>)}
    <Note x={116} y={194}>crest reaches 4 first, 1 last</Note>
    {xs.map((x, k) => { const y = 44 + k * 34; const at = 268 + (188 - x) / 48 * 26; return <g key={x}><Line d={`M246 ${y}H384`} width={1.4} /><Line d={`M${at - 9} ${y}Q${at} ${y - 38} ${at + 9} ${y}`} color={tone.echo} width={2.6} /><Mark x={236} y={y + 4}>{k + 1}</Mark></g>; })}
    <Guide d="M268 146V26M294 112V26M320 78V26M346 44V26" /><Mark x={314} y={18}>equal steps in time</Mark><Note x={314} y={172}>time at each element</Note>
  </>;
}

function ShiftAndAdd() {
  const phases = [0, 90, 180, 270].map(radians);
  return <>
    <Mark x={98} y={18}>as received</Mark><Mark x={302} y={18}>after shifting each one</Mark>
    {phases.map((phase, k) => <g key={k}><Mark x={12} y={48 + k * 30}>{k + 1}</Mark><Line d={wave(26, 144, 44 + k * 30, 10, phase)} color={tone.echo} width={2} /><Line d={wave(230, 144, 44 + k * 30, 10, 0)} color={tone.echo} width={2} /></g>)}
    <Arrow x1={180} y1={88} x2={220} y2={88} color={tone.sent} width={2.6} />
    <Line d="M20 156H176M224 156H380" width={1.4} />
    <Line d="M26 200H170" color={tone.fault} width={3} /><Line d={wave(230, 144, 200, 36, 0)} color={tone.echo} width={3} />
    <Mark x={98} y={186} color={tone.fault}>sum: nothing left</Mark><Mark x={302} y={256}>sum: four times one wave</Mark>
  </>;
}

function ChannelCalibration() {
  const truth = Array.from({ length: 8 }, (_, k) => [k + 1, 20 * k]);
  return <FigurePlot x={52} y={34} w={326} h={148} xDomain={[0.5, 8.5]} yDomain={[0, 160]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[[0, '0°'], [60, '60°'], [120, '120°']]} xLabel="Channel" yLabel="Phase of one wave">{(px, py) => <>
    <Curve points={truth} px={px} py={py} tone={tone.truth} dash="7 5" /><Dots points={truth.filter(([k]) => k !== 5).map(([k, v]) => [px(k), py(v)])} />
    <Arrow x1={px(5)} y1={py(134)} x2={px(5)} y2={py(88)} color={tone.sent} width={2.4} /><Dots points={[[px(5), py(140)]]} color={tone.fault} r={5} /><Dots points={[[px(5), py(80)]]} open />
    <Mark x={px(5) - 10} y={py(140) + 5} anchor="end" color={tone.fault}>long cable adds 60°</Mark><Mark x={px(5) + 12} y={py(62)} anchor="start">after calibration</Mark></>}</FigurePlot>;
}

const eight = lineArray(8);
const beams = [[-30, tone.echo, undefined], [0, tone.truth, '8 4'], [30, tone.sent, '3 4']];

function ManyBeams() {
  return <>
    {eight.map((x, k) => <g key={k}><Element x={67 + k * 38} y={36} /><Line d={`M${67 + k * 38} 36V50`} width={1.8} /><rect x={52 + k * 38} y={50} width={30} height={22} fill={tone.echo} fillOpacity=".18" stroke={tone.echo} strokeWidth="1.8" /><Mark x={67 + k * 38} y={66}>I, Q</Mark></g>)}
    <Note x={200} y={92}>one snapshot, stored once, weighted three ways</Note>
    <FigurePlot x={52} y={132} w={326} h={120} xDomain={[-60, 60]} yDomain={[0, 1]} xTicks={[[-60, '−60°'], [-30, '−30°'], [0, '0°'], [30, '30°'], [60, '60°']]} yTicks={[0, 0.5, 1]} xLabel="Look direction" yLabel="Response (power)">{(px, py) => beams.map(([steer, color, dash]) => <Curve key={steer} points={samples(a => arrayPower(eight, a, steer), -60, 60, 160)} px={px} py={py} tone={color} dash={dash} />)}</FigurePlot>
  </>;
}

function NullCost() {
  return <FigurePlot x={52} y={36} w={326} h={168} xDomain={[-45, 45]} yDomain={[-40, 0]} xTicks={[[-45, '−45°'], [-30, '−30°'], [-15, '−15°'], [0, '0°'], [15, '15°'], [30, '30°'], [45, '45°']]} yTicks={[[-40, '−40'], [-20, '−20'], [0, '0']]} xLabel="Direction" yLabel="Response (dB)">{(px, py) => <>
    <Curve points={samples(a => toDb(arrayPower(eight, a)), -45, 45, 240)} px={px} py={py} tone={tone.truth} dash="6 5" width={2} />
    <Curve points={samples(a => toDb(nulledResponse(eight, a, 6) ** 2), -45, 45, 360)} px={px} py={py} tone={tone.echo} width={2.8} />
    <Guide d={`M${px(6)} ${py(0)}V${py(-40)}`} color={tone.fault} width={2} /><Mark x={px(6) + 6} y={py(-37)} anchor="start" color={tone.fault}>beacon</Mark></>}</FigurePlot>;
}

function DwellBudget() {
  const scan = (y, dwells) => { let x = 24; return dwells.map((seconds, k) => { const left = x; x += seconds * 22; const storm = k === 4; return <Block key={k} x={left} y={y} w={seconds * 22} h={30} color={storm ? tone.echo : tone.sent} opacity={storm ? 0.5 : 0.16} text={seconds > 1 ? `${seconds} s` : undefined} />; }); };
  return <>
    <Mark x={24} y={24} anchor="start">Fixed scan: every sector gets 2 s</Mark>{scan(34, Array(8).fill(2))}
    <Mark x={24} y={98} anchor="start">Adaptive scan: the storm sector gets 9 s</Mark>{scan(108, [1, 1, 1, 1, 9, 1, 1, 1])}
    <Mark x={57} y={158}>1 s each</Mark><Mark x={343} y={158}>1 s each</Mark>
    <Line d="M24 176H376M24 170V182M376 170V182" width={1.8} /><Note x={200} y={196}>the same 16 s for eight sectors</Note>
  </>;
}

function MovingGround() {
  const at = [200, 150];
  const looks = [[0, 116], [60, 128], [90, 142], [180, 70]];
  return <>
    <PlaneTop x={at[0]} y={at[1]} s={1.1} />
    {looks.map(([look, reach]) => {
      const a = radians(look); const gx = at[0] + reach * Math.sin(a); const gy = at[1] - reach * Math.cos(a); const v = groundClosing(60, look); const size = v * 0.72;
      return <g key={look}><Guide d={`M${at[0] + 26 * Math.sin(a)} ${at[1] - 26 * Math.cos(a)}L${gx} ${gy}`} color={tone.sent} width={1.8} />{Math.abs(v) > 1 && <Arrow x1={gx} y1={gy} x2={gx - size * Math.sin(a)} y2={gy + size * Math.cos(a)} color={tone.echo} width={4} head={10} />}<rect x={gx - 5} y={gy - 5} width="10" height="10" fill={tone.clutter} /></g>;
    })}
    <Mark x={214} y={40} anchor="start">ahead: +60 m/s</Mark><Mark x={322} y={76} anchor="start">+30 m/s</Mark><Note x={322} y={93} anchor="start">at 60°</Note>
    <Mark x={350} y={140}>0 m/s</Mark><Note x={342} y={174}>square to the side</Note><Mark x={214} y={226} anchor="start">behind: −60 m/s</Mark>
    <Arrow x1={96} y1={178} x2={96} y2={128} color={tone.frame} width={2.6} /><Mark x={96} y={198}>aircraft flies</Mark><Mark x={96} y={215}>at 60 m/s</Mark>
  </>;
}

function MatchedViews() {
  const row = (y, x, name) => <g><Mark x={14} y={y + 5} anchor="start">{name}</Mark><rect x={x - 12} y={y - 9} width="144" height="18" rx="4" fill={tone.frame} fillOpacity=".2" stroke={tone.frame} strokeWidth="1.8" /><circle cx={x + 6} cy={y} r="6" fill={c.plot} stroke={tone.echo} strokeWidth="2.6" /><circle cx={x + 114} cy={y} r="6" fill={tone.echo} stroke={tone.echo} strokeWidth="2.6" /></g>;
  return <>
    {row(48, 92, 'pulse 1')}{row(112, 200, 'pulse 2')}
    <Mark x={98} y={26}>rear</Mark><Mark x={206} y={26}>front</Mark><Guide d="M206 58V184" color={tone.truth} width={2} />
    <Mark x={268} y={82} anchor="start">10 ms later</Mark><Arrow x1={256} y1={64} x2={256} y2={92} color={tone.frame} />
    <Arrow x1={218} y1={150} x2={326} y2={150} color={tone.frame} width={2.4} /><Mark x={272} y={142}>60 m/s</Mark>
    <rect x={201} y={184} width="10" height="10" fill={tone.clutter} /><Note x={196} y={194} anchor="end">same still ground</Note><Note x={218} y={194} anchor="start">same viewpoint</Note><Span x1={98} y1={72} x2={206} y2={72} color={c.muted} /><Mark x={152} y={88}>0.6 m</Mark>
  </>;
}

function AngleSpeedRidge() {
  return <FigurePlot x={52} y={34} w={314} h={172} xDomain={[0, 180]} yDomain={[-75, 75]} xTicks={[[0, 'ahead'], [90, 'side'], [180, 'behind']]} yTicks={[[-60, '−60'], [0, '0'], [60, '60']]} xLabel="Look direction" yLabel="Closing speed (m/s)">{(px, py) => <>
    <Area points={[...samples(a => groundClosing(60, a) + 7, 0, 180), ...samples(a => groundClosing(60, a) - 7, 0, 180).reverse()]} px={px} py={py} base={0} tone={tone.clutter} opacity={0} />
    <Curve points={samples(a => groundClosing(60, a), 0, 180)} px={px} py={py} tone={tone.clutter} width={13} /><Dots points={[[px(120), py(25)]]} r={6.5} />
    <Guide d={`M${px(65.4)} ${py(25)}H${px(114)}`} /><Mark x={px(120) + 13} y={py(25) + 5} anchor="start">a boat</Mark><Mark x={px(24)} y={py(4)} color={tone.clutter}>still ground</Mark></>}</FigurePlot>;
}

const perWave = 88;
function VirtualRow() {
  const receive = [0, 0.5, 1, 1.5]; const x = at => 46 + at * perWave;
  const first = virtualPositions([0], receive); const second = virtualPositions([2], receive);
  return <>
    <Mark x={10} y={22} anchor="start">2 transmitters</Mark>{[0, 2].map(t => <g key={t}><Element x={x(t)} y={58} color={tone.sent} /><Mark x={x(t) + 14} y={52} anchor="start" color={tone.sent}>{t ? 'T2 at 2λ' : 'T1 at 0'}</Mark></g>)}
    <Mark x={10} y={88} anchor="start">4 receivers</Mark>{receive.map((r, k) => <g key={r}><Element x={x(r)} y={124} color={tone.echo} /><Mark x={x(r)} y={142}>{`R${k + 1}`}</Mark></g>)}
    <Line d="M10 156H390" width={1.2} /><Mark x={10} y={176} anchor="start">8 virtual positions</Mark>
    <Dots points={first.map(([at]) => [x(at), 200])} r={7} color={tone.truth} /><Dots points={second.map(([at]) => [x(at), 200])} r={7} color={tone.truth} open />
    {[...first, ...second].map(([at]) => <Mark key={at} x={x(at)} y={226}>{at}</Mark>)}
    <Line d={`M${x(0) - 6} 236V242H${x(1.5) + 6}V236M${x(2) - 6} 236V242H${x(3.5) + 6}V236`} width={1.6} /><Note x={x(0.75)} y={260}>pairs with T1</Note><Note x={x(2.75)} y={260}>pairs with T2</Note>
  </>;
}

function GapPattern() {
  const at = shift => { const all = virtualPositions([0, shift], [0, 0.5, 1, 1.5]).map(([x]) => x); const mid = all.reduce((sum, x) => sum + x, 0) / all.length; return all.map(x => x - mid); };
  return <FigurePlot x={52} y={36} w={326} h={168} xDomain={[-60, 60]} yDomain={[-30, 0]} xTicks={[[-60, '−60°'], [-30, '−30°'], [0, '0°'], [30, '30°'], [60, '60°']]} yTicks={[[-30, '−30'], [-20, '−20'], [-10, '−10'], [0, '0']]} xLabel="Direction" yLabel="Response (dB)">{(px, py) => <>
    <Curve points={samples(a => toDb(arrayPower(at(2), a), -30), -60, 60, 240)} px={px} py={py} tone={tone.truth} dash="6 5" width={2} /><Curve points={samples(a => toDb(arrayPower(at(3), a), -30), -60, 60, 240)} px={px} py={py} tone={tone.fault} width={2.6} /></>}</FigurePlot>;
}

function MultistaticCrossing() {
  const s = 24; const x = km => 134 + km * s; const y = km => 176 - km * s;
  const arc = (centre, a, b) => 'M' + samples(t => t, 0, 180, 70).map(([d]) => `${x(centre + a * Math.cos(radians(d))).toFixed(1)} ${y(b * Math.sin(radians(d))).toFixed(1)}`).join('L');
  const cell = [5.8, Math.sqrt(7.2 ** 2 - 5.8 ** 2)]; const near = Math.hypot(cell[0] - 2, cell[1]); const a2 = (7.2 + near) / 2;
  return <>
    <Line d="M8 176H392" width={1.6} /><Line d={arc(4, 6, Math.sqrt(20))} color={tone.echo} width={2.6} /><Line d={arc(1, a2, Math.sqrt(a2 ** 2 - 1))} color={tone.truth} dash="8 4" width={2.2} />
    <Guide d={`M${x(0)} ${y(0)}L${x(cell[0])} ${y(cell[1])}`} color={tone.sent} width={2} /><Guide d={`M${x(cell[0])} ${y(cell[1])}L${x(8)} ${y(0)}`} color={tone.echo} width={2} />
    <circle cx={x(cell[0])} cy={y(cell[1])} r="7" fill={tone.echo} stroke={c.plot} strokeWidth="2" /><Mark x={x(cell[0]) + 14} y={y(cell[1]) - 8} anchor="start">rain cell</Mark>
    <Mark x={x(2.2)} y={y(2.7)}>7.2 km</Mark><Mark x={x(6.6)} y={y(1.6)} anchor="end">4.8 km</Mark>
    {[[0, 'transmitter', tone.sent], [2, '', tone.truth], [8, 'receiver A', tone.echo]].map(([at, name, color]) => <g key={at}><path d={`M${x(at)} ${y(0) - 9}l8 14h-16Z`} fill={color} />{name && <Mark x={x(at)} y={198}>{name}</Mark>}</g>)}<Mark x={x(2) + 14} y={y(0) - 8} anchor="start" color={tone.truth}>B</Mark>
  </>;
}

function SyntheticAperture() {
  const px = u => 116 + u * 2.9; const point = [116, 210];
  return <>
    <Line d="M22 48H210" width={1.4} dash="5 4" />{[-30, -20, -10, 0, 10, 20, 30].map(u => <g key={u}><Guide d={`M${px(u)} 48L${point[0]} ${point[1]}`} color={tone.echo} width={1.2} dash="3 4" /><circle cx={px(u)} cy={48} r="4.5" fill={tone.sent} /></g>)}
    <Plane x={px(30) - 2} y={24} s={0.8} /><circle cx={point[0]} cy={point[1]} r="6" fill={tone.echo} /><Mark x={116} y={234}>one point on the ground</Mark><Span x1={px(-30)} y1={66} x2={px(30)} y2={66} color={c.muted} /><Mark x={116} y={84}>60 m</Mark><Mark x={164} y={156} anchor="start">3 km</Mark>
    <FigurePlot x={262} y={48} w={122} h={128} xDomain={[-30, 30]} yDomain={[0, 16]} xTicks={[[-30, '−30'], [0, '0'], [30, '30']]} yTicks={[0, 5, 10, 15]} xLabel="Place on path (m)" yLabel="Extra range (cm)">{(gx, gy) => <Curve points={samples(u => 100 * rangeHistory(3000, u), -30, 30)} px={gx} py={gy} tone={tone.echo} width={3} />}</FigurePlot>
  </>;
}

function TwoResolutions() {
  const cell = (x, slant, cross, title, setup) => { const s = 58; const w = cross * s; const h = slant * s; const y = 82; return <g><Mark x={x} y={20}>{title}</Mark><Note x={x} y={37}>{setup[0]}</Note><Note x={x} y={53}>{setup[1]}</Note><rect x={x - w / 2} y={y} width={w} height={h} fill={tone.echo} fillOpacity=".3" stroke={tone.echo} strokeWidth="2.2" /><Mark x={x} y={y - 7}>{`${cross} m`}</Mark><Mark x={x - w / 2 - 5} y={y + h / 2 + 5} anchor="end">{`${slant} m`}</Mark></g>; };
  return <>{cell(84, 0.75, 0.75, 'Both', ['200 MHz', '60 m path'])}{cell(212, 1.5, 0.75, 'Less bandwidth', ['100 MHz', '60 m path'])}{cell(336, 0.75, 1.5, 'Shorter path', ['200 MHz', '30 m path'])}
    <Arrow x1={20} y1={150} x2={20} y2={186} color={tone.sent} /><Note x={30} y={173} anchor="start">away from the radar</Note><Arrow x1={20} y1={204} x2={56} y2={204} color={tone.sent} /><Note x={64} y={208} anchor="start">along the track</Note></>;
}

function PathError() {
  const items = [[62, 0, 0, tone.echo], [200, 3.75, 90, tone.fault], [338, 7.5, 180, tone.fault]];
  return <>{items.map(([x, mm, deg, color]) => <g key={mm}><Guide d={`M${x - 46} 44H${x + 46}`} /><Line d={`M${x - 46} 44Q${x} ${44 + mm * 5.4} ${x + 46} 44`} color={color} width={2.6} /><Mark x={x} y={26}>{mm ? `${mm} mm off` : 'true path'}</Mark><Dial x={x} y={122} r={30} deg={deg} color={color} /><Mark x={x} y={174}>{`phase ${deg}°`}</Mark></g>)}<Note x={200} y={200}>wavelength 30 mm; path errors drawn much larger than life</Note></>;
}

function LayoverShadow() {
  const i = 40; const ground = 150; const A = [130, 0]; const B = [193, 90]; const C = [235, 0]; const shadowEnd = 193 + 90 * Math.tan(radians(i));
  const strip = ([x, h]) => 34 + slantPosition(x, h, i) * 1.45; const a = strip(A); const b = strip(B); const e = strip([shadowEnd, 0]); const start = strip([26, 0]); const end = strip([372, 0]);
  return <>
    <Land points={[[10, ground], [A[0], ground], [B[0], ground - B[1]], [C[0], ground], [390, ground]]} base={ground + 16} />
    <path d={`M${B[0]} ${ground - B[1]}L${C[0]} ${ground}H${shadowEnd}Z`} fill={c.ink} fillOpacity=".45" /><Guide d={`M${B[0] - 44} ${ground - B[1] - 44 / Math.tan(radians(i))}L${shadowEnd} ${ground}`} color={tone.sent} width={2} /><Guide d={`M${A[0] - 112} ${ground - 112 / Math.tan(radians(i))}L${A[0]} ${ground}`} color={tone.sent} width={2} />
    <Dots points={[[A[0], ground], [B[0], ground - B[1]]]} r={5} /><Mark x={B[0] + 12} y={ground - B[1] - 4} anchor="start">B, the top</Mark><Mark x={A[0] - 10} y={ground - 9} anchor="end">A</Mark><Mark x={shadowEnd + 8} y={ground - 10} anchor="start">hidden ground</Mark><Mark x={64} y={18} anchor="start" color={tone.sent}>radar beam</Mark>
    <Mark x={14} y={194} anchor="start">Order in the image: nearest first</Mark>
    <rect x={start} y={206} width={b - start} height="28" fill={tone.echo} fillOpacity=".25" /><rect x={b} y={206} width={a - b} height="28" fill={tone.echo} fillOpacity=".75" /><rect x={a} y={206} width={e - a} height="28" fill={c.ink} fillOpacity=".55" /><rect x={e} y={206} width={end - e} height="28" fill={tone.echo} fillOpacity=".25" />
    <Mark x={b} y={252}>B</Mark><Mark x={a} y={252}>A</Mark><Mark x={(a + e) / 2 + 12} y={252}>shadow</Mark>
  </>;
}

function SpeckleLooks() {
  const draws = Array.from({ length: 8 }, (_, look) => spread(144, look + 3).map(u => -Math.log(Math.max(0.002, 1 - u))));
  const grid = values => Array.from({ length: 12 }, (_, j) => values.slice(j * 12, j * 12 + 12));
  const mean = draws[0].map((_, k) => draws.reduce((sum, look) => sum + look[k], 0) / 8);
  return <>{[[22, draws[0], 'one look'], [214, mean, 'average of 8 looks']].map(([x, values, name]) => <g key={name}><rect x={x} y={14} width="164" height="164" fill={c.ink} fillOpacity=".75" /><Cells x={x + 1} y={15} w={13.5} rows={grid(values)} shade={v => v / 2.6} color={c.plot} /><rect x={x} y={14} width="164" height="164" fill="none" stroke={tone.frame} strokeWidth="1.8" /><Mark x={x + 82} y={198}>{name}</Mark></g>)}</>;
}

export default {
  'array-slanted-crest': [204, SlantedCrest],
  'array-shift-and-add': [266, ShiftAndAdd],
  'array-channel-calibration': [228, ChannelCalibration],
  'dbf-many-beams': [300, ManyBeams],
  'dbf-null-cost': [252, NullCost],
  'dbf-dwell-budget': [206, DwellBudget],
  'moving-platform-clutter': [282, MovingGround],
  'moving-matched-viewpoints': [206, MatchedViews],
  'moving-angle-speed-ridge': [254, AngleSpeedRidge],
  'mimo-virtual-apertures': [270, VirtualRow],
  'mimo-gap-pattern': [252, GapPattern],
  'multistatic-crossing': [208, MultistaticCrossing],
  'sar-coherent-imaging': [246, SyntheticAperture],
  'sar-two-resolutions': [218, TwoResolutions],
  'sar-path-error': [210, PathError],
  'sar-layover-shadow': [262, LayoverShadow],
  'sar-speckle-looks': [208, SpeckleLooks],
};
