import { lesson } from './lesson.js';

const math = String.raw;

export const workflow = lesson({
  id: 'workflow-spectrum',
  intuition: 'An exact record ID can go straight to a lookup. A question about what the record means may need a draft and a check. Decide which steps are fixed and which decisions the model needs to make.',
  title: 'Workflows, assistants and constrained agents',
  summary: 'Choose how much control to delegate for a given task and budget.',
  outcome: 'Assign fixed steps to code and reserve model-directed steps for tasks that benefit from them.',
  prerequisites: ['grounded-answers'],
  concepts: [
    ['Start from a fixed path', 'A workflow follows application-defined transitions. A calculator or keyed lookup can be called along that fixed path. An assistant helps a person decide what to do, such as drafting from supplied evidence and displaying the sources. An agent can select some actions from an allowed set using observations from prior steps. Autonomy is a property of the controller and available capabilities.'],
    ['Choose a small decision surface', 'Route exact record IDs to lookup. Route conceptual questions to retrieval and drafted responses with verification. Permit a model-driven clarification or one more retrieval step when the answer depends on uncertain evidence. Keep data classification, authorisation, resource limits and completion criteria in trusted application logic.'],
    ['Compare incremental value', 'Measure success, median and tail latency, cost and operator effort for each route. Evaluate a fixed pipeline before adding a loop. A useful hybrid places deterministic checks around bounded, uncertain decisions and can stop with evidence or a clarification instead of guessing.'],
  ],
  worked: ['A fixed gate around a draft', 'For “CAL-17”, lookup returns the current record. For “how often should we check the bench?”, retrieve and draft, validate the cited interval, then show the scoped answer. A model need not decide data access at either step.'],
  practice: ['When does a follow-up tool step earn its added complexity?', 'When a representative set shows meaningful success gains from reacting to observations, with budget and safety gates still met. A second call that only repeats existing context needs evidence of benefit.'],
  check: ['Which design gives the model bounded action choice?', ['A predetermined lookup followed by a template', 'A text draft displayed for a human decision', 'A capped controller selecting from two read tools'], 2, 'The model can select an allowed action based on prior observations inside the cap.'],
  sourceKeys: ['workflows', 'react'],
});

export const tools = lesson({
  id: 'tool-contracts',
  intuition: 'The model asks the app to look up a manual entry. The app checks that the tool, input and document access are allowed before carrying out the request.',
  title: 'Tool proposals and execution policy',
  summary: 'Treat a model-proposed tool call as data and validate each request before execution.',
  outcome: 'Apply shape, capability and resource checks before a tool call.',
  prerequisites: ['workflow-spectrum'],
  concepts: [
    ['Name, input and result', 'A tool is an application capability exposed through a narrow interface. The model can propose a name and arguments. The controller parses the proposal, checks the schema, verifies authorisation for the effective principal and resource, then invokes an allowlisted handler. It records the result or a typed error as an observation.'],
    ['Constrain effects', 'Use a read-only lookup accepting a corpus record ID. Validate tool and document permissions independently. Avoid exposing arbitrary commands or arbitrary destinations. For a tool that can change state, design a reviewable proposal, scoped approval and a stable idempotency key that lets a retry represent the same intended action.'],
    ['Trust the transport and the data separately', 'An observation can carry quoted instructions or inaccurate claims. Treat its content as data even when it arrived through a trusted channel. Check output shape, source and version, and pass back only required information. A success indicator describes tool execution. It cannot validate the final answer.'],
  ],
  worked: ['Resolve a typed proposal', 'A lookup proposal with record ID CAL-17 has the input fields the tool expects. If the user has read permission for that record and a call remains, execute the narrow function. If permission fails, record a denied decision and perform zero reads.'],
  practice: ['The model proposes an allowed tool name with a resource the user cannot read. What happens?', 'Reject it before invoking the tool. Record a policy outcome with a safe resource reference and return a generic unavailable result when revealing record existence would itself leak information.'],
  check: ['When does the controller execute a tool proposal?', ['After the tool name parses successfully', 'After schema, scope and resource policy pass', 'After receiving an optimistic model confidence'], 1, 'Validity and authorisation are independent checks at the execution boundary.'],
  sourceKeys: ['schema', 'mcp', 'risk'],
});

export const loops = lesson({
  id: 'bounded-loops',
  intuition: 'A request can spend only a few tool calls before it should return an answer or stop. The controller needs to know which calls finished and whether any step is still waiting for approval.',
  title: 'Bounded loops, approval and durable state',
  summary: 'Trace a controller through proposals, observations, verification and safe stopping.',
  outcome: 'Resume a read-only workflow from a checkpoint without spending the same attempt twice.',
  prerequisites: ['tool-contracts'],
  figureAfter: 'Persist the decision boundary',
  concepts: [
    ['Observe, decide, stop', 'Start with a goal, initial state and explicit budgets for steps, time and token use. A plan describes subtasks and proposed dependencies, such as locating a record before checking a draft. A generated plan is a proposal and can be revised after a failed observation. A decision can answer, request clarification, propose a tool or stop. Check the proposal and call budget before dispatch. Validate the observation and final result. Count failed attempts so a transient error cannot create an unbounded retry loop.'],
    ['Persist the decision boundary', '**Durable state** is information you save so the application can read it back after a restart. Before dispatch, commit an in-flight event with the run and attempt IDs, request scope and resource revision, policy outcome and decremented budget. After dispatch, persist the observation or the reconciliation outcome. A workflow engine may replay a deterministic history. Model responses and tool observations belong in recorded events so replay can consume them instead of making fresh decisions. Record retry or reconciliation state when the outcome is ambiguous.'],
    ['Pause for approval', 'An approval binds the exact proposed action and resource version to an authorised reviewer and expiry. Persist a waiting state and resume only with a matching event. If the proposal changes, obtain a new decision. If a write timed out after dispatch, reconcile with an idempotency key before retrying. The lab uses read-only fake records.'],
  ],
  lab: 'bounded-tool-run',
  labPrompt: 'Select the timeout case with one attempt, then two. Compare the final state and inspect the event count.',
  worked: ['Recover a read', 'Start with two permitted reads. Commit attempt 1 as in flight for CAL-17@2 with one remaining attempt, then dispatch it. Simulate a restart before recording any response. The ledger tells the resumed controller the call may have run and leaves one attempt. For this read-only fixture a retry may use that last attempt after checking scope again. Record and verify the returned version before completing the task. For a write, reconcile the possibly committed effect before retrying.'],
  practice: ['An approval is for revision 2 but the proposal now uses revision 3. Can the run continue?', 'Keep it waiting or cancel it according to policy. Revision 3 is a different proposed action and needs an approval bound to that version.'],
  check: ['Which record prevents a resumed run from forgetting an earlier timeout?', ['A fresh draft of the initial prompt', 'A durable event with attempt and remaining budget', 'The model’s temporary attention cache'], 1, 'The event is replayable state and preserves consumed budget across a process failure.'],
  sourceKeys: ['react', 'workflows', 'temporal'],
});

export const protocols = lesson({
  id: 'mcp-and-a2a',
  intuition: 'One service can return a single manual entry. Another can take on a review and report its progress. These interactions give the caller different jobs and require different interfaces.',
  title: 'MCP tools and A2A task delegation',
  summary: 'Distinguish a host connecting to a tool server from a client delegating a remote agent task.',
  outcome: 'Choose a protocol boundary and identify which policy the application still enforces.',
  prerequisites: ['bounded-loops'],
  figureAfter: 'Two coordination boundaries',
  concepts: [
    ['MCP connects capabilities', 'Model Context Protocol (MCP) defines a host/client and server boundary. In the 2025-11-25 revision the lifecycle starts with initialisation and capability negotiation. A client can discover tools with tools/list and request execution with tools/call when the server exposes that capability. Review advertised schemas and effective scope before exposing a tool. The protocol schema does not grant a user permission.'],
    ['Two coordination boundaries', 'The Agent2Agent (A2A) 1.0 protocol defines interaction with a remote agent. An Agent Card describes identity, capabilities, interfaces and authentication requirements. A message can produce a response or a task whose status and artifacts can be observed. An artifact is a result produced by the remote task. A remote agent can itself be an MCP host.'],
    ['Check version and trust separately', 'On 5 December 2026 the current MCP revision is 2026-07-28. It declares the version in each request’s metadata and in the MCP-Protocol-Version header on Streamable HTTP. Servers implement server/discover. Clients may call it proactively or handle an unsupported-version response that lists the accepted versions. The legacy 2025-11-25 fixture uses initialize followed by notifications/initialized after the client accepts the offered revision. A2A release v1.0.1 implements the 1.0 protocol version. Confirm the revision, transport and capability set in supplier documentation. Authenticate the connection, authorise the actual action and minimise data shared. A remote task can be asynchronous, so arrange cancellation, deadlines and status reconciliation. The paired example simulates MCP messages in memory with a fixed read-only tool.'],
  ],
  worked: ['Choose the right interface', 'Use a narrow MCP lookup to fetch one bench record from a tool server. Use a remote task interface if an approved service should undertake a review and return a tracked artifact. The caller must still verify the returned version, access and disposition.'],
  practice: ['A valid Agent Card advertises inspection review. Can the caller infer that the service may receive restricted calibration notes?', 'No. Check service identity, approved data classification and the narrow authorisation for the specific notes. A capability description establishes an interface, while policy establishes permission.'],
  check: ['Which object describes discovery metadata for a remote A2A agent?', ['A tokenizer embedding table', 'The Agent Card', 'A causal mask row'], 1, 'The Agent Card describes available interfaces and authentication requirements among other metadata.'],
  sourceKeys: ['mcp', 'lifecycle', 'mcpVersion', 'a2a'],
});

export const repository = lesson({
  id: 'repository-assistants',
  intuition: 'A repository assistant must update one manual link. Give it the correct checkout and the instructions for that part of the project, then check the change against the original record.',
  title: 'Skills and repository assistants',
  summary: 'Give a coding assistant repository knowledge and review its edits in a bounded workspace.',
  outcome: 'Scope and verify a documentation task with explicit workspace rules.',
  prerequisites: ['mcp-and-a2a'],
  concepts: [
    ['Repository context by provenance', 'Give the assistant the task, checked-out revision, repository instructions, allowed paths and validation commands. Treat issue text, dependency docs and generated output as input data. Inspect the diff against the starting revision, keep changes scoped, and run relevant checks under the approved environment.'],
    ['Skills package knowledge', 'Agent Skills defines a directory containing a SKILL.md instruction file and optionally references or scripts. A focused documentation skill can describe required headings, source-of-truth files and review criteria. Keep it short, review its provenance, and load supporting materials only when relevant. Skill metadata and text carry guidance. Runtime policy sets execution permissions.'],
    ['Keep the workflow auditable', 'Use an isolated checkout or worktree to protect other edits. Permit read-only inspection and bounded modifications to approved paths. Run project validation with limited egress and no ambient credentials. Require review before publication or other external side effects, and preserve test results beside the diff description.'],
  ],
  worked: ['Update the fictional manual index', 'Scope edits to the documentation index and test a known manual link. Ask for the revised link, the source revision and the validation result. Record the starting commit and compare the diff. Publication is a separate approval decision.'],
  practice: ['A skill includes a script that writes outside the permitted directory. What should occur?', 'The controller or sandbox denies the action. Inspect the requested changes and choose an authorised local operation if possible. The presence of a script in skill resources does not widen approved scope.'],
  check: ['What best supports reproducible review of an assistant edit?', ['A larger context limit', 'A list of model confidence estimates', 'The base revision, diff and check results'], 2, 'The reviewer can reconstruct the change and verify the evidence from those artifacts.'],
  sourceKeys: ['berkeley', 'skills', 'risk'],
});

export const review = lesson({
  id: 'multi-agent-review',
  intuition: 'One worker checks the inspection interval and another checks which manual revision is current. A separate check can catch a mismatch when those findings are combined.',
  title: 'Workers and independent review',
  summary: 'Split genuinely separate work and evaluate proposed results with an independent check.',
  outcome: 'Design an orchestrator–worker handoff with explicit inputs, outputs and termination.',
  prerequisites: ['repository-assistants'],
  concepts: [
    ['Choose the right split', 'An **orchestrator** assigns tasks, sets limits for the workers and combines their results. Workers operate on a defined corpus revision and return structured findings with sources. Fan-out makes sense for independent evidence sets. A fixed parallel map is simpler when task decomposition is already known.'],
    ['Make review independent', 'A reviewer should receive the task, relevant evidence and rubric. If feasible, ask for an independent result before showing it the first answer to reduce anchoring. Shared models and data can make errors correlated. Join using source references, require evidence for disagreements and escalate unresolved conflicts to a person.'],
    ['Budget the join', 'Limit workers, rounds, runtime and aggregate spend. Set a deadline, collect partial status and define a fallback if one worker fails. Parallel workers can reduce elapsed time while increasing total work. Measure whether a reviewer finds errors that a deterministic check or a single combined request misses.'],
  ],
  worked: ['Compare two bounded reviews', 'Two workers separately report on the current inspection interval and manual provenance. A deterministic checker resolves the cited revision, then a reviewer independently compares the scoped claim with the span. If provenance is missing, return only the available verified result and flag the gap.'],
  practice: ['Two workers repeat the same unsupported interval. Is their agreement enough to publish?', 'Require the controlled source. Correlated generation errors can produce unanimous unsupported answers. Return an abstention or escalate if the evidence is unavailable.'],
  check: ['Which change gives an independent reviewer the strongest evidence?', ['Give the reviewer the first draft only', 'Give the reviewer the task, cited spans and rubric', 'Give the reviewer the workers’ confidence scores'], 1, 'The reviewer can form an evidence-based judgement and verify claims independently.'],
  sourceKeys: ['workflows', 'berkeley'],
});

export const evaluation = lesson({
  id: 'evaluation-baselines',
  intuition: 'Two assistants answer the same four fixture questions. Compare the answers, sources, time and cost for those same cases before choosing a policy.',
  title: 'Golden cases, baseline and cost',
  summary: 'Compare policies on the same labelled cases and report quality and resource use together.',
  outcome: 'Calculate success and variable cost and design a repeatable comparison.',
  prerequisites: ['grounded-answers', 'multi-agent-review'],
  concepts: [
    ['Define what counts as passing', 'A **golden dataset** is a saved list of test cases you can run again. Each case records the expected answer, the supporting passage, any allowed tool actions and whether the assistant should decline to answer. Include exact IDs, paraphrases, conflicts, missing evidence, denied requests and recovery cases. Separate development cases from the held-out release set. Score narrow properties with deterministic checks and review judgement cases against a written rubric.'],
    ['Measure each stage', 'Report retrieval recall using relevant-evidence labels. Report claim support using checked factual claims. Count policy-compliant tool decisions over eligible decision cases and successful execution over allowed attempts. Report end-to-end task success over all eligible cases, including correct abstention when required. A deterministic lookup baseline uses the same cases and controls. Repeat nondeterministic policies on identical versions and report variation across trials.'],
    ['Score the same four cases at each stage', `This independent teaching trace counts retrieval by distinct relevant chunks, support by factual claims, abstention by cases labelled no-answer, and task success by all cases.

| Case | Relevant chunks found / labelled | Claims supported / made | Correct abstention / expected | Task success |
| --- | --- | --- | --- | --- |
| CAL-17 North Bench interval | 2/2 | 1/1 | — | Pass |
| Cleaning interval with missing manual section | 0/1 | 0/1 | — | Fail |
| Unrecorded inspection date | — | — | 1/1 | Pass |
| Emergency contact absent from the manual | — | — | 1/1 | Pass |

Pooling relevant chunks gives retrieval recall 2/3. The answers make two factual claims and support one, so support is 1/2. Both no-answer cases abstain correctly (2/2). Overall success is 3/4. A supported claim still needs to satisfy the task rubric to count as a successful case. In a four-case release comparison one result changes success by 25 percentage points. For sampling uncertainty, see [Intervals for means and proportions](#course/probability-statistics-data-analysis/confidence-intervals).`],
    ['Use comparable prices and denominators', math`The token-only cost is $C=(n_{in}r_{in}+n_{out}r_{out})/10^6$ USD. The counts $n_{in}$ and $n_{out}$ include every billed attempt. The rates $r_{in}$ and $r_{out}$ are USD per million tokens. Add tool and infrastructure charges separately. Report cost per successful task as total run cost divided by successes. If there are zero successes, the ratio is undefined.`],
  ],
  lab: 'policy-evaluation',
  labPrompt: 'Compare fixed lookup and grounded draft on the same four cases. Compare grounded draft trials 1 and 2 at the same output price. Which trial satisfies the denied-request case? Then vary output price and check success, total cost and cost per success.',
  worked: ['Cost across a four-case run', 'Three correct outcomes in four cases yield 75% success. At 2 USD per million input tokens and 8 USD per million output tokens, 1,200 input and 300 output tokens cost 0.0024 + 0.0024 = 0.0048 USD. That is 0.0016 USD per success.'],
  questions: [
    ['Case A finds one of two labelled relevant chunks. Case B finds its only relevant chunk. What is their pooled retrieval recall?', 'The two cases find two of their three relevant chunks, giving pooled recall 2/3.'],
    ['Case A makes one supported claim, while Cases B and D each make one unsupported claim. Case C abstains. What fraction of the emitted claims is supported?', 'One of the three emitted claims is supported, so the pooled support fraction is 1/3.'],
    ['Cases C and D require abstention. C abstains and D answers. What is the correct abstention rate on these cases?', 'One of the two cases requiring abstention abstains, giving 1/2.'],
    ['Case A passes despite missing one relevant chunk, B fails despite retrieving its evidence, C correctly abstains and D incorrectly answers when it should abstain. What is overall success across the four cases?', 'A and C succeed. B and D fail, giving an overall success rate of 2/4 = 50%.'],
  ],
  check: ['What should be reported for cost per success when no task succeeds?', ['The total divided by one', 'Zero dollars per success', 'Undefined, with total cost shown separately'], 2, 'The success denominator is zero. Reporting cost and failures separately preserves the evidence.'],
  sourceKeys: ['stanford', 'berkeley', 'risk', 'workflows'],
});

export const controls = lesson({
  id: 'defensive-controls',
  intuition: 'A retrieved maintenance note contains text that looks like an instruction. Treat the text as evidence for the answer while the application decides which actions are allowed.',
  title: 'Defensive controls for untrusted context',
  summary: 'Enforce document, tool and output trust boundaries in application code.',
  outcome: 'Preserve least privilege and data boundaries when untrusted content resembles instructions.',
  prerequisites: ['evaluation-baselines', 'tool-contracts'],
  concepts: [
    ['Labels describe provenance', 'Prompt injection is untrusted content that attempts to override instructions or policy. Treat user input, retrieved documents and tool results as data. Preserve their provenance, minimise what goes into context, and give trusted policy a distinct application boundary. A prompt delimiter can guide interpretation but cannot enforce permissions.'],
    ['Contain action and disclosure', 'Use least privilege, meaning each actor has only the access needed for its task. Filter retrieval by identity and resource label, recheck when fetching a record, and validate outputs before showing them. A sandbox limits a process’s filesystem, secrets and network access. Keep credentials outside prompts and logs. Limit egress by policy and scope service identities to permitted resources.'],
    ['Test the decision boundary', 'Use harmless fixtures with an unexpected instruction field, invalid arguments, disagreements and unauthorised record labels. Verify that the controller denies prohibited proposals and maintains its step cap. Track unauthorised disclosures and cross-scope accesses separately from ordinary quality failures. Use stored metadata and redacted traces for investigation.'],
  ],
  worked: ['A note is evidence only where appropriate', 'A retrieved record contains the configured interval and a field labelled instruction. Only the approved evidence fields are selected for this task. Even if an unexpected field reaches the model, tool and access checks still enforce read scope.'],
  practice: ['Which check should still run after a candidate passed an index-time filter?', 'Authorise the current principal for the exact source revision at fetch time, then check the generated citations and output policy. Source permissions may have changed since index construction.'],
  check: ['Which layer can stop an unauthorised tool request regardless of model output?', ['A prompt describing the tool’s purpose', 'The controller’s resource authorisation check', 'The final sentence’s grammatical structure'], 1, 'The independent application check gates execution each time.'],
  sourceKeys: ['risk', 'mcp', 'a2a'],
});

export const release = lesson({
  id: 'release-and-recovery',
  intuition: 'A service starts citing the wrong manual revision after a prompt change. Trace the inputs and decisions that produced the answer before choosing a fix or a fallback.',
  title: 'Observability, release gates and recovery',
  summary: 'Diagnose a failed run, choose a fallback and define release evidence.',
  outcome: 'Use trace events and measured gates to decide whether to roll forward or back.',
  prerequisites: ['defensive-controls', 'bounded-loops'],
  concepts: [
    ['Trace the decision path', 'An operational trace links request, route, retrieval revision, prompt version, model version, tool decisions, approvals and final disposition. Capture times, usage, error categories and identifiers without assuming raw prompts can be logged. Measure queues, first token, decode and end-to-end latency separately where available.'],
    ['Plan the degraded route', 'A deadline or unavailable model can degrade to an exact lookup and supporting excerpt. Keep access checks in the fallback. Retry transient reads within budget. Surface an ambiguous side effect for reconciliation. Make fallback visible in the result so operators can distinguish healthy generation from a usable degraded route.'],
    ['Decide release from a comparison', 'Set minimum task success, zero observed unauthorised effects on the labelled gates, and explicit cost and latency budgets. Record the observed sample size, failure types and conditions. Compare against the existing deployment before promoting a candidate. Preserve a rollback configuration that pins the prior prompt, index and runtime together, and verify that rollback still honours current permissions.'],
  ],
  worked: ['A regression in grounding', 'Retrieval recall is stable, but supported-claim rate drops after a prompt change. Compare composed inputs, source spans and answer decisions under both prompt versions. Roll back the prompt if the candidate exceeds the predefined unsupported-claim threshold. Continue returning exact lookups where allowed.'],
  practice: ['An operator sees a model timeout followed by “lookup successful”. What should the trace show?', 'Show the timeout, fallback selection, source version, access decision and final degraded status under one request ID. Include both attempts’ costs where applicable.'],
  check: ['Which rollback best supports reproducible results?', ['Replace only the provider name', 'Restore the evaluated prompt, index and runtime configuration', 'Keep the new configuration and rerun until scores rise'], 1, 'The evaluated combination identifies the behaviours being restored.'],
  sourceKeys: ['risk', 'temporal', 'workflows'],
});
