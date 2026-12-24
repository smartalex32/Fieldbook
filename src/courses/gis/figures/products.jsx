import React from 'react';
import { elevationProfile } from '../labs/lidar-model.js';
import { Arrow, Basin, c, Card, Cells, Curve, Dots, FigurePlot, Gauge, Label, Land, linePath, Mark, Note, Plane, Span, Tick, tone, Tree } from './parts.jsx';

const cover = [[0, 0, 1, 1], [0, 2, 1, 1], [2, 2, 0, 0], [1, 2, 0, 0]];
const paint = [[tone.land, 0.35], [tone.object, 0.35], [tone.fault, 0.3]];
function ValuesToLabels() {
  const value = [['.71', '.68', '−.58', '−.61'], ['.74', '.12', '−.55', '−.60'], ['.05', '.09', '.70', '.73'], ['−.57', '.11', '.69', '.72']];
  return <><Mark x={90} y={20}>measured index</Mark><Cells x={14} y={32} cols={4} rows={4} size={38} h={30} text={(col, row) => value[row][col]} /><Arrow x1={178} y1={92} x2={212} y2={92} color={tone.frame} /><Mark x={302} y={20}>labels</Mark><Cells x={226} y={32} cols={4} rows={4} size={38} h={30} fill={(col, row) => paint[cover[row][col]]} text={(col, row) => 'FW?'[cover[row][col]]} /><Note x={90} y={174}>numbers from the sensor</Note><Note x={302} y={174}>F forest, W water, ? mixed</Note></>;
}

function CloudOfPoints() {
  const crown = [[92, 58], [104, 48], [118, 44], [132, 47], [146, 56], [98, 70], [112, 64], [128, 66], [142, 72], [108, 82], [130, 84]]; const ground = Array.from({ length: 16 }, (_, k) => [24 + 23.5 * k, 142 - 6 * Math.sin(k / 2.4)]);
  return <><g opacity=".5"><Tree x={120} y={140} h={104} /></g><Plane x={284} y={28} />{[[130, 47], [168, 138], [232, 140], [284, 139]].map(([x, y]) => <path key={x} d={`M282 38L${x} ${y}`} stroke={tone.signal} strokeWidth="1.6" strokeDasharray="5 4" />)}<Dots points={crown} r={3.6} color={tone.object} /><Dots points={ground} r={3.6} color={tone.land} /><Mark x={56} y={52} anchor="middle" color={tone.object}>branches</Mark><Mark x={330} y={126} color={tone.land}>ground</Mark><Note x={200} y={172}>every dot is one echo with a position in three dimensions</Note></>;
}

function FingerShift() {
  const eye = (x, y) => <g><ellipse cx={x} cy={y} rx="12" ry="8" fill={c.plot} stroke={c.ink} strokeWidth="2" /><circle cx={x} cy={y} r="4" fill={c.ink} /></g>;
  return <><path d="M20 40H200" stroke={tone.frame} strokeWidth="2.4" /><Mark x={110} y={26}>far hills</Mark><path d="M80 158L136 40M140 158L84 40" stroke={tone.signal} strokeWidth="2" strokeDasharray="6 4" /><rect x="104" y="92" width="12" height="24" rx="6" fill={tone.object} fillOpacity=".5" stroke={tone.object} strokeWidth="2" />{eye(80, 164)}{eye(140, 164)}<Mark x={126} y={110} anchor="start">finger</Mark>
    {[[44, 'left eye sees', 356], [118, 'right eye sees', 276]].map(([y, t, x]) => <g key={y}><rect x="236" y={y - 12} width="152" height="48" rx="4" fill={c.plot} stroke={tone.frame} strokeWidth="1.6" /><path d={`M240 ${y + 28}L270 ${y + 8}L300 ${y + 24}L334 ${y + 4}L384 ${y + 28}Z`} fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="1.400" /><rect x={x - 5} y={y + 2} width="10" height="32" rx="5" fill={tone.object} /><Mark x={312} y={y - 20}>{t}</Mark></g>)}</>;
}

const forest = [[0.05, 0.42], [0.07, 0.49], [0.09, 0.44], [0.06, 0.38], [0.1, 0.5], [0.08, 0.36]]; const cleared = [[0.2, 0.27], [0.23, 0.3], [0.17, 0.23], [0.25, 0.26], [0.21, 0.22], [0.19, 0.31]];
function LearnOrGroup() {
  const plot = (x, title, known) => <FigurePlot x={x} y={44} w={140} h={104} xDomain={[0, 0.3]} yDomain={[0.1, 0.6]} xTicks={[[0.1, '0.1'], [0.2, '0.2']]} yTicks={[[0.2, '0.2'], [0.5, '0.5']]} xLabel="Red" yLabel="NIR">{(px, py) => <><Mark x={x + 70} y={20}>{title}</Mark><Dots points={forest.map(([a, b]) => [px(a), py(b)])} color={known ? tone.land : tone.frame} /><Dots points={cleared.map(([a, b]) => [px(a), py(b)])} color={known ? tone.fault : tone.frame} open={known} />{known ? <Curve points={[[0.05, 0.13], [0.25, 0.53]]} px={px} py={py} tone={tone.derived} dash="6 4" /> : <>{[[0.075, 0.43, 25, 26], [0.21, 0.265, 28, 20]].map(([a, b, rx, ry]) => <ellipse key={a} cx={px(a)} cy={py(b)} rx={rx} ry={ry} fill="none" stroke={tone.derived} strokeWidth="2" strokeDasharray="5 4" />)}</>}</>}</FigurePlot>;
  return <>{plot(44, 'learn from labels', true)}{plot(242, 'group look-alikes', false)}<Note x={114} y={206}>filled forest, open cleared</Note><Note x={312} y={206}>a person names each group</Note></>;
}

function MatrixTwoWays() {
  const n = [[30, 20], [10, 40]];
  const grid = (x, mode) => <g><Cells x={x} y={62} cols={2} rows={2} size={52} h={38} fill={(col, row) => col === 0 && row === 0 ? [tone.derived, 0.4] : (mode === 'row' ? row === 0 : col === 0) ? [tone.derived, 0.16] : null} text={(col, row) => n[row][col]} font={15} /><Note x={x + 26} y={54}>forest</Note><Note x={x + 78} y={54}>other</Note></g>;
  return <><Mark x={150} y={20}>of the real forest</Mark><Mark x={320} y={20}>of the mapped forest</Mark><Mark x={150} y={37}>map label</Mark><Mark x={320} y={37}>map label</Mark>{grid(98, 'row')}{grid(268, 'col')}<Note x={90} y={86} anchor="end">forest</Note><Note x={90} y={124} anchor="end">other</Note><Mark x={40} y={106} anchor="middle">true</Mark><Label x={150} y={162} size={14} mono>30/50 = 60%</Label><Label x={320} y={162} size={14} mono>30/40 = 75%</Label><Note x={150} y={182}>producer’s accuracy</Note><Note x={320} y={182}>user’s accuracy</Note></>;
}

function StrataArea() {
  return <><Mark x={20} y={22} anchor="start">mapped cleared, 100 km²</Mark><rect x="20" y="32" width="36" height="26" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeWidth="1.8" /><rect x="20" y="32" width="28.8" height="26" fill={tone.fault} fillOpacity=".55" /><Mark x={66} y={50} anchor="start">80% confirmed: 80 km²</Mark><Mark x={20} y={86} anchor="start">mapped stable, 900 km²</Mark><rect x="20" y="96" width="324" height="26" fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="1.8" /><rect x="20" y="96" width="16.2" height="26" fill={tone.fault} fillOpacity=".55" /><Mark x={46} y={114} anchor="start">5% was cleared too: 45 km²</Mark>
    <path d="M20 140H380" stroke={tone.frame} strokeWidth="1.4" /><rect x="20" y="152" width="28.8" height="26" fill={tone.fault} fillOpacity=".55" /><rect x="48.8" y="152" width="16.2" height="26" fill={tone.fault} fillOpacity=".55" stroke={c.plot} strokeWidth="1.400" /><Mark x={76} y={170} anchor="start">best estimate of cleared land: 125 km²</Mark></>;
}

function OnePulse() {
  return <><Plane x={64} y={26} /><path d="M58 38L42 156H98L70 38Z" fill={tone.signal} fillOpacity=".14" stroke={tone.signal} strokeWidth="1.6" strokeDasharray="5 4" /><path d="M8 156H168" stroke={tone.land} strokeWidth="3" /><path d="M20 74Q46 56 70 76M30 126Q50 116 62 128" fill="none" stroke={tone.land} strokeWidth="5" strokeLinecap="round" strokeOpacity=".7" /><Dots points={[[54, 68], [52, 124], [84, 156]]} color={tone.signal} /><Mark x={100} y={73} anchor="start">31 m</Mark><Mark x={100} y={129} anchor="start">24 m</Mark><Mark x={104} y={151} anchor="start">20 m</Mark>
    <Arrow x1={196} y1={140} x2={390} y2={140} color={tone.frame} width={1.8} /><Mark x={374} y={130}>time</Mark><path d={'M196 140L' + Array.from({ length: 96 }, (_, k) => { const x = 196 + 2 * k; const g = (m, a) => a * Math.exp(-(((x - m) / 7) ** 2)); return `${x} ${140 - g(246, 70) - g(303, 44) - g(336, 58)}`; }).join('L')} fill="none" stroke={tone.signal} strokeWidth="2.6" /><Mark x={246} y={62}>1</Mark><Mark x={303} y={88}>2</Mark><Mark x={336} y={74}>3</Mark><Mark x={290} y={30}>one pulse, three echoes</Mark><Note x={290} y={160}>later echoes come from lower down</Note></>;
}

function BoxesInBoxes() {
  const pts = Array.from({ length: 46 }, (_, k) => { const a = k * 2.4; const r = 7 * Math.sqrt(k); return [96 + 40 + r * Math.cos(a) * 0.62, 60 + r * Math.sin(a) * 0.62]; }).filter(([x, y]) => x > 24 && x < 168 && y > 24 && y < 168);
  return <><rect x="24" y="24" width="144" height="144" fill="none" stroke={c.ink} strokeWidth="2.4" /><path d="M96 24V168M24 96H168" stroke={tone.object} strokeWidth="2" /><path d="M132 24V96M96 60H168" stroke={tone.derived} strokeWidth="1.8" /><path d="M150 24V60M132 42H168" stroke={tone.derived} strokeWidth="1.400" /><rect x="132" y="24" width="36" height="36" fill={tone.signal} fillOpacity=".25" /><Dots points={pts} r={1.6} color={tone.land} /><Dots points={[[44, 60], [66, 130], [120, 140], [150, 118], [40, 150]]} r={1.6} color={tone.land} />
    <Mark x={196} y={44} anchor="start">whole area: a thin sample</Mark><Mark x={196} y={72} anchor="start" color={tone.object}>quarter boxes: more points</Mark><Mark x={196} y={100} anchor="start" color={tone.derived}>small boxes: all of them</Mark><Mark x={196} y={140} anchor="start" color={tone.signal}>fetch only the box you need</Mark><Note x={200} y={190}>seen from above, so each box splits into four and not eight</Note></>;
}

function ThreeSurfaces() {
  const row = elevationProfile(10); const veg = row.filter(p => p.chm !== null);
  return <FigurePlot x={44} y={34} w={336} h={150} xDomain={[0, 98]} yDomain={[0, 72]} xTicks={[0, 25, 50, 75]} yTicks={[0, 20, 40, 60]} xLabel="Distance east (m)" yLabel="Height (m)">{(px, py) => <><path d={linePath(row.map(p => [p.x, p.dsm]), px, py)} fill="none" stroke={tone.object} strokeWidth="2.4" strokeDasharray="7 4" /><path d={linePath(row.map(p => [p.x, p.dtm]), px, py)} fill="none" stroke={tone.land} strokeWidth="2.6" /><path d={linePath(veg.filter(p => p.x < 58).map(p => [p.x, p.chm]), px, py)} fill="none" stroke={tone.derived} strokeWidth="2.4" strokeDasharray="2 4" /><path d={linePath(veg.filter(p => p.x > 72).map(p => [p.x, p.chm]), px, py)} fill="none" stroke={tone.derived} strokeWidth="2.4" strokeDasharray="2 4" />{[44].map(x => { const p = row[x / 2]; return <Span key={x} x1={px(x)} y1={py(p.dsm)} x2={px(x)} y2={py(p.dtm)} color={tone.derived} />; })}<Mark x={px(33)} y={py(58)} color={tone.object}>DSM, top</Mark><Mark x={px(88)} y={py(31)} color={tone.land}>DTM, ground</Mark><Mark x={px(45)} y={py(3)} color={tone.derived}>CHM = DSM − DTM</Mark><Mark x={px(65)} y={py(62)}>roof</Mark></>}</FigurePlot>;
}

function RowDisparity() {
  const img = (x, t, at, label) => <g><Mark x={x + 84} y={20}>{t}</Mark><rect x={x} y="32" width="168" height="96" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><path d={`M${x} 110L${x + 50} 74L${x + 92} 100L${x + 168} 66V128H${x}Z`} fill={tone.land} fillOpacity=".2" /><path d={`M${x} 82H${x + 168}`} stroke={tone.signal} strokeWidth="1.4" strokeDasharray="5 4" /><path d={`M${at} 122V82`} stroke={c.ink} strokeWidth="3" /><circle cx={at} cy="82" r="5.5" fill={tone.object} /><Mark x={at} y={66} color={tone.object}>{label}</Mark></g>;
  return <>{img(16, 'left photo', 16 + 114, '340 px')}{img(216, 'right photo', 216 + 100, '300 px')}<Mark x={200} y={152}>shift 340 − 300 = 40 px</Mark><Label x={200} y={174} size={14} mono>1000 × 2 m ÷ 40 = 50 m away</Label></>;
}

function CrossingRays() {
  return <><path d="M96 38L236 146M304 38L236 146" stroke={tone.signal} strokeWidth="2.4" /><path d="M24 150Q120 142 200 152T376 142" fill="none" stroke={tone.land} strokeWidth="2.6" />{[96, 304].map(x => <g key={x}><rect x={x - 17} y="24" width="34" height="18" rx="3" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><path d={`M${x - 6} 42L${x - 9} 50H${x + 9}L${x + 6} 42`} fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /></g>)}<circle cx="236" cy="146" r="6.500" fill={tone.object} /><Span x1={118} y1={33} x2={282} y2={33} color={c.ink} width={1.6} /><Mark x={200} y={24}>baseline B</Mark><path d="M352 50V140" stroke={tone.derived} strokeWidth="0" /><Span x1={352} y1={40} x2={352} y2={140} color={tone.derived} /><Mark x={342} y={96} anchor="end" color={tone.derived}>depth Z</Mark><Mark x={236} y={172} color={tone.object}>one point, seen twice</Mark></>;
}

function SmallShiftBigError() {
  const depth = d => 2000 / d;
  return <FigurePlot x={48} y={34} w={332} h={126} xDomain={[8, 64]} yDomain={[0, 240]} xTicks={[10, 20, 40, 60]} yTicks={[0, 50, 100, 200]} xLabel="Shift between the photos (px)" yLabel="Depth (m)">{(px, py) => <><Curve points={Array.from({ length: 80 }, (_, k) => { const d = 8.6 + k * 0.7; return [d, depth(d)]; })} px={px} py={py} tone={tone.derived} width={2.8} />{[[40, 'near'], [10, 'far']].map(([d, t]) => <g key={d}><rect x={px(d) - 9} y={py(depth(d - 1))} width="18" height={py(depth(d + 1)) - py(depth(d - 1))} fill={tone.fault} fillOpacity=".4" /><circle cx={px(d)} cy={py(depth(d))} r="3.6" fill={tone.object} /></g>)}<Mark x={px(13)} y={py(200) + 4} anchor="start">far: 1 px is worth about 20 m</Mark><Mark x={px(33)} y={py(72)} anchor="start">near: 1 px is about 1 m</Mark></>}</FigurePlot>;
}

function FreeToScale() {
  const scene = (x, s, pins) => <g transform={`translate(${x} 128) scale(${s})`}><path d="M-52 0L-20 -34L4 -14L30 -44L56 0Z" fill={tone.land} fillOpacity=".22" stroke={tone.land} strokeWidth={2 / s} /></g>;
  return <><Mark x={92} y={20}>photos alone</Mark><g opacity=".55">{scene(92, 1.5)}</g>{scene(92, 0.8)}<Note x={92} y={150}>small and near, or large and</Note><Note x={92} y={167}>far: the photos look the same</Note><Mark x={304} y={20}>with surveyed points</Mark>{scene(304, 1.2)}{[[242, 128], [280, 87], [371, 128]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}V${y - 26}`} stroke={tone.object} strokeWidth="2.4" /><circle cx={x} cy={y - 28} r="6" fill={tone.object} /></g>)}<Note x={304} y={150}>known places fix the size,</Note><Note x={304} y={167}>the tilt and the position</Note></>;
}

function LeaningHill() {
  return <><Mark x={100} y={20}>tilted photo</Mark><rect x="62" y="32" width="30" height="16" rx="3" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><Land points={[[12, 134], [92, 134], [124, 88], [156, 134], [192, 134]]} base={150} /><path d="M82 50L124 88L170 134" fill="none" stroke={tone.signal} strokeWidth="2" strokeDasharray="6 4" /><circle cx="124" cy="88" r="5" fill={tone.object} /><path d="M124 92V132" stroke={tone.derived} strokeWidth="1.8" strokeDasharray="3 3" /><circle cx="172" cy="137" r="5" fill={tone.fault} /><circle cx="124" cy="137" r="5" fill={tone.derived} />
    <Mark x={306} y={20}>on the map</Mark><rect x="232" y="32" width="148" height="104" fill={tone.land} fillOpacity=".14" stroke={tone.frame} strokeWidth="1.6" /><circle cx="342" cy="84" r="6" fill={tone.fault} /><circle cx="272" cy="84" r="6" fill={tone.derived} /><Arrow x1={332} y1={84} x2={282} y2={84} color={c.ink} /><Mark x={342} y={66} color={tone.fault}>raw</Mark><Mark x={272} y={66} color={tone.derived}>true</Mark><Note x={100} y={170}>the top seems too far out</Note><Note x={306} y={160}>heights tell how far</Note><Note x={306} y={177}>to slide it back</Note></>;
}

function ThreeMapErrors() {
  return <>{[[66, 'wrong place'], [200, 'wrong label'], [334, 'nothing there']].map(([x, t]) => <g key={x}><Mark x={x} y={20}>{t}</Mark><rect x={x - 52} y="32" width="104" height="92" fill={tone.land} fillOpacity=".14" stroke={tone.frame} strokeWidth="1.4" /></g>)}<path d="M14 100Q60 90 118 48" fill="none" stroke={tone.object} strokeWidth="3" /><path d="M14 82Q60 72 104 32" fill="none" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="6 4" /><Arrow x1={60} y1={82} x2={54} y2={70} color={c.ink} width={1.8} />
    <path d="M164 64Q200 44 236 66T222 108T170 104Z" fill={tone.object} fillOpacity=".35" stroke={tone.object} strokeWidth="1.8" /><Mark x={200} y={84} color={tone.fault}>forest?</Mark><Cells x={308} y={52} cols={3} rows={3} size={18} fill={() => [c.plot, 1]} line={tone.fault} /><Mark x={335} y={84} color={tone.fault}>?</Mark><Note x={66} y={146}>the road is drawn</Note><Note x={66} y={163}>beside itself</Note><Note x={200} y={146}>this is a lake</Note><Note x={334} y={146}>cloud on that day</Note></>;
}

function LabelOnTheTin() {
  return <><Basin x={14} y={30} s={1.55} fill={0.25} gauges /><Card x={196} y={26} w={192} title="metadata" rows={[['source', 'survey 14'], ['taken', '4 May 2026'], ['system', 'UTM 10N'], ['heights', 'sea level'], ['cell', '30 m'], ['steps', 'v3.2']]} /><Note x={92} y={174}>without the card: a picture</Note><Note x={292} y={174}>with it: evidence</Note></>;
}

function LookingOrMeasuring() {
  return <><Mark x={100} y={20}>for looking</Mark><Cells x={36} y={34} cols={4} rows={3} size={32} fill={(col, row) => [tone.land, 0.12 + 0.12 * ((col * 2 + row) % 4)]} /><path d="M36 94Q90 60 164 76" fill="none" stroke={tone.object} strokeWidth="3" /><Note x={100} y={152}>small picture tiles, quick to load</Note><Mark x={300} y={20}>for measuring</Mark><Cells x={228} y={34} cols={3} rows={3} size={48} h={32} text={(col, row) => row === 1 && col === 2 ? '—' : ['212.4', '214.1', '217.0', '209.8', '211.2', '', '207.5', '208.9', '210.3'][row * 3 + col]} /><Note x={300} y={152}>real values, units and gaps</Note></>;
}

function CheckpointResiduals() {
  const x = v => 104 + 16 * v; const y = v => 116 - 16 * v;
  return <><path d={`M${x(-5)} ${y(0)}H${x(5)}M${x(0)} ${y(-3)}V${y(5.4)}`} stroke={tone.frame} strokeWidth="1.4" /><circle cx={x(0)} cy={y(0)} r={16 * 4.08} fill={tone.derived} fillOpacity=".1" stroke={tone.derived} strokeWidth="2" strokeDasharray="6 4" />{[[3, 4], [-3, 4]].map(([a, b]) => <Arrow key={a} x1={x(0)} y1={y(0)} x2={x(a)} y2={y(b)} color={tone.fault} width={2.4} />)}<circle cx={x(0)} cy={y(0)} r="4.5" fill={tone.fault} /><path d={`M${x(0)} ${y(2.667) - 7}l7 7l-7 7l-7 -7z`} fill={tone.object} />
    <Mark x={x(3) + 6} y={y(4) - 6} anchor="start" color={tone.fault}>(3, 4)</Mark><Mark x={x(-3) - 4} y={y(4) - 6} anchor="end" color={tone.fault}>(−3, 4)</Mark><Mark x={218} y={62} anchor="start" color={tone.fault}>errors at 3 checkpoints</Mark><Mark x={218} y={94} anchor="start" color={tone.derived}>circle: RMSE 4.08 m</Mark><Mark x={218} y={126} anchor="start" color={tone.object}>diamond: mean error</Mark><Mark x={218} y={143} anchor="start" color={tone.object}>2.67 m to the north</Mark><Note x={218} y={172} anchor="start">the circle alone hides that</Note></>;
}

function SharedShiftBank() {
  const x = m => 30 + 21 * m; const line = (y, a, b, color, t) => <g><path d={`M${x(0)} ${y}H${x(16)}`} stroke={tone.frame} strokeWidth="1.8" /><Gauge x={x(a)} y={y} color={color} /><Gauge x={x(b)} y={y} color={color} open /><Mark x={x(a)} y={y - 12}>{a} m</Mark><Mark x={x(b)} y={y - 12}>{b} m</Mark><Span x1={x(a) + 7} y1={y + 16} x2={x(b) - 7} y2={y + 16} color={tone.derived} width={1.8} /><Mark x={x(a) - 6} y={y + 21} anchor="end" color={tone.derived}>3 m</Mark><Mark x={x(0)} y={y - 12} anchor="start">{t}</Mark></g>;
  return <>{line(44, 10, 13, tone.object, 'true bank')}{line(128, 12, 15, tone.fault, 'both maps shifted 2 m')}{[10, 13].map(a => <path key={a} d={`M${x(a)} 52L${x(a + 2)} 100`} stroke={tone.fault} strokeWidth="1.4" strokeDasharray="4 4" />)}<Note x={200} y={186}>each position is wrong by 2 m, and the move of 3 m is still right</Note></>;
}

function LinkedOrNot() {
  const own = [[-1.4, 0.9], [-0.9, -1.1], [-0.4, 0.5], [0.1, -0.6], [0.5, 1.3], [0.9, -0.3], [1.5, 0.7], [-1.1, -0.2], [0.2, 0.9], [1.1, -1.2], [-0.6, -0.8], [0.7, 0.1]];
  const plot = (cx, points, t) => <g><Mark x={cx} y={20}>{t}</Mark><path d={`M${cx - 62} 94H${cx + 62}M${cx} 32V156`} stroke={tone.frame} strokeWidth="1.4" /><path d={`M${cx - 56} 150L${cx + 56} 38`} stroke={tone.derived} strokeWidth="1.8" strokeDasharray="5 4" /><Dots points={points.map(([a, b]) => [cx + 24 * a, 94 - 24 * b])} r={3.8} color={tone.fault} /></g>;
  return <>{plot(100, own, 'each has its own error')}{plot(300, own.map(([a, b]) => { const s = 1.45 * a; return [s + 0.25 * b, s - 0.25 * b]; }), 'mostly the same shift')}<Note x={100} y={176}>a difference is uncertain</Note><Note x={300} y={176}>a difference is safer</Note><Note x={200} y={198}>across: error in A. up: error in B. dashed: equal errors</Note></>;
}

function ZonesChangeMeans() {
  const v = [[2, 2], [8, 8]];
  const map = (x, cut, a, b, t) => <g><Mark x={x} y={20}>{t}</Mark><Cells x={x - 48} y={32} cols={2} rows={2} size={48} fill={(col, row) => [tone.fault, v[row][col] / 24]} text={(col, row) => v[row][col]} font={15} /><path d={cut === 'h' ? `M${x - 56} 80H${x + 56}` : `M${x} 24V136`} stroke={tone.derived} strokeWidth="4" strokeDasharray="9 4" /><Label x={x} y={160} size={14} mono>{`${a} and ${b}`}</Label></g>;
  return <>{map(100, 'h', 2, 8, 'cut across')}{map(300, 'v', 5, 5, 'cut down')}<Note x={200} y={184}>mean of each half: same four numbers, and the hot spot is gone</Note></>;
}

function ThreeCopies() {
  return <><Mark x={200} y={20}>one watershed</Mark><Basin x={160} y={28} s={0.8} fill={0.25} />{[[66, 'database', 'edit and query'], [200, 'map tiles', 'draw quickly'], [334, 'range-read raster', 'read one corner']].map(([x, t, n]) => <g key={x}><Arrow x1={x === 200 ? 200 : x < 200 ? 156 : 244} y1={92} x2={x} y2={108} color={tone.frame} width={1.8} /><Mark x={x} y={182}>{t}</Mark><Note x={x} y={199}>{n}</Note></g>)}
    <path d="M44 120V156c0 8 44 8 44 0V120" fill={tone.object} fillOpacity=".18" stroke={tone.object} strokeWidth="2" /><ellipse cx="66" cy="120" rx="22" ry="7" fill={tone.object} fillOpacity=".35" stroke={tone.object} strokeWidth="2" /><Cells x={176} y={114} cols={3} rows={3} size={16} fill={() => [tone.object, 0.15]} /><path d="M176 150Q200 120 224 132" fill="none" stroke={tone.object} strokeWidth="2.4" /><Cells x={304} y={114} cols={6} rows={5} size={10} fill={(col, row) => col > 3 && row < 2 ? [tone.signal, 0.6] : [tone.land, 0.2]} /></>;
}

function ReadOneBlock() {
  return <><Mark x={66} y={20}>map view</Mark><rect x="22" y="32" width="88" height="66" rx="4" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><rect x="50" y="50" width="32" height="28" fill={tone.signal} fillOpacity=".4" stroke={tone.signal} strokeWidth="1.8" /><Arrow x1={118} y1={52} x2={236} y2={52} color={tone.signal} /><Mark x={176} y={42} color={tone.signal}>“bytes 40 to 50”</Mark><Arrow x1={236} y1={82} x2={118} y2={82} color={tone.land} /><Mark x={176} y={102} color={tone.land}>just that part</Mark><Mark x={312} y={20}>image on a server</Mark><Cells x={248} y={32} cols={6} rows={4} size={21} h={17} fill={(col, row) => col === 3 && row === 1 ? [tone.signal, 0.55] : [tone.land, 0.16]} />
    {[['index', 34, tone.object], ['small copy', 90, tone.derived]].map(([t, w, color], k) => <g key={t}><rect x={22 + (k ? 54 : 0)} y="128" width={k ? 92 : 54} height="26" fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.6" /><Mark x={k ? 122 : 49} y={146}>{t}</Mark></g>)}{Array.from({ length: 9 }, (_, k) => <rect key={k} x={168 + 23.5 * k} y="128" width="23.500" height="26" fill={k === 4 ? tone.signal : tone.land} fillOpacity={k === 4 ? 0.55 : 0.16} stroke={tone.frame} strokeWidth="1.2" />)}<Note x={200} y={176}>the same file as a row of bytes: read the index, then one block</Note></>;
}

function TileClipsShape() {
  const shape = 'M52 44L116 26L176 60L166 128L96 148L40 110Z';
  return <><Mark x={104} y={16}>the full feature</Mark><path d={shape} fill={tone.object} fillOpacity=".22" stroke={tone.object} strokeWidth="2.2" /><path d="M104 22V156M24 88H190" stroke={tone.frame} strokeWidth="1.8" strokeDasharray="6 4" /><Arrow x1={200} y1={88} x2={226} y2={88} color={tone.frame} /><Mark x={312} y={16}>one map tile</Mark><g transform="translate(140 26) scale(1.05)"><path d="M96.4 31.5L116 26L176 60L170.8 95.600H96.4Z" fill={tone.object} fillOpacity=".22" stroke={tone.object} strokeWidth="2" /></g><rect x="249" y="40" width="108" height="78.4" fill="none" stroke={c.ink} strokeWidth="2.2" /><rect x="241" y="32" width="124" height="94.4" fill="none" stroke={tone.signal} strokeWidth="1.600" strokeDasharray="4 3" /><Mark x={303} y={144} color={tone.signal}>small margin around it</Mark><Note x={104} y={176}>ask here for the area</Note><Note x={303} y={176}>a cut piece, for drawing only</Note></>;
}

function OneScene() {
  return <>{[['terrain', 34], ['3D models', 72], ['images', 110], ['gauge records', 148]].map(([t, y], k) => <g key={t}><rect x="12" y={y - 14} width="112" height="28" rx="5" fill={k === 3 ? tone.object : tone.land} fillOpacity=".16" stroke={k === 3 ? tone.object : tone.land} strokeWidth="1.8" /><Mark x={68} y={y + 5}>{t}</Mark><path d={`M126 ${y}C160 ${y} 160 90 192 90`} fill="none" stroke={k === 3 ? tone.object : tone.frame} strokeWidth="2" strokeDasharray={k === 3 ? '5 4' : undefined} /></g>)}
    <rect x="194" y="24" width="194" height="134" rx="6" fill={c.plot} stroke={tone.frame} strokeWidth="2.2" /><Land points={[[198, 118], [236, 88], [266, 104], [312, 62], [350, 96], [384, 84]]} base={154} /><rect x="244" y="82" width="16" height="17" fill={tone.frame} fillOpacity=".6" stroke={tone.frame} strokeWidth="1.4" /><path d="M200 146Q270 118 320 132T384 120" fill="none" stroke={tone.object} strokeWidth="3" /><Gauge x={320} y={132} r={6} /><path d="M320 126V52" stroke={tone.object} strokeWidth="1.4" /><rect x="280" y="32" width="80" height="22" rx="4" fill={c.plot} stroke={tone.object} strokeWidth="1.8" /><Label x={320} y={48} size={13} mono>2.4 m</Label><Note x={200} y={184}>solid: streamed for the view. dashed: asked for by gauge ID</Note></>;
}

function CloserIsFiner() {
  const hill = (x, y, s, n) => { const f = u => Math.exp(-((u - 0.5) ** 2) / 0.035) + 0.18 * Math.sin(u * 19); return 'M' + Array.from({ length: n + 1 }, (_, k) => `${x + s * k / n} ${y - s * 0.42 * f(k / n)}`).join('L'); };
  return <><Mark x={86} y={20}>far away</Mark><Mark x={286} y={20}>close up</Mark>{[[18, 136, 5], [184, 204, 5]].map(([x, w, n], k) => <rect key={x} x={x} y="32" width={w} height="112" rx="4" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" />)}<path d={hill(66, 104, 40, 48)} fill="none" stroke={tone.land} strokeWidth="2" /><path d={hill(66, 104, 40, 5)} fill="none" stroke={tone.object} strokeWidth="2.4" /><path d={hill(200, 124, 172, 48)} fill="none" stroke={tone.land} strokeWidth="2.400" /><path d={hill(200, 124, 172, 5)} fill="none" stroke={tone.object} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={86} y={132}>1 pixel off</Mark><Mark x={192} y={52} anchor="start">many pixels</Mark><Note x={86} y={166}>simple shape is fine</Note><Note x={286} y={166}>so load the finer pieces</Note></>;
}

function FloatingModel() {
  const box = (x, y, color) => <g><rect x={x - 26} y={y - 30} width="52" height="30" fill={color} fillOpacity=".25" stroke={color} strokeWidth="2.2" /><path d={`M${x - 32} ${y - 30}L${x} ${y - 48}L${x + 32} ${y - 30}`} fill={color} fillOpacity=".25" stroke={color} strokeWidth="2.2" strokeLinejoin="round" /></g>;
  return <><Land points={[[12, 134], [80, 126], [180, 128], [280, 122], [388, 130]]} base={156} />{box(100, 80, tone.fault)}<Span x1={100} y1={84} x2={100} y2={124} color={tone.fault} /><Mark x={112} y={109} anchor="start" color={tone.fault}>30 m too high</Mark>{box(292, 122, tone.object)}<Mark x={100} y={22}>148 m read as h</Mark><Mark x={292} y={22}>changed to h first</Mark><Label x={292} y={44} size={13} mono>148 − 30 = 118</Label><Note x={200} y={178}>148 m counts from sea level, not from the ellipsoid</Note></>;
}

function WhichCrossing() {
  return <><Basin x={10} y={16} s={2} /><path d="M36 62Q60 28 88 42Q98 54 80 66Q74 88 46 92Z" fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="5 4" />{[[96, 82, 1], [150, 78, 3], [121, 134, 2]].map(([x, y, n]) => <g key={n}><rect x={x - 9} y={y - 9} width="18" height="18" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Label x={x} y={y + 5} size={13} strokeWidth={0}>{n}</Label></g>)}<Mark x={222} y={44} anchor="start">1 beside the burnt slope</Mark><Mark x={222} y={76} anchor="start">2 on the main stream</Mark><Mark x={222} y={108} anchor="start">3 on the unburnt side</Mark><Note x={222} y={146} anchor="start">question for this week:</Note><Note x={222} y={163} anchor="start">which one to visit first?</Note></>;
}

function EvidenceRelease() {
  return <>{[['images, before and after', 34, tone.derived], ['ground heights', 78, tone.land], ['gauges and crossings', 122, tone.object]].map(([t, y, color]) => <g key={t}><rect x="8" y={y - 16} width="172" height="32" rx="5" fill={color} fillOpacity=".15" stroke={color} strokeWidth="1.8" /><Mark x={94} y={y + 5}>{t}</Mark><Tick x={196} y={y} /><Arrow x1={208} y1={y} x2={232} y2={y === 78 ? 78 : y < 78 ? 66 : 90} color={tone.frame} width={1.8} /></g>)}<Basin x={236} y={34} s={0.86} fill={0.15} /><path d="M252 58Q268 44 282 52T276 74T254 76Z" fill={tone.fault} fillOpacity=".4" /><Arrow x1={322} y1={76} x2={340} y2={76} color={tone.frame} /><Mark x={366} y={62}>visit</Mark><Mark x={366} y={80}>list</Mark><Note x={196} y={158}>checked one by one</Note><Note x={330} y={158}>dated and versioned</Note></>;
}

function TwoReaches() {
  const reach = (x, valid, changed, t) => <g><Mark x={x + 55} y={20}>{t}</Mark><Cells x={x} y={32} cols={10} rows={10} size={11} fill={(col, row) => { const k = row * 10 + col; const at = (k * 37) % 100; return at < changed ? [tone.fault, 0.65] : at < valid ? [tone.land, 0.3] : null; }} /><Mark x={x + 55} y={164}>{valid}% was seen</Mark><Note x={x + 55} y={182}>{changed} of {valid} changed: 30%</Note></g>;
  return <>{reach(44, 90, 27, 'reach A')}{reach(244, 20, 6, 'reach B')}<Mark x={199} y={78}>empty:</Mark><Mark x={199} y={95}>unknown</Mark></>;
}

export default {
  'values-to-labels': [182, ValuesToLabels], 'cloud-of-points': [180, CloudOfPoints], 'finger-shift': [182, FingerShift],
  'gis-classification-change-detection': [190, MatrixTwoWays], 'learn-or-group': [214, LearnOrGroup], 'strata-area': [186, StrataArea],
  'one-pulse': [172, OnePulse], 'boxes-in-boxes': [198, BoxesInBoxes], 'gis-lidar-point-clouds': [228, ThreeSurfaces],
  'row-disparity': [182, RowDisparity], 'gis-photogrammetry-3d': [180, CrossingRays], 'small-shift-big-error': [204, SmallShiftBigError], 'free-to-scale': [176, FreeToScale], 'leaning-hill': [184, LeaningHill],
  'three-map-errors': [172, ThreeMapErrors], 'label-on-the-tin': [182, LabelOnTheTin], 'looking-or-measuring': [160, LookingOrMeasuring],
  'gis-uncertainty-data-quality': [206, LinkedOrNot], 'checkpoint-residuals': [186, CheckpointResiduals], 'shared-shift-bank': [194, SharedShiftBank], 'zones-change-means': [192, ZonesChangeMeans],
  'gis-databases-formats-ogc': [184, ReadOneBlock], 'three-copies': [206, ThreeCopies], 'tile-clips-shape': [184, TileClipsShape],
  'gis-web-3d-architecture': [192, OneScene], 'closer-is-finer': [174, CloserIsFiner], 'floating-model': [186, FloatingModel],
  'gis-scientific-civilian-apps': [166, EvidenceRelease], 'which-crossing': [184, WhichCrossing], 'coverage-of-two-reaches': [190, TwoReaches],
};
