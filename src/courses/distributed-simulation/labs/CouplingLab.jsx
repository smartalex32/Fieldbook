import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import {
  assessTwoTanks, exactGapMetres, runTwoTanks, tankHorizonSeconds, tankStepsSeconds,
} from '../examples/two-tanks.mjs';

const describeStep = index => tankStepsSeconds[index] + ' s';

export default function CouplingLab() {
  const [stepIndex, setStepIndex] = useState(2);
  const step = tankStepsSeconds[stepIndex];
  const trace = runTwoTanks(step);
  const assessment = assessTwoTanks(trace);
  const last = trace.at(-1);
  const amplitude = 2 ** Math.ceil(Math.log2(Math.max(...trace.map(row => Math.abs(row.gap)))));
  const exact = Array.from({ length: 97 }, (_, index) => {
    const time = index * tankHorizonSeconds / 96;
    return [time, exactGapMetres(time)];
  });
  const metres = value => value.toFixed(3) + ' m';

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Communication step" value={stepIndex} min={0} max={tankStepsSeconds.length - 1}
          format={describeStep} onChange={setStepIndex} />
      </div>
      <Axes label="Coupled tank depth gap versus exact continuous solution" square xLabel="Simulation time (s)"
        yLabel="Depth A minus B (m)" xDomain={[0, tankHorizonSeconds]} yDomain={[-amplitude, amplitude]}
        xTicks={[0, 6, 12, 18, 24]} yTicks={[-amplitude, 0, amplitude]}>
        {(x, y) => (
          <>
            <polyline points={exact.map(([time, gap]) => x(time) + ',' + y(gap)).join(' ')}
              fill="none" stroke={color.teal} strokeWidth="2" strokeDasharray="4 4" />
            <polyline points={trace.map(row => x(row.timeSeconds) + ',' + y(row.gap)).join(' ')}
              fill="none" stroke={color.lime} strokeWidth="2" />
            {trace.map(row => <circle key={row.timeSeconds} cx={x(row.timeSeconds)} cy={y(row.gap)} r="2" fill={color.lime} />)}
          </>
        )}
      </Axes>
      <Legend items={[[ 'At exchange (solid)', color.lime ], [ 'Exact continuous gap (dashed)', color.teal ]]} />
      <div aria-live="polite">
        <Metrics items={[
          ['Exchange intervals', trace.length - 1],
          ['Final depth in A', metres(last.depthA)],
          ['Final depth in B', metres(last.depthB)],
          ['Largest sampled gap error', metres(assessment.maximumGapError)],
          ['Maximum absolute volume drift', assessment.maximumVolumeDrift.toExponential(1) + ' m³'],
          ['First negative depth', assessment.firstNegativeDepthTime === null ? 'None' : assessment.firstNegativeDepthTime + ' s'],
        ]} />
      </div>
      <p className="lab-caption">Two equal-area tanks, linear flow and no external inputs. Each tank uses the same held
        signed flow. Markers show exchange times, with lines joining them. The model leaves negative depth visible
        and changes the vertical scale to keep unstable runs in view.</p>
    </div>
  );
}
