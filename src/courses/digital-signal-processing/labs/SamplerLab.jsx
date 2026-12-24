import React, { useState } from 'react';
import { digitise, roomTemperature } from './models.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, num, PlotStage, samples, Segmented, Slider, StagePair, tone } from './LabParts.jsx';

const low = 16;

export default function SamplerLab() {
  const [rate, setRate] = useState(2);
  const [step, setStep] = useState(0.5);
  const [top, setTop] = useState(21);
  const readings = Array.from({ length: 4 * rate + 1 }, (_, n) => {
    const value = roomTemperature(n / rate);
    const { code, clipped } = digitise(value, step, low, top);
    return { seconds: n / rate, code, clipped, error: code - value };
  });
  const clipped = readings.filter(reading => reading.clipped).length;
  const largest = Math.max(...readings.filter(reading => !reading.clipped).map(reading => Math.abs(reading.error)));
  const levels = Array.from({ length: Math.round((top - low) / step) + 1 }, (_, k) => low + k * step);
  const dots = (px, py, key) => readings.map(reading => <circle key={reading.seconds} cx={px(reading.seconds)} cy={py(reading[key])} r="4.6" fill={reading.clipped ? tone.unwanted : tone.result} />);
  return <Lab caption="Vertical lines are clock ticks and horizontal lines are the values that can be stored. Each reading is moved to the nearest level. A reading above the range is moved down to the last level, however far that is.">
    <StagePair>
      <PlotStage formula="clock ticks and levels" status={clipped ? `${clipped} clipped` : undefined} tone="danger"><Drawing height={270} maxWidth={440} label={`${readings.length} readings over four seconds, stored in steps of ${step} degrees up to ${top} degrees.`}>
        {width => <FigurePlot x={36} y={34} w={width - 50} h={184} xDomain={[0, 4]} yDomain={[16, 21]} xTicks={[0, 1, 2, 3, 4]} yTicks={[16, 17, 18, 19, 20, 21]} yLabel="Temperature (°C)" xLabel="Time (s)">{(px, py) => <>
          {levels.map(level => <line key={level} x1={px(0)} x2={px(4)} y1={py(level)} y2={py(level)} stroke={tone.result} strokeOpacity=".4" strokeWidth="1" />)}{readings.map(({ seconds }) => <line key={seconds} x1={px(seconds)} x2={px(seconds)} y1={py(16)} y2={py(21)} stroke={tone.signal} strokeOpacity=".35" strokeWidth="1" />)}
          <line x1={px(0)} x2={px(4)} y1={py(top)} y2={py(top)} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /><Curve points={samples(roomTemperature, 0, 4, 120)} px={px} py={py} tone={tone.signal} width={2.6} />{dots(px, py, 'code')}
        </>}</FigurePlot>}
      </Drawing></PlotStage>
      <PlotStage formula="error of each reading"><Drawing height={270} maxWidth={440} label={`Largest rounding error ${num(largest)} degrees within a band of ${step / 2} degrees.`}>
        {width => <FigurePlot x={44} y={34} w={width - 58} h={184} xDomain={[0, 4]} yDomain={[-1.2, 0.8]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-1, -0.5, 0, 0.5]} yLabel="Stored minus real (°C)" xLabel="Time (s)">{(px, py) => <>
          <rect x={px(0)} y={py(step / 2)} width={px(4) - px(0)} height={py(-step / 2) - py(step / 2)} fill={tone.result} fillOpacity=".16" /><line x1={px(0)} x2={px(4)} y1={py(0)} y2={py(0)} stroke={c.axis} strokeWidth="1.4" />
          {readings.map(({ seconds, error, clipped: over }) => <line key={seconds} x1={px(seconds)} x2={px(seconds)} y1={py(0)} y2={py(error)} stroke={over ? tone.unwanted : tone.result} strokeWidth="2" />)}{dots(px, py, 'error')}<Mark x={px(3.95)} y={py(0.66)} anchor="end" color={tone.result}>{`half a step: ± ${num(step / 2, 3)}`}</Mark>
        </>}</FigurePlot>}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Real temperature', tone.signal], ['Stored reading', tone.result, 'marker'], ['Clipped reading', tone.unwanted, 'marker'], ['Top of the range', tone.limit, 'dashed']]} />
    <ControlGroup title="Clock and converter">
      <Slider name="Sample rate" value={rate} min={1} max={8} format={value => `${value} Hz`} onChange={setRate} />
      <Slider name="Top of the range" value={top} min={19} max={21} format={value => `${value} °C`} onChange={setTop} />
      <Segmented label="Step between levels" value={step} options={[[0.25, '0.25 °C'], [0.5, '0.5 °C'], [1, '1 °C']]} onChange={setStep} />
    </ControlGroup>
    <Metrics items={[['Time between readings', `${num(1 / rate, 3)} s`], ['Readings in 4 s', String(readings.length)], ['Largest rounding error', `${num(largest)} °C`], ['Clipped readings', String(clipped)]]} />
  </Lab>;
}
