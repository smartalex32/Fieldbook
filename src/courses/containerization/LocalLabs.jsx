import React from 'react';
import { Experiment, range, choice } from './Experiment.jsx';
import { drain, folder, cache, tunnel, markers } from './models.js';
import { Drain, Buried, Cache, HeaderSpace, Lifetime } from './figures/local.jsx';

export function DrainLab() {
  return (
    <Experiment
      Drawing={Drain}
      height={169}
      controls={[range('Remaining work', 8, 1, 12, 's'), range('Grace period', 5, 0, 15, 's')]}
      calculate={drain}
      reading={({ done, cut, spare }) =>
        cut
          ? `The server completes ${done} s of work and loses the final ${cut} s.`
          : `The request finishes with ${spare} s to spare.`
      }
      note="The signal arrives immediately. No new work arrives. Finishing exactly at the deadline counts as success here."
    />
  );
}

export function LayerLab() {
  return (
    <Experiment
      Drawing={Buried}
      height={183}
      controls={[
        choice('Include folder in base', 'Yes', 'No', 'Yes'),
        { ...choice('Hide in A', 'Yes', 'No', 'Yes'), enabled: ([base]) => base === 'Yes' },
      ]}
      calculate={(base, hide) => folder(base === 'Yes', hide === 'Yes')}
      reading={({ stored, a, b }) =>
        !stored
          ? 'There is nothing to hide. Neither container sees a folder.'
          : `The base holds ${stored} MiB. A sees ${a} MiB and B sees ${b} MiB.`
      }
      note="Only the folder counts towards storage. Ignore compression, other files and the size of any deletion marker."
    />
  );
}

export function CacheLab() {
  return (
    <Experiment
      Drawing={Cache}
      height={230}
      controls={[choice('Edited input', 'Source', 'None', 'Source', 'Lockfile')]}
      calculate={cache}
      reading={({ reused, rerun }) =>
        `Reuse ${reused} of four saved results. ${rerun ? `Run again from step ${reused + 1}.` : 'No step needs to run again.'}`
      }
      note="The base, instructions and other inputs stay fixed. All previous results are available. Independent steps can still reuse their results. The later copy of dist/ into the serving stage also runs again if the compiled files change."
    />
  );
}

export function TunnelLab() {
  return (
    <Experiment
      Drawing={HeaderSpace}
      height={196}
      controls={[
        range('Outer limit', 1500, 1300, 1600, 'bytes', 10),
        range('Inner packet', 1450, 1200, 1550, 'bytes', 10),
      ]}
      calculate={tunnel}
      reading={({ spare }) =>
        spare < 0
          ? `The packet exceeds the limit by ${-spare} bytes.`
          : `The packet fits with ${spare} bytes spare.`
      }
      note="The dotted line marks the outer limit. The four headers use 50 bytes. No options, tags, fragmentation or automatic size discovery."
    />
  );
}

export function FileLab() {
  return (
    <Experiment
      Drawing={Lifetime}
      height={208}
      controls={[
        choice('Last event', 'Replace', 'Stop', 'Replace', 'Host loss'),
        { ...choice('Reattach on replacement', 'Yes', 'No', 'Yes'), enabled: ([event]) => event === 'Replace' },
      ]}
      calculate={(event, v) => markers(event, v === 'Yes')}
      reading={({ local, detached, event }) =>
        `Local markers available to the next start: ${local}. ${detached ? 'The hollow circle marks one detached volume. ' : ''}One external copy survives. ${event === 'Stop' ? 'The same container can start again with its volume.' : event === 'Host loss' ? 'The volume is gone. Restore the external copy onto new storage.' : ''}`
      }
      note="With no mount at /tmp, files written there belong to the private layer. Stop keeps the container. Replacement removes it. Host loss destroys all local storage. The external copy is separate."
    />
  );
}
