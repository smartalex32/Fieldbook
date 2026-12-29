import React, { useId, useMemo, useState } from 'react';
import { c, Dot, Label, Line } from '../figures/parts.jsx';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Axes, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { compareForces, compareSteps } from './propagation-model.js';

function formatDistance(meters) {
  const abs = Math.abs(meters);
  if (abs >= 1000) return fixed(meters / 1000, 2) + ' km';
  if (abs >= 10) return fixed(meters, 1) + ' m';
  return fixed(meters, 3) + ' m';
}

function niceTopValue(max) {
  const safe = Math.max(0.001, max);
  const mag = 10 ** Math.floor(Math.log10(safe));
  return Math.ceil(safe / mag) * mag;
}

function SeparationPlot({ samples, label }) {
  const clipId = useId();
  const end = samples.at(-1).elapsed / 60;
  const maxMeters = Math.max(...samples.map(item => item.separation));
  const maximumKm = maxMeters >= 2000;
  const divisor = maximumKm ? 1000 : 1;
  const topValue = niceTopValue(maxMeters / divisor);
  return (
    <Axes
      label={label}
      xLabel="Elapsed time (min)"
      yLabel={maximumKm ? 'Separation (km)' : 'Separation (m)'}
      yUnit={maximumKm ? 'Separation (km)' : 'Separation (m)'}
      xDomain={[0, end]}
      yDomain={[0, topValue]}
      xTicks={[0, ...[0.25, 0.5, 0.75, 1].map(fraction => Math.floor(end * fraction))]}
      yTicks={[0, ...[0.5, 1].map(fraction => Number((topValue * fraction).toPrecision(3)))]}
      fitContainer
      height={254}
    >
      {(x, y, top, bottom, left, right) => {
        const coords = samples.map(item => [x(item.elapsed / 60), y(item.separation / divisor)]);
        const linePts = coords.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
        const areaPath = coords.length > 1
          ? `M ${coords[0][0].toFixed(1)} ${bottom.toFixed(1)} `
            + coords.map(([px, py]) => `L ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
            + ` L ${coords.at(-1)[0].toFixed(1)} ${bottom.toFixed(1)} Z`
          : '';
        const [endX, endY] = coords.at(-1);

        return (
          <>
            <defs>
              <clipPath id={clipId}>
                <rect x={left} y={top} width={right - left} height={bottom - top} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              {areaPath && <path d={areaPath} fill="var(--lab-wave)" fillOpacity="0.11" />}
              <polyline
                fill="none"
                stroke="var(--lab-wave)"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={linePts}
              />
              <circle cx={endX} cy={endY} r="4.2" fill="var(--lab-wave)" stroke="var(--lab-plot)" strokeWidth="1.6" />
            </g>
          </>
        );
      }}
    </Axes>
  );
}

function DriftPlot({ samples }) {
  const duration = samples.at(-1).elapsed / 60;
  const drift = samples.map(s => s.drift);
  const magnitude = Math.max(...drift.map(Math.abs), 1e-15);
  const exponent = Math.floor(Math.log10(magnitude));
  const unit = 10 ** exponent;
  const lo = Math.floor(Math.min(...drift) / unit), hi = Math.ceil(Math.max(...drift) / unit);
  return <Axes label="Relative energy drift over one orbit" fitContainer height={254}
    xDomain={[0, duration]} yDomain={[lo, hi]}
    xTicks={[0, 0.25, 0.5, 0.75, 1].map(f => Math.floor(f * duration))}
    yTicks={[lo, (lo + hi) / 2, hi]}
    xLabel="Elapsed time (min)" yLabel={'Fraction × 10^' + exponent}>
    {(x, y) => <>
      <Line from={[x(0), y(0)]} to={[x(duration), y(0)]} dash="5 3" />
      <polyline points={samples.map((s, i) => [x(s.elapsed / 60), y(drift[i] / unit)]).join(' ')}
        stroke={c.accent} strokeWidth="2.5" fill="none" />
    </>}
  </Axes>;
}

export function PropagationLab() {
  const [maxStep, setMaxStep] = useState(120);
  const [eccentricity, setEccentricity] = useState(0.20);

  const { series, step, momentumDrift, orbitPeriodMin } = useMemo(
    () => compareSteps(eccentricity, maxStep), [eccentricity, maxStep]);
  const { separation: finalSep, drift: energyDrift } = series.at(-1);
  return (
    <LabInstrument>
      <div className="lab-dual-stage">
        <PlotStage
          formula="Position gap"
          status={finalSep.toFixed(3) + ' m'}
          captionLeft={'One orbit · ' + fixed(orbitPeriodMin, 1) + ' min'}
          captionRight={'Step ' + fixed(step, 2) + ' s'}>
          <SeparationPlot samples={series} label="RK4 minus Kepler position magnitude" />
        </PlotStage>
        <PlotStage formula="Energy drift" status={energyDrift.toExponential(2)}
          captionLeft="Change as a fraction of initial energy magnitude"
          captionRight={series.length - 1 + ' steps'}>
          <DriftPlot samples={series} />
        </PlotStage>
      </div>
      <div className="lab-controls">
        <ControlGroup title="Integrator & orbit">
          <Slider name="Maximum RK4 step" value={maxStep} min={10} max={180} step={5} format={value => value + ' s'} onChange={setMaxStep} />
          <Slider name="Eccentricity" value={eccentricity} min={0} max={0.55} step={0.01} format={value => fixed(value, 2)} onChange={setEccentricity} />
        </ControlGroup>
      </div>

      <p className="lab-caption">Both vertical scales adjust to the largest change. Compare the end readings above each plot.</p>
      <Metrics items={[
        ['Actual RK4 step', fixed(step, 2) + ' s'],
        ['Final position separation', finalSep.toFixed(3) + ' m'],
        ['Relative energy drift', energyDrift.toExponential(2)],
        ['Relative angular momentum drift', momentumDrift.toExponential(2)],
      ]} />
    </LabInstrument>
  );
}

function Effects({ j2, rate, dragMag, srpMag }) {
  const x = value => 38 + (Math.log10(value)+8)*81;
  const top = j2 ? 136 : 0;
  return <svg role="img" aria-label="Starting accelerations on one logarithmic scale, with mean node drift when enabled"
    viewBox={'0 0 400 '+(top+211)} style={{ width: '100%', maxWidth: 510, alignSelf: 'center' }}>
    {j2 && <>
      <Label x={200} y={28}>Mean node drift (°/day)</Label>
      <Line from={[42,69]} to={[358,69]} />
      {[-8,-4,0,4,8].map(n=><g key={n}>
        <Line from={[200+n*19.75,63]} to={[200+n*19.75,75]} />
        <Label x={200+n*19.75} y={96}>{n}</Label>
      </g>)}
      <Line from={[200,69]} to={[200+rate*19.75,69]} color={c.primary} width={6} />
      <Dot at={[200+rate*19.75,69]} color={c.accent} r={6} />
      <Label x={42} y={123}>West</Label>
      <Label x={358} y={123}>East</Label>
    </>}
    <g transform={'translate(0 '+top+')'}>
      {['10⁻⁸','10⁻⁷','10⁻⁶','10⁻⁵','10⁻⁴'].map((tick,i)=><g key={tick}>
        <Line from={[38+81*i,44]} to={[38+81*i,141]} color={c.grid} />
        <Label x={38+81*i} y={164}>{tick}</Label>
      </g>)}
      {[[dragMag,'Drag'],[srpMag,'Sunlight']].map(([amount,name],i)=>{
        const y=53+i*75;
        return <g key={name}>
          <Label x={35} y={y-21} anchor="start">{name}</Label>
          <Label x={365} y={y-21} anchor="end">{amount ? amount.toExponential(3) : '0'} m/s²</Label>
          <Line from={[38,y]} to={[362,y]} />
          {amount>0 && <Dot at={[x(amount),y]} r={7} color={i?c.accent:c.primary} />}
        </g>;
      })}
      <Label x={200} y={196}>Acceleration (m/s²) · each step ×10</Label>
    </g>
  </svg>;
}

export function PerturbationLab({ air = false }) {
  const [j2, setJ2] = useState(!air);
  const [drag, setDrag] = useState(air);
  const [radiation, setRadiation] = useState(false);
  const [inclination, setInclination] = useState(98);
  const [areaPerMass, setAreaPerMass] = useState(0.02);
  const [densityScale, setDensityScale] = useState(1);
  const [hours, setHours] = useState(4);
  const { difference, axisDelta, dominant, dragMag, srpMag, rate } = useMemo(
    () => compareForces(hours, inclination, { j2, drag, radiation, areaPerMass, densityScale }),
    [hours, inclination, j2, drag, radiation, areaPerMass, densityScale]);
  const finalSep = difference.at(-1).separation;
  const rateText = (Math.abs(rate) < 1e-8 ? 0 : rate).toFixed(5) + ' °/day';
  return <LabInstrument>
    <div className="lab-dual-stage">
      <PlotStage formula="Position gap" status={formatDistance(finalSep)}
        captionLeft="Compared with central gravity alone" captionRight="Scale follows peak gap">
        <SeparationPlot samples={difference} label="Distance from the central gravity path" />
      </PlotStage>
      <PlotStage formula={j2 ? 'Mean drift' : 'Starting accelerations'}
        status={j2 ? rateText : dragMag ? 'Drag '+dragMag.toExponential(2)+' m/s²' : srpMag ? 'Light '+srpMag.toExponential(2)+' m/s²' : '0 m/s²'} statusLive>
        <Effects {...{ j2, rate, dragMag, srpMag }} />
      </PlotStage>
    </div>
    <div className="lab-controls">
      <ControlGroup title="Forces">
        {!air && <Slider name="Inclination" value={inclination} min={10} max={170} format={value => value + '°'} onChange={setInclination} />}
        <ChipToggle label="Earth oblateness (J2)" checked={j2} onChange={setJ2} />
        <ChipToggle label="Atmospheric drag" checked={drag} onChange={setDrag} />
        <ChipToggle label="Solar radiation pressure" checked={radiation} onChange={setRadiation} />
      </ControlGroup>
      <ControlGroup title="Orbit and environment">
        {(drag || radiation) && <Slider name="Area per mass" value={areaPerMass} min={0.005} max={0.1} step={0.005} format={value => fixed(value, 3) + ' m²/kg'} onChange={setAreaPerMass} />}
        {drag && <Slider name="Density multiplier" value={densityScale} min={0} max={5} step={0.5} format={value => fixed(value) + '×'} onChange={setDensityScale} />}
        {air && <Slider name="Inclination" value={inclination} min={10} max={170} format={value => value + '°'} onChange={setInclination} />}
        <Slider name="Propagation span" value={hours} min={1} max={6} step={0.5} format={value => value + ' h'} onChange={setHours} />
      </ControlGroup>
    </div>
    <Metrics items={[
      ['Final position separation', formatDistance(finalSep)],
      ['Largest gap so far', formatDistance(Math.max(...difference.map(sample => sample.separation)))],
      ['Final semimajor axis difference', formatDistance(axisDelta)],
      ['First-order J2 nodal rate', rateText],
      ['Largest initial correction', dominant],
    ]} />
    <p className="lab-caption">Both paths start on the same 500 km circular orbit and use 20 s steps.
      On this logarithmic scale a tenfold increase moves a dot one tick right. Zero has no dot.
      {dragMag > 0 && srpMag > 0 && ' At the start, drag is '+(dragMag/srpMag).toFixed(1)+' times as strong as sunlight.'}
      {dragMag > 0 && !j2 && !radiation && ' Drag leaves the craft ahead of the drag-free path. Its semimajor axis is '+formatDistance(-axisDelta)+' lower.'}
      {j2 && ' The node rate averages the effect of the bulge over an orbit.'}</p>
  </LabInstrument>;
}
