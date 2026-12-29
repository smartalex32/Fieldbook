import React, { useState } from 'react';
import { cableEdges, relayEdges, traceFlow, traceSpanning } from './networks.js';
import { routeFixtures, traceRoutes, vertices } from './routes.js';
import { c, ChipToggle, Knot, Label, Link, Mark, Note, Segmented, Select, Slider, Slots, StepLab, tone, useSteps } from './StepLab.jsx';

const routeSpots = {
  cycle: { A: [0.05, 0.5], B: [0.32, 0.1], C: [0.32, 0.9], D: [0.66, 0.9], E: [0.66, 0.1], F: [0.95, 0.5] },
  weighted: { A: [0.05, 0.5], B: [0.42, 0.42], C: [0.28, 0.95], D: [0.8, 0.95], E: [0.72, 0.05], F: [0.95, 0.4] },
  reopening: { A: [0.05, 0.5], B: [0.6, 0.2], C: [0.32, 0.95], G: [0.95, 0.5] },
};
const methods = { bfs: 'Breadth-first', dfs: 'Depth-first', dijkstra: 'Dijkstra', astar: 'A* with reopening', closed: 'A* without reopening' };

const plain = message => message.replace(/^Process (\w)\. /, 'Take $1 and follow its links. ').replace('Update the frontier with improving neighbours.', 'A vertex joins the waiting ones if this is the first or a better way to it.')
  .replace(/Reopen (.+) after finding a better route\./, '$1 was already visited, but this way is cheaper, so it has to wait again.').replace('The frontier lists the active calls.', 'It stays open until all its links have been followed.')
  .replace('returns to an active vertex and marks a directed cycle', 'leads back to an open vertex, so there is a cycle').replace(/Remove goal (\w) from the priority frontier\. .*/, 'The goal $1 is next in line, so the search stops with this route.');

export function RoutesLab({ initialAlgorithm = 'bfs', initialFixture = 'cycle', initialStep = 2 }) {
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [fixture, setFixture] = useState(initialFixture);
  const [target, setTarget] = useState(initialFixture === 'reopening' ? 'G' : 'D');
  const { at, setIndex } = useSteps(initialStep);
  const steps = traceRoutes(fixture, algorithm, target).map(step => ({ ...step, message: plain(step.message) }));
  const index = at(steps);
  const { current, frontier, visited, distance, heuristic, path, message } = steps[index];
  const cost = path.slice(1).reduce((sum, v, k) => sum + routeFixtures[fixture].find(([a, b]) => a === path[k] && b === v)[2], 0);
  const missing = index === steps.length - 1 && !path.length;
  const names = fixture === 'reopening' ? ['A', 'B', 'C', 'G'] : vertices.filter(v => v !== 'G');
  const guided = algorithm === 'astar' || algorithm === 'closed';
  const hops = algorithm === 'bfs' || algorithm === 'dfs';
  const wait = algorithm === 'dfs' ? 'Path now open' : algorithm === 'bfs' ? 'Queue, next one first' : 'Waiting';
  const badge = v => Number.isFinite(distance[v]) ? guided ? `${distance[v]}+${heuristic[v] ?? 0}` : String(distance[v]) : '∞';
  return <StepLab title={methods[algorithm]} status={path.length ? `${path.join(' → ')}` : `no route to ${target}${missing ? '' : ' yet'}`} height={344} steps={steps} index={index} onStep={setIndex}
    label={`Directed graph. ${message} Waiting: ${frontier.join(', ') || 'none'}. Visited: ${visited.join(', ') || 'none'}`}
    draw={w => {
      const place = v => [24 + routeSpots[fixture][v][0] * (w - 48), 34 + routeSpots[fixture][v][1] * 156];
      const cell = Math.min(34, (w - 24) / 7);
      return <>
        {routeFixtures[fixture].map(([a, b, cost]) => {
          const used = path.some((v, k) => v === a && path[k + 1] === b);
          return <Link key={a + b} from={place(a)} to={place(b)} r={16} tone={used ? tone.done : c.axis} width={used ? 3.2 : 1.8} label={fixture === 'cycle' ? undefined : cost} off={11} at={0.5} />;
        })}
        {names.map(v => {
          const [x, y] = place(v);
          const color = v === current ? tone.now : frontier.includes(v) ? tone.aid : visited.includes(v) ? tone.done : tone.data;
          return <g key={v}><Knot x={x} y={y} r={16} tone={color} strong={v === current || frontier.includes(v)} dash={!Number.isFinite(distance[v])}>{v}</Knot>
            <Label x={x} y={y < 100 ? y - 21 : y + 32} size={13} mono tone={color === tone.data ? c.muted : color}>{badge(v)}</Label></g>;
        })}
        <Mark x={12} y={246} anchor="start">{wait}</Mark>
        {frontier.length ? <Slots x={12} y={254} w={cell} h={26} items={frontier.map(v => ({ v, tone: tone.aid, strong: true }))} /> : <Note x={12} y={272} anchor="start">empty</Note>}
        <Mark x={12} y={302} anchor="start">Visited, in order</Mark>
        {visited.length ? <Slots x={12} y={310} w={Math.min(34, (w - 24) / 8)} h={26} items={visited.map(v => ({ v, tone: tone.done }))} /> : <Note x={12} y={328} anchor="start">none yet</Note>}
      </>;
    }}
    legend={[['looked at now', tone.now], [algorithm === 'dfs' ? 'entered, not finished' : 'waiting', tone.aid], ['visited, or on the route', tone.done], ['not reached', tone.data]]}
    metrics={[[`Route to ${target}`, path.join(' → ') || (missing ? 'none' : 'none yet')], ['Links on it', path.length ? path.length - 1 : missing ? 'none' : 'unknown'], ...(fixture === 'cycle' ? [] : [['Cost of it', path.length ? cost : missing ? 'none' : 'unknown']])]}
    caption={`The number at each vertex is ${hops ? 'how many links the search used to reach it' : guided ? 'the best known cost, plus the estimate of what remains' : 'the best known cost from A'}. A sign ∞ means not reached yet.${fixture === 'reopening' && guided ? target === 'G' ? ' The estimate is 3 at C and 0 elsewhere. It is never too high, but it drops by more than the cost of the link from C to B.' : ' For this target the estimate is 0 everywhere.' : ''}`}>
    <Select name="Algorithm" value={algorithm} onChange={setAlgorithm} options={Object.entries(methods).filter(([id]) => id !== 'closed' || fixture === 'reopening')} />
    <Select name="Graph" value={fixture} onChange={value => {
      setFixture(value);
      setTarget(value === 'reopening' ? 'G' : 'D');
      if (value !== 'reopening' && algorithm === 'closed') setAlgorithm('astar');
    }} options={[['cycle', 'Directed cycle'], ['weighted', 'Weighted routes'], ['reopening', 'Reopening example']]} />
    <Segmented label="Target vertex" value={target} onChange={setTarget} options={names.filter(v => v !== 'A').map(v => [v, v])} />
  </StepLab>;
}

const relaySpots = { S: [0, 0.5], A: [0.33, 0], B: [0.33, 1], Y: [0.67, 0], X: [0.67, 1], T: [1, 0.5] };

export function FlowLab() {
  const [undo, setUndo] = useState(true);
  const [room, setRoom] = useState(1);
  const { at, setIndex } = useSteps(2);
  const edges = relayEdges.map(edge => edge[0] === 'X' ? [...edge, room] : [...edge, 1]);
  const steps = traceFlow(edges, undo).map((step, k) => k ? step : { ...step, message: room === 1 ? step.message : 'Every link is empty. X → T can carry two units and the others one.' });
  const index = at(steps);
  const { flow, path, total, reached } = steps[index];
  const last = index === steps.length - 1;
  const most = traceFlow(edges, true).at(-1).total;
  return <StepLab inset={0.04} title="Send as much as possible from S to T" status={`${total} ${total === 1 ? 'unit' : 'units'} arriving`} height={264} steps={steps} index={index} onStep={setIndex}
    label={`Relay network carrying ${total} unit${total === 1 ? '' : 's'}. ${steps[index].message}`}
    draw={w => {
      const place = v => [26 + relaySpots[v][0] * (w - 52), 58 + relaySpots[v][1] * 140];
      return <>
        <Note x={w / 2} y={16}>used / room on each link</Note>
        {edges.map(([a, b, cap], k) => {
          const step = path.find(([at]) => at === k);
          const cut = last && undo && reached.includes(a) && !reached.includes(b);
          const color = cut ? tone.extra : step ? step[1] < 0 ? tone.wrong : tone.now : flow[k] ? tone.done : c.axis;
          const back = step && step[1] < 0;
          return <Link key={a + b} from={place(back ? b : a)} to={place(back ? a : b)} r={16} tone={color} width={flow[k] || back || cut ? 3.2 : 1.8} dash={back ? '6 4' : undefined} label={`${flow[k]}/${cap}`} off={back ? -17 : 17} at={0.5} />;
        })}
        {Object.keys(relaySpots).map(v => { const inside = last && undo && reached.includes(v); return <Knot key={v} x={place(v)[0]} y={place(v)[1]} r={16} tone={inside ? tone.extra : tone.data} strong={inside}>{v}</Knot>; })}
        <Note x={w / 2} y={248}>{last && undo ? 'the marked links are the narrowest cut' : last ? total === most ? 'stuck, but this is already the most' : 'stuck, though T may still have room' : ' '}</Note>
      </>;
    }}
    legend={[['route of this unit', tone.now], ['sent earlier', tone.done], ['taken back', tone.wrong, 'dashed'], ...(undo ? [['narrowest cut', tone.extra]] : [])]}
    metrics={[['Units arriving at T', total], ['Most possible', most]]}
    caption="The first unit takes the first short route it finds, which goes through X. When earlier units may be taken back, that choice can be corrected later.">
    <ChipToggle label="Allow taking units back" checked={undo} onChange={setUndo} />
    <Slider name="Room on the link X to T" min={1} max={2} value={room} onChange={setRoom} format={v => `${v} ${v === 1 ? 'unit' : 'units'}`} />
  </StepLab>;
}

const cableSpots = { A: [0, 0.35], B: [0.36, 0], C: [0.36, 1], D: [0.78, 0.2], E: [1, 0.95] };

export function SpanningLab() {
  const [method, setMethod] = useState('kruskal');
  const [direct, setDirect] = useState(4);
  const { at, setIndex } = useSteps(3);
  const edges = cableEdges.map(([a, b, cost]) => [a, b, a === 'A' && b === 'C' ? direct : cost]);
  const steps = traceSpanning(edges, method);
  const index = at(steps);
  const { state, group, cost, active } = steps[index];
  const groups = [...new Set(Object.values(group))];
  return <StepLab title={method === 'kruskal' ? 'Kruskal: cheapest cable first' : 'Prim: grow from station A'} status={`cost so far ${cost}`} height={250} steps={steps} index={index} onStep={setIndex}
    label={`Five stations. Cost so far ${cost}. ${steps[index].message}`}
    draw={w => {
      const place = v => [28 + cableSpots[v][0] * (w - 56), 34 + cableSpots[v][1] * 150];
      return <>
        {edges.map(([a, b, price], k) => {
          const color = k === active ? state[k] === 'skipped' ? tone.wrong : tone.now : state[k] === 'taken' ? tone.done : c.axis;
          return <Link key={a + b} from={place(a)} to={place(b)} r={17} plain tone={color} width={k === active || state[k] === 'taken' ? 3.4 : 1.6} dash={state[k] === 'skipped' ? '4 5' : undefined} label={price} off={12} />;
        })}
        {Object.keys(cableSpots).map(v => { const [x, y] = place(v); const joined = Object.values(group).filter(g => g === group[v]).length > 1; return <Knot key={v} x={x} y={y} r={17} tone={joined ? tone.done : tone.data} strong={joined}>{v}</Knot>; })}
        <Note x={w / 2} y={236}>{groups.length === 1 ? 'every station is connected' : `${groups.length} separate groups`}</Note>
      </>;
    }}
    legend={[['taken now', tone.now], ['in the tree', tone.done], ['would close a loop', tone.wrong, 'dashed'], ['not taken', c.axis]]}
    metrics={[['Cost of the tree', steps.at(-1).cost], ['Cables in it', steps.at(-1).state.filter(s => s === 'taken').length], ['Groups now', groups.length]]}
    caption="The numbers are the costs of the cables, chosen for this example. Both methods end with four cables for five stations and the same total cost.">
    <Segmented label="Method" value={method} onChange={setMethod} options={[['kruskal', 'Kruskal'], ['prim', 'Prim']]} />
    <Slider name="Cost of the cable A to C" min={1} max={9} value={direct} onChange={setDirect} />
  </StepLab>;
}
