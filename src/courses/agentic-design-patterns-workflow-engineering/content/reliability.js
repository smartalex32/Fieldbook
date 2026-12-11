import { practice, reading } from './lesson.js';

const crash = reading({
  id: 'what-survives-a-crash',
  title: 'Find out what survived an interruption',
  summary: 'Distinguish a worker’s memory from a recorded result or an outside change.',
  lines: [
    ['Two records can disagree', 'A worker stores a fixture result, then disappears before updating the job’s history. The job still says Running. The result store says the fixture already exists. The next worker needs to compare both records before deciding what to do.'],
    ['Plan a safe starting point', 'Durable state survives a restart because the application saves it outside the worker’s memory. An external effect is a change at another boundary, such as recording the fixture in a results store. A durable job record can tell you where to resume. The other store can tell you whether an operation already happened.'],
  ],
  illustration: true,
  references: ['workflow', 'retry'],
});

const checkpoint = practice({
  id: 'checkpoint-and-resume',
  title: 'Save enough state to resume a job',
  outcome: 'Design a checkpoint and use recorded outcomes to resume an interrupted workflow.',
  prerequisites: ['what-survives-a-crash'],
  intuition: 'A researcher and test author have both finished. After a restart, the integration worker cannot find the test output in its own memory.',
  concepts: [
    ['Keep a recoverable record', 'A checkpoint is a stored snapshot of progress. It should include the run identifier, workflow version, task statuses, artifact identifiers, budgets and the last observed event. A new worker loads it before taking any further action.'],
    ['Replay decisions from known history', 'Replay reconstructs the state by reading recorded events and outcomes. In a deterministic replay design, repeating the same decision code on the same history produces the same transitions. Calls to a model or tools occur outside that replayable decision code. The recorded results can be replayed without asking the model to produce them again.'],
    ['Resolve gaps at the boundary', 'A checkpoint says what the workflow recorded. If a prior worker crashed during an external write, read the destination using the original operation identity or retry under a documented idempotency contract. Reloaded state alone cannot determine the effect.'],
  ],
  example: ['Resume after both branches finish', 'The checkpoint marks the source check Done with artifact note-v3. The history then records the fixture result fixture-v4. Replay applies that event to mark the fixture Done. The integration step can start with the two artifact identifiers. It need not rerun the two checks.'],
  exercise: ['The checkpoint marks a write Running and has no completion event. What evidence would let you mark the task Done?', 'A destination record must match the operation key, target revision and expected result. Record that verified outcome before advancing the workflow. If evidence is absent or conflicting, hold or retry under the destination contract.'],
  check: { prompt: 'What should deterministic replay use for a prior model response?', choices: ['The historical response saved with the run', 'A fresh response with a similar prompt', 'The same prompt sent to another provider'], correct: 0, explanation: 'The recorded response preserves the historical input to the decision logic. A fresh response can change the route.' },
  lab: 'recovery-and-fallback',
  labPrompt: 'Leave loss of acknowledgement enabled. Disable the retry and read which evidence the workflow still needs to reconcile.',
  references: ['workflow', 'retry'],
});

const idempotency = practice({
  id: 'idempotency-and-backoff',
  title: 'Retry an operation without repeating its effect',
  outcome: 'Choose a stable operation key and calculate a capped retry schedule.',
  prerequisites: ['checkpoint-and-resume'],
  markdown: true,
  relevance: 'Optional refresher. [Trace delivery and duplicate handling after loss of a response](#course/distributed-systems/delivery-and-idempotency).',
  intuition: 'A worker gets a timeout after asking a store to record a passing result. The destination may have committed the result before the reply was lost.',
  concepts: [
    ['Retry one logical operation under one identity', 'An idempotency key identifies a logical request across attempts. A destination uses it to return or preserve the recorded effect when the same request arrives again. Compare the key with the request parameters and use a destination contract that can reject different work under the same key. Track how long it remembers keys.'],
    ['Wait longer after each transient failure', 'Backoff delays a retry. Exponential backoff grows the delay by a constant factor until a cap. Jitter adds variation to the delay so many workers can avoid retrying at exactly the same time. Keep a single owner for the attempt budget and stop on a terminal error.'],
    ['Count waiting time and execution time', 'A retry budget limits calls, elapsed time or both. Before sleeping, check the remaining deadline and reserve useful execution time. A permission denial requires a changed permission or request, not repeated attempts.'],
  ],
  example: ['A capped schedule', 'Allow four attempts including the first. Start with a 2 s delay, multiply by two and cap at 5 s. Without jitter the waits are 2 s, 4 s and 5 s, totalling 11 s. If every call can last 3 s, reserve up to 12 s for calls as well. A 20 s deadline cannot fit the entire worst-case schedule.'],
  exercise: ['Use a 1 s first delay, a factor of two and a cap of 3 s. What is the third wait if four attempts are allowed?', 'The nominal waits are 1 s, 2 s and 4 s. Cap the third wait at 3 s. Jitter and deadline policy can change the actual schedule.'],
  check: { prompt: 'What could cause a duplicate effect after a successful write whose acknowledgement was lost?', choices: ['The retry uses a fresh key for the same action', 'The destination rejects a parameter mismatch', 'The workflow records the destination result'], correct: 0, explanation: 'A fresh key leads the destination to treat the retry as a distinct operation.' },
  lab: 'recovery-and-fallback',
  labPrompt: 'Keep one retry enabled. Clear Reuse the operation key and compare the write attempts with the number of destination records.',
  references: ['retry', 'jitter'],
});

const fallback = practice({
  id: 'provider-fallback',
  title: 'Switch providers without changing the job contract',
  outcome: 'Choose an available provider that meets the required tools, data boundary and budget.',
  prerequisites: ['idempotency-and-backoff', 'tool-contracts-and-mcp'],
  intuition: 'The local tester stops responding. A hosted model can produce text, but the test tool and private input permission may differ.',
  concepts: [
    ['Pick a compatible route', 'Provider fallback selects a replacement when the initial provider cannot serve the request. An adapter translates inputs and outputs into the workflow’s common structure. Check each candidate’s tool capabilities, data location, context limits and price before sending it work.'],
    ['Classify the failure before switching', 'An unavailable provider may justify a different route. A policy denial or invalid request needs a repaired decision. A timeout with a possible external effect requires reconciliation before another provider attempts that effect.'],
    ['Record the change in execution', 'Save the selected provider and model version, transformed settings, reason and observed result. Compare providers on the same task criteria. A route that satisfies the contract may still behave differently or exhaust its budget faster.'],
  ],
  example: ['An outage causes a hold', 'The task requires a fixture tool and local processing. Local runner L is down. Hosted runner H has the tool but fails the data rule. Local runner S can draft text but cannot call the tool. Hold the task with both incompatibilities recorded. A separate public drafting task could use H if its contract and budget permit.'],
  exercise: ['A compatible alternate can retry a call that timed out after submitting a storage action. What must the workflow check first?', 'Check whether the original action took effect and whether the destination supports resending the same operation key. Apply the normal retry contract before sending any replacement request.'],
  check: { prompt: 'What is a good fallback decision for a local-only job during a local outage?', choices: ['Send the task to a fast provider without its inputs', 'Wait for a local runner with the required tools', 'Send the task to the hosted runner with matching tools'], correct: 1, explanation: 'Availability is one condition. The data boundary and operation contract still apply.' },
  lab: 'recovery-and-fallback',
  labPrompt: 'Clear Local runner available, then require local processing. Observe when the fallback route changes to a hold.',
  references: ['mcp', 'retry', 'security'],
});

const budget = practice({
  id: 'admission-and-resource-budgets',
  title: 'Reserve capacity before admitting work',
  outcome: 'Use worker slots and reserved request costs to decide whether to start a job.',
  prerequisites: ['provider-fallback'],
  intuition: 'Two jobs start while a failed long run is preparing to retry. Their shared account still has only one free worker and a fixed spend allowance.',
  concepts: [
    ['Treat resource checks as constraints', 'Concurrency counts actions allowed to be active at once. An admission rule checks slots, deadline and budget before starting a task. Reserve the cost estimate before dispatch so simultaneous admissions cannot spend the same allowance.'],
    ['Account for input and output separately', 'Providers may price input and output tokens at different rates. Multiply each reserved quantity by its unit rate and add the costs in a common unit. Return unused reservation on completion. Keep room for planned retry attempts and tool charges.'],
    ['Keep waiting visible', 'A queue can prioritise a job with a nearby deadline or reserve a worker for recovery. Record why each task is waiting. Use time limits and cancellation records so expired work cannot keep using scarce capacity.'],
  ],
  example: ['Choose a safe first admission', 'Two available workers share a budget of 9 cents. A source run reserves 3 cents, a review run 4 cents and a possible retry 3 cents. Starting both leaves 2 cents, too little to reserve the retry. Admit the review and reserve its retry for 7 cents, leaving 2 cents. Release any unused reservation after the result.'],
  exercise: ['Two tasks each reserve 4 cents and the available budget is 7 cents. Three workers are idle. How many tasks can start?', 'One. Two would reserve 8 cents. Unused concurrency does not make up for the smaller monetary budget.'],
  applications: 'A synthetic provider bills 2 cents per 1,000 input tokens and 6 cents per 1,000 output tokens. For 2,000 reserved input tokens and 500 output tokens, reserve 2 × 2 + 6 × 0.5 = 7 cents. Two identical attempts would require room for 14 cents if both could be billed in full. Name the unit rate and its direction in the estimate.',
  takeaways: 'Reserve each resource before dispatch. The smallest remaining allowance determines what can start.',
  check: { prompt: 'How should two simultaneous admissions consume one remaining budget allowance?', choices: ['Reserve from each worker’s copy of the balance', 'Update the balance when tasks complete', 'Reserve in a single checked update before dispatch'], correct: 2, explanation: 'The atomic check and update makes the remaining allowance visible to each competing admission.' },
  references: ['workflow', 'retry', 'patterns'],
});

export const reliabilityLessons = [crash, checkpoint, idempotency, fallback, budget];
