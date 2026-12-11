import React, { useState } from 'react';
import { Lab, Slider, Trace, fixed, format, percent, samplesBetween } from './LabParts.jsx';
import { slewSimulation } from './models.js';

export default function Slew({ view }) {
  const [inertia, setInertia] = useState(15);
  const [angleDeg, setAngle] = useState(30);
  const [naturalFrequency, setFrequency] = useState(0.16);
  const [dampingRatio, setDamping] = useState(0.7);
  const [maxTorque, setTorque] = useState(0.05);
  const [maxMomentum, setMomentum] = useState(view === 'momentum' ? 0.4 : 1);
  const durationS = 120;
  const result = slewSimulation({ inertia, angleDeg, naturalFrequency, dampingRatio, maxTorque, maxMomentum, durationS });
  const values = result.samples.map(([time, angle, , wheel]) => [time, view === 'momentum' ? wheel : angle]);
  const range = view === 'momentum'
    ? [-maxMomentum * 1.15, maxMomentum * 1.15]
    : [
      Math.floor(Math.min(0, angleDeg, ...values.map(point => point[1])) / 10) * 10 - 5,
      Math.ceil(Math.max(0, angleDeg, ...values.map(point => point[1])) / 10) * 10 + 5,
    ];
  return <Lab scope="Input: inertia, demanded angle and wheel limits. Model: single-axis feedback. Decision: settle within ±2% without exhausting authority."
    controls={<>
      <Slider name="Moment of inertia" min={5} max={30} value={inertia} onChange={setInertia} format={format('kg·m²')} />
      <Slider name="Requested angle" min={-60} max={60} value={angleDeg} onChange={setAngle} format={format('°')} />
      <Slider name="Controller natural frequency" min={0.06} max={0.28} step={0.01} value={naturalFrequency} onChange={setFrequency} format={format('rad/s', 2)} />
      <Slider name="Damping ratio" min={0.2} max={1.4} step={0.1} value={dampingRatio} onChange={setDamping} format={value => fixed(value, 1)} />
      <Slider name="Wheel torque limit" min={0.01} max={0.3} step={0.01} value={maxTorque} onChange={setTorque} format={format('N·m', 2)} />
      <Slider name="Wheel momentum limit" min={0.05} max={3} step={0.05} value={maxMomentum} onChange={setMomentum} format={format('N·m·s', 2)} />
    </>}
    metrics={[
      ['Final angle', fixed(result.finalAngleDeg, 2) + '°'],
      ['Settling time', result.settlingS === null ? 'Outside band at end of run' : fixed(result.settlingS, 1) + ' s'],
      ['Overshoot along the target direction', percent(result.overshootFraction)],
      ['Peak applied torque', fixed(result.peakTorque, 3) + ' N·m'],
      ['Actuator limits', [result.torqueLimited && 'Torque clipped', result.momentumLimited && 'Momentum saturated'].filter(Boolean).join(' · ') || 'Neither limit reached'],
    ]}
    assumptions="One rigid axis, perfect angle and rate sensing, proportional–derivative control and an initially stationary wheel. No flexible modes, environmental torque or cross-axis coupling."
    headers={['Sample time (s)', 'Angle (°)', 'Rate (°/s)', 'Stored momentum (N·m·s)']}
    rows={result.samples.filter(sample => sample[0] % 20 === 0).map(([time, angle, rate, wheel]) =>
      [time, fixed(angle, 3), fixed(rate, 3), fixed(wheel, 3)])}>
    <Trace label={view === 'momentum' ? 'Wheel momentum and upper and lower wheel limits' : 'Modelled slew angle and target angle'}
      xLabel="Time (s)" yLabel={view === 'momentum' ? 'Wheel momentum (N·m·s)' : 'Body angle (°)'}
      xRange={[0, durationS]} yRange={range} xTicks={[0, 30, 60, 90, 120]}
      yTicks={samplesBetween(...range, 4).map(value => Number(fixed(value, 2)))}
      lines={[{ name: 'Dashed · single-axis estimate', data: values }]}
      limits={view === 'momentum'
        ? [{ name: 'Dash-dot · positive wheel limit', value: maxMomentum }, { name: 'Dash-dot · negative wheel limit', value: -maxMomentum }]
        : [{ name: 'Dash-dot · target angle', value: angleDeg }]} />
  </Lab>;
}
