import React from 'react';
import { Experiment, range, choice } from './Experiment.jsx';
import { evidence, drift, attempts, restore, firstRequest, queue } from './models.js';
import { Evidence, Drift, Retry, Recovery, Cold, Queue } from './figures/platform.jsx';

export function TrustLab() {
  return (
    <Experiment
      Drawing={Evidence}
      height={192}
      controls={['Inventory', 'Signature', 'Build record'].map((s, i) =>
        choice(s, i === 2 ? 'E' : 'D', 'D', 'E', 'Missing'),
      )}
      calculate={evidence}
      reading={({ matches, missing, mismatch }) =>
        matches === 3
          ? 'All three records match D. This release may proceed.'
          : `Block D. Matches: ${matches}. Wrong release: ${mismatch}. Missing: ${missing}.`
      }
      note="D and E are short names for different digests. This exercise assumes the records have already been verified and all three must refer to D."
    />
  );
}
export function DriftLab() {
  return (
    <Experiment
      Drawing={Drift}
      height={208}
      controls={[
        range('Reviewed count', 3, 1, 5),
        range('Manual count', 2, 1, 5),
        choice('Automatic repair', 'On', 'Off', 'On'),
      ]}
      calculate={(d, m, r) => drift(d, m, r === 'On')}
      reading={({ beforeGap, afterGap, after }) =>
        `Target minus live: ${beforeGap} before the check and ${afterGap} afterwards. The live count ends at ${after}.`
      }
      note="One successful comparison with no competing changes, retries or delay. A hollow point shows the alternative without repair."
    />
  );
}
export function RetryLab() {
  return (
    <Experiment
      Drawing={Retry}
      height={290}
      controls={[range('Client retries', 1, 0, 3), range('Mesh retries', 1, 0, 3)]}
      calculate={attempts}
      reading={({ clients, sends, total }) =>
        `${clients} × ${sends} = ${total} possible ${total === 1 ? 'send' : 'sends'} to the backend.`
      }
      note="Every attempt fails in a way that allows another try. Both limits include retries only. No shared deadline or delay between tries."
    />
  );
}
export function RestoreLab() {
  return (
    <Experiment
      Drawing={Recovery}
      height={185}
      controls={[
        range('Backup interval', 30, 5, 60, 'min', 5),
        range('Provisioning', 20, 0, 30, 'min'),
        range('Restoration', 12, 1, 30, 'min'),
      ]}
      calculate={restore}
      reading={({ age, ageFits, time, timeFits }) =>
        `Data age ${age} min ${ageFits ? 'fits' : 'exceeds'} the 15 min limit. Recovery takes at least ${time} min, ${timeFits ? 'within' : 'beyond'} the 30 min limit before checks.`
      }
      note="Dotted lines show the two limits. Backups run on schedule with no delay. Detection and verification add time in practice."
    />
  );
}
export function ColdLab() {
  return (
    <Experiment
      Drawing={Cold}
      height={205}
      controls={[range('Warm copies', 0, 0, 1), range('Cold start', 7, 0, 10, 's'), range('Work', 1, 1, 4, 's')]}
      calculate={firstRequest}
      reading={({ delay, work, total }) =>
        `${delay} s waiting + ${work} s working = ${total} s. ${total <= 2 ? 'The response meets the deadline.' : `It arrives ${total - 2} s late.`}`
      }
      note="Stripes show startup. Keeping a copy warm skips it. Ignore queues, network time and extra starts during a burst."
    />
  );
}
export function QueueLab() {
  return (
    <Experiment
      Drawing={Queue}
      height={259}
      controls={[range('Workers', 3, 1, 6), range('Arrivals', 15, 0, 60, '/min', 5)]}
      calculate={queue}
      reading={({ net, finish, remaining }) =>
        `${net > 0 ? `The pile shrinks by ${net} per minute and clears after ${Number(finish.toFixed(2))} min.` : net === 0 ? 'The pile stays at 300 indefinitely.' : `The pile grows by ${-net} per minute and never clears.`} After 30 minutes: ${remaining(30)} documents.`
      }
      note="The vertical scale reaches 1,800 documents to include growth. Begin with 300. Each worker finishes ten per minute at a steady rate. Ignore warm-up, contention and failures."
    />
  );
}
