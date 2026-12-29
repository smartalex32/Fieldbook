import React, { useMemo, useRef, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { usePlayback } from '../../../components/lab/LabBench.jsx';
import {
  Arrow, CfdLab, Chart, Controls, ExactValues, LabSelect, PlaybackBar, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink,
} from './LabParts.jsx';
import { cellCounts, domainLength, schemes, stepLimit, transportPulse } from './transport-model.js';

const concentration = value => Math.abs(value) >= 100 ? value.toExponential(3) : value.toFixed(5);

function cellSteps(values, width, scale) {
  return values.flatMap((value, i) => [[i * width, value / scale], [(i + 1) * width, value / scale]]);
}

/** Plan view of the periodic channel. Cell shading is the computed concentration. */
function ChannelBench({ computed, exact, width, courant, steps }) {
  const left = 16;
  const right = 384;
  const top = 64;
  const bottom = 124;
  const px = value => left + (right - left) * value / domainLength;
  const cell = px(width) - px(0);
  // Contiguous runs of exact cells above half strength; a run can wrap through the periodic ends.
  const runs = [];
  exact.forEach((value, i) => {
    if (value <= 0.5) return;
    const run = runs.at(-1);
    if (run && run[1] === i - 1) run[1] = i;
    else runs.push([i, i]);
  });
  return <Schematic height={208} label={'Periodic channel after ' + steps + ' steps with cells shaded by computed tracer concentration and the exact pulse outlined'}>
    <rect x={left} y={top} width={right - left} height={bottom - top} fill={ink.surface} stroke={ink.text} strokeWidth="1.6" />
    {computed.map((value, i) => {
      const strength = Math.min(1, Math.abs(value));
      return strength > 0.01 && <rect key={i} x={px(i * width)} y={top} width={cell} height={bottom - top}
        fill={value < 0 ? ink.suction : ink.tracer} fillOpacity={0.12 + 0.7 * strength} />;
    })}
    {computed.length <= 40 && computed.map((_, i) => i > 0 && <path key={'g' + i} d={`M${px(i * width)} ${top}v6M${px(i * width)} ${bottom}v-6`} stroke={ink.wall} />)}
    {runs.map(([a, b]) => <rect key={a} x={px(a * width)} y={top - 5} width={px((b + 1) * width) - px(a * width)}
      height={bottom - top + 10} fill="none" stroke={ink.reference} strokeWidth="2.2" />)}
    <Arrow x1={left + 8} y1={38} x2={left + 88} y2={38} color={ink.fluid} width={2.2} />
    <Tag x={left + 96} y={43} anchor="start" size={14} fill={ink.muted}>1 m/s</Tag>
    <path d={`M${right - 4} ${bottom + 8}q0 26 -26 26H${left + 30}q-26 0 -26 -26`} fill="none" stroke={ink.limit} strokeWidth="1.8" strokeDasharray="8 3 2 3" />
    <Tag x={(left + right) / 2} y={bottom + 52} size={13} fill={ink.limit}>Periodic: leaves right, re-enters left</Tag>
    <Tag x={right} y={43} anchor="end" size={13} mono fill={ink.muted}>{'Each step: ' + courant.toFixed(2) + ' cell'}</Tag>
    <Tag x={left} y={200} anchor="start" size={13} fill={ink.muted}>Shade = computed · outline = exact</Tag>
  </Schematic>;
}

export default function TransportLab() {
  const [scheme, setScheme] = useState('upwind');
  const [cells, setCells] = useState(40);
  const [courant, setCourant] = useState(0.5);
  const [requestedSteps, setSteps] = useState(20);
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const result = useMemo(() => transportPulse(scheme, cells, courant, requestedSteps),
    [scheme, cells, courant, requestedSteps]);
  const canAdvance = result.nextStep !== null;
  usePlayback({
    playing: playing && canAdvance,
    onTick: dt => {
      elapsed.current += dt;
      if (elapsed.current < 0.18) return;
      elapsed.current = 0;
      if (canAdvance) setSteps(result.nextStep);
    },
  });
  const { min, max, width, timeStep, time, steps, haltedAt, stable, computed, exact, mass,
    rmsError, numericalDiffusivity } = result;
  const peak = Math.max(Math.abs(min), max);
  const scale = peak > 10 ? 10 ** Math.floor(Math.log10(peak)) : 1;
  const range = Math.max(1.2, Math.ceil(peak / scale));
  const hasUndershoot = min < -1e-12;
  const status = haltedAt ? 'Amplitude limit reached at step ' + haltedAt + ' · showing completed step ' + steps
    : !stable ? 'Unstable update · inspect extrema and signed mass'
      : hasUndershoot ? 'Stable Lax–Wendroff update with dispersive undershoot'
        : 'Stable update under these assumptions';
  const badge = haltedAt || !stable ? 'UNSTABLE' : hasUndershoot ? 'UNDERSHOOT' : 'STABLE';
  const tone = haltedAt || !stable ? 'danger' : hasUndershoot ? 'signal' : 'success';
  const stepTo = value => {
    elapsed.current = 0;
    setPlaying(false);
    setSteps(value);
  };
  return <CfdLab>
    <PlotStage formula={'C = U Δt / Δx = ' + courant.toFixed(2)} status={badge} tone={tone}>
      <ChannelBench computed={computed} exact={exact} width={width} courant={courant} steps={steps} />
      <Chart label="Exact and computed tracer concentration in the periodic channel" xLabel="Distance (m)"
        yLabel={scale === 1 ? 'Concentration (kg/m³)' : 'c ÷ ' + scale + ' (kg/m³)'}
        xDomain={[0, domainLength]} yDomain={[hasUndershoot ? -range : -0.06, range]}
        xTicks={[0, 1, 2, 3, 4]} yTicks={hasUndershoot ? [-range, 0, range] : [0, 0.5, 1]} height={250}>
        {(x, y, top, bottom, left, right) => <>
          {hasUndershoot && <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke={ink.wall} />}
          <PlotLine name="Exact cell averages" points={cellSteps(exact, width, scale)} x={x} y={y} width={3.2} />
          <PlotLine name="Computed cell averages" tone="model" points={cellSteps(computed, width, scale)} x={x} y={y} />
        </>}
      </Chart>
      <SeriesKey entries={[['Exact transported cell averages', 'reference'], ['Numerical update', 'model']]} />
      <div className="cfd-stage-foot">
        <PlaybackBar playing={playing && canAdvance} disabled={!canAdvance}
          onTogglePlay={() => setPlaying(on => !on)} onReset={() => stepTo(0)}
          readout={'Step ' + steps + ' of ' + requestedSteps + ' · t ' + time.toFixed(2) + ' s'} />
      </div>
    </PlotStage>
    <Controls>
      <LabSelect name="Transport scheme" choices={Object.entries(schemes)} value={scheme} onChange={value => { setPlaying(false); setScheme(value); }} />
      <LabSelect name="Transport grid" choices={cellCounts.map(count => [count, count + ' cells'])}
        value={cells} onChange={value => { setPlaying(false); setCells(Number(value)); }} />
      <Slider name="Courant number (cell widths travelled per step)" min={0} max={1.2} step={0.05} value={courant}
        onChange={value => { setPlaying(false); setCourant(value); }} format={value => value.toFixed(2)} />
      <Slider name="Requested time steps" min={0} max={stepLimit} value={requestedSteps}
        onChange={stepTo} format={value => value + ' steps'} />
      <div className="cfd-step-buttons">
        <button type="button" className="button" aria-disabled={requestedSteps === 0}
          onClick={() => stepTo(Math.max(0, (haltedAt ?? requestedSteps) - 1))}>Previous step</button>
        <button type="button" className="button" aria-disabled={!canAdvance}
          onClick={() => canAdvance && stepTo(result.nextStep)}>Next step</button>
      </div>
    </Controls>
    <p className="cfd-status" data-warning={!stable || hasUndershoot}>{status}</p>
    <Metrics items={[
      ['Completed time', time.toFixed(3) + ' s'],
      ['Time step', timeStep.toFixed(3) + ' s'],
      ['Cell spacing', width.toFixed(3) + ' m'],
      ['Signed mass', mass.toFixed(6) + ' kg'],
      ['Minimum concentration', concentration(min) + ' kg/m³'],
      ['Maximum concentration', concentration(max) + ' kg/m³'],
      ['RMS error', concentration(rmsError) + ' kg/m³'],
      ...(numericalDiffusivity === null ? [] : [['Upwind numerical diffusivity', numericalDiffusivity.toFixed(4) + ' m²/s']]),
    ]} />
    <Takeaway>At C = 0 no time passes. Between 0 and 1, upwind blurs the pulse but stays between neighbouring values. Lax–Wendroff can dip below zero. At C = 1 both shift the pulse exactly one cell per step. Above 1 both can overshoot. The centred scheme is unstable for any positive C here. Every scheme keeps the signed mass, so mass alone cannot prove a run is right.</Takeaway>
    <p className="lab-caption">The plot expands its vertical scale for large errors. Read the multiplier on the concentration axis. The periodic 4 m channel has 1 m/s speed, a 1 m² section and zero physical diffusivity. The concentration is a cell average. This model has no measured plume or field boundary.</p>
    <ExactValues label="Concentration and signed error by cell" columns={['Centre (m)', 'Exact (kg/m³)', 'Computed (kg/m³)', 'Error (kg/m³)']}
      rows={computed.map((value, i) => [(width * (i + 0.5)).toFixed(3), concentration(exact[i]), concentration(value),
        concentration(value - exact[i])])} />
  </CfdLab>;
}
