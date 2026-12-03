import './emb-labs.css';
import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { gpioPwm, quantize, referenceVolts } from './gpio-model.js';

export default function GpioLab({
  initialPeriod = 50, initialCompare = 25, initialOutput = false,
}) {
  const [volts, setVolts] = useState(1.65);
  const [bits, setBits] = useState(12);
  const [modeBit, setModeBit] = useState(initialOutput);
  const [outputBit, setOutputBit] = useState(initialOutput);
  const [periodTicks, setPeriodTicks] = useState(initialPeriod);
  const [compareTicks, setCompareTicks] = useState(initialCompare);
  const { ledOn, duty, highTicks, points } = gpioPwm({ modeBit, outputBit, periodTicks, compareTicks });
  const adc = quantize(volts, bits);

  return (
    <>
      <div className="emb-controls">
        <label><input type="checkbox" checked={modeBit}
          onChange={event => setModeBit(event.target.checked)} /> MODER bit 0 (output enable)</label>
        <label><input type="checkbox" checked={outputBit}
          onChange={event => setOutputBit(event.target.checked)} /> ODR bit 0 (output level)</label>
        <label>ADC resolution <select value={bits} onChange={event => setBits(Number(event.target.value))}>
          {[8, 10, 12].map(width => <option key={width} value={width}>{width} bits</option>)}
        </select></label>
      </div>
      <Slider name="Analogue input" value={volts} min={0} max={referenceVolts} step={0.01}
        format={value => value.toFixed(2) + ' V'} onChange={setVolts} />
      <Slider name="Virtual ARR (period)" value={periodTicks} min={10} max={100}
        format={value => value + ' ticks'} onChange={setPeriodTicks} />
      <Slider name="CCR (compare)" value={compareTicks} min={0} max={100}
        format={value => value + ' ticks'} onChange={setCompareTicks} />
      <Metrics items={[
        ['Virtual LED', ledOn ? 'On ●' : 'Off ○'],
        ['ADC count', adc.code],
        ['Reconstructed voltage', adc.reconstructedVolts.toFixed(5) + ' V'],
        ['Quantisation error (estimate − input)', (1000 * adc.errorVolts).toFixed(3) + ' mV'],
        ['PWM high time', highTicks + ' ticks per period'],
        ['PWM duty', (100 * duty).toFixed(1) + '%'],
      ]} />
      <Axes label={'PWM waveform, ' + highTicks + ' high ticks per ' + periodTicks + '-tick period'}
        xLabel="Counter clock ticks" yLabel="Logic level"
        xTicks={[0, periodTicks, periodTicks * 2]} yTicks={[0, 1]}
        xDomain={[0, periodTicks * 2]} yDomain={[-0.25, 1.25]}>
        {(x, y) => <polyline points={points.map(([t, v]) => [x(t), y(v)].join(',')).join(' ')}
          fill="none" stroke={color.lime} strokeWidth="3" />}
      </Axes>
      <p>The virtual timer restarts at ARR ticks. If CCR is at least ARR, the output stays high. The GPIO indicator is a separate pin.</p>
    </>
  );
}
