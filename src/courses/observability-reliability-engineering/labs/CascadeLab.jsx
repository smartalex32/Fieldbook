import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { cascade } from './models.js';

export default function CascadeLab() {
  const [demand, setDemand] = useState(12);
  const [capacity, setCapacity] = useState(8);
  const [waitingSlots, setWaitingSlots] = useState(4);
  const [retry, setRetry] = useState(false);
  const rows = cascade({ demand, capacity, waitingSlots, retry });
  const columns = [
    ['attempts', color.lime], ['served', color.teal], ['dropped', color.amber],
  ];

  return <>
    <div className="lab-controls">
      <Slider name="New requests per interval" value={demand} min={0} max={20} onChange={setDemand} />
      <Slider name="Service slots per interval" value={capacity} min={0} max={20} onChange={setCapacity} />
      <Slider name="Waiting room" value={waitingSlots} min={0} max={12}
        format={value => `${value} slots`} onChange={setWaitingSlots} />
      <label className="lab-toggle">
        <input type="checkbox" checked={retry} onChange={event => setRetry(event.target.checked)} /> Retry fresh drops once
      </label>
    </div>
    <Axes label="Attempts, service completions and admission drops by interval" responsive
      xLabel="Interval" yLabel="Operation count" xDomain={[0.5, 8.5]} yDomain={[0, 40]}
      xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 10, 20, 30, 40]}>
      {(x, y) => rows.flatMap((row, index) => columns.map(([key, tone], column) => {
        const start = index + 1 + (column - 1) * 0.22;
        return <rect key={`${index}-${key}`} x={x(start - 0.10)} width={x(start + 0.10) - x(start - 0.10)}
          y={y(row[key])} height={y(0) - y(row[key])} fill={tone}>
          <title>{`Interval ${index + 1}, ${key}: ${row[key]}`}</title>
        </rect>;
      }))}
    </Axes>
    <Legend items={[[ 'Attempts (left)', color.lime ], [ 'Served (centre)', color.teal ], [ 'Drops (right)', color.amber ]]} />
    <Metrics items={[
      ['Total attempts', rows.reduce((sum, row) => sum + row.attempts, 0)],
      ['Total served', rows.reduce((sum, row) => sum + row.served, 0)],
      ['Total admission drops', rows.reduce((sum, row) => sum + row.dropped, 0)],
      ['Waiting after last interval', rows.at(-1).queued],
    ]} />
    <p>Previously admitted work is served first. For new admission, fresh work has priority over retries, and only new work dropped at admission can retry once in the next interval. The replay stops after eight intervals. Admission drops count failed attempts, so one user can contribute a fresh drop and a retry drop.</p>
  </>;
}
