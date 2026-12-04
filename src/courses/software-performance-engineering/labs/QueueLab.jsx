import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { simulateQueue } from './models.js';

export default function QueueLab({ initialSpacing = 2 }) {
  const [spacing, setSpacing] = useState(initialSpacing);
  const [waitingSlots, setWaitingSlots] = useState(2);
  const [slow, setSlow] = useState(false);
  const result = simulateQueue({
    arrivals: Array.from({ length: 20 }, (_, index) => index * spacing),
    waitingSlots,
    serviceTime: index => slow && (index + 1) % 5 === 0 ? 15 : 5,
  });

  return <>
    <div className="lab-controls">
      <Slider name="Arrival spacing" min={1} max={10} value={spacing} format={value => `${value} ms`} onChange={setSpacing} />
      <Slider name="Waiting slots" min={0} max={8} value={waitingSlots} onChange={setWaitingSlots} />
      <label className="lab-control">
        <span><input type="checkbox" checked={slow} onChange={event => setSlow(event.target.checked)} /> Every fifth arrival needs 15 ms of service</span>
      </label>
    </div>
    <Axes compactOnMobile label="Response time of admitted jobs by arrival number, with rejected arrivals marked by crosses"
      xLabel="Arrival number" yLabel="Response (ms)" xDomain={[1, 20]} yDomain={[0, 80]}
      xTicks={[1, 5, 10, 15, 20]} yTicks={[0, 20, 40, 60, 80]}>
      {(x, y) => result.jobs.map((job, index) => {
        const cx = x(index + 1);
        return job.rejected
          ? <path key={index} d={`M${cx - 4} ${y(0) - 8}l8 8m-8 0l8 -8`} stroke={color.amber} strokeWidth="2" />
          : <circle key={index} cx={cx} cy={y(job.response)} r="4" fill={color.lime}>
            <title>{`Arrival ${index + 1}: ${job.response} ms`}</title>
          </circle>;
      })}
    </Axes>
    <Legend items={[[ 'Completed (circle)', color.lime ], [ 'Rejected (cross)', color.amber ]]} />
    <Metrics items={[
      ['Admitted', result.admitted], ['Rejected', result.rejected],
      ['Completed p50', `${result.p50} ms`], ['Completed p95', `${result.p95} ms`],
    ]} />
    <p>The single FIFO server normally takes 5 ms per job. Waiting slots exclude the job in service. Completion frees a slot before an arrival at the same time. The plot drains the queue after the last of 20 arrivals and uses nearest-rank percentiles over admitted jobs. Retries and cancellation are outside the model.</p>
  </>;
}
