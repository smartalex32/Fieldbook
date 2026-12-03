import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import TracePlot from './TracePlot.jsx';
import { feedbackResponse } from './models.js';

const logAxes = { xLabel: 'log₁₀(ω / 1 rad/s)', xDomain: [-2, 2], xTicks: [-2, -1, 0, 1, 2] };

export default function Feedback({ showBode = true }) {
  const [tau, setTau] = useState(1);
  const [gain, setGain] = useState(2);
  const result = feedbackResponse(tau, gain);
  const frequencyMarker = result.phaseMargin === null ? undefined : Math.log10(result.crossover);
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Plant time constant (s)" value={tau} min={0.25} max={3} step={0.25}
        format={value => value.toFixed(2) + ' s'} onChange={setTau} />
      <Slider name="Proportional loop gain" value={gain} min={0.5} max={6} step={0.25} onChange={setGain} />
    </div>
    <Metrics items={[
      ['Final output', result.finalSpeed.toFixed(3) + ' m/s'],
      ['Closed-loop time constant', result.closedTimeConstant.toFixed(3) + ' s'],
      ...(showBode ? [
        ['Gain crossover', result.crossover === null ? 'No crossing' : result.crossover.toFixed(3) + ' rad/s'],
        ['Phase margin', result.phaseMargin === null ? 'No positive-frequency crossover' : result.phaseMargin.toFixed(1) + '°'],
        ['Gain margin', 'Unbounded in this model'],
      ] : []),
    ]} />
    <TracePlot label="Closed-loop step response to a one metre per second reference" xLabel="Time (s)"
      yLabel="Speed (m/s)" xDomain={[0, 8]} xTicks={[0, 2, 4, 6, 8]} yDomain={[0, 1.05]} yTicks={[0, 0.5, 1]}
      series={[
        { label: 'Closed-loop speed', points: result.step },
        { label: 'Reference', points: [[0, 1], [8, 1]] },
      ]} />
    {showBode && <>
      <TracePlot {...logAxes} label="Bode magnitude of the open-loop return ratio" yLabel="Loop magnitude (dB)"
        yDomain={[-60, 20]} yTicks={[-60, -40, -20, 0, 20]} baseline={0} marker={frequencyMarker}
        series={[{ label: 'Magnitude', points: result.frequency.map(row => [row.decade, row.magnitudeDb]) }]} />
      <TracePlot {...logAxes} label="Bode phase of the open-loop return ratio" yLabel="Loop phase (°)"
        yDomain={[-90, 0]} yTicks={[-90, -60, -30, 0]} marker={frequencyMarker}
        series={[{ label: 'Phase', points: result.frequency.map(row => [row.decade, row.phaseDegrees]) }]} />
    </>}
    <p className="lab-caption">The first-order plant has unit steady gain and starts at rest. The model omits sensor dynamics, delay and clipping.{showBode && ' The vertical marker shows a positive-frequency gain crossover when one exists. At unit gain, the return ratio reaches 0 dB at zero frequency only.'}</p>
  </div>;
}
