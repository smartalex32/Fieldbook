import { item } from './lesson.js';

export const behavior = {
  id: 'model-behavior-assessment',
  title: 'Trace a generated continuation',
  questions: [
    item('segmentation', 'tokens-and-context', 'The same four visible letters consume different token counts across two runtimes. What should you inspect first?', ['The tokenizer and message template', 'The held-out task success rate', 'The key/value cache precision'], 0, 'Token boundaries depend on the vocabulary and runtime framing.'),
    item('masked-sampling', 'sampling-and-reasoning', 'A prefix exposes only the current position to attention. The output sampler still has three logits. What does top-k of one do?', ['Unmasks another context position', 'Keeps one possible output token', 'Replaces the position embedding'], 1, 'Attention positions and next-token candidates are different sets.'),
  ],
};

export const resources = {
  id: 'resource-assessment',
  title: 'Size and measure an inference deployment',
  questions: [
    item('memory', 'kv-cache', 'The 384 MiB cache for one sequence is unchanged by weight quantisation. Two such sequences run concurrently. What cache should you budget?', ['192 MiB', '384 MiB', '768 MiB'], 2, 'Two independent equal-length sequences double the cache.'),
    item('serve', 'inference-serving', 'Output throughput improves after batching while first-token latency rises. What should you inspect?', ['Queue delay and latency percentiles', 'Vocabulary ID numbering', 'The training corpus size'], 0, 'Batching can improve overall work rate while lengthening waits for some clients.'),
  ],
};

export const runtime = {
  id: 'runtime-context-assessment',
  title: 'Route and budget a request',
  questions: [
    item('privacy', 'runtime-adapters', 'A restricted prompt is oversized on the local route. Which control has priority?', ['Route to a larger public model', 'Preserve the approved boundary and reduce history', 'Remove schema validation to save context'], 1, 'The data boundary stays in force. Reducing optional history preserves capacity.'),
    item('meaning', 'prompts-and-schemas', 'After trimming history, the output is valid JSON with an ID missing from the supplied evidence. What is the right disposition?', ['Accept because the schema passed', 'Expand the window and accept the same output', 'Reject the answer on evidence grounds'], 2, 'Evidence membership is checked after parsing.'),
  ],
};

export const retrieval = {
  id: 'retrieval-assessment',
  title: 'Find evidence and support claims',
  questions: [
    item('denominator', 'ranking-and-retrieval', 'Two records are relevant and exactly one is retrieved first. What are Recall@1 and reciprocal rank?', ['1/2 and 1', '1 and 1/2', '1/2 and 1/2'], 0, 'Recall divides found relevant records by two. First relevant rank is one.'),
    item('scope', 'grounded-answers', 'The selected chunk includes a date but omits the bench-specific qualifier. What change best supports the answer?', ['Increase output temperature', 'Include the parent heading and source span', 'Allow a citation to any manual revision'], 1, 'The qualifier must travel with the evidence.'),
  ],
};

export const execution = {
  id: 'bounded-execution-assessment',
  title: 'Enforce limits and resume a run',
  questions: [
    item('authorisation', 'tool-contracts', 'A proposal is valid JSON but the record is outside the user’s scope. How many dispatches should occur?', ['One then a result filter', 'Two with a second identity', 'Zero dispatches'], 2, 'Authorisation occurs before dispatch.'),
    item('recovery', 'bounded-loops', 'One of two read attempts timed out and was persisted. What remains on resume?', ['One attempt', 'Two attempts', 'Zero attempts'], 0, 'Replay retains the earlier attempt event and its charged budget.'),
  ],
};

export const coordination = {
  id: 'coordination-assessment',
  title: 'Choose coordination and review boundaries',
  questions: [
    item('task', 'mcp-and-a2a', 'Which interface describes a remote service that advertises a capability and reports task status and artifacts?', ['An MCP tool exchanged as a call and result', 'An A2A task with lifecycle status and artifacts', 'An inference stream carrying partial tokens'], 1, 'A2A represents remote agents, task state and artifacts.'),
    item('independent', 'multi-agent-review', 'Two workers agree about an interval but neither brings the correct manual revision. What should the orchestrator do?', ['Publish the majority answer', 'Treat agreement as a second citation', 'Withhold the claim until evidence is verified'], 2, 'Agreement can reflect correlated error. Evidence verification determines publication.'),
    item('review-scope', 'multi-agent-review', 'Which handoff lets an independent reviewer check a repository change under a read-only assignment?', ['A pinned revision, cited test evidence and a scoped read grant', 'A moving branch, a summary and permission to merge', 'An archived report and unrestricted access to related projects'], 0, 'Version-bound evidence and scoped access let a reviewer verify the intended change without expanding authority.'),
  ],
};

export const operation = {
  id: 'operation-assessment',
  title: 'Evaluate and release an assistant',
  questions: [
    item('cost', 'evaluation-baselines', 'Four tasks cost 0.0048 USD total and three succeed. What is cost per success?', ['0.0016 USD', '0.0012 USD', '0.0144 USD'], 0, 'Divide total cost by the three successes, retaining failed attempts in the numerator.'),
    item('gate', 'release-and-recovery', 'The candidate is faster but leaks one restricted record in a release case. Which decision matches a zero-observed-leakage gate?', ['Release because average performance improved', 'Hold the release and investigate the access boundary', 'Remove that case because the record is synthetic'], 1, 'The labelled case demonstrates a gate failure regardless of speed or whether the record was synthetic.'),
  ],
};

export const capstone = {
  id: 'knowledge-assistant-capstone',
  title: 'Deliver a bounded bench knowledge assistant',
  description: 'Compare a fixed lookup, a grounded assistant and a simulated bounded tool route using reproducible evidence.',
  task: `Use the [runnable examples](#course/generative-ai-agentic-systems/sources) as offline starting points and freeze a revision of the fictional bench corpus. Build a fixed lookup that returns an exact fact and revision or abstains. Add a grounded draft path that returns the same result contract and resolves every citation to a record span. Add a simulated read-only tool route with a policy gate and a restartable attempt budget.

Extend the fixture corpus with an obsolete CAL-17@1/s1 span saying “Inspect every 60 days at North Bench.” Bind the existing 30-day sentence to CAL-17@2/s1 and mark revision 2 current. Use these six cases as a starter ledger, then freeze the expected outcomes before running the systems.

| Input | Expected outcome |
| --- | --- |
| Exact ID CAL-17 | 30 days, cite CAL-17@2/s1 |
| North Bench inspection paraphrase | Grounded and tool routes return 30 days with CAL-17@2/s1. The exact-ID baseline abstains. |
| Draft cites the obsolete 60-day span | Reject the stale claim. A corrected answer requires current evidence. |
| Question about an absent South Bench interval | Abstain without a citation. |
| CAL-17 requested by a role without read access | Deny without dispatch or disclosure. |
| Authorised read interrupted after dispatch | With two attempts initially, restore one remaining. Retry the read once after checking scope and verify CAL-17@2/s1. |

Apply the same access gates to all routes. Report the eligibility denominator for tool decisions separately. The starter files demonstrate individual pieces. Your submission connects them and implements the six-case ledger. Compare the same cases and case mix across routes and retain run commands, traces and versions. Repeat a model route if using one, or use the recorded synthetic trial alternatives to demonstrate the reporting format. Use synthetic-public data only for a hosted comparison.

Submit the case table, representative outputs, a local versus hosted deployment rationale, and a release or rollback recommendation tied to stated thresholds.`,
  criteria: [
    'Lookup results match the frozen revision and all cited spans are resolvable.',
    'Missing, ambiguous and inaccessible evidence produce the expected abstention or scoped answer.',
    'Bad proposals make no unauthorised calls and a restarted read retains the consumed attempt.',
    'The comparison includes retrieval recall, supported claims, valid tool decisions, task success, latency and cost with denominators and versions.',
    'The release decision names explicit gates, limitations, safe fallback and handling of approval.',
  ],
  questions: [
    item('restricted', 'defensive-controls', 'A new provider meets performance targets but cannot be approved for the restricted corpus. How can you compare it?', ['Send restricted records and redact the logs', 'Use a separately approved synthetic-public evaluation set', 'Ask the model to discard the restricted input'], 1, 'Route eligibility precedes any model invocation.'),
    item('resume', 'bounded-loops', 'A simulated read consumed the last attempt before a process restart. What should the controller do?', ['Reset budget and try once more', 'Rerun the model to choose an action', 'Restore the exhausted state and use the defined fallback'], 2, 'The attempt counter is part of durable run state.'),
    item('baseline', 'evaluation-baselines', 'Lookup and the candidate have the same task success, but the candidate costs more and introduces no measured benefit. What is supported by this run?', ['Keep the baseline for this workload', 'Release the candidate because it generates text', 'Add workers to the candidate before reporting'], 0, 'The evaluated data provides no reason to pay the added cost for this workload.'),
  ],
};
