import React, { useState } from 'react';
import { Queue } from '../figures/resources.jsx';
import { recorder } from './experiments.js';
import { Slider } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function QueueLab() {
  const [after, set] = useState(4);
  const { events, peak, end } = recorder(after);
  return (
    <Experiment
      title="Recorder contents"
      height={286}
      status={'Peak ' + peak.toFixed(1) + ' Gbit'}
      controls={<Slider name="Contact after image" min={1} max={4} step={1} value={after} onChange={set} format={String} />}
      scope="The four images each add 7.2 Gbit. The station can take up to 43.2 Gbit on its one pass."
      assumptions="Start empty. The steps show events in order. The gaps do not measure elapsed time."
      metrics={[
        ['Peak storage', peak.toFixed(1) + ' Gbit'],
        ['Still waiting', end.toFixed(1) + ' Gbit'],
      ]}
      headers={['Event', 'Data waiting (Gbit)']}
      rows={events.map(([name, value], i) => [i + ' · ' + name, value.toFixed(1)])}
    >
      <Queue after={after} />
    </Experiment>
  );
}
