import React, { useState } from 'react';
import { conditionedSignal } from './models.js';
import { ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Legend, Mark, Metrics, PlotStage, show, Slider, StagePair, tone } from './LabParts.jsx';

const times = Array.from({ length: 401 }, (_, index) => index / 160);

export default function ConditioningLab() {
  const [gain, setGain] = useState(25);
  const [filterMs, setFilterMs] = useState(0);
  const [humMillivolts, setHum] = useState(10);
  const input = conditionedSignal({ gain: 1, filterSeconds: 0, humVolts: humMillivolts / 1000, times });
  const output = conditionedSignal({ gain, filterSeconds: filterMs / 1000, humVolts: humMillivolts / 1000, times });
  return <Lab caption="The event is 50 mV high and lasts one second. Any hum rides on it at 10 cycles a second. The filter is a simple low-pass filter with one time constant, and it acts before the amplifier. The amplifier cannot go beyond 2 V in either direction.">
    <StagePair>
      <PlotStage formula="signal from the sensor"><Drawing height={246} maxWidth={440} label={`A 50 millivolt event with a hum of ${humMillivolts} millivolts.`}>{width => <FigurePlot x={48} y={36} w={width - 66} h={156} xDomain={[0, 2.5]} yDomain={[-25, 80]} xTicks={[0, 1, 2]} yTicks={[[0, '0'], [25, '25'], [50, '50'], [75, '75']]} xLabel="Time (s)" yLabel="Input (mV)">{(px, py) => <>
        <Curve points={input.points.map(p => [p.time, 1000 * p.output])} px={px} py={py} tone={tone.reading} width={1.8} /><Curve points={[[0, 0], [0.5, 0], [0.5, 50], [1.5, 50], [1.5, 0], [2.5, 0]]} px={px} py={py} tone={tone.truth} width={2.2} dash="6 4" /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula={`after the filter and gain ${gain}`} status={output.clipped ? 'clipped' : 'fits'} tone={output.clipped ? 'danger' : 'primary'}><Drawing height={246} maxWidth={440} label={`The output would reach ${show(output.highest, 2)} volts. The limit is 2 volts.`}>{width => <FigurePlot x={48} y={36} w={width - 66} h={156} xDomain={[0, 2.5]} yDomain={[-1.3, 2.8]} xTicks={[0, 1, 2]} yTicks={[[-1, '−1'], [0, '0'], [1, '1'], [2, '2']]} xLabel="Time (s)" yLabel="Output (V)">{(px, py) => <>
        <rect x={px(0)} y={py(2.8)} width={px(2.5) - px(0)} height={py(2) - py(2.8)} fill={tone.limit} fillOpacity=".25" /><path d={`M${px(0)} ${py(2)}H${px(2.5)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="8 4" /><Curve points={output.points.map(p => [p.time, p.output])} px={px} py={py} tone={output.clipped ? tone.fault : tone.reading} width={2} /><Mark x={px(2.45)} y={py(2) - 7} anchor="end" color={tone.limit}>limit</Mark></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Event without the hum', tone.truth, 'dashed'], ['Signal', tone.reading], ['Limit of the amplifier', tone.limit, 'dashed'], ['Signal that hits the limit', tone.fault]]} />
    <ControlGroup title="Conditioning">
      <Slider name="Gain" value={gain} min={5} max={60} step={5} onChange={setGain} />
      <Slider name="Filter time constant" value={filterMs} min={0} max={500} step={20} format={value => value === 0 ? 'no filter' : `${value} ms`} onChange={setFilterMs} />
      <Slider name="Hum from nearby equipment" value={humMillivolts} min={0} max={20} step={2} format={inUnit('mV')} onChange={setHum} />
    </ControlGroup>
    <Metrics items={[['Highest output wanted', show(output.highest, 2, 'V')], [output.clipped ? 'Too high by' : 'Room below the limit', show(Math.abs(output.room), 2, 'V')], ['Hum that gets through', show(100 * output.humLeft, 0, '%')], ['Event height left by the filter', show(100 * output.eventKept, 0, '%')]]} />
  </Lab>;
}
