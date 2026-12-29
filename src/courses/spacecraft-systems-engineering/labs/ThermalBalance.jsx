import React, { useState } from 'react';
import {
  Arrow, ControlGroup, DualStage, HaloLabel, Lab, PlotStage, Schematic, Select, Slider, Trace, fixed, format, niceScale,
  samplesBetween, tone,
} from './LabParts.jsx';
import { SOLAR_IRRADIANCE_W_M2, STEFAN_BOLTZMANN, absorbedHeat, equilibriumTemperature, heaterPower } from './models.js';

const finishes = {
  white: ['White thermal paint', 0.30, 0.80],
  black: ['Black anodised, illustrative', 0.88, 0.88],
  polished: ['Polished aluminium, illustrative', 0.15, 0.05],
};

const cases = [['hot', 'Sun + Earth inputs'], ['eclipse', 'Eclipse + Earth infrared'], ['solar', 'Sun only'], ['shadow', 'Deep shadow']];
const areaFormat = format('m²', 3);
const kelvin = format('K', 1);
const w1 = value => fixed(value, 1) + ' W';

function FluxBalance({ heat, emittedW, heaterW, celsius, inSun, earthCase }) {
  const scale = Math.max(20, heat.totalW + heaterW, heat.solarW, emittedW);
  const width = value => (value > 0.05 ? 1.6 + 8 * Math.sqrt(value / scale) : 0);
  const hot = celsius > 30;
  const cold = celsius < 0;
  const nodeTone = hot ? tone.danger : cold ? tone.blue : tone.success;
  return <Schematic width={320} height={260}
    label={`Thermal node balance: solar ${w1(heat.solarW)}, albedo ${w1(heat.albedoW)}, Earth infrared ${w1(heat.earthIrW)}, internal ${w1(heat.internalW)} in; ${w1(emittedW)} radiated at ${fixed(celsius, 1)} °C`}>
    <circle cx="26" cy="28" r="14" fill={tone.amber} fillOpacity={inSun ? 0.9 : 0.15} stroke={tone.amber} strokeWidth="1.5" />
    <HaloLabel x={46} y={24} anchor="start" size={11.5} weight={700} fill={tone.ink}>Sun</HaloLabel>
    <path d="M-20 260Q25 232 70 220Q110 211 150 232Q200 250 210 280" fill={earthCase ? tone.blue : tone.card} fillOpacity={earthCase ? 0.16 : 0.5}
      stroke={tone.blue} strokeWidth="1.8" />
    <HaloLabel x={14} y={252} anchor="start" size={11.5} weight={700} fill={tone.ink}>Earth</HaloLabel>

    <rect x="112" y="96" width="92" height="70" rx="6" fill={nodeTone} fillOpacity="0.12" stroke={nodeTone} strokeWidth="2" />
    <rect x="204" y="96" width="8" height="70" fill={tone.teal} fillOpacity="0.8" />
    <HaloLabel x={158} y={122} size={12.5} weight={700} fill={tone.ink} halo={tone.plot}>Node</HaloLabel>
    <HaloLabel x={158} y={140} size={12} mono fill={nodeTone} halo={tone.plot}>{fixed(celsius, 1) + ' °C'}</HaloLabel>

    {heat.solarW > 0.05 && <>
      <Arrow x1={40} y1={42} x2={114} y2={98} color={tone.teal} width={width(heat.solarW)} head={Math.max(9, 2.2 * width(heat.solarW))} />
      <HaloLabel x={8} y={106} anchor="start" size={11} mono fill={tone.signal}>{'Solar ' + w1(heat.solarW)}</HaloLabel>
    </>}
    {heat.albedoW > 0.05 && <>
      <Arrow x1={70} y1={220} x2={114} y2={160} color={tone.teal} width={width(heat.albedoW)} head={Math.max(9, 2.2 * width(heat.albedoW))} dashed="6 4" />
      <HaloLabel x={47} y={171} anchor="middle" size={11} mono fill={tone.teal}>{'Albedo ' + w1(heat.albedoW)}</HaloLabel>
    </>}
    {heat.earthIrW > 0.05 && <>
      <Arrow x1={150} y1={232} x2={150} y2={168} color={tone.teal} width={width(heat.earthIrW)} head={Math.max(9, 2.2 * width(heat.earthIrW))} dashed="2 3" />
      <HaloLabel x={156} y={214} anchor="start" size={11} mono fill={tone.teal}>{'Earth IR ' + w1(heat.earthIrW)}</HaloLabel>
    </>}
    {heat.internalW > 0.05 && <>
      <Arrow x1={158} y1={85} x2={158} y2={109} head={10} color={tone.teal} width={Math.min(4, width(heat.internalW))} />
      <HaloLabel x={121} y={80} anchor="start" size={11} mono fill={tone.teal}>{'Internal ' + w1(heat.internalW)}</HaloLabel>
    </>}
    {emittedW > 0 && <Arrow x1={214} y1={124} x2={306} y2={124} color={tone.teal} width={width(emittedW)} head={Math.max(9, 2.2 * width(emittedW))} />}
    <HaloLabel x={262} y={112} size={11} mono fill={tone.teal}>Emitted</HaloLabel>
    <HaloLabel x={262} y={146} size={11} mono fill={tone.teal}>{w1(emittedW)}</HaloLabel>
    {heaterW > 0.05 && <>
      <rect x="176" y="150" width="22" height="10" rx="2" fill={tone.amber} />
      <HaloLabel x={226} y={179} size={11} mono fill={tone.signal}>{'Heater +' + w1(heaterW)}</HaloLabel>
      <HaloLabel x={226} y={196} size={10.6} weight={500} fill={tone.muted}>to hold 0 °C</HaloLabel>
    </>}
  </Schematic>;
}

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
  const inSun = caseId === 'hot' || caseId === 'solar';
  const heat = alpha => absorbedHeat({
    absorptivity: alpha, emissivity, sunAreaM2, earthAreaM2: earthCases ? earthAreaM2 : 0,
    internalW, inSun,
  });
  const temperature = absorbedW => Math.max(3, equilibriumTemperature({ absorbedW, emissivity, radiatingAreaM2 }));
  const heatNow = heat(absorptivity);
  const kelvinNow = temperature(heatNow.totalW);
  const celsiusNow = kelvinNow - 273.15;
  const sweep = samplesBetween(0.05, 0.95).map(alpha => [alpha / emissivity, temperature(heat(alpha).totalW) - 273.15]);
  const spread = 15;
  const lower = sweep.map(([x, t]) => [x, Math.max(3 - 273.15, t - spread)]);
  const upper = sweep.map(([x, t]) => [x, t + spread]);
  const y = niceScale(Math.min(-10, ...lower.map(point => point[1])), Math.max(40, ...upper.map(point => point[1])), 5);
  const heaterW = heaterPower({ minimumK: 273.15, emissivity, radiatingAreaM2, absorbedW: heatNow.totalW });
  const x = niceScale(0, 0.95 / emissivity, 4);
  const applyFinish = key => {
    setFinish(key);
    if (key in finishes) {
      setAbsorptivity(finishes[key][1]);
      setEmissivity(finishes[key][2]);
    }
  };
  const within = celsiusNow >= 0 && celsiusNow <= 30;
  const status = (celsiusNow > 30 ? 'HOT · ' : celsiusNow < 0 ? 'COLD · ' : 'WITHIN 0–30 °C · ') + fixed(celsiusNow, 1) + ' °C';
  const emittedW = emissivity * STEFAN_BOLTZMANN * radiatingAreaM2 * kelvinNow ** 4;
  return <Lab scope={'Sunlight supplies ' + SOLAR_IRRADIANCE_W_M2 + ' W/m² at Earth’s distance from the Sun. Check the estimate against the limits of 0 and 30 °C.'}
    controls={<>
      <ControlGroup title="Surface and environment">
        <Select name="Surface finish" value={finish} onChange={applyFinish}
          choices={[...Object.entries(finishes).map(([key, [name]]) => [key, name]), ['custom', 'Custom']]} />
        <Select name="Exposure case" value={caseId} onChange={setCase} choices={cases} />
        <Slider name="Solar absorptivity" min={0.05} max={0.95} step={0.01} value={absorptivity}
          onChange={value => { setAbsorptivity(value); setFinish('custom'); }} format={value => fixed(value, 2)} />
        <Slider name="Infrared emissivity" min={0.05} max={0.95} step={0.01} value={emissivity}
          onChange={value => { setEmissivity(value); setFinish('custom'); }} format={value => fixed(value, 2)} />
      </ControlGroup>
      <ControlGroup title="Node geometry and power">
        <Slider name="Internal dissipation" min={0} max={40} value={internalW} onChange={setInternal} format={format('W')} />
        <Slider name="Projected Sun area" min={0} max={0.15} step={0.005} value={sunAreaM2} onChange={setSunArea} format={areaFormat} />
        <Slider name="Earth-facing area" min={0} max={0.15} step={0.005} value={earthAreaM2} onChange={setEarthArea} format={areaFormat} />
        <Slider name="Emitting area" min={0.04} max={0.4} step={0.01} value={radiatingAreaM2} onChange={setArea} format={areaFormat} />
      </ControlGroup>
    </>}
    metrics={[
      ['Equilibrium estimate', kelvin(kelvinNow) + ' · ' + fixed(celsiusNow, 1) + ' °C', within ? 'success' : 'danger'],
      ['Illustrative model band', '±15 K'],
      ['Nearest nominal limit margin', fixed(Math.min(celsiusNow, 30 - celsiusNow), 1) + ' K', within ? 'success' : 'danger'],
      ['Heater estimate at cold limit', fixed(heaterW, 2) + ' W', heaterW > 0 ? 'signal' : undefined],
      ['Nominal decision', celsiusNow > 30 ? 'Increase net heat rejection' : celsiusNow < 0 ? 'Check heater or insulation' : 'Within limits', within ? 'success' : 'danger'],
    ]}
    assumptions="The Earth-facing surface looks straight down from 550 km. The model assumes a uniform temperature and ignores warm-up time. The band extends 15 K either way to illustrate uncertainty. The background sets a lower limit of 3 K. Both axes adjust to the selected coating and heat loads."
    headers={['Term', 'Estimate']}
    rows={[
      ['Direct solar', fixed(heatNow.solarW, 2) + ' W'], ['Reflected sunlight', fixed(heatNow.albedoW, 2) + ' W'],
      ['Earth infrared', fixed(heatNow.earthIrW, 2) + ' W'], ['Internal dissipation', fixed(heatNow.internalW, 2) + ' W'],
      ['Total heat input', fixed(heatNow.totalW, 2) + ' W'], ['Equilibrium', kelvin(kelvinNow)],
    ]}>
    <DualStage>
      <PlotStage formula="Equilibrium temperature" status={status} tone={within ? 'success' : 'danger'}
        captionLeft={'Absorption ratio ' + fixed(absorptivity / emissivity, 2)} captionRight={'Emitting area ' + fixed(radiatingAreaM2, 2) + ' m²'}>
        <Trace label="Single-node temperature estimate versus coating absorptivity at the selected emissivity"
          xLabel="Solar absorptivity / emissivity" yLabel="Equilibrium (°C)"
          xRange={x.domain} yRange={y.domain} xTicks={x.ticks} yTicks={y.ticks}
          lines={[{ name: 'One-node estimate', data: sweep, marker: [absorptivity / emissivity, celsiusNow] }]}
          band={{ label: 'Illustrative ±15 K', lower, upper, tone: tone.blue }}
          hBands={[{ from: 0, to: 30, tone: tone.success, name: '0–30 °C allowed range' }]}
          limits={[{ name: '0 °C minimum', value: 0, tone: tone.blue }, { name: '30 °C maximum', value: 30 }]} />
      </PlotStage>
      <PlotStage formula="Heat into the camera" status={'TOTAL INPUT ' + w1(heatNow.totalW)} tone="primary"
        captionLeft={cases.find(([key]) => key === caseId)[1]}>
        <FluxBalance heat={heatNow} emittedW={emittedW} heaterW={heaterW} celsius={celsiusNow} inSun={inSun} earthCase={earthCases} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
