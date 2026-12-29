import React from 'react';
import { c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { cellCoordinates, depot, findRoute, generateTerrain, neighbours } from '../examples/hex-world.js';
import { hexDistance, scoreChoices, searchRoute } from '../labs/agents.js';
import { switches } from '../labs/bodies.js';
import { Bar, Bundle, Depot, Dot, Floor, ground, Head, hexCentre, hexCorners, HexPath, HexTiles, Line, Pawn, Ray, Reeds, Shape, Text, tone, Worker } from '../parts.jsx';

const reached = terrain => findRoute(terrain, depot, () => false).visited;
const small = (x, y = 22) => ({ x, y, r: 7 });
function SeedMaps() {
  return <>
    {[[7, 12], [7, 142], [23, 272]].map(([seed, x], k) => <g key={x}><HexTiles terrain={generateTerrain(seed)} {...small(x)} /><Text x={x + 62} y={112}>start number {seed}</Text>{k === 1 && <Text x={x + 62} y={130} tone={tone.good}>the same map</Text>}{k === 2 && <Text x={x + 62} y={130} tone={tone.ask}>another map</Text>}</g>)}
    <Text x={8} y={160} anchor="start">Water has waves, reeds have stems, the depot has a roof.</Text>
  </>;
}

const island = generateTerrain(64);
function CutOff() {
  const map = { x: 28, y: 22, r: 13 }; const cut = [0, 1, 7]; const seen = reached(island);
  return <>
    <HexTiles terrain={island} {...map} dim={island.flatMap((_, cell) => seen.includes(cell) || cut.includes(cell) ? [] : [cell])} />
    {cut.map(cell => { const [x, y] = hexCentre(cell, map); return <Shape key={cell} points={hexCorners([x, y], 12)} tone={tone.bad} opacity={0} width={3} />; })}
    <Text x={268} y={36} anchor="start" tone={tone.bad}>3 reed beds behind</Text><Text x={268} y={53} anchor="start" tone={tone.bad}>water: no way there</Text><Text x={268} y={92} anchor="start" tone={tone.good}>{seen.length} tiles can</Text><Text x={268} y={109} anchor="start" tone={tone.good}>be reached from</Text><Text x={268} y={126} anchor="start" tone={tone.good}>the depot</Text>
    <Text x={8} y={186} anchor="start">Start number 64. Faded: water, and land with no way to it.</Text>
  </>;
}

const before = generateTerrain(16, 0); const after = generateTerrain(16, 1);
export const changed = before.flatMap((tile, cell) => (tile.kind === 'water') !== (after[cell].kind === 'water') ? [cell] : []);
function OnePass() {
  const [a, b] = [{ x: 20, y: 40, r: 10.5 }, { x: 214, y: 40, r: 10.5 }];
  return <>
    <Head y={18}>First guess</Head><HexTiles terrain={before} {...a} /><Head x={204} y={18}>After one pass</Head><HexTiles terrain={after} {...b} />
    {[a, b].flatMap((map, m) => changed.map(cell => <Shape key={m + '-' + cell} points={hexCorners(hexCentre(cell, map), 10)} tone={tone.ask} opacity={0} width={2.8} />))}
    <Text x={8} y={176} anchor="start" tone={tone.ask}>{changed.length} tiles changed to match most of their neighbours.</Text>
  </>;
}

const corners = [0.72, 0.31, 0.58, 0.2, 0.66];
export const heightLine = t => { const k = Math.min(3, Math.floor(t)); return corners[k] + (t - k) * (corners[k + 1] - corners[k]); };
function LatticeHeights() {
  const tiles = Array.from({ length: 13 }, (_, k) => k / 3);
  return <FigurePlot x={48} y={30} w={332} h={112} xDomain={[-0.2, 4.2]} yDomain={[0, 1]} yTicks={[0, 0.39, 1]} yLabel="Height">
    {(px, py) => <><path d={`M${px(-0.2)} ${py(0.39)}L${px(4.2)} ${py(0.39)}`} stroke={ground.water} strokeWidth="3" />
      {tiles.map((t, k) => <rect key={k} x={px(t) - 11} y={py(heightLine(t))} width="22" height={py(0) - py(heightLine(t))} fill={heightLine(t) < 0.39 ? ground.water : ground.land} stroke={c.axis} strokeWidth=".8" />)}
      {corners.map((value, k) => <Dot key={k} x={px(k)} y={py(value)} r={6} tone={tone.ask} />)}<Text x={48} y={166} anchor="start" tone={tone.ask}>dots: values from the seed, one for every third tile</Text><Text x={48} y={184} anchor="start">bars: tiles in between. Below 0.39 is water.</Text></>}
  </FigurePlot>;
}

function SixVotes() {
  const group = (x, wet, was, result) => <g>{[0, 1, 2, 3, 4, 5].map(k => { const angle = k * Math.PI / 3; const at = [x + 34 * Math.cos(angle), 66 + 34 * Math.sin(angle)]; return <polygon key={k} points={hexCorners(at, 19).map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')} fill={wet.includes(k) ? ground.water : ground.land} stroke={c.axis} strokeWidth="1" />; })}
    <polygon points={hexCorners([x, 66], 19).map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')} fill={was} stroke={tone.ask} strokeWidth="2.8" /><Text x={x} y={134}>{wet.length} of 6 are water</Text><Text x={x} y={152} tone={tone.ask}>{result}</Text></g>;
  return <>{group(66, [0, 1, 2, 4], ground.land, 'becomes water')}{group(200, [0, 3, 4], ground.land, 'a tie: stays land')}{group(334, [1, 5], ground.water, 'becomes land')}</>;
}

function EdgePieces() {
  const piece = (x, kind, open) => <g><rect x={x} y="40" width="66" height="66" fill={kind === 'water' ? ground.water : ground.land} stroke={c.axis} strokeWidth="1.4" />{kind === 'water' && <path d={`M${x + 12} 66q8 -6 16 0t16 0M${x + 16} 84q8 -6 16 0t16 0`} fill="none" stroke="#3d3a2c" strokeOpacity=".6" strokeWidth="2" />}{open && <rect x={x + (open === 'right' ? 18 : 0)} y="64" width={open === 'both' ? 66 : 48} height="18" fill="#a77b48" stroke="#3d3a2c" strokeWidth="1.2" />}</g>;
  return <>
    {piece(30, 'water', 'right')}{piece(100, 'water', 'both')}{piece(170, 'land')}<Tick x={272} y={74} />
    <Text x={133} y={28}>boardwalk may meet boardwalk or land</Text>
    <g transform="translate(0 94)">{piece(100, 'water', 'both')}{piece(170, 'water')}<Cross x={272} y={74} /></g><Text x={292} y={166} anchor="start" tone={tone.bad}>nothing fits:</Text><Text x={292} y={183} anchor="start" tone={tone.bad}>start again</Text>
  </>;
}

function ReachFill() {
  const terrain = generateTerrain(14, 1); const map = { x: 28, y: 22, r: 13 }; const seen = reached(terrain); const dry = terrain.filter(tile => tile.kind !== 'water').length;
  return <>
    <HexTiles terrain={terrain} {...map} />{seen.map((cell, k) => { const [x, y] = hexCentre(cell, map); return <circle key={cell} cx={x} cy={y} r="4.2" fill={tone.good} stroke={c.plot} strokeWidth="1.4" opacity={1 - 0.5 * k / seen.length} />; })}
    <Text x={268} y={62} anchor="start" tone={tone.good}>{seen.length} of {dry} dry tiles</Text><Text x={268} y={79} anchor="start" tone={tone.good}>can be reached</Text><Text x={268} y={112} anchor="start">the walk begins</Text><Text x={268} y={129} anchor="start">at the depot</Text>
  </>;
}

const spots = { A: [60, 40], B: [150, 108], C: [236, 42], D: [330, 104] };
function StopsAndEdges() {
  return <>
    {[['A', 'B', '3 min'], ['B', 'C', '2 min'], ['A', 'C', '7 min']].map(([from, to, label]) => <g key={from + to}><Line from={spots[from]} to={spots[to]} tone={tone.world} width={3} /><Text x={(spots[from][0] + spots[to][0]) / 2 + (from === 'A' && to === 'C' ? 0 : from === 'A' ? -20 : 24)} y={(spots[from][1] + spots[to][1]) / 2 + (to === 'C' && from === 'A' ? -10 : 10)}>{label}</Text></g>)}
    <Ray from={[248, 50]} to={[320, 96]} tone={tone.ask} width={3} /><Text x={300} y={60} anchor="start" tone={tone.ask}>plank: one way</Text>
    {Object.entries(spots).map(([name, [x, y]]) => <g key={name}><circle cx={x} cy={y} r="14" fill={c.plot} stroke={tone.world} strokeWidth="2.6" /><Text x={x} y={y + 5} size={14}>{name}</Text></g>)}
    <Text x={8} y={154} anchor="start">Over B the walk from A to C takes 5 minutes, not 7.</Text>
  </>;
}

const open = Array.from({ length: 49 }, (_, cell) => ({ kind: cell === depot ? 'depot' : 'land', stock: 0 }));
function Rings() {
  const map = { x: 28, y: 24, r: 14 }; const tint = [tone.stock, tone.world, tone.good, tone.rest];
  return <>
    <HexTiles terrain={open} {...map} />{open.map((_, cell) => { const ring = hexDistance(depot, cell); const [x, y] = hexCentre(cell, map); return ring > 0 && ring <= 3 && <g key={cell}><circle cx={x} cy={y} r="8.5" fill={c.plot} stroke={tint[ring]} strokeWidth="2.2" /><Text x={x} y={y + 4.7}>{ring}</Text></g>; })}
    <Text x={286} y={64} anchor="start">Numbers: steps</Text><Text x={286} y={81} anchor="start">from the depot.</Text><Text x={286} y={114} anchor="start">All 1s come first,</Text><Text x={286} y={131} anchor="start">then all 2s.</Text>
  </>;
}

/** Map tiles keep their colours in the dark theme, so the writing on them stays dark too. */
const onTile = '#23211a';
function SixMoves() {
  const map = { x: 0, y: 0, r: 30 }; const base = hexCentre(depot, map); const names = { 25: '(1, 0)', 18: '(1, −1)', 17: '(0, −1)', 23: '(−1, 0)', 30: '(−1, 1)', 31: '(0, 1)' };
  const at = cell => hexCentre(cell, map).map((value, axis) => value - base[axis] + [120, 88][axis]);
  return <>
    {[depot, ...neighbours(depot)].map(cell => <g key={cell}><polygon points={hexCorners(at(cell), 29).map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')} fill={cell === depot ? ground.depot : ground.land} stroke={c.axis} /></g>)}
    {neighbours(depot).map(cell => <Ray key={cell} from={at(depot).map((v, k) => v + (at(cell)[k] - v) * 0.2)} to={at(depot).map((v, k) => v + (at(cell)[k] - v) * 0.66)} tone="#1f45c0" width={2.6} />)}
    {neighbours(depot).map(cell => { const { q } = cellCoordinates(cell); const [x, y] = at(cell); return <Text key={cell} x={x + (q > 3 || cell === 31 ? 4 : -4)} y={y + (cell > 29 ? 18 : cell < 19 ? -8 : 20)} tone={onTile} halo={ground.land}>{names[cell]}</Text>; })}
    <Ray from={[256, 60]} to={[330, 60]} tone={tone.ask} width={3} /><Text x={338} y={65} anchor="start" tone={tone.ask}>q grows</Text><Ray from={[256, 60]} to={[292, 122]} tone={tone.stock} width={3} /><Text x={302} y={122} anchor="start" tone={tone.stock}>r grows</Text>
  </>;
}

function CheapRoute() {
  const points = [[60, 118], [190, 36], [330, 118]]; const low = [[60, 118], [150, 134], [240, 134], [330, 118]];
  return <>
    {points.slice(1).map((to, k) => <Line key={k} from={points[k]} to={to} tone={tone.bad} width={5} />)}{low.slice(1).map((to, k) => <Line key={k} from={low[k]} to={to} tone={tone.good} width={3} />)}
    {[...points, ...low].map(([x, y], k) => <Dot key={k} x={x} y={y} r={6} />)}<Text x={104} y={66} anchor="end" tone={tone.bad}>5 s</Text><Text x={280} y={66} anchor="start" tone={tone.bad}>5 s</Text>{[105, 195, 285].map(x => <Text key={x} x={x} y={156} tone={tone.good}>2 s</Text>)}
    <Text x={190} y={22} tone={tone.bad}>2 steps through mud: 10 s</Text><Text x={195} y={114} tone={tone.good}>3 steps on planks: 6 s</Text>
  </>;
}

export const efforts = [false, true].map(guided => searchRoute(open, depot, 26, guided).visited.length);
function SearchEffort() {
  const panel = (x, guided, name) => { const map = { x: x + 12, y: 40, r: 10.5 }; const { path, visited } = searchRoute(open, depot, 26, guided); return <g><Head x={x} y={18}>{name}</Head><HexTiles terrain={open} {...map} dim={open.flatMap((_, cell) => visited.includes(cell) ? [] : [cell])} />{visited.map(cell => { const [a, b] = hexCentre(cell, map); return <circle key={cell} cx={a} cy={b} r="4" fill={tone.world} />; })}<HexPath cells={path} map={map} tone={tone.good} /><Text x={x} y={176} anchor="start">{visited.length} tiles looked at</Text></g>; };
  return <>{panel(8, false, 'Ring by ring')}{panel(206, true, 'With a guess of the rest')}</>;
}

function RouteAndAvoid() {
  return <>
    <Shape points={[[16, 36], [150, 36], [150, 78], [240, 78], [240, 36], [384, 36], [384, 144], [240, 144], [240, 108], [150, 108], [150, 144], [16, 144]]} tone={tone.good} opacity={0.12} />
    <path d="M44 122L150 94H240L350 58" fill="none" stroke={tone.ask} strokeWidth="2.2" strokeDasharray="6 5" /><path d="M44 122L130 99Q150 92 158 86Q194 74 226 90L246 90L350 58" fill="none" stroke={tone.world} strokeWidth="3.2" /><Worker x={44} ground={134} scale={0.8} /><circle cx="196" cy="98" r="8" fill={tone.stock} fillOpacity=".5" stroke={tone.stock} strokeWidth="2" /><path d="M350 48V68M340 58H360" stroke={tone.ask} strokeWidth="2.6" />
    <Text x={196} y={130} tone={tone.stock}>other worker</Text><Text x={300} y={94} anchor="start" tone={tone.ask}>route</Text><Text x={195} y={68} tone={tone.world}>steps around</Text><Text x={8} y={170} anchor="start">Green: ground this worker may walk on.</Text>
  </>;
}

function SelectorSteps() {
  const row = (y, name, checks, result) => <g><Head x={14} y={y}>{name}</Head>{checks.map(([text, passed], k) => { const x = 28; const at = y + 20 + k * 20; return <g key={text}>{passed === undefined ? <circle cx={x} cy={at - 4} r="3" fill={c.muted} /> : passed ? <Tick x={x} y={at - 5} size={5} /> : <Cross x={x} y={at - 5} size={4.5} />}<Text x={x + 14} y={at} anchor="start">{text}</Text></g>; })}{result}</g>;
  return <>
    <path d="M6 14V214" stroke={c.axis} strokeWidth="2.4" />
    {row(24, 'Finish an order', [['at the ordered tile?', false]])}{row(72, 'Store a bundle', [['no order?', true], ['carrying one?', false]])}{row(140, 'Cut a bundle', [['no order?', true], ['hands empty?', true], ['reeds here?', true]])}
    <Reeds x={330} ground={176} count={9} height={52} /><Worker x={280} ground={176} scale={1.3} /><Floor x1={246} x2={384} y={176} /><Text x={315} y={198} tone={tone.good}>does this one</Text><Text x={14} y={232} anchor="start" tone={c.muted}>Move one tile: not asked any more</Text>
    <Text x={246} y={44} anchor="start" tone={tone.bad}>next, please</Text><Text x={246} y={92} anchor="start" tone={tone.bad}>next, please</Text>
  </>;
}

function TwoModes() {
  return <>
    <Reeds x={70} ground={104} count={9} height={44} /><Worker x={108} ground={104} /><circle cx="84" cy="74" r="62" fill="none" stroke={tone.good} strokeWidth="2.2" /><Depot x={326} ground={104} /><Worker x={284} ground={104} loaded /><circle cx="310" cy="74" r="62" fill="none" stroke={tone.stock} strokeWidth="2.2" />
    <path d="M140 50Q196 26 246 50" fill="none" stroke={c.axis} strokeWidth="2.2" /><Ray from={[238, 46]} to={[254, 54]} tone={c.axis} /><Text x={196} y={26}>bundle in hand</Text><path d="M254 104Q198 128 148 104" fill="none" stroke={c.axis} strokeWidth="2.2" /><Ray from={[156, 108]} to={[140, 99]} tone={c.axis} /><Text x={196} y={136}>bundle stored</Text>
    <Text x={84} y={158} tone={tone.good}>searching</Text><Text x={310} y={158} tone={tone.stock}>returning</Text>
  </>;
}

const [eager, patient] = [scoreChoices(0), scoreChoices(0.05)];
export const choiceSwitches = [eager, patient].map(run => switches(run.map(({ action }) => action)));
function ScoreMargin() {
  return <FigurePlot x={48} y={34} w={330} h={92} xDomain={[0, 24]} yDomain={[0.4, 0.8]} yTicks={[0.4, 0.6, 0.8]} yLabel="Score">
    {(px, py) => <><path d={`M${px(0)} ${py(0.6)}L${px(24)} ${py(0.6)}`} stroke={tone.good} strokeWidth="2.6" /><path d={'M' + eager.map(({ tick, back }) => `${px(tick + 0.5).toFixed(1)} ${py(back).toFixed(1)}`).join('L')} fill="none" stroke={tone.stock} strokeWidth="2.6" strokeLinejoin="round" /><Text x={px(0.4)} y={py(0.64)} anchor="start" tone={tone.good}>cut more</Text><Text x={px(23.6)} y={py(0.49)} anchor="end" tone={tone.stock}>go back to the depot</Text>
      {[[eager, 156, 'the higher score wins', tone.bad], [patient, 204, 'must win by 0.05', tone.good]].map(([run, y, name, colour], row) => <g key={name}><Text x={48} y={y - 7} anchor="start" tone={colour}>{name}: {choiceSwitches[row]} {choiceSwitches[row] === 1 ? 'change' : 'changes'}</Text>{run.map(({ tick, action }) => <rect key={tick} x={px(tick)} y={y} width={px(1) - px(0) + 0.3} height="16" fill={action === 'return' ? tone.stock : tone.good} fillOpacity=".55" />)}</g>)}</>}
  </FigurePlot>;
}

function ThinkingTurns() {
  const x = tick => 92 + tick * 24;
  return <>
    {[0, 1, 2, 3].map(worker => { const y = 24 + worker * 32; return <g key={worker}><Text x={82} y={y + 16} anchor="end">worker {worker}</Text>{Array.from({ length: 12 }, (_, tick) => { const thinks = tick % 4 === worker; return <rect key={tick} x={x(tick)} y={thinks ? y : y + 14} width="21" height={thinks ? 22 : 8} rx="2" fill={thinks ? tone.ask : tone.world} fillOpacity={thinks ? 0.45 : 0.3} stroke={thinks ? tone.ask : tone.world} strokeWidth="1.3" />; })}</g>; })}
    {[0, 4, 8].map(tick => <Text key={tick} x={x(tick) + 10} y={170} tone={c.muted}>{tick + 1}</Text>)}<Text x={82} y={170} anchor="end" tone={c.muted}>tick</Text>
    <Text x={8} y={196} anchor="start" tone={tone.ask}>high: chooses again</Text><Text x={160} y={196} anchor="start" tone={tone.world}>low: only takes the next step</Text>
  </>;
}

export default {
  'how-a-world-grows': [170, SeedMaps],
  'cut-off-bed': [196, CutOff],
  'terrain-from-rules': [186, OnePass],
  'lattice-heights': [194, LatticeHeights],
  'six-votes': [162, SixVotes],
  'edge-pieces': [210, EdgePieces],
  'reach-fill': [168, ReachFill],
  'maps-as-graphs': [164, StopsAndEdges],
  'frontier-rings': [178, Rings],
  'hex-routes': [176, SixMoves],
  'cheap-route': [166, CheapRoute],
  'search-effort': [186, SearchEffort],
  'route-and-avoid': [180, RouteAndAvoid],
  'choose-agent-actions': [242, SelectorSteps],
  'two-modes': [168, TwoModes],
  'score-margin': [230, ScoreMargin],
  'thinking-turns': [206, ThinkingTurns],
};
