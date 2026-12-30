import React from 'react';
import { Experiment, range, choice } from './Experiment.jsx';
import { checks, packing, waves, setting, endpoints, scale } from './models.js';
import { ProbeGate, Packing, Waves, Settings, Service, Pending } from './figures/cluster.jsx';

export function ProbeLab() {
  return (
    <Experiment
      controls={[
        choice('Failing check', 'Readiness', 'Healthy', 'Readiness', 'Liveness'),
        range('Consecutive checks', 3, 1, 4),
      ]}
      calculate={checks}
      Drawing={ProbeGate}
      height={163}
      reading={({ eligible, restarts, tested, count }) =>
        `Eligible copies: ${eligible}. Restarts triggered: ${restarts}. ${restarts ? (count === 4 ? 'The third failure ends this run. Check four is skipped.' : 'The third failure ends this run.') : !eligible ? 'Checks continue. A later success can return the Pod to traffic.' : tested < 4 ? 'Hollow dots are untested.' : 'All four checks passed.'}`
      }
      note="Start ready after startup. Each threshold is three failures in a row. A liveness restart ends this run. Readiness checks continue. Assume immediate endpoint changes and an Always restart policy."
    />
  );
}
export function PackingLab() {
  return (
    <Experiment
      controls={[
        range('Processor request', 250, 125, 1000, 'm', 125),
        range('Memory request', 512, 256, 1024, 'MiB', 128),
      ]}
      calculate={packing}
      Drawing={Packing}
      height={220}
      reading={({ byCpu, byMemory, count }) =>
        `Processor space fits ${byCpu} copies and memory fits ${byMemory}. ${count} fit when both requests must be met.`
      }
      note="An empty node has 2,000 millicores and 2,048 mebibytes available. Every Pod has identical requests. No further placement rules apply."
    />
  );
}
export function WavesLab() {
  return (
    <Experiment
      controls={[range('Documents', 12, 1, 24), range('Parallel workers', 3, 1, 6)]}
      calculate={waves}
      Drawing={Waves}
      height={(m) => 94 + 31 * m.workers}
      reading={({ seconds, rounds, empty }) =>
        `${rounds} × 30 s = ${seconds} s. Unused places in the final wave: ${empty}.`
      }
      note="Each row is a worker. The dashed line marks the finish with three workers for this many documents. The axis extends only for a longer run. Empty outlines mark idle places. Each document takes 30 seconds without retries or startup delay."
    />
  );
}
export function SettingsLab() {
  return (
    <Experiment
      controls={[choice('Input', 'File', 'Environment', 'File', 'subPath'), range('Elapsed time', 2, 0, 3, 'min')]}
      calculate={setting}
      Drawing={Settings}
      height={255}
      reading={({ input, app, minute, source }) =>
        `The source holds v2. The input shows ${input} and Pages uses ${app}. ${app === 'v2' ? 'Pages has the change.' : source === 'File' ? 'Pages will reload at minute two.' : 'Replace the Pod to see the change.'}`
      }
      note="The bottom row always shows the environment for comparison. These invented times assume file projection at minute one, reload at two and a fresh Pod at three."
    />
  );
}
export function ServiceLab() {
  return (
    <Experiment
      controls={[choice('Selector value', 'pages', 'pages', 'other'), range('Ready Pods', 1, 0, 2)]}
      calculate={endpoints}
      Drawing={Service}
      height={212}
      reading={({ listed, eligible }) =>
        `${listed} addresses listed. ${eligible} can receive traffic. ${!listed ? 'Neither label matches.' : eligible ? 'The solid route shows one possible connection.' : 'No listed Pod is ready.'}`
      }
      note="Both Pods have app=pages. Assume immediate updates, ordinary readiness rules and no terminating Pods. A dashed path is unused."
    />
  );
}
export function ScaleLab() {
  return (
    <Experiment
      controls={[
        range('Current copies', 4, 1, 8),
        range('Processor use', 75, 10, 150, '%'),
        range('Target', 50, 25, 100, '%', 5),
        range('Total slots', 5, ([current]) => current, 16),
      ]}
      constrain={([n, u, t, s]) => [n, u, t, Math.max(n, s)]}
      calculate={scale}
      Drawing={Pending}
      height={(m) => 70 + 32 * Math.ceil(Math.max(m.slots, m.suggested) / 12)}
      reading={({ suggested, waiting }) =>
        `Rounding up suggests ${suggested} ${suggested === 1 ? 'copy' : 'copies'}. ${waiting ? `${waiting} would wait for room (hollow circles).` : suggested === 1 ? 'It fits.' : 'They all fit.'}`
      }
      note="Total slots cannot fall below the starting count. The ratio ignores tolerance, missing samples, stabilisation and policy limits."
    />
  );
}
