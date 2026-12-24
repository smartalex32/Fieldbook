# Agentic Design Patterns & Workflow Engineering

Fieldbook course ID `agentic-design-patterns-workflow-engineering`. Artificial Intelligence & Data Systems. Applied entry with foundational refreshers and advanced work on recovery and governance. Use international English and seconds for runtime examples. Dollar costs and token counts are invented teaching inputs. The course assumes familiarity with a tool-using model and a short program, including a function call, a JSON record and a test assertion. Learners need no paid model, provider account or service credentials.

The study estimate is 470 minutes. Seven readings take 35 minutes in total. Twenty-two practice lessons take 330 minutes. Allow 60 minutes for six unit reviews and 45 for the project and its closed questions.

The case follows a fictional watershed science software team. A change to a rainfall aggregation function needs a plan, a source-backed definition of missing data, an implementation in a disposable checkout, an independent test and an integration decision. The browser labs make no network calls and generate no model responses. A fixture supplies outcomes such as provider unavailability, a rejected tool call or a passed test.

## Entry and later preparation

| When | Concrete readiness | Preparation |
| --- | --- | --- |
| Before the first unit | Trace a function call and name its input and output. Distinguish a tool request from the tool result. | Refresh the published `generative-ai-agentic-systems/tool-contracts` lesson. |
| State transitions | Read a record, change one field and explain why a rejected result should leave the record unchanged. | Refresh `software-architecture-system-design/state-and-invariants`. The lesson teaches state transition tables. |
| Evidence selection | Find which note supports a claim and save its identifier. | Refresh `generative-ai-agentic-systems/ranking-and-retrieval`. The course teaches how selection and origin records survive handoffs. |
| Failure after a write | Trace send, commit and acknowledgement in that order. | Refresh `distributed-systems/delivery-and-idempotency`. The course provides a local hand trace before durable execution exercises. |
| Trace interpretation | Identify a parent and child operation and compare durations. | Refresh `observability-reliability-engineering/traces-and-dependencies`. The lesson distinguishes recorded evidence from hidden reasoning. |

Generative AI supplies models, inference, retrieval and basic model loops. Software Architecture supplies interface and state reasoning. Workflow Engineering extends those subjects into coordination, resource ownership, crash recovery and bounded decisions. The separate AI Evaluation course owns representative datasets, uncertainty of measurements and release assurance.

## Authoritative source inventory

Inspected 11 December 2026. The Model Context Protocol and OWASP pages were checked again on 23 December 2026. Stable section names identify the scope used. The case records and numerical lab fixtures are original synthetic material.

| Source | Evidence used |
| --- | --- |
| [UC Berkeley, CS 194/294-196 Large Language Model Agents, Fall 2024 syllabus](https://rdi.berkeley.edu/llm-agents/f24) | Weekly syllabus for reasoning, tool use, software engineering, enterprise workflows, multi-agent work and evaluation. Curriculum benchmark. |
| [Hugging Face, Agents Course, syllabus and prerequisites](https://huggingface.co/learn/agents-course/unit0/introduction) | Units 1–4 and bonus topics on tooling, frameworks, agent retrieval, capstone and observation. Independent curriculum benchmark. |
| [Anthropic, Building effective AI agents, 19 December 2024, §2–5 and Appendix 2](https://www.anthropic.com/research/building-effective-agents) | Code-defined paths and agent-directed selection, five composable patterns, tool design and conditions favouring simpler systems. The article's tooling notes describe its publication period. |
| [Anthropic, Effective context engineering for AI agents, 29 September 2025, §3–4](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | Progressive disclosure, retrieval, compaction and separate worker contexts. |
| [Temporal, Workflow](https://docs.temporal.io/workflows) and [Retry Policies](https://docs.temporal.io/encyclopedia/retry-policies) | Execution state and replay, workflow/activity separation and bounded activity retries. Example of a runtime with its own semantics. |
| [Model Context Protocol, 2026-07-28 Tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) | Tool discovery, invocation, schemas, untrusted annotations and human-facing controls. The unversioned specification address led to this revision when checked. |
| [OWASP, MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html) | Defensive execution checks, scoped credentials, data handling and control enforcement at tool boundaries. |
| [W3C, PROV Overview, 30 April 2013](https://www.w3.org/TR/prov-overview/) | Origin evidence in terms of what was used, what was produced, who acted and how provenance supports interpretation. |
| [OpenTelemetry, Traces](https://opentelemetry.io/docs/concepts/signals/traces/) | Span and trace relationships, attributes and timestamped events. |
| [Nii, The Blackboard Model of Problem Solving, AI Magazine 7(2), 1986](https://doi.org/10.1609/aimag.v7i2.537) | Original framework and its shared data and control responsibilities. |
| [Kubernetes, Controllers](https://kubernetes.io/docs/concepts/architecture/controller/) | Control loops that bring current and desired state into agreement. |
| [AWS Builders’ Library, Timeouts, retries, and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) | Retry timing, uncertain effects and limiting repeated demand. |

Further candidates identified for later verification are distributed workflow version migration frameworks and formal verification of concurrent approval protocols. No claim or intended exercise relies on these candidates.

## Coverage map

| Independent curriculum | Topic | Destination |
| --- | --- | --- |
| Berkeley Fall 2024 | Introduction and tuning of language models | Prerequisite and further study in Generative AI. Model training is outside this course. |
| Berkeley Fall 2024 | Reasoning, planning, and neural/symbolic decisions | `bounded-agent-loop`, `planner-executor`. Treat the model as a proposal source and a code-defined invariant as an execution constraint. Defer search algorithm development to Algorithms. |
| Berkeley Fall 2024 | Agent history, state-based frameworks and compound model programs | `who-decides-next`, `state-transition-table`, `chains-and-routes` and `bounded-review-loop`. Defer framework internals and automated prompt optimisation to specialist study. |
| Berkeley Fall 2024 | Personal and domain-specific assistants | `context-selection`, `repository-workflow`. Specialise a scientific software assistant around evidence the domain requires. |
| Berkeley Fall 2024 | Multimodal knowledge assistants | Evidence selection, representation and versioning in `context-selection` and `handoff-with-provenance`. Defer visual model inputs and their evaluation to Generative AI and Computer Vision. |
| Berkeley Fall 2024 | Computer interaction, use of tools and software engineering | `tool-contracts-and-mcp`, `repository-workflow`, `approval-and-isolation`. |
| Berkeley Fall 2024 | Enterprise workflows | `chains-and-routes`, `events-and-reconciliation`, `provider-fallback`. |
| Berkeley Fall 2024 | Embodied and robotics agents | Further study in Robotics. Excluded from the browser case because it has no physical control surface. |
| Berkeley Fall 2024 | Multi-agent systems | `orchestrator-and-supervisor`, `shared-work-board`, `handoff-with-provenance`. |
| Berkeley Fall 2024 | Benchmarking, safety and research questions | `approval-and-isolation`, `untrusted-evidence`, `trace-and-evaluate`. Broader statistical assurance belongs in AI Evaluation. |
| Berkeley Fall 2024 | Open-source science, privacy and evidence-led policy | `repository-workflow`, `handoff-with-provenance`, `approval-and-isolation`. Further study in Engineering Ethics and Secure Software Engineering. |
| Hugging Face Units 0–1 | Onboarding, agent tools and actions | `workflow-or-agent`, `bounded-agent-loop`, `tool-contracts-and-mcp`. Use supplied fixtures and a local interpreter for optional examples. |
| Hugging Face Units 2.1–2.3 | Agent frameworks and graph execution | `state-transition-table`, `planner-executor`, `checkpoint-and-resume`. Defer product-specific framework setup to their own tutorials. |
| Hugging Face Unit 3 | Agentic retrieval | `context-selection`, `memory-and-compression`, `handoff-with-provenance`. |
| Hugging Face Unit 4 | Create, test and certify an agent | `artifact-verification`, `trace-and-evaluate`, `reviewable-workflow` capstone. Use reproducible project criteria. External accounts, certification and leaderboard participation belong to the benchmark course. |
| Hugging Face bonus | Function calling, observability and games | `tool-contracts-and-mcp` and `trace-and-evaluate`. Function-calling model training and game agents are deferred. |

## Sequence and case

Each unit starts with a reading and ends with a cumulative assessment. The worked sequence follows one repository change. Transfer questions use fresh records and numbers. The three levels move from picking the smallest control surface to coordinating separate contributions to recovering and reviewing a partially executed run.

| Unit | Lesson ID | Opening decision, first-use terms and prerequisite |
| --- | --- | --- |
| Foundations · Who decides the next step? | `who-decides-next` (reading) | Send three rainfall files through one repeatable check. Introduce workflow and agent using who chooses the next action. |
| | `workflow-or-agent` | Compare a file-format check with a request to investigate a changed schema. Define deterministic execution and explain how tool choice changes the evidence required. After `who-decides-next`. |
| | `state-transition-table` (bridge) | A job appears ready after its only input was rejected. Introduce state, event and transition. After `who-decides-next`. |
| | `bounded-agent-loop` | Stop a worker that keeps asking for the same missing input. Define step limit, terminal state and external observation. After `state-transition-table` and `workflow-or-agent`. |
| Foundations · Choose an execution pattern | `separate-the-work` (reading) | A check needs both a schema note and an example; one can start before the other. Introduce dependency and independent work. |
| | `chains-and-routes` | Check a table before explaining it, then route a known documentation change. Define chaining, routing and a default lane. After `separate-the-work`. |
| | `parallel-join` | Calculate report completion after two independent checks. Define fan-out, join and elapsed time. After `separate-the-work`. |
| | `bounded-review-loop` | Revise one numerical claim until its fixture passes or an explicit review cap is reached. Explain generator–reviewer and evaluator–optimizer. After `bounded-agent-loop` and `parallel-join`. |
| Applied · Coordinate contributors | `assign-the-parts` (reading) | Split a request across a requirements reader and test writer. Introduce ownership and shared results. |
| | `orchestrator-and-supervisor` | Compare one manager that creates tasks with a hierarchy that owns separate areas. Define orchestration, delegation and supervision. After `assign-the-parts`. |
| | `planner-executor` | A test can run after the plan and fixture are ready. Define execution plan, replan trigger and dependency graph. After `orchestrator-and-supervisor`. |
| | `shared-work-board` | Two workers propose incompatible revisions to one record. Define blackboard and compare-and-set. After `orchestrator-and-supervisor`. |
| | `events-and-reconciliation` | A review event arrives twice and one completion message is missing. Define event id, reconciliation and transition guard. After `shared-work-board`. |
| Applied · Pass evidence across boundaries | `carry-the-source` (reading) | Someone hands off “tests passed” without a commit or command. Define artifact, provenance and handoff. |
| | `context-selection` | Fit source snippets into a request with limited room. Define context budget and retrieval. After `carry-the-source`. |
| | `memory-and-compression` | Reopen a long task after a break using a decision summary and pinned sources. Define working memory, persistent memory and context isolation. After `context-selection`. |
| | `handoff-with-provenance` | Review a worker patch without inheriting its prompt history. Define immutable revision and skill composition. After `memory-and-compression`. |
| | `tool-contracts-and-mcp` | Ask a local service for one fixture result under a schema. Explain structured output, invocation, application authorization and Model Context Protocol. After `carry-the-source`. |
| Advanced · Recover an interrupted run | `what-survives-a-crash` (reading) | The test artifact was saved when the runner disappeared. Introduce durable state and external effect. |
| | `checkpoint-and-resume` | Choose which step to resume after a worker restart. Define checkpoint, replay and captured outcome. After `what-survives-a-crash`. |
| | `idempotency-and-backoff` | A request timed out after the result was recorded. Define idempotency key, retry budget, backoff and jitter. After `checkpoint-and-resume`. |
| | `provider-fallback` | Send a drafting request somewhere compatible when the first provider is unavailable. Define fallback, capability routing and adapter. After `idempotency-and-backoff` and `tool-contracts-and-mcp`. |
| | `admission-and-resource-budgets` | Admit two tasks to two worker slots while keeping room for a retry. Define concurrency, cost reservation and deadline. After `provider-fallback`. |
| Advanced · Verify before integration | `make-the-run-reviewable` (reading) | Ask a reviewer to decide whether one proposed change can be brought into the science repository. Introduce decision record and review boundary. |
| | `approval-and-isolation` | A change approved at revision A is replaced with revision B. Define approval scope, sandbox and least privilege. After `make-the-run-reviewable` and `tool-contracts-and-mcp`. |
| | `untrusted-evidence` | A fixture contains a request outside the tool's permission. Define prompt injection defensively and preserve the document as evidence. After `approval-and-isolation`. |
| | `artifact-verification` | A patch claims a numeric test passed but the reported version differs. Match test evidence to a revision and run an independent reference case. After `handoff-with-provenance` and `make-the-run-reviewable`. |
| | `repository-workflow` | Walk a synthetic change from requirements through a local worker and independent review to integration. Define adapter ownership and merge criteria. After `artifact-verification` and `untrusted-evidence`. |
| | `trace-and-evaluate` | Explain a long run using recorded operation times and compare it with its deterministic baseline on fixed tasks. Define span, trace and controlled comparison. After `repository-workflow` and `admission-and-resource-budgets`. |

## Planned visuals, labs and verification

The course has 85 static drawings and 20 labs. Every concept has a drawing of its own. Of the 22 practice lessons, 21 also have a lab. `repository-workflow` does not. Readings have drawings only. A lesson can hold one lab, so the lab in `idempotency-and-backoff` has two views, one for a lost reply and one for a schedule of retries.

Drawings live in `figures/` by unit, with titles and captions in `content/diagrams.js`. A lesson’s main drawing uses the lesson ID. The rainfall case supplies the examples: the blank reading, patches c102, c108 and c109, fixture v4, and the readings 2 mm, gap and 0 mm. `parts.jsx` records the colour map. Blue marks the first worker or version and anything a model writes, orange the second, teal checked evidence, violet stored records, amber limits and waiting, red failures, and grey fixed rules.

| Lab | Lesson | Opens with | Check by hand |
| --- | --- | --- | --- |
| Same task, three runs | `workflow-or-agent` | A missing column, a fixed rule, three runs. Other tasks convert units, meet an unknown station name or read a column whose meaning changed. | The rule gives the same answer in all three runs, right on two tasks, held on one and wrong on one. The agent’s runs are fixed examples that the lab calls illustrative. |
| Stop a search that goes nowhere | `bounded-agent-loop` | Limit 4, results saved. Each saved attempt tries another source. | Three sources give at most three useful attempts. Without saved results every attempt repeats the first source. |
| Route a request and check a report | `chains-and-routes` | Data change, unit mm. A ticket moves through one lane, and a gate can stop the report chain. | An uncertain request goes to a maintainer. A unit outside the list blocks both later steps. |
| Compare workflow schedules | `parallel-join` | 4 s source check, 6 s fixture check, 2 s join, two workers. | 8 s with two workers, 12 s with one. The later check sets the start of the join. |
| Follow a bounded review loop | `bounded-review-loop` | 60% pass chance, three rounds. | 100%, 40% and 16% reach the rounds. 93.6% pass after 1.56 rounds on average. Rounds are assumed independent. |
| One worker or a team | `orchestrator-and-supervisor` | Four parts, two helpers. | 21 minutes and 35 minutes of work, against 26 for one worker. A single part takes 12 minutes with a team and 8 alone. |
| Check a plan and run it | `planner-executor` | Sound plan, round 1. Other plans have a cycle, a missing input, a forbidden tool or a late fixture change. | A sound plan takes four rounds. A rejected plan runs nothing. The late change repeats the fixture and the test, then runs the report. Its plan opens at round 4, where the change happens. |
| Two edits to one record | `shared-work-board` | Moment 2, version check on, same field. | Without the check, revision 9 loses A’s edit. With it, B’s save based on 7 is refused at 8. |
| Repeated, old and lost messages | `events-and-reconciliation` | Moment 2, guard and store comparison on. | Two review requests are needed. Without the guard, four are sent. |
| Fit evidence into a worker’s context | `context-selection` and `memory-and-compression` | Window 1,000, answer 300. The memory lesson opens with three earlier handoffs, as a compact record. | 500 tokens hold passages of 310 and 190. With 380 for the answer, 420 hold 310 and 80. Three full handoffs take 420, a compact record 60. Fixed parts that exceed the window stay visible. |
| Open a handoff with gaps | `handoff-with-provenance` | All five fields filled in. | Missing baseline and source place are noticed. Missing patch, fixture version and open question stay hidden. |
| Follow one tool request | `tool-contracts-and-mcp` | Allowed request for fixture B, answered with fixture A, comparison on. | Six different ends: invalid arguments, access denied, tool error, no such fixture, wrong fixture, fixture B. |
| Resume after a crash | `checkpoint-and-resume` | Crash after 10 of 15 minutes, checkpoint after every step. | A crash after 14 minutes ends the run at 18, 20 or 29 minutes for the three choices. |
| Recover an interrupted run | `idempotency-and-backoff` | Lost reply, one retry after 3 s, same key. The second view opens with a first wait of 2 s, a cap of 5 s and a deadline of 20 s. | One record under the same key, two under a new key, a refusal for the same key with other content. The waits are 2, 4 and 5 s. Three calls fit by 20 s, and all four need 23 s. |
| Find a runner that fits | `provider-fallback` | Runner L up, tool needed, 5 cents. | Runner L, then H, then a held task as conditions are added. The first match in the list wins. |
| Admit jobs within a budget | `admission-and-resource-budgets` | 9 cents, two workers, source run first, no money kept for the retry. | 3 + 4 leaves 2, too little for a retry of 3. 10 cents cover everything, but the last 3 are safe only if they are reserved. |
| Review the exact revision | `approval-and-isolation` | Revision B with test and approval for A. | The gate asks for a test, then an approval, then opens. The shared branch needs another approval. |
| A note that gives orders | `untrusted-evidence` | Model falls for the request, host checks permissions. | The report is published only when both protections fail. |
| Find a test that catches the mistake | `artifact-verification` | Three wet hours, code that counts a gap as zero. | 2, gap, 0 gives 1.00, 0.67 and 2.00 mm. Three wet hours give 3.00 mm in every version. |
| Read a trace back | `trace-and-evaluate` | Every run opens at its report. | Run 2 tested patch A. Run 3 was refused its fixture and tested no rows. |

All times, prices, token counts and success rates are invented and say so beside the lab or in the caption. Controls that cannot change the current picture are hidden. The labs make no network calls. Model functions are in `labs/models.js`. The unit tests cover their boundary cases, the browser tests check that every control redraws its lab.

## Assessment and capstone

The unit reviews check pattern selection and state, dependency timing and bounded review, coordination, evidence and permissions, crash recovery and resource budgets, then review and comparative observation. Keyed answers use explicit givens. The capstone asks for a state table, two reproducible run traces including one partial failure, a source-and-revision manifest, a baseline and a justified integration decision. The score covers the closed items. Peer or self review uses the project criteria.

## Symbol list

In the scheduling equation, $T$ is total elapsed time, $t_s$ is source check time, $t_f$ is fixture check time and $t_j$ is join time. All are in seconds. The parallel expression assumes both branches can start together on different workers.

## Excluded topics

Offensive agent workflows and unauthorized tool use. The security lessons address defensive boundaries for the synthetic scientific workflow.

## Misconceptions and review status

Keep plan, execution records and external effects distinct. Highlight that a timed-out call may have committed, that structured output is subject to policy, that two reviewers can share an error, and that an available provider may have the wrong capabilities or data handling. Show the deterministic baseline where inputs and rules are already specified. Evaluation and scientific verification require evidence beyond a successful run.

A design review on 23 December 2026 led to these changes:

- The protocol citation moved to the 2026-07-28 revision. The OWASP link uses the canonical address.
- Two interactive comparisons were added: rule or agent, and a capped retry schedule against a deadline.
- Nine drawings were redrawn: `workflow-or-agent`, `bounded-agent-loop`, `carry-the-source`, `instruction-origins`, `four-empty-answers`, `replay-history`, `idempotency-and-backoff`, `repository-workflow` and `trace-and-evaluate`. The last one now has the same times as its lab.
- Words such as fixture, candidate, context, escalate, dispatch and dynamic decomposition are either explained before a question uses them or replaced by plain words. Answers and IDs did not change.
- Labs keep their marks apart at 320 px, show fixed context that exceeds the window, and separate a reserved retry from money that happens to be left.

The [verification register](batch-16/verification.md) and [focused tests](../test/agentic-design-patterns-workflow-engineering.test.js) record synthetic implementation checks. Gemini independently reviewed the full lesson sequence and initial models. See the [review and disposition](batch-16/reviews/agentic-workflows.md). Human subject-matter approval remains open.
