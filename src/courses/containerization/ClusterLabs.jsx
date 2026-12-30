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
        `Eligible copies: ${eligible}. Restarts triggered: ${restarts}. ${tested < count ? 'The third failure ends the run. Check four is skipped.' : 'Hollow dots are untested.'}`
      }
      note="Start ready after startup. Each threshold is three failures in a row. Stop at the first action. Assume immediate endpoint changes and an Always restart policy."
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
        `Processor space fits ${byCpu} copies and memory fits ${byMemory}. Only ${count} fit both limits.`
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
      height={(m) => 70 + 31 * m.workers}
      reading={({ seconds, rounds, empty }) =>
        `${rounds} × 30 s = ${seconds} s. Unused places in the final wave: ${empty}.`
      }
      note="Each row is a worker. The time axis ends at the last wave and changes with the work. Each document takes 30 seconds without retries or startup delay."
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
