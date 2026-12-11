import React, { useState } from 'react';
import {
  burtonStorm, dynamicPressure, ecssStandoff, GEOSTATIONARY_RE, pressureBalanceStandoff,
  shueMagnetopause, syntheticCmeDriver,
} from './models.js';
import { Band, chart, Controls, Curve, ExactValues, indexed, Metrics, ModelNote, number, Plot, Select, Slider, unit } from './views.jsx';

const presets = {
  quiet: [5, 400, 0, 2],
  stream: [12, 550, -5, 6],
  sheath: [25, 750, -12, 8],
  compression: [30, 800, -20, 9],
};
const scale = [['G1', 'Kp 5', 'Geomagnetic storm'], ['G2', 'Kp 6', 'Geomagnetic storm'],
  ['G3', 'Kp 7', 'Geomagnetic storm'], ['G4', 'Kp 8 through 9−', 'Geomagnetic storm'], ['G5', 'Kp 9', 'Geomagnetic storm'],
  ['S1–S5', '10 to 100,000 pfu', 'Protons ≥10 MeV'], ['R1–R5', 'M1 to X20', 'Peak X-ray irradiance']];

function NosePlot({ shape, low, high }) {
  // Keep the full band in view at the weakest wind settings.
  const scale = 5.5;
  const x = (value) => 182 + scale * value;
  const y = (value) => 130 - scale * value;
  const points = (offset) => indexed(65, i => {
    const theta = (i - 32) * 2.65 * Math.PI / 180;
    const radius = shape.radiusAt(theta) + offset;
    return [-radius * Math.cos(theta), radius * Math.sin(theta)];
  });
  return <figure className="lab-figure extra-plot square-plot">
    <svg viewBox="0 0 320 260" role="img" aria-label="Sunward magnetopause with Earth, geostationary orbit and a shaded boundary sensitivity band">
      <Band lower={points(low - shape.r0)} upper={points(high - shape.r0)} x={x} y={y} />
      <Curve points={points(0)} x={x} y={y} />
      <circle cx={x(0)} cy={y(0)} r={scale * GEOSTATIONARY_RE} fill="none" stroke={chart.physical} strokeWidth="2" />
      <circle cx={x(0)} cy={y(0)} r={scale} fill={chart.physical} />
      <path d={'M' + x(-shape.r0) + ' ' + y(0) + 'H' + x(-1)} stroke={chart.nominal} strokeDasharray="2 4" />
      <path d="M17 130h40l-5-4m5 4-5 4" fill="none" stroke="currentColor" />
      <text x="17" y="118">Wind</text><text x="195" y="134">Earth</text>
      <path d="M215 146l13 10h12" stroke={chart.physical} fill="none" />
      <text x="244" y="160">GEO orbit</text>
    </svg>
    <figcaption>Dashed line · Shue boundary. Shaded band · ±0.8 Earth radii.</figcaption>
  </figure>;
}

function Standoff() {
  const [preset, setPreset] = useState('quiet');
  const [[density, speed, bz, kp], setWind] = useState(presets.quiet);
  const update = (index) => (value) => {
    setPreset('custom');
    setWind(wind => wind.with(index, value));
  };
  const pressure = dynamicPressure(density, speed);
  const dipoleNose = number(pressureBalanceStandoff(pressure)) + ' Earth radii';
  const ecssNose = number(ecssStandoff(density, speed)) + ' Earth radii';
  const shape = shueMagnetopause(bz, pressure * 1e9);
  const low = shape.r0 - .8;
  const high = shape.r0 + .8;
  const g = kp >= 5 ? 'G' + (kp - 4) : 'Below G1';
  const exposure = high < GEOSTATIONARY_RE ? 'Nose inside geostationary orbit across band'
    : low < GEOSTATIONARY_RE ? 'Sensitivity band overlaps geostationary orbit' : 'Nose outside geostationary orbit across band';
  return <>
    <Controls>
      <Select name="Synthetic wind preset" value={preset} onChange={key => { setPreset(key); if (key !== 'custom') setWind(presets[key]); }}
        options={[[ 'quiet', 'Quiet solar wind' ], ['stream', 'Fast stream'], ['sheath', 'Compressed sheath'], ['compression', 'Strong compression'], ['custom', 'Custom inputs']]} />
      <Slider name="Proton density" value={density} onChange={update(0)} min={1} max={40} format={unit('cm⁻³')} />
      <Slider name="Wind speed" value={speed} onChange={update(1)} min={300} max={1000} step={25} format={unit('km/s')} />
      <Slider name="North–south field Bz" value={bz} onChange={update(2)} min={-30} max={20} format={unit('nT')} />
      <Slider name="Synthetic planetary Kp" value={kp} onChange={update(3)} min={0} max={9} format={unit('Kp')} />
    </Controls>
    <NosePlot shape={shape} low={low} high={high} />
    <Metrics items={[
      ['Physics · dynamic pressure', number(pressure * 1e9) + ' nPa'],
      ['Physics · dipole pressure balance', dipoleNose],
      ['ECSS · pressure-only fit', ecssNose],
      ['Empirical · Shue nose', number(shape.r0) + ' ± 0.8 Earth radii'],
      ['Decision screen', exposure],
    ]} />
    <p><strong>Geomagnetic storm scale for synthetic Kp</strong> {['Below G1', 'G1', 'G2', 'G3', 'G4', 'G5'].map(item => <React.Fragment key={item}>{item === g ? <strong> [{item}] </strong> : ' ' + item + ' '}</React.Fragment>)}</p>
    <ModelNote>The shaded band is an illustrative sensitivity allowance around the Shue fit. Local time and boundary shape matter for a crossing. Kp is a separate scenario input. Pressure and the fitted nose do not determine a geomagnetic storm level.</ModelNote>
    <ExactValues title="Inspect standoff estimates and space weather scale inputs" columns={['Quantity', 'Input or result', 'Basis']} rows={[
      ['Dipole balance', dipoleNose, 'Physics approximation'],
      ['ECSS balance', ecssNose, 'Pressure-only fit'],
      ['Shue band', number(low) + '–' + number(high) + ' Earth radii', 'Empirical fit and teaching allowance'],
      ['GEO orbit radius', number(GEOSTATIONARY_RE, 4) + ' Earth radii', 'Reference geometry'],
      ...scale,
    ]} />
  </>;
}

function Storm() {
  const [speed, setSpeed] = useState(800);
  const [bz, setBz] = useState(-20);
  const [duration, setDuration] = useState(12);
  const simulate = (cloudBz) => burtonStorm({
    driver: syntheticCmeDriver({ cmeSpeedKmS: speed, cloudBz, cloudHours: duration }),
    hours: 48, stepHours: .25,
  });
  const model = simulate(bz);
  const stronger = simulate(bz - 2);
  const weaker = simulate(bz + 2);
  const dst = model.series.map(point => [point.hour, point.dst]);
  const lower = stronger.series.map((point, i) => [point.hour, Math.min(point.dst, weaker.series[i].dst)]);
  const upper = stronger.series.map((point, i) => [point.hour, Math.max(point.dst, weaker.series[i].dst)]);
  const min = Math.min(-50, Math.floor(stronger.minimum.dst / 50) * 50);
  return <>
    <Controls>
      <Slider name="Ejection speed" value={speed} onChange={setSpeed} min={400} max={1000} step={25} format={unit('km/s')} />
      <Slider name="Cloud field Bz" value={bz} onChange={setBz} min={-30} max={20} format={unit('nT')} />
      <Slider name="Cloud duration" value={duration} onChange={setDuration} min={2} max={24} format={unit('h')} />
    </Controls>
    <Plot label="Modelled Dst over time with a band for cloud field uncertainty" xLabel="Hours" yLabel="Dst (nT)"
      xDomain={[0, 48]} yDomain={[min, 50]} xTicks={[0, 12, 24, 36, 48]} yTicks={[min, Math.round(min / 2), 0, 50]}>
      {(x, y) => <><Band lower={lower} upper={upper} x={x} y={y} /><Curve points={dst} x={x} y={y} />
        <line x1={x(12)} x2={x(12)} y1={y(min)} y2={y(50)} stroke={chart.physical} strokeDasharray="2 4" />
        <line x1={x(12 + duration)} x2={x(12 + duration)} y1={y(min)} y2={y(50)} stroke={chart.physical} strokeDasharray="2 4" /></>}
    </Plot>
    <Metrics items={[
      ['Synthetic cloud interval', 'Hour 12–' + (12 + duration)],
      ['Empirical · minimum Dst', number(model.minimum.dst) + ' nT at hour ' + number(model.minimum.hour)],
      ['Sensitivity · minimum Dst', number(stronger.minimum.dst) + ' to ' + number(weaker.minimum.dst) + ' nT'],
      ['Empirical · closest nose', number(model.closest.standoff) + ' Earth radii at hour ' + number(model.closest.hour)],
    ]} />
    <ModelNote>The Burton model starts from quiet wind. A sheath arrives at hour 6, then a cloud passes between the dotted lines. The shaded band reruns the model with cloud field shifted by ±2 nT. This is a sensitivity case. A storm alert needs observation-based indices.</ModelNote>
    <ExactValues title="Inspect synthetic drivers and storm response" columns={['Hour', 'Wind phase', 'Pressure (nPa)', 'Dst (nT)', 'Nose (Earth radii)']}
      rows={model.series.filter((_, i) => i % 24 === 0).map(p => [p.hour, p.phase, number(p.pressureNpa), number(p.dst), number(p.standoff)])} />
  </>;
}

export default function MagnetosphereLab({ mode = 'standoff' }) {
  return <div className="extra-lab">{mode === 'storm' ? <Storm /> : <Standoff />}</div>;
}
