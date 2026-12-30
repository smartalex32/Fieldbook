import React, { useMemo, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  CfdLab, Chart, LogChart, Controls, DualStage, ExactValues, LabSelect, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink,
} from './LabParts.jsx';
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
  const observed = Math.log2(study.at(-2).rmsError / study.at(-1).rmsError);
  // A parallel second-order guide offset half a decade below the coarsest point.
  const guideStart = Math.log10(study[0].rmsError) - 0.5;
  return <CfdLab>
    <PlotStage formula="Halve spacing → error ÷ 2ᵖ" status={'OBSERVED p ≈ ' + observed.toFixed(2)} tone={Math.abs(observed - 2) < 0.15 ? 'success' : 'signal'}>
      <LogChart label="Error against the manufactured velocity profile as the grid is refined" xLabel="Intervals" yLabel="RMS error (m/s)"
        xDomain={[1.8, 5.15]} yDomain={[-4.1, -0.8]} xTicks={grids.map(n=>[Math.log2(n),n])} yTicks={[-4,-3,-2,-1].map(n=>[n,(10**n).toFixed(-n)])}>
        {(x, y) => <>
          <PlotLine name="Second-order guide" tone="limit" x={x} y={y} width={1.8}
            points={[[2, guideStart], [5, guideStart - 2 * 3 * Math.log10(2)]]} />
          <PlotLine name="Computed error against reference" tone="model" x={x} y={y}
            points={study.map(solution => [Math.log2(solution.intervals), Math.log10(solution.rmsError)])} />
          {study.map(solution => <circle key={solution.intervals} r="5" fill="var(--text)" stroke={ink.plot} strokeWidth="2"
            cx={x(Math.log2(solution.intervals))} cy={y(Math.log10(solution.rmsError))} />)}
        </>}
      </LogChart>
      <SeriesKey entries={[['Computed RMS error', 'model'], ['Second-order slope · error ÷4 per halving', 'limit']]} />
    </PlotStage>
    <Controls>
      <LabSelect name="Refinement method" value={method} onChange={setMethod} choices={Object.entries(methods)} />
    </Controls>
    <Metrics items={[
      ['Finest profile error', study.at(-1).rmsError.toExponential(3) + ' m/s'],
      ['Scaled algebraic imbalance', study.at(-1).residual.toExponential(2) + ' m/s'],
    ]} />
    <p className="lab-caption">On the upper graph, each horizontal step doubles the intervals. Each vertical step multiplies error by ten. The upper chart recomputes a 1D steady diffusion model against a manufactured sine reference. The lower charts use synthetic pipe-pressure outputs to illustrate three-grid extrapolation and an intended-use comparison.</p>
    <ExactValues label="Four-grid manufactured solution study" columns={['Intervals', 'Spacing (m)', 'RMS error (m/s)', 'Order vs prior grid']}
      rows={study.map(({ intervals, h, rmsError }, i) => [intervals, h.toFixed(5), rmsError.toExponential(4),
        i === 0 ? 'No prior grid' : Math.log2(study[i - 1].rmsError / rmsError).toFixed(3)])} />
    <PressureComparison />
  </CfdLab>;
}

/** Three nested meshes with their reported pressures and the differences between them. */
function MeshBench({ values }) {
  const meshes = [['Coarse', 4, values[0]], ['Medium', 8, values[1]], ['Fine', 16, values[2]]];
  const size = 96;
  const top = 44;
  const differences = [values[0] - values[1], values[1] - values[2]];
  return <Schematic height={236} label={'Coarse, medium and fine meshes of the same pipe section with their reported loss values ' + values.map(v => v.toFixed(3)).join(', ') + ' pascals'}>
    {meshes.map(([name, count, value], index) => {
      const left = 18 + index * 130;
      const step = size / count;
      return <g key={name}>
        <Tag x={left + size / 2} y={top - 14}>{name}</Tag>
        <rect x={left} y={top} width={size} height={size} fill={ink.fluid} fillOpacity="0.06" stroke={ink.text} strokeWidth="1.6" />
        <path d={Array.from({ length: count - 1 }, (_, i) => `M${left + step * (i + 1)} ${top}v${size}M${left} ${top + step * (i + 1)}h${size}`).join('')}
          stroke={ink.wall} strokeWidth="0.9" />
        <Tag x={left + size / 2} y={top + size + 22} size={14} mono>{value.toFixed(3) + ' Pa'}</Tag>
        <Tag x={left + size / 2} y={top + size + 40} size={13} mono fill={ink.muted}>{'h = ' + (count === 16 ? '1' : 16 / count) + '×'}</Tag>
      </g>;
    })}
    <Tag x={200} y={206} size={13} mono
      fill={Math.sign(differences[0]) !== Math.sign(differences[1]) ? ink.suction : ink.limit}>
      {'Changes ' + differences.map(d => (d > 0 ? '−' : d < 0 ? '+' : '±') + Math.abs(d).toFixed(3)).join(' then ')}
    </Tag>
    <Tag x={200} y={228} size={13} fill={ink.muted}>Each mesh halves the previous spacing</Tag>
  </Schematic>;
}

function AllowanceBar({ discrepancy, numerical, benchmark, tolerance }) {
  const total = discrepancy + numerical + benchmark;
  const limit = total <= .5 ? .5 : 1;
  const x = p => 16 + 268 * p / limit;
  const parts = [
    ['Discrepancy', 0, discrepancy, ink.fluid],
    ['Numerical allowance', discrepancy, numerical, ink.model],
    ['Benchmark allowance', discrepancy + numerical, benchmark, ink.reference],
  ];
  return <PlotStage formula="Total against tolerance" status={total.toFixed(3)+' Pa'}>
    <Schematic width={300} height={215} label={'Gauge comparison totals '+total.toFixed(3)+' Pa against '+tolerance.toFixed(2)+' Pa'}>
      {parts.map(([name,start,value,color],i)=><g key={name}>
        <rect x={x(start)} y="52" width={x(value)-16} height="28" fill={color}/>
        <rect x={16} y={123+28*i} width="14" height="14" fill={color}/>
        <Tag x={40} y={136+28*i} anchor="start">{name}</Tag>
        <Tag x={284} y={136+28*i} anchor="end">{value.toFixed(3)} Pa</Tag>
      </g>)}
      <path d={'M'+x(tolerance)+' 29v62'} stroke={ink.text} strokeDasharray="5 3" strokeWidth="2"/>
      <Tag x={Math.max(90,x(tolerance))} y={22}>Tolerance · {tolerance.toFixed(2)} Pa</Tag>
      <path d="M16 84H284" stroke={ink.wall}/>
      <Tag x={16} y={106} anchor="start">0</Tag>
      <Tag x={284} y={106} anchor="end">{limit} Pa</Tag>
    </Schematic>
    {limit > .5 && <p className="lab-caption">Scale expanded to 1 Pa.</p>}
  </PlotStage>;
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
  const within = open && comparison <= tolerance + 1e-12;

  return <>
    <DualStage>
      <PlotStage formula="p = log₂[(coarse − medium) ÷ (medium − fine)]" status={open ? 'ORDER ' + estimate.order.toFixed(2) : 'ORDER INDETERMINATE'} tone={open ? 'success' : 'signal'}>
        <MeshBench values={[coarse, medium, fine]} />
        {open && <p className="lab-caption">{(coarse-medium).toFixed(3)} ÷ {(medium-fine).toFixed(3)} = {Number(((coarse-medium)/(medium-fine)).toFixed(2))}, so p = {Number(estimate.order.toFixed(2))}.</p>}
      </PlotStage>
      <PlotStage formula="Loss = limit + (fine − limit) × spacingᵖ" status={!open ? 'NO DECISION' : within ? 'WITHIN 0.20 Pa' : 'OUTSIDE 0.20 Pa'}
        tone={!open ? 'signal' : within ? 'success' : 'danger'}>
        <Chart label="Synthetic three-grid pressure values and benchmark allowance" xLabel="Spacing ÷ fine spacing" yLabel="Loss (Pa)"
          xDomain={[0, 4.2]} yDomain={[9.5, 10.75]} xTicks={[0, 1, 2, 3, 4]} yTicks={[9.5, 10, 10.5]} height={260}>
          {(x, y) => <>
            <rect x={x(0)} width={x(4) - x(0)} y={y(benchmark + benchmarkUncertainty)}
              height={y(benchmark - benchmarkUncertainty) - y(benchmark + benchmarkUncertainty)} fill="var(--chart-secondary)" opacity="0.16" />
            <PlotLine name="Benchmark centre" x={x} y={y} points={[[0, benchmark], [4, benchmark]]} />
            {open && <>
              <PlotLine name="Richardson curve" tone="model" x={x} y={y} points={Array.from({ length: 41 }, (_, i) => {
                const spacing = i / 10;
                return [spacing, estimate.extrapolated + (fine - estimate.extrapolated) * spacing ** estimate.order];
              })} />
              <rect x={x(0) - 5} y={y(estimate.extrapolated) - 5} width="10" height="10" fill="var(--chart-primary)"
                transform={`rotate(45 ${x(0)} ${y(estimate.extrapolated)})`} />
            </>}
            {values.map(([spacing, value]) => <circle data-reading={'Pressure at spacing ' + spacing} key={spacing}
              cx={x(spacing)} cy={y(value)} r="5.5" fill="var(--chart-blue)" stroke="var(--plot)" strokeWidth="1.5" />)}
          </>}
        </Chart>
        <SeriesKey entries={[['Teaching benchmark ±0.15 Pa', 'band'], ['Benchmark centre', 'reference'], ['Grid results', 'marker'],
          ...(open ? [['Richardson fit to zero spacing', 'model']] : [])]} />
      </PlotStage>
    </DualStage>
    {open && <AllowanceBar discrepancy={discrepancy} numerical={estimate.uncertainty}
      benchmark={benchmarkUncertainty} tolerance={tolerance}/>}
    <Controls>
      <LabSelect name="Pressure refinement sequence" value={sequence} onChange={setSequence} choices={sequenceChoices} />
      <Slider name="Teaching benchmark pressure (Pa)" min={9.8} max={10.5} step={0.025} value={benchmark}
        onChange={setBenchmark} format={value => value.toFixed(3) + ' Pa'} />
    </Controls>
    <p className="cfd-status" data-warning={!open || comparison > tolerance}>{estimate.status}. {open
      ? within ? 'Within the teaching tolerance.' : 'Outside the teaching tolerance.'
      : 'No numerical allowance or tolerance result from this sequence.'}</p>
    <Metrics items={[
      ['Fine-grid discrepancy', discrepancy.toFixed(3) + ' Pa'],
      ...(open ? [
        ['Observed order', estimate.order.toFixed(3)],
        ['Extrapolated pressure', estimate.extrapolated.toFixed(3) + ' Pa'],
        ['Fine-grid convergence index', estimate.gci.toFixed(4) + '%'],
        ['Gauge-selection comparison', comparison.toFixed(3) + ' Pa of 0.200 Pa'],
      ] : []),
    ]} />
    <Takeaway>{open ? 'The differences shrink by a factor of four. The diamond gives the estimated limit. The three-part bar ' +
      (within ? 'fits within' : 'extends beyond') + ' the 0.20 Pa tolerance because the gap and both allowances add to ' + comparison.toFixed(3) + ' Pa.' :
      'The differences must shrink and keep their sign. Here they ' + (coarse === medium ? 'vanish' : 'reverse') + ', so the sequence cannot give an order or a numerical allowance.'}</Takeaway>
    <p className="lab-caption">Synthetic pressure comparison at one tap span and speed. The benchmark has an illustrative ±0.15 Pa allowance. For this gauge-selection exercise the station budgets 0.20 Pa total, using a conservative sum of the discrepancy and the numerical and benchmark allowances.</p>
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
