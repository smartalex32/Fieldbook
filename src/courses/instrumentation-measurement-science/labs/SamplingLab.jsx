import React, { useState } from 'react';
import { signedAlias, toneSamples, toneVoltage, TONE_HZ } from './models.js';
import { Controls, Curve, ExactValues, Legend, Metrics, ModelNote, Plot, Slider, color, displayUnit, series } from './views.jsx';

const times = series(141, index => index / 140);

export default function SamplingLab() {
  const [rate, setRate] = useState(10);
  const [bits, setBits] = useState(8);
  const [span, setSpan] = useState(4);
  const [filter, setFilter] = useState(false);
  const points = toneSamples(rate, bits, filter, span);
  const binMillivolts = 1000 * points[0].binWidth;
  const alias = signedAlias(TONE_HZ, rate);
  const aboveHalfRate = TONE_HZ > rate / 2;
  const atHalfRate = TONE_HZ === rate / 2;
  const rejected = filter && TONE_HZ >= rate / 2;
  const clipped = points.filter(point => point.clipped).length;
  const outcome = rejected ? 'Tone rejected'
    : atHalfRate ? 'Nyquist boundary · phase-dependent loss'
    : aboveHalfRate ? 'Aliases to ' + Math.abs(alias) + ' Hz'
    : '7 Hz below half the rate';

  return <div className="extra-lab instrumentation-lab">
    <ModelNote>A synthetic 7 Hz tone rides on a 2 V baseline. The model uses a uniform clock and ideal midpoint codes. The uniform-bin uncertainty assumes in-range errors are spread evenly within a bin. Clipping and a signal stuck in one bin need separate treatment. The optional ideal analogue filter removes the tone at or above half the rate. Real filters have a transition band.</ModelNote>
    <Controls>
      <Slider name="Sample rate" value={rate} min={8} max={24} step={2} format={displayUnit('samples/s')} onChange={setRate} />
      <Slider name="Converter bit depth" value={bits} min={4} max={16} format={displayUnit('bits')} onChange={setBits} />
      <Slider name="Input span" value={span} min={2} max={4} step={0.1} format={displayUnit('V', 1)} onChange={setSpan} />
      <label className="lab-toggle"><input type="checkbox" checked={filter} onChange={event => setFilter(event.target.checked)} /> Apply ideal analogue filter</label>
    </Controls>
    <Metrics items={[
      ['Sampling outcome', outcome],
      ['Ideal code width', displayUnit('mV', 3)(binMillivolts)],
      ['Uniform-bin standard uncertainty', displayUnit('mV', 3)(binMillivolts / Math.sqrt(12))],
      ['Clipped sample count', String(clipped)],
    ]} />
    <Plot label={'Input voltage and quantized samples across one second. ' + outcome + '.'}
      xLabel="Time (s)" yLabel="Voltage (V)" xDomain={[-0.02, 1.02]} yDomain={[0, 4.2]}
      xTicks={[0, 0.25, 0.5, 0.75, 1]} compactXTicks={[0, 0.5, 1]} yTicks={[0, 1, 2, 3, 4]}>
      {(x, y) => <>
        <Curve points={times.map(time => [time, toneVoltage(time, TONE_HZ)])} x={x} y={y} stroke={color.blue} dash="" />
        <Curve points={[[0, span], [1, span]]} x={x} y={y} stroke={color.amber} dash="8 3 2 3" />
        {aboveHalfRate && !rejected && <Curve points={times.map(time => [time, toneVoltage(time, alias)])} x={x} y={y} />}
        {rejected && <Curve points={[[0, 2], [1, 2]]} x={x} y={y} />}
        {points.map(({ time, midpoint, clipped: atRail }) => atRail
          ? <rect key={time} x={x(time) - 4} y={y(midpoint) - 4} width="8" height="8" fill="none" stroke={color.amber} strokeWidth="2" />
          : <circle key={time} cx={x(time)} cy={y(midpoint)} r="3" fill={color.teal} />)}
      </>}
    </Plot>
    <Legend items={[
      ['Solid supplied tone', color.blue], ['Code midpoint circles', color.teal],
      ['Clipped sample squares and dash-dot limit', color.amber],
      ...(aboveHalfRate && !rejected ? [['Dashed matching tone', color.lime]] : []),
      ...(rejected ? [['Dashed filtered input', color.lime]] : []),
    ]} />
    <ExactValues title="Inspect converted samples" columns={['Time (s)', 'Converter input (V)', 'Code', 'Midpoint (V)', 'Status']}
      rows={points.map(({ time, voltage, code, midpoint, clipped: atRail }) => [
        time.toFixed(3), voltage.toFixed(4), code, midpoint.toFixed(4), atRail ? 'Clipped' : 'In span',
      ])} />
  </div>;
}
