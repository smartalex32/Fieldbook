import React, { useState } from 'react';
import { Axes, color, Metrics } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Plot, Range, Select, Toggle } from './LabParts.jsx';
import { BANDS, fixed } from './models/common.js';
import { fitMotion, lineOfSight, motionSeries } from './models/deformation.js';

function Projection() {
  const [east, setEast] = useState(0);
  const [north, setNorth] = useState(0);
  const [up, setUp] = useState(-10);
  const [incidence, setIncidence] = useState(39);
  const [heading, setHeading] = useState('347');
  const { vector, contributions, displacement } = lineOfSight({ east, north, up, incidence, heading: Number(heading) });
  const bars = [...contributions, displacement];
  const headings = ['East', 'North', 'Up', 'LOS'];
  const span = 5 * Math.ceil(Math.max(5, ...bars.map(Math.abs)) / 5);
  return <>
    <div className="sar-controls">
      <Select name="Right-looking heading" value={heading} onChange={setHeading}
        options={[['347', 'Ascending · 347°'], ['193', 'Descending · 193°'], ['0', 'Northbound · 0°']]} />
      <Range name="Incidence from reference vertical" min={15} max={65} value={incidence} unit="°" onChange={setIncidence} />
      <Range name="East motion" value={east} min={-40} max={40} unit="mm" onChange={setEast} />
      <Range name="North motion" value={north} min={-40} max={40} unit="mm" onChange={setNorth} />
      <Range name="Upward motion" value={up} min={-40} max={40} unit="mm" onChange={setUp} />
    </div>
    <Axes label="Signed east, north and up contributions next to their line-of-sight sum"
      xLabel="Contribution to line of sight (mm)" yLabel="Motion component"
      xDomain={[-span, span]} xTicks={[-span, 0, span]} yDomain={[0, 4]} yTicks={[]} responsive>
      {(x, y, top, bottom) => <>
        <line x1={x(0)} x2={x(0)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="3 4" />
        {bars.map((value, i) => {
          const position = y(3.5 - i);
          return <g key={headings[i]}>
            <text x={x(-span) + 4} y={position - 8}>{headings[i]}</text>
            <line x1={x(0)} x2={x(value)} y1={position + 4} y2={position + 4} stroke={color.teal} strokeWidth="4" />
            <circle cx={x(value)} cy={position + 4} r="4" fill={i === 3 ? color.teal : 'var(--plot)'} stroke={color.teal} />
          </g>;
        })}
      </>}
    </Axes>
    <Metrics items={[
      ['Line-of-sight displacement', fixed(displacement, 2) + ' mm'],
      ['Direction', displacement > 1e-8 ? 'Toward radar' : displacement < -1e-8 ? 'Away from radar' : 'No observed change'],
    ]} />
    <DataTable name="projection contributions" headers={['Axis', 'Motion (mm)', 'Direction cosine', 'Contribution (mm)']}
      rows={headings.slice(0, 3).map((name, i) => [name, [east, north, up][i], fixed(vector[i], 5), fixed(contributions[i], 3)])} />
  </>;
}

function TimeSeries() {
  const [velocity, setVelocity] = useState(-8);
  const [season, setSeason] = useState(6);
  const [noise, setNoise] = useState(2);
  const [annual, setAnnual] = useState(true);
  const [cycleError, setCycleError] = useState(false);
  const observations = motionSeries({ velocity, season, noise, cycleError, wavelength: BANDS.c.wavelength });
  const fit = fitMotion(observations, annual);
  const span = 10 * Math.ceil(Math.max(10, ...observations.flatMap(({ truth, observed }) => [Math.abs(truth), Math.abs(observed)]), ...fit.fitted.map(Math.abs)) / 10);
  return <>
    <div className="sar-controls">
      <Range name="True line-of-sight rate" value={velocity} min={-25} max={25} unit="mm/yr" onChange={setVelocity} />
      <Range name="Annual motion amplitude" value={season} min={0} max={20} unit="mm" onChange={setSeason} />
      <Range name="Observation noise standard deviation" value={noise} min={0} max={12} unit="mm" onChange={setNoise} />
      <Toggle name="Fit an annual cycle" value={annual} onChange={setAnnual} />
      <Toggle name="Add a one-cycle error at year one" value={cycleError} onChange={setCycleError} />
    </div>
    <Plot label="Relative line-of-sight displacement sampled every 12 days"
      xLabel="Time since first acquisition (years)" yLabel="Towards radar (mm)"
      xDomain={[0, 2]} xTicks={[0, 0.5, 1, 1.5, 2]} yDomain={[-span, span]} yTicks={[-span, 0, span]}
      series={[
        { data: observations.map(point => [point.time, point.truth]), tone: color.muted, dash: '5 4' },
        { data: observations.map((point, i) => [point.time, fit.fitted[i]]), tone: color.teal },
      ]}
      points={observations.map(point => ({ x: point.time, y: point.observed, tone: color.blue, hollow: true }))} />
    <p className="sar-legend">Dashed · true motion. Solid · fitted motion. Open points · observations.</p>
    <Metrics items={[
      ['Estimated rate', fixed(fit.velocity, 2) + ' mm/yr'],
      ['Estimated annual amplitude', fit.annualAmplitude === null ? 'Line fit only' : fixed(fit.annualAmplitude, 2) + ' mm'],
      ['Root-mean-square residual', fixed(fit.rms, 2) + ' mm'],
    ]} />
    <DataTable name="time-series samples" headers={['Time (years)', 'True (mm)', 'Observed (mm)', 'Fitted (mm)']}
      rows={observations.filter((_, i) => i % 5 === 0).map((point, i) => [
        fixed(point.time, 3), fixed(point.truth, 3), fixed(point.observed, 3), fixed(fit.fitted[i * 5], 3),
      ])} />
  </>;
}

export default function Deformation({ initialView = 'projection' }) {
  const [view, setView] = useState(initialView);
  return <Lab frame="Local east, north and up · stable ground reference · c = 299,792,458 m/s"
    assumptions="Projection assumes a right-looking sensor and a flat reference surface. The time series samples relative motion every 12 days with seeded noise and can inject one half-wavelength error. It omits correlated atmosphere and orbit errors.">
    <Select name="Deformation view" value={view} onChange={setView} options={[['projection', 'Line-of-sight projection'], ['series', 'Time-series fit']]} />
    {view === 'projection' ? <Projection /> : <TimeSeries />}
  </Lab>;
}
