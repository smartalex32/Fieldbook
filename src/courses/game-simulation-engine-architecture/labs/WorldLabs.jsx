import React, { useState } from 'react';
import { cellCoordinates, depot, findRoute, generateTerrain, neighbours, worldWidth } from '../examples/hex-world.js';
import { ground, Head, hexCentre, hexCorners, HexPath, HexTiles, Lantern, Line, Ray, Text, tone } from '../parts.jsx';
import { searchRoute } from './agents.js';
import { Bench, c, ChipToggle, ControlGroup, Drawing, Legend, Playback, PlotStage, Segmented, Slider, usePlayhead } from './bench.jsx';
import { queryWork } from './models.js';

/** Height of a drawing that fits the whole map, and the map's place in it. */
const mapHeight = width => Math.min(20, (width - 8) / 17.6) * 11.2 + 12;
const mapPlace = width => { const r = Math.min(20, (width - 8) / 17.6); return { x: (width - 17.4 * r) / 2 + r, y: r + 4, r }; };

const layouts = [['records', 'Object records'], ['archetype', 'Grouped columns'], ['sparse', 'Sparse lists']];
/** Entities in memory order. Each cell is one entity: read, matching, or left alone. */
function Entities({ y, count, width, columns, matching, read, look }) {
  const cell = (width - 16) / columns;
  return <g>{Array.from({ length: count }, (_, index) => {
    const match = matching(index);
    const seen = read(index);
    return <rect key={index} x={8 + index % columns * cell + 0.6} y={y + Math.floor(index / columns) * cell + 0.6} width={cell - 1.2} height={cell - 1.2} rx="1"
      fill={look ? tone.ask : match ? tone.good : tone.world} fillOpacity={seen ? match ? 0.7 : 0.35 : 0.06} stroke={seen ? look ? tone.ask : match ? tone.good : tone.world : c.grid} strokeWidth="1" />;
  })}</g>;
}
const rowsOf = (count, columns) => Math.max(1, Math.ceil(count / columns));

export function StorageLab({ initialLayout = 'records' }) {
  const [count, setCount] = useState(128);
  const [percent, setPercent] = useState(25);
  const [layout, setLayout] = useState(initialLayout);
  const work = queryWork(count, percent, layout);
  // Matching entities are spread evenly through the order in which entities were created.
  const spread = index => Math.floor((index + 1) * work.matches / count) > Math.floor(index * work.matches / count);
  const cellAt = width => (width - 16) / 32;
  const height = width => 34 + rowsOf(count, 32) * cellAt(width) + (layout === 'sparse' ? 40 + rowsOf(work.matches, 32) * cellAt(width) : 10);
  return <Bench
    result={layout === 'records' ? `The loop opens all ${count} records and uses ${work.matches} of them.`
      : layout === 'archetype' ? `The matching entities lie together, so the loop reads ${work.visits} and skips the other groups.`
        : `The loop walks along ${work.visits} entries of the short list and looks up ${work.lookups} positions, one by one.`}
    items={[['Entities looked at', work.visits], ['Extra look-ups', work.lookups], ['Matching entities', work.matches], ['Distance moved in total', work.displacement + ' m']]}
    caption="Each square is one entity, in the order in which it lies in memory. Every matching entity moves by 2 m, so the result is the same in all three layouts. In this example every moving entity has a position. The counts show how many entities are touched, not how long it takes.">
    <PlotStage formula="Find everything with Position and Velocity" status={`${work.visits + work.lookups} touched`} tone="primary">
      <Drawing height={height} maxWidth={640} label={`${count} entities, ${work.matches} of them match. The loop looks at ${work.visits} and makes ${work.lookups} extra look-ups.`}>
        {width => {
          const cell = cellAt(width);
          if (layout === 'records') return <><Head y={18}>Full records, one after another</Head><Entities y={26} count={count} width={width} columns={32} matching={spread} read={() => true} /></>;
          if (layout === 'archetype') return <><Head y={18}>Group that can move, then the rest</Head><Entities y={26} count={count} width={width} columns={32} matching={index => index < work.matches} read={index => index < work.matches} /></>;
          const second = 40 + rowsOf(work.matches, 32) * cell;
          return <><Head y={18}>Short list: entities with Velocity</Head><Entities y={26} count={work.matches} width={width} columns={32} matching={() => true} read={() => true} />
            <Head y={second + 18}>List of all positions</Head><Entities y={second + 26} count={count} width={width} columns={32} matching={spread} read={spread} look /></>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Read and used', tone.good, 'band'], ['Read for nothing', tone.world, 'band'], ['Looked up', tone.ask, 'band'], ['Left alone', tone.rest, 'open']]} />
    <ControlGroup title="Storage">
      <Segmented label="Storage layout" value={layout} onChange={setLayout} options={layouts} />
      <Slider name="Entity count" value={count} min={16} max={512} step={16} onChange={setCount} />
      <Slider name="Matching entities (%)" value={percent} min={0} max={100} step={5} onChange={setPercent} />
    </ControlGroup>
  </Bench>;
}

/** Offset (0.1, 0.4) m of the lantern after the worker has turned anticlockwise. */
export function SceneLab() {
  const [across, setAcross] = useState(3);
  const [follow, setFollow] = useState(true);
  const clock = usePlayhead({ duration: 12, step: 1, rate: 3 });
  const steps = Math.floor(clock.time + 1e-6);
  const angle = steps * 15;
  const turn = degrees => { const a = degrees * Math.PI / 180; return [0.1 * Math.cos(a) - 0.4 * Math.sin(a), 0.1 * Math.sin(a) + 0.4 * Math.cos(a)]; };
  const right = turn(angle);
  const offset = follow ? right : turn(0);
  const worker = [across, 2];
  const lantern = worker.map((value, axis) => value + offset[axis]);
  const gap = Math.hypot(offset[0] - right[0], offset[1] - right[1]);
  const show = point => `(${point.map(value => value.toFixed(2).replace('-', '−')).join(', ')}) m`;
  return <Bench
    result={gap < 0.005 ? 'The lantern is in the worker’s hand. Its own offset is still (0.10, 0.40) m.' : `The worker has turned but the offset has not. The lantern floats ${gap.toFixed(2)} m away from the hand.`}
    items={[['Worker in the world', show(worker)], ['Lantern’s own offset', '(0.10, 0.40) m'], ['Lantern in the world', show(lantern)], ['Turn of the worker', angle + '°']]}
    caption="The scene is seen from above. The turn is anticlockwise. A real scene graph stores both steps, the turn and the shift, in one table of numbers for each parent.">
    <PlotStage formula={follow ? 'Turn the offset, then add it' : 'Add the offset without turning it'} status={gap < 0.005 ? 'in the hand' : 'out of place'} tone={gap < 0.005 ? 'success' : 'danger'}>
      <Drawing height={width => Math.min(width, 520) * 0.56 + 40} maxWidth={520} label={`The worker stands at ${show(worker)} and has turned by ${angle} degrees. The lantern is at ${show(lantern)}.`}>
        {width => {
          const unit = (width - 56) / 2;
          const at = ([x, y]) => [40 + (x - 2) * unit, 14 + (2.55 - y) * unit];
          const [cx, cy] = at(worker);
          const hand = at(worker.map((value, axis) => value + right[axis]));
          const base = 14 + 1.05 * unit;
          return <>
            {[2, 2.5, 3, 3.5, 4].map(x => <g key={x}><path d={`M${at([x, 0])[0]} 14V${base}`} stroke={c.grid} strokeWidth="1.2" /><Text x={at([x, 0])[0]} y={base + 20} tone={c.muted}>{x}</Text></g>)}
            {[1.5, 2, 2.5].map(y => <g key={y}><path d={`M40 ${at([2, y])[1]}H${40 + 2 * unit}`} stroke={c.grid} strokeWidth="1.2" /><Text x={34} y={at([2, y])[1] + 4.5} anchor="end" tone={c.muted}>{y}</Text></g>)}
            <g transform={`translate(${cx} ${cy}) rotate(${-angle})`}>
              <ellipse rx={unit * 0.17} ry={unit * 0.1} fill={tone.world} fillOpacity=".25" stroke={tone.world} strokeWidth="2.6" /><circle r={unit * 0.075} fill={c.plot} stroke={tone.world} strokeWidth="2.6" />
              <path d={`M${unit * 0.13} ${-unit * 0.04}L${unit * 0.1} ${-unit * 0.36}`} stroke={tone.world} strokeWidth="5" strokeLinecap="round" />
            </g>
            {gap >= 0.005 && <Line from={hand} to={at(lantern)} tone={tone.bad} dash="4 3" />}
            <Ray from={[cx, cy]} to={at(lantern)} tone={tone.stock} width={2.6} /><Lantern x={at(lantern)[0]} y={at(lantern)[1]} scale={1.1} />
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Turn by 15°" readout={`Turned by ${angle}°`} />
    </PlotStage>
    <Legend items={[['Worker and arm', tone.world, 'band'], ['Offset as drawn', tone.stock], ['Error', tone.bad, 'dashed']]} />
    <ControlGroup title="Parent and child">
      <Slider name="Worker across (m)" min={2.5} max={3.5} step={0.1} value={across} format={value => value.toFixed(1)} onChange={setAcross} />
      <ChipToggle label="Turn the offset too" checked={follow} onChange={setFollow} />
    </ControlGroup>
  </Bench>;
}

export function GenerationLab() {
  const [seed, setSeed] = useState(14);
  const [passes, setPasses] = useState(1);
  const [reach, setReach] = useState(true);
  const terrain = generateTerrain(seed, passes);
  const first = generateTerrain(seed, 0);
  const changed = terrain.flatMap((tile, cell) => (tile.kind === 'water') !== (first[cell].kind === 'water') ? [cell] : []);
  const water = terrain.filter(tile => tile.kind === 'water').length;
  const { visited } = findRoute(terrain, depot, () => false);
  const dry = terrain.length - water;
  const beds = terrain.flatMap((tile, cell) => tile.kind === 'reed' ? [cell] : []);
  const cut = terrain.flatMap((tile, cell) => tile.kind !== 'water' && !visited.includes(cell) ? [cell] : []);
  const lost = beds.filter(cell => cut.includes(cell)).length;
  return <Bench
    result={cut.length ? `${cut.length} dry ${cut.length === 1 ? 'tile is' : 'tiles are'} cut off from the depot${lost ? `, with ${lost} reed ${lost === 1 ? 'bed' : 'beds'}` : ''}. The rule for neighbours cannot see this.` : 'Every dry tile can be reached from the depot on foot.'}
    items={[['Water tiles', water], ['Within reach of the depot', `${visited.length} of ${dry} dry tiles`], ['Reed beds within reach', `${beds.length - lost} of ${beds.length}`], ['Changed by the passes', `${changed.length} ${changed.length === 1 ? 'tile' : 'tiles'}`]]}
    caption="The depot and the two reed beds beside it stay dry in every pass. A tile at the edge asks only the neighbours it has. Every pass reads the whole map as it was before the pass.">
    <PlotStage formula="Same seed, same map" status={cut.length ? 'some land is cut off' : 'all land is connected'} tone={cut.length ? 'signal' : 'success'}>
      <Drawing height={mapHeight} maxWidth={640} label={`Map for seed ${seed} after ${passes} ${passes === 1 ? 'pass' : 'passes'}. ${water} tiles are water, and ${visited.length} of ${dry} dry tiles can be reached from the depot.`}>
        {width => {
          const map = mapPlace(width);
          return <><HexTiles terrain={terrain} {...map} />
            {changed.map(cell => <polygon key={cell} points={hexCorners(hexCentre(cell, map), map.r - 2.4).map(p => p.map(value => value.toFixed(1)).join(',')).join(' ')} fill="none" stroke={tone.ask} strokeWidth="2.6" />)}
            {reach && visited.map(cell => { const [x, y] = hexCentre(cell, map); return <circle key={cell} cx={x} cy={y - map.r * 0.58} r={map.r * 0.17} fill="#166534" stroke="#fff" strokeWidth=".8" />; })}
            {reach && cut.map(cell => { const [x, y] = hexCentre(cell, map); const s = map.r * 0.2; return <path key={cell} d={`M${x - s} ${y - map.r * 0.58 - s}l${2 * s} ${2 * s}m0 ${-2 * s}l${-2 * s} ${2 * s}`} stroke="#a11d1d" strokeWidth="2.4" />; })}</>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Changed by the passes', tone.ask, 'open'], ...reach ? [['Can be reached', tone.good, 'dot'], ...cut.length ? [['Cut off', tone.bad]] : []] : []]} />
    <ControlGroup title="Rules">
      <Slider name="Terrain seed" value={seed} min={0} max={99} onChange={setSeed} />
      <Slider name="Smoothing passes" value={passes} min={0} max={3} onChange={setPasses} />
      <ChipToggle label="Search from the depot" checked={reach} onChange={setReach} />
    </ControlGroup>
  </Bench>;
}

const place = cell => { const { q, r } = cellCoordinates(cell); return `(${q}, ${r})`; };
const goals = [26, 25, 12].map(cell => [cell, place(cell)]);
/** Open land, or land with a strip of water in column q = 4 from row 1 to row 5. */
const fieldWith = blocked => Array.from({ length: worldWidth ** 2 }, (_, cell) => {
  const { q, r } = cellCoordinates(cell);
  return { kind: cell === depot ? 'depot' : blocked && q === 4 && r >= 1 && r <= 5 ? 'water' : 'land', stock: 0 };
});

export function RouteLab() {
  const [goal, setGoal] = useState(26);
  const [blocked, setBlocked] = useState(false);
  const [guided, setGuided] = useState(false);
  const terrain = fieldWith(blocked);
  const { path, visited } = searchRoute(terrain, depot, goal, guided);
  const clock = usePlayhead({ duration: visited.length, step: 1, rate: 4, initial: 49 });
  const shown = Math.floor(clock.time + 1e-6);
  const done = shown === visited.length;
  const length = `${path.length - 1} ${path.length === 2 ? 'step' : 'steps'}`;
  const looked = visited.slice(0, shown);
  const border = [...new Set(looked.flatMap(neighbours))].filter(cell => terrain[cell].kind !== 'water' && !looked.includes(cell));
  return <Bench
    result={!done ? `The search has looked at ${shown} ${shown === 1 ? 'tile' : 'tiles'}. ${border.length} more ${border.length === 1 ? 'is' : 'are'} next to them.`
      : path.length ? `The shortest way has ${length}. The search looked at ${visited.length} tiles to find it.`
        : `The goal ${place(goal)} lies under water. The search looked at all ${visited.length} dry tiles before it could say so.`}
    items={[['Route length', path.length ? length : 'No route'], ['Tiles looked at', visited.length], ['Route', path.length ? path.map(place).join(' → ') : 'none']]}
    caption="Goals and routes are given as (q, r), and the depot is (3, 3). The numbers on the map are something else: the order in which the tiles were looked at, starting with the depot as number 1. Every step costs the same. The search towards the goal is A*, with the distance on open land as its guess. Both searches find a shortest way, although it may not be the same one. Nobody else is on the map, so there is nothing to step around.">
    <PlotStage formula={guided ? 'Steps so far + steps still needed at least' : 'Oldest tile first'} status={!done ? 'searching' : path.length ? 'found' : 'no way'} tone={!done ? 'primary' : path.length ? 'success' : 'danger'}>
      <Drawing height={mapHeight} maxWidth={640} label={`Search from the depot (3, 3) to ${place(goal)}. ${shown} of ${visited.length} tiles have been looked at.${done && path.length ? ` The way has ${length}.` : ''}`}>
        {width => {
          const map = mapPlace(width);
          return <><HexTiles terrain={terrain} {...map} />
            {border.map(cell => <polygon key={cell} points={hexCorners(hexCentre(cell, map), map.r - 2.4).map(p => p.map(value => value.toFixed(1)).join(',')).join(' ')} fill={tone.ask} fillOpacity=".12" stroke={tone.ask} strokeWidth="2" strokeDasharray="4 3" />)}
            <polygon points={hexCorners(hexCentre(goal, map), map.r - 1.6).map(p => p.map(value => value.toFixed(1)).join(',')).join(' ')} fill="none" stroke="#166534" strokeWidth="4" />
            {done && <HexPath cells={path} map={map} />}
            {looked.map((cell, index) => { if (cell === depot) return null; const [x, y] = hexCentre(cell, map); return <text key={cell} x={x} y={y + 4.7} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="var(--font-sans)" fill="#23211a" stroke={ground[terrain[cell].kind]} strokeWidth="5" strokeLinejoin="round" paintOrder="stroke">{index + 1}</text>; })}</>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Next tile" readout={`${shown} of ${visited.length} tiles`} />
    </PlotStage>
    <Legend items={[['Goal', tone.good, 'open'], ['Found but not looked at', tone.ask, 'dashed'], ['Way found', tone.world]]} />
    <ControlGroup title="Search">
      <Segmented label="Route goal" value={goal} onChange={setGoal} options={goals} />
      <Segmented label="Kind of search" value={guided} onChange={setGuided} options={[[false, 'In rings'], [true, 'Towards the goal']]} />
      <ChipToggle label="Block the strip" checked={blocked} onChange={setBlocked} />
    </ControlGroup>
  </Bench>;
}
