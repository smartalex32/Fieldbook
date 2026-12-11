import React, { useState } from 'react';
import { altitudeAtYears, cycleF107, decayRate, densityScaleHeight, orbitalLifetime, thermosphereDensity } from './models.js';
import { Band, chart, Controls, Curve, ExactValues, indexed, Metrics, ModelNote, number, Plot, Select, Slider, unit } from './views.jsx';

const activity = {
  quiet: [65, 7],
  moderate: [140, 15],
  active: [250, 100],
  cycle: [65, 15],
};
const activityOptions = [
  ['quiet', 'Quiet · 65 sfu, ap 7'], ['moderate', 'Moderate · 140 sfu, ap 15'],
  ['active', 'Active · 250 sfu, ap 100'], ['cycle', 'Ideal 11-year cycle · ap 15'],
];

function ProfilePlot({ f107, ap, altitudeKm, density, factor }) {
  const values = indexed(27, i => {
    const h = 150 + i * 25;
    return [Math.log10(thermosphereDensity({ altitudeKm: h, f107, ap }).value), h];
  });
  const lower = values.map(([log, h]) => [log - Math.log10(factor), h]);
  const upper = values.map(([log, h]) => [log + Math.log10(factor), h]);
  const quiet = indexed(27, i => {
    const h = 150 + i * 25;
    return [Math.log10(thermosphereDensity({ altitudeKm: h, f107: 65, ap: 7 }).value), h];
  });
  return <Plot label="Global mean density profile with quiet reference and sensitivity band"
    xLabel="log₁₀ mass density (kg/m³)" yLabel="Altitude (km)" xDomain={[-16, -8]} yDomain={[150, 800]}
    xTicks={[-16, -14, -12, -10, -8]} yTicks={[150, 300, 450, 600, 800]}>
    {(x, y) => <><Band lower={lower} upper={upper} x={x} y={y} />
      <Curve points={quiet} x={x} y={y} stroke={chart.physical} dash="none" />
      <Curve points={values} x={x} y={y} />
      <circle cx={x(Math.log10(density))} cy={y(altitudeKm)} r="4" fill={chart.decision} /></>}
  </Plot>;
}

function LifetimePlot({ settings, factor, altitudeKm }) {
  const [nominal, slow, fast, quiet] = [
    settings, { ...settings, densityFactor: 1 / factor }, { ...settings, densityFactor: factor },
    { ...settings, f107: 65, ap: 7, cycle: null },
  ].map(orbitalLifetime);
  const horizon = Math.max(8, Math.ceil(Math.max(slow.years, quiet.years) / 5) * 5);
  const ticks = horizon > 30 ? [0, horizon / 2, horizon] : [...new Set([0, 3, 8, horizon])];
  const sample = run => indexed(161, i => {
    const time = horizon * i / 160;
    return [time, altitudeAtYears(run.track, time)];
  });
  const lifetime = run => run.capped ? '>' + run.years + ' y' : number(run.years) + ' y';
  const earlyLoss = run => number(altitudeKm - altitudeAtYears(run.track, 180 / 365.25));
  return <>
    <Plot label="Orbital altitude over time with high and low density sensitivity tracks" xLabel="Years from launch"
      yLabel="Altitude (km)" xDomain={[0, horizon]} yDomain={[150, 750]}
      xTicks={ticks} yTicks={[150, 350, 550, 750]}>
      {(x, y) => <>
        <Band lower={sample(fast)} upper={sample(slow)} x={x} y={y} />
        <Curve points={sample(quiet)} x={x} y={y} stroke={chart.physical} dash="none" />
        <Curve points={sample(nominal)} x={x} y={y} />
        <Curve points={[[8, 150], [8, 750]]} x={x} y={y} stroke={chart.decision} dash="2 4" />
      </>}
    </Plot>
    <Metrics items={[
      ['Model · time to 150 km', lifetime(nominal)],
      ['Sensitivity · time to 150 km', lifetime(fast) + ' to ' + lifetime(slow)],
      ['Model · 180-day drop', earlyLoss(nominal) + ' km'],
      ['Sensitivity · 180-day drop', earlyLoss(slow) + ' to ' + earlyLoss(fast) + ' km'],
      ['Eight-year launch-to-end screen', nominal.years > 8 ? 'Model exceeds the screen' : 'Model reaches 150 km by the screen'],
    ]} />
    <p>Solid line · quiet model. Dashed line · selected model. Dotted vertical line · eight-year comparison. Lines rest at 150 km after the model stops.</p>
    <ExactValues title="Inspect altitude and lifetime values" columns={['Years', 'Nominal altitude (km)', 'High density (km)', 'Low density (km)', 'Quiet (km)']}
      rows={[0, 180 / 365.25, 1, 3, 8, horizon].filter((value, i, list) => list.indexOf(value) === i)
        .map(time => [number(time), ...[nominal, fast, slow, quiet].map(run => number(altitudeAtYears(run.track, time), 5))])} />
  </>;
}

export default function DragDecayLab({ mode = 'profile' }) {
  const [altitudeKm, setAltitude] = useState(450);
  const [ballisticCoefficient, setCoefficient] = useState(75.8);
  const [preset, setActivity] = useState('moderate');
  const [factor, setFactor] = useState(2);
  const [f107, ap] = activity[preset];
  const cycle = preset === 'cycle' ? {} : null;
  const profile = mode === 'profile';
  const density = thermosphereDensity({ altitudeKm, f107, ap }).value;
  const rate = decayRate({ densityKgM3: density, altitudeKm, ballisticCoefficient }) * 86400;
  return <div className="extra-lab">
    <Controls>
      <Select name="Synthetic activity case" value={preset} onChange={setActivity} options={profile ? activityOptions.slice(0, 3) : activityOptions} />
      <Slider name="Initial altitude" value={altitudeKm} onChange={setAltitude} min={350} max={700} step={25} format={unit('km')} />
      {!profile && <Slider name="Ballistic coefficient" value={ballisticCoefficient} onChange={setCoefficient} min={30} max={150} step={.1} format={unit('kg/m²')} />}
      <Slider name="Density sensitivity factor" value={factor} onChange={setFactor} min={1} max={3} step={.5} format={value => '× or ÷ ' + value} />
    </Controls>
    {profile ? <ProfilePlot {...{ f107, ap, altitudeKm, density, factor }} /> : <LifetimePlot
      settings={{ startKm: altitudeKm, f107, ap, cycle, ballisticCoefficient, maxYears: 100 }} factor={factor} altitudeKm={altitudeKm} />}
    <Metrics items={[
      ['Empirical · initial density', density.toExponential(2) + ' kg/m³'],
      ['Sensitivity · density', (density / factor).toExponential(2) + ' to ' + (density * factor).toExponential(2) + ' kg/m³'],
      profile ? ['Model · local scale height', number(densityScaleHeight({ altitudeKm, f107, ap })) + ' km']
        : ['Physics · initial altitude rate', number(rate) + ' m/day'],
    ]} />
    <ModelNote>The density table uses NRLMSIS 2.1 global means for the March equinox. It averages over differences between day and night and across latitude, and does not represent different seasons. The band divides or multiplies density by the selected factor. Lifetime assumes a circular orbit and fixed coefficient, without atmospheric rotation or orbit maintenance. The 150 km stop and 100-year horizon are model boundaries.{cycle ? ' The ideal cycle starts at ' + cycleF107(0) + ' sfu and repeats every 11 years.' : ''}</ModelNote>
    {profile && <ExactValues title="Inspect profile reference values" columns={['Altitude (km)', 'Quiet (kg/m³)', 'Selected (kg/m³)', 'High sensitivity (kg/m³)']}
      rows={[150, 300, 400, 450, 600, 700, 800].map(h => {
        const selected = thermosphereDensity({ altitudeKm: h, f107, ap }).value;
        return [h, thermosphereDensity({ altitudeKm: h, f107: 65, ap: 7 }).value.toExponential(3), selected.toExponential(3), (selected * factor).toExponential(3)];
      })} />}
  </div>;
}
