import React, { useMemo, useRef, useState, useId } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { usePlayback } from '../../../components/lab/LabBench.jsx';
import {
  Arrow, CfdLab, Chart, Controls, ExactValues, LabSelect, PlaybackBar, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink,
} from './LabParts.jsx';
import { cellCounts, domainLength, schemes, stepLimit, pulseSpans, transportPulse } from './transport-model.js';

const hatchThreshold = 0.005;
function concentration(value) {
  const magnitude = Math.abs(value);
  if (magnitude <= 1e-12) return '0.00000'; // Round-off from cell boundaries at an exact shift.
  return magnitude >= 100 || magnitude < 1e-5 ? value.toExponential(3) : value.toFixed(5);
}

function cellSteps(values, width, scale) {
  return values.flatMap((value, i) => [[i * width, value / scale], [(i + 1) * width, value / scale]]);
}

/** Plan view of the periodic channel. Cell shading is the computed concentration. */
function ChannelBench({ computed, time, width, courant, steps }) {
  const left = 16;
  const right = 384;
  const top = 64;
  const bottom = 124;
  const px = value => left + (right - left) * value / domainLength;
  const cell = px(width) - px(0);
  const hatch = useId().replace(/:/g, '');
  return <Schematic height={187} label={'Periodic channel after ' + steps + (steps === 1 ? ' step' : ' steps') + '. Outlined pulse. Hatching marks concentrations below −' + hatchThreshold + ' kg/m³.'}>
    <defs><pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse">
      <path d="M0 6L6 0" stroke={ink.suction} strokeWidth="2.4"/>
    </pattern></defs>
    <rect x={left} y={top} width={right - left} height={bottom - top} fill={ink.surface} stroke={ink.text} strokeWidth="1.6" />
    {computed.map((value, i) => {
      const strength = Math.min(1, Math.abs(value));
      if (value < 0 && strength <= hatchThreshold) return null;
      return strength > 1e-12 && <rect key={i} x={px(i * width)} y={top} width={cell} height={bottom - top}
        fill={value < 0 ? "url(#"+hatch+")" : ink.model} fillOpacity={value < 0 ? 0.25 + 0.75 * strength : 0.82 * strength} />;
    })}
    {computed.length <= 40 && computed.map((_, i) => i > 0 && <path key={'g' + i} d={`M${px(i * width)} ${top}v6M${px(i * width)} ${bottom}v-6`} stroke={ink.wall} />)}
    {pulseSpans(time).map(([a, b]) => <rect key={a} x={px(a)} y={top - 5} width={px(b) - px(a)}
      height={bottom - top + 10} fill="none" stroke={ink.reference} strokeWidth="2.2" />)}
    <Arrow x1={left + 8} y1={38} x2={left + 88} y2={38} color={ink.fluid} width={2.2} />
    <Tag x={left + 96} y={43} anchor="start" size={17} fill={ink.muted}>1 m/s</Tag>
    <path d={`M${right - 4} ${bottom + 8}q0 26 -26 26H${left + 30}q-26 0 -26 -26`} fill="none" stroke={ink.limit} strokeWidth="1.8" strokeDasharray="8 3 2 3" />
    <Tag x={(left + right) / 2} y={bottom + 52} size={17} fill={ink.limit}>Leaves right and returns on the left</Tag>
    <Tag x={right} y={43} anchor="end" size={17} mono fill={ink.muted}>{courant.toFixed(2) + ' cells per step'}</Tag>
  </Schematic>;
}

export default function TransportLab({ compare = false }) {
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
  const fits = min >= -.5 && max <= 1.5;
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
    <PlotStage formula={'C = U Δt / h = ' + courant.toFixed(2)} status={badge} tone={tone}>
      <ChannelBench computed={computed} time={time} width={width} courant={courant} steps={steps} />
      <SeriesKey entries={[[ 'Computed above zero', 'positive'], ['Below −' + hatchThreshold + ' kg/m³ (unphysical)', 'negative'], ['Exact position', 'reference']]} />
      <Chart label="Exact and computed tracer concentration in the periodic channel" xLabel="Distance (m)"
        yLabel={scale === 1 ? 'Concentration (kg/m³)' : 'c ÷ ' + scale + ' (kg/m³)'}
        xDomain={[0, domainLength]} yDomain={fits ? [-.5, 1.5] : [-range, range]}
        xTicks={[0, 1, 2, 3, 4]} yTicks={fits ? [-.5, 0, .5, 1, 1.5] : [-range, 0, range]} height={250}>
        {(x, y, top, bottom, left, right) => <>
          {hasUndershoot && <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke={ink.wall} />}
          <PlotLine name="Exact cell averages" points={cellSteps(exact, width, scale)} x={x} y={y} width={3.2} />
          <PlotLine name="Computed cell averages" tone="model" points={cellSteps(computed, width, scale)} x={x} y={y} />
          {steps === 1 && courant === 1.2 && scheme === 'upwind' && [min,max].map(v => {
            const cx = x((computed.indexOf(v)+.5)*width);
            return <g key={v}>
              <circle cx={cx} cy={y(v)} r="3" fill={ink.model}/>
              <Tag x={cx-8} y={y(v)+(v<0 ? 16 : -7)} anchor="end" size={13}>{v.toFixed(1)}</Tag>
            </g>;
          })}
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
      {compare && <LabSelect name="Transport scheme" choices={Object.entries(schemes)} value={scheme} onChange={value => { setPlaying(false); setScheme(value); }} />}
      <LabSelect name="Transport grid" choices={cellCounts.map(count => [count, count + ' cells'])}
        value={cells} onChange={value => { setPlaying(false); setCells(Number(value)); }} />
      <Slider name="Courant number (cell widths travelled per step)" min={0} max={1.2} step={0.05} value={courant}
        onChange={value => { setPlaying(false); setCourant(value); }} format={value => value.toFixed(2)} />
      <Slider name="Requested time steps" min={0} max={stepLimit} value={requestedSteps}
        onChange={stepTo} format={value => value + (value === 1 ? ' step' : ' steps')} />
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
      ['Lowest value', concentration(min) + ' kg/m³'],
      ['Highest value', concentration(max) + ' kg/m³'],
      ...(compare ? [['RMS error', concentration(rmsError) + ' kg/m³']] : []),
      ...(!compare || numericalDiffusivity === null ? [] : [['Upwind numerical diffusivity', numericalDiffusivity.toFixed(4) + ' m²/s']]),
    ]} />
    <Takeaway>{!steps ? 'No step has moved the pulse yet.' :
      !courant ? 'At C = 0 no physical time passes.' :
      scheme === 'centred' ? 'Centred differences with a forward time step amplify some waves. The signed mass still balances even when the pulse grows.' :
      !stable ? 'The update tries to move farther than one cell. Negative concentrations are unphysical even if the mass still balances.' :
      courant === 1 ? 'Each step shifts the pulse exactly one cell. The computed line covers the exact values.' :
      scheme === 'upwind' ? 'Each cell keeps part of its dye and passes the rest downstream. This spreads the pulse even without physical mixing.' :
      'The Lax–Wendroff correction can produce small oscillations at the sharp edges. Check the lowest value as well as the mass.'}</Takeaway>
    <p className="lab-caption">The outline tracks the true edges. The graph compares cell averages. Negative concentrations are unphysical. Hatching starts below −{hatchThreshold} kg/m³. Stronger shading or hatching means a larger magnitude, up to 1 kg/m³. The graph and table include values close to zero. {fits ? 'The vertical range is fixed from −0.5 to 1.5.' : 'Scale expanded to fit large errors.'} Read the multiplier on the concentration axis. The periodic 4 m channel has 1 m/s speed, a 1 m² section and zero physical diffusivity. This model has no measured plume or field boundary.</p>
    <ExactValues label="Concentration and signed error by cell" columns={['Centre (m)', 'Exact (kg/m³)', 'Computed (kg/m³)', 'Error (kg/m³)']}
      rows={computed.map((value, i) => [(width * (i + 0.5)).toFixed(3), concentration(exact[i]), concentration(value),
        concentration(value - exact[i])])} />
  </CfdLab>;
}
