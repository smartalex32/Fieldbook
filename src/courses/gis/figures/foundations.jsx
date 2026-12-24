import React from 'react';
import { indicatrix, project, cityPaths } from '../labs/projection-model.js';
import { Arrow, Basin, basinGauges, c, Card, Cells, Cross, Gauge, Globe, globe, Label, Land, Mark, Note, Span, Tick, tone, trace, Wire } from './parts.jsx';

function RecordWithPlace() {
  return <><Basin x={14} y={20} s={1.75} /><Gauge x={14 + 55.5 * 1.75} y={20 + 60 * 1.75} r={7} /><path d="M120 125H222" stroke={tone.object} strokeWidth="1.8" strokeDasharray="5 4" />
    <Card x={222} y={70} w={164} title="rain gauge 7" color={tone.object} rows={[['north', '47.02°'], ['west', '122.96°'], ['day', '4 May'], ['rain', '12 mm']]} /></>;
}

/** One slanted map layer. `at(u, v)` maps 0..1 across and down to the slanted sheet. */
const sheet = (x, y) => (u, v) => [x + 170 * u + 46 * (1 - v), y + 48 * v];
function Sheet({ y, name, children }) {
  const at = sheet(14, y); const p = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => at(u, v).join(' '));
  return <g><path d={`M${p.join('L')}Z`} fill={c.plot} stroke={tone.frame} strokeWidth="1.6" />{children(at)}<Mark x={246} y={y + 30} anchor="start">{name}</Mark></g>;
}
const ring = at => 'M' + [[.18, .78], [.08, .5], [.2, .18], [.46, .08], [.78, .15], [.94, .42], [.86, .72], [.58, .92], [.34, .92]].map(([u, v]) => at(u, v).join(' ')).join('L') + 'Z';
function Layers() {
  return <>
    <Sheet y={16} name="gauge positions">{at => [[.44, .39], [.66, .41], [.56, .75]].map(([u, v]) => { const [x, y] = at(u, v); return <Gauge key={u} x={x} y={y} />; })}</Sheet>
    <Sheet y={80} name="basin boundary">{at => <path d={ring(at)} fill={tone.object} fillOpacity=".15" stroke={tone.object} strokeWidth="2.2" />}</Sheet>
    <Sheet y={144} name="heights in a grid">{at => <>{Array.from({ length: 24 }, (_, k) => { const [col, row] = [k % 6, Math.floor(k / 6)]; const q = [[col, row], [col + 1, row], [col + 1, row + 1], [col, row + 1]].map(([a, b]) => at(a / 6, b / 4).join(' ')); return <path key={k} d={`M${q.join('L')}Z`} fill={tone.land} fillOpacity={0.12 + 0.6 * Math.abs(Math.sin(col * 0.7 + 0.4) * Math.cos(row * 0.6))} stroke={tone.frame} strokeWidth=".8" />; })}</>}</Sheet>
    {[[.44, .39], [.66, .41]].map(([u, v]) => { const [x, y] = sheet(14, 16)(u, v); return <path key={u} d={`M${x} ${y + 7}V${y + 128}`} stroke={tone.object} strokeWidth="1.4" strokeDasharray="4 4" />; })}
    <Note x={200} y={216}>dashed lines: the same place on every layer</Note></>;
}

function AlignedOrShifted() {
  return <><Mark x={96} y={20}>same rule for location</Mark><Mark x={302} y={20}>rules differ</Mark>
    <Basin x={24} y={34} s={1.4} gauges /><Basin x={222} y={34} s={1.4} />
    {basinGauges.map(([a, b]) => <Gauge key={a} x={258 + a * 1.4} y={66 + b * 1.4} color={tone.fault} />)}
    <Arrow x1={222 + 55.5 * 1.4} y1={34 + 84} x2={258 + 55.5 * 1.4 - 7} y2={66 + 84 - 6} color={tone.fault} />
    <Mark x={96} y={178}>gauges sit on the stream</Mark><Mark x={302} y={178} color={tone.fault}>gauges miss the stream</Mark></>;
}

function TwoAngles() {
  const at = globe(116, 106, 86, 0, 12); const arc = (n, f) => trace(Array.from({ length: n + 1 }, (_, k) => f(k / n)));
  const [x, y] = at(40, 45); const [e, g] = at(40, 0); const [m, n] = at(0, 0);
  return <><Globe cx={116} cy={106} r={86} lat0={12} /><path d={arc(20, t => at(0, -80 + 170 * t))} fill="none" stroke={c.ink} strokeWidth="2.2" /><path d={arc(30, t => at(-85 + 170 * t, 0))} fill="none" stroke={c.ink} strokeWidth="2.2" />
    <path d={arc(12, t => at(40 * t, 0))} fill="none" stroke={tone.signal} strokeWidth="5" /><path d={arc(12, t => at(40, 45 * t))} fill="none" stroke={tone.land} strokeWidth="5" /><circle cx={m} cy={n} r="3.5" fill={c.ink} /><circle cx={e} cy={g} r="3.5" fill={c.ink} /><Gauge x={x} y={y} r={7} />
    <Mark x={222} y={62} anchor="start" color={tone.land}>latitude 45° north</Mark><Note x={222} y={80} anchor="start">up from the equator</Note><Mark x={222} y={118} anchor="start" color={tone.signal}>longitude 40° east</Mark><Note x={222} y={136} anchor="start">round from the</Note><Note x={222} y={153} anchor="start">starting meridian</Note></>;
}

const rough = Array.from({ length: 73 }, (_, k) => { const t = k / 72; return [20 + 360 * t, 92 - 46 * Math.sin(Math.PI * t) - 13 * Math.sin(9 * t) - 8 * Math.sin(23 * t + 1) - 4]; });
const smooth = Array.from({ length: 73 }, (_, k) => { const t = k / 72; return [20 + 360 * t, 112 - 40 * Math.sin(Math.PI * t)]; });
function SmoothModel() {
  const top = rough[44]; const base = smooth[44];
  return <><Land points={rough} base={150} /><path d={'M' + smooth.map(p => p.join(' ')).join('L')} fill="none" stroke={tone.frame} strokeWidth="2.6" strokeDasharray="7 4" />
    <Span x1={top[0]} y1={top[1] + 2} x2={base[0]} y2={base[1] - 2} color={tone.derived} /><Gauge x={top[0]} y={top[1]} /><Mark x={top[0] + 12} y={(top[1] + base[1]) / 2 + 6} anchor="start" color={tone.derived}>height</Mark>
    <Mark x={200} y={136}>smooth ellipsoid, dashed</Mark><Mark x={96} y={26} color={tone.land}>real ground</Mark></>;
}

function OrangePeel() {
  // Half-width of a 60 degree slice at each latitude: proportional to the cosine.
  const gore = cx => { const side = s => Array.from({ length: 19 }, (_, k) => { const lat = -90 + 10 * k; return [cx + s * 26 * Math.cos(lat * Math.PI / 180), 104 - lat * 0.78]; }); return 'M' + [...side(-1), ...side(1).reverse()].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'; };
  return <>{[36, 88, 140].map(x => <path key={x} d={gore(x)} fill={tone.object} fillOpacity=".16" stroke={tone.object} strokeWidth="1.8" />)}{[36, 88, 140].map(x => <circle key={x} cx={x} cy={57} r="6" fill={tone.land} fillOpacity=".5" stroke={tone.land} strokeWidth="1.8" />)}
    <Arrow x1={176} y1={104} x2={208} y2={104} color={tone.frame} /><rect x="222" y="34" width="156" height="140" fill={tone.object} fillOpacity=".16" stroke={tone.object} strokeWidth="1.8" /><path d="M274 34V174M326 34V174" stroke={tone.object} strokeWidth="1.2" />{[248, 300, 352].map(x => <ellipse key={x} cx={x} cy={57} rx="12" ry="6" fill={tone.land} fillOpacity=".5" stroke={tone.land} strokeWidth="1.8" />)}
    <Mark x={88} y={22}>peeled and pressed flat</Mark><Mark x={300} y={22}>gaps stretched shut</Mark><Note x={88} y={196}>patches are round</Note><Note x={300} y={196}>patches now twice as wide</Note></>;
}

function ObjectsAndFields() {
  const s = 1.5;
  return <><Mark x={92} y={20}>objects</Mark><Basin x={16} y={30} s={s} gauges /><Mark x={300} y={20}>field</Mark>
    <Cells x={225} y={33} cols={10} rows={8} size={15} fill={(col, row) => [tone.land, 0.08 + 0.75 * Math.abs(Math.sin(col * 0.33 + 0.3) * Math.cos(row * 0.32 - 0.5))]} />
    <Note x={92} y={172}>points, lines and an area</Note><Note x={300} y={172}>one height in every cell</Note></>;
}

function SupportFootprints() {
  return <>{[[66, 'one spot, one day'], [200, 'one pixel'], [334, 'whole watershed']].map(([x, name]) => <Mark key={x} x={x} y={22}>{name}</Mark>)}
    <rect x="28" y="40" width="76" height="76" fill={tone.land} fillOpacity=".14" stroke={tone.frame} strokeWidth="1.4" /><Gauge x={66} y={78} r={6} />
    <rect x="162" y="40" width="76" height="76" fill={tone.land} fillOpacity=".3" stroke={c.ink} strokeWidth="2.4" /><path d="M162 92Q190 70 238 84V116H162Z" fill={tone.object} fillOpacity=".5" /><rect x="176" y="50" width="22" height="16" fill={tone.frame} fillOpacity=".8" /><circle cx="220" cy="60" r="9" fill={tone.land} fillOpacity=".7" />
    <Basin x={286} y={40} s={0.96} fill={0.4} />
    <Note x={66} y={138}>12 mm here</Note><Note x={200} y={138}>water, roof and</Note><Note x={200} y={155}>trees mixed</Note><Note x={334} y={138}>mean of all</Note><Note x={334} y={155}>its ground</Note></>;
}

function SourceToMap() {
  return <><Card x={10} y={48} w={88} rows={[['x', '500.1'], ['y', '5200.0'], ['m', '2.4']]} color={tone.object} /><Arrow x1={102} y1={84} x2={120} y2={84} color={tone.frame} />
    <Cells x={128} y={52} cols={4} rows={4} size={16} fill={() => [tone.land, 0.25]} /><g transform="translate(5 5)"><Cells x={128} y={52} cols={4} rows={4} size={16} line={tone.object} /></g><Arrow x1={202} y1={84} x2={220} y2={84} color={tone.frame} />
    <Basin x={222} y={48} s={0.82} fill={0.3} color={tone.derived} stream={false} /><Label x={263} y={86} size={14} mono>18 mm</Label><Arrow x1={302} y1={84} x2={318} y2={84} color={tone.frame} />
    <rect x="324" y="46" width="66" height="76" rx="4" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><Basin x={333} y={51} s={0.48} /><path d="M332 98H382M332 106H374M332 114H378" stroke={c.muted} strokeWidth="2" />
    {[[54, 'receive'], [162, 'align'], [263, 'calculate'], [357, 'publish']].map(([x, t]) => <Mark key={x} x={x} y={32}>{t}</Mark>)}<Note x={200} y={148}>notes on units, dates and doubt travel with every step</Note></>;
}

function ThreeHeights() {
  const g = Array.from({ length: 41 }, (_, k) => [20 + 9 * k, 60 - 26 * Math.sin(k / 8) - 7 * Math.sin(k / 3)]);
  return <><Land points={g} base={176} fill={0.1} /><path d="M20 118Q200 92 380 118" fill="none" stroke={tone.frame} strokeWidth="2.6" /><path d="M20 158Q200 140 380 158" fill="none" stroke={tone.object} strokeWidth="2.6" strokeDasharray="7 4" />
    <Gauge x={128} y={34} color={c.ink} /><Span x1={128} y1={41} x2={128} y2={107} color={tone.derived} /><Mark x={138} y={82} anchor="start" color={tone.derived}>h = 118 m</Mark><Span x1={92} y1={41} x2={92} y2={150} color={tone.object} /><path d="M92 34H128" stroke={c.ink} strokeWidth="1.2" /><Mark x={84} y={72} anchor="end" color={tone.object}>H = 148 m</Mark>
    <Span x1={250} y1={108} x2={250} y2={147} color={c.ink} /><Mark x={260} y={132} anchor="start">N = −30 m</Mark><Mark x={384} y={104} anchor="end">ellipsoid</Mark><Mark x={384} y={176} anchor="end" color={tone.object}>geoid, sea level</Mark></>;
}

function EllipsoidAndDate() {
  return <><circle cx="104" cy="96" r="68" fill="none" stroke={tone.frame} strokeWidth="1.4" strokeDasharray="4 4" /><ellipse cx="104" cy="96" rx="68" ry="56" fill={tone.object} fillOpacity=".12" stroke={tone.object} strokeWidth="2.4" />
    <Arrow x1={104} y1={96} x2={172} y2={96} color={tone.object} /><Arrow x1={104} y1={96} x2={104} y2={40} color={tone.object} /><Mark x={134} y={114}>6,378 km</Mark><Mark x={98} y={86} anchor="end">6,357 km</Mark><Note x={104} y={186}>flattening drawn much too large</Note>
    <path d="M232 128L250 60H380L362 128Z" fill={tone.land} fillOpacity=".18" stroke={tone.land} strokeWidth="1.8" /><Gauge x={280} y={104} open /><Gauge x={324} y={82} /><Arrow x1={286} y1={101} x2={317} y2={86} color={c.ink} /><Mark x={278} y={122}>2010</Mark><Mark x={330} y={72}>2025</Mark><Note x={306} y={152}>the ground itself moves,</Note><Note x={306} y={169}>so a position needs a date</Note></>;
}

function AxisOrder() {
  const rows = [['EPSG:4326', '47', '−123', 0], ['GeoJSON', '−123', '47', 1], ['PostGIS point', '−123', '47', 1]];
  return <><path d="M20 26H128V148H20Z" fill={tone.land} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.4" /><path d="M74 26V148M20 84H128" stroke={tone.frame} strokeWidth="1.2" strokeDasharray="4 3" /><Gauge x={74} y={84} r={7} /><Mark x={74} y={168}>47° north, 123° west</Mark>
    <Note x={268} y={26}>first</Note><Note x={346} y={26}>second</Note>{rows.map(([name, a, b, flip], k) => <g key={name}><Mark x={144} y={57 + 44 * k} anchor="start">{name}</Mark>{[[a, 268, flip], [b, 346, !flip]].map(([v, x, east]) => <g key={x}><rect x={x - 32} y={56 + 44 * k - 18} width="64" height="28" rx="4" fill={east ? tone.signal : tone.land} fillOpacity=".18" stroke={east ? tone.signal : tone.land} strokeWidth="1.8" /><Label x={x} y={56 + 44 * k + 1} size={14} mono>{v}</Label></g>)}</g>)}
    <Mark x={262} y={178} color={tone.land}>north–south</Mark><Mark x={352} y={178} color={tone.signal}>east–west</Mark></>;
}

function UtmZone() {
  return <><path d="M126 164Q132 90 164 24H236Q268 90 274 164Z" fill={tone.object} fillOpacity=".12" stroke={tone.object} strokeWidth="2" /><path d="M200 24V164" stroke={c.ink} strokeWidth="2.2" /><path d="M129 140H271M137 104H263M147 68H253" stroke={tone.frame} strokeWidth="1" />
    <Gauge x={200} y={104} r={6} /><Gauge x={234} y={104} r={6} open /><Mark x={118} y={64} anchor="end">126° W</Mark><Mark x={200} y={16}>123° W</Mark><Mark x={282} y={64} anchor="start">120° W</Mark><Mark x={110} y={108} anchor="end">500,000 m</Mark><path d="M114 104H192" stroke={c.ink} strokeWidth="1.4" strokeDasharray="4 3" /><Mark x={290} y={108} anchor="start">more than that</Mark><path d="M286 104H242" stroke={tone.object} strokeWidth="1.4" strokeDasharray="4 3" /><Note x={200} y={186}>zone 10 is 6° wide, and its middle line is numbered 500,000</Note></>;
}

function AssignOrTransform() {
  return <><Mark x={100} y={22}>assign a label</Mark><Mark x={300} y={22}>transform</Mark><Card x={24} y={40} w={152} rows={[['', '−123, 47'], ['system', '?']]} color={tone.fault} /><Arrow x1={100} y1={98} x2={100} y2={114} color={tone.frame} /><Card x={24} y={120} w={152} rows={[['', '−123, 47'], ['system', 'degrees']]} color={tone.object} />
    <Card x={222} y={40} w={156} rows={[['', '−123, 47'], ['system', 'degrees']]} color={tone.object} /><Arrow x1={300} y1={98} x2={300} y2={114} color={tone.signal} /><Card x={222} y={120} w={156} rows={[['', '500000, 5205164'], ['system', 'metres']]} color={tone.object} /><Note x={100} y={192}>same numbers, now named</Note><Note x={300} y={192}>new numbers, same place</Note></>;
}

function ShortWalk() {
  return <><path d="M30 122Q200 20 370 122" fill="none" stroke={tone.land} strokeWidth="3" /><path d="M30 88H370" stroke={tone.object} strokeWidth="2.6" strokeDasharray="8 4" /><Mark x={372} y={80} anchor="end" color={tone.object}>flat grid</Mark><Mark x={36} y={142} anchor="start" color={tone.land}>curved ground</Mark>
    <path d="M200 71V88" stroke={c.ink} strokeWidth="1.6" /><path d="M250 75.5V88" stroke={c.ink} strokeWidth="1.6" /><path d="M200 71Q226 71.500 250 75.5" fill="none" stroke={tone.signal} strokeWidth="5" /><Mark x={210} y={56} anchor="start" color={tone.signal}>walk 100 m</Mark><path d="M200 88H249" stroke={tone.signal} strokeWidth="5" /><Mark x={226} y={108} color={tone.signal}>grid 99.96 m</Mark><Mark x={200} y={26}>middle of the zone</Mark><Wire d="M200 32V64" tone={c.ink} dash="3 3" width={1.4} /><Note x={200} y={166}>here the grid lies just below the ground, so it reads less</Note></>;
}

/** Patch of ground as a circle, and its image under each projection from the lab's own model. */
function Patch({ x, y, projection, lon, lat, r, color = tone.land }) {
  const { east, north } = indicatrix(projection, lon, lat);
  const tip = (e, n) => [x + r * (east[0] * e + north[0] * n), y - r * (east[1] * e + north[1] * n)];
  const pts = Array.from({ length: 49 }, (_, k) => tip(Math.cos(k * Math.PI / 24), Math.sin(k * Math.PI / 24)).map(v => v.toFixed(1)).join(' '));
  const [a, b] = [tip(1, 0), tip(0, 1)];
  return <g><path d={`M${pts.join('L')}Z`} fill={color} fillOpacity=".25" stroke={color} strokeWidth="2.2" /><Arrow x1={x} y1={y} x2={a[0]} y2={a[1]} color={tone.signal} width={2.2} /><Arrow x1={x} y1={y} x2={b[0]} y2={b[1]} color={tone.object} width={2.2} /></g>;
}
function CircleTest() {
  return <><circle cx="60" cy="96" r="24" fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="2.2" /><Arrow x1={60} y1={96} x2={84} y2={96} color={tone.signal} /><Arrow x1={60} y1={96} x2={60} y2={72} color={tone.object} /><Mark x={60} y={26}>on the ground</Mark><Mark x={97} y={101} color={tone.signal}>E</Mark><Mark x={60} y={64} color={tone.object}>N</Mark>
    <Arrow x1={112} y1={96} x2={134} y2={96} color={tone.frame} /><Patch x={198} y={96} projection="mercator" lon={0} lat={60} r={24} /><Mark x={198} y={26}>Mercator at 60°</Mark><Patch x={326} y={96} projection="equirectangular" lon={0} lat={60} r={24} /><Mark x={326} y={26}>plain grid at 60°</Mark>
    <Note x={198} y={166}>both arrows double:</Note><Note x={198} y={183}>4 times the area</Note><Note x={326} y={166}>one arrow doubles:</Note><Note x={326} y={183}>2 times the area</Note></>;
}

function ProjectionJobs() {
  // Azimuthal equidistant rings: equal steps from the centre stay equal.
  return <>{[[66, 'keeps angles'], [200, 'keeps areas'], [334, 'keeps distance']].map(([x, t]) => <Mark key={x} x={x} y={20}>{t}</Mark>)}
    <rect x="14" y="32" width="104" height="116" fill={c.plot} stroke={tone.frame} strokeWidth="1.4" /><rect x="148" y="32" width="104" height="116" fill={c.plot} stroke={tone.frame} strokeWidth="1.4" />
    {[[0, 132], [40, 88], [60, 55.6]].map(([lat, y]) => { const r = 9.5 / Math.cos(lat * Math.PI / 180); return <g key={lat}><circle cx="66" cy={y} r={r} fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="2" /><path d={`M${66 - r} ${y}h${2 * r}M66 ${y - r}v${2 * r}`} stroke={tone.land} strokeWidth="1.2" /></g>; })}
    {[[0, 132], [40, 74], [60, 54]].map(([lat, y]) => { const k = 1 / Math.cos(lat * Math.PI / 180); return <g key={lat}><ellipse cx="200" cy={y} rx={12 * k} ry={12 / k} fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="2" /></g>; })}
    {[18, 36, 54].map(r => <circle key={r} cx="334" cy="90" r={r} fill="none" stroke={tone.land} strokeWidth="2" />)}<circle cx="334" cy="90" r="4" fill={c.ink} /><Arrow x1={334} y1={90} x2={334} y2={37} color={tone.signal} />
    <Note x={66} y={168}>circles stay round</Note><Note x={66} y={185}>but grow</Note><Note x={200} y={168}>same area, but</Note><Note x={200} y={185}>round turns flat</Note><Note x={334} y={168}>equal steps from</Note><Note x={334} y={185}>the centre only</Note></>;
}

const montreal = { lon: -73.57, lat: 45.5 }; const vancouver = { lon: -123.12, lat: 49.28 };
function PathsOnGlobe() {
  const { greatCircle, rhumb } = cityPaths(vancouver, montreal); const at = globe(96, 104, 84, -98, 40);
  const flat = ([lon, lat]) => { const [x, y] = project('mercator', lon, lat); return [298 + (x + 10950000) / 34000, 110 - (y - 6050000) / 34000]; };
  const line = (points, map) => trace(points.map(p => map(p)));
  return <><Mark x={96} y={14}>on the globe</Mark><Mark x={298} y={14}>on a Mercator map</Mark><Globe cx={96} cy={104} r={84} lon0={-98} lat0={40} step={15} /><path d={line(greatCircle, p => at(...p))} fill="none" stroke={tone.signal} strokeWidth="3" /><path d={line(rhumb, p => at(...p))} fill="none" stroke={tone.object} strokeWidth="2.6" strokeDasharray="6 4" />
    <rect x="206" y="28" width="184" height="152" fill={tone.object} fillOpacity=".08" stroke={tone.frame} strokeWidth="1.4" /><path d={line(greatCircle, flat)} fill="none" stroke={tone.signal} strokeWidth="3" /><path d={line(rhumb, flat)} fill="none" stroke={tone.object} strokeWidth="2.6" strokeDasharray="6 4" />
    {[vancouver, montreal].map(p => { const [x, y] = flat([p.lon, p.lat]); const [u, v] = at(p.lon, p.lat); return <g key={p.lon}><circle cx={x} cy={y} r="4.5" fill={c.ink} /><circle cx={u} cy={v} r="4.5" fill={c.ink} /></g>; })}
    <Mark x={298} y={62} color={tone.signal}>shortest path</Mark><Mark x={298} y={150} color={tone.object}>constant compass bearing</Mark></>;
}

function PointLineArea() {
  return <>{[[66, 'point'], [200, 'line'], [334, 'polygon']].map(([x, t]) => <Mark key={x} x={x} y={22}>{t}</Mark>)}<Gauge x={66} y={74} r={8} /><path d="M160 46Q190 56 196 78T240 106" fill="none" stroke={tone.object} strokeWidth="3" /><path d="M160 46Q190 56 196 78T240 106" fill="none" stroke={c.plot} strokeWidth="0" />{[[160, 46], [194, 70], [240, 106]].map(([x, y]) => <Gauge key={x} x={x} y={y} r={3.6} open />)}
    <Basin x={288} y={36} s={0.92} stream={false} fill={0.25} />{[[66, 'gauge 7', 'since 2015'], [200, 'Mill Creek', '3.2 km long'], [334, 'Cascade Basin', '41 km² inside']].map(([x, a, b]) => <g key={x}><path d={`M${x - 56} 124H${x + 56}V166H${x - 56}Z`} fill={c.plot} stroke={tone.frame} strokeWidth="1.4" /><Mark x={x} y={142}>{a}</Mark><Note x={x} y={159}>{b}</Note></g>)}</>;
}

const heights = [[212, 220, 235, 251, 262], [208, 216, 229, 240, 250], [205, 211, 220, 228, null], [203, 206, 212, 219, 226]];
function GridOfHeights() {
  return <><Cells x={26} y={30} cols={5} rows={4} size={46} h={34} fill={(col, row) => heights[row][col] === null ? [tone.fault, 0.18] : [tone.land, 0.06 + (heights[row][col] - 200) / 90]} text={(col, row) => heights[row][col] === null ? '×' : heights[row][col]} />
    <Span x1={26} y1={180} x2={72} y2={180} color={c.ink} /><Mark x={84} y={185} anchor="start">one cell: 30 m of ground</Mark><Wire d="M246 115H278" tone={tone.fault} dash="4 3" width={1.6} /><Mark x={284} y={112} anchor="start" color={tone.fault}>no value</Mark><Note x={284} y={129} anchor="start">marked, not 0</Note><Mark x={284} y={46} anchor="start">heights in</Mark><Mark x={284} y={63} anchor="start">metres</Mark></>;
}

function OnTheBoundary() {
  return <><path d="M20 30L96 22L112 84L102 156L26 146Z" fill={tone.object} fillOpacity=".14" stroke={tone.object} strokeWidth="2" /><path d="M96 22L186 36L194 140L102 156L112 84Z" fill={tone.land} fillOpacity=".18" stroke={tone.object} strokeWidth="2" /><Mark x={60} y={92}>west</Mark><Mark x={154} y={92}>east</Mark><Gauge x={60} y={56} /><Gauge x={112} y={84} r={7} color={tone.fault} />
    <Mark x={218} y={36} anchor="start">the red gauge counts in</Mark>{[['both basins', '2 and 1'], ['one basin only', '2 and 0'], ['neither basin', '1 and 0']].map(([a, b], k) => <g key={a}><rect x="218" y={48 + 36 * k} width="172" height="28" rx="5" fill={c.plot} stroke={tone.frame} strokeWidth="1.4" /><Mark x={228} y={67 + 36 * k} anchor="start">{a}</Mark><Label x={382} y={67 + 36 * k} anchor="end" size={13} mono>{b}</Label></g>)}<Note x={304} y={172}>gauges in west and east</Note></>;
}

function ShapeRules() {
  return <>{[[66, 'crossed ring'], [200, 'hole in a lake'], [334, 'gap and overlap']].map(([x, t]) => <Mark key={x} x={x} y={22}>{t}</Mark>)}<path d="M26 40L106 118H26L106 40Z" fill={tone.object} fillOpacity=".18" stroke={tone.object} strokeWidth="2.4" strokeLinejoin="round" /><circle cx="66" cy="79" r="8" fill="none" stroke={tone.fault} strokeWidth="2.6" />
    <path d="M158 80Q160 40 204 40T244 82T200 120T158 80ZM186 78Q190 96 206 94T216 74T198 64T186 78Z" fill={tone.object} fillOpacity=".3" fillRule="evenodd" stroke={tone.object} strokeWidth="2.4" /><Mark x={201} y={84} color={tone.land}>isle</Mark>
    <path d="M288 40H330L326 78L340 118H288Z" fill={tone.object} fillOpacity=".18" stroke={tone.object} strokeWidth="2" /><path d="M344 40H384V118H332L326 98L344 78Z" fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="2" /><path d="M330 40H344V78L335 88L326 78Z" fill={tone.fault} fillOpacity=".35" />
    <Note x={66} y={142}>which side is inside?</Note><Note x={200} y={142}>valid: two rings</Note><Note x={334} y={142}>each shape is valid,</Note><Note x={334} y={159}>together they are not</Note></>;
}

function CornerAndCentre() {
  return <><Cells x={62} y={42} cols={4} rows={3} size={44} h={40} fill={(col, row) => col === 2 && row === 1 ? [tone.land, 0.35] : null} />{[0, 1, 2, 3].map(k => <Label key={k} x={84 + 44 * k} y={34} size={13} mono tone={c.muted}>{k}</Label>)}{[0, 1, 2].map(k => <Label key={k} x={50} y={67 + 40 * k} size={13} mono tone={c.muted}>{k}</Label>)}
    <circle cx="62" cy="42" r="6" fill={tone.signal} /><circle cx={62 + 110} cy={42 + 60} r="6" fill={tone.land} /><Mark x={256} y={52} anchor="start" color={tone.signal}>origin: outer corner</Mark><Mark x={256} y={98} anchor="start" color={tone.land}>centre of column 2,</Mark><Mark x={256} y={115} anchor="start" color={tone.land}>row 1: (2.5, 1.5)</Mark><Wire d="M178 102H250" tone={tone.land} dash="4 3" width={1.6} /><Mark x={150} y={14}>columns go east</Mark><Mark x={150} y={184}>rows go south</Mark></>;
}

function RotatedSteps() {
  const o = [54, 36]; const u = [44, -5.9]; const v = [8.8, 41]; const at = (col, row) => [o[0] + col * u[0] + row * v[0], o[1] + col * u[1] + row * v[1] + 22]; const p = (a, b) => at(a, b).map(n => n.toFixed(1)).join(' ');
  const [cx, cy] = at(2.5, 1.5); const [ox, oy] = at(0, 0); const [ux, uy] = at(1, 0); const [vx, vy] = at(0, 1);
  return <><path d={[0, 1, 2, 3, 4].map(k => `M${p(k, 0)}L${p(k, 3)}`).join('') + [0, 1, 2, 3].map(k => `M${p(0, k)}L${p(4, k)}`).join('')} fill="none" stroke={tone.frame} strokeWidth="1.3" /><path d={`M${p(2, 1)}L${p(3, 1)}L${p(3, 2)}L${p(2, 2)}Z`} fill={tone.land} fillOpacity=".35" /><Arrow x1={ox} y1={oy} x2={ux} y2={uy} color={tone.signal} width={3} /><Arrow x1={ox} y1={oy} x2={vx} y2={vy} color={tone.object} width={3} /><circle cx={ox} cy={oy} r="4.5" fill={c.ink} /><circle cx={cx} cy={cy} r="5.5" fill={tone.land} />
    <Mark x={266} y={42} anchor="start" color={tone.signal}>one column: +30, +4</Mark><Mark x={266} y={66} anchor="start" color={tone.object}>one row: +6, −28</Mark><Mark x={266} y={106} anchor="start" color={tone.land}>2.5 columns, 1.5 rows</Mark><Label x={266} y={126} anchor="start" size={13} mono>E 500084</Label><Label x={266} y={144} anchor="start" size={13} mono>N 5199968</Label><Note x={200} y={204}>steps are metres east and metres north</Note></>;
}

function WarpLookup() {
  const code = [[1, 1, 3], [1, 3, 3], [1, 3, 3]]; const ink = v => v === 1 ? [tone.land, 0.3] : [tone.object, 0.3];
  return <><Mark x={84} y={22}>old grid</Mark><g transform="rotate(-10 84 96)"><Cells x={30} y={42} cols={3} rows={3} size={36} fill={(col, row) => ink(code[row][col])} text={(col, row) => code[row][col]} /></g><Mark x={262} y={22}>new grid</Mark><Cells x={208} y={42} cols={3} rows={3} size={36} fill={(col, row) => col === 1 && row === 1 ? [tone.signal, 0.3] : null} text={(col, row) => col === 1 && row === 1 ? '?' : undefined} /><path d="M252 88Q170 44 106 78" fill="none" stroke={tone.signal} strokeWidth="2" strokeDasharray="6 4" /><Arrow x1={112} y1={75} x2={98} y2={83} color={tone.signal} width={2} />
    <Mark x={330} y={68} anchor="start">nearest: 3</Mark><Tick x={342} y={84} /><Mark x={330} y={118} anchor="start">average: 2</Mark><Cross x={342} y={136} /><Note x={200} y={176}>codes: 1 is forest, 3 is water, and there is no 2 here</Note></>;
}

function JoinRows() {
  return <><path d="M20 30H164V92H20Z" fill={tone.object} fillOpacity=".14" stroke={tone.object} strokeWidth="2" /><path d="M20 92H164V154H20Z" fill={tone.land} fillOpacity=".18" stroke={tone.object} strokeWidth="2" /><Mark x={48} y={50}>North</Mark><Mark x={48} y={146}>South</Mark>{[[98, 58, 'G1'], [118, 92, 'G2'], [186, 122, 'G3']].map(([x, y, n]) => <g key={n}><Gauge x={x} y={y} /><Mark x={x + 10} y={y - 6} anchor="start">{n}</Mark></g>)}
    <Mark x={308} y={26}>rows the join returns</Mark>{[['North', 'G1'], ['North', 'G2'], ['South', 'G2']].map(([a, b], k) => <g key={k}><rect x="244" y={36 + 32 * k} width="128" height="26" fill={c.plot} stroke={tone.frame} strokeWidth="1.4" /><Mark x={278} y={54 + 32 * k}>{a}</Mark><Label x={342} y={54 + 32 * k} size={13} mono>{b}</Label></g>)}<Note x={308} y={150}>G2 on the edge appears twice</Note><Note x={308} y={167}>G3 matches nothing</Note></>;
}

function BoxThenShape() {
  return <><rect x="30" y="32" width="190" height="126" fill="none" stroke={c.ink} strokeWidth="1.8" strokeDasharray="7 4" /><path d="M30 130L74 32L160 46L220 98L186 150L52 158ZM92 88L128 70L162 100L122 122Z" fill={tone.object} fillOpacity=".22" fillRule="evenodd" stroke={tone.object} strokeWidth="2.2" /><Gauge x={126} y={98} r={7} color={tone.fault} /><Gauge x={176} y={122} r={7} /><Gauge x={206} y={48} r={7} color={tone.fault} />
    <Mark x={240} y={42} anchor="start">1 box test: quick</Mark><Note x={240} y={60} anchor="start">all three pass</Note><Mark x={240} y={98} anchor="start">2 shape test: exact</Mark><Tick x={250} y={116} /><Note x={264} y={120} anchor="start">inside the basin</Note><Cross x={250} y={134} size={5} /><Note x={264} y={139} anchor="start">in the hole</Note><Cross x={250} y={154} size={5} /><Note x={264} y={159} anchor="start">past the edge</Note></>;
}

function KeepEmptyBasin() {
  const rows = [['North', '2'], ['South', '1'], ['Hill', '0']];
  return <>{[[100, 'inner join', 2], [300, 'left join', 3]].map(([x, t, n]) => <g key={x}><Mark x={x} y={22}>{t}</Mark>{rows.map(([a, b], k) => k < n ? <g key={a}><rect x={x - 70} y={34 + 32 * k} width="140" height="26" fill={k === 2 ? tone.land : c.plot} fillOpacity={k === 2 ? 0.2 : 1} stroke={tone.frame} strokeWidth="1.4" /><Mark x={x - 30} y={52 + 32 * k}>{a}</Mark><Label x={x + 44} y={52 + 32 * k} size={13} mono>{b}</Label></g> : <g key={a}><rect x={x - 70} y={34 + 32 * k} width="140" height="26" fill="none" stroke={tone.fault} strokeWidth="1.6" strokeDasharray="5 4" /><Mark x={x} y={52 + 32 * k} color={tone.fault}>Hill is lost</Mark></g>)}</g>)}<Note x={100} y={152}>only basins with gauges</Note><Note x={300} y={152}>every basin, even with none</Note></>;
}

function DegreesOrMetres() {
  return <><Mark x={100} y={22}>1 degree each way at 47° N</Mark><ellipse cx="100" cy="100" rx="38" ry="55.500" fill={tone.fault} fillOpacity=".16" stroke={tone.fault} strokeWidth="2.2" /><Gauge x={100} y={100} /><Span x1={62} y1={100} x2={138} y2={100} color={c.ink} width={1.6} /><Span x1={100} y1={45} x2={100} y2={155} color={c.ink} width={1.6} /><Mark x={148} y={105} anchor="start">76 km</Mark><Mark x={136} y={64} anchor="start">111 km</Mark>
    <Mark x={308} y={22}>300 m each way</Mark><circle cx="308" cy="100" r="50" fill={tone.object} fillOpacity=".16" stroke={tone.object} strokeWidth="2.2" /><Gauge x={308} y={100} /><Span x1={258} y1={100} x2={358} y2={100} color={c.ink} width={1.6} /><Mark x={308} y={90}>600 m</Mark><Note x={100} y={178}>half of each is the reach</Note><Note x={308} y={178}>a true circle on the ground</Note></>;
}

export default {
  'record-with-place': [186, RecordWithPlace], 'gis-what-a-geographic-information-system-does': [226, Layers], 'same-place-or-shifted': [192, AlignedOrShifted],
  'two-angles': [204, TwoAngles], 'smooth-earth-model': [160, SmoothModel], 'orange-peel': [208, OrangePeel],
  'gis-fundamentals-spatial-thinking': [184, ObjectsAndFields], 'support-footprints': [168, SupportFootprints], 'source-to-map': [160, SourceToMap],
  'gis-earth-models-datums-crs': [190, ThreeHeights], 'ellipsoid-and-date': [198, EllipsoidAndDate], 'axis-order': [190, AxisOrder], 'utm-zone': [198, UtmZone], 'assign-or-transform': [204, AssignOrTransform],
  'gis-map-projections-geodesics': [196, CircleTest], 'short-walk': [180, ShortWalk], 'projection-jobs': [198, ProjectionJobs], 'paths-on-globe': [200, PathsOnGlobe],
  'point-line-area': [178, PointLineArea], 'grid-of-heights': [200, GridOfHeights], 'on-the-boundary': [186, OnTheBoundary],
  'gis-vector-raster-topology': [172, ShapeRules], 'corner-and-centre': [196, CornerAndCentre], 'rotated-steps': [216, RotatedSteps], 'warp-lookup': [188, WarpLookup],
  'gis-spatial-indexing-queries': [174, BoxThenShape], 'join-rows': [180, JoinRows], 'keep-empty-basin': [164, KeepEmptyBasin], 'degrees-or-metres': [190, DegreesOrMetres],
};
