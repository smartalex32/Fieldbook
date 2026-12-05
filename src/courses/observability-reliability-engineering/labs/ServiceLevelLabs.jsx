import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { cycleAvailability, fastBurn, serviceLevel } from './models.js';

const percent = fraction => `${(100 * fraction).toFixed(2)}%`;
const hours = value => `${value} h`;
const requests = value => `${value} requests`;

export function AvailabilityLab() {
  const [up, setUp] = useState(99);
  const [down, setDown] = useState(1);
  const availability = cycleAvailability(up, down);
  return <>
    <div className="lab-controls">
      <Slider name="Mean operating time" value={up} min={0} max={200} format={hours} onChange={setUp} />
      <Slider name="Mean restoration time" value={down} min={0} max={48} format={hours} onChange={setDown} />
    </div>
    <Metrics items={[
      ['Model availability', availability === null ? 'Undefined' : percent(availability)],
      ['Mean cycle length', hours(up + down)],
    ]} />
    <p>Each cycle has an operating interval followed by a restoration interval. This limiting fraction assumes representative mean durations and total cycle time above zero. It describes time available under the model, without specifying how failure times vary.</p>
  </>;
}

export function ObjectiveLab() {
  const [bad, setBad] = useState(35);
  const [ppm, setPpm] = useState(999_000);
  const [hasTraffic, setHasTraffic] = useState(true);
  const eligible = hasTraffic ? 50_000 : 0;
  const { goodShare, allowed, remaining } = serviceLevel(eligible, hasTraffic ? bad : 0, ppm);
  return <>
    <div className="lab-controls">
      <Slider name="Bad requests" value={bad} min={0} max={200} format={requests} onChange={setBad} />
      <Slider name="Good-event objective" value={ppm} min={995_000} max={999_900} step={100}
        format={value => percent(value / 1_000_000)} onChange={setPpm} />
      <label className="lab-toggle">
        <input type="checkbox" checked={hasTraffic} onChange={event => setHasTraffic(event.target.checked)} /> Window has eligible traffic
      </label>
    </div>
    <Metrics items={[
      ['Eligible requests', eligible.toLocaleString('en')], ['Good share', goodShare === null ? 'No measurement' : percent(goodShare)],
      ['Allowed bad requests', allowed], ['Remaining budget', remaining],
    ]} />
    <p>The measured window contains 50,000 eligible attempts when traffic is enabled. All eligible outcomes are known. Clearing the traffic control forces zero observations and makes the indicator undefined.</p>
  </>;
}

export function BurnLab() {
  const [shortBad, setShortBad] = useState(20);
  const [earlierBad, setEarlierBad] = useState(160);
  const { short, long, threshold, page } = fastBurn(shortBad, earlierBad);
  const ratio = value => `${value.toFixed(2)}×`;
  return <>
    <div className="lab-controls">
      <Slider name="Bad requests in recent 5 min" value={shortBad} min={0} max={100} format={requests} onChange={setShortBad} />
      <Slider name="Bad requests in preceding 55 min" value={earlierBad} min={0} max={500} format={requests} onChange={setEarlierBad} />
    </div>
    <Metrics items={[
      ['Short burn', ratio(short)], ['Long burn', ratio(long)],
      ['Fast threshold', ratio(threshold)], ['Fast page', page ? 'Firing' : 'Clear'],
    ]} />
    <p>The recent 5 min has 1,000 eligible requests and the preceding 55 min has 11,000. Their union forms the 1 h window. Both burn rates must strictly exceed the threshold at a fixed 99.9% objective. The lab models the fast rule for traffic with complete measurement.</p>
  </>;
}
