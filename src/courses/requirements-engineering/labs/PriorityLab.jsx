import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { prioritizeRelease, priorityItems } from './models.js';
import './requirements-labs.css';

const titles = Object.fromEntries(priorityItems.map(({ id, title }) => [id, title]));

export default function PriorityLab() {
  const [capacityDays, setCapacityDays] = useState(8);
  const [exportPoints, setExportPoints] = useState(8);
  const plan = prioritizeRelease(capacityDays, exportPoints);

  return (
    <div className="requirements-lab">
      <Slider name="Timebox capacity" min={0} max={14} step={1}
        value={capacityDays} onChange={setCapacityDays} format={value => value + ' person-days'} />
      <Slider name="Export cost of delay" min={1} max={24} step={1}
        value={exportPoints} onChange={setExportPoints} format={value => value + ' points'} />
      <ul>
        {priorityItems.map(({ id, title, days, points, required, prerequisites }) => (
          <li key={id}>
            <strong>{title}</strong> · {days} person-days · {required ? 'binding' : (points ?? exportPoints) + ' delay points'}
            {prerequisites.length > 0 && ' · needs ' + prerequisites.map(dependency => titles[dependency]).join(', ')}
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        {plan.feasible ? (
          <>
            <p><strong>Planned sequence</strong> · {plan.selected.map(id => titles[id]).join(' → ')}</p>
            <p><strong>Deferred</strong> · {plan.deferred.map(id => titles[id]).join(', ') || 'None'}</p>
            <p><strong>Unallocated capacity</strong> · {plan.remainingDays} person-days</p>
          </>
        ) : (
          <p>Infeasible. The binding scope needs {plan.mandatoryDays} person-days, which exceeds capacity by {plan.mandatoryDays - capacityDays}.</p>
        )}
      </div>
      <p className="lab-caption">The model reserves binding work first. It ranks feasible optional bundles by total delay points per person-day, counting a missing dependency in both quantities. The estimates are synthetic and the greedy rule can miss better combinations.</p>
    </div>
  );
}
