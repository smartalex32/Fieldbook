import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { cappedReview, comparePatterns } from './models.js';

export default function PatternLab() {
  const [fixtureSeconds, setFixtureSeconds] = useState(6);
  const [workers, setWorkers] = useState(2);
  const [request, setRequest] = useState('data');
  const [passPercent, setPassPercent] = useState(60);
  const [rounds, setRounds] = useState(3);
  const sourceSeconds = 4;
  const joinSeconds = 2;
  const result = comparePatterns({ sourceSeconds, fixtureSeconds, joinSeconds, workers });
  const serial = [[0, sourceSeconds, color.lime], [sourceSeconds, sourceSeconds + fixtureSeconds, color.teal], [result.serial - joinSeconds, result.serial, color.amber]];
  const parallel = workers === 1 ? serial : [[0, sourceSeconds, color.lime], [0, fixtureSeconds, color.teal], [result.parallel - joinSeconds, result.parallel, color.amber]];
  const route = { data: 'Fixture review', documentation: 'Source review', uncertain: 'Triage by a maintainer' }[request];
  const review = cappedReview({ passProbability: passPercent / 100, rounds });

  return <>
    <div className="lab-controls">
      <Slider name="Fixture check duration (s)" min={1} max={12} value={fixtureSeconds} onChange={setFixtureSeconds} />
      <Slider name="Available workers" min={1} max={2} value={workers} onChange={setWorkers} />
      <label className="lab-control extra-control">
        Request type
        <select value={request} onChange={event => setRequest(event.target.value)}>
          <option value="data">Data change</option><option value="documentation">Documentation change</option><option value="uncertain">Uncertain</option>
        </select>
      </label>
    </div>
    <Axes label="Sequential and overlapping execution timelines" xLabel="Elapsed time (s)" yLabel="Schedule"
      xDomain={[0, 18]} xTicks={[0, 4, 8, 12, 16, 18]} yDomain={[0.5, 3.5]} yTicks={[1, 2, 3]} responsive>
      {(x, y) => [
        ...serial.map(([start, stop, tone], index) => <rect key={'serial-' + index} x={x(start)} y={y(3) - 6} width={x(stop) - x(start)} height="12" fill={tone} />),
        ...parallel.map(([start, stop, tone], index) => {
          const row = workers > 1 && index === 1 ? 1 : 2;
          return <rect key={'parallel-' + index} x={x(start)} y={y(row) - 6} width={x(stop) - x(start)} height="12" fill={tone} />;
        }),
      ]}
    </Axes>
    <Legend items={[[ 'Source check', color.lime], ['Fixture check', color.teal], ['Join', color.amber]]} />
    <p>Row 3 runs one check after the other. Rows 1 and 2 show how the same work fits with the selected worker count.</p>
    <Metrics items={[[ 'Sequential', result.serial + ' s'], ['Selected workers', result.parallel + ' s'], ['Time saved', result.saved + ' s'], ['Route', route]]} />
    <p>The checks are independent and take fixed times. Integration takes 2 s after both finish. The diagram omits scheduling overhead. Changing the request type demonstrates a separate routing decision.</p>
    <details>
      <summary>Compare a bounded review loop</summary>
      <div className="lab-controls">
        <Slider name="Assumed pass chance per round (%)" min={0} max={100} step={5} value={passPercent} onChange={setPassPercent} />
        <Slider name="Maximum review rounds" min={1} max={5} value={rounds} onChange={setRounds} />
      </div>
      <Metrics items={[[ 'Modelled success', (review.success * 100).toFixed(1) + '%'], ['Average rounds', review.expectedRounds.toFixed(2)]]} />
      <p>This model assumes the same pass chance each round and independent outcomes. Real retries can share mistakes. The numbers show what that assumption implies and do not estimate a model’s real reliability.</p>
    </details>
  </>;
}
