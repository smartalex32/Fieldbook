import React from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Axis, Bar, Note, tone } from '../figures/parts.jsx';
import { niceMax, quantity, useSettings } from './controls.jsx';
import { affineQuantize, hardware, inferenceEstimate, precisions, quantizeWeight, sampleWeights } from './models.js';

const outlier = 6;
const zoomHalf = 0.25;
const signed = (value, digits = 3) => value.toFixed(digits).replace('-', '−');

function StepDrawing({ weight, bits, map, stored, wide }) {
  const top = wide ? outlier : 1.2;
  const codes = 2 ** bits - 1;
  const step = code => map.scale * (code - map.zero);
  return <Drawing height={266} label={`Weight ${signed(weight)} is stored as code ${stored.code}, which stands for ${signed(stored.restored)}. Neighbouring codes are ${map.scale.toFixed(4)} apart.`}>
    {width => {
      const x = value => 24 + (value + 0.8) * (width - 48) / (top + 0.8);
      const zoom = value => width / 2 + (value - weight) * (width / 2 - 16) / zoomHalf;
      const near = Array.from({ length: codes + 1 }, (_, code) => code).filter(code => Math.abs(step(code) - weight) <= zoomHalf);
      const labelled = Math.abs(zoom(stored.restored) - zoom(weight));
      return <>
        <Note x={18} y={18} anchor="start">The whole range</Note><Note x={width - 22} y={18} anchor="end" tone={tone.compute}>{`${codes} steps`}</Note>
        <path d={`M${x(-0.8)} 44H${x(top)}`} stroke={c.axis} strokeWidth="1.6" />
        <path d={Array.from({ length: codes + 1 }, (_, code) => `M${x(step(code)).toFixed(1)} 35v18`).join('')} stroke={tone.compute} strokeWidth={bits > 5 ? 0.8 : 2} />
        <circle cx={x(weight)} cy="44" r="6" fill={tone.observation} stroke={c.plot} strokeWidth="1.5" />
        {wide && <circle cx={x(outlier)} cy="44" r="6" fill={tone.fault} />}
        <Axis x={x} y={60} ticks={wide ? [-0.8, 1.2, 6] : [-0.8, 0, 0.6, 1.2]} format={value => String(value).replace('-', '−')} />
        <path d={`M${x(Math.max(-0.8, weight - zoomHalf))} 84L16 118M${x(Math.min(top, weight + zoomHalf))} 84L${width - 16} 118`} stroke={c.axis} strokeDasharray="3 3" strokeWidth="1.4" />
        <rect x="8" y="118" width={width - 16} height="104" rx="6" fill={c.surfaceMuted} fillOpacity=".5" stroke={c.axis} strokeWidth="1.4" />
        <path d={`M16 170H${width - 16}`} stroke={c.axis} strokeWidth="1.6" />
        <path d={near.map(code => `M${zoom(step(code)).toFixed(1)} 156v28`).join('')} stroke={tone.compute} strokeWidth={bits > 6 ? 1.4 : 2.4} />
        <path d={`M${zoom(stored.restored)} 152v36`} stroke={tone.decision} strokeWidth="4" />
        <circle cx={zoom(weight)} cy="170" r="6.5" fill={tone.observation} stroke={c.plot} strokeWidth="1.5" />
        <Note x={width / 2} y={140} tone={tone.observation}>{`weight ${signed(weight)}`}</Note>
        <Note x={Math.min(width - 90, Math.max(90, zoom(stored.restored)))} y={210} tone={tone.decision}>{`code ${stored.code} = ${signed(stored.restored)}`}</Note>
        <Note x={width / 2} y={246}>{labelled < 1 ? 'the weight falls on a step' : `moved by ${Math.abs(stored.restored - weight).toFixed(4)}`}</Note>
      </>;
    }}
  </Drawing>;
}

function WeightsLab(options) {
  const [settings, set] = useSettings({ bits: 4, weight: 0.5, wide: false }, options);
  const { bits, weight, wide } = settings;
  const weights = wide ? [...sampleWeights, outlier] : sampleWeights;
  const map = affineQuantize(weights, bits);
  const stored = quantizeWeight(weight, map, bits);
  const errors = sampleWeights.map((value, index) => [value, map.restored[index] - value]);
  return <>
    <PlotStage formula="a weight moves to the nearest step" status={`${bits} bits`}>
      <StepDrawing weight={weight} bits={bits} map={map} stored={stored} wide={wide} />
    </PlotStage>
    <Legend items={[['Real weight', tone.observation, 'dot'], ['Possible values', tone.compute], ['Stored value', tone.decision], ...(wide ? [['Outlier', tone.fault, 'dot']] : [])]} />
    <PlotStage formula="how far all 64 weights move" status={`at most ${map.bound.toFixed(4)}`}>
      <Axes fitContainer height={210} label={`Rounding errors of 64 weights. The largest possible error is ${map.bound.toFixed(4)}.`} xLabel="Real weight" yUnit="Stored minus real"
        xDomain={[-0.8, 1.2]} yDomain={[-0.25, 0.25]} xTicks={[-0.8, -0.4, 0, 0.4, 0.8, 1.2]} compactXTicks={[-0.8, 0, 1.2]} yTicks={[-0.2, 0, 0.2]}>
        {(x, y) => <g>
          <rect x={x(-0.8)} y={y(map.bound)} width={x(1.2) - x(-0.8)} height={y(-map.bound) - y(map.bound)} fill={tone.wait} fillOpacity=".2" />
          {errors.map(([value, error]) => <path key={value} d={`M${x(value)} ${y(0)}V${y(error)}`} stroke={tone.compute} strokeWidth="2.4" />)}
          <path d={`M${x(-0.8)} ${y(0)}H${x(1.2)}`} stroke={c.axis} strokeWidth="1.5" />
        </g>}
      </Axes>
    </PlotStage>
    <Legend items={[['Error of one weight', tone.compute], ['Half a step', tone.wait, 'band']]} />
    <ControlGroup title="Ruler">
      <Segmented label="Bits for each weight" value={bits} onChange={value => set('bits', value)} options={[[4, '4'], [6, '6'], [8, '8']]} />
      <ChipToggle label="Add an outlier at 6.0" checked={wide} onChange={value => set('wide', value)} />
    </ControlGroup>
    <ControlGroup title="Weight">
      <Slider name="Weight to store" value={weight} min={-0.8} max={1.2} step={0.05} format={value => signed(value, 2)} onChange={value => set('weight', Number(value.toFixed(2)))} />
    </ControlGroup>
    <div aria-live="polite">
      <Metrics items={[['Scale, the size of a step', map.scale.toFixed(5)], ['Zero point', map.zero], ['Largest error in the set', Math.max(...errors.map(([, error]) => Math.abs(error))).toFixed(4)], ['File size for 3.5 million weights', quantity(3.5 * bits / 8, 'MB', 2)]]} />
    </div>
  </>;
}

const precisionNames = { fp32: 'FP32', fp16: 'FP16', int8: 'INT8', int4: 'INT4' };
const milliseconds = value => value < 10 ? quantity(value, 'ms', 1) : quantity(value, 'ms', 0);
const memoryMb = 512;

function ProcessorDrawing({ settings, result }) {
  const memoryDecides = result.bound === 'memory';
  const lanes = settings.device === 'cpu' ? [4, 1] : [8, 5];
  const needed = result.weightBytes / 1e6;
  const total = result.supported ? result.latencyMs : 1;
  const max = niceMax(total);
  return <Drawing height={330} label={result.supported ? `Arithmetic takes ${milliseconds(result.computeMs)} and loading data takes ${milliseconds(result.memoryMs)}.` : `The ${hardware[settings.device].title} cannot calculate in ${precisionNames[settings.precision]}.`}>
    {width => {
      const chip = width - 118;
      const cell = 96 / lanes[0];
      const x = value => 14 + value * (width - 34) / max;
      const fill = Math.min(1, needed / memoryMb);
      const flow = Math.max(2, Math.min(14, 2 + precisions[settings.precision] * 0.38));
      return <>
        <Note x={52} y={18}>memory</Note><rect x="14" y="28" width="76" height="92" rx="3" fill={c.plot} stroke={c.axis} strokeWidth="1.8" />
        <rect x="16" y={118 - 88 * fill} width="72" height={Math.max(2, 88 * fill)} fill={needed > memoryMb ? tone.fault : tone.link} fillOpacity=".5" />
        <Note x={52} y={78}>{quantity(needed, 'MB', needed < 10 ? 1 : 0)}</Note>
        <Arrow x1={103} y1={74} x2={chip - 14} y2={74} color={memoryDecides ? tone.wait : tone.link} width={flow} head={9 + flow * 0.6} /><Note x={(96 + chip - 14) / 2} y={54} tone={memoryDecides ? tone.wait : tone.link}>weights</Note>
        <Note x={chip + 48} y={18}>{settings.device.toUpperCase()}</Note>
        <rect x={chip - 6} y="28" width="108" height="92" rx="4" fill={c.plot} stroke={result.supported ? c.axis : tone.fault} strokeWidth="1.8" strokeDasharray={result.supported ? undefined : '5 4'} />
        {Array.from({ length: lanes[0] * lanes[1] }, (_, index) => <rect key={index} x={chip + (index % lanes[0]) * cell + 1} y={(lanes[1] === 1 ? 62 : 36) + Math.floor(index / lanes[0]) * (lanes[1] === 1 ? 0 : 15.5)} width={cell - 3} height={lanes[1] === 1 ? 22 : 12} rx="2"
          fill={result.supported ? tone.compute : c.axis} fillOpacity={result.supported ? 0.4 : 0.08} stroke={result.supported ? tone.compute : c.axis} />)}
        {!result.supported && <Note x={width / 2} y={190} tone={tone.fault}>{`no circuits for ${precisionNames[settings.precision]}`}</Note>}
        {result.supported && <>
          <Note x={14} y={150} anchor="start">{`Arithmetic: ${milliseconds(result.computeMs)}`}</Note>
          <Bar x={x(0)} y={158} w={Math.max(1.5, x(result.computeMs) - x(0))} h={24} color={memoryDecides ? tone.compute : tone.wait} strong={!memoryDecides} />
          <Note x={14} y={204} anchor="start">{`Loading weights and values: ${milliseconds(result.memoryMs)}`}</Note>
          <Bar x={x(0)} y={212} w={Math.max(1.5, x(result.memoryMs) - x(0))} h={24} color={memoryDecides ? tone.wait : tone.link} strong={memoryDecides} />
          <path d={`M${x(Math.max(result.computeMs, result.memoryMs))} 154V186M${x(Math.max(result.computeMs, result.memoryMs))} 208V240`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="5 3" />
          <Note x={14} y={262} anchor="start">Setup: 5 ms</Note>
          <rect x={x(Math.max(result.computeMs, result.memoryMs))} y="266" width={Math.max(1.5, x(result.latencyMs) - x(Math.max(result.computeMs, result.memoryMs)))} height="14" fill={tone.idle} fillOpacity=".5" stroke={tone.idle} />
          <Axis x={x} y={284} ticks={[0, 0.25, 0.5, 0.75, 1].map(part => part * max)} format={value => String(Number(value.toFixed(2)))} unit="time for one image (ms)" />
        </>}
      </>;
    }}
  </Drawing>;
}

function SpeedLab(options) {
  const [settings, set] = useSettings({ parameters: 3.5e6, operations: 1.6e9, precision: 'fp32', device: 'cpu' }, options);
  const result = inferenceEstimate({ ...settings, memoryBudgetMb: memoryMb });
  const all = Object.keys(precisions).map(precision => ({ precision, ...inferenceEstimate({ ...settings, precision }) }));
  const fits = result.weightBytes / 1e6 <= memoryMb;
  return <>
    <PlotStage formula="load the weights, do the arithmetic" status={result.supported ? milliseconds(result.latencyMs) + ' for one image' : 'Cannot run'} tone={result.supported && fits ? 'primary' : 'danger'}>
      <ProcessorDrawing settings={settings} result={result} />
    </PlotStage>
    <Legend items={[['The slower part decides', tone.wait, 'band'], ['Arithmetic', tone.compute, 'band'], ['Loading data', tone.link, 'band'], ['Setup', tone.idle, 'band']]} />
    <ControlGroup title="Processor">
      <Segmented label="Gateway hardware" value={settings.device} onChange={value => set('device', value)} options={[['cpu', 'CPU'], ['npu', 'NPU']]} />
      <Segmented label="Inference precision" value={settings.precision} onChange={value => set('precision', value)} options={Object.entries(precisionNames)} />
    </ControlGroup>
    <ControlGroup title="Model">
      <Slider name="Model weights" value={settings.parameters / 1e6} min={0.5} max={600} step={0.5} format={value => value + ' million'} onChange={value => set('parameters', value * 1e6)} />
      <Slider name="Model operations" value={settings.operations / 1e9} min={0.1} max={4} step={0.1} format={value => value.toFixed(1) + ' billion'} onChange={value => set('operations', Math.round(value * 10) * 1e8)} />
    </ControlGroup>
    <div aria-live="polite">
      <p className="edge-event">{!result.supported ? 'The NPU has no circuits for this number format. Choose another format or the CPU.' : !fits ? 'The weights do not fit into the 512 MB set aside for the model.'
        : result.bound === 'compute' ? 'Arithmetic is the slower part. A faster processor would help.' : 'Loading data is the slower part. A faster processor would not help.'}</p>
      <Metrics items={[['Time for one image', result.supported ? milliseconds(result.latencyMs) : 'Not possible'], ['Energy for one image', result.supported ? quantity(result.energyJ, 'J', result.energyJ < 0.1 ? 3 : 2) : 'Not possible'], ['Size of the weights', quantity(result.weightBytes / 1e6, 'MB', 1)]]} />
    </div>
    <Ledger label="Compare all four number formats" columns={['Format', 'Weights', 'Arithmetic', 'Loading', 'One image']}
      rows={all.map(entry => [precisionNames[entry.precision], quantity(entry.weightBytes / 1e6, 'MB', 1), ...(entry.supported ? [entry.computeMs, entry.memoryMs, entry.latencyMs].map(milliseconds) : ['cannot run', '', ''])])} />
    <p className="lab-caption">Arithmetic and loading overlap, so only the longer one counts. The memory box shows the 512 MB set aside for the model.</p>
  </>;
}

/** Quantization opens on the rounding of weights. Hardware acceleration opens on the time for one image. */
export default function InferenceLab({ view = 'weights', ...options }) {
  const View = view === 'speed' ? SpeedLab : WeightsLab;
  return <LabInstrument className="system-lab edge-lab"><View {...options} /></LabInstrument>;
}
