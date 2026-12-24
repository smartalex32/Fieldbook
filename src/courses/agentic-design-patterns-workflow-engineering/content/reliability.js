import { practice, reading } from './lesson.js';

const crash = reading({
  id: 'what-survives-a-crash',
  title: 'Find out what survived an interruption',
  summary: 'Distinguish a worker’s memory from a recorded result or an outside change.',
  intuition: 'You are paying a bill online when the power fails. Did the payment go through? Your memory of clicking the button does not help. You look at the bank statement.',
  lines: [
    ['Two records can disagree', 'A worker saves a fixture, then crashes before it can update the job record. The job still says Running, although the fixture is in the result store.\n\nThe next worker has to compare both records before it decides what to do.'],
    ['Plan a safe starting point', 'Durable state survives a restart, because it is saved outside the worker’s memory. A job record on disk is an example.\n\nAn external effect is a change made in another system, such as saving the fixture in the result store. The job record tells you where to continue. The other system tells you whether the effect has already happened.'],
  ],
  figureAfter: 'Two records can disagree',
  conceptFigures: { 'Plan a safe starting point': 'three-crash-moments' },
  references: ['workflow', 'retry'],
});

const checkpoint = practice({
  id: 'checkpoint-and-resume',
  title: 'Save enough state to resume a job',
  outcome: 'Design a checkpoint and use recorded outcomes to resume an interrupted workflow.',
  prerequisites: ['what-survives-a-crash'],
  intuition: 'In a long video game you save now and then. After a power cut you go back to the last save and not to the beginning. How much you play again depends on when you saved.',
  concepts: [
    ['Keep a recoverable record', 'A checkpoint is a saved snapshot of progress. It names the run and the version of the workflow. It lists the status of every task, the artifacts, the budget used and the last event that was seen.\n\nA new worker loads the checkpoint before it does anything else.'],
    ['Replay decisions from known history', 'After the last checkpoint, more events may have been recorded. Replay means reading them in order to work out the current state.\n\nThis works only if the same history always leads to the same decisions. Code that behaves in this way is called deterministic. A model or a tool may answer differently the second time. Its answer is therefore saved the first time and read back during replay.'],
    ['Resolve gaps at the boundary', 'A checkpoint shows only what the workflow wrote down. If a worker crashed while it was saving something in another system, look there for the result.\n\nThis needs a key, a fixed name for this one operation. If nothing is found, send the request again with the same key, provided the other system promises to recognise it. The next lesson explains that promise.'],
  ],
  example: ['Resume after both branches finish', 'The checkpoint marks the source check Done, with artifact note-v3. After it was taken, the history recorded one more event: the result fixture-v4.\n\nReplay reads that event and marks the fixture Done. The integration step can start with both artifacts. Neither check runs again.'],
  exercise: ['The checkpoint marks a write Running and has no completion event. What evidence would let you mark the task Done?', 'A destination record must match the operation key, target revision and expected result. Record that verified outcome before advancing the workflow. If evidence is absent or conflicting, hold or retry under the destination contract.'],
  check: { prompt: 'What should deterministic replay use for a prior model response?', choices: ['The historical response saved with the run', 'A fresh response with a similar prompt', 'The same prompt sent to another provider'], correct: 0, explanation: 'The recorded response preserves the historical input to the decision logic. A fresh response can change the route.' },
  figureAfter: 'Keep a recoverable record',
  conceptFigures: { 'Replay decisions from known history': 'replay-history', 'Resolve gaps at the boundary': 'three-drawers' },
  lab: 'resume-after-crash',
  labPrompt: 'The worker crashes after 10 minutes, during the join. Compare the three choices under Save a checkpoint. Then move Crash after to 8 and to 9. Why does one minute make such a difference?',
  references: ['workflow', 'retry'],
});

const idempotency = practice({
  id: 'idempotency-and-backoff',
  title: 'Retry an operation without repeating its effect',
  outcome: 'Choose a stable operation key and calculate a capped retry schedule.',
  prerequisites: ['checkpoint-and-resume'],
  relevance: 'Optional refresher. [Trace delivery and duplicate handling after loss of a response](#course/distributed-systems/delivery-and-idempotency).',
  intuition: 'You press the lift button twice, and only one lift comes. You press “order” twice in a badly built shop, and two parcels arrive. The difference is whether the other side knows that both presses mean the same wish.',
  concepts: [
    ['Retry one logical operation under one identity', 'A worker asks a store to save a fixture and gets no reply. Perhaps the request was lost. Perhaps it was carried out and only the reply, also called the acknowledgement, was lost. The worker cannot tell.\n\nAn idempotency key makes a retry safe. It is a name for the operation that stays the same for every attempt. A store that remembers the key returns the existing record and does not create another. It should refuse a request that has a known key but different content. Find out how long it remembers its keys.'],
    ['Wait longer after each transient failure', 'A transient failure goes away by itself, such as an overloaded server. Waiting before a retry is called backoff. With exponential backoff, each wait is the previous one times a fixed factor, up to a cap.\n\nJitter adds a random part, so that many workers do not all come back at once. Let only one part of the system count the attempts. Stop at once if the error can never go away.'],
    ['Count waiting time and execution time', 'A retry budget limits the number of calls, the total time or both. Before each wait, check that enough time remains for the wait and for the call after it.\n\nA refused permission is not transient. It needs a new permission or another request, not another attempt.'],
  ],
  example: ['A capped schedule', 'Allow four attempts, including the first. The first wait is 2 s, the factor is two and the cap is 5 s.\n\n1. The first wait is 2 s.\n2. The second is 2 × 2 = 4 s.\n3. The third would be 8 s, so the cap makes it 5 s.\n\nWithout jitter the waits add up to 11 s. Four calls of up to 3 s need another 12 s. The whole schedule can take 23 s, which does not fit a deadline of 20 s.'],
  exercise: ['Use a 1 s first delay, a factor of two and a cap of 3 s. What is the third wait if four attempts are allowed?', 'The nominal waits are 1 s, 2 s and 4 s. Cap the third wait at 3 s. Jitter and deadline policy can change the actual schedule.'],
  check: { prompt: 'What could cause a duplicate effect after a successful write whose acknowledgement was lost?', choices: ['The retry uses a fresh key for the same action', 'The destination rejects a parameter mismatch', 'The workflow records the destination result'], correct: 0, explanation: 'A fresh key leads the destination to treat the retry as a distinct operation.' },
  figureAfter: 'Retry one logical operation under one identity',
  conceptFigures: { 'Wait longer after each transient failure': 'spread-retries', 'Count waiting time and execution time': 'retry-schedule' },
  lab: 'recovery-and-fallback',
  labPrompt: 'The reply was lost and the worker tries again. Turn off Reuse the operation key and count the records in the store. Turn it back on, then turn on Change the fixture on retry. Next, choose Several failures and find the shortest deadline that leaves time for all four calls.',
  references: ['retry', 'jitter'],
});

const fallback = practice({
  id: 'provider-fallback',
  title: 'Switch providers without changing the job contract',
  outcome: 'Choose an available provider that meets the required tools, data boundary and budget.',
  prerequisites: ['idempotency-and-backoff', 'tool-contracts-and-mcp'],
  intuition: 'Your doctor is on holiday. The practice sends you to a colleague, not to the nearest person who happens to be free. The substitute must be able to do the job and be allowed to see your file.',
  concepts: [
    ['Pick a compatible route', 'A provider is a service or machine that runs a model or a tool. Provider fallback means choosing a replacement when the first provider cannot serve the request.\n\nCheck every candidate before you send it any work. Does it have the tools? May the data go there? Does the request fit its context window and the price fit the budget? An adapter, a small piece of code, then translates between its format and the one the workflow uses.'],
    ['Classify the failure before switching', 'If a provider is down, another one can help. If it refused the request because of a rule or a mistake, the request itself has to change.\n\nA timeout is the difficult case. The first provider may already have saved something. Look for that effect before a second provider tries to do the same.'],
    ['Record the change in execution', 'Save which provider and model version was used, the settings, the reason for the switch and the result.\n\nTry both providers on the same test tasks. Two providers can both meet the contract and still differ in quality or in cost.'],
  ],
  example: ['An outage causes a hold', 'A task needs the fixture tool, and its data must stay on local machines.\n\n- **Runner L** is local and has the tool, but it is down.\n- **Runner H** has the tool, but it is hosted elsewhere.\n- **Runner S** is local, but it can only draft text.\n\nHold the task and record both reasons. A different task that drafts public text could use H, if its contract and budget permit.'],
  exercise: ['A compatible alternate can retry a call that timed out after submitting a storage action. What must the workflow check first?', 'Check whether the original action took effect and whether the destination supports resending the same operation key. Apply the normal retry contract before sending any replacement request.'],
  check: { prompt: 'What is a good fallback decision for a local-only job during a local outage?', choices: ['Send the task to a fast provider without its inputs', 'Wait for a local runner with the required tools', 'Send the task to the hosted runner with matching tools'], correct: 1, explanation: 'Availability is one condition. The data boundary and operation contract still apply.' },
  figureAfter: 'Pick a compatible route',
  conceptFigures: { 'Classify the failure before switching': 'why-it-failed', 'Record the change in execution': 'same-tasks-two-runners' },
  lab: 'choose-a-runner',
  labPrompt: 'Turn off Runner L available and see which runner takes over. Then turn on Local processing required. What would have to change before this task could run?',
  references: ['mcp', 'retry', 'security'],
});

const budget = practice({
  id: 'admission-and-resource-budgets',
  title: 'Reserve capacity before admitting work',
  outcome: 'Use worker slots and reserved request costs to decide whether to start a job.',
  prerequisites: ['provider-fallback'],
  intuition: 'Two people share one bank account. Each sees 50 pounds and buys a coat for 40. Both looked before they paid, and the account is still overdrawn. Jobs that share a budget need a better rule.',
  concepts: [
    ['Treat resource checks as constraints', 'Admission means deciding whether a job may start now. The rule checks three things: a free worker, enough time and enough money. The number of jobs that may run at once is called the concurrency.\n\nReserve the estimated cost before the job starts. The check and the reservation must happen as one step, so that two jobs cannot count on the same money. Such an indivisible step is called atomic.'],
    ['Account for input and output separately', 'Many providers charge one price for input tokens and another for output tokens. Multiply each amount by its own price and add the two costs.\n\nGive back whatever a finished job did not use. Keep some money for planned retries and for tools that cost extra.'],
    ['Keep waiting visible', 'Jobs that cannot start wait in a queue. A job with a near deadline may go first, or one worker may be kept free for recovery work.\n\nRecord why each job is waiting. Cancel a job when its result is no longer useful. Otherwise it goes on using a worker that others need.'],
  ],
  example: ['Choose a safe first admission', 'Two workers are free and share a budget of 9 cents. A source run costs 3 cents and a review run 4 cents. If the review fails, a retry costs another 3 cents.\n\nStarting both uses 3 + 4 = 7 cents. The 2 cents left cannot pay for the retry. The safe choice is to admit the review and reserve its retry as well, which also takes 7 cents. The source run waits. If the retry is not needed, its 3 cents are released and the source run can start.'],
  exercise: ['Two tasks each reserve 4 cents and the available budget is 7 cents. Three workers are idle. How many tasks can start?', 'One. Two would reserve 8 cents. Unused concurrency does not make up for the smaller monetary budget.'],
  figureAfter: 'Treat resource checks as constraints',
  conceptFigures: { 'Account for input and output separately': 'price-as-area', 'Keep waiting visible': 'expired-job' },
  lab: 'admit-jobs',
  labPrompt: 'Both jobs run, but the retry of the review could not be paid. Turn on Keep 3 cents for the retry and see who has to wait. Change First in the queue, then find the smallest budget that covers everything.',
  applications: 'An invented provider bills 2 cents per 1,000 input tokens and 6 cents per 1,000 output tokens. For 2,000 reserved input tokens and 500 output tokens, reserve 2 × 2 + 6 × 0.5 = 7 cents. Two identical attempts would require room for 14 cents if both could be billed in full. Name the unit rate and its direction in the estimate.',
  takeaways: 'Reserve each resource before a job starts. The smallest remaining allowance determines what can start.',
  check: { prompt: 'How should two simultaneous admissions consume one remaining budget allowance?', choices: ['Reserve from each worker’s copy of the balance', 'Update the balance when tasks complete', 'Reserve in a single checked update before the job starts'], correct: 2, explanation: 'The atomic check and update makes the remaining allowance visible to each competing admission.' },
  references: ['workflow', 'retry', 'patterns'],
});

export const reliabilityLessons = [crash, checkpoint, idempotency, fallback, budget];
