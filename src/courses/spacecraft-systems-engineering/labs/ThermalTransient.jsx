import React, { useState } from 'react';
import {
  Lab, PlotStage, Select, Slider, Trace, eclipseIntervals, fixed, flagIntervals, format, niceScale, percent, tone,
} from './LabParts.jsx';
import { radiativeTimeConstant, thermalTransient } from './models.js';

const periodMin = 95.6;
const eclipseMin = 35.6;
const orbits = 3;
const watts = format('W');
const celsius = kelvin => fixed(kelvin - 273.15, 1) + ' °C';
const toPlot = result => result.samples.map(([seconds, temperature]) => [seconds / 60, temperature - 273.15]);

export default function ThermalTransient() {
  const [heatCapacityJ_K, setCapacity] = useState(4000);
  const [radiatingAreaM2, setArea] = useState(0.15);
  const [absorbedSunW, setSun] = useState(72);
  const [absorbedEclipseW, setEclipse] = useState(12);
  const [heaterPower, setHeater] = useState(35);
  const [enabled, setEnabled] = useState('on');
  const [setpointC, setSetpoint] = useState(10);
  const params = { heatCapacityJ_K, radiatingAreaM2, absorbedSunW, absorbedEclipseW, periodMin, eclipseMin, orbits, emissivity: 0.85, initialK: 293.15 };
  const heater = { powerW: heaterPower, onBelowK: setpointC + 273.15, offAboveK: setpointC + 277.15 };
  const withHeater = thermalTransient({ ...params, heater });
  const withoutHeater = thermalTransient(params);
  const heaterEnabled = enabled === 'on';
  const active = heaterEnabled ? withHeater : withoutHeater;
  const timeConstant = radiativeTimeConstant({ ...params, temperatureK: 293.15 });
  const duty = heaterEnabled
    ? flagIntervals(withHeater.samples, sample => sample[2] === 1).map(([from, to]) => ({ from: from / 60, to: to / 60, tone: tone.amber, name: 'Thermostat on' }))
    : [];
  const dutyFraction = heaterEnabled && heaterPower > 0 ? withHeater.heaterAverageW / heaterPower : 0;
  const minimumMet = active.minK >= 273.15;
  const lows = [active.minK, ...(heaterEnabled ? [withoutHeater.minK] : [])].map(value => value - 273.15);
  const highs = [active.maxK, ...(heaterEnabled ? [withoutHeater.maxK] : [])].map(value => value - 273.15);
  const y = niceScale(Math.min(-5, ...lows), Math.max(30, ...highs), 5);
  const status = (minimumMet ? 'MINIMUM MET · ' : 'BELOW 0 °C · ') + 'min ' + celsius(active.minK);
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
      ['Lowest temperature', celsius(active.minK), minimumMet ? 'success' : 'danger'], ['Highest temperature', celsius(active.maxK)],
      ['Local time constant at 20 °C', fixed(timeConstant / 60, 1) + ' min'],
      ['Average heater draw', fixed(active.heaterAverageW, 2) + ' W', active.heaterAverageW > 0 ? 'signal' : undefined],
      ['Cold-limit decision', minimumMet ? 'Minimum met' : 'Below minimum', minimumMet ? 'success' : 'danger'],
    ]}
    assumptions="Fourth-order integration at 10 s steps, fixed emissivity 0.85 and no conduction to other nodes. The heater switches off four kelvin above its on threshold. Threshold control is evaluated at each step."
    headers={['Heat setting', 'Minimum', 'Maximum', 'Average heater (W)']}
    rows={[
      ['Thermostat enabled', celsius(withHeater.minK), celsius(withHeater.maxK), fixed(withHeater.heaterAverageW, 3)],
      ['Heater disabled', celsius(withoutHeater.minK), celsius(withoutHeater.maxK), fixed(withoutHeater.heaterAverageW, 3)],
    ]}>
    <PlotStage formula="C dT/dt = Q_in + Q_htr − εσAT⁴" status={status} tone={minimumMet ? 'success' : 'danger'}
      captionLeft={heaterEnabled ? 'Heater duty ' + percent(dutyFraction) + ' · on below ' + setpointC + ' °C, off above ' + (setpointC + 4) + ' °C' : 'Survival heater disabled'}
      captionRight="Strip: amber sunlight · blue eclipse">
      <Trace label="Single-node temperature through three orbits with eclipse, heater duty, the no-heater comparison and the minimum temperature marked"
        xLabel="Time (min)" yLabel="Node temperature (°C)" xRange={[0, periodMin * orbits]}
        yRange={y.domain} xTicks={[0, 95.6, 191.2, 286.8]} yTicks={y.ticks}
        lines={[
          { name: heaterEnabled ? 'With thermostat heater' : 'Heater disabled', data: toPlot(active) },
          ...(heaterEnabled ? [{ name: 'Without heater', data: toPlot(withoutHeater), tone: tone.muted, pattern: 'dashed', width: 1.8 }] : []),
        ]}
        spans={duty}
        limits={[{ name: '0 °C survival minimum', value: 0, tone: tone.danger }]}
        orbits={{ periodMin, sunMin: periodMin - eclipseMin, count: orbits }}
        intervals={eclipseIntervals(periodMin, periodMin - eclipseMin, orbits)} intervalLabel="Eclipse intervals" />
    </PlotStage>
  </Lab>;
}
