import React, { useState } from 'react';
import { BudgetBars, Lab, Select, Slider, Trace, color, fixed, format, samplesBetween } from './LabParts.jsx';
import { disturbanceTorques, dumpingDipole, orbitalPeriodMinutes } from './models.js';

const microunit = format('µN·m', 1);

function TorqueView() {
  const [altitudeKm, setAltitude] = useState(550);
  const [densityUnits, setDensity] = useState(4);
  const [field, setField] = useState(30);
  const [dipole, setDipole] = useState(0.1);
  const [offVerticalDeg, setOffVertical] = useState(20);
  const [inertiaDifference, setInertia] = useState(8);
  const [area, setArea] = useState(0.5);
  const [offset, setOffset] = useState(0.08);
  const input = {
    altitudeKm, inertiaDifference, offVerticalDeg, residualDipoleAm2: dipole, magneticFieldT: field * 1e-6,
    sunlitAreaM2: area, reflectance: 0.3, solarOffsetM: offset, dragAreaM2: area, dragOffsetM: offset, density: densityUnits * 1e-12,
  };
  const result = disturbanceTorques(input);
  const doubled = disturbanceTorques({ ...input, density: 2 * input.density });
  const torques = [
    ['Gravity gradient', result.gravityGradient], ['Magnetic', result.magnetic],
    ['Solar pressure', result.solar], ['Aerodynamic', result.aerodynamic],
  ];
  const values = torques.map(([name, value]) => [name, value * 1e6]);
  const peak = Math.max(1, ...values.map(([, value]) => value));
  return <Lab scope="Input: orbital environment, geometry and offsets. Model: idealised disturbance magnitudes. Decision: investigate the dominant contributor."
    controls={<>
      <Slider name="Orbit altitude" min={350} max={1200} step={50} value={altitudeKm} onChange={setAltitude} format={format('km')} />
      <Slider name="Atmospheric density" min={0} max={10} step={0.5} value={densityUnits} onChange={setDensity} format={format('× 10⁻¹² kg/m³', 1)} />
      <Slider name="Magnetic field magnitude" min={5} max={65} value={field} onChange={setField} format={format('µT')} />
      <Slider name="Residual magnetic dipole" min={0} max={0.4} step={0.01} value={dipole} onChange={setDipole} format={format('A·m²', 2)} />
      <Slider name="Off-vertical angle" min={0} max={90} value={offVerticalDeg} onChange={setOffVertical} format={format('°')} />
      <Slider name="Inertia difference" min={0} max={20} value={inertiaDifference} onChange={setInertia} format={format('kg·m²')} />
      <Slider name="Projected solar and drag area" min={0.1} max={1.6} step={0.1} value={area} onChange={setArea} format={format('m²', 1)} />
      <Slider name="Solar and drag lever arm" min={0} max={0.20} step={0.01} value={offset} onChange={setOffset} format={format('m', 2)} />
    </>}
    metrics={[
      ['Largest effect', values.every(([, value]) => value === 0) ? 'Zero in this case' : values.reduce((largest, row) => row[1] > largest[1] ? row : largest)[0]],
      ['Sum of magnitudes', microunit(result.total * 1e6)],
      ['Drag torque at twice the density', microunit(doubled.aerodynamic * 1e6)],
    ]}
    assumptions="The estimates use circular orbital velocity, idealised projected areas, a reflectance of 0.3 and a drag coefficient of 2.2. Density and field are supplied independently. Magnitudes ignore changing directions. Use a signed time history to estimate secular momentum."
    headers={['Source', 'Nominal (µN·m)', 'Twice density (µN·m)']}
    rows={torques.map(([label, value], index) => [label, fixed(value * 1e6, 3), fixed((index === 3 ? doubled.aerodynamic : value) * 1e6, 3)])}>
    <BudgetBars label="Four estimated disturbance torque magnitudes on a common scale" unit="µN·m" max={peak * 1.12}
      limit={peak} limitLabel="Dashed line · largest displayed estimate" bars={values.map(([name, value]) => ({
        name, parts: [{ key: name, value, tone: color.lime, estimate: true }],
      }))} />
  </Lab>;
}

function MomentumView() {
  const [torque, setTorque] = useState(20);
  const [limit, setLimit] = useState(0.15);
  const [field, setField] = useState(30);
  const secondsToSaturation = torque ? limit / (torque * 1e-6) : null;
  const orbitMin = orbitalPeriodMinutes(550);
  const dipole = dumpingDipole({ momentumNms: 0.8 * limit, fieldT: field * 1e-6, timeS: 600 });
  const plotTime = 6;
  const times = samplesBetween(0, plotTime);
  const ramp = times.map(hours => [hours, hours * 3600 * torque * 1e-6]);
  const yMax = Math.max(limit * 1.2, ramp.at(-1)[1] * 1.08);
  return <Lab scope="Input: supplied signed mean torque and magnetic field magnitude. Model: constant disturbance on one axis. Limit: wheel headroom."
    controls={<>
      <Slider name="Mean secular torque magnitude" min={0} max={100} step={1} value={torque} onChange={setTorque} format={microunit} />
      <Slider name="Available wheel momentum" min={0.05} max={0.5} step={0.01} value={limit} onChange={setLimit} format={format('N·m·s', 2)} />
      <Slider name="Local magnetic field magnitude" min={5} max={65} value={field} onChange={setField} format={format('µT')} />
    </>}
    metrics={[
      ['Undumped saturation', secondsToSaturation === null ? 'Never saturates' : fixed(secondsToSaturation / 3600, 2) + ' h'],
      ['Momentum per orbit', fixed(orbitMin * 60 * torque * 1e-6, 3) + ' N·m·s'],
      ['Ideal dipole for a 10 min unload', fixed(dipole, 2) + ' A·m²'],
    ]}
    assumptions="The ramp shows the requested storage if no momentum is removed. The dipole estimate unloads 80% of the available momentum at constant perpendicular field in 600 seconds. Real field direction, residual disturbances and pointing reduce practical authority."
    headers={['Time (h)', 'Requested storage (N·m·s)', 'Wheel allowance']}
    rows={ramp.filter((_, index) => index % 10 === 0).map(([time, value]) => [
      fixed(time), fixed(value, 3), value <= limit ? 'Within headroom' : 'Beyond headroom',
    ])}>
    <Trace label="Undumped accumulated momentum versus the wheel limit" xLabel="Time (h)" yLabel="Momentum (N·m·s)"
      xRange={[0, plotTime]} yRange={[0, yMax]} xTicks={[0, 1.5, 3, 4.5, 6]}
      yTicks={samplesBetween(0, yMax, 4).map(value => Number(fixed(value, 2)))}
      lines={[{ name: 'Dashed · constant disturbance estimate', data: ramp }]}
      limits={[{ name: 'Dash-dot · wheel momentum limit', value: limit }]} />
  </Lab>;
}

export default function Disturbance() {
  const [view, setView] = useState('torques');
  return <div className="extra-lab spacecraft-lab">
    <Select name="Disturbance view" value={view} onChange={setView} choices={[
      ['torques', 'Compare environmental magnitudes'], ['momentum', 'Estimate momentum accumulation'],
    ]} />
    <div hidden={view !== 'torques'}><TorqueView /></div>
    <div hidden={view !== 'momentum'}><MomentumView /></div>
  </div>;
}
