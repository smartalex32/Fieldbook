import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { samplePeriods, screenSampling, stationLimits } from './models.js';

export default function TradeLab() {
  const [deadline, setDeadline] = useState(35);
  const [energy, setEnergy] = useState(6);
  const candidates = samplePeriods.map(period => ({ period, ...screenSampling(period, energy, deadline) }));
  const feasible = candidates.filter(candidate => candidate.feasible);
  const { downstreamSeconds, idleWatts, budgetWatts } = stationLimits;

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Reporting deadline" value={deadline} min={15} max={45} onChange={setDeadline} format={value => value + ' s'} />
        <Slider name="Extra cycle energy" value={energy} min={0} max={9} step={0.5} onChange={setEnergy} format={value => value + ' J'} />
      </div>
      <div aria-live="polite">
        <Metrics items={[
          ['Feasible periods', feasible.map(({ period }) => period + ' s').join(', ') || 'None of the listed periods'],
          ['Power budget', budgetWatts.toFixed(2) + ' W'],
        ]} />
        <Metrics items={candidates.map(({ period, latencySeconds, averageWatts, meetsTiming, meetsPower }) => [
          period + ' s sample period',
          latencySeconds + ' s (' + (meetsTiming ? 'timing pass' : 'timing fail') + '), ' +
            averageWatts.toFixed(3) + ' W (' + (meetsPower ? 'power pass' : 'power fail') + ')',
        ])} />
      </div>
      <p className="lab-caption">Periodic sampling adds at most one sample period of waiting. This screening model uses
        a fixed {downstreamSeconds} s downstream bound and {idleWatts.toFixed(2)} W idle draw. It assumes nominal
        connectivity and excludes retries, queues, battery limits and peak current.</p>
    </div>
  );
}
