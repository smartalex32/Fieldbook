import React from 'react';
import { adcpProfile, seededRandom, swathReconstruction } from '../labs/models.js';
import { returnStrength } from '../labs/side-scan-model.js';
import { AngleArc, Arrow, Bed, Boat, c, Cross, Curve, Dots, FigurePlot, Guide, Label, Mark, Note, Robot, Sea, Span, Tick, tone, Towfish } from './parts.jsx';

const rad = Math.PI / 180;

/** Side-scan picture as strips of returns, one row for each ping. */
function SideScanImage({ x, y, w, rows = 14, rowHeight = 7, altitude = 12, range = 18, height = 3, reach = 34 }) {
  const next = seededRandom(5); const cols = 46;
  return <g>{Array.from({ length: rows * cols }, (_, k) => { const [col, row] = [k % cols, Math.floor(k / cols)]; const v = returnStrength({ altitude, range, height, slant: reach * (col + 0.5) / cols, present: row >= 5 && row <= 9, speckle: next() }); return v > 0 && <rect key={k} x={(x + w * col / cols).toFixed(1)} y={y + row * rowHeight} width={(w / cols + 0.3).toFixed(1)} height={rowHeight + 0.3} fill={tone.echo} fillOpacity={(v * 0.9).toFixed(2)} />; })}<rect x={x} y={y} width={w} height={rows * rowHeight} fill="none" stroke={tone.frame} strokeWidth="1.6" /></g>;
}

function ThreeProducts() {
  const bed = Array.from({ length: 12 }, (_, k) => [20 + 9 * k, 118 + 10 * Math.sin(k / 2.2)]);
  return <><Mark x={70} y={18}>single beam</Mark><Mark x={200} y={18}>multibeam</Mark><Mark x={330} y={18}>side-scan</Mark><Boat x={70} y={44} s={0.7} /><Boat x={200} y={44} s={0.7} /><Towfish x={330} y={62} s={0.9} />
    <path d="M70 50V112" stroke={tone.sent} strokeWidth="2.6" />{[-42, -28, -14, 0, 14, 28, 42].map(d => <path key={d} d={`M200 50L${200 + d * 1.15} 116`} stroke={tone.sent} strokeWidth="1.8" />)}<path d="M330 66L276 116H312ZM330 66L384 116H348Z" fill={tone.sent} fillOpacity=".3" />
    <Bed points={bed.map(([x, y]) => [x, y])} base={138} /><Bed points={[[144, 118], [256, 118]]} base={138} /><Bed points={[[274, 118], [386, 118]]} base={138} /><Dots points={[[70, 128]].map(([x]) => [x, 114])} r={4} color={tone.derived} /><Dots points={[-42, -28, -14, 0, 14, 28, 42].map(d => [200 + d * 1.15, 118])} r={3.4} color={tone.derived} />
    <Note x={70} y={160}>a line of depths</Note><Note x={200} y={160}>a strip of depths</Note><Note x={330} y={160}>a picture</Note></>;
}

function TimeSpeedAngle() {
  return <><Sea y={34} bed={146} base={160} /><Boat x={90} y={34} /><path d="M90 46L244 146" stroke={tone.sent} strokeWidth="2.6" /><Guide d="M90 46V146" /><AngleArc cx={90} cy={46} r={40} startDeg={33} endDeg={90} color={tone.derived} /><Mark x={112} y={100} color={tone.derived}>angle</Mark><Mark x={186} y={88} anchor="start" color={tone.sent}>half the time × speed</Mark><circle cx="244" cy="146" r="5.500" fill={tone.derived} /><Mark x={256} y={138} anchor="start" color={tone.derived}>position on the bed</Mark><Note x={200} y={182}>time alone gives a length, and the angle says where it points</Note></>;
}

function SlopeNearestFirst() {
  return <><Sea x1={8} x2={250} y={30} bed={156} base={160} /><path d="M8 160V150L250 84V160Z" fill={tone.frame} fillOpacity=".6" /><path d="M8 150L250 84" stroke={tone.frame} strokeWidth="2.6" /><Boat x={120} y={30} /><path d="M120 42L102.5 124.200M120 42L135.6 115.2" stroke={tone.sent} strokeWidth="1.8" /><path d="M120 42L102.5 124.200L135.6 115.200Z" fill={tone.sent} fillOpacity=".2" /><Arrow x1={146} y1={108} x2={131} y2={48} color={tone.echo} width={2.6} /><Guide d={`M120 42V119`} color={c.ink} /><Mark x={172} y={76} anchor="start" color={tone.echo}>first echo</Mark><Mark x={132} y={146}>nearest edge</Mark><path d="M139 133L136 119" stroke={tone.frame} strokeWidth="1.6" /><Mark x={264} y={80} anchor="start">dashed line:</Mark><Mark x={264} y={98} anchor="start">depth you want</Mark><Note x={200} y={180}>the uphill edge answers before the middle</Note></>;
}

function AddTheDraft() {
  return <><Sea y={34} bed={150} base={164} /><Boat x={96} y={34} s={1.5} /><Guide d="M116 49H186" /><Span x1={180} y1={34} x2={180} y2={49} width={1.6} /><Mark x={192} y={46} anchor="start">draft 0.80 m</Mark><Span x1={180} y1={50} x2={180} y2={148} color={tone.echo} /><Mark x={192} y={104} anchor="start" color={tone.echo}>measured 15.00 m</Mark><Span x1={338} y1={35} x2={338} y2={148} color={tone.derived} /><Mark x={330} y={134} anchor="end" color={tone.derived}>15.80 m in all</Mark><Note x={200} y={184}>the draft is drawn too large</Note></>;
}

function BarCheck() {
  return <>{[[54, 'same gap everywhere', b => b + 1, 'reference offset'], [248, 'gap grows with depth', b => b * 1.14, 'wrong speed']].map(([x, t, f, n]) => <g key={t}><FigurePlot x={x} y={42} w={126} h={92} xDomain={[0, 12]} yDomain={[0, 14]} xTicks={[0, 5, 10]} yTicks={[0, 5, 10]} xLabel="True bar (m)" yLabel="Measured (m)">{(px, py) => <><Guide d={`M${px(0)} ${py(0)}L${px(12)} ${py(12)}`} color={c.ink} /><Dots points={[3, 5, 7, 9, 11].map(b => [px(b), py(f(b))])} color={tone.fault} r={4} />{[3, 5, 7, 9, 11].map(b => <path key={b} d={`M${px(b)} ${py(b)}V${py(f(b))}`} stroke={tone.fault} strokeWidth="1.800" />)}<Mark x={x + 63} y={14}>{t}</Mark><Mark x={x + 63} y={194} color={tone.fault}>{n}</Mark></>}</FigurePlot></g>)}</>;
}

function FanWidth() {
  const [cx, top, s] = [200, 40, 4.6]; const angles = [-60, -45, -30, -15, 0, 15, 30, 45, 60]; const x = a => cx + 20 * Math.tan(a * rad) * s; const bed = top + 20 * s;
  return <><Sea y={30} bed={bed} base={bed + 12} /><Boat x={cx} y={30} />{angles.map(a => <path key={a} d={`M${cx} ${top}L${x(a)} ${bed}`} stroke={tone.sent} strokeWidth="1.8" />)}<Dots points={angles.map(a => [x(a), bed])} color={tone.derived} r={4} /><Span x1={x(-60)} y1={bed + 26} x2={x(60)} y2={bed + 26} color={tone.derived} /><Mark x={cx} y={bed + 46} color={tone.derived}>69.3 m wide, 20 m below the head</Mark><Mark x={66} y={74}>60° edge beam</Mark><Mark x={334} y={74}>wider gaps</Mark><Mark x={334} y={90}>near the edge</Mark></>;
}

const bent = bias => swathReconstruction({ depth: 20, speedBias: bias, halfAngleDeg: 55, errorType: 'probe', preset: 'constant' }).rows;
function SmileAndFrown() {
  return <FigurePlot x={50} y={34} w={332} h={112} xDomain={[-32, 32]} yDomain={[21.4, 18.6]} xTicks={[[-30, '−30'], 0, 30]} yTicks={[19, 20, 21]} xLabel="Distance to the side (m)" yLabel="Depth (m)">{(px, py) => <><path d={`M${px(-32)} ${py(20)}H${px(32)}`} stroke={tone.frame} strokeWidth="3" />{[-20, 20].map((bias, k) => <Curve key={bias} points={bent(bias).map(row => [row.estimatedAcross, row.estimatedDepth])} px={px} py={py} tone={tone.fault} dash={k ? '7 4' : undefined} />)}<Mark x={px(0)} y={py(20) - 12}>the bed is flat</Mark><Mark x={px(0)} y={py(19)}>speed at the head 20 m/s off</Mark><Mark x={px(0)} y={py(20.85)} color={tone.fault}>the edges bend up or down together</Mark></>}</FigurePlot>;
}

function ShadowTriangle() {
  const [ox, bed, s] = [46, 146, 11.6]; const x = v => ox + v * s; const y = v => bed - v * 9;
  return <><rect x="8" y="16" width="384" height="130" fill={tone.water} fillOpacity=".1" /><Bed points={[[8, bed], [392, bed]]} base={160} /><path d={`M${x(18)} ${bed}V${y(3)}`} stroke={c.ink} strokeWidth="6" /><path d={`M${x(18)} ${bed}V${y(3)}L${x(24)} ${bed}Z`} fill={tone.fault} fillOpacity=".25" /><path d={`M${x(0)} ${y(12)}L${x(24)} ${bed}`} stroke={tone.sent} strokeWidth="2.4" /><Guide d={`M${x(0)} ${y(12)}V${bed}`} /><Towfish x={x(0)} y={y(12)} /><Mark x={x(0) + 10} y={102} anchor="start">12 m up</Mark><Mark x={x(18) - 10} y={y(1) - 1} anchor="end">3 m</Mark><Span x1={x(18)} y1={174} x2={x(24)} y2={174} color={tone.fault} /><Mark x={x(21)} y={194} color={tone.fault}>shadow 6 m</Mark><Span x1={x(0)} y1={174} x2={x(18) - 4} y2={174} /><Mark x={x(9)} y={194}>18 m along the bed</Mark><Mark x={270} y={62}>the ray over the top</Mark></>;
}

function SlantToGround() {
  const [ox, top, s] = [70, 28, 10]; const bed = top + 12 * s; const at = ox + 16 * s;
  return <><Bed points={[[8, bed], [392, bed]]} base={bed + 14} /><path d={`M${ox} ${top}V${bed}H${at}Z`} fill={tone.derived} fillOpacity=".1" /><path d={`M${ox} ${top}V${bed}`} stroke={c.ink} strokeWidth="2" /><path d={`M${ox} ${top}L${at} ${bed}`} stroke={tone.sent} strokeWidth="2.6" /><path d={`M${ox} ${bed}H${at}`} stroke={tone.derived} strokeWidth="4" /><Towfish x={ox} y={top} /><Mark x={ox - 8} y={92} anchor="end">12 m</Mark><Mark x={ox + 92} y={76} anchor="start" color={tone.sent}>20 m, from the echo time</Mark><Mark x={ox + 80} y={bed - 9} color={tone.derived}>16 m, on the map</Mark><Mark x={ox + 80} y={186} mono>20² − 12² = 16²</Mark></>;
}

function WreckImage() {
  return <><SideScanImage x={20} y={34} w={360} /><Mark x={78} y={22}>water, no echo</Mark><Mark x={250} y={22}>wreck, then its shadow</Mark><Arrow x1={250} y1={27} x2={238} y2={64} color={c.ink} width={1.6} /><Arrow x1={20} y1={152} x2={92} y2={152} color={c.ink} /><Mark x={102} y={157} anchor="start">slant distance</Mark><Note x={200} y={182}>each row is one ping. The boat moves down the page</Note></>;
}

function WiderFarAway() {
  return <><Mark x={100} y={18}>ordinary beam</Mark><Mark x={300} y={18}>combined pings</Mark>{[32, 58, 84, 110, 136].map(y => <circle key={y} cx="24" cy={y} r="3" fill={c.ink} />)}<path d="M24 84L184 62V106Z" fill={tone.sent} fillOpacity=".3" stroke={tone.sent} strokeWidth="1.6" /><path d="M66 78V90M184 62V106" stroke={tone.derived} strokeWidth="4" /><Note x={66} y={66}>fine</Note><Note x={160} y={126}>coarse</Note>{[32, 58, 84, 110, 136].map(y => <g key={y}><circle cx="224" cy={y} r="3" fill={c.ink} /><path d={`M224 ${y}L376 84`} stroke={tone.sent} strokeWidth="1.4" strokeOpacity=".7" /></g>)}<path d="M376 76V92" stroke={tone.derived} strokeWidth="4" /><Note x={360} y={110}>fine far away</Note><Note x={200} y={166}>seen from above, with the track on the left</Note></>;
}

function DriftingSpecks() {
  const next = seededRandom(3); const specks = Array.from({ length: 26 }, () => [40 + 330 * next(), 58 + 84 * next()]);
  return <><Sea y={34} bed={152} base={164} /><rect x="186" y="42" width="28" height="12" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M200 34V42" stroke={c.ink} strokeWidth="2" /><path d="M194 54L128 150L158 150ZM206 54L272 150L242 150Z" fill={tone.sent} fillOpacity=".28" />{specks.map(([x, y], k) => <g key={k}><circle cx={x} cy={y} r="2.4" fill={tone.water} /><path d={`M${x + 4} ${y}h9`} stroke={tone.water} strokeWidth="1.6" /></g>)}<Mark x={62} y={18}>water flows this way</Mark><Arrow x1={138} y1={14} x2={180} y2={14} color={tone.water} /><Mark x={74} y={134} color={tone.echo}>closing: higher</Mark><Mark x={330} y={134} color={tone.echo}>leaving: lower</Mark><Note x={200} y={184}>two tilted beams see the same drift from opposite sides</Note></>;
}

function ReplyFindsRobot() {
  return <><Sea y={32} bed={150} base={164} /><Boat x={70} y={32} /><Robot x={300} y={118} /><Arrow x1={84} y1={46} x2={270} y2={106} color={tone.sent} /><Arrow x1={270} y1={118} x2={80} y2={58} color={tone.echo} /><Mark x={204} y={68} color={tone.sent}>where are you?</Mark><Mark x={128} y={104} color={tone.echo}>here</Mark><circle cx="300" cy="118" r="36" fill="none" stroke={tone.derived} strokeWidth="2" strokeDasharray="5 4" /><Mark x={345} y={76} color={tone.derived}>doubt</Mark><Note x={200} y={184}>the trip time gives the distance</Note></>;
}

function OpposingBeams() {
  const a = 30 * rad; const L = 112; const tip = side => [200 + side * L * Math.sin(a) * 1.05, 44 + L * Math.cos(a)];
  return <><rect x="8" y="26" width="384" height="136" fill={tone.water} fillOpacity=".09" /><rect x="180" y="30" width="40" height="14" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="2" />{[-1, 1].map(side => { const [x, y] = tip(side); return <g key={side}><path d={`M200 44L${x} ${y}`} stroke={tone.sent} strokeWidth="2" strokeOpacity=".7" /><Arrow x1={side > 0 ? x : x + 0} y1={y} x2={x + 32 * Math.sin(a) * (side > 0 ? 1 : 1)} y2={side > 0 ? y + 32 * Math.cos(a) : y - 32 * Math.cos(a)} color={tone.echo} width={2.6} /><Arrow x1={x} y1={y} x2={x + 64} y2={y} color={tone.water} width={2.600} /></g>; })}<Guide d="M200 48V150" /><AngleArc cx={200} cy={44} r={44} startDeg={60} endDeg={90} color={tone.derived} /><Mark x={214} y={106} color={tone.derived}>30°</Mark><Mark x={328} y={128} color={tone.water}>current 0.60 m/s</Mark><Mark x={300} y={166} anchor="start" color={tone.echo}>+0.30 away</Mark><Mark x={112} y={112} anchor="end" color={tone.echo}>−0.30, towards</Mark><Mark x={40} y={44}>west</Mark><Mark x={360} y={44}>east</Mark></>;
}

const flow = adcpProfile({ directionDeg: 90, surfaceSpeed: 0.8 }).cells;
function DepthCells() {
  const y = d => 32 + d * 6.4;
  return <><rect x="8" y={y(0)} width="190" height={128} fill={tone.water} fillOpacity=".09" /><Bed points={[[8, y(20)], [392, y(20)]]} base={y(20) + 12} /><rect x="86" y={y(0) - 10} width="34" height="12" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="2" /><rect x="8" y={y(0) + 2} width="190" height={y(2) - y(0) - 4} fill={tone.fault} fillOpacity=".25" /><rect x="8" y={y(18.5)} width="190" height={y(20) - y(18.5)} fill={tone.fault} fillOpacity=".25" /><path d={`M100 ${y(0) + 2}L46 ${y(20)}M106 ${y(0) + 2}L160 ${y(20)}`} stroke={tone.sent} strokeWidth="2" strokeOpacity=".7" /><path d={flow.map(cell => `M8 ${y(cell.depth + 0.5)}H198`).join('')} stroke={tone.frame} strokeWidth=".9" />
    {flow.filter((_, k) => k % 2 === 0).map(cell => <Arrow key={cell.depth} x1={210} y1={y(cell.depth)} x2={210 + cell.eastEstimate * 90} y2={y(cell.depth)} color={tone.water} width={2} head={7} />)}<Mark x={284} y={y(1.4)} anchor="start" color={tone.fault}>too soon</Mark><Mark x={296} y={y(10)} anchor="start">one speed</Mark><Mark x={296} y={y(12.7)} anchor="start">for each cell</Mark><Mark x={276} y={y(19)} anchor="start" color={tone.fault}>bed echo mixes</Mark><Note x={200} y={190}>later echoes come from deeper cells</Note></>;
}

function PairsDisagree() {
  return <>{[[104, 'same water below', [40, 40]], [296, 'different water below', [22, 58]]].map(([x, t, [a, b]], k) => <g key={t}><Mark x={x} y={18}>{t}</Mark><rect x={x - 88} y="28" width="176" height="104" fill={tone.water} fillOpacity=".09" /><rect x={x - 14} y="32" width="28" height="11" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="1.8" /><path d={`M${x - 5} 43L${x - 56} 116M${x + 5} 43L${x + 56} 116`} stroke={tone.sent} strokeWidth="1.8" strokeOpacity=".7" /><Arrow x1={x - 56 - a / 2} y1={118} x2={x - 56 + a / 2} y2={118} color={tone.water} width={2.8} /><Arrow x1={x + 56 - b / 2} y1={118} x2={x + 56 + b / 2} y2={118} color={tone.water} width={2.8} />{k ? <Cross x={x} y={154} /> : <Tick x={x} y={154} />}</g>)}<Note x={104} y={182}>both pairs agree</Note><Note x={296} y={182}>error velocity grows</Note></>;
}

function ReplyDelay() {
  const x = t => 24 + t * 840;
  return <><Mark x={200} y={18}>0.420 s on the clock</Mark><Span x1={x(0)} y1={32} x2={x(0.42)} y2={32} />{[[0, 0.2, 'sound out', '0.200 s', tone.sent], [0.2, 0.22, '', '', tone.fault], [0.22, 0.42, 'sound back', '0.200 s', tone.echo]].map(([a, b, t, v, color]) => <g key={a}><rect x={x(a)} y="48" width={x(b) - x(a)} height="42" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" />{t && <><Mark x={(x(a) + x(b)) / 2} y={66}>{t}</Mark><Mark x={(x(a) + x(b)) / 2} y={83} mono>{v}</Mark></>}</g>)}<Mark x={x(0.21)} y={110} color={tone.fault}>reply wait 0.020 s</Mark><Mark x={200} y={140} color={tone.derived}>1500 m/s × 0.400 s ÷ 2 = 300 m</Mark><Note x={200} y={162}>only the time spent travelling counts</Note></>;
}

function CirclesMeet() {
  const [ox, oy, s] = [122, 142, 9.4]; const at = ([e, n]) => [ox + e * s, oy - n * s]; const beacons = [[[0, 0], 5], [[10, 0], Math.sqrt(65)], [[0, 10], Math.sqrt(45)]]; const [fx, fy] = at([3, 4]);
  const clip = 'sonar-lbl-frame';
  return <><clipPath id={clip}><rect x="8" y="8" width="246" height="186" /></clipPath><rect x="8" y="8" width="246" height="186" fill={tone.water} fillOpacity=".08" /><g clipPath={`url(#${clip})`}>{beacons.map(([p, r]) => { const [x, y] = at(p); return <circle key={r} cx={x} cy={y} r={r * s} fill="none" stroke={tone.echo} strokeWidth="2" />; })}</g>{beacons.map(([p, r], k) => { const [x, y] = at(p); return <g key={r}><rect x={x - 6} y={y - 6} width="12" height="12" fill={c.ink} /><Label x={x + (k === 1 ? 14 : -14)} y={y + 5} size={13}>{k + 1}</Label></g>; })}<circle cx={fx} cy={fy} r="6" fill={tone.derived} /><Mark x={264} y={38} anchor="start">beacon 1: 5.00 m</Mark><Mark x={264} y={60} anchor="start">beacon 2: 8.06 m</Mark><Mark x={264} y={82} anchor="start">beacon 3: 6.71 m</Mark><Mark x={264} y={116} anchor="start" color={tone.derived}>robot: 3 m east,</Mark><Mark x={264} y={134} anchor="start" color={tone.derived}>4 m north</Mark><Note x={264} y={172} anchor="start">seen from above</Note></>;
}

function SmallHeadBearing() {
  return <><Sea y={32} bed={158} base={170} /><Boat x={84} y={32} s={1.2} /><g>{[-9, -3, 3, 9].map(d => <circle key={d} cx={84 + d} cy={48} r="2.6" fill={tone.echo} />)}</g><Robot x={296} y={126} /><path d="M92 54L268 116" stroke={tone.echo} strokeWidth="2.4" />{[0, 1, 2].map(k => <path key={k} d={`M${128 + 20 * k - 9} ${64 + 7 * k + 25}L${128 + 20 * k + 9} ${64 + 7 * k - 23}`} stroke={tone.echo} strokeWidth="1.8" />)}<Guide d="M84 54V146" /><AngleArc cx={84} cy={54} r={72} startDeg={19} endDeg={90} color={tone.derived} /><Mark x={150} y={136} color={tone.derived}>direction</Mark><Mark x={228} y={84} anchor="start" color={tone.echo}>distance</Mark><Mark x={256} y={20}>elements only centimetres apart</Mark></>;
}

function AngleErrorGrows() {
  const [ox, oy] = [40, 92]; const spread = 3.4 * rad; const x = r => ox + r * 0.53;
  return <><path d={`M${ox} ${oy}L${x(640)} ${oy - 340 * Math.tan(spread) * 1.9}V${oy + 340 * Math.tan(spread) * 1.9}Z`} fill={tone.derived} fillOpacity=".18" /><path d={`M${ox} ${oy}H${x(640)}`} stroke={tone.echo} strokeWidth="2" />{[[300, '1.05 m'], [600, '2.09 m']].map(([r, t]) => { const h = r * 0.53 * Math.tan(spread) * 1.9; return <g key={r}><Span x1={x(r)} y1={oy - h - 2} x2={x(r)} y2={oy + h + 2} color={tone.derived} /><Mark x={x(r)} y={oy - h - 14} color={tone.derived}>{t}</Mark><Mark x={x(r)} y={oy + h + 24}>{r + ' m away'}</Mark></g>; })}<circle cx={ox} cy={oy} r="6" fill={c.ink} /><Mark x={ox} y={oy - 16}>vessel</Mark><Note x={165} y={170}>the same 0.2° doubt, drawn far too wide</Note></>;
}

function BeaconSpread() {
  const arc = ([bx, by], [fx, fy], w) => { const r = Math.hypot(fx - bx, fy - by); const a = Math.atan2(fy - by, fx - bx); const p = (q, t) => `${(bx + q * Math.cos(t)).toFixed(1)} ${(by + q * Math.sin(t)).toFixed(1)}`; const d = 34 / r; return <path key={bx + ':' + by} d={`M${p(r - w, a - d)}A${r - w} ${r - w} 0 0 1 ${p(r - w, a + d)}L${p(r + w, a + d)}A${r + w} ${r + w} 0 0 0 ${p(r + w, a - d)}Z`} fill={tone.echo} fillOpacity=".3" stroke={tone.echo} strokeWidth="1.2" />; };
  return <>{[[104, 'beacons spread out', [[30, 150], [178, 150]], 'small overlap'], [296, 'beacons close together', [[280, 158], [312, 158]], 'long, thin overlap']].map(([x, t, list, n]) => <g key={t}><Mark x={x} y={18}>{t}</Mark>{list.map(b => arc(b, [x, 78], 5))}{list.map(([a, b]) => <rect key={a} x={a - 6} y={b - 6} width="12" height="12" fill={c.ink} />)}<circle cx={x} cy="78" r="3.600" fill={tone.derived} /><Note x={x} y={188}>{n}</Note></g>)}</>;
}

function MessageTiming() {
  const x = t => 92 + t * 196;
  return <><Mark x={82} y={45} anchor="end">vessel</Mark><Mark x={82} y={131} anchor="end">robot</Mark><path d={`M${x(0)} 40H${x(1.5)}M${x(0)} 126H${x(1.5)}`} stroke={tone.frame} strokeWidth="2" /><Arrow x1={x(0)} y1={40} x2={x(0.6)} y2={124} color={tone.sent} /><path d={`M${x(0.6)} 126H${x(0.8)}`} stroke={tone.fault} strokeWidth="6" /><Arrow x1={x(0.8)} y1={126} x2={x(1.4)} y2={42} color={tone.echo} />{[[0, '0 s', 26], [1.4, '1.40 s', 26], [0.6, '0.60 s', 148], [0.8, '0.80 s', 148]].map(([t, n, y]) => <Label key={t} x={x(t) + (t === 0.6 ? -12 : t === 0.8 ? 20 : 0)} y={y} size={13} mono>{n}</Label>)}<Mark x={x(0.3) + 22} y={76} anchor="start" color={tone.sent}>900 m</Mark><Note x={200} y={174}>no answer can arrive sooner, however fast the computers are</Note></>;
}

function LateCopies() {
  const bits = [1, 0, 1, 1, 0]; const row = (y, shift, w, gap, color) => bits.map((b, k) => <g key={k}><rect x={70 + shift + k * (w + gap)} y={y} width={w} height="20" fill={color} fillOpacity={b ? 0.6 : 0.1} stroke={color} strokeWidth="1.4" /></g>);
  return <><Mark x={14} y={20} anchor="start">no gaps</Mark><Mark x={62} y={45} anchor="end">direct</Mark><Mark x={62} y={71} anchor="end">late</Mark>{row(30, 0, 24, 0, tone.sent)}{row(56, 34, 24, 0, tone.fault)}<Mark x={300} y={58}>mixed up</Mark><Mark x={14} y={110} anchor="start">same symbols with gaps</Mark><Mark x={62} y={135} anchor="end">direct</Mark><Mark x={62} y={161} anchor="end">late</Mark>{row(120, 0, 24, 36, tone.sent)}{row(146, 34, 24, 36, tone.fault)}<Note x={200} y={190}>the late copy now falls in the gaps</Note></>;
}

function DriftAndFix() {
  return <FigurePlot x={48} y={32} w={334} h={104} xDomain={[0, 240]} yDomain={[0, 1.6]} xTicks={[0, 60, 120, 180, 240]} yTicks={[[0, '0'], [0.6, '0.6'], [1.2, '1.2']]} xLabel="Time (s)" yLabel="Position error (m)">{(px, py) => <>{[0, 1, 2, 3].map(k => <Curve key={k} points={[[60 * k, 0.05], [60 * k + 60, 1.25]]} px={px} py={py} tone={tone.fault} />)}{[1, 2, 3].map(k => <Arrow key={k} x1={px(60 * k)} y1={py(1.25)} x2={px(60 * k)} y2={py(0.1)} color={tone.echo} width={1.800} />)}<Mark x={px(30)} y={py(1.38)} color={tone.fault}>drift</Mark><Mark x={px(150)} y={py(1.38)} color={tone.echo}>sound fix pulls it back</Mark></>}</FigurePlot>;
}

export default {
  'seafloor-mapping-systems-introduction': [170, ThreeProducts], 'time-speed-angle': [190, TimeSpeedAngle],
  'single-beam-echo-sounding': [188, SlopeNearestFirst], 'add-the-draft': [192, AddTheDraft], 'bar-check-patterns': [202, BarCheck],
  'multibeam-swath-geometry': [188, FanWidth], 'smile-and-frown': [192, SmileAndFrown],
  'side-scan-imaging-and-backscatter': [202, ShadowTriangle], 'slant-to-ground': [194, SlantToGround], 'wreck-in-the-image': [190, WreckImage], 'wider-far-away': [174, WiderFarAway],
  'currents-positioning-and-platforms-introduction': [192, DriftingSpecks], 'reply-finds-the-robot': [192, ReplyFindsRobot],
  'adcp-current-profiling': [172, OpposingBeams], 'depth-cells': [198, DepthCells], 'pairs-disagree': [190, PairsDisagree],
  'acoustic-positioning': [202, CirclesMeet], 'reply-delay': [170, ReplyDelay], 'small-head-bearing': [174, SmallHeadBearing], 'angle-error-grows': [174, AngleErrorGrows], 'beacon-spread': [196, BeaconSpread],
  'acoustic-communication-and-robotics': [182, MessageTiming], 'late-copies': [198, LateCopies], 'drift-and-fix': [182, DriftAndFix],
};
