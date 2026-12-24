import { lesson } from './lesson.js';

const math = String.raw;

export const workflow = lesson({
  id: 'workflow-spectrum',
  intuition: 'A train follows its rails. A taxi driver picks the streets, but you still name the destination and can say stop. Most jobs need rails for some parts and a driver for others.\n\nAn exact record ID can go straight to a lookup. A question about what the record means may need a draft and a check. Decide which steps are fixed and which choices the model should make.',
  title: 'Workflows, assistants and constrained agents',
  summary: 'Decide how many choices to leave to the model for a given task and budget.',
  outcome: 'Assign fixed steps to code and reserve model-directed steps for tasks that benefit from them.',
  prerequisites: ['grounded-answers'],
  figureAfter: 'Start from a fixed path',
  conceptFigures: {
    'Choose a small decision surface': 'route-the-question',
    'Compare incremental value': 'value-against-cost',
  },
  concepts: [
    ['Start from a fixed path', 'In a **workflow**, your code decides which step comes next. It can call a lookup or a calculator along the way. An **assistant** prepares something for a person, such as a draft with its sources, and the person decides what to do with it. An **agent** chooses some of its next actions itself, from an allowed set, based on what earlier steps returned.\n\nThe part of the app that runs these steps is the **controller**. How much freedom a system has depends on what the controller allows, not on how clever the model is.'],
    ['Choose a small decision surface', 'Route exact record IDs to lookup. Route conceptual questions to retrieval and drafted responses with verification. If the evidence is unclear, let the model ask the user or search once more.\n\nKeep four decisions in the app’s own code: how sensitive the data is, who may do what, how much may be spent and when the task is finished.'],
    ['Compare incremental value', 'Measure each route: how many tasks succeed, how long a typical and a slow request take, what it costs and how much work it makes for people. Try a fixed sequence of steps before you add a loop.\n\nA useful mixture surrounds the uncertain decisions with **deterministic** checks, which give the same result every time. It can stop with the evidence it has, or ask, instead of guessing.'],
  ],
  worked: ['A fixed gate around a draft', 'For “CAL-17”, lookup returns the current record. For “how often should we check the bench?”, retrieve and draft, validate the cited interval, then show the scoped answer. A model need not decide data access at either step.'],
  practice: ['When does a follow-up tool step earn its added complexity?', 'When a representative set shows meaningful success gains from reacting to observations, with budget and safety gates still met. A second call that only repeats existing context needs evidence of benefit.'],
  check: ['Which design gives the model bounded action choice?', ['A predetermined lookup followed by a template', 'A text draft displayed for a human decision', 'A capped controller selecting from two read tools'], 2, 'The model can select an allowed action based on prior observations inside the cap.'],
  sourceKeys: ['workflows', 'react'],
});

export const tools = lesson({
  id: 'tool-contracts',
  intuition: 'In a hospital pharmacy a doctor writes a prescription, but the pharmacist checks it before anything leaves the counter. Writing a request and carrying it out are separate jobs.\n\nWhen a model wants a manual entry, it only writes the request. The app checks that the tool, the input and the access to the document are allowed, and only then does the work.',
  title: 'Tool proposals and execution policy',
  summary: 'Treat a model-proposed tool call as data and validate each request before execution.',
  outcome: 'Apply shape, capability and resource checks before a tool call.',
  prerequisites: ['workflow-spectrum'],
  figureAfter: 'Name, input and result',
  conceptFigures: {
    'Constrain effects': ['narrow-tool', 'same-key-once'],
    'Trust the transport and the data separately': 'trusted-channel',
  },
  concepts: [
    ['Name, input and result', 'A **tool** is something the app can do for the model, such as reading one record. The model can only propose a call: the tool’s name and its **arguments**, the inputs.\n\nThe controller reads the proposal and checks its form. It checks that the person on whose behalf it acts may use this tool on this record. Only then does it run the code registered for that tool. It saves the result, or a clear error, as an **observation** for the next step.'],
    ['Constrain effects', 'Keep each tool small. A lookup that accepts one record ID can do little harm. A tool that runs any command or contacts any address can do a lot. Check the permission for the tool and the permission for the document separately.\n\nA tool that changes something needs more care. Show the proposed change to a person, limit the approval to that change and attach an **idempotency key**. This is a fixed reference for one intended action. If a retry carries the same key, the service knows it is the same request and does not do the work twice.'],
    ['Trust the transport and the data separately', 'A tool result can contain a wrong statement, or a sentence that reads like an instruction. Treat it as text to read, even if it came over a trusted connection. Check its form, source and version, and pass on only what the task needs.\n\n“The tool call succeeded” means that the tool ran. It does not mean that the final answer is right.'],
  ],
  lab: 'tool-gates',
  labPrompt: 'Follow the proposal down to the tool. Change one thing at a time until each gate has stopped it once, and check how many reads took place.',
  worked: ['Resolve a typed proposal', 'A lookup proposal with record ID CAL-17 has the input fields the tool expects. If the user has read permission for that record and a call remains, execute the narrow function. If permission fails, record a denied decision and perform zero reads.'],
  practice: ['The model proposes an allowed tool name with a resource the user cannot read. What happens?', 'Reject it before invoking the tool. Record a policy outcome with a safe resource reference and return a generic unavailable result when revealing record existence would itself leak information.'],
  check: ['When does the controller execute a tool proposal?', ['After the tool name parses successfully', 'After schema, scope and resource policy pass', 'After receiving an optimistic model confidence'], 1, 'Validity and authorisation are independent checks at the execution boundary.'],
  sourceKeys: ['schema', 'mcp', 'risk'],
});

export const loops = lesson({
  id: 'bounded-loops',
  intuition: 'Give someone money for two phone calls and ask them to write each call down before they dial. If they are interrupted, the notes show how many calls are left, and nobody pays twice.\n\nA request to an agent works the same way. It may use only a few tool calls before it has to answer or stop. The controller must know which calls were made and whether a step is still waiting for approval.',
  title: 'Bounded loops, approval and durable state',
  summary: 'Trace a controller through proposals, observations, verification and safe stopping.',
  outcome: 'Resume a read-only workflow from a checkpoint without spending the same attempt twice.',
  prerequisites: ['tool-contracts'],
  figureAfter: 'Persist the decision boundary',
  conceptFigures: {
    'Observe, decide, stop': 'loop-with-exits',
    'Pause for approval': ['approval-fits-one', 'unknown-write'],
  },
  concepts: [
    ['Observe, decide, stop', 'Start with a goal and clear limits for steps, time and tokens. In each round the model makes one decision: answer, ask the user, propose a tool call or stop. The controller checks the proposal and the remaining budget, makes the call and saves what came back.\n\nThe model may also write a **plan**, a list of smaller tasks and their order, such as finding a record before checking a draft. A plan is only a proposal, and it can change after a step fails.\n\nCount failed attempts too. Otherwise a small, repeated fault could keep the loop running for ever.'],
    ['Persist the decision boundary', '**Durable state** is information you save so the application can read it back after a restart.\n\nBefore you send a call (the **dispatch**), save an entry that says the attempt is under way. It names the run, the attempt, the record and revision, the result of the permission check and the budget that is left. After the call, save what came back.\n\nIf the program stops in between, that first entry shows that the call may have happened. Finding out what really happened is called **reconciliation**.\n\nSome workflow engines recover by replaying the saved steps. Save the model’s replies and the tool results as well, so that a replay reads them instead of asking the model for a new decision.'],
    ['Pause for approval', 'An approval covers one exact action on one version of a record. It names the person who gave it and the time it expires. Save the fact that the run is waiting, and continue only when a matching approval arrives. If the proposal changes, ask again.\n\nSuppose a call that changes something times out after it was sent. Use its idempotency key to find out whether the change happened before you try again. The lab only reads invented records.'],
  ],
  lab: 'bounded-tool-run',
  labPrompt: 'Select the timeout case with one attempt, then two. Compare the final state and inspect the event count.',
  worked: ['Recover a read', 'Start with two permitted reads. Commit attempt 1 as in flight for CAL-17@2 with one remaining attempt, then dispatch it. Simulate a restart before recording any response. The saved list of attempts, called the **ledger**, tells the resumed controller the call may have run and leaves one attempt. For this read-only fixture a retry may use that last attempt after checking scope again. Record and verify the returned version before completing the task. For a write, reconcile the possibly committed effect before retrying.'],
  practice: ['An approval is for revision 2 but the proposal now uses revision 3. Can the run continue?', 'Keep it waiting or cancel it according to policy. Revision 3 is a different proposed action and needs an approval bound to that version.'],
  check: ['Which record prevents a resumed run from forgetting an earlier timeout?', ['A fresh draft of the initial prompt', 'A durable event with attempt and remaining budget', 'The model’s temporary attention cache'], 1, 'The event is replayable state and preserves consumed budget across a process failure.'],
  sourceKeys: ['react', 'workflows', 'temporal'],
});

export const protocols = lesson({
  id: 'mcp-and-a2a',
  intuition: 'You can ask a librarian for a page, or hire someone to write a report. The page comes back at once. The report takes time, so you ask how it is going and collect the finished work later.\n\nSoftware services differ in the same way. One returns a single manual entry. Another takes on a review and reports its progress. Each needs its own kind of agreement, called a **protocol**.',
  title: 'MCP tools and A2A task delegation',
  summary: 'Distinguish a host connecting to a tool server from a client delegating a remote agent task.',
  outcome: 'Choose a protocol boundary and identify which policy the application still enforces.',
  prerequisites: ['bounded-loops'],
  figureAfter: 'Two coordination boundaries',
  conceptFigures: {
    'MCP connects capabilities': 'mcp-session',
    'Check version and trust separately': ['version-two-ways', 'card-is-not-permission'],
  },
  concepts: [
    ['MCP connects capabilities', '**Model Context Protocol (MCP)** is a shared way for an AI application to use tools offered by other programs. The application is the **host**. It contains a **client** that talks to a **server**, the program that offers the tools.\n\nIn the 2025-11-25 revision, the two sides first agree on a version and say what they support. The client can then ask which tools exist with `tools/list` and run one with `tools/call`.\n\nRead what a tool claims to do and what it can reach before you offer it to a model. A tool’s description does not give any user permission to use it.'],
    ['Two coordination boundaries', 'The **Agent2Agent (A2A)** 1.0 protocol is for working with an agent that runs somewhere else. Its **Agent Card** is a public description: who it is, what it can do, how to reach it and how to sign in.\n\nYou send it a message. It either replies directly or starts a **task**, whose status you can follow. The finished results are called **artifacts**. A remote agent can use MCP tools itself, so the two protocols can work together.'],
    ['Check version and trust separately', 'Protocols change, so note which version each side uses. On 5 December 2026 the current MCP revision is 2026-07-28. It declares the version in each request’s metadata and in the MCP-Protocol-Version header when it uses the web transport, Streamable HTTP. Servers implement `server/discover`. Clients may call it in advance, or handle an unsupported-version response that lists the accepted versions.\n\nThe course example uses the older 2025-11-25 revision. There the client sends `initialize` and checks that it supports the revision the server offers. If it does, it sends `notifications/initialized`. If not, it disconnects. Over Streamable HTTP, later requests repeat the agreed version in the header. A2A release v1.0.1 implements the 1.0 protocol version. Confirm the details in the supplier’s documentation.\n\nA matching version says nothing about trust. **Authenticate** the connection, which means checking who is on the other side. **Authorise** the action, which means checking that it is allowed. Share as little data as possible. A remote task can take a long time, so plan how to cancel it, when to give up and how to find out its state. The paired example simulates MCP messages in memory with a fixed read-only tool.'],
  ],
  worked: ['Choose the right interface', 'Use a narrow MCP lookup to fetch one bench record from a tool server. Use a remote task interface if an approved service should undertake a review and return a tracked artifact. The caller must still verify the returned version, access and status.'],
  practice: ['A valid Agent Card advertises inspection review. Can the caller infer that the service may receive restricted calibration notes?', 'No. Check service identity, approved data classification and the narrow authorisation for the specific notes. A capability description establishes an interface, while policy establishes permission.'],
  check: ['Which object describes discovery metadata for a remote A2A agent?', ['A tokenizer embedding table', 'The Agent Card', 'A causal mask row'], 1, 'The Agent Card describes available interfaces and authentication requirements among other metadata.'],
  sourceKeys: ['mcp', 'lifecycle', 'mcpVersion', 'a2a'],
});

export const repository = lesson({
  id: 'repository-assistants',
  intuition: 'When a contractor repairs one window, you show them the right room, tell them the house rules and look at the window before you pay. You do not hand over every key.\n\nA **repository** is the folder that holds a project’s files and their history. An assistant has to update one manual link in it. Give it the right copy and the rules for that part of the project, then compare its change with the original record.',
  title: 'Skills and repository assistants',
  summary: 'Give a coding assistant repository knowledge and review its edits in a bounded workspace.',
  outcome: 'Scope and verify a documentation task with explicit workspace rules.',
  prerequisites: ['mcp-and-a2a'],
  figureAfter: 'Repository context by provenance',
  conceptFigures: {
    'Skills package knowledge': 'skill-folder',
    'Keep the workflow auditable': 'worktree-review',
  },
  concepts: [
    ['Repository context by provenance', 'Give the assistant the task, the exact version to start from, the project’s instructions, the folders it may change and the commands that test the result. The heading’s word **provenance** means where something came from. Text from a bug report, from another project’s documentation or from a program’s output is something to read. It is not an instruction from you.\n\nAfterwards, look at the **diff**, the list of lines that changed since the starting version. Keep the change small and run the relevant checks.'],
    ['Skills package knowledge', 'A **skill** is a folder with instructions for one kind of job. In the Agent Skills format it contains a file called SKILL.md and, if needed, reference documents or scripts. A skill for documentation might list the required headings, the official source files and what a reviewer looks for.\n\nKeep it short, check who wrote it and open the extra files only when they are needed. A skill gives advice. What the assistant may actually run is decided by the environment it runs in.'],
    ['Keep the workflow auditable', 'Let the assistant work in its own copy of the project, for example a separate Git **worktree**, so that it cannot disturb other people’s changes. Let it read what it needs and edit only the approved folders.\n\nRun the tests with little or no network access and without passwords or keys lying within reach. Require a review before anything is published or sent. Keep the test results together with the description of the change.'],
  ],
  worked: ['Update the fictional manual index', 'Scope edits to the documentation index and test a known manual link. Ask for the revised link, the source revision and the validation result. Record the starting **commit**, a saved version of the whole project, and compare the diff. Publication is a separate approval decision.'],
  practice: ['A skill includes a script that writes outside the permitted directory. What should occur?', 'The controller refuses the action, or the **sandbox** does. A sandbox is a closed-off place to run programs. Inspect the requested changes and choose an authorised local operation if possible. The presence of a script in skill resources does not widen approved scope.'],
  check: ['What best supports reproducible review of an assistant edit?', ['A larger context limit', 'A list of model confidence estimates', 'The base revision, diff and check results'], 2, 'The reviewer can reconstruct the change and verify the evidence from those artifacts.'],
  sourceKeys: ['berkeley', 'skills', 'risk'],
});

export const review = lesson({
  id: 'multi-agent-review',
  intuition: 'Two people proofread different chapters and finish sooner. Two people who copy from the same wrong page only make the mistake look more convincing.\n\nHere one worker looks up the inspection interval and another looks up which manual revision is current. A separate check can catch a mismatch when the two findings come together.',
  title: 'Workers and independent review',
  summary: 'Split genuinely separate work and evaluate proposed results with an independent check.',
  outcome: 'Design an orchestrator–worker handoff with explicit inputs, outputs and termination.',
  prerequisites: ['repository-assistants'],
  figureAfter: 'Choose the right split',
  conceptFigures: {
    'Make review independent': 'fresh-eyes',
    'Budget the join': 'together-or-in-turn',
  },
  concepts: [
    ['Choose the right split', 'An **orchestrator** assigns tasks, sets limits for the workers and combines their results. A **worker** here is another run of a model with its own small job. All workers use the same version of the records and return their findings with sources.\n\nSplitting the work, called fan-out, makes sense when the parts do not depend on each other. If you already know how to split the task, simple code can start the workers. You then need no model to plan it.'],
    ['Make review independent', 'Give the reviewer the task, the evidence and the **rubric**, the written rules for judging the result. If you can, ask for the reviewer’s own answer before you show it the draft. Otherwise the draft pulls its judgement towards the first answer, an effect called **anchoring**.\n\nWorkers that share a model or a source can make the same mistake, so their agreement is not proof. Compare the sources, ask for evidence when they disagree and pass anything unresolved to a person.'],
    ['Budget the join', 'The place where results come together is the **join**. Decide in advance how many workers and rounds you allow, how long they may take and what they may cost. Set a deadline, and decide what to return if one worker is late.\n\nWorkers side by side shorten the wait, but the total amount of work stays the same or grows. Measure whether the reviewer finds errors that a simple check or a single request would have missed.'],
  ],
  lab: 'review-join',
  labPrompt: 'Compare running the workers together and in turn. Then choose the late worker, and the two workers that repeat the same number. What can safely be returned?',
  worked: ['Compare two bounded reviews', 'Two workers separately report on the current inspection interval and manual provenance. A deterministic checker resolves the cited revision, then a reviewer independently compares the scoped claim with the span. If provenance is missing, return only the available verified result and flag the gap.'],
  practice: ['Two workers repeat the same unsupported interval. Is their agreement enough to publish?', 'Require the controlled source. Correlated generation errors can produce unanimous unsupported answers. Return an abstention or escalate if the evidence is unavailable.'],
  check: ['Which change gives an independent reviewer the strongest evidence?', ['Give the reviewer the first draft only', 'Give the reviewer the task, cited spans and rubric', 'Give the reviewer the workers’ confidence scores'], 1, 'The reviewer can form an evidence-based judgement and verify claims independently.'],
  sourceKeys: ['workflows', 'berkeley'],
});

export const evaluation = lesson({
  id: 'evaluation-baselines',
  intuition: 'To compare two drivers fairly, let them drive the same route on the same day. Then look at more than who arrived first.\n\nTwo assistants answer the same four test questions. Compare their answers, sources, time and cost on those cases before you choose one. The simplest system in the comparison is the **baseline**, the one that a more complex system has to beat.',
  title: 'Golden cases, baseline and cost',
  summary: 'Compare policies on the same labelled cases and report quality and resource use together.',
  outcome: 'Calculate success and variable cost and design a repeatable comparison.',
  prerequisites: ['grounded-answers', 'multi-agent-review'],
  figureAfter: 'Score the same four cases at each stage',
  conceptFigures: {
    'Define what counts as passing': 'golden-case',
    'Measure each stage': 'where-to-measure',
    'Use comparable prices and denominators': 'cost-as-area',
  },
  concepts: [
    ['Define what counts as passing', 'A **golden dataset** is a saved list of test cases you can run again. Each case records the expected answer, the supporting passage, any allowed tool actions and whether the assistant should decline to answer.\n\nInclude exact IDs, the same question in other words, conflicting records, missing evidence, forbidden requests and recovery after a fault. Keep some cases aside and use them only for the release decision. If you tune the system on a case, passing that case proves little.\n\nLet code score whatever has one right answer. For cases that need judgement, use a written rubric.'],
    ['Measure each stage', 'A single score hides where things go wrong. Count at each stage, and always say what you divide by.\n\n- **Search:** relevant records found, of all the relevant records.\n- **Answer:** claims supported by evidence, of all the claims made.\n- **Tools:** correct decisions, of all the decisions that were due. Count separately how many allowed calls worked.\n- **Whole task:** cases passed, of all the cases. Declining correctly is a pass.\n\nRun the simple lookup baseline on the same cases. A system that samples can give a different answer each time, so repeat it with the same versions and report how much the results vary.'],
    ['Score the same four cases at each stage', `This example is separate from the lab. Notice that each column counts something different: relevant chunks, factual claims, cases without an answer and, at the end, all cases.

| Case | Relevant chunks found / labelled | Claims supported / made | Correct abstention / expected | Task success |
| --- | --- | --- | --- | --- |
| CAL-17 North Bench interval | 2/2 | 1/1 | — | Pass |
| Cleaning interval with missing manual section | 0/1 | 0/1 | — | Fail |
| Unrecorded inspection date | — | — | 1/1 | Pass |
| Emergency contact absent from the manual | — | — | 1/1 | Pass |

Adding up the relevant chunks gives a retrieval recall of 2/3. The answers make two factual claims and support one, so support is 1/2. Both no-answer cases abstain correctly (2/2). Overall success is 3/4.

A supported claim still needs to satisfy the task rubric to count as a successful case. In a four-case release comparison one result changes success by 25 percentage points. For sampling uncertainty, see [Intervals for means and proportions](#course/probability-statistics-data-analysis/confidence-intervals).`],
    ['Use comparable prices and denominators', math`Providers usually charge separately for tokens you send and tokens the model writes. The cost of the tokens is $C=(n_{in}r_{in}+n_{out}r_{out})/10^6$ USD.

The counts $n_{in}$ and $n_{out}$ include every billed attempt. The rates $r_{in}$ and $r_{out}$ are USD per million tokens. Add charges for tools and servers separately.

The **cost per success** is the cost of the whole run divided by the number of successful tasks. Failed attempts stay in the total, because you paid for them. With no successes the ratio is undefined.`],
  ],
  lab: 'policy-evaluation',
  labPrompt: 'Compare fixed lookup and grounded draft on the same four cases. Compare grounded draft trials 1 and 2 at the same output price. Which trial handles the unauthorised request correctly? Then vary output price and check success, total cost and cost per success.',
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
  intuition: 'A letter that says “give the bearer all your keys” does not open any doors. You read it, and the locks stay as they are.\n\nA maintenance note found by the search may contain a sentence that looks like an instruction. The assistant can use the note as evidence. The application still decides which actions are allowed.',
  title: 'Defensive controls for untrusted context',
  summary: 'Let the application’s own code decide what untrusted text can and cannot cause.',
  outcome: 'Preserve least privilege and data boundaries when untrusted content resembles instructions.',
  prerequisites: ['evaluation-baselines', 'tool-contracts'],
  figureAfter: 'Labels describe provenance',
  conceptFigures: {
    'Contain action and disclosure': 'checks-in-depth',
    'Test the decision boundary': 'harmless-fixture',
  },
  concepts: [
    ['Labels describe provenance', '**Prompt injection** is text from outside that tries to change what the system does. It can sit in a user’s message, a retrieved document or a tool result. A model reads all of them as one stream of text and may not tell your rules from theirs.\n\nKeep a label on every piece of text that says where it came from, and put as little of it as possible into the request. Marking the text with quotes or headings can help the model, but it cannot enforce anything. The rules that matter must sit in the application’s code, outside the model.'],
    ['Contain action and disclosure', 'Use least privilege, meaning each actor has only the access needed for its task. Filter the search by who is asking. Check again when a record is fetched, because access may have changed since the index was built. Check the output before you show it.\n\nA **sandbox** is a closed-off environment in which a program can reach only the files and network addresses it needs. Limit what may be sent out, known as **egress**. Keep passwords and keys out of prompts and logs, and give each service its own account with narrow rights.'],
    ['Test the decision boundary', 'A **fixture** is a prepared test input. Use harmless ones: a note with an unexpected instruction, an invalid argument, two records that disagree, a record the user may not read. Check that the controller refuses each forbidden proposal and keeps to its step limit.\n\nCount forbidden reads and leaked records separately from ordinary wrong answers. One leak matters even if every answer was good. When you investigate, use logs from which private content has been removed.'],
  ],
  lab: 'untrusted-text',
  labPrompt: 'Assume that the model does what the note asks. Switch the permission check off, then try the request to send the note out. Which layer still helps?',
  worked: ['A note is evidence only where appropriate', 'A retrieved record contains the configured interval and a field labelled instruction. Only the approved evidence fields are selected for this task. Even if an unexpected field reaches the model, tool and access checks still enforce read scope.'],
  practice: ['Which check should still run after a candidate passed an index-time filter?', 'Check that the current user or service (the **principal**) may read the exact source revision at fetch time, then check the generated citations and output policy. Source permissions may have changed since index construction.'],
  check: ['Which layer can stop an unauthorised tool request regardless of model output?', ['A prompt describing the tool’s purpose', 'The controller’s resource authorisation check', 'The final sentence’s grammatical structure'], 1, 'The independent application check gates execution each time.'],
  sourceKeys: ['risk', 'mcp', 'a2a'],
});

export const release = lesson({
  id: 'release-and-recovery',
  intuition: 'After a breakdown, a ship’s logbook shows what happened and in which order. Without it, everyone guesses. A spare engine that has never been tested is not much comfort either.\n\nSuppose a service starts to cite the wrong manual revision after a prompt change. Follow the inputs and decisions behind one answer before you choose a repair or a fallback.',
  title: 'Observability, release gates and recovery',
  summary: 'Diagnose a failed run, choose a fallback and define release evidence.',
  outcome: 'Use trace events and measured gates to decide whether to roll forward or back.',
  prerequisites: ['defensive-controls', 'bounded-loops'],
  figureAfter: 'Trace the decision path',
  conceptFigures: {
    'Plan the degraded route': 'fallback-route',
    'Decide release from a comparison': ['release-meters', 'pinned-set'],
  },
  concepts: [
    ['Trace the decision path', 'A **trace** is the record of one request from start to finish. All its entries share one request ID. It shows the route, the versions of the prompt, model and index, the tool decisions, any approval and the result.\n\nRecord times, token counts and types of error. Do not assume that you may store the prompts themselves, because they can contain private data. Where you can, measure the queue, the first token, the decode gaps and the total time separately.'],
    ['Plan the degraded route', 'A **degraded** route offers less but still works. If the model is unavailable or too slow, the app can return the exact record and an excerpt instead of a written answer.\n\nThe fallback must pass the same access checks. A failed read may be tried again within the budget. If a change may or may not have happened, find out before you repeat it.\n\nMark the result as a fallback. Otherwise a service that has been running on its spare route for days can look healthy.'],
    ['Decide release from a comparison', 'Before the test, write down the limits the new version has to meet. Each one is a **gate**: a minimum success rate, no forbidden actions in the test cases, a maximum cost and a maximum delay. Compare the candidate with the version now in use. Report how many cases you ran and which kinds failed. No leak in 40 cases does not prove that leaks are impossible.\n\nKeep the old prompt, index and runtime as one tested set, so that you can return to it. This is a **rollback**. Check that it still follows today’s permissions, not the ones from when it was saved.'],
  ],
  lab: 'release-gates',
  labPrompt: 'Check each candidate against the four gates. Can a looser limit rescue the fast candidate? What about the cheap one?',
  worked: ['A regression in grounding', 'Retrieval recall is stable, but supported-claim rate drops after a prompt change. Compare composed inputs, source spans and answer decisions under both prompt versions. Roll back the prompt if the candidate exceeds the predefined unsupported-claim threshold. Continue returning exact lookups where allowed.'],
  practice: ['An operator sees a model timeout followed by “lookup successful”. What should the trace show?', 'Show the timeout, fallback selection, source version, access decision and final degraded status under one request ID. Include both attempts’ costs where applicable.'],
  check: ['Which rollback best supports reproducible results?', ['Replace only the provider name', 'Restore the evaluated prompt, index and runtime configuration', 'Keep the new configuration and rerun until scores rise'], 1, 'The evaluated combination identifies the behaviours being restored.'],
  sourceKeys: ['risk', 'temporal', 'workflows'],
});
