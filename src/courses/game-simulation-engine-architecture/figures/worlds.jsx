import React from 'react';
import { c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { generateTerrain } from '../examples/hex-world.js';
import { parts, startEngine } from '../labs/streams.js';
import { Bar, Bundle, Cart, Depot, Dot, Floor, Head, HexTiles, Lantern, Line, Pawn, hexCentre, Ray, Screen, Text, tone, Worker } from '../parts.jsx';

const tag = (x, y, text, colour = tone.world) => <g><rect x={x - 19} y={y - 13} width="38" height="20" rx="4" fill={c.plot} stroke={colour} strokeWidth="1.8" /><Text x={x} y={y + 2}>{text}</Text></g>;

function SameWorker() {
  return <>
    <Floor y={96} />
    {[[70, tone.world, false, 'tile 24'], [200, tone.world, true, 'tile 23'], [330, tone.ask, true, 'tile 24']].map(([x, colour, loaded, tile]) => <g key={x}>
      <Worker x={x} ground={96} tone={colour} loaded={loaded} scale={1.2} />{tag(x, 26, 'ID 7')}<Text x={x} y={118} tone={c.muted}>{tile}</Text>
    </g>)}
    <Ray from={[110, 66]} to={[158, 66]} tone={c.axis} /><Ray from={[240, 66]} to={[288, 66]} tone={c.axis} />
    <Text x={200} y={142}>a bundle more</Text><Text x={330} y={142}>a new coat</Text><Text x={70} y={142}>at the depot</Text>
  </>;
}

const habitat = generateTerrain(7);
function TwoViews() {
  const wide = { x: 20, y: 18, r: 11 }; const near = { x: -118, y: -84, r: 32 };
  return <>
    <defs><clipPath id="gse-wall"><rect x="2" y="2" width="206" height="132" rx="5" /></clipPath><clipPath id="gse-phone"><rect x="2" y="2" width="82" height="132" rx="5" /></clipPath></defs>
    <Screen x={14} y={24} w={210} h={136}><g clipPath="url(#gse-wall)"><HexTiles terrain={habitat} {...wide} /><Pawn x={hexCentre(25, wide)[0]} y={hexCentre(25, wide)[1]} id={0} /></g></Screen>
    <Screen x={290} y={24} w={86} h={136}><g clipPath="url(#gse-phone)"><HexTiles terrain={habitat} {...{ ...near, x: -250, y: -76 }} /><Pawn x={hexCentre(25, { ...near, x: -250, y: -76 })[0]} y={hexCentre(25, { ...near, x: -250, y: -76 })[1]} id={0} /></g></Screen>
    <Text x={119} y={184}>screen on the wall</Text><Text x={333} y={184}>phone, zoomed in</Text>
    <Text x={200} y={212} tone={tone.world}>Both show worker 0 on tile 25 and 57 bundles.</Text>
  </>;
}

function Modes() {
  const node = (x, y, name, colour) => <g><circle cx={x} cy={y} r="32" fill={colour} fillOpacity=".14" stroke={colour} strokeWidth="2.2" /><Text x={x} y={y + 4.5}>{name}</Text></g>;
  return <>
    {node(52, 64, 'loading', tone.rest)}{node(200, 64, 'running', tone.good)}{node(350, 64, 'paused', tone.stock)}{node(200, 168, 'closed', tone.rest)}
    <Ray from={[86, 64]} to={[166, 64]} tone={c.axis} /><Text x={126} y={54}>ready</Text>
    <Ray from={[232, 54]} to={[316, 54]} tone={c.axis} /><Text x={274} y={42}>pause</Text><Ray from={[318, 76]} to={[234, 76]} tone={c.axis} /><Text x={276} y={96}>resume</Text>
    <Ray from={[200, 98]} to={[200, 134]} tone={c.axis} /><Text x={208} y={121} anchor="start">leave</Text><path d="M350 97V168H242" fill="none" stroke={c.axis} strokeWidth="2.2" /><Ray from={[250, 168]} to={[234, 168]} tone={c.axis} /><Text x={330} y={188}>leave</Text>
  </>;
}

const blocks = { P: ['Position', tone.world, 0.38], V: ['Velocity', tone.world, 0.12], C: ['Cargo', tone.stock, 0.4], S: ['Stock', tone.stock, 0.16] };
const stack = (x, y, letters) => letters.map((letter, k) => { const [, colour, fill] = blocks[letter]; return <g key={letter}><rect x={x - 17} y={y - 24 - k * 26} width="34" height="24" rx="3" fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="1.6" /><Text x={x} y={y - 7 - k * 26}>{letter}</Text></g>; });
function ComponentStacks() {
  const items = [['worker 4', 'PVC'], ['worker 7', 'PV'], ['cart 11', 'PV'], ['depot 24', 'PS'], ['camera 30', 'P']];
  return <>
    {items.map(([name, letters], k) => { const x = 44 + k * 78; const hit = letters.includes('V'); return <g key={name}>
      {hit && <rect x={x - 26} y={18} width="52" height="92" rx="8" fill={tone.good} fillOpacity=".08" stroke={tone.good} strokeWidth="2.2" />}
      {stack(x, 104, [...letters])}<Text x={x} y={130}>{name.split(' ')[0]}</Text><Text x={x} y={147} tone={c.muted}>ID {name.split(' ')[1]}</Text>{hit && <Tick x={x} y={166} />}
    </g>; })}
    <Text x={8} y={194} anchor="start">P position, V velocity, C cargo, S stock</Text>
  </>;
}

const basket = (x, y) => <g><path d={`M${x - 14} ${y - 13}H${x + 14}L${x + 10} ${y + 5}H${x - 10}Z`} fill={tone.stock} fillOpacity=".3" stroke={tone.stock} strokeWidth="2" strokeLinejoin="round" /><path d={`M${x - 12} ${y - 6}H${x + 12}`} stroke={tone.stock} strokeWidth="1.4" /></g>;
function SharedParts() {
  return <>
    <Floor y={104} />
    <Worker x={70} ground={104} scale={1.3} />{basket(98, 82)}<Cart x={200} ground={104} scale={1.3} />{basket(200, 67)}<Depot x={330} ground={104} scale={1.25} />{basket(330, 97)}
    {[['worker', 76], ['cart', 200], ['depot', 330]].map(([name, x]) => <Text key={name} x={x} y={128}>{name}</Text>)}
    <Text x={8} y={156} anchor="start" tone={tone.stock}>The same container part, used three times.</Text>
  </>;
}

function MemoryLayouts() {
  const cell = 11.6; const x = index => 14 + index % 32 * cell;
  const strip = (y, used, loaded, group) => <g>
    {Array.from({ length: 32 }, (_, k) => <rect key={k} x={x(k)} y={y} width={cell} height="26" fill={used(k) ? tone.world : loaded(k) ? tone.bad : tone.rest} fillOpacity={used(k) ? 0.5 : loaded(k) ? 0.28 : 0.1} stroke={c.plot} strokeWidth="1" />)}
    {Array.from({ length: 4 }, (_, k) => <rect key={k} x={x(k * 8)} y={y - 3} width={cell * 8} height="32" fill="none" stroke={loaded(k * 8) ? c.ink : c.grid} strokeWidth="2" />)}
    {Array.from({ length: 32 / group + 1 }, (_, k) => <path key={k} d={`M${14 + k * group * cell} ${y + 31}v6`} stroke={c.axis} strokeWidth="1.5" />)}
  </g>;
  return <>
    <Head y={18}>One record for each worker</Head>{strip(30, k => k % 4 < 2, () => true, 4)}<Text x={8} y={86} anchor="start">4 blocks loaded, half of it not needed</Text>
    <Head y={122}>One column for each kind of value</Head>{strip(134, k => k < 16, k => k < 16, 8)}<Text x={8} y={190} anchor="start">2 blocks loaded, all of it needed</Text>
    <rect x={14} y={206} width="13" height="13" fill={tone.world} fillOpacity=".5" /><Text x={33} y={217} anchor="start">position</Text><rect x={106} y={206} width="13" height="13" fill={tone.bad} fillOpacity=".28" /><Text x={125} y={217} anchor="start">loaded for nothing</Text><rect x={258} y={206} width="13" height="13" fill={tone.rest} fillOpacity=".2" /><Text x={277} y={217} anchor="start">not loaded</Text>
  </>;
}

function SparseSet() {
  const x = index => 16 + index * 30.6; const slot = index => 116 + index * 60; const dense = [4, 7, 11];
  return <>
    <Head y={18}>Index: one place for every ID</Head>
    {Array.from({ length: 12 }, (_, id) => { const at = dense.indexOf(id); return <g key={id}><rect x={x(id)} y={42} width="28" height="28" rx="2" fill={at < 0 ? tone.rest : tone.world} fillOpacity={at < 0 ? 0.07 : 0.28} stroke={at < 0 ? c.grid : tone.world} strokeWidth="1.6" />{at >= 0 && <Text x={x(id) + 14} y={61}>{at}</Text>}<Text x={x(id) + 14} y={36} tone={c.muted}>{id}</Text></g>; })}
    {dense.map((id, at) => <Ray key={id} from={[x(id) + 14, 72]} to={[slot(at) + 28, 126]} tone={tone.world} />)}
    {dense.map((id, at) => <g key={id}><rect x={slot(at)} y={128} width="56" height="50" rx="3" fill={tone.world} fillOpacity=".16" stroke={tone.world} strokeWidth="1.8" /><Text x={slot(at) + 28} y={146}>ID {id}</Text><Bundle x={slot(at) + 28} y={163} scale={0.9} /><Text x={slot(at) + 28} y={196} tone={c.muted}>slot {at}</Text></g>)}
    <Text x={106} y={148} anchor="end">Packed list</Text><Text x={106} y={165} anchor="end">without gaps</Text>
  </>;
}

const rowOf = (x, y, id, letters, faint) => <g opacity={faint ? 0.35 : 1}><Text x={x + 16} y={y + 17}>{id}</Text>{letters.map((letter, k) => { const [, colour, fill] = blocks[letter]; return <g key={letter}><rect x={x + 36 + k * 34} y={y} width="32" height="24" rx="2" fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="1.5" strokeDasharray={faint ? '3 3' : undefined} /><Text x={x + 52 + k * 34} y={y + 17}>{letter}</Text></g>; })}</g>;
function ArchetypeMove() {
  return <>
    <Head y={18}>Position and velocity</Head>{rowOf(8, 30, 42, ['P', 'V'])}{rowOf(8, 60, 66, ['P', 'V'], true)}{rowOf(8, 90, 71, ['P', 'V'])}
    <Head x={232} y={18}>… and cargo</Head>{rowOf(232, 30, 12, ['P', 'V', 'C'])}{rowOf(232, 60, 30, ['P', 'V', 'C'])}{rowOf(232, 90, 66, ['P', 'V', 'C'])}
    <path d="M122 72C164 72 172 102 212 102" fill="none" stroke={tone.good} strokeWidth="2.4" /><Ray from={[210, 102]} to={[232, 102]} tone={tone.good} /><Text x={172} y={62} tone={tone.good}>+ cargo</Text>
    <Text x={8} y={146} anchor="start">Worker 66 picks up its first bundle. Its row moves to</Text><Text x={8} y={164} anchor="start">the other group, and a remembered row number is wrong.</Text>
  </>;
}

function SwapRemoval() {
  const box = (x, y, id, colour = tone.world, faint) => <g opacity={faint ? 0.5 : 1}><rect x={x} y={y} width="56" height="32" rx="3" fill={colour} fillOpacity=".2" stroke={colour} strokeWidth="1.8" strokeDasharray={faint ? '4 3' : undefined} />{id !== null && <Text x={x + 28} y={y + 21} size={15}>{id}</Text>}</g>;
  return <>
    <Head y={18}>Before</Head>{box(96, 28, 4)}{box(158, 28, 7, tone.bad)}{box(220, 28, 11)}<Cross x={186} y={76} />
    <path d="M248 64V92H190V112" fill="none" stroke={tone.world} strokeWidth="2.2" /><Ray from={[190, 104]} to={[190, 122]} tone={tone.world} /><Text x={256} y={96} anchor="start">the last fills the gap</Text>
    <Head y={140}>After</Head>{box(96, 126, 4)}{box(158, 126, 11)}{box(220, 126, null, tone.rest, true)}
    {[0, 1, 2].map(slot => <Text key={slot} x={124 + slot * 62} y={178} tone={c.muted}>slot {slot}</Text>)}
  </>;
}

function StaleHandle() {
  return <>
    {[[60, tone.rest, 'first use', true], [320, tone.world, 'second use', false]].map(([x, colour, name, faint]) => <g key={name}><rect x={x - 46} y={26} width="92" height="78" rx="5" fill={colour} fillOpacity=".08" stroke={colour} strokeWidth="1.8" strokeDasharray={faint ? '5 4' : undefined} /><Worker x={x} ground={96} tone={colour} faint={faint} scale={1.2} /><Text x={x} y={122}>place 3, {name}</Text></g>)}
    <Ray from={[116, 64]} to={[264, 64]} tone={c.axis} /><Text x={190} y={54}>place used again</Text>
    <Line from={[60, 158]} to={[230, 158]} tone={tone.bad} dash="5 4" /><Cross x={244} y={158} /><Text x={8} y={148} anchor="start" tone={tone.bad}>old note: “place 3, first use”</Text><Text x={258} y={163} anchor="start" tone={tone.bad}>refused</Text>
  </>;
}

function ParentOffset() {
  const at = ([x, y], s, ox, oy) => [ox + x * s, oy - y * s];
  const [w, l] = [at([3, 2], 44, 40, 142), at([3.1, 2.4], 44, 40, 142)];
  return <>
    <Head y={18}>In the world</Head><Ray from={[40, 142]} to={[204, 142]} tone={c.axis} /><Ray from={[40, 142]} to={[40, 30]} tone={c.axis} />
    <Line from={[w[0], 142]} to={w} tone={tone.world} dash="4 4" /><Line from={[40, w[1]]} to={w} tone={tone.world} dash="4 4" /><Dot x={w[0]} y={w[1]} /><Dot x={l[0]} y={l[1]} r={4} tone={tone.stock} />
    <Text x={w[0]} y={162} tone={tone.world}>3 m</Text><Text x={34} y={w[1] + 5} anchor="end" tone={tone.world}>2 m</Text><Text x={150} y={118} anchor="end">worker</Text>
    <rect x={w[0] - 14} y={w[1] - 32} width="36" height="46" fill="none" stroke={c.axis} strokeDasharray="3 3" /><Line from={[w[0] + 22, w[1] - 32]} to={[242, 26]} tone={c.grid} /><Line from={[w[0] + 22, w[1] + 14]} to={[242, 164]} tone={c.grid} />
    <rect x="242" y="26" width="146" height="138" rx="4" fill="none" stroke={c.axis} strokeDasharray="3 3" /><Head x={250} y={18}>Close up</Head>
    <Dot x={276} y={140} r={6} /><Line from={[276, 140]} to={[300, 140]} tone={tone.stock} /><Ray from={[300, 140]} to={[300, 56]} tone={tone.stock} /><Lantern x={300} y={44} />
    <Text x={290} y={158} tone={tone.stock}>0.1</Text><Text x={308} y={102} anchor="start" tone={tone.stock}>0.4 m up</Text><Text x={8} y={188} anchor="start">Lantern in the world: 3 + 0.1 and 2 + 0.4, so (3.1, 2.4) m.</Text>
  </>;
}

function LanternTurn() {
  const s = 210; const body = (x, y, turned) => <g transform={`translate(${x} ${y}) rotate(${turned ? -90 : 0})`}><ellipse rx="26" ry="16" fill={tone.world} fillOpacity=".2" stroke={tone.world} strokeWidth="2.2" /><path d="M0 -8L0 -26M-5 -20L0 -27L5 -20" fill="none" stroke={tone.world} strokeWidth="2.2" /></g>;
  return <>
    <Head y={18}>Facing up the map</Head>{body(96, 128, false)}<Ray from={[96, 128]} to={[96 + 0.1 * s, 128 - 0.4 * s]} tone={tone.stock} /><Lantern x={96 + 0.1 * s} y={128 - 0.4 * s - 6} /><Text x={132} y={66} anchor="start" tone={tone.stock}>(0.1, 0.4)</Text>
    <Head x={212} y={18}>After a quarter turn</Head>{body(330, 128, true)}<Ray from={[330, 128]} to={[330 - 0.4 * s, 128 - 0.1 * s]} tone={tone.stock} /><Lantern x={330 - 0.4 * s} y={128 - 0.1 * s - 8} /><Text x={246} y={74} tone={tone.stock}>(−0.4, 0.1)</Text><Line from={[330, 128]} to={[330 + 0.1 * s, 128 - 0.4 * s + 8]} tone={tone.bad} dash="4 4" width={1.6} /><g opacity=".5"><Lantern x={330 + 0.1 * s} y={128 - 0.4 * s - 6} tone={tone.bad} /></g><Text x={336} y={42} anchor="end" tone={tone.bad}>old offset</Text>
    <Text x={8} y={178} anchor="start">Seen from above. The offset turns with its parent.</Text>
  </>;
}

function CookAsset() {
  const mesh = (x, y) => <g fill="none" stroke={tone.world} strokeWidth="1.4"><path d={`M${x - 20} ${y - 24}H${x + 20}V${y + 24}H${x - 20}ZM${x} ${y - 24}V${y + 24}M${x - 20} ${y}H${x + 20}M${x - 20} ${y - 24}L${x} ${y}L${x + 20} ${y - 24}M${x - 20} ${y + 24}L${x} ${y}L${x + 20} ${y + 24}M${x - 12} ${y - 24}Q${x} ${y - 46} ${x + 12} ${y - 24}`} /></g>;
  const texture = (x, y, missing) => <g>{Array.from({ length: 16 }, (_, k) => <rect key={k} x={x + k % 4 * 9} y={y + Math.floor(k / 4) * 9} width="9" height="9" fill={tone.stock} fillOpacity={missing ? 0 : 0.2 + 0.18 * ((k * 5 + Math.floor(k / 4)) % 4)} />)}<rect x={x} y={y} width="36" height="36" fill="none" stroke={missing ? tone.bad : tone.stock} strokeWidth="1.6" strokeDasharray={missing ? '4 3' : undefined} /></g>;
  return <>
    {mesh(44, 56)}{texture(82, 38)}<Text x={40} y={104}>shape</Text><Text x={100} y={104}>picture</Text><Ray from={[134, 56]} to={[196, 56]} tone={tone.good} /><Text x={164} y={46}>checked</Text>
    <rect x="206" y="28" width="70" height="56" rx="4" fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2.2" /><Lantern x={241} y={60} scale={1.7} /><Text x={241} y={104}>one packed file</Text><Tick x={306} y={56} />
    {mesh(44, 164)}{texture(82, 146, true)}<Ray from={[134, 164]} to={[196, 164]} tone={tone.bad} dash="5 4" /><Cross x={214} y={164} /><Text x={234} y={161} anchor="start" tone={tone.bad}>picture not found:</Text><Text x={234} y={178} anchor="start" tone={tone.bad}>stops before the game</Text>
  </>;
}

const failed = startEngine({ missing: 'draw', required: ['world', 'files', 'draw'] }).steps;
function StartUndo() {
  const x = step => 108 + step * 54;
  return <>
    {parts.map(({ id, name }, row) => { const y = 18 + row * 34; const from = failed.findIndex(step => step.part === id && step.change === 'started'); const to = failed.findIndex(step => step.part === id && step.change === 'stopped'); const broken = failed.findIndex(step => step.part === id && step.change === 'failed');
      return <g key={id}><Text x={98} y={y + 16} anchor="end">{name}</Text>{from >= 0 && <Bar x={x(from)} y={y} w={x(to) - x(from)} h={24} strong>runs</Bar>}{broken >= 0 && <><Cross x={x(broken) + 6} y={y + 12} /><Text x={x(broken) + 20} y={y + 17} anchor="start" tone={tone.bad}>cannot start</Text></>}{from < 0 && broken < 0 && <Text x={x(0)} y={y + 16} anchor="start" tone={c.muted}>never reached</Text>}</g>; })}
    <Ray from={[108, 164]} to={[388, 164]} tone={c.axis} />{failed.map((_, step) => <g key={step}><path d={`M${x(step)} 159v10`} stroke={c.axis} strokeWidth="1.6" /><Text x={x(step)} y={184} tone={c.muted}>{step + 1}</Text></g>)}<Text x={98} y={169} anchor="end" tone={c.muted}>step</Text>
  </>;
}

export default {
  'what-belongs-in-a-world': [156, SameWorker],
  'two-views-one-world': [222, TwoViews],
  'session-modes': [212, Modes],
  'objects-and-components': [204, ComponentStacks],
  'shared-parts': [168, SharedParts],
  'memory-layouts': [230, MemoryLayouts],
  'archetypes-and-queries': [206, SparseSet],
  'archetype-move': [176, ArchetypeMove],
  'swap-removal': [188, SwapRemoval],
  'stale-handle': [176, StaleHandle],
  'scenes-assets-and-plugins': [198, ParentOffset],
  'lantern-turn': [190, LanternTurn],
  'cook-asset': [198, CookAsset],
  'start-and-undo': [194, StartUndo],
};
