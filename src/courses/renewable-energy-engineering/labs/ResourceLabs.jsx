import React, { useState } from 'react';
import { Axes, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { chargeProfile, pvCurve, solarGeometry, turbine, windPower } from './models.js';

const unit = suffix => value => `${value} ${suffix}`;
const samples = (maximum, count) => Array.from({ length: count + 1 }, (_, index) => maximum * index / count);

function Trace({ points, x, y, tone = color.lime }) {
  return <polyline
    points={points.map(([domain, range]) => `${x(domain)},${y(range)}`).join(' ')}
    fill="none"
    stroke={tone}
    strokeWidth="2.5"
    strokeLinejoin="round"
  />;
}

export function BatteryChargingLab() {
  const [startPercent, setStartPercent] = useState(20);
  const [rateC, setRateC] = useState(0.5);
  const [elapsedHours, setElapsedHours] = useState(1.5);
  const observation = chargeProfile({ startSoc: startPercent / 100, rateC, elapsedHours });
  const curve = samples(4, 80).map(hour => [
    hour, 100 * chargeProfile({ startSoc: startPercent / 100, rateC, elapsedHours: hour }).soc,
  ]);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Starting state of charge" value={startPercent} min={10} max={95}
        step={5} format={value => `${value}%`} onChange={setStartPercent} />
      <Slider name="Maximum charge rate" value={rateC} min={0} max={1}
        step={0.05} format={value => `${fixed(value, 2)}C`} onChange={setRateC} />
      <Slider name="Elapsed charge time" value={elapsedHours} min={0} max={4}
        step={0.05} format={value => `${fixed(value, 2)} h`} onChange={setElapsedHours} />
    </div>
    <Metrics items={[
      ['State of charge', `${fixed(100 * observation.soc)}%`],
      ['Charge current', `${fixed(observation.currentC, 2)}C`],
    ]} />
    <Axes responsive label="State of charge rises at a constant slope, then tapers towards the chosen stop"
      xLabel="Elapsed time (h)" yLabel="State of charge (%)"
      xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 20, 40, 60, 80, 100]}
      xDomain={[0, 4]} yDomain={[0, 100]}>
      {(x, y) => <>
        <Trace points={curve} x={x} y={y} />
        <circle cx={x(elapsedHours)} cy={y(100 * observation.soc)} r={5} fill={color.amber} />
      </>}
    </Axes>
  </div>;
}

export function SolarGeometryLab() {
  const [latitudeDeg, setLatitude] = useState(45);
  const [declinationDeg, setDeclination] = useState(0);
  const [tiltDeg, setTilt] = useState(0);
  const [solarHour, setSolarHour] = useState(12);
  const observation = solarGeometry({ latitudeDeg, declinationDeg, solarHour, tiltDeg });
  const elevation = samples(24, 96).map(hour => [
    hour, solarGeometry({ latitudeDeg, declinationDeg, solarHour: hour, tiltDeg }).elevationDeg,
  ]);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Latitude" value={latitudeDeg} min={-75} max={75} format={unit('°')} onChange={setLatitude} />
      <Slider name="Solar declination" value={declinationDeg} min={-23.4} max={23.4} step={0.1} format={unit('°')} onChange={setDeclination} />
      <Slider name="Panel tilt" value={tiltDeg} min={0} max={90} format={unit('°')} onChange={setTilt} />
      <Slider name="Solar time" value={solarHour} min={0} max={24} step={0.25} format={unit('h')} onChange={setSolarHour} />
    </div>
    <Metrics items={[
      ['Solar elevation', `${fixed(observation.elevationDeg)}°`],
      ['Horizontal beam fraction', `${fixed(100 * observation.horizontalBeam)}%`],
      ['Tilted beam fraction', `${fixed(100 * observation.tiltedBeam)}%`],
    ]} />
    <Axes responsive label="Solar elevation over one day, with the selected time marked"
      xLabel="Solar time (h)" yLabel="Elevation (°)"
      xTicks={[0, 6, 12, 18, 24]} yTicks={[-90, -45, 0, 45, 90]}
      xDomain={[0, 24]} yDomain={[-90, 90]}>
      {(x, y) => <>
        <Trace points={elevation} x={x} y={y} />
        <circle cx={x(solarHour)} cy={y(observation.elevationDeg)} r={5} fill={color.amber} />
      </>}
    </Axes>
  </div>;
}

export function PVCurvesLab() {
  const [irradiance, setIrradiance] = useState(1000);
  const [temperature, setTemperature] = useState(25);
  const curve = pvCurve(irradiance, temperature);
  const volts = samples(curve.openCircuitV, 80);
  const peak = curve.point(curve.peakVoltageV);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Irradiance" value={irradiance} min={200} max={1000} step={25} format={unit('W/m²')} onChange={setIrradiance} />
      <Slider name="Cell temperature" value={temperature} min={0} max={75} format={unit('°C')} onChange={setTemperature} />
    </div>
    <Metrics items={[
      ['Short-circuit current', `${fixed(curve.shortCircuitA)} A`],
      ['Open-circuit voltage', `${fixed(curve.openCircuitV)} V`],
      ['Peak operating voltage', `${fixed(curve.peakVoltageV)} V`],
      ['Peak power', `${fixed(curve.peakPowerW)} W`],
    ]} />
    <Axes responsive label="Module current against terminal voltage"
      xLabel="Voltage (V)" yLabel="Current (A)" xTicks={[0, 10, 20, 30, 40, 45]} yTicks={[0, 2, 4, 6, 8, 10]}
      xDomain={[0, 45]} yDomain={[0, 10]}>
      {(x, y) => <>
        <Trace points={volts.map(v => [v, curve.point(v).currentA])} x={x} y={y} />
        <circle cx={x(curve.peakVoltageV)} cy={y(peak.currentA)} r={5} fill={color.amber} />
      </>}
    </Axes>
    <Axes responsive label="Module power against terminal voltage, with maximum power marked"
      xLabel="Voltage (V)" yLabel="Power (W)" xTicks={[0, 10, 20, 30, 40, 45]} yTicks={[0, 75, 150, 225, 300]}
      xDomain={[0, 45]} yDomain={[0, 300]}>
      {(x, y) => <>
        <Trace points={volts.map(v => [v, curve.point(v).powerW])} x={x} y={y} />
        <circle cx={x(curve.peakVoltageV)} cy={y(peak.powerW)} r={5} fill={color.amber} />
      </>}
    </Axes>
  </div>;
}

export function WindCurvesLab() {
  const [speed, setSpeed] = useState(12);
  const { cutInMps, ratedMps, cutOutMps, ratedKw } = turbine;
  const power = windPower(speed);
  const electrical = samples(ratedMps, 48).map(v => [v, windPower(v).electricalKw]);
  electrical.push([cutOutMps, ratedKw], [cutOutMps, 0], [30, 0]);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Wind speed" value={speed} min={0} max={30} step={0.5} format={unit('m/s')} onChange={setSpeed} />
    </div>
    <Metrics items={[
      ['Operating regime', speed < cutInMps ? 'Below cut-in' : speed < ratedMps ? 'Below rated' : speed < cutOutMps ? 'Rated' : 'Cut-out'],
      ['Incident wind power', `${fixed(power.incidentKw)} kW`],
      ['Ideal Betz ceiling', `${fixed(power.betzKw)} kW`],
      ['Electrical output', `${fixed(power.electricalKw)} kW`],
    ]} />
    <Axes responsive label="Electrical turbine power, rising below rated and shutting down at 25 metres per second"
      xLabel="Wind speed (m/s)" yLabel="Electrical power (kW)"
      xTicks={[0, 5, 10, 15, 20, 25, 30]} yTicks={[0, 200, 400, 600, 800]}
      xDomain={[0, 30]} yDomain={[0, 800]}>
      {(x, y) => <>
        <Trace points={electrical} x={x} y={y} />
        <circle cx={x(speed)} cy={y(power.electricalKw)} r={5} fill={color.amber} />
      </>}
    </Axes>
    <Axes responsive label="Ideal rotor extraction ceiling, rising with the cube of wind speed"
      xLabel="Wind speed (m/s)" yLabel="Betz ceiling (MW)"
      xTicks={[0, 5, 10, 15, 20, 25, 30]} yTicks={[0, 5, 10, 15, 20]}
      xDomain={[0, 30]} yDomain={[0, 20]}>
      {(x, y) => <>
        <Trace points={samples(30, 60).map(v => [v, windPower(v).betzKw / 1000])} x={x} y={y} />
        <circle cx={x(speed)} cy={y(power.betzKw / 1000)} r={5} fill={color.amber} />
      </>}
    </Axes>
  </div>;
}
