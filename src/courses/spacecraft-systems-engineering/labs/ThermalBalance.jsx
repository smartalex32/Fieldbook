import React, { useState } from 'react';
import { Lab, Select, Slider, Trace, color, fixed, format, samplesBetween } from './LabParts.jsx';
import { SOLAR_IRRADIANCE_W_M2, absorbedHeat, equilibriumTemperature, heaterPower } from './models.js';

const finishes = {
  white: ['White thermal paint', 0.30, 0.80],
  black: ['Black anodised, illustrative', 0.88, 0.88],
  polished: ['Polished aluminium, illustrative', 0.15, 0.05],
};

const cases = [['hot', 'Sun + Earth inputs'], ['eclipse', 'Eclipse + Earth infrared'], ['solar', 'Sun only'], ['shadow', 'Deep shadow']];
const areaFormat = format('m²', 3);
const kelvin = format('K', 1);

export default function ThermalBalance({ view }) {
  const [finish, setFinish] = useState('white');
  const [absorptivity, setAbsorptivity] = useState(0.3);
  const [emissivity, setEmissivity] = useState(0.8);
  const [internalW, setInternal] = useState(12);
  const [sunAreaM2, setSunArea] = useState(0.045);
  const [earthAreaM2, setEarthArea] = useState(0.05);
  const [radiatingAreaM2, setArea] = useState(view === 'radiator' ? 0.09 : 0.16);
  const [caseId, setCase] = useState('hot');
  const earthCases = caseId === 'hot' || caseId === 'eclipse';
  const heat = alpha => absorbedHeat({
    absorptivity: alpha, emissivity, sunAreaM2, earthAreaM2: earthCases ? earthAreaM2 : 0,
    internalW, inSun: caseId === 'hot' || caseId === 'solar',
  });
  const temperature = absorbedW => Math.max(3, equilibriumTemperature({ absorbedW, emissivity, radiatingAreaM2 }));
  const heatNow = heat(absorptivity);
  const kelvinNow = temperature(heatNow.totalW);
  const celsiusNow = kelvinNow - 273.15;
  const sweep = samplesBetween(0.05, 0.95).map(alpha => [alpha / emissivity, temperature(heat(alpha).totalW) - 273.15]);
  const spread = 15;
  const lower = sweep.map(([x, t]) => [x, Math.max(3 - 273.15, t - spread)]);
  const upper = sweep.map(([x, t]) => [x, t + spread]);
  const yMin = Math.floor(Math.min(-10, ...lower.map(point => point[1])) / 50) * 50;
  const yMax = Math.ceil(Math.max(40, ...upper.map(point => point[1])) / 50) * 50;
  const heaterW = heaterPower({ minimumK: 273.15, emissivity, radiatingAreaM2, absorbedW: heatNow.totalW });
  const ratioMax = Math.ceil(0.95 / emissivity * 2) / 2;
  const applyFinish = key => {
    setFinish(key);
    if (key in finishes) {
      setAbsorptivity(finishes[key][1]);
      setEmissivity(finishes[key][2]);
    }
  };
  return <Lab scope={'Reference input: ' + SOLAR_IRRADIANCE_W_M2 + ' W/m² at 1 au. Model: one thermal node with illustrative ±15 K band. Limits: 0–30 °C.'}
    controls={<>
      <Select name="Surface finish" value={finish} onChange={applyFinish}
        choices={[...Object.entries(finishes).map(([key, [name]]) => [key, name]), ['custom', 'Custom']]} />
      <Select name="Exposure case" value={caseId} onChange={setCase} choices={cases} />
      <Slider name="Solar absorptivity" min={0.05} max={0.95} step={0.01} value={absorptivity}
        onChange={value => { setAbsorptivity(value); setFinish('custom'); }} format={value => fixed(value, 2)} />
      <Slider name="Infrared emissivity" min={0.05} max={0.95} step={0.01} value={emissivity}
        onChange={value => { setEmissivity(value); setFinish('custom'); }} format={value => fixed(value, 2)} />
      <Slider name="Internal dissipation" min={0} max={40} value={internalW} onChange={setInternal} format={format('W')} />
      <Slider name="Projected Sun area" min={0} max={0.15} step={0.005} value={sunAreaM2} onChange={setSunArea} format={areaFormat} />
      <Slider name="Earth-facing area" min={0} max={0.15} step={0.005} value={earthAreaM2} onChange={setEarthArea} format={areaFormat} />
      <Slider name="Emitting area" min={0.04} max={0.4} step={0.01} value={radiatingAreaM2} onChange={setArea} format={areaFormat} />
    </>}
    metrics={[
      ['Equilibrium estimate', kelvin(kelvinNow) + ' · ' + fixed(celsiusNow, 1) + ' °C'],
      ['Illustrative model band', '±15 K'],
      ['Nearest nominal limit margin', fixed(Math.min(celsiusNow, 30 - celsiusNow), 1) + ' K'],
      ['Heater estimate at cold limit', fixed(heaterW, 2) + ' W'],
      ['Nominal decision', celsiusNow > 30 ? 'Increase net heat rejection' : celsiusNow < 0 ? 'Check heater or insulation' : 'Within limits'],
    ]}
    assumptions="Earth-facing input assumes nadir view at 550 km and an upper-bound subsolar albedo. The single node cannot resolve gradients or warm-up time. The ±15 K teaching band is illustrative and has no calibrated probability coverage. Deep shadow with zero input uses a 3 K background floor."
    headers={['Term', 'Estimate']}
    rows={[
      ['Direct solar', fixed(heatNow.solarW, 2) + ' W'], ['Reflected sunlight', fixed(heatNow.albedoW, 2) + ' W'],
      ['Earth infrared', fixed(heatNow.earthIrW, 2) + ' W'], ['Internal dissipation', fixed(heatNow.internalW, 2) + ' W'],
      ['Total absorbed', fixed(heatNow.totalW, 2) + ' W'], ['Equilibrium', kelvin(kelvinNow)],
    ]}>
    <Trace label="Single-node temperature estimate versus coating absorptivity at the selected emissivity"
      xLabel="Solar absorptivity / emissivity" yLabel="Equilibrium (°C)"
      xRange={[0, ratioMax]} yRange={[yMin, yMax]}
      xTicks={samplesBetween(0, ratioMax, 4).map(value => Number(fixed(value, 2)))}
      yTicks={samplesBetween(yMin, yMax, 4).map(value => Math.round(value))}
      lines={[{ name: 'Dashed · one-node estimate', data: sweep, marker: [absorptivity / emissivity, celsiusNow], tone: color.lime }]}
      band={{ label: 'Shaded · illustrative ±15 K', lower, upper }}
      limits={[{ name: 'Dash-dot · 0 °C minimum', value: 0 }, { name: 'Dash-dot · 30 °C maximum', value: 30 }]} />
  </Lab>;
}
