import React, { useMemo, useRef, useState } from 'react';
import { LabInstrument, PlotStage, StagePair, PlaybackBar, usePlayback } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { degrees, format } from './graph-core.js';
import { Arrow, HaloLabel } from '../../../components/lab/FigureKit.jsx';
import { clockPosition, splitMesh, meanPhaseArrow, orderParameter, processFixtures, processModes, processSeries } from './process-model.js';
import { ChartLines, DataTable, GraphView, Select, Toggle, tones } from './lab-kit.jsx';

const steps = 24;
const sirLabels = ['Susceptible', 'Infectious', 'Recovered'];
const keys = {
  walk: 'A full ring represents probability one. The table compares each vertex with its stationary weight.',
  consensus: 'Each ring runs from 10 to 14 °C. Watch the readings approach their common mean.',
  sir: 'Circles are susceptible, squares are infectious and diamonds are recovered. Letters identify vertices.',
  cascade: 'Squares are active and circles are waiting. Count active neighbours before advancing one step.',
  synchrony: 'Each dot marks a phase in radians from 0 up to 2π, anticlockwise from the right. The large circle puts them on one clock. Its arrow is their average.',
};
const percent = value => `${Math.round(value * 100)}%`;
const stateCount = (values, state) => values.filter(value => value === state).length;
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const spread = values => Math.max(...values) - Math.min(...values);

const notes = {
  walk: 'A walker moves uniformly among neighbours on a fixed undirected graph. A lazy step holds half the probability at its current vertex. Distance from stationarity is the share of probability that would have to move to match the stationary weights. Zero means it has settled.',
  consensus: 'Synchronous averaging moves each reading by half the sum of neighbour differences divided by maximum degree. The time axis counts updates.',
  sir: 'A repeatable teaching example on a fixed graph. All updates use the previous step. Each infectious neighbour attempts transmission once per step. The slider gives the chance for one attempt. Transmissibility counts the chance over the whole infectious period. Infectious vertices recover with probability 35% per step. New infections start transmitting on the next step.',
  cascade: 'Activation is synchronous and permanent. The initial active vertex is A. A vertex adopts when its fraction of active neighbours meets the threshold.',
  synchrony: 'Each update is a 0.1 second Euler step for the Kuramoto phase equations. Starting phases are 1.55 radians apart. Natural frequencies range upward from 0.60 radians/second in steps of 0.06. The order parameter tracks phase alignment at each instant.',
};

export default function Process({ initialMode = 'walk', initialFixture = 'mesh' }) {
  const mode = initialMode;
  const [id, setFixture] = useState(initialFixture);
  const [step, setStep] = useState(1);
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  function seek(nextStep) {
    setPlaying(false);
    elapsed.current = 0;
    setStep(nextStep);
  }
  usePlayback({ playing, onTick: seconds => {
    elapsed.current += seconds;
    if (elapsed.current < 0.5) return;
    elapsed.current -= 0.5;
    if (step + 1 >= steps) seek(steps);
    else setStep(step + 1);
  } });
  const [lazy, setLazy] = useState(false);
  const [infection, setInfection] = useState(0.45);
  const [seed, setSeed] = useState(4);
  const [threshold, setThreshold] = useState(0.5);
  const [coupling, setCoupling] = useState(1);
  const [linked, setLinked] = useState(true);
  const mesh = mode === 'consensus' && id === 'mesh';
  const fixture = mesh && !linked ? splitMesh : processFixtures.find(entry => entry.id === id);
  const { history, stationary, stepSeconds } = useMemo(
    () => processSeries({ fixture, mode, lazy, infection, seed, threshold, coupling, steps }),
    [fixture, mode, lazy, infection, seed, threshold, coupling],
  );
  const values = history[step];
  const degree = Object.values(degrees(fixture)).map(entry => entry.total);
  const degreeMomentRatio = degree.reduce((sum, k) => sum + k * k, 0) / degree.reduce((sum, k) => sum + k, 0);
  const discrete = mode === 'sir' || mode === 'cascade';
  const byVertex = Object.fromEntries(fixture.nodes.map((node, i) => [node, values[i]]));
  const stateLabel = {
    walk: 'Probability', consensus: 'Reading (°C)', sir: 'State', cascade: 'Status', synchrony: 'Phase (radians)',
  }[mode];
  const viewValue = value => mode === 'sir' ? sirLabels[value] : mode === 'cascade' ? (value ? 'Active' : 'Waiting') : format(mode === 'synchrony' ? clockPosition(value) : value, 4);
  const series = processReadouts(mode, history, stationary);

  return <LabInstrument className="graph-lab">
    <StagePair>
      <PlotStage formula={mode === 'sir' ? 'SIR' : processModes[mode]} status={'Step ' + step + ' / ' + steps}
        captionLeft={fixture === splitMesh ? 'Rings run from 10 to 14 °C. Each half now approaches its own mean.' : keys[mode]}>
        <GraphView label={`${fixture.name} at step ${step}. Vertex readings are available in the table.`}
          nodes={fixture.nodes} positions={fixture.positions} edges={fixture.edges}
          group={discrete ? byVertex : {}} overlay={node => discrete ? null : <Reading mode={mode} value={byVertex[node]} />} />
        {mode === 'synchrony' && <PhaseClock values={values} />}
      </PlotStage>
      <PlotStage formula="History" status={mode === 'synchrony' ? format(step * stepSeconds) + ' s' : 'Step ' + step}
        captionLeft="Hollow markers show the start. Filled dots and the network show the selected step.">
        <div><ProcessPlot series={series} step={step} mode={mode} count={values.length} /></div>
      </PlotStage>
    </StagePair>
    <PlaybackBar playing={playing} onTogglePlay={() => {
      if (step === steps) setStep(0);
      setPlaying(!playing);
    }} onStep={() => seek(step === steps ? 0 : step + 1)} onReset={() => seek(0)} readout={`Step ${step} of ${steps}`} />
    <div className="graph-controls" onChangeCapture={() => setPlaying(false)}>
      <Select name="Network" value={id} onChange={value => { seek(step); setFixture(value); }}
        options={processFixtures.map(entry => [entry.id, entry.name.split(' (')[0]])} />
      <Slider name="Time step (updates)" min={0} max={steps} value={step} onChange={seek} />
      {mesh && <Toggle checked={linked} onChange={setLinked}>Keep link D–E</Toggle>}
      {mode === 'walk' && <Toggle checked={lazy} onChange={setLazy}>Lazy walk</Toggle>}
      {mode === 'sir' && <>
        <Slider name="Infection chance (per neighbour per step)" min={0} max={1} step={0.05} value={infection} format={percent} onChange={setInfection} />
        <Slider name="Seed (integer)" min={1} max={30} value={seed} onChange={setSeed} />
      </>}
      {mode === 'cascade' && <Slider name="Adoption threshold (neighbour share)" min={0} max={1} step={0.05} value={threshold} format={percent} onChange={setThreshold} />}
      {mode === 'synchrony' && <Slider name="Coupling (radians/second)" min={0} max={4} step={0.1} value={coupling} onChange={setCoupling} />}
    </div>
    <p aria-live="polite">{mode === 'walk' ? 'At this step the probabilities in vertex order are ' + values.map(value => format(value, 4)).join(', ') + '.' :
      mode === 'consensus' ? 'A started at 10 °C and now reads ' + format(values[0], 3) + ' °C. The mean stays at ' + format(mean(values), 3) + ' °C.' :
      mode === 'sir' ? stateCount(values, 1) + ' infectious now. ' + (values.length - stateCount(values, 0)) + ' reached since the start.' :
      mode === 'cascade' ? 'Starting with A, the active set now contains ' + fixture.nodes.filter((_,i)=>values[i]).join(', ') + '.' :
      'The average arrow had length ' + format(orderParameter(history[0]), 5) + ' at the start. Its length now is ' + format(orderParameter(values), 5) + '.'}</p>
    <Metrics items={[
      ...series.map(({ label, data }) => [label, format(data[step][1], 5)]),
      ...(mode === 'walk' ? [['Probability sum',format(values.reduce((a,b)=>a+b,0),5)]] : []),
      ...(mesh ? [['A to D mean (°C)',format(mean(values.slice(0,4)),4)],['E to H mean (°C)',format(mean(values.slice(4)),4)]] : []),
      ...(mode === 'sir' ? [[ 'Ever infected (vertices)', values.length - stateCount(values, 0) ],
        ['Degree moment ratio', format(degreeMomentRatio)]] : []),
      ...(mode === 'synchrony' ? [['Elapsed time (seconds)', format(step * stepSeconds)]] : []),
    ]} />
    <p className="lab-model-note">{notes[mode]} {mode === 'walk' && (id === 'path'
      ? lazy ? 'On this path the lazy walk approaches zero distance.' : 'On this path the ordinary walk stays 0.5 away from step 2.'
      : 'On the mesh the distance falls to ' + format(series[0].data.at(-1)[1],3) + ' by step 24.')}</p>
    <DataTable label="Vertex values at this step" columns={['Vertex', 'Start', stateLabel, ...(mode === 'walk' ? ['Stationary weight'] : [])]}
      rows={fixture.nodes.map((node, i) => [node, viewValue(history[0][i]), viewValue(values[i]), ...(mode === 'walk' ? [format(stationary[i], 4)] : [])])} />
    <DataTable label="Process history" columns={['Step', ...series.map(entry => entry.label)]}
      rows={history.map((_, t) => [t, ...series.map(entry => format(entry.data[t][1], 5))])} />
  </LabInstrument>;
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
  ];
}

function PhaseClock({ values }) {
  const mean = meanPhaseArrow(values);
  const radius = 83;
  return <svg className="graph-view" viewBox="0 0 400 215" role="img"
    aria-label={'Combined phases. Mean arrow length ' + format(mean.length, 5)}>
    <g transform="translate(112 107)">
      <circle r={radius} stroke="var(--muted)" fill="none" strokeDasharray="4 3" />
      {values.map((phase, i) => <circle key={i} cx={radius * Math.cos(phase)} cy={-radius * Math.sin(phase)}
        r={6} fill={tones[0]} stroke="var(--plot)" strokeWidth={1.5} />)}
      <circle r={2} fill="var(--text)" />
      <Arrow x1={0} y1={0} x2={radius * mean.x} y2={-radius * mean.y} width={3}
        color="var(--chart-primary)" head={Math.min(11, radius * mean.length * 0.65)} />
    </g>
    <HaloLabel x={298} y={96} size={17}>Mean length</HaloLabel>
    <HaloLabel x={298} y={126} size={19}>{format(mean.length, 5)}</HaloLabel>
  </svg>;
}

function Reading({ mode, value }) {
  if (mode === 'synchrony') {
    return <>
      <circle r={33} fill="none" stroke="var(--chart-axis)" strokeWidth={2} />
      <circle cx={33 * Math.cos(value)} cy={-33 * Math.sin(value)} r={7} fill={tones[0]} stroke="var(--plot)" strokeWidth={2} />
    </>;
  }
  const fraction = mode === 'walk' ? value : (value - 10) / 4;
  return <>
    <circle r={31} fill="none" stroke="var(--lab-track)" strokeWidth={7} />
    <circle r={31} fill="none" stroke={tones[0]} strokeWidth={7} pathLength={1}
      strokeDasharray={`${fraction} 1`} transform="rotate(-90)" />
  </>;
}

function ProcessPlot({ series, step, mode, count }) {
  const unit = { walk: 'Probability / distance', consensus: 'Temperature (°C)', sir: 'Vertices', cascade: 'Vertices', synchrony: 'Order parameter' }[mode];
  const top = ({ consensus: 14, cascade: count, sir: count, walk: 1, synchrony: 1 })[mode];
  return <>
    <Axes label={`Step history for ${series.map(entry => entry.label).join(', ')}`} fitContainer height={222}
      xLabel="Time step" yUnit={unit} xTicks={[0, 6, 12, 18, 24]} xDomain={[-0.7, steps + 0.7]}
      yTicks={[0, top / 2, top]} yDomain={[-top * 0.06, top * 1.06]}>
      {(x, y, plotTop, plotBottom) => <>
        <line x1={x(step)} x2={x(step)} y1={plotTop} y2={plotBottom} stroke="var(--muted)" strokeWidth={1} />
        <ChartLines series={series} x={x} y={y} />
        {series.map(({ label, index, data }) => <circle key={label} cx={x(0)} cy={y(data[0][1])}
          r={6} fill="none" stroke={tones[index]} strokeOpacity={0.6} strokeWidth={2} />)}
        {series.map(({ label, index, data }) => <circle key={label} cx={x(step)} cy={y(data[step][1])}
          r={4} fill={tones[index]} stroke="var(--plot)" strokeWidth={1.5} />)}
      </>}
    </Axes>
    <Legend items={series.map(({ label, index }) => [label, tones[index], ['solid', 'dashed', 'dotted'][index]])} />
  </>;
}
