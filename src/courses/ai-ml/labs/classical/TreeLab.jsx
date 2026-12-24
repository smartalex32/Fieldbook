import React, { useMemo, useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Case, Chart, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { circleClassifier, readingPath } from './classical-models.js';

const inputs = ['temperature', 'vibration'];
const readings = { A: [0.1, -0.2], B: [0.85, 0.75], C: [-1.2, 0.4] };

/** Places every node: leaves are spread evenly and each question sits above the middle of its two branches. */
function layout(tree) {
  const nodes = [];
  let leaf = 0;
  const place = (node, level, route) => {
    const entry = { node, level, route };
    nodes.push(entry);
    if (!node.left) entry.at = leaf++ + 0.5;
    else entry.at = (place(node.left, level + 1, route + 'left ') + place(node.right, level + 1, route + 'right ')) / 2;
    return entry.at;
  };
  place(tree, 0, '');
  return { nodes, leaves: leaf, levels: Math.max(...nodes.map(entry => entry.level)) };
}

function TreeDrawing({ tree, followed }) {
  const { nodes, leaves, levels } = layout(tree);
  const find = route => nodes.find(entry => entry.route === route);
  const onPath = route => followed.startsWith(route);
  return <Drawing height={284} maxWidth={460} label={`Decision tree with ${leaves} ${leaves === 1 ? 'leaf' : 'leaves'}, ${levels} ${levels === 1 ? 'level' : 'levels'} deep. Reading follows: ${followed || 'no questions'}.`}>
    {width => {
      const px = at => 10 + at * (width - 20) / leaves;
      const py = level => 44 + (levels ? level * 198 / levels : 0);
      const size = Math.max(3, Math.min(14, (width - 20) / leaves * 0.42));
      return <>
        {nodes.filter(entry => entry.node.left).flatMap(entry => ['left ', 'right '].map(side => {
          const child = find(entry.route + side);
          const active = onPath(child.route);
          return <Wire key={child.route} d={`M${px(entry.at)} ${py(entry.level)}L${px(child.at)} ${py(child.level)}`} tone={active ? c.ink : c.axis} width={active ? 3.6 : 1.3} />;
        }))}
        {nodes.map(({ node, at, level, route }) => {
          const [x, y] = [px(at), py(level)];
          const active = onPath(route);
          if (node.left) return <circle key={route} cx={x} cy={y} r={active ? 7 : 4.5} fill={tone.model} stroke={c.plot} />;
          const healthy = node.prediction >= 0.5;
          return <g key={route}>
            {active && <circle cx={x} cy={y} r={size + 8} fill="none" stroke={c.ink} strokeWidth="2.6" />}
            <Case x={x} y={y} r={size} positive={!healthy} />
          </g>;
        })}
        {tree.left && <>
          <Label x={Math.max(92, Math.min(width - 92, px(nodes[0].at)))} y={26} size={13} tone={tone.model}>{`${inputs[tree.dimension]} < ${fixed(tree.threshold)}?`}</Label>
          <Label x={8} y={276} anchor="start" size={13} tone={c.muted}>yes goes left</Label>
          <Label x={width - 8} y={276} anchor="end" size={13} tone={c.muted}>no goes right</Label>
        </>}
      </>;
    }}
  </Drawing>;
}

export default function TreeLab() {
  const [depth, setDepth] = useState(3);
  const [minLeaf, setMinLeaf] = useState(5);
  const [reading, setReading] = useState('A');
  const study = useMemo(() => circleClassifier(depth, minLeaf), [depth, minLeaf]);
  const point = readings[reading];
  const path = readingPath(study.tree, point);
  let node = study.tree;
  const answers = path.map(side => {
    const text = `${inputs[node.dimension]} ${side === 'left' ? 'below' : 'at least'} ${fixed(node.threshold)}`;
    node = node[side];
    return text;
  });
  const healthy = node.prediction >= 0.5;
  const gap = study.trainAccuracy - study.testAccuracy;
  return <MlLab
    message={`Reading ${reading}: ${answers.length ? answers.join(', then ') + '. ' : ''}The leaf says ${healthy ? 'healthy' : 'faulty'}.`}
    metrics={[
      ['Leaves', study.leaves],
      ['Accuracy on training readings', percent(study.trainAccuracy)],
      ['Accuracy on 400 new readings', percent(study.testAccuracy)],
      ['Gap', fixed(gap * 100, 0) + ' points'],
    ]}
    caption="The healthy zone is really a circle, and one label in ten is wrong on purpose. The tree can only cut straight across or straight up. Inputs are scaled so that 0 is the normal operating point.">
    <Segmented label="Follow a reading" value={reading} onChange={setReading} options={[['A', 'Reading A'], ['B', 'Reading B'], ['C', 'Reading C']]} />
    <StagePair>
      <PlotStage formula="the rectangles" status={`${study.leaves} ${study.leaves === 1 ? 'region' : 'regions'}`}>
        <Drawing height={284} maxWidth={400} label={`Readings split into ${study.leaves} rectangles. Reading ${reading} is in a ${healthy ? 'healthy' : 'faulty'} one.`}>
          {width => <Chart box={[34, 32, width - 10, 240]} xDomain={[-1.5, 1.5]} yDomain={[-1.5, 1.5]} xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xLabel="temperature (scaled)" yLabel="vibration (scaled)">
            {(x, y) => <>
              {study.regions.map(({ bounds: [left, right, low, high], label }, index) => {
                const inside = point[0] >= left && point[0] < right && point[1] >= low && point[1] < high;
                return <rect key={index} x={x(left)} y={y(high)} width={x(right) - x(left)} height={y(low) - y(high)} fill={label ? tone.data : tone.positive} fillOpacity={inside ? 0.34 : 0.13} stroke={tone.model} strokeWidth="1.6" />;
              })}
              <ellipse cx={x(0)} cy={y(0)} rx={x(1) - x(0)} ry={y(0) - y(1)} fill="none" stroke={tone.check} strokeWidth="2.4" strokeDasharray="7 4" />
              {study.rows.map(({ x: [a, b], y: label }, index) => <Case key={index} x={x(a)} y={y(b)} r={3.6} positive={!label} />)}
              <circle cx={x(point[0])} cy={y(point[1])} r="9" fill={c.plot} stroke={c.ink} strokeWidth="3" />
              <Label x={x(point[0])} y={y(point[1]) + 5} size={13} halo="none">{reading}</Label>
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="the questions" status={`depth ${path.length} here`}><TreeDrawing tree={study.tree} followed={path.map(side => side + ' ').join('')} /></PlotStage>
    </StagePair>
    <Legend items={[['Healthy', tone.data, 'marker'], ['Faulty', tone.positive, 'marker'], ['Cut or question', tone.model], ['True edge of the healthy zone', tone.check, 'dashed']]} />
    <ControlGroup title="Limits on the tree">
      <Slider name="Maximum depth" value={depth} min={1} max={12} onChange={setDepth} />
      <Slider name="Minimum leaf samples" value={minLeaf} min={1} max={20} onChange={setMinLeaf} />
    </ControlGroup>
  </MlLab>;
}
