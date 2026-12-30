import React from 'react';
import { Series } from '../figures/signals.jsx';
import { seriesCount } from './models.js';
import { Study, slider, select } from './Study.jsx';
import { BufferPlot, OfflineChart, Sources } from '../figures/collection.jsx';
import { exportQueue, offlineQueue, pooled } from './models.js';

export function SeriesLab() {
  return (
    <Study
      controls={[
        slider('Routes', 4, 1, 8),
        slider('Outcomes', 3, 1, 5),
        slider('Instances', 5, 1, 10),
        select('Station label', 'Off', 'Off', '200 stations'),
      ]}
      model={(a, b, c, d) => seriesCount(a, b, c, d === 'Off' ? 1 : 200)}
      Drawing={Series}
      height={222}
      reading={({ routes, outcomes, instances, stations, total }) =>
        `${routes} × ${outcomes} × ${instances} × ${stations} = ${total.toLocaleString('en')} possible series.`
      }
      limit="This upper bound assumes every combination appears. It ignores old instances and extra histogram buckets."
    />
  );
}

function queueReading({ queued, lost, clear, drain }, unit, time) {
  const when =
    clear === null
      ? drain === 0
        ? 'The backlog stays level.'
        : 'New work outpaces export.'
      : clear === 0
        ? 'The queue stays empty.'
        : `It empties ${Number(clear.toFixed(2))} ${time} after restart.`;
  return `At restart, ${Number(queued.toFixed(2)).toLocaleString('en')} ${unit} waiting and ${Number(lost.toFixed(2)).toLocaleString('en')} ${unit} lost. ${when}`;
}
export function ExportLab() {
  return (
    <Study
      controls={[slider('Interruption', 12, 0, 20, 's'), slider('Resumed export', 2000, 0, 6000, 'spans/s', 500)]}
      model={exportQueue}
      Drawing={BufferPlot}
      height={271}
      reading={(r) => queueReading(r, 'spans', 's')}
      limit="The dot marks restart. The dashed ceiling holds 20,000 spans. Another 2,000 arrive every second. Loss includes overflow after restart. Ignore batching, expiry and disk limits."
    />
  );
}
export function OfflineLab() {
  return (
    <Study
      controls={[
        slider('Time offline', 20, 0, 30, 'min'),
        slider('Storage', 72, 36, 108, 'MB', 6),
        slider('Resumed export', 60, 0, 180, 'kB/s', 30),
      ]}
      model={offlineQueue}
      Drawing={OfflineChart}
      height={271}
      reading={(r) => queueReading(r, 'MB', 'min')}
      limit="The dot marks restart. The dashed ceiling marks available space. Arrivals continue at 60 kB/s, or 3.6 MB/min. Loss includes later overflow. Ignore framing, expiry and other disk activity."
    />
  );
}
export function SourcesLab() {
  return (
    <Study
      controls={[
        slider('B on time when measured', 37, 0, 40, 'of 40'),
        select('B coverage', 'Complete', 'Complete', 'Missing', 'Idle'),
      ]}
      model={pooled}
      Drawing={Sources}
      height={166}
      reading={({ coverage, good, count, observed, full, timely }) =>
        `Observed ${good} of ${count} (${observed}%). Whole service ${full === null ? 'unknown' : full + '%'}. ${coverage === 'Complete' ? 'Count filled marks across both rows.' : `Restoring the 40-attempt sample would give ${57 + timely}%.`}`
      }
      limit="Missing means no evidence from B. Idle means confirmed zero traffic there. The slider sets the complete sample only. These are direct counts with no resets or estimated rates."
    />
  );
}
