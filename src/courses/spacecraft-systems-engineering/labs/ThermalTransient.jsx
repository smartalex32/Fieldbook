import React, { useState } from 'react';
import { Lab, Select, Slider, Trace, eclipseIntervals, fixed, format, samplesBetween } from './LabParts.jsx';
import { radiativeTimeConstant, thermalTransient } from './models.js';

const periodMin = 95.6;
const eclipseMin = 35.6;
const orbits = 3;
const watts = format('W');
const celsius = kelvin => fixed(kelvin - 273.15, 1) + ' °C';

export default function ThermalTransient() {
  const [heatCapacityJ_K, setCapacity] = useState(4000);
  const [radiatingAreaM2, setArea] = useState(0.15);
  const [absorbedSunW, setSun] = useState(72);
  const [absorbedEclipseW, setEclipse] = useState(12);
  const [heaterPower, setHeater] = useState(35);
  const [enabled, setEnabled] = useState('on');
  const [setpointC, setSetpoint] = useState(2);
  const params = { heatCapacityJ_K, radiatingAreaM2, absorbedSunW, absorbedEclipseW, periodMin, eclipseMin, orbits, emissivity: 0.85, initialK: 293.15 };
  const heater = { powerW: heaterPower, onBelowK: setpointC + 273.15, offAboveK: setpointC + 277.15 };
  const withHeater = thermalTransient({ ...params, heater });
  const withoutHeater = thermalTransient(params);
  const active = enabled === 'on' ? withHeater : withoutHeater;
  const timeConstant = radiativeTimeConstant({ ...params, temperatureK: 293.15 });
  const data = active.samples.map(([seconds, temperature]) => [seconds / 60, temperature - 273.15]);
  const yMin = Math.floor(Math.min(-5, active.minK - 273.15) / 10) * 10;
  const yMax = Math.ceil(Math.max(30, active.maxK - 273.15) / 10) * 10;
  return <Lab scope="Input: phase heat loads and heat capacity. Model: one node with ideal thermostat. Decision: check the 0 °C minimum and heater load."
    controls={<>
      <Slider name="Node heat capacity" min={1000} max={10000} step={250} value={heatCapacityJ_K} onChange={setCapacity} format={format('J/K')} />
      <Slider name="Radiating area" min={0.06} max={0.25} step={0.01} value={radiatingAreaM2} onChange={setArea} format={format('m²', 2)} />
      <Slider name="Sunlit heating" min={20} max={120} value={absorbedSunW} onChange={setSun} format={watts} />
      <Slider name="Eclipse heating" min={0} max={50} value={absorbedEclipseW} onChange={setEclipse} format={watts} />
      <Select name="Survival heater" value={enabled} onChange={setEnabled} choices={ [['on', 'Thermostat enabled'], ['off', 'Disabled']] } />
      <Slider name="Heater power" min={0} max={70} value={heaterPower} onChange={setHeater} format={watts} />
      <Slider name="Heater turns on below" min={0} max={12} value={setpointC} onChange={setSetpoint} format={format('°C')} />
    </>}
    metrics={[
      ['Lowest temperature', celsius(active.minK)], ['Highest temperature', celsius(active.maxK)],
      ['Local time constant at 20 °C', fixed(timeConstant / 60, 1) + ' min'],
      ['Average heater draw', fixed(active.heaterAverageW, 2) + ' W'],
      ['Cold-limit decision', active.minK >= 273.15 ? 'Minimum met' : 'Below minimum'],
    ]}
    assumptions="Fourth-order integration at 10 s steps, fixed emissivity 0.85 and no conduction to other nodes. The heater switches off four kelvin above its on threshold. Threshold control is evaluated at each step."
    headers={['Heat setting', 'Minimum', 'Maximum', 'Average heater (W)']}
    rows={[
      ['Thermostat enabled', celsius(withHeater.minK), celsius(withHeater.maxK), fixed(withHeater.heaterAverageW, 3)],
      ['Heater disabled', celsius(withoutHeater.minK), celsius(withoutHeater.maxK), fixed(withoutHeater.heaterAverageW, 3)],
    ]}>
    <Trace label="Single-node temperature through three orbits with eclipse and minimum temperature marked"
      xLabel="Time (min)" yLabel="Node temperature (°C)" xRange={[0, periodMin * orbits]}
      yRange={[yMin, yMax]} xTicks={[0, 95.6, 191.2, 286.8]} yTicks={samplesBetween(yMin, yMax, 4).map(value => Math.round(value))}
      lines={[{ name: 'Dashed · transient temperature estimate', data }]}
      limits={[{ name: 'Dash-dot · 0 °C minimum', value: 0 }]}
      intervals={eclipseIntervals(periodMin, periodMin - eclipseMin, orbits)} />
  </Lab>;
}
