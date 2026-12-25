import React, { useId } from 'react';
import { dipoleFieldLoops, finiteDistanceField, outwardFlow, shortDipoleResistance, smallAntennaLimit } from '../labs/field-models.js';
import { arrayFactor, dipoleField, tapers } from '../labs/pattern-models.js';
import { fieldAt } from '../labs/polarisation-models.js';
import { Arrow, ArrowSum, Bar, Box, c, Cross, Curve, Dipole, Dish, Dot, FigurePlot, Fronts, Guide, Mark, Note, PolarCurve, samples, show, Span, tone, Wave } from './parts.jsx';

const rad = degrees => degrees * Math.PI / 180;
const outline = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
const decibels = value => 20 * Math.log10(Math.max(value, 1e-4));

/** Field lines of an oscillating short wire, from the exact field. `scale` is the length of one wavelength. Arrowheads sit on the tops of the innermost loops. */
export function FieldLoops({ x, y, scale, phase, levels = [0.3, 0.55, 0.85], reach = 2.4, box }) {
  const id = useId();
  const [x1, y1, w, h] = box;
  const loops = [1, -1].flatMap(side => levels.flatMap(level => dipoleFieldLoops(phase, level, reach).map((loop, k) =>
    ({ key: `${side} ${level} ${k}`, level, points: loop.map(([a, b]) => [x + side * scale * a, y - scale * b]) }))));
  return <g><clipPath id={id}><rect x={x1} y={y1} width={w} height={h} /></clipPath><g clipPath={`url(#${id})`}>
    {loops.map(({ key, points }) => <path key={key} d={outline(points) + 'Z'} fill="none" stroke={tone.sent} strokeWidth="1.7" strokeLinejoin="round" />)}
    {loops.filter(({ level }) => level === Math.max(...levels)).map(({ key, points }) => {
      const top = points.reduce((best, point, i) => point[1] < points[best][1] ? i : best, 0);
      const [[ax, ay], [bx]] = [points[top], points[(top + 1) % points.length]];
      const way = Math.sign(bx - ax) * 6;
      return y - ay > 20 && Math.abs(ax - x) < w / 2 - 10 && <Arrow key={key} x1={ax - way} y1={ay} x2={ax + way} y2={ay} color={tone.sent} width={1.7} head={11} />;
    })}</g></g>;
}

/* Radiated fields and received power */

function LoopsLeave() {
  return <><FieldLoops x={200} y={112} scale={98} phase={0.4} box={[4, 4, 392, 216]} /><path d="M200 101V123" stroke={tone.current} strokeWidth="6" strokeLinecap="round" /><Arrow x1={330} y1={112} x2={388} y2={112} color={c.ink} /><Arrow x1={70} y1={112} x2={12} y2={112} color={c.ink} /><Mark x={200} y={238}>short wire in the middle, loops travelling outwards</Mark></>;
}

function SwingOrLeave() {
  return <FigurePlot x={52} y={36} w={330} h={130} xDomain={[0, 2]} yDomain={[-2, 4]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-2, 0, 1, 2, 4]} xLabel="Time (cycles)" yLabel="Outward power (average = 1)">{(px, py) => <><rect x={px(0)} y={py(0)} width={px(2) - px(0)} height={py(-2) - py(0)} fill={tone.fault} fillOpacity=".1" /><Curve points={samples(t => outwardFlow(0.12, 2 * Math.PI * t), 0, 2, 160)} px={px} py={py} tone={tone.back} dash="7 4" /><Curve points={samples(t => outwardFlow(3, 2 * Math.PI * t), 0, 2, 160)} px={px} py={py} tone={tone.sent} width={2.8} /><Mark x={px(1)} y={py(-1.5)} color={tone.fault}>flowing back to the wire</Mark></>}</FigurePlot>;
}

function FourQuestions() {
  return <><PolarCurve x={34} y={84} r={56} value={a => Math.cos(rad(a - 90)) > 0 ? Math.cos(rad(a - 90)) ** 4 : 0} /><circle cx="150" cy="84" r="14" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="4 3" /><PolarCurve x={150} y={84} r={42} value={a => ((1 + Math.cos(rad(a))) / 2) ** 2} />
    <circle cx="250" cy="84" r="38" fill="none" stroke={tone.frame} strokeWidth="1.8" /><Arrow x1={226} y1={102} x2={276} y2={65} color={tone.sent} width={3} />
    <Dipole x={316} y={84} h={30} /><Fronts x={316} y={84} radii={[18, 32]} from={-46} to={46} /><path d="M368 48V120M382 48V120" stroke={tone.sent} strokeWidth="2.2" />
    {[[50, 'Where?', 'pattern'], [150, 'How much?', 'gain'], [250, 'Which tilt?', 'polarisation'], [350, 'How far?', 'far field']].map(([x, q, a]) => <g key={q}><Mark x={x} y={24}>{q}</Mark><Note x={x} y={148}>{a}</Note></g>)}</>;
}

function ZeroDirections() {
  const [x, y] = [120, 128];
  return <><path d={`M${x} 34V222`} stroke={tone.current} strokeWidth="6" strokeLinecap="round" /><Guide d={`M${x} ${y}H350`} /><Arrow x1={x} y1={y} x2={x + 180 * Math.cos(rad(30))} y2={y - 180 * Math.sin(rad(30))} color={tone.sent} width={3} /><Fronts x={x} y={y} radii={[62]} from={-90} to={-30} color={tone.total} /><Fronts x={x} y={y} radii={[104]} from={-30} to={0} color={tone.limit} />
    <Mark x={134} y={54} anchor="start" color={tone.total}>60° from the wire</Mark><Mark x={232} y={108} anchor="start" color={tone.limit}>30° above broadside</Mark><Mark x={306} y={32}>one direction</Mark><Mark x={302} y={146}>broadside</Mark><Mark x={106} y={46} anchor="end">wire</Mark><Note x={250} y={206}>the two angles add up to 90°</Note></>;
}

function ThirtyBehind() {
  const [x, y, r] = [74, 88, 54];
  return <><circle cx={x} cy={y} r={r} fill="none" stroke={tone.frame} strokeWidth="1.4" /><Arrow x1={x} y1={y} x2={x + r} y2={y} color={tone.sent} width={3} /><Arrow x1={x} y1={y} x2={x + r * Math.cos(rad(30))} y2={y + r * Math.sin(rad(30))} color={tone.back} width={3} dashed="6 3" /><Fronts x={x} y={y} radii={[30]} from={0} to={30} color={c.ink} width={1.8} /><Mark x={x} y={22}>as arrows</Mark><Mark x={x + 6} y={162} color={tone.back}>phase −30°</Mark>
    <path d="M166 88H388" stroke={tone.frame} strokeWidth="1.4" /><Wave x1={166} x2={388} y={88} a={48} cycles={1.5} phase={Math.PI / 2} color={tone.sent} width={2.8} /><Wave x1={166} x2={388} y={88} a={48} cycles={1.5} phase={Math.PI / 2 - rad(30)} color={tone.back} dash="7 4" /><Mark x={277} y={22}>as time passes</Mark><Guide d={`M314 32V88M${314 + 148 / 12} 32V88`} /><Mark x={277} y={162} color={tone.back}>the peak comes 1/12 cycle later</Mark></>;
}

function SquareTheField() {
  return <>{[[76, 1, 'power 1', '0 dB', 'field 1'], [208, Math.SQRT1_2, 'power ½', '−3 dB', 'field 0.71'], [324, 0.5, 'power ¼', '−6 dB', 'field 0.5']].map(([x, field, power, db, name]) => <g key={name}><rect x={x - 54 * field} y={130 - 108 * field} width={108 * field} height={108 * field} fill={tone.total} fillOpacity=".22" stroke={tone.total} strokeWidth="1.8" /><Arrow x1={x - 54 * field} y1={136} x2={x + 54 * field} y2={136} color={tone.sent} width={3} /><Mark x={x} y={158} color={tone.sent}>{name}</Mark><Mark x={x} y={178}>{power}</Mark><Mark x={x} y={196}>{db}</Mark></g>)}</>;
}

function SineField() {
  const [x, y, r] = [200, 122, 98];
  return <><PolarCurve x={x} y={y} r={r} value={a => dipoleField(rad(a), 0.02) / dipoleField(Math.PI / 2, 0.02)} /><path d={`M${x} ${y - 13}V${y + 13}`} stroke={tone.current} strokeWidth="7" strokeLinecap="round" /><Guide d={`M${x} 18V226`} /><Arrow x1={x} y1={y} x2={x + r} y2={y} color={tone.total} /><Arrow x1={x} y1={y} x2={x + r * 0.5} y2={y - r * 0.5} color={tone.total} /><Mark x={x + 8} y={22} anchor="start">nothing along the wire</Mark><Mark x={x + r + 8} y={y + 5} anchor="start">1 at 90°</Mark><Mark x={x + r * 0.5 + 16} y={y - r * 0.5 - 6} anchor="start">0.71 at 45°</Mark><Mark x={x - r - 6} y={y + 5} anchor="end">same all round</Mark></>;
}

function ResistanceBySize() {
  return <FigurePlot x={52} y={34} w={330} h={126} xDomain={[0, 0.1]} yDomain={[0, 9]} xTicks={[0, 0.025, 0.05, 0.075, 0.1]} yTicks={[0, 2, 4, 6, 8]} xLabel="Length (wavelengths)" yLabel="Radiation resistance (Ω)">{(px, py) => <><Curve points={samples(shortDipoleResistance, 0, 0.1)} px={px} py={py} tone={tone.sent} width={2.8} /><Guide d={`M${px(0.05)} ${py(0)}V${py(1.97)}H${px(0)}M${px(0.1)} ${py(7.9)}H${px(0)}`} /><Dot x={px(0.05)} y={py(1.97)} /><Dot x={px(0.1)} y={py(7.9)} /><Mark x={px(0.047)} y={py(2.9)} anchor="end">half the length: 2.0 Ω</Mark><Mark x={px(0.093)} y={py(8.15)} anchor="end">7.9 Ω</Mark></>}</FigurePlot>;
}

function TwoSmallSources() {
  // One length for a directivity of 1, so the reach of each curve is its directivity.
  const unit = 39;
  return <><PolarCurve x={100} y={100} r={1.5 * unit} value={a => Math.sin(rad(a)) ** 2} /><path d="M100 88V112" stroke={tone.current} strokeWidth="6" strokeLinecap="round" /><PolarCurve x={248} y={100} r={3 * unit} value={a => ((1 + Math.sin(rad(a))) / 2) ** 2} color={tone.back} /><path d="M248 88V112" stroke={tone.current} strokeWidth="6" strokeLinecap="round" /><circle cx="248" cy="100" r="9" fill="none" stroke={tone.current} strokeWidth="2.6" /><Mark x={100} y={22}>current element</Mark><Mark x={296} y={22}>element and loop together</Mark><Mark x={100} y={182}>1.5 times, 1.76 dBi</Mark><Mark x={296} y={182}>3 times, 4.77 dBi</Mark><Note x={200} y={206}>peak power compared with an even spread</Note></>;
}

function ThreeRegions() {
  return <><rect x="26" y="50" width="8" height="84" fill={tone.frame} /><Mark x={30} y={40}>D</Mark>{[[34, 66, tone.limit], [100, 128, tone.back], [228, 164, tone.sent]].map(([x, w, color]) => <rect key={x} x={x} y="46" width={w} height="92" fill={color} fillOpacity=".13" />)}
    {[54, 76].map(x => <path key={x} d={`M${x} 60c16 10 -16 20 0 30s-16 20 0 34`} fill="none" stroke={tone.limit} strokeWidth="2" />)}{[[118, 14], [150, 11], [182, 8], [212, 6]].map(([x, bow]) => <path key={x} d={`M${x} 54Q${x + 2 * bow} 92 ${x} 130`} fill="none" stroke={tone.back} strokeWidth="2.2" />)}{[256, 288, 320, 352].map(x => <path key={x} d={`M${x} 54V130`} stroke={tone.sent} strokeWidth="2.2" />)}<Arrow x1={362} y1={92} x2={388} y2={92} color={tone.sent} />
    <Guide d="M100 30V160M228 30V160" color={c.ink} /><Mark x={100} y={22}>0.62√(D³/λ)</Mark><Mark x={228} y={22}>2D²/λ</Mark><Mark x={52} y={158}>reactive</Mark><Mark x={164} y={158}>Fresnel</Mark><Mark x={310} y={158}>far field</Mark><Note x={52} y={178}>stores</Note><Note x={164} y={178}>curved fronts</Note><Note x={310} y={178}>flat fronts, settled pattern</Note></>;
}

function EdgePath() {
  const [px, y] = [352, 104]; const long = Math.hypot(312, 76);
  return <><path d="M40 28V180" stroke={tone.frame} strokeWidth="6" /><path d={`M40 ${y}H${px}`} stroke={tone.sent} strokeWidth="2.6" /><path d={`M40 28L${px} ${y}`} stroke={tone.back} strokeWidth="2.6" strokeDasharray="7 4" /><Fronts x={px} y={y} radii={[312]} from={180} to={194} color={c.muted} dash="4 4" /><path d={`M40 28L${40 + (long - 312) * 312 / long + 3} ${28 + (long - 312) * 76 / long + 1}`} stroke={tone.limit} strokeWidth="6" /><Dot x={px} y={y} /><Mark x={px} y={y + 26}>observer</Mark><Mark x={190} y={y + 20} color={tone.sent}>from the centre: R</Mark><Mark x={214} y={52} anchor="start" color={tone.back}>from the edge</Mark><Mark x={62} y={24} anchor="start" color={tone.limit}>extra path D²/(8R)</Mark><Span x1={22} y1={28} x2={22} y2={180} /><Mark x={8} y={y + 5} anchor="start">D</Mark><Note x={222} y={176}>at R = 2D²/λ the extra path is λ/16</Note></>;
}

function PatternWithDistance() {
  const at = distance => angle => Math.max(-30, decibels(finiteDistanceField(10, distance, angle)));
  return <FigurePlot x={48} y={34} w={334} h={136} xDomain={[-18, 18]} yDomain={[-30, 0]} xTicks={[[-18, '−18°'], [-9, '−9°'], [0, '0°'], [9, '9°'], [18, '18°']]} yTicks={[-30, -20, -10, 0]} xLabel="Angle from the beam centre" yLabel="Level (dB)">{(px, py) => <><Curve points={samples(at(1000), -18, 18, 240)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={samples(at(30), -18, 18, 240)} px={px} py={py} tone={tone.back} dash="7 4" /><Mark x={px(17)} y={py(-4)} anchor="end" color={tone.back}>dashed: too close</Mark><Mark x={px(-17)} y={py(-4)} anchor="start" color={tone.sent}>solid: far away</Mark></>}</FigurePlot>;
}

function TwoCuts() {
  return <>{[[104, 'E-plane', 'contains the electric field'], [298, 'H-plane', 'contains the magnetic field']].map(([x, name, note], k) => <g key={name}><path d={k ? `M${x - 86} 126L${x - 40} 76H${x + 90}L${x + 44} 126Z` : `M${x - 80} 40H${x + 80}V156H${x - 80}Z`} fill={k ? tone.current : tone.sent} fillOpacity=".12" stroke={k ? tone.current : tone.sent} strokeWidth="1.8" /><path d={k ? `M${x - 34} 101C${x + 6} 74 ${x + 74} 88 ${x + 74} 98S${x} 124 ${x - 34} 101Z` : `M${x - 50} 98C${x} 62 ${x + 66} 80 ${x + 66} 98S${x} 134 ${x - 50} 98Z`} fill={tone.total} fillOpacity=".25" stroke={tone.total} strokeWidth="2.2" />
    {k ? <Arrow x1={x - 34} y1={101} x2={x - 56} y2={122} color={tone.current} width={3} /> : <Arrow x1={x - 50} y1={98} x2={x - 50} y2={54} color={tone.sent} width={3} />}<Mark x={x} y={22}>{name}</Mark><Note x={x} y={180}>{note}</Note></g>)}<Mark x={66} y={62} anchor="start" color={tone.sent}>E</Mark><Mark x={254} y={122} anchor="start" color={tone.current}>H</Mark></>;
}

const eight = angle => arrayFactor({ alpha: rad(angle), count: 8, spacing: 0.5 });
function LobeNames() {
  return <FigurePlot x={48} y={36} w={334} h={150} xDomain={[-90, 90]} yDomain={[-30, 0]} xTicks={[[-90, '−90°'], [-45, '−45°'], [0, '0°'], [45, '45°'], [90, '90°']]} yTicks={[-30, -20, -10, [-3, '−3'], 0]} xLabel="Angle from broadside" yLabel="Level below the peak (dB)">{(px, py) => <><Curve points={samples(a => Math.max(-30, decibels(eight(a))), -90, 90, 720)} px={px} py={py} tone={tone.sent} width={2.6} /><Guide d={`M${px(-90)} ${py(-3)}H${px(90)}`} color={tone.limit} /><Arrow x1={px(20)} y1={py(-6.5)} x2={px(8)} y2={py(-3.6)} color={tone.limit} /><Mark x={px(22)} y={py(-6.8)} anchor="start" color={tone.limit}>half power: 12.8° wide</Mark><Mark x={px(-11)} y={py(-7)} anchor="end">main lobe</Mark><Mark x={px(58)} y={py(-12.2)}>sidelobe</Mark><Dot x={px(14.48)} y={py(-29.2)} color={tone.fault} /><Mark x={px(-14.5)} y={py(-26)} anchor="end" color={tone.fault}>null</Mark><Dot x={px(-14.48)} y={py(-29.2)} color={tone.fault} /></>}</FigurePlot>;
}

function BeamPatch() {
  const [x, y, r] = [112, 102, 82];
  const on = (lon, lat) => [x + r * Math.cos(rad(lat)) * Math.sin(rad(lon)), y - r * Math.sin(rad(lat))];
  const run = (n, at) => Array.from({ length: n + 1 }, (_, k) => at(k / n));
  return <><circle cx={x} cy={y} r={r} fill={tone.frame} fillOpacity=".08" stroke={tone.frame} strokeWidth="2" />{[-60, -40, -20, 0, 20, 40, 60].map(lat => <path key={lat} d={outline(run(20, t => on(-90 + 180 * t, lat)))} fill="none" stroke={c.axis} strokeWidth="1" />)}{[-60, -40, -20, 0, 20, 40, 60].map(lon => <path key={lon} d={outline(run(20, t => on(lon, -90 + 180 * t)))} fill="none" stroke={c.axis} strokeWidth="1" />)}<path d={outline([...run(6, t => on(20 + 20 * t, 0)), ...run(6, t => on(40, 20 * t)), ...run(6, t => on(40 - 20 * t, 20)), ...run(6, t => on(20, 20 - 20 * t))]) + 'Z'} fill={tone.sent} fillOpacity=".55" stroke={tone.sent} strokeWidth="2" /><Guide d="M166 90L216 66" color={c.ink} /><Mark x={220} y={64} anchor="start">beam 20° by 20°</Mark><Note x={220} y={84} anchor="start">400 square degrees</Note><Mark x={220} y={124} anchor="start">whole sphere</Mark><Note x={220} y={144} anchor="start">41,253 square degrees</Note><Mark x={220} y={180} anchor="start" color={tone.total}>about 103 to 1</Mark></>;
}

function EvenSpread() {
  const [x, y, r] = [150, 112, 32];
  return <><circle cx={x} cy={y} r={r} fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 4" /><PolarCurve x={x} y={y} r={3 * r} value={a => ((1 + Math.sin(rad(a))) / 2) ** 2} width={2.8} /><circle cx={x} cy={y} r="4" fill={c.ink} /><Guide d={`M${x + r} ${y}V200M${x + 3 * r} ${y}V200`} /><Span x1={x} y1={192} x2={x + r} y2={192} color={tone.limit} /><Mark x={x + 3} y={178} color={tone.limit}>1</Mark><Mark x={x + 3 * r + 8} y={197} anchor="start" color={tone.sent}>3 times as far out</Mark><Mark x={12} y={58} anchor="start" color={tone.limit}>even spread, U₀</Mark><Mark x={236} y={58} anchor="start" color={tone.sent}>real antenna, U</Mark><Note x={200} y={24}>both send out the same total power</Note></>;
}

function PowerFlow() {
  const watts = 22; const top = 50;
  const [back, heat] = [5 * 0.0398, 5 * 0.96 * 0.2];
  return <><rect x="14" y={top} width="100" height={5 * watts} fill={tone.sent} fillOpacity=".28" stroke={tone.sent} strokeWidth="1.8" /><rect x="114" y={top + back * watts} width="106" height={(5 - back) * watts} fill={tone.sent} fillOpacity=".28" stroke={tone.sent} strokeWidth="1.8" /><rect x="220" y={top + (back + heat) * watts} width="110" height={(5 - back - heat) * watts} fill={tone.sent} fillOpacity=".28" stroke={tone.sent} strokeWidth="1.8" /><path d={`M114 ${top}H220v${back * watts}H114Z`} fill={tone.back} stroke={tone.back} /><path d={`M220 ${top + back * watts}H330v${heat * watts}H220Z`} fill={tone.fault} fillOpacity=".35" stroke={tone.fault} strokeWidth="1.8" /><Arrow x1={332} y1={118} x2={386} y2={118} color={tone.sent} width={4} head={12} />
    <Mark x={64} y={108}>5.00 W</Mark><Mark x={167} y={112}>4.80 W</Mark><Mark x={275} y={122}>3.84 W</Mark><Mark x={64} y={182}>available</Mark><Mark x={167} y={182}>accepted</Mark><Mark x={275} y={182}>radiated</Mark><Mark x={120} y={40} anchor="start" color={tone.back}>0.20 W reflected</Mark><Mark x={336} y={72} anchor="start" color={tone.fault}>0.96 W</Mark><Mark x={336} y={89} anchor="start" color={tone.fault}>is heat</Mark><Note x={200} y={208}>directivity only decides how the 3.84 W is shared out</Note></>;
}

function CatchArea() {
  // 7.95 units per centimetre: the wave repeats every 5.17 cm and the dipole is 2.58 cm long.
  return <>{[17, 58, 99].map(x => <path key={x} d={`M${x} 36V168`} stroke={tone.sent} strokeWidth="2.2" />)}<Arrow x1={105} y1={102} x2={135} y2={102} color={tone.sent} /><rect x="142" y="42" width="116" height="116" fill={tone.back} fillOpacity=".25" stroke={tone.back} strokeWidth="2.2" /><Dish x={194} y={100} r={24} flip /><rect x="322" y="93" width="15" height="15" fill={tone.back} fillOpacity=".4" stroke={tone.back} strokeWidth="2" /><Dipole x={308} y={100} h={20.5} /><Mark x={200} y={180}>20 dBi: 213 cm²</Mark><Mark x={326} y={180}>dipole: 3.5 cm²</Mark><Mark x={58} y={22}>5.8 GHz wave</Mark><Note x={262} y={22}>area that each one collects from</Note></>;
}

function BothWays() {
  const beam = a => Math.max(0, Math.cos(rad(a - 90))) ** 10;
  return <>{[[34, 'sending'], [232, 'receiving']].map(([x, name], k) => <g key={name}><PolarCurve x={x + 28} y={86} r={104} value={beam} color={k ? tone.back : tone.sent} /><Dish x={x} y={86} r={28} />{k ? <Arrow x1={x + 146} y1={86} x2={x + 62} y2={86} color={tone.back} width={3} /> : <Arrow x1={x + 62} y1={86} x2={x + 146} y2={86} color={tone.sent} width={3} />}<Mark x={x + 72} y={24}>{name}</Mark></g>)}<Note x={200} y={160}>same beam, same gain, same impedance</Note></>;
}

function FriisSteps() {
  const y = level => 36 + (45 - level) * 1.15;
  const stops = [['sent', 20], ['+20 dBi', 40], ['path', -73.74], ['+10 dBi', -63.74]];
  return <>{stops.map(([name, level], k) => <g key={name}><path d={`M${54 + 92 * k - 32} ${y(level)}h64`} stroke={k < 2 ? tone.sent : tone.back} strokeWidth="3.6" />{k > 0 && <path d={`M${54 + 92 * k - 46} ${y(stops[k - 1][1])}V${y(level)}`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 3" />}<Mark x={54 + 92 * k} y={204}>{name}</Mark><Mark x={54 + 92 * k + (k === 2 ? 6 : 0)} y={y(level) - 9} mono>{show(level, k < 2 ? 0 : 1)}</Mark></g>)}<Mark x={202} y={100} anchor="start">2 km of space takes 113.7 dB</Mark><Note x={10} y={18} anchor="start">level (dBm)</Note></>;
}

const spun = (x, y, r, ratio, delta) => outline(Array.from({ length: 73 }, (_, k) => { const [a, b] = fieldAt(ratio, delta, 5 * k); return [x + r * a, y + r * b]; }));
function TraceArrow({ x, y, r, ratio, delta, at }) {
  const [p, q] = [fieldAt(ratio, delta, at - 4), fieldAt(ratio, delta, at)];
  return <Arrow x1={x + r * p[0]} y1={y + r * p[1]} x2={x + r * q[0]} y2={y + r * q[1]} color={tone.sent} width={2.6} head={11} />;
}
function ThreeTraces() {
  return <>{[[74, 1, 0, 'linear', 'in step'], [200, 0.5, -90, 'elliptical', 'half size, 90° behind'], [326, 1, -90, 'circular', 'equal, 90° behind']].map(([x, ratio, delta, name, note]) => <g key={name}><Guide d={`M${x - 52} 88H${x + 52}M${x} 36V140`} /><path d={spun(x, 88, 44, ratio, delta)} fill="none" stroke={tone.sent} strokeWidth="2.8" />{delta === 0 ? <><Arrow x1={x} y1={88} x2={x + 44} y2={132} color={tone.sent} width={2.8} /><Arrow x1={x} y1={88} x2={x - 44} y2={44} color={tone.sent} width={2.8} /></> : [70, 250].map(at => <TraceArrow key={at} x={x} y={88} r={44} ratio={ratio} delta={delta} at={at} />)}<Mark x={x} y={22}>{name}</Mark></g>)}<Note x={74} y={162}>in step</Note><Note x={200} y={162}>y half as big,</Note><Note x={200} y={178}>90° behind</Note><Note x={326} y={162}>y as big,</Note><Note x={326} y={178}>90° behind</Note><Mark x={132} y={93} anchor="end">x</Mark><Mark x={82} y={136} anchor="start">y</Mark></>;
}

function EllipseAxes() {
  const [x, y, r] = [140, 112, 92]; const [ratio, delta] = [0.7, -55];
  const points = Array.from({ length: 361 }, (_, k) => fieldAt(ratio, delta, k)); const sizes = points.map(p => Math.hypot(...p)); const long = points[sizes.indexOf(Math.max(...sizes))]; const short = points[sizes.indexOf(Math.min(...sizes))];
  const way = long[0] < 0 ? -1 : 1; const angle = Math.atan2(way * long[1], way * long[0]) * 180 / Math.PI;
  return <><Guide d={`M${x - 104} ${y}H${x + 112}M${x} 14V206`} /><path d={spun(x, y, r, ratio, delta)} fill={tone.sent} fillOpacity=".08" stroke={tone.sent} strokeWidth="2.8" /><path d={`M${x - r * long[0]} ${y - r * long[1]}L${x + r * long[0]} ${y + r * long[1]}`} stroke={tone.total} strokeWidth="2.6" /><path d={`M${x - r * short[0]} ${y - r * short[1]}L${x + r * short[0]} ${y + r * short[1]}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" /><Fronts x={x} y={y} radii={[62]} from={0} to={angle} color={c.ink} /><Mark x={x + 46} y={y + 17}>τ</Mark><Mark x={258} y={y + 5} anchor="start">x</Mark><Mark x={x + 10} y={212} anchor="start">y</Mark><TraceArrow x={x} y={y} r={r} ratio={ratio} delta={delta} at={170} /><Mark x={272} y={46} anchor="start" color={tone.total}>long axis</Mark><Mark x={272} y={66} anchor="start" color={tone.limit}>short axis</Mark><Note x={262} y={160} anchor="start">axial ratio</Note><Note x={262} y={178} anchor="start">= long ÷ short</Note></>;
}

function WhatSurvives() {
  return <><path d="M18 148H386" stroke={tone.frame} strokeWidth="1.8" />{[[62, 1, 'same line'], [154, 0.75, 'line 30° off'], [246, 0.5, 'circle to line'], [338, 0, 'other circle']].map(([x, share, name]) => <g key={name}>{share ? <Bar x={x} base={148} w={48} h={100 * share} color={tone.back} text={show(100 * share, 0, '%')} /> : <><Mark x={x} y={140}>0%</Mark></>}<Mark x={x} y={168}>{name}</Mark></g>)}<Note x={154} y={188}>−1.25 dB</Note><Note x={246} y={188}>−3.01 dB</Note><Note x={62} y={188}>0 dB</Note><Note x={338} y={188}>nothing</Note><Mark x={18} y={22} anchor="start">power that gets through</Mark></>;
}

/* Wire and printed antennas */

const hump = (x1, x2, y, a) => outline(Array.from({ length: 41 }, (_, k) => [x1 + (x2 - x1) * k / 40, y - a * Math.sin(Math.PI * k / 40)]));
function StandingCurrent() {
  return <><path d="M30 92H102M110 92H182" stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><path d={hump(30, 182, 88, 48)} fill={tone.current} fillOpacity=".16" stroke={tone.current} strokeWidth="2.6" /><path d="M102 94V124M110 94V124" stroke={tone.frame} strokeWidth="2.4" /><Mark x={106} y={22}>half-wave dipole</Mark><Mark x={106} y={74} color={tone.current}>current</Mark><Mark x={106} y={142}>feed</Mark><Span x1={30} y1={160} x2={182} y2={160} /><Mark x={106} y={180}>about λ/2</Mark>
    <rect x="222" y="98" width="164" height="22" fill={tone.back} fillOpacity=".18" /><path d="M222 121H386" stroke={c.ink} strokeWidth="4" /><path d="M250 96H358" stroke={c.ink} strokeWidth="5" />{[0, 1, 2, 4, 5, 6].map(k => { const v = Math.cos(Math.PI * k / 6); const x = 256 + 16 * k; return <Arrow key={k} x1={x} y1={109 - 9 * v} x2={x} y2={109 + 9 * v} color={tone.sent} width={2} head={Math.abs(v) < 0.6 ? 4 : 6} />; })}<Mark x={304} y={22}>patch, from the side</Mark><Mark x={304} y={78} color={tone.sent}>field under the metal</Mark><Mark x={304} y={142}>ground plane</Mark><Span x1={250} y1={160} x2={358} y2={160} /><Mark x={304} y={180}>half a wave in the board</Mark></>;
}

function SharpOrBroad() {
  return <FigurePlot x={52} y={34} w={330} h={132} xDomain={[0.9, 1.1]} yDomain={[-4, 4]} xTicks={[0.9, 0.95, 1, 1.05, 1.1]} yTicks={[-4, 0, 4]} xLabel="Frequency / resonance" yLabel="Reactance / resistance">{(px, py) => <><rect x={px(0.9)} y={py(0.7)} width={px(1.1) - px(0.9)} height={py(-0.7) - py(0.7)} fill={tone.limit} fillOpacity=".16" /><Curve points={samples(f => 15 * (f - 1 / f), 0.9, 1.1)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={samples(f => 60 * (f - 1 / f), 0.9676, 1.0333)} px={px} py={py} tone={tone.fault} width={2.8} dash="7 4" /><Mark x={px(1.094)} y={py(1.1)} anchor="end" color={tone.sent}>Q = 15</Mark><Mark x={px(1.021)} y={py(3)} anchor="end" color={tone.fault}>Q = 60</Mark><Mark x={px(0.905)} y={py(-0.2)} anchor="start">easy to match</Mark></>}</FigurePlot>;
}

const half = a => dipoleField(rad(a), 0.5);
function DipoleCurrentAndPattern() {
  return <><path d="M76 38V102M76 110V174" stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><path d={outline(Array.from({ length: 41 }, (_, k) => [80 + 54 * Math.sin(Math.PI * k / 40), 38 + 136 * k / 40]))} fill={tone.current} fillOpacity=".14" stroke={tone.current} strokeWidth="2.6" /><Mark x={96} y={22}>current along the wire</Mark><Mark x={142} y={102} anchor="start" color={tone.current}>peak at</Mark><Mark x={142} y={119} anchor="start" color={tone.current}>the feed</Mark><Mark x={84} y={194}>none at the tips</Mark><Mark x={52} y={110} anchor="end">feed</Mark>
    <PolarCurve x={310} y={106} r={74} value={half} /><Guide d="M310 30V182" /><path d="M310 86V126" stroke={c.ink} strokeWidth="4" strokeLinecap="round" />{[51, 129].map(a => <Guide key={a} d={`M310 106L${310 + 84 * Math.sin(rad(a))} ${106 - 84 * Math.cos(rad(a))}`} color={tone.limit} />)}<Mark x={310} y={22}>field around it</Mark><Mark x={310} y={202}>half power: 78° wide</Mark></>;
}

function LongerDipoles() {
  return <>{[[68, 0.5, '0.5 λ', '2.15 dBi'], [200, 1, '1 λ', '3.82 dBi'], [332, 1.5, '1.5 λ', 'peak tilts away']].map(([x, length, name, note]) => { const peak = Math.max(...samples(a => dipoleField(rad(a), length), 0, 180, 360).map(([, v]) => v)); const y = 62; const across = 56 * length / 1.5; const current = t => Math.sin(Math.PI * length * (1 - Math.abs(t))); return <g key={name}><path d={`M${x - across} ${y}H${x + across}`} stroke={c.ink} strokeWidth="3.6" /><path d={outline(samples(current, -1, 1, 80).map(([t, v]) => [x + across * t, y - 22 * v]))} fill="none" stroke={tone.current} strokeWidth="2.4" /><g transform={`rotate(90 ${x} 154)`}><PolarCurve x={x} y={154} r={56} value={a => dipoleField(rad(a), length) / peak} /></g><Mark x={x} y={24}>{name}</Mark><Mark x={x} y={232}>{note}</Mark></g>; })}</>;
}

function MirrorInGround() {
  return <><PolarCurve x={200} y={106} r={116} from={-90} to={90} value={half} /><path d="M40 106H360" stroke={tone.frame} strokeWidth="4" /><path d="M200 50V102" stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><path d="M200 112V162" stroke={c.muted} strokeWidth="4" strokeDasharray="7 5" /><Arrow x1={184} y1={96} x2={184} y2={62} color={tone.current} width={2.6} /><Arrow x1={184} y1={150} x2={184} y2={116} color={tone.current} width={2.6} dashed="5 3" /><Mark x={212} y={50} anchor="start">real quarter wave</Mark><Mark x={212} y={146} anchor="start">its mirror image</Mark><Mark x={48} y={126} anchor="start">ground plane</Mark><Note x={200} y={188}>all the power goes into the upper half: 5.16 dBi</Note></>;
}

function BuriedInLoss() {
  return <><Mark x={14} y={20} anchor="start">share of the power that leaves, with 1 Ω of loss</Mark>{[['λ/10', 0.1], ['λ/20', 0.05], ['λ/40', 0.025]].map(([name, length], k) => { const r = shortDipoleResistance(length, true); const share = r / (r + 1); const y = 38 + 48 * k; return <g key={name}><path d={`M20 ${y + 14}h${640 * length}`} stroke={c.ink} strokeWidth="5" /><Mark x={92} y={y + 19} anchor="start">{name}</Mark><rect x="136" y={y} width={172 * share} height="28" fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="1.8" /><rect x={136 + 172 * share} y={y} width={172 * (1 - share)} height="28" fill={tone.fault} fillOpacity=".22" stroke={tone.fault} strokeWidth="1.8" /><Mark x={316} y={y + 19} anchor="start">{`${show(100 * share, 0, '%')} leaves`}</Mark></g>; })}<Mark x={136} y={194} anchor="start" color={tone.sent}>radiated</Mark><Mark x={308} y={194} anchor="end" color={tone.fault}>heat</Mark></>;
}

function SizeSetsQ() {
  const at = r => Math.log10(smallAntennaLimit(r).q);
  return <FigurePlot x={56} y={34} w={326} h={138} xDomain={[0.015, 0.16]} yDomain={[0, 3.2]} xTicks={[0.04, 0.08, 0.12, 0.16]} yTicks={[[0, '1'], [1, '10'], [2, '100'], [3, '1,000']]} xLabel="Radius of the sphere (wavelengths)" yLabel="Lowest Q, one mode">{(px, py) => <><path d={outline(samples(at, 0.0162, 0.16, 100).map(([r, v]) => [px(r), py(v)])) + `V${py(0)}H${px(0.0162)}Z`} fill={tone.fault} fillOpacity=".12" /><Curve points={samples(at, 0.0162, 0.16, 100)} px={px} py={py} tone={tone.limit} width={2.8} /><Dot x={px(0.0362)} y={py(at(0.0362))} /><Mark x={px(0.044)} y={py(2.1)} anchor="start" color={tone.total}>the 25 mm sensor: 89.5</Mark><Mark x={px(0.022)} y={py(0.35)} anchor="start" color={tone.fault}>not with one lossless mode</Mark></>}</FigurePlot>;
}

function PatchField() {
  return <><rect x="24" y="86" width="352" height="34" fill={tone.back} fillOpacity=".16" /><path d="M24 122H376" stroke={c.ink} strokeWidth="5" /><path d="M96 84H304" stroke={c.ink} strokeWidth="6" />{Array.from({ length: 9 }, (_, k) => { const v = Math.cos(Math.PI * k / 8); const x = 108 + 23 * k; return Math.abs(v) > 0.1 && <Arrow key={k} x1={x} y1={103 - 13 * v} x2={x} y2={103 + 13 * v} color={tone.sent} width={2.2} head={Math.abs(v) < 0.5 ? 4 : 7} />; })}{[[96, -1], [304, 1]].map(([x, way]) => <g key={x}><path d={`M${way < 0 ? x : x + 44} ${way < 0 ? 82 : 116}Q${x + way * 48} ${way < 0 ? 66 : 62} ${way < 0 ? x - 44 : x} ${way < 0 ? 116 : 82}`} fill="none" stroke={tone.sent} strokeWidth="2.4" /></g>)}<Arrow x1={64} y1={106} x2={53} y2={115} color={tone.sent} width={2.4} /><Arrow x1={318} y1={74} x2={305} y2={81} color={tone.sent} width={2.4} /><Arrow x1={100} y1={56} x2={64} y2={56} color={tone.total} width={3} /><Arrow x1={336} y1={56} x2={300} y2={56} color={tone.total} width={3} /><Mark x={200} y={61} color={tone.total}>sideways parts agree</Mark><Arrow x1={200} y1={40} x2={200} y2={10} color={tone.sent} width={3.4} /><Mark x={212} y={22} anchor="start">beam</Mark><Mark x={32} y={142} anchor="start">ground plane</Mark><Mark x={368} y={142} anchor="end">board, height h</Mark><Span x1={96} y1={158} x2={304} y2={158} /><Mark x={200} y={178}>L, about half a wave in the board</Mark></>;
}

function PatchDimensions() {
  return <><rect x="88" y="34" width="144" height="186" fill={tone.frame} fillOpacity=".25" stroke={c.ink} strokeWidth="2.2" /><path d="M74 34V220M246 34V220" stroke={tone.sent} strokeWidth="2.2" strokeDasharray="6 4" /><Span x1={88} y1={62} x2={232} y2={62} /><Mark x={160} y={54}>L = 28.8 mm</Mark><Span x1={210} y1={34} x2={210} y2={220} /><Mark x={202} y={206} anchor="end">W = 37.2 mm</Mark><path d="M20 127H139" stroke={tone.current} strokeWidth="9" /><path d="M88 118H139V136H88" fill="none" stroke={c.plot} strokeWidth="5" /><path d="M20 127H139" stroke={tone.current} strokeWidth="8" /><Span x1={88} y1={148} x2={139} y2={148} color={tone.current} /><Mark x={119} y={168} color={tone.current}>10.2 mm</Mark><Mark x={258} y={58} anchor="start" color={tone.sent}>ΔL = 0.74 mm</Mark><Note x={258} y={76} anchor="start">extra length from the</Note><Note x={258} y={93} anchor="start">fringing, each end</Note><Mark x={258} y={150} anchor="start">2.45 GHz on FR-4</Mark><Note x={258} y={168} anchor="start">1.6 mm board</Note><Mark x={18} y={112} anchor="start">feed</Mark></>;
}

function InsetResistance() {
  const at = y => 250 * Math.cos(Math.PI * y / 28.8) ** 2;
  return <FigurePlot x={52} y={34} w={330} h={132} xDomain={[0, 14.4]} yDomain={[0, 260]} xTicks={[0, 5, 10, [14.4, '14.4']]} yTicks={[0, 50, 100, 150, 200, 250]} xLabel="Depth of the feed point (mm)" yLabel="Resistance (Ω)">{(px, py) => <><Curve points={samples(at, 0, 14.4)} px={px} py={py} tone={tone.sent} width={2.8} /><Guide d={`M${px(0)} ${py(50)}H${px(10.15)}V${py(0)}`} color={tone.limit} width={2} /><Dot x={px(10.15)} y={py(50)} r={6} /><Mark x={px(3.4)} y={py(236)} anchor="start">250 Ω at the edge</Mark><Mark x={px(10.4)} y={py(66)} anchor="start">10.2 mm</Mark></>}</FigurePlot>;
}

function CurrentOnShield() {
  return <>{[[104, 'no balun', true], [300, 'with a balun', false]].map(([x, name, stray]) => <g key={name}><path d={`M${x - 74} 58H${x - 5}M${x + 5} 58H${x + 74}`} stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><path d={`M${x - 8} 62V168M${x + 8} 62V168`} stroke={tone.frame} strokeWidth="4" /><path d={`M${x} 62V168`} stroke={tone.frame} strokeWidth="2" /><Arrow x1={x - 62} y1={46} x2={x - 16} y2={46} color={tone.current} width={stray ? 2 : 3} /><Arrow x1={x + 16} y1={46} x2={x + 62} y2={46} color={tone.current} width={3} />{!stray && <Box x={x - 18} y={70} w={36} h={26} lines={[]} tone={tone.total} strong />}{stray && <><Arrow x1={x - 20} y1={76} x2={x - 20} y2={118} color={tone.fault} width={3} /><Fronts x={x - 20} y={128} radii={[22, 36]} from={140} to={220} color={tone.fault} /></>}<Mark x={x} y={24}>{name}</Mark></g>)}<Mark x={122} y={106} anchor="start" color={tone.fault}>stray current</Mark><Mark x={122} y={123} anchor="start" color={tone.fault}>radiates too</Mark><Mark x={326} y={88} anchor="start">balun</Mark><Mark x={320} y={140} anchor="start">quiet shield</Mark><Note x={200} y={192}>equal arrows on the arms mean a balanced dipole</Note></>;
}

function SleeveChoke() {
  return <><path d="M140 22H196M204 22H260" stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><path d="M192 26V206M208 26V206" stroke={tone.frame} strokeWidth="4" /><path d="M200 26V206" stroke={tone.frame} strokeWidth="2" /><path d="M172 54V166H192M228 54V166H208" fill="none" stroke={tone.total} strokeWidth="4" /><Arrow x1={182} y1={34} x2={182} y2={50} color={tone.fault} width={2.4} /><Cross x={182} y={62} /><Cross x={218} y={62} /><Arrow x1={218} y1={34} x2={218} y2={50} color={tone.fault} width={2.4} /><Span x1={152} y1={54} x2={152} y2={166} /><Mark x={142} y={114} anchor="end">λ/4</Mark><Mark x={240} y={52} anchor="start">open end blocks</Mark><Mark x={240} y={69} anchor="start">the stray current</Mark><Mark x={240} y={118} anchor="start" color={tone.total}>metal sleeve</Mark><Mark x={240} y={170} anchor="start">joined to the shield</Mark><Mark x={182} y={204} anchor="end">coaxial cable</Mark></>;
}

function GroundPlaneSize() {
  const lifted = a => { const e = rad(90 - Math.abs(a)); return Math.cos(e) * (0.45 + Math.sin(e)) / 0.838; };
  return <>{[[104, 74, half, 'large plane'], [298, 30, lifted, 'small plane']].map(([x, halfWidth, value, name]) => <g key={name}><PolarCurve x={x} y={118} r={82} from={-90} to={90} value={value} /><path d={`M${x - halfWidth} 120H${x + halfWidth}`} stroke={tone.frame} strokeWidth="6" /><path d={`M${x} 88V114`} stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><Mark x={x} y={24}>{name}</Mark></g>)}<Note x={104} y={146}>beam along the plane</Note><Note x={298} y={146}>beam tilts up</Note><Note x={200} y={172}>shapes simplified</Note></>;
}

/* Linear arrays */

function Elements({ xs, y, r = 5 }) { return xs.map(x => <circle key={x} cx={x} cy={y} r={r} fill={tone.current} />); }
function DelayTilts() {
  return <>{[[24, 0, 'all in step'], [222, 24, 'each a little later']].map(([left, angle, name]) => { const xs = [0, 1, 2, 3].map(k => 14 + 36 * k); const [s, co] = [Math.sin(rad(angle)), Math.cos(rad(angle))]; const base = 146; const reach = 96; return <g key={name}>{xs.map(x => { const r = reach - (angle ? (x - 14) * s : 14); return <Fronts key={x} x={left + x} y={base} radii={[r]} from={-90 + angle - 32} to={-90 + angle + 32} width={1.8} />; })}{xs.map(x => <Fronts key={-x} x={left + x} y={base} radii={[reach - 40 - (angle ? (x - 14) * s : 14)].filter(r => r > 8)} from={-90 + angle - 32} to={-90 + angle + 32} width={1.8} />)}{(() => { const at = x => { const r = reach - (angle ? (x - 14) * s : 14); return [left + x + r * s, base - r * co]; }; const [a, b] = [at(xs[0]), at(xs[3])]; const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return <><path d={outline([a, b])} stroke={tone.total} strokeWidth="3.4" /><Arrow x1={mid[0]} y1={mid[1]} x2={mid[0] + 30 * s} y2={mid[1] - 30 * co} color={tone.total} width={3} /></>; })()}<Elements xs={xs.map(x => left + x)} y={base} /><Mark x={left + 68} y={178}>{name}</Mark></g>; })}<Mark x={262} y={24} anchor="start" color={tone.total}>shared front</Mark></>;
}

function PathStep() {
  const angle = 30; const [s, co] = [Math.sin(rad(angle)), Math.cos(rad(angle))]; const y = 156; const xs = [70, 160, 250, 340]; const foot = [70 + 90 * s * s, y - 90 * s * co];
  return <><path d="M30 156H384" stroke={tone.frame} strokeWidth="1.6" />{xs.map(x => <Arrow key={x} x1={x} y1={y} x2={x + 92 * s} y2={y - 92 * co} color={tone.sent} />)}<path d={outline([[70, y], foot])} stroke={tone.limit} strokeWidth="5" /><Guide d={outline([[160, y], foot])} color={c.ink} /><Guide d={`M160 ${y}V56`} /><Fronts x={160} y={y} radii={[62]} from={-90} to={-60} color={c.ink} /><Elements xs={xs} y={y} r={7} /><Mark x={176} y={84}>θ</Mark><Mark x={72} y={118} anchor="end" color={tone.limit}>d sin θ</Mark><Span x1={74} y1={174} x2={156} y2={174} /><Mark x={115} y={194}>spacing d</Mark><Mark x={160} y={44}>broadside</Mark><Note x={290} y={194}>each wave leads its neighbour</Note><Mark x={330} y={52}>far observer</Mark></>;
}

function AddingArrows() {
  return <>{[[12, 0, 'ψ = 0°', 'straight: the peak'], [190, 24, 'ψ = 24°', 'curved: weaker'], [334, 45, 'ψ = 45°', 'closed: a null']].map(([x, step, name, note], k) => { const parts = Array.from({ length: 8 }, (_, n) => ({ size: 1, degrees: n * step, color: n % 2 ? tone.back : tone.sent })); return <g key={name}><ArrowSum x={x} y={k === 0 ? 98 : 128} scale={17} parts={parts} color={k === 2 ? 'none' : tone.total} /><Mark x={[80, 206, 336][k]} y={24}>{name}</Mark><Note x={[80, 206, 336][k]} y={154}>{note}</Note></g>; })}</>;
}

function PatternProduct() {
  const four = a => arrayFactor({ alpha: rad(90 - a), count: 4, spacing: 0.6 }); const x = [62, 200, 338];
  return <>{[[half, 'one dipole', tone.back], [a => arrayFactor({ alpha: rad(90 - a), count: 4, spacing: 0.6 }), 'four positions', tone.current], [a => half(a) * four(a), 'the array', tone.sent]].map(([value, name, color], k) => <g key={name}><PolarCurve x={x[k]} y={92} r={54} value={value} color={color} /><Guide d={`M${x[k]} 34V150`} /><Mark x={x[k]} y={22}>{name}</Mark></g>)}<Mark x={131} y={98}>×</Mark><Mark x={269} y={98}>=</Mark><Note x={62} y={174}>element pattern</Note><Note x={200} y={174}>array factor</Note><Note x={338} y={174}>product</Note></>;
}

function MoreElements() {
  return <FigurePlot x={52} y={34} w={330} h={134} xDomain={[-60, 60]} yDomain={[0, 17]} xTicks={[[-60, '−60°'], [-30, '−30°'], [0, '0°'], [30, '30°'], [60, '60°']]} yTicks={[0, 4, 8, 16]} xLabel="Angle from broadside" yLabel="Power compared with an even spread">{(px, py) => <>{[[4, tone.back, '3 4'], [8, tone.total, '7 4'], [16, tone.sent]].map(([count, color, dash]) => <Curve key={count} points={samples(a => count * arrayFactor({ alpha: rad(a), count, spacing: 0.5 }) ** 2, -60, 60, 300)} px={px} py={py} tone={color} dash={dash} width={2.6} />)}<Mark x={px(6)} y={py(14)} anchor="start" color={tone.sent}>16 elements, 6.4° wide</Mark><Mark x={px(10)} y={py(7)} anchor="start" color={tone.total}>8 elements, 12.8°</Mark><Mark x={px(20)} y={py(3.2)} anchor="start" color={tone.back}>4 elements, 26°</Mark></>}</FigurePlot>;
}

function PhaseDials() {
  const y = 164; const xs = [56, 128, 200, 272, 344]; const [s, co] = [0.5, Math.cos(rad(30))];
  return <>{xs.map((x, k) => <g key={x}><circle cx={x} cy={y + 34} r="17" fill={c.plot} stroke={tone.current} strokeWidth="2" /><Arrow x1={x} y1={y + 34} x2={x + 14 * Math.cos(rad(90 * k))} y2={y + 34 + 14 * Math.sin(rad(90 * k))} color={tone.current} width={2.4} head={6} /><Mark x={x} y={y + 72}>{k ? `−${90 * k}°` : '0°'}</Mark></g>)}<path d="M36 164H364" stroke={tone.frame} strokeWidth="1.6" /><Elements xs={xs} y={y} r={6} />{[40, 76, 112].map(r => { const at = x => { const reach = r + (344 - x) * s; return [x + reach * s, y - reach * co]; }; const start = xs.find(x => at(x)[1] > 8); return <path key={r} d={outline([at(Math.max(start, 128)), at(344)])} stroke={tone.sent} strokeWidth="2.6" />; })}<Arrow x1={92} y1={134} x2={92 + 100 * s} y2={134 - 100 * co} color={tone.total} width={3.4} /><Guide d="M92 134V34" /><Mark x={106} y={62}>30°</Mark><Mark x={86} y={24} >broadside</Mark><Note x={200} y={256}>feed phase at each element, half a wavelength apart</Note></>;
}

function SecondBeam() {
  const at = spacing => a => arrayFactor({ alpha: rad(a), count: 8, spacing, steerDeg: 30 });
  return <FigurePlot x={46} y={34} w={336} h={134} xDomain={[-90, 90]} yDomain={[0, 1.18]} xTicks={[[-90, '−90°'], [-45, '−45°'], [0, '0°'], [45, '45°'], [90, '90°']]} yTicks={[0, 0.5, 1]} xLabel="Angle from broadside" yLabel="Field (peak = 1)">{(px, py) => <><Curve points={samples(at(0.5), -90, 90, 360)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={samples(at(0.75), -90, 90, 360)} px={px} py={py} tone={tone.fault} width={2.4} dash="7 4" /><Mark x={px(30)} y={py(1.05)}>wanted</Mark><Mark x={px(-52)} y={py(1.05)} color={tone.fault}>grating lobe</Mark><Mark x={px(-24)} y={py(0.72)} anchor="start" color={tone.fault}>d = 0.75 λ</Mark><Mark x={px(-24)} y={py(0.55)} anchor="start" color={tone.sent}>d = 0.5 λ</Mark></>}</FigurePlot>;
}

function Squint() {
  const at = f => a => arrayFactor({ alpha: rad(a), count: 16, spacing: 0.5 * f, steerDeg: Math.asin(0.5 / f) * 180 / Math.PI });
  return <FigurePlot x={46} y={36} w={336} h={128} xDomain={[15, 45]} yDomain={[0, 1.22]} xTicks={[[15, '15°'], [20, '20°'], [25, '25°'], [30, '30°'], [35, '35°'], [40, '40°'], [45, '45°']]} yTicks={[0, 0.5, 1]} xLabel="Angle from broadside" yLabel="Field (peak = 1)">{(px, py) => <>{[[1.1, tone.fault, '7 4', '1.1 f₀', 25.6], [1, tone.sent, undefined, 'f₀', 30], [0.9, tone.back, '3 4', '0.9 f₀', 35]].map(([f, color, dash, name, x]) => <g key={f}><path d={outline(samples(at(f), 15, 45, 200).map(([a, v]) => [px(a), py(v)]))} fill="none" stroke={color} strokeWidth="2.6" strokeDasharray={dash} /><Mark x={px(x)} y={py(1.06)} color={color}>{name}</Mark></g>)}</>}</FigurePlot>;
}

const flat = tapers.uniform.weights(8); const shaped = tapers.chebyshev.weights(8);
function TaperTrade() {
  const at = weights => a => Math.max(-45, decibels(arrayFactor({ alpha: rad(a), count: 8, spacing: 0.5, weights })));
  return <FigurePlot x={48} y={34} w={334} h={144} xDomain={[-90, 90]} yDomain={[-45, 0]} xTicks={[[-90, '−90°'], [-45, '−45°'], [0, '0°'], [45, '45°'], [90, '90°']]} yTicks={[-45, -30, -13, 0]} xLabel="Angle from broadside" yLabel="Level (dB)">{(px, py) => <><Curve points={samples(at(flat), -90, 90, 540)} px={px} py={py} tone={tone.back} dash="6 4" width={2.2} /><Curve points={samples(at(shaped), -90, 90, 540)} px={px} py={py} tone={tone.sent} width={2.8} /><Mark x={px(24)} y={py(-5.5)} anchor="start" color={tone.back}>even: 12.8° wide</Mark><Mark x={px(-24)} y={py(-5.5)} anchor="end" color={tone.sent}>tapered: 16.4°</Mark></>}</FigurePlot>;
}

function WeightBars() {
  return <>{[[12, flat, 'even weights', 'efficiency 1.00', tone.back], [212, shaped, 'Dolph–Chebyshev', 'efficiency 0.84', tone.sent]].map(([left, weights, name, note, color]) => <g key={name}><path d={`M${left} 134H${left + 176}`} stroke={tone.frame} strokeWidth="1.8" />{weights.map((w, k) => <rect key={k} x={left + 4 + 21.5 * k} y={134 - 88 * w} width="17" height={88 * w} fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.8" />)}<Mark x={left + 88} y={26}>{name}</Mark><Mark x={left + 88} y={156}>{note}</Mark></g>)}<Note x={100} y={176}>8 out of 8 used</Note><Note x={300} y={176}>works like 6.7 elements</Note></>;
}

function NeighboursCouple() {
  return <>{[[100, 'driven in step', '60 + j12 Ω', '2% returns', 1], [300, 'driven opposite', '86 + j72 Ω', '27% returns', -1]].map(([x, name, z, back, way]) => <g key={name}>{[-44, 44].map((dx, k) => <g key={dx}><Dipole x={x + dx} y={84} h={84} /><Arrow x1={x + dx + (k ? 14 : -14)} y1={k && way < 0 ? 58 : 110} x2={x + dx + (k ? 14 : -14)} y2={k && way < 0 ? 110 : 58} color={tone.current} width={2.8} /></g>)}<path d={`M${x - 36} 78Q${x} 56 ${x + 34} 78`} fill="none" stroke={tone.total} strokeWidth="2" strokeDasharray="5 3" /><path d={`M${x + 36} 92Q${x} 114 ${x - 34} 92`} fill="none" stroke={tone.total} strokeWidth="2" strokeDasharray="5 3" /><Mark x={x} y={24}>{name}</Mark><Mark x={x} y={150} mono>{z}</Mark><Mark x={x} y={170} color={tone.back}>{back}</Mark></g>)}<Mark x={100} y={90} color={tone.total}>shared</Mark><Mark x={300} y={90} color={tone.total}>shared</Mark></>;
}

export default {
  'from-current-to-wave': [248, LoopsLeave],
  'swing-or-leave': [214, SwingOrLeave],
  'four-questions': [160, FourQuestions],
  'read-angle-and-phase': [232, ZeroDirections],
  'behind-by-30-degrees': [174, ThirtyBehind],
  'half-field-quarter-power': [206, SquareTheField],
  'current-element-radiation': [238, SineField],
  'shorter-and-weaker': [208, ResistanceBySize],
  'two-small-sources': [216, TwoSmallSources],
  'field-regions-and-far-field': [188, ThreeRegions],
  'edge-path': [192, EdgePath],
  'pattern-with-distance': [218, PatternWithDistance],
  'two-cuts': [190, TwoCuts],
  'pattern-cuts-and-beamwidth': [234, LobeNames],
  'beam-as-a-patch': [200, BeamPatch],
  'directivity-gain-efficiency': [210, EvenSpread],
  'where-the-power-goes': [218, PowerFlow],
  'receiving-area-and-reciprocity': [190, CatchArea],
  'same-both-ways': [170, BothWays],
  'friis-steps': [214, FriisSteps],
  'polarisation-and-loss-factor': [188, ThreeTraces],
  'ellipse-axes': [222, EllipseAxes],
  'what-survives': [198, WhatSurvives],
  'from-wire-to-board': [190, StandingCurrent],
  'sharp-or-broad': [214, SharpOrBroad],
  'dipoles-and-monopoles': [212, DipoleCurrentAndPattern],
  'longer-dipoles': [242, LongerDipoles],
  'mirror-in-the-ground': [198, MirrorInGround],
  'small-antennas-and-bandwidth': [204, BuriedInLoss],
  'size-sets-q': [220, SizeSetsQ],
  'patch-antennas': [188, PatchField],
  'patch-dimensions': [230, PatchDimensions],
  'inset-lowers-resistance': [214, InsetResistance],
  'feeds-baluns-and-ground-planes': [202, CurrentOnShield],
  'sleeve-choke': [214, SleeveChoke],
  'ground-plane-size': [182, GroundPlaneSize],
  'from-one-element-to-many': [190, DelayTilts],
  'array-factor-and-pattern-multiplication': [204, PathStep],
  'adding-arrows': [164, AddingArrows],
  'pattern-product': [184, PatternProduct],
  'more-elements': [216, MoreElements],
  'steering-and-grating-lobes': [266, PhaseDials],
  'a-second-beam': [216, SecondBeam],
  'beam-squint': [212, Squint],
  'tapers-sidelobes-and-coupling': [226, TaperTrade],
  'weights-and-efficiency': [186, WeightBars],
  'neighbours-couple': [180, NeighboursCouple],
};
