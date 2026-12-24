import React from 'react';
import { inverseDistance } from '../labs/interpolation-model.js';
import { Arrow, c, Cells, Curve, Dots, FigurePlot, Gauge, House, Label, Land, Mark, Note, samples, Span, Sun, tone, Tree } from './parts.jsx';

const hill = x => 118 - 52 * Math.exp(-(((x - 210) / 78) ** 2)) - 14 * Math.exp(-(((x - 60) / 40) ** 2));
const along = (f, a, b, n = 60) => Array.from({ length: n + 1 }, (_, k) => { const x = a + (b - a) * k / n; return [x, f(x)]; });

/** Outline of a `Tree` crown from left to right, one unit outside its edge. */
const crown = (x, y, h) => Array.from({ length: 13 }, (_, k) => { const angle = Math.PI * (1 - k / 12); return [x + (h * 0.32 + 1.5) * Math.cos(angle), y - h * 0.65 - (h * 0.36 + 1.5) * Math.sin(angle)]; });
const treeTops = [[276, hill(276)], [279, hill(279)], ...crown(291, hill(291), 34), ...crown(322, hill(322), 38), [335, hill(335)], [338, hill(338)]];

function SampledHill() {
  const posts = Array.from({ length: 10 }, (_, k) => 24 + 39 * k);
  return <><Land points={along(hill, 12, 388)} base={150} /><Tree x={291} y={hill(291)} h={34} /><Tree x={322} y={hill(322)} h={38} />{posts.map(x => <g key={x}><path d={`M${x} 150V${hill(x)}`} stroke={tone.frame} strokeWidth="1.2" strokeDasharray="3 3" /><circle cx={x} cy={hill(x)} r="4.6" fill={tone.land} stroke={c.plot} strokeWidth="1.4" /></g>)}
    <path d={'M' + treeTops.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.object} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={306} y={58} color={tone.object}>top of the trees</Mark><Mark x={150} y={48}>one height per spacing</Mark><Mark x={96} y={138} color={tone.land}>bare ground</Mark><Span x1={63} y1={164} x2={102} y2={164} color={c.ink} width={1.8} /><Mark x={112} y={169} anchor="start">30 m apart</Mark></>;
}

function RiseOverRun() {
  return <>{[[36, 40, '20 m'], [148, 200, '100 m']].map(([x, run2, run]) => { const rise = 20; return <g key={x}><path d={`M${x} 104H${x + run2}V${104 - rise}Z`} fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="2.6" strokeLinejoin="round" /><Mark x={x + run2 / 2} y={124}>{run}</Mark><Mark x={x + run2 + 8} y={98} anchor="start">10 m</Mark></g>; })}<Mark x={56} y={40}>steep</Mark><Mark x={248} y={40}>gentle</Mark><Mark x={56} y={154}>10 ÷ 20 = 0.5</Mark><Mark x={248} y={154}>10 ÷ 100 = 0.1</Mark></>;
}

function RidgeBetween() {
  const real = x => 112 - 10 * Math.sin(x / 90) - 44 * Math.exp(-(((x - 205) / 13) ** 2)); const posts = [25, 95, 165, 235, 305, 375];
  return <><Land points={along(real, 12, 388, 120)} base={140} /><path d={'M' + posts.map(x => `${x} ${real(x)}`).join('L')} fill="none" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="7 4" />{posts.map(x => <circle key={x} cx={x} cy={real(x)} r="5" fill={tone.land} stroke={c.plot} strokeWidth="1.4" />)}<Mark x={205} y={48} color={tone.land}>real ridge</Mark><Mark x={314} y={90} color={tone.fault}>surface from the grid</Mark><Note x={200} y={164}>the ridge falls between two samples, so the grid never sees it</Note></>;
}

function TwoSurfaces() {
  const ground = x => 118 - 16 * Math.sin(x / 70); const top = [...along(ground, 10, 70), ...crown(86, ground(86), 46).filter(([x]) => x < 98), ...crown(106, ground(106), 38).filter(([x]) => x > 98), ...along(ground, 121, 181), [181.5, ground(205) - 21], [205, ground(205) - 36.5], [228.5, ground(205) - 21], ...along(ground, 229, 390)];
  return <><Land points={along(ground, 10, 390)} base={162} /><Tree x={86} y={ground(86)} h={46} /><Tree x={106} y={ground(106)} h={38} /><House x={205} y={ground(205)} w={36} tone={tone.frame} /><path d={'M' + top.map(p => p.join(' ')).join('L')} fill="none" stroke={tone.object} strokeWidth="2.6" strokeDasharray="7 4" strokeLinejoin="round" />
    <circle cx="318" cy={ground(318) + 15} r="9" fill={c.plot} stroke={tone.object} strokeWidth="2.2" /><Mark x={332} y={ground(318) + 21} anchor="start">culvert</Mark><Mark x={318} y={96}>road</Mark><path d={`M296 ${ground(318) - 1}H340`} stroke={c.ink} strokeWidth="4" /><Mark x={150} y={34} color={tone.object}>DSM: top of everything</Mark><Mark x={110} y={150} color={tone.land}>DTM: bare earth</Mark></>;
}

const tilted = [[100, 115, 130], [100, 115, 130], [100, 115, 130]];
function ThreeByThree() {
  return <><Mark x={84} y={20}>heights (m)</Mark><Cells x={24} y={32} cols={3} rows={3} size={40} fill={(col, row) => [tone.land, 0.08 + col * 0.16]} text={(col, row) => tilted[row][col]} /><Mark x={222} y={20}>weights for east</Mark><Cells x={162} y={32} cols={3} rows={3} size={40} fill={(col, row) => col === 1 ? null : [col === 2 ? tone.object : tone.signal, row === 1 ? 0.45 : 0.18]} text={(col, row) => ['−1', '', '1', '−2', '', '2', '−1', '', '1'][row * 3 + col] || undefined} />
    <Mark x={344} y={48}>rise 0.5</Mark><Mark x={344} y={66}>per metre</Mark><path d="M304 134H384V94Z" fill={tone.land} fillOpacity=".2" stroke={tone.land} strokeWidth="2.4" strokeLinejoin="round" /><Mark x={344} y={152}>slope 26.6°</Mark><Arrow x1={366} y1={92} x2={320} y2={115} color={tone.signal} /><Note x={302} y={178}>cells are 30 m, downhill is west</Note><Note x={84} y={178}>15 m up per cell</Note></>;
}

function SunOnSlopes() {
  const slopes = [[24, 118, 108, 58, 0.95], [108, 58, 196, 58, 0.7], [196, 58, 280, 118, 0.1]];
  return <><Sun x={36} y={34} r={13} /><Land points={[[24, 118], [108, 58], [196, 58], [280, 118], [388, 118]]} base={146} fill={0.12} />{slopes.map(([x1, y1, x2, y2], k) => { const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2]; const len = Math.hypot(x2 - x1, y2 - y1); const [nx, ny] = [(y2 - y1) / len, -(x2 - x1) / len]; return <g key={k}><Arrow x1={mx} y1={my} x2={mx + nx * 34} y2={my + ny * 34} color={tone.object} width={2} /><Arrow x1={mx - 30} y1={my - 30} x2={mx - 5} y2={my - 5} color={tone.limit} width={2} /></g>; })}
    {[[66, 0.02, 'bright'], [152, 0.25, 'medium'], [238, 0.85, 'dark']].map(([x, o, t]) => <g key={x}><rect x={x - 22} y="154" width="44" height="16" fill="white" /><rect x={x - 22} y="154" width="44" height="16" fill="black" fillOpacity={o} stroke={tone.frame} strokeWidth="1.4" /><Mark x={x} y={188}>{t}</Mark></g>)}<Mark x={290} y={50} anchor="start" color={tone.object}>out of surface</Mark><Mark x={290} y={70} anchor="start" color={tone.limit}>from the Sun</Mark><Note x={290} y={90} anchor="start">head on: bright</Note></>;
}

function SteepestNeighbour() {
  const drop = [['', '', ''], ['', '100', '94'], ['', '', '92']];
  return <><Cells x={24} y={24} cols={3} rows={3} size={48} fill={(col, row) => drop[row][col] ? [tone.land, col === 1 && row === 1 ? 0.35 : 0.15] : null} text={(col, row) => drop[row][col] || undefined} /><Arrow x1={114} y1={96} x2={128} y2={96} color={tone.object} width={3.2} /><path d="M108 110L121 122" stroke={tone.frame} strokeWidth="2.4" strokeDasharray="4 3" />
    <Mark x={196} y={52} anchor="start" color={tone.object}>east: 6 m in 30 m</Mark><Label x={196} y={72} anchor="start" size={14} mono>0.200 steeper</Label><Mark x={196} y={112} anchor="start">southeast: 8 m in 42.4 m</Mark><Label x={196} y={132} anchor="start" size={14} mono>0.189</Label><Note x={196} y={164} anchor="start">the diagonal is a longer step</Note></>;
}

function RidgeInTheWay() {
  const land = [[20, 142], [60, 132], [130, 112], [200, 71], [262, 122], [330, 132], [364, 127], [384, 128]]; const y = m => 71 - (m - 114) * 4;
  return <><Land points={land} base={164} /><path d={`M36 ${y(120)}L364 ${y(100)}`} stroke={tone.fault} strokeWidth="2.6" strokeDasharray="7 4" /><path d={`M36 ${y(130)}L364 ${y(100)}`} stroke={tone.signal} strokeWidth="2.6" /><path d={`M36 137V${y(130)}`} stroke={c.ink} strokeWidth="3" /><circle cx="36" cy={y(120)} r="5" fill={tone.fault} /><circle cx="36" cy={y(130)} r="5" fill={tone.signal} /><circle cx="364" cy={y(100)} r="6" fill={tone.object} />
    <Mark x={120} y={20} anchor="start" color={tone.signal}>130 m: clears by 1 m</Mark><Mark x={48} y={94} anchor="start" color={tone.fault}>120 m: blocked</Mark><Mark x={214} y={57} anchor="start">ridge 114 m</Mark><Mark x={384} y={110} anchor="end" color={tone.object}>target</Mark></>;
}

function CurvatureDrop() {
  return <><path d="M30 60H376" stroke={tone.signal} strokeWidth="2.4" strokeDasharray="7 4" /><path d="M30 60Q210 60 370 128" fill="none" stroke={tone.land} strokeWidth="3" /><path d="M30 60V44" stroke={c.ink} strokeWidth="3" /><Mark x={36} y={36} anchor="start">you</Mark><Mark x={200} y={46} color={tone.signal}>straight level line</Mark><Span x1={366} y1={62} x2={366} y2={124} color={tone.derived} /><Mark x={356} y={92} anchor="end" color={tone.derived}>7.85 m lower</Mark><Mark x={130} y={98} color={tone.land}>curved Earth</Mark><Span x1={30} y1={146} x2={370} y2={146} color={c.ink} width={1.6} /><Mark x={200} y={166}>10 km</Mark><Note x={200} y={188}>the drop is drawn much too large</Note></>;
}

function ClearButWeak() {
  return <><Land points={[[12, 132], [80, 126], [150, 122], [204, 116], [270, 124], [388, 130]]} base={152} />{[176, 200, 224].map(x => <Tree key={x} x={x} y={118} h={46} />)}{[40, 360].map(x => <path key={x} d={`M${x} 130V56M${x - 9} 56H${x + 9}`} stroke={c.ink} strokeWidth="2.6" />)}<ellipse cx="200" cy="56" rx="158" ry="28" fill={tone.signal} fillOpacity=".14" stroke={tone.signal} strokeWidth="1.8" strokeDasharray="5 4" /><path d="M42 56H358" stroke={tone.signal} strokeWidth="2.8" /><Mark x={200} y={46} color={tone.signal}>line of sight is clear</Mark><Mark x={200} y={18}>zone the radio needs</Mark><Note x={200} y={174}>trees reach into the zone, so the signal can still be weak</Note></>;
}

function NearMiss() {
  return <><path d="M20 126Q120 118 200 70Q260 104 380 112V88Q260 82 200 46Q120 94 20 104Z" fill={tone.derived} fillOpacity=".22" /><path d="M20 115Q120 106 200 58Q260 93 380 100" fill="none" stroke={tone.land} strokeWidth="2.6" /><path d="M30 32L372 78" stroke={tone.signal} strokeWidth="2.4" strokeDasharray="7 4" /><circle cx="30" cy="32" r="5" fill={tone.signal} /><circle cx="372" cy="78" r="5" fill={tone.object} /><Mark x={214} y={40} anchor="start" color={tone.fault}>seen or hidden?</Mark><Mark x={206} y={128} color={tone.derived}>height known to ±1 m</Mark><Note x={200} y={150}>a line that only just clears can change with a small height error</Note></>;
}

function TilePyramid() {
  return <><Mark x={74} y={22}>zoom 3</Mark><Cells x={34} y={34} cols={1} rows={1} size={80} fill={() => [tone.land, 0.2]} text={() => '5, 3'} font={15} /><path d="M118 40L176 34M118 110L176 154" stroke={tone.frame} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={242} y={22}>zoom 4</Mark><Cells x={182} y={34} cols={2} rows={2} size={60} fill={(col, row) => col === 1 && row === 0 ? [tone.signal, 0.35] : [tone.land, 0.2]} text={(col, row) => `${10 + col}, ${6 + row}`} font={14} /><Arrow x1={322} y1={36} x2={378} y2={36} color={c.ink} width={2} /><Mark x={350} y={56}>x east</Mark><Arrow x1={326} y1={84} x2={326} y2={140} color={c.ink} width={2} /><Mark x={336} y={116} anchor="start">y south</Mark><Mark x={74} y={136}>5 × 2 = 10</Mark><Mark x={74} y={154}>3 × 2 = 6</Mark><Note x={242} y={176}>4 tiles, same ground, more detail</Note></>;
}

function NearerCountsMore() {
  const g = [{ x: 0, z: 10 }, { x: 3, z: 22 }]; const guess = x => inverseDistance(g.map(p => ({ distance: Math.abs(x - p.x), value: p.z })), 2);
  return <FigurePlot x={48} y={34} w={330} h={124} xDomain={[-0.4, 3.4]} yDomain={[5, 25]} xTicks={[0, 1, 2, 3]} yTicks={[10, 15, 20]} xLabel="Distance along the road (km)" yLabel="Rain (mm)">{(px, py) => <><path d={`M${px(0)} ${py(16)}H${px(3)}`} stroke={tone.frame} strokeWidth="1.8" strokeDasharray="5 4" /><Curve points={samples(guess, -0.4, 3.4, 120)} px={px} py={py} tone={tone.derived} width={2.8} /><Gauge x={px(0)} y={py(10)} r={7} /><Gauge x={px(3)} y={py(22)} r={7} /><path d={`M${px(1)} ${py(12.4) - 7}l7 7l-7 7l-7 -7z`} fill={tone.derived} /><Mark x={px(1) + 12} y={py(12.4) + 16} anchor="start" color={tone.derived}>12.4 mm</Mark><Mark x={px(2.42)} y={py(16) + 18}>plain average 16</Mark><Mark x={px(0) + 12} y={py(10) + 18} anchor="start">gauge 10</Mark><Mark x={px(3) - 10} y={py(22) - 8} anchor="end">gauge 22</Mark></>}</FigurePlot>;
}

const lags = [[1, 0.5], [1, 1.5], [1, 0.9], [1, 1.1], [2, 1.2], [2, 2.7], [2, 2.1], [3, 2.2], [3, 3.6], [3, 3.2]];
const gaugePlan = [[24, 60], [70, 88], [118, 70], [96, 132], [34, 132]];
function LagBins() {
  return <><Mark x={74} y={22}>pairs of gauges</Mark>{gaugePlan.map(([x, y], k, all) => <g key={x}>{all.slice(k + 1).map(([u, v]) => <path key={u} d={`M${x} ${y}L${u} ${v}`} stroke={tone.frame} strokeWidth="1.2" />)}</g>)}{gaugePlan.map(([x, y]) => <Gauge key={x} x={x} y={y} />)}<Note x={74} y={164}>each line is one pair</Note>
    <FigurePlot x={190} y={34} w={190} h={118} xDomain={[0, 3.5]} yDomain={[0, 4]} xTicks={[1, 2, 3]} yTicks={[0, 2, 4]} xLabel="Distance apart (km)" yLabel="Half of the squared gap">{(px, py) => <><Dots points={lags.map(([d, v]) => [px(d), py(v)])} r={2.6} color={tone.frame} /><Curve points={[[0, 0], [3.5, 3.5]]} px={px} py={py} tone={tone.derived} dash="6 4" />{[1, 2, 3].map(d => <circle key={d} cx={px(d)} cy={py(d)} r="7" fill="none" stroke={tone.derived} strokeWidth="2.2" />)}</>}</FigurePlot></>;
}

export default {
  'sampled-hill': [174, SampledHill], 'rise-over-run': [166, RiseOverRun], 'ridge-between-cells': [176, RidgeBetween],
  'gis-dems-terrain-analysis': [172, TwoSurfaces], 'three-by-three': [190, ThreeByThree], 'sun-on-slopes': [196, SunOnSlopes], 'steepest-neighbour': [180, SteepestNeighbour],
  'gis-los-viewshed-analysis': [170, RidgeInTheWay], 'curvature-drop': [200, CurvatureDrop], 'clear-but-weak': [186, ClearButWeak], 'near-miss': [162, NearMiss],
  'gis-tiling-interpolation': [186, TilePyramid], 'nearer-counts-more': [204, NearerCountsMore], 'lag-bins': [198, LagBins],
};
