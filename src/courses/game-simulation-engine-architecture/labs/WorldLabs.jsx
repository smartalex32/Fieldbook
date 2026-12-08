import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { cellCoordinates, depot, findRoute, generateTerrain, worldWidth } from '../examples/hex-world.js';
import HexMap from './HexMap.jsx';
import { Choice, LabControls } from './LabControls.jsx';

export function GenerationLab() {
  const [seed, setSeed] = useState(7);
  const [passes, setPasses] = useState(1);
  const terrain = generateTerrain(seed, passes);
  const totals = Object.groupBy(terrain, tile => tile.kind);
  const walk = findRoute(terrain, depot, () => false);
  const open = terrain.length - (totals.water?.length ?? 0);
  const beds = terrain.flatMap((tile, cell) => tile.kind === 'reed' && walk.visited.includes(cell) ? [cell] : []);
  return <>
    <LabControls>
      <Slider name="Terrain seed" value={seed} min={0} max={99} onChange={setSeed} />
      <Slider name="Smoothing passes" value={passes} min={0} max={3} onChange={setPasses} />
    </LabControls>
    <HexMap terrain={terrain} visited={walk.visited} />
    <Metrics items={[
      ['Water tiles', totals.water?.length ?? 0], ['Walkable from depot', walk.visited.length + ' of ' + open],
      ['Reachable reed beds', beds.length],
    ]} />
    <p>Blue marks show the reachable land. The depot at tile 24 and starter beds at tiles 23 and 25 stay dry in every pass. Each other tile reads the full prior map and uses only its in-bounds neighbours, including the reserved cells. Ties retain the current tile.</p>
    <p>Reachable reed tile IDs {beds.join(', ')}.</p>
  </>;
}

const goals = [[26, 'Tile 26 (5, 3)'], [25, 'Tile 25 (4, 3)'], [12, 'Tile 12 (5, 1)'], [24, 'Tile 24 (depot)']];

export function RouteLab() {
  const [goal, setGoal] = useState(26);
  const [blocked, setBlocked] = useState(false);
  const terrain = Array.from({ length: worldWidth ** 2 }, (_, cell) => {
    const { q, r } = cellCoordinates(cell);
    const kind = cell === depot ? 'depot' : blocked && q === 4 && r >= 1 && r <= 5 ? 'water' : 'land';
    return { kind, stock: 0 };
  });
  const { path, visited } = findRoute(terrain, depot, cell => cell === goal);
  return <>
    <LabControls>
      <Choice label="Route goal" value={goal} options={goals} onChange={value => setGoal(Number(value))} />
      <label className="engine-actions"><input type="checkbox" checked={blocked}
        onChange={event => setBlocked(event.target.checked)} /> Block the strip</label>
    </LabControls>
    <HexMap terrain={terrain} goal={goal} path={path} visited={visited} />
    <Metrics items={[
      ['Route length', path.length ? path.length - 1 + ' steps' : 'No route'],
      ['Visited cells', visited.length], ['Goal tile', goal],
    ]} />
    <p>Path from depot 24 {path.length ? path.join(' → ') : 'cannot reach tile ' + goal}.</p>
    <p>Lines show the selected route and blue marks show cells inspected by breadth-first search. The blocked strip crosses axial column q = 4 from row 1 to row 5. All permitted moves cost one step. There is no local avoidance.</p>
  </>;
}
