import React, { useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { baselineFinish } from '../content/case.js';
import EvidenceTable from './EvidenceTable.jsx';
import { benchCapacity } from './schedule-model.js';

export default function CapacityLab() {
  const [available, setAvailable] = useState(8);
  const [fixtureDelay, setFixtureDelay] = useState(0);
  const { candidate, demand, conflictDays, feasibleFinish } = benchCapacity({ available, fixtureDelay });
  const firmware = candidate.rows.find(row => row.id === 'B');
  const fixture = candidate.rows.find(row => row.id === 'C');

  return <div className="extra-lab tpm-lab">
    <p>Firmware B and fixture C each use 4 bench specialist h per working day while active. One shared pool supplies the selected capacity. Other roles and equipment are available. Hold B in place and defer C from its dependency start. Activity durations and the working calendar stay fixed.</p>
    <div className="tpm-controls">
      <label className="lab-control extra-control">
        <span>Available bench capacity</span>
        <select value={available} onChange={event => setAvailable(Number(event.target.value))}>
          <option value={8}>8 h per working day</option>
          <option value={4}>4 h per working day</option>
        </select>
      </label>
      <Slider name="Fixture deferral after logic start" value={fixtureDelay} min={0} max={4} onChange={setFixtureDelay}
        format={value => value + ' working days'} />
    </div>
    <Metrics items={[
      ['Dependency-only baseline finish', 'Day ' + baselineFinish],
      ['Candidate finish with selected deferral', 'Day ' + candidate.finish],
      ['Overloaded working days', String(conflictDays)],
      ['Feasible finish at this capacity', feasibleFinish === null ? 'Unresolved overlap' : 'Day ' + feasibleFinish],
      ['Firmware interval', `Day ${firmware.earlyStart} to ${firmware.earlyFinish}`],
      ['Fixture interval', `Day ${fixture.earlyStart} to ${fixture.earlyFinish}`],
    ]} />
    <Axes responsive xLabel="Elapsed working day" yLabel="Bench hours per day"
      label={`Bench demand and capacity. ${available} hours available per working day. ${conflictDays} overloaded days.`}
      xTicks={[0, 2, 4, 6, 8, 10, 12, 15]} compactXTicks={[0, 4, 8, 12, 15]} yTicks={[0, 2, 4, 6, 8]}
      xDomain={[0, 15]} yDomain={[0, 9]}>
      {(x, y) => <>
        {demand.filter(row => row.hours > 0).map(row => <rect key={row.day}
          x={x(row.day) + 1} y={y(row.hours)} width={x(1) - x(0) - 2} height={y(0) - y(row.hours)}
          fill={row.excess ? 'var(--chart-warning)' : 'var(--chart-primary)'} />)}
        <path d={`M${x(0)} ${y(available)}H${x(15)}`} stroke="var(--text)" strokeWidth="2" strokeDasharray="5 4" />
      </>}
    </Axes>
    <p className="lab-caption">Bars show scheduled bench demand. A bar above the dashed capacity line shows an overload. The table includes each bench booking interval from the first possible start to the last selected finish. Other intervals demand zero bench hours.</p>
    <EvidenceTable label="Daily bench demand and capacity"
      columns={['Day boundary', 'Bench bookings', 'Demand (h/day)', 'Available (h/day)', 'Overload (h/day)']}
      rows={demand.filter(row => row.day >= firmware.earlyStart && row.day < Math.max(firmware.earlyFinish, fixture.earlyFinish))
        .map(row => ['Day ' + row.day, row.activities.join(' + ') || 'None', row.hours, row.available, row.excess])} />
  </div>;
}
