import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { workload } from '../content/alder.js';
import { workloadCase } from './workload-model.js';
import './case-controls.css';

const hours = value => value + ' h';

export default function WorkloadLab() {
  const [recovery, setRecovery] = useState(0);
  const [deferDashboard, setDeferDashboard] = useState(false);
  const { demand, headroom, shortage } = workloadCase(recovery, deferDashboard);
  let nextAction = 'Mira checks who can cover each task when it happens and reviews the plan when incident work changes.';
  if (shortage && deferDashboard) {
    nextAction = 'Mira asks Ari for a change to shared release scope or qualified staffing, then checks the timing of coverage.';
  } else if (shortage) {
    nextAction = 'Mira can defer dashboard polish. Check the remaining demand after that change before asking Ari for a decision.';
  }

  return <div className="extra-lab alder-lab">
    <p>Alder’s experienced staff have {workload.available} person-hours after fixed duties this week. Release uses {hours(workload.release)}, support uses {hours(workload.support)}, and protected onboarding uses {hours(workload.onboarding)} of Devon’s time. Niko’s learning time is planned separately. Mira can move dashboard polish. Ari owns shared scope or staffing changes.</p>
    <div className="lab-controls alder-controls">
      <label className="lab-control">
        <span>Dashboard polish</span>
        <select value={deferDashboard ? 'defer' : 'keep'} onChange={event => setDeferDashboard(event.target.value === 'defer')}>
          <option value="keep">Keep {hours(workload.dashboard)}</option>
          <option value="defer">Defer polish</option>
        </select>
      </label>
      <Slider name="Incident recovery" min={0} max={workload.maxRecovery} value={recovery} format={hours} onChange={setRecovery} />
    </div>
    <div role="status" aria-label="Workload result">
      <Metrics items={[
        ['Planned demand', hours(demand)],
        ['Available', hours(workload.available)],
        ['Headroom', hours(headroom)],
        ['Shortage', hours(shortage)],
      ]} />
      <p className="alder-result"><strong>Next action.</strong> {nextAction}</p>
    </div>
    <p className="lab-caption">This model adds planned hours in a single week. Checking timing, skills, variability and recovery needs requires further evidence from the team.</p>
  </div>;
}
