import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Select } from './Controls.jsx';
import { logPoint, rooflinePoint } from './models.js';
import './hpc-labs.css';

const presets = {
  sparse: { operations: 80, bytes: 500, milliseconds: 10 },
  stencil: { operations: 320, bytes: 400, milliseconds: 10 },
  dense: { operations: 10000, bytes: 200, milliseconds: 15 },
};
const hardware = {
  cpu: { compute: 1000, bandwidth: 100 },
  gpu: { compute: 8000, bandwidth: 1600 },
};
const xDomain = [-2, 4];
const yDomain = [-1, 5];

export default function RooflineLab() {
  const [device, setDevice] = useState('cpu');
  const [kernel, setKernel] = useState('sparse');
  const [workload, setWorkload] = useState(presets.sparse);
  const { compute, bandwidth } = hardware[device];
  const { intensity, ridge, ceiling, observed, regime } = rooflinePoint({ compute, bandwidth, ...workload });
  const [pointX, pointY] = logPoint(intensity, observed);
  const [ridgeX, ridgeY] = logPoint(ridge, compute);

  function adjust(quantity, value) {
    setWorkload(previous => ({ ...previous, [quantity]: value }));
    setKernel('custom');
  }

  return <div className="hpc-lab">
    <p>One DRAM boundary and illustrative hardware ceilings for binary64. All rates use decimal units. The elapsed time is an input to the model.</p>
    <div className="lab-controls">
      <Select name="Hardware preset" value={device} onChange={setDevice}
        options={[[ 'cpu', 'Dual-socket CPU' ], [ 'gpu', 'Data-centre GPU' ]]} />
      <Select name="Kernel preset" value={kernel} onChange={value => {
        setKernel(value);
        if (value !== 'custom') setWorkload(presets[value]);
      }} options={[[ 'sparse', 'Sparse matrix–vector product' ], [ 'stencil', 'Stencil' ],
        [ 'dense', 'Dense matrix product' ], [ 'custom', 'Custom' ]]} />
    </div>
    <Slider name="Work (MFLOP)" value={workload.operations} min={10} max={20000} step={10}
      onChange={value => adjust('operations', value)} />
    <Slider name="DRAM traffic (MB)" value={workload.bytes} min={10} max={1000} step={10}
      onChange={value => adjust('bytes', value)} />
    <Slider name="Elapsed time (ms)" value={workload.milliseconds} min={1} max={100}
      onChange={value => adjust('milliseconds', value)} />
    <Axes label={'Log–log Roofline. ' + regime + ' at ' + intensity.toPrecision(3) + ' FLOP per byte.'}
      xLabel="log₁₀ intensity (FLOP/B)" yLabel="log₁₀ rate (GFLOP/s)"
      xTicks={[-2, -1, 0, 1, 2, 3, 4]} yTicks={[-1, 0, 1, 2, 3, 4, 5]}
      xDomain={xDomain} yDomain={yDomain} square>
      {(x, y) => <g>
        <polyline points={[[x(xDomain[0]), y(xDomain[0] + Math.log10(bandwidth))],
          [x(ridgeX), y(ridgeY)], [x(xDomain[1]), y(ridgeY)]].map(pair => pair.join(',')).join(' ')}
          strokeWidth="3" stroke={color.lime} fill="none" />
        <path d={'M' + x(ridgeX) + ',' + y(ridgeY) + 'V' + y(yDomain[0])}
          stroke={color.muted} strokeDasharray="5 4" />
        <circle cx={x(pointX)} cy={y(pointY)} r="6" fill={color.teal} stroke="var(--text)" strokeWidth="1" />
      </g>}
    </Axes>
    <Legend items={[[ 'Line · upper envelope', color.lime ], [ 'Dashed · ridge', color.muted ],
      [ 'Dot · rate from elapsed time', color.teal ]]} />
    <Metrics items={[
      ['Compute ceiling', compute + ' GFLOP/s'], ['Bandwidth ceiling', bandwidth + ' GB/s'],
      ['Ridge', ridge + ' FLOP/B'], ['Intensity', intensity.toPrecision(3) + ' FLOP/B'],
      ['Model bound', ceiling.toPrecision(3) + ' GFLOP/s'], ['Observed rate input', observed.toPrecision(3) + ' GFLOP/s'],
    ]} />
    <p aria-live="polite"><strong>{regime}.</strong> {observed > ceiling
      ? 'The observed rate exceeds the selected bound. Check precision, counters and timing scope.'
      : (100 * observed / ceiling).toFixed(1) + '% of the selected bound.'}</p>
  </div>;
}
