import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { compareIntake, intakeExperiment } from './models.js';

const replicationCounts = [16, 32, 64, 128, 256, 512];
const percent = value => (value * 100).toFixed(1) + '%';

export default function IntakeExperiment({ initialReplications = intakeExperiment.replications }) {
  const [seed, setSeed] = useState(intakeExperiment.seed);
  const [selection, setSelection] = useState(replicationCounts.indexOf(initialReplications));
  const [spacing, setSpacing] = useState(intakeExperiment.arrivalSpacing);
  const [longPercent, setLongPercent] = useState(intakeExperiment.longProbability * 100);
  const replications = replicationCounts[selection];
  const { oneCount, twoCount, reduction, standardError, runningReduction } = compareIntake({
    seed,
    replications,
    arrivalSpacing: spacing,
    longProbability: longPercent / 100,
  });

  return (
    <>
      <Slider name="Base seed" value={seed} min={2020} max={2040} onChange={setSeed} />
      <Slider name="Replicated waves" value={selection} min={0} max={replicationCounts.length - 1}
        format={index => replicationCounts[index] + ' pairs'} onChange={setSelection} />
      <Slider name="Time between arrivals" value={spacing} min={30} max={90} step={5}
        format={value => value + ' s'} onChange={setSpacing} />
      <Slider name="Chance of long service" value={longPercent} min={0} max={100} step={5}
        format={value => value + '%'} onChange={setLongPercent} />
      <Axes label="Running reduction in wave exceedance probability from adding a second bay"
        xLabel="Wave pairs counted" yLabel="Reduction (percentage points)"
        xDomain={[1, replications]} yDomain={[-3, 103]}
        xTicks={[1, replications / 2, replications]} yTicks={[0, 25, 50, 75, 100]} square>
        {(x, y) => (
          <polyline points={runningReduction.map((value, index) => x(index + 1) + ',' + y(value * 100)).join(' ')}
            fill="none" stroke={color.lime} strokeWidth="2" />
        )}
      </Axes>
      <Metrics items={[
        ['One bay over 60 s', oneCount + '/' + replications + ' (' + percent(oneCount / replications) + ')'],
        ['Two bays over 60 s', twoCount + '/' + replications + ' (' + percent(twoCount / replications) + ')'],
        ['Paired reduction', (reduction * 100).toFixed(1) + ' pp'],
        ['Sampling standard error', (standardError * 100).toFixed(1) + ' pp'],
      ]} />
      <p className="lab-caption">Each wave starts empty and follows eight trucks with fixed arrival spacing
        and 40 s or 100 s service. Options share durations within a wave. The Park–Miller teaching generator
        uses eight fresh draws per pair. Standard error is in percentage points (pp) and assumes approximately
        independent wave pairs. It describes sampling only, conditional on the synthetic inputs.</p>
    </>
  );
}
