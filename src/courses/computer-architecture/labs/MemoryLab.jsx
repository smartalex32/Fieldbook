import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Note, Route } from '../figures/parts.jsx';
import { Kernel, Roof, RoofAxes } from '../figures/Roofline.jsx';
import { tone } from '../tones.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing, percent, Select, Stepper } from './LabControls.jsx';
import { evaluate, intensityAt, memoryParameters, presets, roofline, rowRequests } from './memory.js';

const { rowHitNs, rowMissNs, walkNs } = memoryParameters;
const xDomain = [-3, 6];
const numbers = Array.from({ length: 8 }, (_, i) => i);

/** The DRAM array with its open row, and the time each request has taken so far. */
function DramDrawing({ requests, step, sentence }) {
  const now = requests[step - 1];
  const array = (width) => {
    const cell = (width - 22) / 16;
    const top = 26;
    const bufferTop = top + 8 * 19 + 30;
    return <>
      <Note x={22} y={14} anchor="start" tone={tone.store}>DRAM array, 8 rows</Note>
      {numbers.map(row => <g key={row}>
        <Note x={14} y={top + row * 19 + 13} anchor="end" mono tone={row === now.row ? c.ink : c.muted}>{row}</Note>
        <rect x="22" y={top + row * 19} width={width - 22} height="16" rx="2" fill={tone.store} fillOpacity={row === now.row ? 0.36 : 0.08} stroke={tone.store} strokeWidth={row === now.row ? 2.2 : 1} />
        {requests.slice(0, step).map((request, i) => request.row === row && <rect key={i} x={22 + request.column * cell + 1} y={top + row * 19 + 2} width={cell - 2} height="12" fill={tone.value} fillOpacity={i === step - 1 ? 1 : 0.35} />)}
      </g>)}
      <Route points={[[22 + (now.column + 0.5) * cell, top + now.row * 19 + 17], [22 + (now.column + 0.5) * cell, bufferTop - 3]]} width={2.2} head={7} />
      <rect x="22" y={bufferTop} width={width - 22} height="22" rx="3" fill={tone.store} fillOpacity=".36" stroke={tone.store} strokeWidth="2.2" /><rect x={22 + now.column * cell + 1} y={bufferTop + 3} width={cell - 2} height="16" fill={tone.value} />
      <Note x={22} y={bufferTop + 38} anchor="start">{`row buffer: row ${now.row}, ${now.hit ? 'already open' : 'just opened'}`}</Note>
    </>;
  };
  const times = (width) => {
    const x = ns => 22 + ns * (width - 58) / 90;
    return <>
      <Note x={22} y={14} anchor="start">Time for each request, in ns</Note>
      {requests.map(({ hit, walk, ns }, i) => {
        const y = 24 + i * 25;
        const done = i < step;
        const bar = (from, to, fill) => <rect x={x(from)} y={y} width={x(to) - x(from) - 1} height="20" rx="2" fill={fill} fillOpacity={i === step - 1 ? 0.55 : 0.22} stroke={fill} strokeWidth={i === step - 1 ? 2 : 1.2} />;
        return <g key={i}>
          <Note x={14} y={y + 15} anchor="end" mono tone={done ? c.ink : c.muted}>{i + 1}</Note>
          {done ? <>{walk && bar(0, walkNs, tone.logic)}{!hit && bar(walk ? walkNs : 0, ns - rowHitNs, tone.wait)}{bar(ns - rowHitNs, ns, tone.good)}<Note x={x(ns) + 6} y={y + 15} anchor="start" mono>{ns}</Note></>
            : <Cell x={x(0)} y={y} w={x(20) - x(0)} h={20} fill={tone.idle} empty />}
        </g>;
      })}
    </>;
  };
  return <PaddedDrawing height={width => width < 480 ? 480 : 252} maxWidth={680} label={`Request ${step}. ${sentence}`}>
    {width => width < 464 ? <>{array(width)}<g transform="translate(0 254)">{times(width)}</g></>
      : <>{array(width / 2 - 16)}<g transform={`translate(${width / 2 + 10} 0)`}>{times(width / 2 - 10)}</g></>}
  </PaddedDrawing>;
}

function RooflineDrawing({ intensity, peak, bandwidth, result }) {
  return <PaddedDrawing height={280} maxWidth={620} label={`Roofline with logarithmic axes. At ${decimal(intensity, 3)} operations per byte the peak roof allows ${decimal(result.peakRoof)} and the sustained roof ${decimal(result.attainable)} GFLOP per second.`}>
    {width => <RoofAxes box={{ left: 40, right: width - 8, top: 30, bottom: 236 }} {...{ xDomain }} yDomain={[-1, 8]} xTicks={width < 330 ? [1 / 8, 1 / 2, 2, 8, 32] : [1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8, 16, 32]} yTicks={[1, 4, 16, 64, 256]}>
      {(x, y) => {
        const memoryBound = result.regime === 'Memory-bound';
        const shown = Math.max(0.5, result.attainable);
        return <>
          <Roof {...{ x, y, xDomain, peak }} floor={0.5} bandwidth={bandwidth} stroke={c.ink} />
          <Roof {...{ x, y, xDomain, peak }} floor={0.5} bandwidth={result.effectiveBandwidth} stroke={tone.store} dash="7 5" />
          <path d={`M${x(intensity)} ${y(0.5)}V${y(shown)}H${x(1 / 8)}`} fill="none" stroke={tone.value} strokeWidth="1.8" strokeDasharray="3 4" />
          <Kernel x={x(intensity)} y={y(shown)} />
          <Note x={x(64) - 4} y={y(0.5) - 10} anchor="end" tone={memoryBound ? tone.store : tone.logic}>{memoryBound ? 'memory sets the limit' : 'compute sets the limit'}</Note>
        </>;
      }}
    </RoofAxes>}
  </PaddedDrawing>;
}

export default function MemoryLab({ initialIntensity = 0.25, initialPreset = 'stream4k' }) {
  const [index, setIndex] = useState(() => Math.round(3 * (Math.log2(initialIntensity) + 3)));
  const [peak, setPeak] = useState(64);
  const [bandwidth, setBandwidth] = useState(32);
  const [preset, setPreset] = useState(initialPreset);
  const [step, setStep] = useState(5);
  const intensity = intensityAt(index);
  const result = evaluate({ intensity, peakGflops: peak, bandwidthGBs: bandwidth, preset });
  const requests = rowRequests(preset);
  const { row, hit, walk, ns } = requests[step - 1];
  const sentence = hit ? `Row ${row} is already open, so the data comes after ${ns} ns.` : `Row ${row} has to be opened first${walk ? ', and the page has to be found' : ''}. The request takes ${ns} ns.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula="eight requests to DRAM" status={hit ? 'Row hit' : 'Row miss'} tone={hit ? 'success' : 'signal'}><DramDrawing {...{ requests, step, sentence }} /></PlotStage>
    <Legend items={[...(walk || requests.some(request => request.walk) ? [['Find the page', tone.logic]] : []), ['Change rows', tone.wait], ['Read', tone.good]]} />
    <p role="status">{sentence}</p>
    <Stepper name="Inspect request" unit="Request" value={step} max={requests.length} onChange={setStep} />
    <Select label="Page and access preset" value={preset} options={presets} onChange={setPreset} />
    <PlotStage formula={`${decimal(intensity, 3)} FLOP/B × ${decimal(result.effectiveBandwidth, 1)} GB/s`} status={result.regime}><RooflineDrawing {...{ intensity, peak, bandwidth, result }} /></PlotStage>
    <Legend items={[['Roof at peak bandwidth', c.ink], ['Roof with this access pattern (dashed)', tone.store], ['The kernel', tone.value]]} />
    <div className="arch-controls">
      <Slider name="Arithmetic intensity" value={index} min={0} max={27} format={value => decimal(intensityAt(value), 3) + ' FLOP/B'} onChange={setIndex} />
      <Slider name="Peak compute" value={peak} min={16} max={256} step={16} format={count('GFLOP/s')} onChange={setPeak} />
      <Slider name="Memory bandwidth" value={bandwidth} min={10} max={120} format={count('GB/s')} onChange={setBandwidth} />
    </div>
    <Metrics items={[
      ['Attainable performance', decimal(result.attainable) + ' GFLOP/s'], ['At peak bandwidth', decimal(result.peakRoof) + ' GFLOP/s'],
      ['Effective bandwidth', decimal(result.effectiveBandwidth) + ' GB/s'], ['Peak-bandwidth ridge', decimal(result.ridge) + ' FLOP/B'],
    ]} />
    <DataDisclosure summary="See the numbers behind both drawings">
      <DataTable label="Access pattern over a long run" headers={['Quantity', 'Value']} rows={[
        ['Requests that open a new row', percent(result.rowMiss)], ['Requests that must find the page', percent(result.tlbMiss)],
        ['Row hit, row miss, page look-up', `${rowHitNs}, ${rowMissNs} and ${walkNs} ns`], ['Average time per request', decimal(result.latencyNs) + ' ns'], ['Bytes in flight', '640 B'],
      ]} />
      <DataTable label="Roof at each intensity" headers={['Intensity (FLOP/B)', 'Peak roof (GFLOP/s)', 'Dashed roof (GFLOP/s)']}
        rows={Array.from({ length: 10 }, (_, i) => 2 ** (i - 3)).map(value => [value, decimal(roofline(value, peak, bandwidth)), decimal(roofline(value, peak, result.effectiveBandwidth))])} />
    </DataDisclosure>
  </LabInstrument>;
}
