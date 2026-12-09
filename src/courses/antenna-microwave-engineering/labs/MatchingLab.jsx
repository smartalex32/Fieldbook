import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { C, abs, add, div, sub } from './complex.js';
import {
  fractionalBandwidth, gammaOf, impedanceOf, lSection, lSectionGamma, matchTrajectory, returnLossDb, rotateToward, singleStub, stubGamma, vswrOf,
} from './matching-models.js';
import { DataDisclosure, Line, SelectControl, SmithChart, dbText, fixed } from './plots.jsx';

const topologies = [
  ['shunt-first', 'L-section: shunt element at the load, then series'],
  ['series-first', 'L-section: series element at the load, then shunt'],
  ['stub', 'Single shunt open-circuit stub on a line'],
];
const sweepRatios = Array.from({ length: 101 }, (_, i) => 0.5 + i * 0.01);
const z0 = 50;

function elementText(reactance, f0Ghz, series) {
  if (!Number.isFinite(reactance) || Math.abs(reactance) < 1e-9) return 'none';
  if (series) {
    return reactance > 0 ? 'Series L = ' + fixed(reactance / (2 * Math.PI * f0Ghz * 1e9) * 1e9, 2) + ' nH'
      : 'Series C = ' + fixed(-1 / (2 * Math.PI * f0Ghz * 1e9 * reactance) * 1e12, 2) + ' pF';
  }
  return reactance > 0 ? 'Shunt C = ' + fixed(reactance / (2 * Math.PI * f0Ghz * 1e9) * 1e12, 2) + ' pF'
    : 'Shunt L = ' + fixed(-1 / (2 * Math.PI * f0Ghz * 1e9 * reactance) * 1e9, 2) + ' nH';
}

export default function MatchingLab({ initialResistance = 100, initialReactance = 0, initialTopology = 'shunt-first' }) {
  const [resistance, setResistance] = useState(initialResistance);
  const [reactance, setReactance] = useState(initialReactance);
  const [topology, setTopology] = useState(initialTopology);
  const [branch, setBranch] = useState('a');
  const [f0, setF0] = useState(2.5);

  const model = useMemo(() => {
    const load = C(resistance, reactance);
    const loadGamma = gammaOf(load, z0);
    if (topology === 'stub') {
      const solutions = singleStub({ resistance, reactance });
      const pick = solutions[branch === 'a' ? 0 : 1] ?? solutions[0];
      const gammaAt = ratio => stubGamma({ resistance, reactance, ...pick, ratio });
      // The load moves toward the source along its constant-|Gamma| circle, then the stub adds susceptance at the node.
      const theta = 2 * Math.PI * pick.distance;
      const lineArc = Array.from({ length: 41 }, (_, i) => rotateToward(loadGamma, theta * i / 40));
      const node = lineArc[40];
      const nodeAdmittance = div(sub(C(1), node), add(C(1), node));
      const stubArc = Array.from({ length: 41 }, (_, i) => {
        const y = add(nodeAdmittance, C(0, -pick.susceptance * i / 40));
        return div(sub(C(1), y), add(C(1), y));
      });
      return {
        feasible: true, pick, gammaAt, loadGamma, lineArc, stubArc, node,
        elements: ['Line to stub: d = ' + fixed(pick.distance, 4) + ' λ', 'Open stub: l = ' + fixed(pick.stubLength, 4) + ' λ'],
        q: null,
      };
    }
    const design = lSection({ resistance, reactance, topology, branch: branch === 'a' ? 'low-pass' : 'high-pass' });
    if (!design.feasible) return { feasible: false, loadGamma };
    const gammaAt = ratio => lSectionGamma({ resistance, reactance, topology, seriesX: design.seriesX, shuntB: design.shuntB, ratio });
    const trajectory = matchTrajectory({ resistance, reactance, topology, seriesX: design.seriesX, shuntB: design.shuntB });
    return {
      feasible: true, gammaAt, loadGamma, design, trajectory, node: trajectory.node,
      elements: topology === 'shunt-first'
        ? [elementText(design.shuntB, f0, false), elementText(design.seriesX, f0, true)]
        : [elementText(design.seriesX, f0, true), elementText(design.shuntB, f0, false)],
      q: design.q,
    };
  }, [resistance, reactance, topology, branch, f0]);

  const forbidden = topology === 'shunt-first' ? 'The load conductance is above 1/Z₀, so a shunt element at the load cannot start this match. Switch to the series-first topology.'
    : 'The load resistance is above Z₀, so a series element at the load cannot start this match. Switch to the shunt-first topology.';
  const atF0 = model.feasible ? model.gammaAt(1) : model.loadGamma;
  const sweep = model.feasible ? sweepRatios.map(ratio => [ratio, Math.max(-40, 20 * Math.log10(Math.max(abs(model.gammaAt(ratio)), 1e-4)))]) : [];
  const bandwidth = model.feasible ? fractionalBandwidth(model.gammaAt) : null;
  const bandwidthText = !model.feasible ? '—' : bandwidth === null ? 'None at f₀'
    : (bandwidth.clipped ? '≥ ' : '') + fixed(100 * bandwidth.width, 0) + ' % of f₀';
  const branchOptions = topology === 'stub'
    ? [['a', 'Solution 1: shorter line d'], ['b', 'Solution 2: longer line d']]
    : [['a', 'Positive intermediate reactance or susceptance'], ['b', 'Negative intermediate reactance or susceptance']];
  const traces = !model.feasible ? [] : topology === 'stub'
    ? [{ id: 'line', points: model.lineArc, tone: color.lime }, { id: 'stub', points: model.stubArc, tone: color.blue, dash: '6 4' }]
    : [{ id: 'first', points: model.trajectory.first, tone: color.lime }, { id: 'second', points: model.trajectory.second, tone: color.blue, dash: '6 4' }];
  const markers = [
    { id: 'load', point: model.loadGamma, shape: 'circle', tone: color.lime, text: 'Load' },
    ...(model.feasible ? [{ id: 'node', point: model.node, shape: 'diamond', tone: color.amber, text: 'Node' }] : []),
    { id: 'centre', point: [0, 0], shape: 'square', tone: color.teal, text: 'Match' },
  ];
  const complexText = ([re, im]) => fixed(re, 3) + (im >= 0 ? ' + ' : ' − ') + fixed(Math.abs(im), 3) + 'j';
  const nodeRow = (label, gamma) => {
    if (!gamma) return [label, '—', '—', '—'];
    const z = impedanceOf(gamma, 1);
    return [label, complexText(z), complexText(div(C(1), z)), complexText(gamma)];
  };

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <Slider name="Load resistance RL" min={10} max={200} step={5} value={resistance} format={v => v + ' Ω'} onChange={setResistance} />
      <Slider name="Load reactance XL" min={-100} max={100} step={5} value={reactance} format={v => (v >= 0 ? '+' : '−') + Math.abs(v) + ' Ω'} onChange={setReactance} />
      <SelectControl label="Matching topology" value={topology} onChange={setTopology} options={topologies} />
      <SelectControl label="Solution" value={branch} onChange={setBranch} options={branchOptions} />
      <Slider name="Design frequency f₀" min={1} max={6} step={0.5} value={f0} format={v => fixed(v, 1) + ' GHz'} onChange={setF0} />
    </div>
    {!model.feasible && <p className="lab-status" role="status">{'Forbidden region for this topology. ' + forbidden}</p>}
    <Metrics items={[
      ['Element 1 (next to load)', model.feasible ? model.elements[0] : '—'],
      ['Element 2', model.feasible ? model.elements[1] : '—'],
      ['Matched |S11| at f₀', model.feasible ? dbText(20 * Math.log10(Math.max(abs(atF0), 1e-9)), 1) : dbText(20 * Math.log10(abs(model.loadGamma)), 1) + ' (unmatched)'],
      ['−10 dB bandwidth', bandwidthText],
      ['L-section transformation Q', model.feasible && model.q !== null ? fixed(model.q, 2) : '—'],
    ]} />
    <Legend items={[['First step (solid)', color.lime], ['Second step (dashed)', color.blue], ['Impedance grid; admittance grid (faint dotted)', color.muted]]} />
    <SmithChart label={'Smith chart. The load, at normalised impedance ' + fixed(resistance / z0, 2) + ' ' + (reactance >= 0 ? 'plus ' : 'minus ') + fixed(Math.abs(reactance) / z0, 2) + ' j. ' + (model.feasible ? 'The two steps terminate at the centre.' : 'This topology cannot match the selected load.')}
      traces={traces} markers={markers} />
    <Axes responsive label="Reflection magnitude in dB against frequency relative to the design frequency"
      xLabel="Frequency f / f₀" yLabel="|S11| (dB)" xDomain={[0.5, 1.5]} yDomain={[-40, 0]}
      xTicks={[0.5, 0.75, 1, 1.25, 1.5]} compactXTicks={[0.5, 1, 1.5]} yTicks={[-40, -30, -20, -10, 0]}>
      {(x, y) => <>
        {sweep.length > 0 && <Line points={sweep} map={([r, v]) => [x(r), y(v)]} tone={color.lime} />}
        <line x1={x(0.5)} x2={x(1.5)} y1={y(-10)} y2={y(-10)} stroke={color.amber} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      </>}
    </Axes>
    <p className="lab-caption">Lossless elements and a fixed 50 Ω reference. The load resistance and reactance are held constant as frequency changes, which is a simplification for a real antenna.
      Lumped reactances scale with frequency and line lengths scale with electrical length. The dashed horizontal line is the −10 dB bandwidth threshold.</p>
    <DataDisclosure caption="Matching trajectory" columns={['Point', 'Normalised z', 'Normalised y', 'Complex Γ']}
      rows={[nodeRow('Load', model.loadGamma), nodeRow('After element 1', model.node), nodeRow('Input at f₀', model.feasible ? atF0 : null)]} />
    <DataDisclosure summary="Inspect the frequency sweep" caption="Reflection across the frequency sweep" columns={['f / f₀', '|Γ|', 'Return loss', 'VSWR']}
      rows={[0.5, 0.75, 0.9, 1, 1.1, 1.25, 1.5].map(r => {
        if (!model.feasible) return [r, '—', '—', '—'];
        const magnitude = abs(model.gammaAt(r));
        const vswr = vswrOf(magnitude);
        return [r, fixed(magnitude, 4), dbText(returnLossDb(magnitude), 1), Number.isFinite(vswr) ? fixed(vswr, 3) : '∞'];
      })} />
  </div>;
}
