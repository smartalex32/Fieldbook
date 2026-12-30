import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { format } from './graph-core.js';
import {
  barabasiAlbert, ccdf, erdosRenyi, erSweep, expectedEdges, measure, poissonCcdf, wattsStrogatz, wsSweep,
} from './random-model.js';
import { ChartLines, DataTable, GraphView, ScoreBars, Select, circlePositions, tones } from './lab-kit.jsx';

const generators = [
  ['er', 'Erdős–Rényi'], ['ws', 'Watts–Strogatz'], ['ba', 'Barabási–Albert'],
];

function ringLink(u, v, n, k) {
  // Vertex indices increase clockwise. Bow longer local links inward.
  const step = (Number(v.slice(1)) - Number(u.slice(1)) + n) % n;
  const distance = Math.min(step, n-step);
  if (distance > k/2) return {stroke:'var(--chart-primary)',strokeDasharray:'7 3',strokeWidth:2.5,opacity:1};
  const bend = distance === 1 || n > 60 ? 0 : (step < n/2 ? 1 : -1)*(distance-1)*26;
  return {bend,strokeWidth:n <=60 ? 2 : 1.25,opacity:0.85};
}

function ratioFinding(result, ring) {
  const distance = result.averagePath / ring.averagePath;
  const clustering = result.clustering / ring.clustering;
  if (Math.abs(distance - clustering) < 1e-8) return 'Both ratios are equal.';
  if (Math.min(distance, clustering) >= 1) return 'Neither ratio has fallen.';
  return distance < clustering ? 'Mean distance fell further.' : 'Clustering fell further.';
}

export default function RandomNetworks({ initialModel = 'er', statisticsOnly = false }) {
  const model = initialModel;
  const [scale, setScale] = useState('linear');
  const [n, setSize] = useState(40);
  const [mean, setMean] = useState(2);
  const [k, setDegree] = useState(4);
  const [rewire, setRewire] = useState(0);
  const [m, setNewEdges] = useState(2);
  const [seed, setSeed] = useState(model === 'ws' ? 22 : 12);
  const p = mean / (n - 1);

  const graph = useMemo(() => model === 'er' ? erdosRenyi(n, p, seed)
    : model === 'ws' ? wattsStrogatz(n, k, rewire, seed)
    : barabasiAlbert(n, m, seed), [model, n, p, k, rewire, m, seed]);
  const result = useMemo(() => measure(graph), [graph]);
  const expected = expectedEdges(model, { n, p, k, m });

  const sweep = useMemo(() => model === 'er' && !statisticsOnly ? erSweep(n, seed) : model === 'ws' ? wsSweep(n, k, seed) : null, [model, n, seed, k, statisticsOnly]);
  const ring = useMemo(() => model === 'ws' ? measure(wattsStrogatz(n, k, 0, seed)) : null, [model,n,k,seed]);
  const ratioLimit = ring ? Math.max(2, Math.ceil(result.clustering / ring.clustering), Math.ceil(result.averagePath / ring.averagePath)) : 2;
  const pairTotal = n * (n-1) / 2;
  const reachable = Math.round(result.reachableFraction * pairTotal);
  const observed = model === 'ba' ? ccdf(result.histogram, n) : null;
  const reference = model === 'ba' ? poissonCcdf(result.meanDegree, n-1) : null;

  return <LabInstrument className="graph-lab">
    <StagePair>
      <PlotStage formula={statisticsOnly ? "Independent pairs" : generators.find(([key]) => key === model)[1]} status={result.m + ' edges'}
        captionLeft={result.m ? `Seed ${seed} · ${n} vertices in ${result.componentCount} connected ${result.componentCount === 1 ? 'component' : 'components'}.` + (ring ? ' Dashed links span more than ' + k/2 + ' ring steps and act as shortcuts.' : '') :
          'All vertices are isolated. No distinct pair has a path, so no mean distance can be measured.'}>
        <GraphView label={`Seeded graph draw in circular vertex order with ${result.m} edges`} nodes={graph.nodes}
          positions={circlePositions(graph.nodes, 280, 130, 230, 133)} edgeStyle={ring ? (u,v)=>ringLink(u,v,n,k) : undefined} edges={graph.edges.map(([u, v]) => [u, v])} compact />
      </PlotStage>
       {statisticsOnly ? <PlotStage formula="Pairs of vertices" status={reachable + ' of ' + pairTotal}
        captionLeft="Each bar is a share of all distinct pairs. Mean distance counts only the pairs with a path.">
        <ScoreBars label="Pairs with and without a path" maximum={pairTotal} rows={[
          ['Linked',result.m],['Reachable',reachable],['No route',pairTotal-reachable],
        ]}/>
      </PlotStage> : model === 'er' ? <ErSweep data={sweep} mean={mean} share={result.giantFraction} /> :
        model === 'ws' ? <WsSweep data={sweep} rewire={rewire} /> :
          <DegreeTail log={scale === 'log'} observed={observed} reference={reference} high={n-1} maximum={result.maxDegree} />}
    </StagePair>
    <div className="graph-controls">
      <Slider name="Graph size (vertices)" min={20} max={120} step={10} value={n} onChange={setSize} />
      <Slider name="Seed (integer)" min={1} max={40} value={seed} onChange={setSeed} />
      {model === 'er' && <Slider name="Expected mean degree (neighbours per vertex)" min={0} max={8} step={0.25} value={mean} onChange={setMean} />}
      {model === 'ws' && <>
        <Slider name="Initial ring degree (neighbours)" min={4} max={8} step={2} value={k} onChange={setDegree} />
        <Slider name="Rewiring (probability)" min={0} max={1} step={0.01} value={rewire} format={value => format(value, 2)} onChange={setRewire} />
      </>}
      {model === 'ba' && <Select name="Tail axes" value={scale} onChange={setScale} options={[[ 'linear','Linear' ],['log','Log-log']]}/>}
      {model === 'ba' && <Slider name="New edges per vertex" min={1} max={5} value={m} onChange={setNewEdges} />}
    </div>
    {ring && <>
      <p>The starting ring is 1. A full bar is {ratioLimit}. {ratioFinding(result, ring)} A single draw can differ from the usual pattern.</p>
      <ScoreBars label="Ratios to the original ring" maximum={ratioLimit}
        rows={[['Clustering', result.clustering / ring.clustering], ['Distance', result.averagePath / ring.averagePath]]
          .map(([name, ratio]) => [name, ratio, format(ratio, 4)])} />
    </>}
    {model === 'ba' && <p>The starting star has {m} links. The largest degree in this draw is {result.maxDegree}. A short tail cannot establish a power law.</p>}
    <Metrics items={[
      ['Edges in this draw', result.m], [model === 'er' ? 'Expected edges' : 'Fixed edge count', format(expected)],
      ['Observed mean degree', format(result.meanDegree)], ['Largest component share', format(result.giantFraction)],
      ['Clustering', format(result.clustering)], ['Mean distance (hops)', result.averagePath === null ? 'N/A (no edges)' : format(result.averagePath)],
      ['Reachable pairs (share)', format(result.reachableFraction, 6)],
      ...(!statisticsOnly && model === 'er' ? [['Edge probability for expected mean degree 1', format(1 / (n - 1), 4)]] : []),
    ]} />
    <p className="lab-model-note">These are synthetic, loopless simple graphs. The drawing is circular. Mean distance averages all reachable distinct pairs, with their share reported. Local clustering counts as zero below degree two. A finite draw can differ from the large-graph model.</p>
    <DataTable label="Vertex degrees" columns={['Vertex', 'Degree']} rows={graph.nodes.map(node => [node, result.degree[node]])} />
    {!statisticsOnly && (model === 'er' ? <DataTable label="Erdős–Rényi sweep" columns={['Expected mean degree', 'Mean largest share']}
      rows={sweep.map(([x, y]) => [x, format(y, 4)])} />
      : model === 'ws' ? <DataTable label="Rewiring sweep" columns={['Sample', 'Rewiring probability', 'Clustering ratio', 'Distance ratio']}
        rows={sweep.map(row => [row.index, row.p, format(row.clusteringRatio, 4), format(row.pathRatio, 4)])} />
        : <DataTable label="Degree tail" columns={['At least degree', 'Observed share', 'Poisson share']}
          rows={observed.map(([degree, value], i) => [degree, format(value, 5), format(reference[i][1], 5)])} />)}
  </LabInstrument>;
}

function ErSweep({ data, mean, share }) {
  return <PlotStage formula="Largest component" status={format(100 * share, 1) + '% in draw'}
    captionLeft="The solid line averages three draws at each step. The dotted line at one is a large-graph reference.">
    <Axes label="Largest component share against expected degree, with a dot for the selected draw" fitContainer height={235}
      xLabel="Expected mean degree" yUnit="Share" xTicks={[0, 1, 2, 4, 6, 8]} compactXTicks={[0, 1, 4, 8]}
      xDomain={[0, 8]} yTicks={[0, 0.5, 1]} yDomain={[0, 1]}>
      {(x, y, top, bottom) => <>
        <line x1={x(1)} x2={x(1)} y1={top} y2={bottom} stroke="var(--text)" strokeDasharray="3 4" />
        <ChartLines x={x} y={y} series={[{ label: 'Largest component', data }]} />
        <circle cx={x(mean)} cy={y(share)} r={5} fill="var(--chart-primary)" stroke="var(--plot)" strokeWidth={1.5} />
      </>}
    </Axes>
    <Legend items={[[ 'Three-draw mean', tones[0], 'solid' ], [ 'This draw', 'var(--chart-primary)', 'dot' ]]} />
  </PlotStage>;
}

function WsSweep({ data, rewire }) {
  const high = Math.max(1.25, ...data.map(row => Math.max(row.clusteringRatio, row.pathRatio ?? 0)));
  const current = data.find(row => Math.abs(row.p - rewire) < 1e-8);
  return <PlotStage formula="Relative to ring" status={current ? 'Sample ' + current.index : 'Between samples'}
    captionLeft="Samples 0–5 use rewiring probabilities 0, 0.01, 0.03, 0.1, 0.3 and 1. The cursor appears at sampled settings. The ratios below use the slider’s exact setting.">
    <Axes label="Clustering and distance relative to the ring at sampled rewiring settings" fitContainer height={235}
      xLabel="Rewiring sample index" yUnit="Ratio to ring" xTicks={[0, 1, 2, 3, 4, 5]} compactXTicks={[0, 1, 2, 3, 4, 5]}
      xDomain={[0, 5]} yTicks={[0, 0.5, 1]} yDomain={[0, high * 1.04]}>
      {(x, y, top, bottom) => <>
        {current && <line x1={x(current.index)} x2={x(current.index)} y1={top} y2={bottom} stroke="var(--text)" />}
        <ChartLines x={x} y={y} series={[
          { label: 'Clustering ratio', data: data.map(row => [row.index, row.clusteringRatio]) },
          { label: 'Distance ratio', data: data.map(row => [row.index, row.pathRatio]), index: 1 },
        ]} />
      </>}
    </Axes>
    <Legend items={[[ 'Clustering', tones[0], 'solid' ], [ 'Distance', tones[1], 'dashed' ]]} />
  </PlotStage>;
}

function LogTail({observed, reference, high, maximum}) {
  const log = Math.log10;
  const floor = Math.min(0.01,1/(high+1));
  // Clip at the lower plot edge instead of flattening tiny Poisson values.
  const points = data => {
    const line = [];
    for (const [degree, share] of data.slice(1)) {
      if (share < floor) {
        const [x,y] = line.at(-1);
        if (share > 0) line.push([x+(log(degree)-x)*(log(floor)-y)/(log(share)-y),log(floor)]);
        break;
      }
      line.push([log(degree),log(share)]);
    }
    return line;
  };
  return <Axes label="Degree tail on logarithmic axes" fitContainer height={235}
    xLabel="Degree threshold" yUnit="Share at or above" xTicks={[]} yTicks={[]}
    xDomain={[0,log(high)]} yDomain={[log(floor),0]}>
    {(x,y,top,bottom)=><>
      {[1,2,5,10,high].map(d=><g key={d}>
        <line className="gridline" x1={x(log(d))} x2={x(log(d))} y1={top} y2={bottom}/>
        <text x={x(log(d))} y={bottom+18} textAnchor={d===high?'end':'middle'}>{d}</text>
      </g>)}
      {[1,.1,.01].map(s=><g key={s}>
        <line className="gridline" x1={x(0)} x2={x(log(high))} y1={y(log(s))} y2={y(log(s))}/>
        <text x={x(0)-5} y={y(log(s))+4} textAnchor="end">{s}</text>
      </g>)}
      <line x1={x(log(maximum))} x2={x(log(maximum))} y1={top} y2={bottom} stroke="var(--muted)" strokeDasharray="4 4"/>
      <ChartLines x={x} y={y} series={[{label:'Observed',data:points(observed)},{label:'Poisson',data:points(reference),index:1}]}/>
      <circle cx={x(log(maximum))} cy={y(log(observed.at(-1)[1]))} r={5} fill={tones[0]}/>
    </>}
  </Axes>
}

function DegreeTail({ log, observed, reference, high, maximum }) {
  return <PlotStage formula="Degree tail" status={'Max degree ' + maximum}
    captionLeft={'The vertical line marks the maximum. The Poisson comparison uses the same mean.' + (log ? ' Equal distances on each axis show equal ratios. Zero values are omitted.' : ' Each point counts the share at or above that degree.')}>
    {log ? <LogTail {...{observed,reference,high,maximum}}/> :
    <Axes label="Degree tail for preferential attachment and comparable Poisson reference" fitContainer height={235}
      xLabel="Degree threshold" yUnit="Fraction at or above" xTicks={[0, Math.floor(high / 2), high]}
      xDomain={[0, high]} yTicks={[0, 0.5, 1]} yDomain={[0, 1]}>
      {(x, y) => <>
      <line x1={x(maximum)} x2={x(maximum)} y1={y(0)} y2={y(1)} stroke="var(--muted)" strokeDasharray="4 4" />
      <circle cx={x(maximum)} cy={y(observed.at(-1)[1])} r={5} fill={tones[0]}/>
      <ChartLines x={x} y={y} series={[
        { label: 'Observed', data: observed }, { label: 'Poisson', data: reference, index: 1 },
      ]} /></>}
    </Axes>}
    <Legend items={[[ 'Observed', tones[0], 'solid' ], [ 'Poisson', tones[1], 'dashed' ]]} />
  </PlotStage>;
}
