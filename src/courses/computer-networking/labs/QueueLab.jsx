import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { queueTrace, queueWindow } from './models.js';
import './network-labs.css';

const rate = value => value.toFixed(2) + ' Mb/s';
const amount = value => value.toFixed(2) + ' Mb';

export default function QueueLab({ initialBulk = 6, allowPriority = false }) {
  const [bulkRate, setBulkRate] = useState(initialBulk);
  const [alertRate, setAlertRate] = useState(1);
  const [capacity, setCapacity] = useState(8);
  const [buffer, setBuffer] = useState(4);
  const [priority, setPriority] = useState(false);
  const [second, setSecond] = useState(2);
  const samples = queueTrace({ bulkRate, alertRate, capacity, buffer, priority });
  const selected = samples[second];

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Bulk offered rate" value={bulkRate} min={0} max={16} format={rate} onChange={setBulkRate} />
        <Slider name="Alert offered rate" value={alertRate} min={0} max={10} format={rate} onChange={setAlertRate} />
        <Slider name="Link capacity" value={capacity} min={1} max={16} format={rate} onChange={setCapacity} />
        <Slider name="Buffer capacity" value={buffer} min={0} max={12} format={amount} onChange={setBuffer} />
        <Slider name="Inspect second" value={second} min={1} max={queueWindow} format={value => value + ' s'} onChange={setSecond} />
        {allowPriority && (
          <label className="lab-control network-select">
            <span>Scheduler</span>
            <select value={priority ? 'priority' : 'shared'} onChange={event => setPriority(event.target.value === 'priority')}>
              <option value="shared">Shared service</option>
              <option value="priority">Alert priority</option>
            </select>
          </label>
        )}
      </div>
      <Axes square label="Queued work at each second" xLabel="Elapsed time (s)" yLabel="Queued work (Mb)"
        xDomain={[0, queueWindow]} yDomain={[0, 12]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 4, 8, 12]}>
        {(x, y) => (
          <g>
            <polyline points={samples.map(sample => x(sample.second) + ',' + y(sample.queued)).join(' ')}
              fill="none" stroke={color.lime} strokeWidth="2" />
            <circle cx={x(second)} cy={y(selected.queued)} r="4" fill={color.lime} />
          </g>
        )}
      </Axes>
      <div aria-live="polite">
        <Metrics items={[
          ['Backlog at ' + second + ' s', amount(selected.queued)],
          ['Dropped by ' + second + ' s', amount(selected.totalDropped)],
          ['Alert delivery in last second', rate(selected.alertServed)],
          ['Bulk delivery in last second', rate(selected.bulkServed)],
        ]} />
      </div>
      <p className="lab-caption">The initially empty queue handles constant rates in one-second intervals. Work is shared in proportion to demand or given to alerts first. Excess work after service waits in a shared buffer up to its limit. This smooth-rate model omits individual packet timing and transport feedback.</p>
    </div>
  );
}
