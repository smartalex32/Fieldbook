import React, { useState } from 'react';
import { courtyard, growTree } from './sampling.js';
import { c, ControlGroup, Drawing, inUnit, Lab, Legend, Metrics, PlotStage, Slider, Target, tone } from './LabParts.jsx';

function Tree({ scene, tree }) {
  return <Drawing height={width => (Math.min(width, 640) - 12) * 0.6 + 12} maxWidth={640} label={`${tree.nodes.length} tree points. ${tree.path ? 'A route reaches the goal.' : 'No route yet.'}`}>
    {width => {
      const s = (width - 12) / scene.width;
      const at = ([x, y]) => [6 + x * s, 6 + (scene.height - y) * s];
      const line = (from, to) => `M${at(from).map(value => value.toFixed(1)).join(' ')}L${at(to).map(value => value.toFixed(1)).join(' ')}`;
      const { last } = tree;
      return <>
        <rect x="6" y="6" width={width - 12} height={scene.height * s} fill={c.plot} stroke={tone.world} strokeWidth="2" />
        {scene.obstacles.map(([x, y, w, h]) => <rect key={y} x={at([x, y + h])[0]} y={at([x, y + h])[1]} width={w * s} height={h * s} fill={tone.world} fillOpacity=".5" stroke={tone.world} strokeWidth="1.8" />)}
        {tree.nodes.map(({ at: point, parent }, index) => parent >= 0 && <path key={index} d={line(tree.nodes[parent].at, point)} stroke={tone.sensed} strokeWidth="1.8" />)}
        {tree.nodes.map(({ at: point }, index) => <circle key={index} cx={at(point)[0]} cy={at(point)[1]} r="2.6" fill={tone.sensed} />)}
        {last && !tree.path && <>
          <path d={line(last.from, last.sample)} stroke={last.blocked ? tone.fault : tone.limit} strokeWidth="1.8" strokeDasharray="4 4" />
          <path d={line(last.from, last.next)} stroke={last.blocked ? tone.fault : tone.limit} strokeWidth="4" />
          <circle cx={at(last.sample)[0]} cy={at(last.sample)[1]} r="5" fill={c.plot} stroke={last.blocked ? tone.fault : tone.limit} strokeWidth="2.2" />
        </>}
        {tree.path && <path d={'M' + tree.path.map(point => at(point).map(value => value.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.wanted} strokeWidth="4" strokeLinejoin="round" />}
        <circle cx={at(scene.start)[0]} cy={at(scene.start)[1]} r="7" fill={tone.body} stroke={c.plot} strokeWidth="2" />
        <Target x={at(scene.goal)[0]} y={at(scene.goal)[1]} />
      </>;
    }}
  </Drawing>;
}

export default function TreeLab() {
  const [budget, setBudget] = useState(30);
  const [gap, setGap] = useState(1.6);
  const [seed, setSeed] = useState(5);
  const scene = courtyard(gap);
  const tree = growTree(scene, { samples: budget, seed });
  return <Lab caption="Each sample picks a random point. The nearest part of the tree then grows one short step towards it, unless a wall is in the way. Every tenth sample is the goal itself. The open circle is the latest sample. Narrow the gap and try several random sequences with the same budget.">
    <PlotStage formula="a tree growing from the start" status={tree.path ? 'route found' : 'no route yet'} tone={tree.path ? 'success' : 'signal'}><Tree scene={scene} tree={tree} /></PlotStage>
    <Legend items={[['Start', tone.body], ['Tree', tone.sensed], ['Latest step', tone.limit], ['Rejected step', tone.fault], ['Goal and route', tone.wanted]]} />
    <ControlGroup title="Search">
      <Slider name="Sample budget" value={budget} min={0} max={300} step={5} onChange={setBudget} />
      <Slider name="Width of the gap" value={gap} min={0.4} max={3} step={0.2} onChange={setGap} format={inUnit('m', 1)} />
      <Slider name="Random sequence" value={seed} min={1} max={12} onChange={setSeed} />
    </ControlGroup>
    <Metrics items={[['Samples used', tree.used], ['Points in the tree', tree.nodes.length], ['Steps rejected by a wall', tree.rejected], ['Result', tree.path ? 'Route found' : 'No route within the budget']]} />
  </Lab>;
}
