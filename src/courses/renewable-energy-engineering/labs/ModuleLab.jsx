import React, { useState } from 'react';
import { pvCurve } from './models.js';
import { c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, samples, Slider, StagePair, tone, within } from './LabParts.jsx';

const reference = pvCurve(1000, 25);

function CurrentView({ module, voltage }) {
  const { currentA, powerW } = module.point(voltage);
  return <Drawing height={256} maxWidth={440} label={`At ${voltage} volts the module gives ${count(currentA, 1)} amperes, which is ${count(powerW)} watts.`}>
    {width => <FigurePlot x={42} y={34} w={width - 60} h={166} xDomain={[0, 45]} yDomain={[0, 12]} xTicks={[0, 15, 30, 45]} yTicks={[0, 5, 10]} xLabel="Voltage (V)" yLabel="Current (A)">{(px, py) => <>
      <Curve points={samples(v => reference.point(v).currentA, 0, reference.openCircuitV)} px={px} py={py} tone={tone.world} width={2} dash="3 4" />
      <rect x={px(0)} y={py(currentA)} width={px(voltage) - px(0)} height={py(0) - py(currentA)} fill={tone.electric} fillOpacity=".3" stroke={tone.electric} strokeWidth="1.6" /><Curve points={samples(v => module.point(v).currentA, 0, module.openCircuitV, 120)} px={px} py={py} tone={tone.flow} width={3.2} /><circle cx={px(voltage)} cy={py(currentA)} r="6.5" fill={tone.electric} />
      {voltage > 14 && currentA > 1.8 && <Mark x={px(voltage / 2)} y={py(currentA / 2) + 5}>{`${count(powerW)} W`}</Mark>}
    </>}</FigurePlot>}
  </Drawing>;
}

function PowerView({ module, voltage }) {
  const { powerW } = module.point(voltage);
  return <Drawing height={256} maxWidth={440} label={`Module power against voltage. The highest point is ${count(module.peakPowerW)} watts at ${count(module.peakVoltageV, 1)} volts.`}>
    {width => <FigurePlot x={48} y={34} w={width - 66} h={166} xDomain={[0, 45]} yDomain={[0, 330]} xTicks={[0, 15, 30, 45]} yTicks={[0, 150, 300]} xLabel="Voltage (V)" yLabel="Power (W)">{(px, py) => <>
      <Curve points={samples(v => reference.point(v).powerW, 0, reference.openCircuitV)} px={px} py={py} tone={tone.world} width={2} dash="3 4" /><Curve points={samples(v => module.point(v).powerW, 0, module.openCircuitV, 120)} px={px} py={py} tone={tone.electric} width={3.2} />
      <circle cx={px(module.peakVoltageV)} cy={py(module.peakPowerW)} r="7" fill={c.plot} stroke={tone.heat} strokeWidth="3" /><circle cx={px(voltage)} cy={py(powerW)} r="6" fill={tone.electric} /><Mark x={within(px(8), px(module.peakVoltageV), px(40))} y={py(module.peakPowerW) - 14}>{`peak ${count(module.peakPowerW)} W`}</Mark>
    </>}</FigurePlot>}
  </Drawing>;
}

export default function ModuleLab() {
  const [irradiance, setIrradiance] = useState(1000);
  const [temperature, setTemperature] = useState(25);
  const [chosen, setVoltage] = useState(20);
  const module = pvCurve(irradiance, temperature);
  const voltage = Math.min(chosen, module.openCircuitV);
  const now = module.point(voltage);
  return <Lab caption="The load decides at which voltage the module works. The shaded rectangle is the power at that point, and the second chart plots its area. The dotted curves show full sun at 25 °C for comparison.">
    <StagePair>
      <PlotStage formula="current and voltage"><CurrentView {...{ module, voltage }} /></PlotStage>
      <PlotStage formula="power and voltage"><PowerView {...{ module, voltage }} /></PlotStage>
    </StagePair>
    <Legend items={[['Module current', tone.flow], ['Power', tone.electric], ['Maximum power', tone.heat]]} />
    <ControlGroup title="Load and weather">
      <Slider name="Operating voltage" value={chosen} min={0} max={43} step={0.5} format={value => value > module.openCircuitV ? 'open circuit' : `${count(value, 1)} V`} onChange={setVoltage} />
      <Slider name="Irradiance" value={irradiance} min={200} max={1000} step={25} format={value => `${value} W/m²`} onChange={setIrradiance} />
      <Slider name="Cell temperature" value={temperature} min={0} max={75} format={value => `${value} °C`} onChange={setTemperature} />
    </ControlGroup>
    <Metrics items={[['Power now', `${count(now.powerW)} W`], ['Maximum power', `${count(module.peakPowerW)} W`], ['Short-circuit current', `${count(module.shortCircuitA, 1)} A`], ['Open-circuit voltage', `${count(module.openCircuitV, 1)} V`]]} />
  </Lab>;
}
