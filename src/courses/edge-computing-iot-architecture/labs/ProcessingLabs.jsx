import React from 'react';
import { Axes, Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Range, Scope, Select, Toggle, percent, polyline, quantity, useSettings } from './controls.jsx';
import { affineQuantize, filterPolicies, filterSeries, hardware, inferenceEstimate, precisions, sampleWeights } from './models.js';

export function FilteringLab(options) {
  const [settings, set] = useSettings({ policy: 'deadband', deadband: 5, heartbeat: 60, window: 15, includeMax: true }, options);
  const result = filterSeries(settings);
  const minutes = [...new Set([0, 360, 720, result.peakMinute, 1080, 1439])].sort((a, b) => a - b);
  const samples = result.series.map((value, minute) => [minute, value]);
  const reconstructed = result.reconstructed.flatMap((value, minute) =>
    minute && value !== result.reconstructed[minute - 1]
      ? [[minute, result.reconstructed[minute - 1]], [minute, value]]
      : [[minute, value]]);
  return <>
    <Scope input="A reproducible synthetic day of stage observations, one sample per minute with seeded noise."
      model="The reconstructed line holds the last reading or assigns a window mean. The window mean is available after the window closes."
      choice="Select a policy that reduces traffic and retains the storm peak you need to report." />
    <div className="lab-controls">
      <Select name="Reporting policy" options={filterPolicies} value={settings.policy} onChange={value => set('policy', value)} />
      {settings.policy === 'deadband' && <>
        <Range name="Deadband" min={0} max={50} unit="mm" value={settings.deadband} onChange={value => set('deadband', value)} />
        <Range name="Heartbeat interval" min={5} max={120} step={5} unit="min" value={settings.heartbeat} onChange={value => set('heartbeat', value)} />
      </>}
      {settings.policy === 'window' && <>
        <Range name="Window length" min={5} max={60} step={5} unit="min" value={settings.window} onChange={value => set('window', value)} />
        <Toggle name="Include window maximum" checked={settings.includeMax} onChange={value => set('includeMax', value)} />
      </>}
    </div>
    <Axes label="Synthetic stage observations and downstream reconstruction" xLabel="Hour of day" yLabel="Stage (mm)"
      xDomain={[0, 24]} xTicks={[0, 6, 12, 18, 24]} compactXTicks={[0, 12, 24]}
      yDomain={[380, 820]} yTicks={[400, 500, 600, 700, 800]} responsive>
      {(x, y) => <>
        <polyline vectorEffect="non-scaling-stroke" points={polyline(samples, minute => x(minute / 60), y)} stroke={color.teal} strokeWidth="2.4" fill="none" />
        <polyline vectorEffect="non-scaling-stroke" points={polyline(reconstructed, minute => x(minute / 60), y)} stroke={color.blue} strokeWidth="2" strokeDasharray="5 4" fill="none" />
        <circle cx={x(result.peakMinute / 60)} cy={y(result.truePeak)} r={4} fill={color.teal} />
      </>}
    </Axes>
    <p>Solid · synthetic observations. Dashed · reconstruction. Dot · observed peak. A reported window maximum is a separate field.</p>
    <Metrics items={[
      ['Messages', result.messages],
      ['Message reduction', percent(result.reduction)],
      ['Payload', quantity(result.bytes, 'B', 0)],
      ['Model · maximum reconstruction error', quantity(result.maxError, 'mm')],
      ['Observed peak', quantity(result.truePeak, 'mm')],
      ['Reported peak', quantity(result.reportedPeak, 'mm')],
    ]} />
    <DataTable title="Inspect stage, reconstruction and the peak"
      headers={['Minute', 'Synthetic observation', 'Reconstruction', 'Absolute error']}
      rows={minutes.map(minute => [String(minute), quantity(result.series[minute], 'mm'),
        quantity(result.reconstructed[minute], 'mm'), quantity(Math.abs(result.series[minute] - result.reconstructed[minute]), 'mm')])} />
  </>;
}

const precisionNames = { fp32: 'FP32', fp16: 'FP16', int8: 'INT8', int4: 'INT4' };
const hardwareNames = Object.fromEntries(Object.entries(hardware).map(([id, { title }]) => [id, title]));

function fit(result) {
  if (!result.supported) return 'Unsupported';
  return result.fits ? 'Fits memory budget' : 'Over memory budget';
}

export function InferenceLab(options) {
  const [settings, set] = useSettings({
    parameters: 3.5e6, operations: 1.6e9, precision: 'int8', device: 'cpu',
    memoryBudgetMb: 512, latencyBudgetMs: 50, bits: 8,
  }, options);
  const chosen = inferenceEstimate(settings);
  const comparisons = Object.keys(precisions).map(precision => ({
    ...inferenceEstimate({ ...settings, precision }), precision,
  }));
  const maximum = Math.max(settings.latencyBudgetMs, ...comparisons.map(result => result.latencyMs ?? 0));
  const chartMax = Math.ceil(maximum / 100) * 100;
  const quantized = affineQuantize(sampleWeights, settings.bits);
  const ordered = sampleWeights.map((weight, index) => [weight, quantized.restored[index]]).sort(([a], [b]) => a - b);
  const mapping = ordered.flatMap(([weight, value], index) =>
    index === 0 ? [[weight, value]] : [[weight, ordered[index - 1][1]], [weight, value]]);
  return <>
    <Scope input="Synthetic parameter count, operation count and effective gateway CPU or NPU throughput."
      model="Runtime uses the slower of compute and memory transfer, plus setup. Weight reconstruction error measures rounding on a fixed vector. It gives no task accuracy estimate."
      choice="Compare memory fit and latency, then validate accuracy and energy on the target with labelled field data." />
    <div className="lab-controls">
      <Select name="Gateway hardware" value={settings.device} onChange={value => set('device', value)} options={hardwareNames} />
      <Select name="Inference precision" value={settings.precision} onChange={value => set('precision', value)} options={precisionNames} />
      <Range name="Model parameters" min={0.5} max={600} step={0.5} unit="million" digits={1}
        value={settings.parameters / 1e6} onChange={value => set('parameters', value * 1e6)} />
      <Range name="Model operations" min={0.1} max={4} step={0.1} unit="billion" digits={1}
        value={settings.operations / 1e9} onChange={value => set('operations', value * 1e9)} />
      <Range name="Memory budget" min={16} max={512} step={16} unit="MB"
        value={settings.memoryBudgetMb} onChange={value => set('memoryBudgetMb', value)} />
      <Range name="Inference latency target" min={10} max={500} step={10} unit="ms"
        value={settings.latencyBudgetMs} onChange={value => set('latencyBudgetMs', value)} />
    </div>
    <Metrics items={[
      ['Weight storage', quantity(chosen.weightBytes / 1e6, 'MB')],
      ['Model · working memory', chosen.supported ? quantity(chosen.residentMb, 'MB') : 'Unsupported'],
      ['Model · inference latency', quantity(chosen.latencyMs, 'ms')],
      ['Model · energy per inference', quantity(chosen.energyJ, 'J', 4)],
      ['Decision · memory', fit(chosen)],
      ['Decision · latency', chosen.supported ? chosen.latencyMs <= settings.latencyBudgetMs ? 'Meets target' : 'Misses target' : 'Unsupported'],
    ]} />
    <Axes label="Estimated inference latency by precision on the selected gateway" xLabel="Latency (ms)" yLabel="Bits per weight"
      xDomain={[0, chartMax]} xTicks={[0, chartMax / 4, chartMax / 2, chartMax * 3 / 4, chartMax]}
      compactXTicks={[0, chartMax / 2, chartMax]} yDomain={[0, 36]} yTicks={[4, 8, 16, 32]} responsive>
      {(x, y, top, bottom) => <>
        <line x1={x(settings.latencyBudgetMs)} x2={x(settings.latencyBudgetMs)} y1={top} y2={bottom}
          stroke={color.amber} strokeWidth="2" strokeDasharray="5 4" />
        {comparisons.filter(result => result.supported).map(result => {
          const cx = x(result.latencyMs);
          const cy = y(precisions[result.precision]);
          return result.fits
            ? <circle key={result.precision} cx={cx} cy={cy} r={result.precision === settings.precision ? 6 : 4} fill={color.blue} />
            : <path key={result.precision} d={`M${cx - 5},${cy - 5}l10,10m-10,0 10,-10`}
                stroke="var(--chart-rose)" strokeWidth="2.5" />;
        })}
      </>}
    </Axes>
    <p>Dot · fits memory. Cross · over memory budget. Dashed line · selected latency target. Unsupported formats appear in the table.</p>
    <DataTable title="Inspect precision and hardware budgets"
      headers={['Precision', 'Weights', 'Compute time', 'Memory time', 'Estimated latency', 'Limit', 'Memory check']}
      rows={comparisons.map(result => [precisionNames[result.precision], quantity(result.weightBytes / 1e6, 'MB'),
        quantity(result.computeMs, 'ms'), quantity(result.memoryMs, 'ms'), quantity(result.latencyMs, 'ms'), result.bound, fit(result)])} />
    <div className="lab-controls">
      <Select name="Weight reconstruction bits" value={String(settings.bits)} onChange={value => set('bits', Number(value))}
        options={{ 8: '8 bits', 4: '4 bits' }} />
    </div>
    <Axes label="Original and quantized weight reconstruction" xLabel="Original weight" yLabel="Restored weight"
      xDomain={[-0.9, 1.3]} xTicks={[-0.8, -0.4, 0, 0.4, 0.8, 1.2]} compactXTicks={[-0.8, 0, 1.2]}
      yDomain={[-0.9, 1.3]} yTicks={[-0.8, -0.4, 0, 0.4, 0.8, 1.2]} responsive>
      {(x, y) => <>
        <line x1={x(-0.8)} y1={y(-0.8)} x2={x(1.2)} y2={y(1.2)} stroke={color.teal} strokeWidth="2" />
        <polyline vectorEffect="non-scaling-stroke" points={polyline(mapping, x, y)} fill="none" stroke={color.blue} strokeWidth="2.5" strokeDasharray="4 3" />
      </>}
    </Axes>
    <p>Solid line · exact reconstruction. Dashed steps · approximate reconstruction from stored integers.</p>
    <Metrics items={[
      ['Scale', quantized.scale.toFixed(6)],
      ['Zero point', quantized.zero],
      ['Largest rounding error', quantized.maxError.toFixed(6)],
      ['Root-mean-square error', quantized.rms.toFixed(6)],
    ]} />
    <DataTable title="Inspect reconstructed weight samples"
      headers={['Sample index', 'Original weight', 'Stored code', 'Restored weight']}
      rows={[0, 1, 2, 3, 4, 5, 6, 7].map(index => [
        String(index + 1), sampleWeights[index].toFixed(4), quantized.quantized[index], quantized.restored[index].toFixed(6),
      ])} />
  </>;
}
