import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { bookingCapacity, capacityWindow, storageRate } from './models.js';

export default function CapacityLab() {
  const [arrival, setArrival] = useState(70);
  const [replicas, setReplicas] = useState(1);
  const result = bookingCapacity(arrival, replicas);
  const maxBacklog = 6000;
  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Arrival rate" value={arrival} min={0} max={140} step={5}
          format={value => value + ' requests/s'} onChange={setArrival} />
        <Slider name="App replicas" value={replicas} min={1} max={5}
          format={value => value + (value === 1 ? ' replica' : ' replicas')} onChange={setReplicas} />
      </div>
      <Axes label="Modelled request backlog over the first 60 seconds"
        xLabel="Elapsed time (s)" yLabel="Queued requests"
        xDomain={[0, capacityWindow]} yDomain={[0, maxBacklog]}
        xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 1500, 3000, 4500, 6000]} square>
        {(x, y) => (
          <g stroke={color.lime} strokeWidth="2" fill={color.lime}>
            <line x1={x(0)} y1={y(0)} x2={x(capacityWindow)} y2={y(result.backlog)} />
            <circle cx={x(capacityWindow)} cy={y(result.backlog)} r="4" />
          </g>
        )}
      </Axes>
      <div aria-live="polite">
        <Metrics items={[
          ['App capacity', result.applicationRate + ' requests/s'],
          ['Store capacity', storageRate + ' requests/s'],
          ['Path capacity', result.capacity + ' requests/s'],
          ['Bottleneck', result.bottleneck],
          ['Backlog after 60 s', result.backlog + ' requests'],
        ]} />
      </div>
      <p className="lab-caption">Arrival and service rates are constant averages. The queue starts empty, replicas share work evenly, and the model leaves waiting unbounded. It does not predict percentiles, refusals or the cost of retries.</p>
    </div>
  );
}
