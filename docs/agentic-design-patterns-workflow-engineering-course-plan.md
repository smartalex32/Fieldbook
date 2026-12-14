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

Inspected 11 December 2026. Stable section names identify the scope used. The case records and numerical lab fixtures are original synthetic material.

| Source | Evidence used |
| --- | --- |
| [UC Berkeley, CS 194/294-196 Large Language Model Agents, Fall 2024 syllabus](https://rdi.berkeley.edu/llm-agents/f24) | Weekly syllabus for reasoning, tool use, software engineering, enterprise workflows, multi-agent work and evaluation. Curriculum benchmark. |
| [Hugging Face, Agents Course, syllabus and prerequisites](https://huggingface.co/learn/agents-course/unit0/introduction) | Units 1–4 and bonus topics on tooling, frameworks, agent retrieval, capstone and observation. Independent curriculum benchmark. |
| [Anthropic, Building effective AI agents, 19 December 2024, §2–5 and Appendix 2](https://www.anthropic.com/research/building-effective-agents) | Code-defined paths and agent-directed selection, five composable patterns, tool design and conditions favouring simpler systems. The article's tooling notes describe its publication period. |
| [Anthropic, Effective context engineering for AI agents, 29 September 2025, §3–4](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | Progressive disclosure, retrieval, compaction and separate worker contexts. |
| [Temporal, Workflow](https://docs.temporal.io/workflows) and [Retry Policies](https://docs.temporal.io/encyclopedia/retry-policies) | Execution state and replay, workflow/activity separation and bounded activity retries. Example of a runtime with its own semantics. |
| [Model Context Protocol, 2025-11-25 Tools specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) | Tool discovery, invocation, schemas, untrusted annotations and human-facing controls. Dated protocol snapshot. |
| [OWASP, MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet) | Defensive execution checks, scoped credentials, data handling and control enforcement at tool boundaries. |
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

| Visual or lab | Lesson and decision | Independent witness and limitation |
| --- | --- | --- |
| Workflow and state figures | `who-decides-next`, `state-transition-table` and `assign-the-parts`. Show allowed state changes, task dependencies and a path to manual review. | Check each direction against the prose and give labels for statuses. |
| Chain and router | `chains-and-routes`. Follow a data change to fixture review. Switch to documentation or an uncertain request and follow the selected branch. Compare this choice with a fixed chain that checks the units before formatting a report. | An uncertain request goes to a maintainer. A failed unit check stops the chain before formatting. Keep unused paths visible and label the selected path and the blocked step, even when stacked on a phone. |
| Schedule | `parallel-join`. Compare the same checks on one clock. Reduce the worker count from two to one, then vary the fixture duration. | A 4 s source check and a 6 s fixture check plus 2 s integration take 8 s in parallel or 12 s in series. With two workers the later finish sets the join time. Label the lanes and keep the join legible on narrow screens. Ignore setup costs. |
| Review rounds | `bounded-review-loop`. Show which runs reach each round and which stop without a pass. Reduce the cap from three rounds to one. | At a synthetic independent 60% pass chance, 100%, 40% and 16% reach the three rounds. On average a run takes 1.56 rounds. The chance of passing falls from 93.6% to 60% with one round. Use a common percentage scale with labels outside short marks. Shared mistakes can invalidate the model. |
| Context lab | `context-selection` and `memory-and-compression`. Inspect budget, selection and withheld evidence on each handoff. | From 1,000 tokens reserve 300 for output, 100 for instructions and 100 for the task, leaving 500 for evidence. A 501-token item cannot fit. Scores and token counts are fixtures, with no claim about real retrieval quality. |
| Evidence flow figure | `carry-the-source`. Trace the independent source record and fixture result to their reviewer. `handoff-with-provenance` works through the full revision record as text. | Spot evidence from a mismatched revision. A content hash identifies bytes and says nothing about correctness. |
| Recovery diagram and lab | `what-survives-a-crash` illustrates the distinction between the checkpoint and destination state. `checkpoint-and-resume`, `idempotency-and-backoff`, `provider-fallback` explore a conflicting retry and the effect of a new key. | A write followed by a lost acknowledgement and one retry gives one recorded effect under a stable key, two under a new key. Using the same key with changed parameters produces a hold. A fitted fallback must match permissions and contract. No real providers or writes. |
| Review gate diagram and trace exercise | `make-the-run-reviewable`, `approval-and-isolation`, `untrusted-evidence`, `trace-and-evaluate`. Connect approval and test evidence to the artifact revision and show selected run events. | Replacing revision A with B invalidates evidence bound to A. A permitted read has three recorded operations and takes 5 s. Invalid or disallowed requests have two operations and take 2 s, with no tool execution. Durations are synthetic. |

Teach choices with the default path first and explore one change at a time. Use existing semantic colours, plain readout labels, keyboard controls and course-local state. The simulations display the limit of each scenario and show a stopped or held outcome when capacity, permissions or budget run out.

The illustrations and labs apply Gemini’s Batch 16 design through schedule rows, separate worker records, a crash boundary, revision checks and a visible tool trace. The trace uses a finite set of synthetic operation requests. The context lab compares compact handoffs directly with full records, with no assumed quality threshold. The schedule uses two checks and a join so each timing result has a short hand calculation. [Batch 16 visual specification](batch-16/visual-design.md#6-course-5--agentic-design-patterns--workflow-engineering-agentic-design-patterns-workflow-engineering)

## Assessment and capstone

The unit reviews check pattern selection and state, dependency timing and bounded review, coordination, evidence and permissions, crash recovery and resource budgets, then review and comparative observation. Keyed answers use explicit givens. The capstone asks for a state table, two reproducible run traces including one partial failure, a source-and-revision manifest, a baseline and a justified integration decision. The score covers the closed items. Peer or self review uses the project criteria.

## Symbol list

In the scheduling equation, $T$ is total elapsed time, $t_s$ is source check time, $t_f$ is fixture check time and $t_j$ is join time. All are in seconds. The parallel expression assumes both branches can start together on different workers.

## Excluded topics

Offensive agent workflows and unauthorized tool use. The security lessons address defensive boundaries for the synthetic scientific workflow.

## Misconceptions and review status

Keep plan, execution records and external effects distinct. Highlight that a timed-out call may have committed, that structured output is subject to policy, that two reviewers can share an error, and that an available provider may have the wrong capabilities or data handling. Show the deterministic baseline where inputs and rules are already specified. Evaluation and scientific verification require evidence beyond a successful run.

The [verification register](batch-16/verification.md) and [focused tests](../test/agentic-design-patterns-workflow-engineering.test.js) record synthetic implementation checks. Gemini independently reviewed the full lesson sequence and initial models. See the [review and disposition](batch-16/reviews/agentic-workflows.md). Human subject-matter approval remains open.
