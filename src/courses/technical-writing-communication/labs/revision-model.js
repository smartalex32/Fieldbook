import { deadline, expectedIds, observationEnd, runs, timingBound } from '../content/parkline.js';

export function timingClass(elapsed) {
  if (elapsed === null) return 'absent';
  if (elapsed + timingBound <= deadline) return 'timely';
  if (elapsed - timingBound > deadline) return 'late';
  return 'unresolved';
}

export function summariseRun(run) {
  const total = { timely: 0, late: 0, unresolved: 0, absent: 0 };
  for (const elapsed of run.elapsed) total[timingClass(elapsed)]++;
  return total;
}

export const originalClaim = 'The queue fixed recovery. All readings now arrive within 20 seconds.';

const match = `B1 confirmed ${summariseRun(runs.baseline).timely} of ${expectedIds.length} expected IDs by ${deadline} s and Q1 confirmed ${summariseRun(runs.normal).timely} of ${expectedIds.length}. Both were normal-load bench runs.`;
const replayLimit = 'These are end-to-end results under V-01, from restoration to dashboard acknowledgement. They include the baseline’s restoration-triggered harness re-send and the candidate’s own replay initiation.';
const busyCounts = summariseRun(runs.busy);
const busyResult = `In Q2, ${busyCounts.timely} of ${expectedIds.length} were confirmed timely. ID 43 spans 19–21 s and its timing is unresolved. ID 44 has no acknowledgement through ${observationEnd} s.`;
const busyLimit = busyResult + ' Q2 has no busy-load baseline.';

const revisions = {
  normal: {
    verifier: {
      choice: 'In the matched normal-load pair, B1 confirmed two of four IDs and Q1 confirmed four of four by 20 s.',
      example: `${match} ${replayLimit} Compare any higher-load run separately.`,
      action: 'The verifier can reproduce the comparison from the named runs, V-01 procedure and declared deadline.',
    },
    sponsor: {
      choice: 'Authorise a busy-load bench test. The 20 s result covers a single normal-load run of each design.',
      example: 'Approve busy-load bench testing. The normal-load candidate confirmed all four IDs by 20 s, compared with two in the current design. Wider behaviour remains untested.',
      action: 'The sponsor can authorise a concrete next test and see the limitation that motivates it.',
    },
  },
  busy: {
    verifier: {
      choice: 'Report the matched normal-load counts. Record Q2 separately with one unresolved timing and one missing acknowledgement.',
      example: `${match} ${replayLimit} ${busyLimit}`,
      action: 'The verifier can audit the normal-load comparison and investigate the busy-load exceptions with the original ID records.',
    },
    sponsor: {
      choice: 'Authorise a matched busy-load bench test. Hold the field pilot decision while the borderline timing and missing ID are investigated.',
      example: 'Approve matched busy-load bench tests before considering a field pilot. The normal-load candidate met the deadline for all four IDs. The busy candidate had an unresolved timing and a missing acknowledgement.',
      action: 'The sponsor can authorise the next test and see the two reasons why the bench evidence cannot yet support a field pilot.',
    },
  },
};

export function revisionCase(evidence, audience) {
  const revision = revisions[evidence][audience];
  const selectedRuns = evidence === 'busy'
    ? [runs.baseline, runs.normal, runs.busy]
    : [runs.baseline, runs.normal];

  return {
    ...revision,
    runs: selectedRuns,
    result: match + (evidence === 'busy' ? ' ' + busyResult : ''),
    choices: [
      {
        id: 'overclaim',
        text: evidence === 'busy'
          ? 'The queue beat the current design across both workloads. Approve field use.'
          : 'The queue met the deadline in the normal run. Approve field use on that evidence.',
        feedback: evidence === 'busy'
          ? 'The busy run has no matched current-design result. Its unresolved timing and missing acknowledgement leave work for the bench.'
          : 'Q1 supports the normal-load verdict. Field approval needs evidence from the intended operating conditions.',
      },
      {
        id: 'scope',
        text: revision.choice,
        feedback: audience === 'verifier'
          ? 'This wording limits the comparison to matched conditions. The example also gives the reader the records to inspect.'
          : 'This wording requests bench work and limits the approval. The example names the finding that motivates the request.',
      },
      {
        id: 'wrong-task',
        text: audience === 'sponsor'
          ? match + (evidence === 'busy' ? ' ' + busyLimit : '')
          : 'The queue is promising. Ask the sponsor for more lab time to investigate.',
        feedback: audience === 'sponsor'
          ? 'The wording preserves the evidence. Add the specific decision the sponsor can make with it.'
          : 'The request could help a sponsor. A verifier needs the conditions, run IDs and timing verdicts to audit the claim.',
      },
    ],
  };
}
