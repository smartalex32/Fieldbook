import React, { useState } from 'react';
import { Metrics, Slider } from '../../components/lab/PlotKit.jsx';
import { budgetRollout } from './models.js';

export default function RolloutLab() {
  const [replicas, setReplicas] = useState(3);
  const [unavailable, setUnavailable] = useState(0);
  const [spare, setSpare] = useState(1);
  const plan = budgetRollout(replicas, unavailable, spare);
  const firstMoves = [
    plan.canAddFirst && 'Start a new replica',
    plan.canRemoveFirst && 'Remove an old replica',
  ].filter(Boolean).join(' or ');

  return (
    <>
      <Slider name="Desired replicas" value={replicas} min={2} max={8} onChange={setReplicas} />
      <Slider name="Replicas allowed unavailable" value={unavailable} min={0} max={1} onChange={setUnavailable} />
      <Slider name="Spare slots" value={spare} min={0} max={2} onChange={setSpare} />
      <Metrics items={[
        ['Availability floor', String(plan.minimumAvailable)],
        ['Non-terminating replica ceiling', String(plan.maximumActive)],
        ['Possible first move', firstMoves || 'No progress'],
      ]} />
      <p>All old replicas start healthy and each replica takes one slot. The rollout may surge by one replica. These are feasible first moves. Actual termination, scheduling and readiness can delay an update.</p>
    </>
  );
}
