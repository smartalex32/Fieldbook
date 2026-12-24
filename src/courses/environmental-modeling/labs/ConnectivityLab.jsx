import React, { useState } from 'react';
import { corridorEdges, leastCostRoute, patches } from './spatial-models.js';
import { c, ChipToggle, ControlGroup, Drawing, Frog, Lab, Legend, Mark, Metrics, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

const place = { 0: [0.1, 116], 1: [0.32, 46], 2: [0.68, 46], 3: [0.5, 190], 4: [0.9, 116] };
const cover = { 0: 'West pool', 1: 'cover', 2: 'verge', 3: 'strip', 4: 'East pool' };

export default function ConnectivityLab() {
  const [roadCost, setRoad] = useState(4);
  const [restored, setRestored] = useState(false);
  const edges = corridorEdges(roadCost, restored); const route = leastCostRoute(patches.length, edges, 0, 4);
  const used = ([a, b]) => { const k = route.path.indexOf(a); return route.path[k + 1] === b || route.path[k - 1] === b; };
  const ways = [['road', roadCost, [0, 4]], ['north', 7, [0, 1, 2, 4]], ['strip', restored ? 4 : null, [0, 3, 4]]];
  const top = 12;
  return <Lab caption="Each number is the cost for a frog to cross that link. A higher cost means a more dangerous or tiring way. The model chooses the route with the lowest total. If the road ties with another route, the model keeps the road.">
    <StagePair>
      <PlotStage formula="habitat patches and links"><Drawing height={250} maxWidth={440} label={`The cheapest route costs ${route.cost} and goes by ${route.path.map(k => patches[k].name).join(', ')}.`}>{width => { const at = k => [place[k][0] * width, place[k][1]]; return <>
        <path d={`M${width / 2} 78V154`} stroke={tone.world} strokeWidth="22" strokeOpacity=".4" />
        {edges.map(edge => { const [a, b, cost] = edge; const [x1, y1] = at(a); const [x2, y2] = at(b); const on = used(edge); const x = (x1 + x2) / 2; const y = (y1 + y2) / 2; return <g key={`${a}-${b}`}><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={on ? tone.life : tone.world} strokeWidth={on ? 6 : 2.2} strokeDasharray={on ? undefined : '6 5'} /><circle cx={x} cy={y} r="13" fill={c.plot} stroke={on ? tone.life : tone.world} strokeWidth="1.8" /><Mark x={x} y={y + 5}>{cost}</Mark></g>; })}
        {patches.map((patch, k) => { const [x, y] = at(k); const pool = k === 0 || k === 4; return <g key={patch.name}><circle cx={x} cy={y} r={pool ? 17 : 11} fill={c.plot} /><circle cx={x} cy={y} r={pool ? 17 : 11} fill={pool ? tone.water : tone.life} fillOpacity={k === 3 && !restored ? 0.1 : 0.45} stroke={pool ? tone.water : tone.life} strokeWidth="2" strokeDasharray={k === 3 && !restored ? '4 3' : undefined} />{pool && <Frog x={x} y={y} scale={0.8} color={c.ink} />}</g>; })}
        {[[0, 10, 150, 'start'], [4, -10, 150, 'end']].map(([k, , y, anchor]) => <Mark key={k} x={k ? width - 6 : 6} y={y} anchor={anchor}>{cover[k]}</Mark>)}<Mark x={at(1)[0]} y={26}>North cover</Mark><Mark x={at(2)[0]} y={26}>Road verge</Mark><Mark x={at(3)[0]} y={224}>{restored ? 'Restored strip' : 'strip not planted yet'}</Mark>
      </>; }}</Drawing></PlotStage>
      <PlotStage formula="total cost of each way"><Drawing height={250} maxWidth={440} label={`Road ${roadCost}, north 7${restored ? ', strip 4' : ''}.`}>{width => { const x = v => 68 + v / top * (width - 100); return <>{ways.map(([name, cost, path], k) => { const on = cost !== null && path.join() === route.path.join(); return <g key={name}><Mark x={8} y={64 + k * 62} anchor="start">{name}</Mark>{cost === null ? <Mark x={x(0) + 4} y={64 + k * 62} anchor="start">no way through</Mark> : <><rect x={x(0)} y={42 + k * 62} width={x(cost) - x(0)} height="34" fill={on ? tone.life : tone.world} fillOpacity=".4" stroke={on ? tone.life : tone.world} strokeWidth="1.8" /><Mark x={x(cost) + 14} y={64 + k * 62}>{cost}</Mark></>}</g>; })}<path d={`M${x(0)} 30V212`} stroke={c.axis} strokeWidth="2" /><Mark x={width / 2} y={236}>the shortest bar is chosen</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Chosen route', tone.life], ['Other links', tone.world], ['Pools', tone.water]]} />
    <ControlGroup title="Change the landscape">
      <Slider name="Road crossing cost" value={roadCost} min={1} max={12} format={value => String(value)} onChange={setRoad} />
      <ChipToggle label="Plant the restored strip" checked={restored} onChange={setRestored} />
    </ControlGroup>
    <Metrics items={[['Lowest total cost', String(route.cost)], ['Chosen route', route.path.map(k => patches[k].name).join(' → ')]]} />
  </Lab>;
}
