import React, { useMemo, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ExactValues, LabSelect, PlotLine, SeriesKey } from './LabParts.jsx';
import { diffusionProfile, methods, pressureSequences, threeGridEstimate } from './discrete-models.js';

const grids = [4, 8, 16, 32];
const sequenceChoices = [
  ['systematic', 'Systematic decrease'],
  ['equal', 'Equal reported results'],
  ['oscillatory', 'Reversing grid differences'],
];

export default function GridRefinementLab() {
  const [method, setMethod] = useState('difference');
  const study = useMemo(() => grids.map(intervals => ({ intervals, ...diffusionProfile(method, intervals) })), [method]);
  return <div className="extra-lab cfd-lab">
    <LabSelect name="Refinement method" value={method} onChange={setMethod} choices={Object.entries(methods)} />
    <p className="lab-caption">Two teaching comparisons. The upper chart recomputes a 1D steady diffusion model against a manufactured sine reference. The lower chart uses synthetic pipe-pressure outputs to illustrate three-grid extrapolation and an intended-use comparison.</p>
    <Axes label="Error against the manufactured velocity profile as the grid is refined" xLabel="Intervals (doublings)" yLabel="log₁₀ RMS error (m/s)"
      xDomain={[1.8, 5.15]} yDomain={[-4.1, -0.8]} xTicks={[2, 3, 4, 5]} compactXTicks={[2, 3, 4, 5]}
      yTicks={[-4, -3, -2, -1]} responsive>
      {(x, y) => <>
        <PlotLine name="Computed error against reference" tone="model" x={x} y={y}
          points={study.map(solution => [Math.log2(solution.intervals), Math.log10(solution.rmsError)])} />
        {study.map(solution => <circle key={solution.intervals} r="4" fill="var(--text)"
          cx={x(Math.log2(solution.intervals))} cy={y(Math.log10(solution.rmsError))} />)}
      </>}
    </Axes>
    <Metrics items={[
      ['Finest profile error', study.at(-1).rmsError.toExponential(3) + ' m/s'],
      ['Scaled algebraic imbalance', study.at(-1).residual.toExponential(2) + ' m/s'],
    ]} />
    <ExactValues label="Four-grid manufactured solution study" columns={['Intervals', 'Spacing (m)', 'RMS error (m/s)', 'Order vs prior grid']}
      rows={study.map(({ intervals, h, rmsError }, i) => [intervals, h.toFixed(5), rmsError.toExponential(4),
        i === 0 ? 'No prior grid' : Math.log2(study[i - 1].rmsError / rmsError).toFixed(3)])} />
    <PressureComparison />
  </div>;
}

function PressureComparison() {
  const [sequence, setSequence] = useState('systematic');
  const [benchmark, setBenchmark] = useState(10.2);
  const [coarse, medium, fine] = pressureSequences[sequence];
  const estimate = threeGridEstimate(coarse, medium, fine);
  const open = estimate.order !== undefined;
  const benchmarkUncertainty = 0.15;
  const tolerance = 0.20;
  const discrepancy = Math.abs(fine - benchmark);
  const comparison = open ? discrepancy + estimate.uncertainty + benchmarkUncertainty : null;
  const values = [[1, fine], [2, medium], [4, coarse]];

  return <>
    <div className="lab-controls">
      <LabSelect name="Pressure refinement sequence" value={sequence} onChange={setSequence} choices={sequenceChoices} />
      <Slider name="Teaching benchmark pressure (Pa)" min={9.8} max={10.5} step={0.025} value={benchmark}
        onChange={setBenchmark} format={value => value.toFixed(3) + ' Pa'} />
    </div>
    <p className="lab-caption">Synthetic pressure comparison at one tap span and speed. The benchmark has an illustrative ±0.15 Pa allowance. For this gauge-selection exercise the station budgets 0.20 Pa total, using a conservative sum of the discrepancy and the numerical and benchmark allowances.</p>
    <p className="cfd-status" data-warning={!open || comparison > tolerance}>{estimate.status}. {open
      ? comparison <= tolerance + 1e-12 ? 'Within the teaching tolerance.' : 'Outside the teaching tolerance.'
      : 'No numerical allowance or tolerance result from this sequence.'}</p>
    <Axes label="Synthetic three-grid pressure values and benchmark allowance" xLabel="Spacing / fine spacing" yLabel="Pressure loss (Pa)"
      xDomain={[0, 4.2]} yDomain={[9.5, 10.75]} xTicks={[0, 1, 2, 3, 4]} compactXTicks={[0, 1, 2, 3, 4]}
      yTicks={[9.5, 10, 10.5]} responsive>
      {(x, y) => <>
        <rect x={x(0)} width={x(4) - x(0)} y={y(benchmark + benchmarkUncertainty)}
          height={y(benchmark - benchmarkUncertainty) - y(benchmark + benchmarkUncertainty)} fill="var(--chart-secondary)" opacity="0.14" />
        <PlotLine name="Benchmark centre" x={x} y={y} points={[[0, benchmark], [4, benchmark]]} />
        {open && <>
          <PlotLine name="Richardson curve" tone="model" x={x} y={y} points={Array.from({ length: 41 }, (_, i) => {
            const spacing = i / 10;
            return [spacing, estimate.extrapolated + (fine - estimate.extrapolated) * spacing ** estimate.order];
          })} />
          <path d={'M' + (x(1) - 4) + ',' + y(fine - estimate.uncertainty) + 'h8 M' + x(1) + ',' + y(fine - estimate.uncertainty)
            + 'V' + y(fine + estimate.uncertainty) + 'm-4,0h8'} fill="none" stroke="var(--chart-warning)" strokeWidth="2" />
        </>}
        {values.map(([spacing, value]) => <circle data-reading={'Pressure at spacing ' + spacing} key={spacing}
          cx={x(spacing)} cy={y(value)} r="5" fill="var(--chart-blue)" stroke="var(--plot)" strokeWidth="1" />)}
      </>}
    </Axes>
    <SeriesKey entries={ [['Teaching benchmark ±0.15 Pa', 'reference'], ...(open ? [['Richardson fit', 'model']] : [])] } />
    <Metrics items={[
      ['Fine-grid discrepancy', discrepancy.toFixed(3) + ' Pa'],
      ...(open ? [
        ['Observed order', estimate.order.toFixed(3)],
        ['Extrapolated pressure', estimate.extrapolated.toFixed(3) + ' Pa'],
        ['Fine-grid convergence index', estimate.gci.toFixed(4) + '%'],
        ['Gauge-selection comparison', comparison.toFixed(3) + ' Pa of 0.200 Pa'],
      ] : []),
    ]} />
    <ExactValues label="Synthetic pressure comparison values" columns={['Quantity', 'Value (Pa)']}
      rows={[
        ['Coarse-grid pressure', coarse.toFixed(3)],
        ['Medium-grid pressure', medium.toFixed(3)],
        ['Fine-grid pressure', fine.toFixed(3)],
        ['Teaching benchmark', benchmark.toFixed(3)],
        ['Benchmark allowance', benchmarkUncertainty.toFixed(3)],
        ...(open ? [['Estimated numerical allowance', estimate.uncertainty.toFixed(4)]] : []),
      ]} />
  </>;
}
