import React, { useId, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Picker, Stepper } from './LabParts.jsx';
import { decisionItems, tieItems, traceDecisions } from './decisions.js';
import { routeFixtures, traceRoutes, vertices } from './routes.js';

const routeAlgorithms = [
  ['bfs', 'Breadth-first'],
  ['dfs', 'Depth-first'],
  ['dijkstra', 'Dijkstra'],
  ['astar', 'A* with reopening'],
];

const routePoints = {
  A: [34, 90], B: [133, 43], C: [133, 137], D: [239, 91],
  E: [239, 28], F: [325, 137], G: [239, 91],
};
const cyclePoints = { ...routePoints, G: [325, 43] };

export function RoutesLab({ initialAlgorithm = 'bfs', initialFixture = 'cycle' }) {
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [fixture, setFixture] = useState(initialFixture);
  const [target, setTarget] = useState('D');
  const [index, setIndex] = useState(0);
  const steps = traceRoutes(fixture, algorithm, target);
  const current = steps[index];
  const isAstar = algorithm === 'astar' || algorithm === 'closed';
  const inFixture = fixture === 'reopening' ? ['A', 'B', 'C', 'G'] : vertices.filter((vertex) => vertex !== 'G');

  return (
    <div className="algorithm-lab">
      <div className="algorithm-controls">
        <Picker label="Algorithm" value={algorithm} onChange={(value) => { setAlgorithm(value); setIndex(0); }}
          choices={fixture === 'reopening' ? [...routeAlgorithms, ['closed', 'A* with permanent closure']] : routeAlgorithms} />
        <Picker label="Graph fixture" value={fixture} onChange={(value) => {
          setFixture(value);
          setIndex(0);
          setTarget(value === 'reopening' ? 'G' : 'D');
          if (value !== 'reopening' && algorithm === 'closed') setAlgorithm('astar');
        }} choices={[[ 'cycle', 'Directed cycle'], ['weighted', 'Weighted routes'], ['reopening', 'Reopening counterexample']]} />
        <Picker label="Target vertex" value={target} onChange={(value) => { setTarget(value); setIndex(0); }}
          choices={inFixture.map((vertex) => [vertex, vertex])} />
      </div>
      <Stepper index={index} onChange={setIndex} steps={steps} />
      <p aria-live="polite">{current.message}</p>
      <RouteFigure fixture={fixture} nodes={inFixture} current={current} />
      <dl className="algorithm-route-text">
        <div><dt>Frontier</dt><dd>{current.frontier.join(' → ') || 'Empty'}</dd></div>
        <div><dt>Visit order</dt><dd>{current.visited.join(' → ') || 'No visits yet'}</dd></div>
        <div><dt>Current path to {target}</dt><dd>{current.path.join(' → ') || 'No known route'}</dd></div>
      </dl>
      <table className="algorithm-table">
        <caption>{algorithm === 'bfs' || algorithm === 'dfs' ? 'Discovery path lengths in hops' : 'Known distances in cost units'}</caption>
        <thead><tr>
          <th scope="col">Vertex</th><th scope="col">Distance</th>
          {isAstar && <><th scope="col">Estimate</th><th scope="col">Priority</th></>}
        </tr></thead>
        <tbody>{inFixture.map((vertex) => {
          const distance = current.distance[vertex];
          const estimated = current.heuristic[vertex] ?? 0;
          const reached = Number.isFinite(distance);
          return <tr key={vertex}>
            <th scope="row">{vertex}</th><td>{reached ? distance : 'Unknown'}</td>
            {isAstar && <><td>{estimated}</td><td>{reached ? distance + estimated : '—'}</td></>}
          </tr>;
        })}</tbody>
      </table>
      <p>Edges and costs: {routeFixtures[fixture].map(([from, to, cost]) => `${from} → ${to} (${cost})`).join(', ')}.</p>
      {fixture === 'reopening' && <p>For goal G the heuristic is 3 at C and zero elsewhere. Permanent closure is included as a counterexample. The edge C → B violates consistency.</p>}
    </div>
  );
}

function RouteFigure({ fixture, nodes, current }) {
  const id = useId();
  const title = useId();
  const points = fixture === 'cycle' ? cyclePoints : routePoints;
  return (
    <svg className="algorithm-diagram" viewBox="0 0 360 180" role="img" aria-labelledby={title}>
      <title id={title}>Directed graph with current vertex and frontier highlighted</title>
      <defs><marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 10 5 0 10z" fill="var(--muted)" />
      </marker></defs>
      {routeFixtures[fixture].map(([from, to, cost]) => {
        const [x1, y1] = points[from];
        const [x2, y2] = points[to];
        const length = Math.hypot(x2 - x1, y2 - y1);
        const dx = (x2 - x1) / length;
        const dy = (y2 - y1) / length;
        const isPath = current.path.some((vertex, i) => vertex === from && current.path[i + 1] === to);
        return (
          <g key={`${from}-${to}`}>
            <line className="algorithm-edge" data-path={isPath} markerEnd={`url(#${id})`}
              x1={x1 + dx * 14} y1={y1 + dy * 14} x2={x2 - dx * 18} y2={y2 - dy * 18} />
            {fixture !== 'cycle' && <text className="algorithm-edge-label"
              x={(x1 + x2) / 2 - dy * 9} y={(y1 + y2) / 2 + dx * 9} textAnchor="middle">{cost}</text>}
          </g>
        );
      })}
      {nodes.map((vertex) => {
        const [x, y] = points[vertex];
        return <g key={vertex}><circle className="algorithm-node" data-active={current.current === vertex}
          data-frontier={current.frontier.includes(vertex)} cx={x} cy={y} r="13" />
          <text x={x} y={y + 4} textAnchor="middle">{vertex}</text></g>;
      })}
    </svg>
  );
}

export function DecisionsLab() {
  const [capacity, setCapacity] = useState(5);
  const [evaluation, setEvaluation] = useState('table');
  const [fixture, setFixture] = useState('loadout');
  const [index, setIndex] = useState(0);
  const items = fixture === 'ties' ? tieItems : decisionItems;
  const steps = traceDecisions(items, capacity, evaluation);
  const current = steps[index];
  return (
    <div className="algorithm-lab">
      <div className="algorithm-controls">
        <Slider name="Capacity" format={value => value + ' slots'} min={0} max={6} value={capacity} onChange={(value) => { setCapacity(value); setIndex(0); }} />
        <Picker label="Evaluation" value={evaluation} onChange={(value) => { setEvaluation(value); setIndex(0); }}
          choices={[[ 'table', 'Tabulation'], ['memo', 'Memoisation']]} />
        <Picker label="Item fixture" value={fixture} onChange={(value) => {
          setFixture(value);
          setCapacity(value === 'ties' ? 6 : 5);
          setIndex(0);
        }} choices={[[ 'loadout', 'Instrument loadout'], ['ties', 'Tied optimum']]} />
      </div>
      <p>{items.map(({ name, cost, value }) => `${name}: ${cost} slots, ${value} points`).join(' · ')}</p>
      <Stepper index={index} onChange={setIndex} steps={steps} />
      <p aria-live="polite">{current.message}</p>
      <table className="algorithm-table algorithm-dp-table">
        <caption>Best value by item prefix and available capacity</caption>
        <thead><tr><th scope="col">Items</th>{current.table[0].map((_, column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{current.table.map((row, i) => <tr key={i}>
          <th scope="row">{i}</th>
          {row.map((value, column) => <td key={column} data-active={current.active?.[0] === i && current.active?.[1] === column}>
            {value ?? '–'}
          </td>)}
        </tr>)}</tbody>
      </table>
      <p>A dash means the state has yet to be evaluated. On equal values both methods skip the most recent item.</p>
    </div>
  );
}
