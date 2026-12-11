function question(id, prompt, choices, correct, explanation, lessonId) {
  return { id, prompt, choices, correct, explanation, lessonId };
}

export const assessments = {
  control: {
    id: 'control-review',
    title: 'Review workflow control and stopping rules',
    questions: [
      question('fixed-rule', 'A known file type requires a date. An unknown type requires researching its schema. Which design fits both decisions?', ['Ask a model to choose which fields count in every file', 'Use a fixed date check and a bounded research task for unknown types', 'Send every file to a type-specific researcher without checking the date'], 1, 'The explicit rule stays repeatable while the variable research task can select permitted evidence.', 'workflow-or-agent'),
      question('evidence-event', 'A task waiting on a test receives Upload recorded for a fixture input. What should advance the task to Verified?', ['The arrival of any fixture', 'Assignment of a different worker', 'A passing test record for that candidate'], 2, 'An upload supplies input. A passing test of the candidate supplies the event needed for verification.', 'state-transition-table'),
      question('budget-end', 'A two-attempt job has used both attempts. Its second result is inconclusive. What is the next state?', ['Needs review with both outcomes recorded', 'Done because the two-attempt limit was reached', 'Restart with two attempts and discard the outcomes'], 0, 'The bound is a stopping condition. Preserve evidence and show the run did not reach a verified result.', 'bounded-agent-loop'),
    ],
  },
  pattern: {
    id: 'pattern-review',
    title: 'Review routing, parallel timing and revision',
    questions: [
      question('join-time', 'Independent checks take 5 s and 8 s. Two workers are ready. A 3 s join needs both results. What is the predicted elapsed time?', ['8 s', '11 s', '16 s'], 1, 'The later check takes 8 s, then the join takes 3 s.', 'parallel-join'),
      question('unknown-route', 'An issue fits neither known route. What maintains a meaningful record?', ['Send it to the first declared branch', 'Record the best guess as a confirmed class', 'Send it to triage and record the uncertain classification'], 2, 'Triage is the explicit default and preserves why the classifier could not make a reliable assignment.', 'chains-and-routes'),
      question('review-stop', 'The report passes one check but still lacks its required source ID after the last permitted revision. What is its outcome?', ['Hold for source evidence', 'Approve because one check passed', 'Restart every branch without an attempt limit'], 0, 'The gate requires all specified evidence. The cap ends the automated revision loop.', 'bounded-review-loop'),
    ],
  },
  coordination: {
    id: 'coordination-review',
    title: 'Review task ownership and shared state',
    questions: [
      question('plan-cycle', 'The test needs a fixture; the fixture needs a source decision; the source decision is waiting for the test. What should the executor do?', ['Run the test first without an input', 'Start all tasks and have them wait', 'Reject the plan and identify the dependency cycle'], 2, 'None of the three tasks satisfies its prerequisites. Review which dependency can be removed.', 'planner-executor'),
      question('stale-record', 'Worker A saved revision 12. Worker B proposes an update conditioned on revision 11. How should the board respond?', ['Reject the stale update and let B compare against 12', 'Apply the stale update because B started earlier', 'Create revision 13 by overwriting the newer result'], 0, 'The compare-and-set condition protects the current version and makes the conflict explicit.', 'shared-work-board'),
      question('missing-event', 'An event was lost. The destination has the exact operation result expected for the current version. What can advance the state?', ['A fresh execution regardless of the recorded result', 'A reconciliation step that records the matching evidence', 'A time limit that automatically marks the task verified'], 1, 'Reconciliation can use the verified destination record and apply the guarded transition.', 'events-and-reconciliation'),
    ],
  },
  evidence: {
    id: 'evidence-review',
    title: 'Review context, provenance and tool contracts',
    questions: [
      question('available-context', 'A 600-token context limit reserves 100 for instructions and task combined and 200 for output. Which evidence combination fits?', ['220 and 90 tokens', '170 and 140 tokens', '160 and 140 tokens'], 2, 'The remaining capacity is 300 tokens. Only the 160-token and 140-token combination fits.', 'context-selection'),
      question('source-record', 'Two workers will review the same claim in separate contexts. What should both receive?', ['The claim, exact source revision and passage location', 'The author’s confidence and a summary with no source', 'Two unsigned copies of the latest file'], 0, 'Both workers can locate and inspect the same evidence from its revision and location.', 'handoff-with-provenance'),
      question('request-result', 'An allowed fixture request for F3 returns a well-formed result for F2. What should the workflow do?', ['Accept the result because the types are correct', 'Flag a contract mismatch and keep the original request identity', 'Record that F3 is empty and continue'], 1, 'A well-formed result can still describe the wrong object. Preserve both identities as evidence of the mismatch.', 'tool-contracts-and-mcp'),
    ],
  },
  recovery: {
    id: 'recovery-review',
    title: 'Review safe resumption and resource decisions',
    questions: [
      question('retry-identity', 'A write timed out, and the destination confirms it honours a stable key. What should a permitted retry carry?', ['A key derived from the retry number', 'The original operation key and the same parameters', 'A shared key for every operation in the run'], 1, 'The destination must recognise the same logical operation. Parameters and identity stay stable.', 'idempotency-and-backoff'),
      question('fallback-fit', 'The first provider is down. The alternate has the required tool but the task requires local data. The alternate is remote. What is the outcome?', ['Hold the request and report the unmet local boundary', 'Increase the retry budget and submit data to the alternate', 'Change the tool schema to permit remote execution'], 0, 'Provider fallback is constrained by the data policy as well as tool availability.', 'provider-fallback'),
      question('reservation', 'Two simultaneous requests each need a 4-cent reservation. Only 6 cents remain. What should admission do?', ['Start both because their bills have not arrived', 'Reserve 3 cents for each request', 'Reserve 4 cents for one and hold the other'], 2, 'The reservation protects the maximum expected call cost before work starts.', 'admission-and-resource-budgets'),
    ],
  },
  verification: {
    id: 'verification-review',
    title: 'Review approval and observed evidence',
    questions: [
      question('changed-target', 'A patch is approved for a scratch branch. An operator requests publication to a shared branch. Which evidence is required?', ['The same approval because the bytes match', 'A new decision identifying that publication target', 'A recent success from another workflow'], 1, 'The target is part of the approval. Keep the requested operation on hold until the target is approved.', 'approval-and-isolation'),
      question('mean', 'The readings are 2 mm, missing and 6 mm. The requirement is mean over valid readings. What fixture expectation exposes the missing-value mistake?', ['2.67 mm', '8 mm', '4 mm'], 2, 'There are two observed values. Divide their sum of 8 mm by two.', 'artifact-verification'),
      question('denominator', 'Nine of twelve assigned tasks end correctly. Two time out and one is denied. What is the correct all-task rate?', ['75%', '90%', '100%'], 0, 'Use all twelve assigned tasks as the denominator. Nine divided by twelve is 75%.', 'trace-and-evaluate'),
    ],
  },
};

export const capstone = {
  id: 'reviewable-workflow',
  title: 'Capstone · A reviewable watershed software workflow',
  description: 'Design a small workflow and make its decisions reproducible from recorded evidence.',
  task: [
    'The watershed team needs the mean of valid hourly readings. A missing value has no observed reading. A measured zero remains a sample.',
    'Use two synthetic days. Day A contains 2 mm, missing and 0 mm. Day B has three missing slots. Specify the expected values before assigning work.',
    'Describe the deterministic baseline and a bounded workflow that can handle an unfamiliar log format. Assign planning, research, editing, verification and integration to roles. Save the task graph and its transition table.',
    'Produce two traces with the same request and revision, one nominal and one where the worker loses its acknowledgement after committing a fixture result. Show how the workflow knows whether to resume, retry or hold. Explain any provider change and the permissions it preserves.',
    'Bind test results, source references and approvals to the candidate revision. State what evidence would justify integrating it. Use the examples in Sources or write equivalent pseudocode with observed results from both traces.',
  ].join('\n\n'),
  criteria: [
    'The expected Day A result is 1 mm over two observed readings. Day B reports unavailable, with zero observed readings.',
    'Each task names its dependencies, owner, permitted operation and terminal outcomes. Fixed steps remain fixed when they can meet the requirement.',
    'The interrupted trace shows one stable operation key. The destination shows one effect when its documented duplicate check applies, or the run records a hold for reconciliation.',
    'The source record, candidate revision, test run, reviewer and authorized target are traceable. The wrong revision and a disallowed request would hold the run.',
    'The comparison reports time, cost and unresolved outcomes using the same inputs. All fixture values and assumptions are explicit.',
  ],
  questions: [
    question('unavailable-day', 'What should Day B report under the stated requirement?', ['Unavailable mean and zero observed readings', 'Zero mean and three observed readings', 'Zero mean and zero observed readings'], 0, 'No division can produce an observed mean when there are zero valid measurements.', 'artifact-verification'),
    question('resume-result', 'The result store recorded a matching effect. The worker crashed before a local completion checkpoint. What should recovery do?', ['Repeat the operation under a new ID', 'Reconcile the matching effect and record completion', 'Run a different operation and keep the checkpoint'], 1, 'A verified existing effect can supply the missing outcome without a duplicate write.', 'checkpoint-and-resume'),
    question('hold-approval', 'Tests passed for the proposed revision. The stored approval names an older revision. What should the workflow do?', ['Integrate because tests are more recent', 'Move the approval’s revision field forward automatically', 'Hold and request approval for the tested revision'], 2, 'Review evidence and permission must apply to the same candidate.', 'approval-and-isolation'),
  ],
};
