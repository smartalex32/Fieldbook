import React, { useMemo, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { degrees, format } from './graph-core.js';
import { orderParameter, processFixtures, processModes, processSeries } from './process-model.js';
import { ChartLines, DataTable, GraphView, Select, Toggle } from './lab-kit.jsx';

const steps = 24;
const sirLabels = ['Susceptible', 'Infectious', 'Recovered'];
const sirShapes = [0, 2, 1];
const percent = value => `${Math.round(value * 100)}%`;
const stateCount = (values, state) => values.filter(value => value === state).length;
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const spread = values => Math.max(...values) - Math.min(...values);

const notes = {
  walk: 'A walker moves uniformly among neighbours on a fixed undirected graph. A lazy step holds half the probability at its current vertex. The table shows the undirected degree-based stationary weights.',
  consensus: 'Synchronous averaging moves each reading by half the sum of neighbour differences divided by maximum degree. The time axis counts updates.',
  sir: 'A seeded synchronous run on a static graph. Each infectious neighbour attempts transmission once per step. Infectious vertices recover with probability 35% per step. New infections start transmitting on the next step.',
  cascade: 'Activation is synchronous and permanent. The initial active vertex is A. A vertex adopts when its fraction of active neighbours meets the threshold.',
  synchrony: 'Each update is a 0.1 second Euler step for the Kuramoto phase equations. Natural frequencies range upward from 0.60 radians/second in steps of 0.06. The order parameter tracks phase alignment at each instant.',
};

export default function Process({ initialMode = 'walk', initialFixture = 'mesh' }) {
  const [mode, setMode] = useState(initialMode);
  const [id, setFixture] = useState(initialFixture);
  const [step, setStep] = useState(0);
  const [lazy, setLazy] = useState(false);
  const [infection, setInfection] = useState(0.45);
  const [seed, setSeed] = useState(4);
  const [threshold, setThreshold] = useState(0.5);
  const [coupling, setCoupling] = useState(1);
  const fixture = processFixtures.find(entry => entry.id === id);
  const { history, stationary, stepSeconds } = useMemo(
    () => processSeries({ fixture, mode, lazy, infection, seed, threshold, coupling, steps }),
    [fixture, mode, lazy, infection, seed, threshold, coupling],
  );
  const values = history[step];
  const degree = Object.values(degrees(fixture)).map(entry => entry.total);
  const degreeMomentRatio = degree.reduce((sum, k) => sum + k * k, 0) / degree.reduce((sum, k) => sum + k, 0);
  const graphGroups = Object.fromEntries(fixture.nodes.map((node, i) => [node,
    mode === 'sir' ? sirShapes[values[i]] : mode === 'cascade' ? values[i] : undefined]));
  const graphLabels = Object.fromEntries(fixture.nodes.map((node, i) => [node,
    mode === 'sir' ? `${node} ${sirLabels[values[i]][0]}` : mode === 'cascade' ? `${node}${values[i] ? ' ✓' : ''}` : node]));
  const stateLabel = {
    walk: 'Probability', consensus: 'Reading (°C)', sir: 'State', cascade: 'Status', synchrony: 'Phase (radians)',
  }[mode];
  const viewValue = value => mode === 'sir' ? sirLabels[value] : mode === 'cascade' ? (value ? 'Active' : 'Waiting') : format(value, 4);
  const series = processReadouts(mode, history, stationary);

  return <div className="graph-lab">
    <div className="graph-controls">
      <Select name="Process" value={mode} onChange={value => { setStep(0); setMode(value); }} options={Object.entries(processModes)} />
      <Select name="Fixture" value={id} onChange={value => { setStep(0); setFixture(value); }}
        options={processFixtures.map(entry => [entry.id, entry.name])} />
      <Slider name="Time step (updates)" min={0} max={steps} value={step} onChange={setStep} />
      {mode === 'walk' && <Toggle checked={lazy} onChange={setLazy}>Lazy walk</Toggle>}
      {mode === 'sir' && <>
        <Slider name="Infection chance (per neighbour per step)" min={0} max={1} step={0.05} value={infection} format={percent} onChange={setInfection} />
        <Slider name="Seed (integer)" min={1} max={30} value={seed} onChange={setSeed} />
      </>}
      {mode === 'cascade' && <Slider name="Adoption threshold (neighbour share)" min={0} max={1} step={0.05} value={threshold} format={percent} onChange={setThreshold} />}
      {mode === 'synchrony' && <Slider name="Coupling (radians/second)" min={0} max={4} step={0.1} value={coupling} onChange={setCoupling} />}
    </div>
    <GraphView label={`${fixture.name} at step ${step}. Vertex readings are available in the table.`}
      nodes={fixture.nodes} positions={fixture.positions} edges={fixture.edges} group={graphGroups} marks={graphLabels} />
    {mode === 'sir' && <p>Circles S: susceptible. Diamonds I: infectious. Squares R: recovered.</p>}
    {mode === 'cascade' && <p>Square and check mark: active. Circle: waiting.</p>}
    <ProcessPlot series={series} step={step} />
    <Metrics items={[
      ...series.map(({ label, data }) => [label, format(data[step][1], 4)]),
      ...(mode === 'sir' ? [[ 'Ever infected (vertices)', values.length - stateCount(values, 0) ],
        ['Degree moment ratio', format(degreeMomentRatio)]] : []),
      ...(mode === 'synchrony' ? [['Elapsed time (seconds)', format(step * stepSeconds)]] : []),
    ]} />
    <p className="lab-model-note">{notes[mode]}</p>
    <DataTable label="Vertex values at this step" columns={['Vertex', stateLabel, ...(mode === 'walk' ? ['Stationary weight'] : [])]}
      rows={fixture.nodes.map((node, i) => [node, viewValue(values[i]), ...(mode === 'walk' ? [format(stationary[i], 4)] : [])])} />
    <DataTable label="Process history" columns={['Step', ...series.map(entry => entry.label)]}
      rows={history.map((_, t) => [t, ...series.map(entry => format(entry.data[t][1], 5))])} />
  </div>;
}

function processReadouts(mode, history, stationary) {
  const make = (label, read, index = 0) => ({ label, index, data: history.map((values, t) => [t, read(values)]) });
  if (mode === 'sir') return sirLabels.map((label, i) => make(`${label} (vertices)`, values => stateCount(values, i), i));
  if (mode === 'cascade') return [make('Active vertices', values => stateCount(values, 1))];
  if (mode === 'consensus') return [make('Spread (°C)', spread), make('Mean (°C)', mean, 1)];
  if (mode === 'synchrony') return [make('Order parameter', orderParameter)];
  return [
    make('Distance from stationarity', values => values.reduce((sum, value, i) => sum + Math.abs(value - stationary[i]), 0) / 2),
    make('Probability at A', values => values[0], 1),
    make('Probability sum', values => values.reduce((sum, value) => sum + value, 0), 2),
  ];
}

function ProcessPlot({ series, step }) {
  const top = Math.max(1, Math.ceil(Math.max(...series.flatMap(entry => entry.data.map(([, value]) => value))) / 0.5) * 0.5);
  return <>
    <Axes label={`Step history for ${series.map(entry => entry.label).join(', ')}`} responsive
      xLabel="Time step" yLabel="Readout" xTicks={[0, 6, 12, 18, 24]} xDomain={[0, steps]}
      yTicks={[0, top / 2, top]} yDomain={[0, top * 1.05]}>
      {(x, y, plotTop, plotBottom) => <>
        <line x1={x(step)} x2={x(step)} y1={plotTop} y2={plotBottom} stroke="var(--muted)" strokeWidth={1} />
        <ChartLines series={series} x={x} y={y} />
      </>}
    </Axes>
    <p>{series.map((entry, i) => `${['Solid', 'Dashed', 'Dotted'][i]}: ${entry.label}`).join('. ')}.</p>
  </>;
}
