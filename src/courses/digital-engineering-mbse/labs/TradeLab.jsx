import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { samplePeriods, samplingBounds, screenSampling, stationLimits } from './models.js';

export default function TradeLab() {
  const [deadline, setDeadline] = useState(35);
  const [energy, setEnergy] = useState(6);
  const [downstream, setDownstream] = useState(stationLimits.downstreamSeconds);
  const candidates = samplePeriods.map(period => ({ period, ...screenSampling(period, energy, deadline, downstream) }));
  const feasible = candidates.filter(candidate => candidate.feasible);
  const { idleWatts, budgetWatts } = stationLimits;
  const { minPeriod, maxPeriod } = samplingBounds(energy, deadline, downstream);

  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <Slider name="Reporting deadline" value={deadline} min={15} max={45} onChange={setDeadline} format={value => value + ' s'} />
        <Slider name="Extra cycle energy" value={energy} min={0} max={9} step={0.5} onChange={setEnergy} format={value => value + ' J'} />
        <Slider name="Downstream time bound" value={downstream} min={2} max={10} onChange={setDownstream} format={value => value + ' s'} />
      </div>
      <div aria-live="polite">
        <Metrics items={[
          ['Feasible periods', feasible.map(({ period }) => period + ' s').join(', ') || 'None of the listed periods'],
          ['Power budget', budgetWatts.toFixed(2) + ' W'],
          ['Shortest period allowed by power', minPeriod.toFixed(2) + ' s'],
          ['Longest period allowed by timing', maxPeriod.toFixed(2) + ' s'],
        ]} />
        <Metrics items={candidates.map(({ period, latencySeconds, averageWatts, meetsTiming, meetsPower }) => [
          period + ' s sample period',
          latencySeconds + ' s (' + (meetsTiming ? 'timing pass' : 'timing fail') + '), ' +
            averageWatts.toFixed(3) + ' W (' + (meetsPower ? 'power pass' : 'power fail') + ')',
        ])} />
      </div>
      <p className="lab-caption">Periodic sampling adds at most one sample period of waiting. This screening model uses
        the selected downstream bound and {idleWatts.toFixed(2)} W idle draw. It assumes nominal
        connectivity and excludes retries, queues, battery limits and peak current.</p>
    </div>
  );
}
