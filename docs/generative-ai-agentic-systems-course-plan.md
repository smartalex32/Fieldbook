# Generative AI & Agentic Systems course plan

## Audience and progression

Fieldbook Batch 8 reserves `generative-ai-agentic-systems` under Modeling & data science. The default audience is STEM practitioners who can read short programs, interpret proportions, and follow a dot product. Use international English, SI prefixes for decimal storage, and explicit binary units for memory. Use the shared introductory core and recurring engineering applications. The review checkpoint defaults to continuous implementation after the plan commit. Browser labs use deterministic synthetic data and run without downloads, accounts, model weights, or network calls.

- Foundations learners can trace a continuation from text through token IDs and causal attention to a sampled token, distinguish model families, and estimate serving memory.
- Applied learners can select a runtime and data boundary, fit evidence and history within a token budget, compare retrieval methods, and return a structured, grounded answer with an abstention path.
- Advanced learners can specify a bounded tool workflow, resume it from durable state, compare against a deterministic baseline, and justify approval, fallback and release gates with measured evidence.

Optional Fieldbook preparation: AI and Machine Learning (transformers `genai-tf-arch`, RAG `genai-aa-rag`, and inference `rlprod-ops-deploy`), Probability, Statistics & Data Analysis (sampling and uncertainty), Data Engineering (versioned ingestion and lineage), Database Engineering (indexes and transactions), Software Architecture & System Design (boundaries and failures), Scientific & High-Performance Computing (memory and bandwidth), and Security+ (least privilege and audit). The integration branch owns cross-course links. Suggested destinations are `ai-ml/genai-tf-arch`, `ai-ml/genai-aa-rag`, `ai-ml/rlprod-ops-deploy`, `probability-statistics-data-analysis/conditional-probability`, `data-engineering/de-lineage`, `database-engineering/db-indexing-strategies-selectivity`, `software-architecture-system-design/reliability-and-resilience`, `hpc/hpc-roofline-bottlenecks` and `security-plus/objective-3-2`. Budget 656 minutes: 22 lessons at 22 minutes including practice, seven unit assessments at 6 minutes, and 130 minutes for the capstone. The single threaded project is a knowledge assistant for fictional calibration bench records and benign documentation tasks.

## Source inventory

Inspected 2026-12-05. Scope anchors describe the curriculum of their respective courses. The technical material below was inspected at the indicated section or abstract level. Linked lecture decks, projects, and readings in the anchor schedules were identified through those schedules. This plan makes no claim to have reviewed those materials in full.

| Key | Inspected authority | Teaching use |
| --- | --- | --- |
| Stanford | Tatsunori Hashimoto and Percy Liang, Stanford CS336, [Language Modeling from Scratch, Spring 2025 schedule and assignments](https://cs336.stanford.edu/spring2025/index.html) | Tokenisation, model design, training, serving and measurement |
| Berkeley | Dawn Song and Xinyun Chen, UC Berkeley RDI CS 294/194-196, [LLM Agents MOOC, Fall 2024 syllabus](https://github.com/rdi-berkeley/llm-agents-mooc/blob/main/f24.md) | Reasoning, compound systems, workflows, evaluation and oversight |
| Attention | Vaswani et al. (2017), [Attention Is All You Need](https://arxiv.org/abs/1706.03762) | Transformer and scaled dot-product attention |
| Sampling | Holtzman et al. (2020), [The Curious Case of Neural Text Degeneration](https://arxiv.org/abs/1904.09751) | Nucleus sampling and decoding strategy |
| Diffusion | Ho, Jain and Abbeel (2020), [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239) | Learned denoising process |
| Dense/MoE | Fedus, Zoph and Shazeer (2022), [Switch Transformers](https://arxiv.org/abs/2101.03961) | Expert routing and active versus resident weights |
| LoRA | Hu et al. (2022), [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685) | Frozen base and trainable low-rank updates |
| GQA | Ainslie et al. (2023), [GQA: Training Generalized Multi-Query Transformer Models](https://arxiv.org/abs/2305.13245) | Key/value heads and cache size |
| Serving | Kwon et al. (2023), [Efficient Memory Management for Large Language Model Serving with PagedAttention](https://arxiv.org/abs/2309.06180) | Cache allocation and scheduling |
| RAG | Lewis et al. (2020), [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) | External evidence supplied at inference |
| Context | Liu et al. (2024), [Lost in the Middle](https://arxiv.org/abs/2307.03172) | Effective use of long context depends on position and task |
| RRF | Cormack, Clarke and Büttcher (2009), [Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods](https://research.google/pubs/reciprocal-rank-fusion-outperforms-condorcet-and-individual-rank-learning-methods/) | Rank-based fusion |
| Reasoning | Yao et al. (2023), [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) | Alternating observation and action |
| Workflows | Schluntz and Zhang, Anthropic (2024-12-19), [Building effective agents](https://www.anthropic.com/research/building-effective-agents) | Predetermined workflows, routing, orchestrator-workers, evaluator loops |
| Risk | NIST (July 2024), [AI 600-1, Generative Artificial Intelligence Profile](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) | Risk, information integrity, privacy and monitoring |

### Version-sensitive references

Use pinned editions for protocol examples. Rolling product pages below were inspected 2026-12-05. Their example fields describe specific adapters. Model IDs, pricing, availability and context limits are deployment inputs.

| Key | Maintainer reference | Inspected surface |
| --- | --- | --- |
| MCP | Model Context Protocol revision 2025-11-25 [Lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) and [Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) | Initialisation, negotiated capabilities, tools/list, tools/call and controls |
| Current MCP | Model Context Protocol [2026-07-28 Versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) | Current on 5 December 2026. Version declaration per request, optional discovery by the client, and legacy compatibility. |
| A2A | Agent2Agent Project [v1.0.1 specification](https://a2a-protocol.org/v1.0.1/specification/), released 2026-05-28, 1.0 on the wire | Agent Card, authorisation, tasks, messages and artifacts |
| Schema | JSON Schema [Draft 2020-12](https://json-schema.org/draft/2020-12) | Document schema vocabulary and validation |
| Local | Ollama [Generate a chat message](https://docs.ollama.com/api/chat) | Non-streaming request and message response |
| Hosted | OpenAI [Chat API reference](https://developers.openai.com/api/reference/resources/chat) | Messages, choices and usage response |
| Server | vLLM [v0.10.2 OpenAI-compatible server](https://docs.vllm.ai/en/v0.10.2/serving/openai_compatible_server.html) | Runtime as an HTTP service and compatibility boundaries |
| Weights | GGML project [GGUF specification](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md) | Container, metadata and tensors |
| Skills | Agent Skills [Format specification](https://agentskills.io/specification) | Instruction files and associated resources |
| Durability | Temporal [Workflow Execution overview](https://docs.temporal.io/workflow-execution) | Execution history and recovery |

- Chen, Choi and Durrett (2021), [Can NLI Models Verify QA Systems’ Predictions?](https://arxiv.org/abs/2104.08731), evidence verification for QA. The vLLM [v0.22.0 engine arguments](https://docs.vllm.ai/en/v0.22.0/configuration/engine_args/) define cache and weight storage controls for the versioned deployment example.

## Coverage map

| Anchor material | Destination |
| --- | --- |
| Stanford 1, overview and tokenisation | `generative-models`, `tokens-and-context` |
| Stanford 2, resource accounting | `weights-and-training`, `kv-cache`. PyTorch implementation deferred to AI and Machine Learning. |
| Stanford 3, architecture and hyperparameters | `causal-attention`, `sampling-and-reasoning` |
| Stanford 4, mixture of experts | `weights-and-training` |
| Stanford 5, graphics processors | `inference-serving` |
| Stanford 6, kernels and Triton | Deferred to Scientific & High-Performance Computing for kernel implementation. |
| Stanford 7–8, parallelism | `inference-serving` for request batching and sharding. Distributed training implementation deferred. |
| Stanford 9 and 11, scaling laws | Deferred. The course sizes an inference deployment for given weights. |
| Stanford 10, inference | `kv-cache`, `inference-serving`, `runtime-adapters` |
| Stanford 12, evaluation | `evaluation-baselines` |
| Stanford 13–14, data | `weights-and-training` for training vs external data and `retrieval-indexes` for data lineage. Web-scale training corpus construction deferred. |
| Stanford 15–17, supervised alignment and reinforcement learning | `weights-and-training`, `sampling-and-reasoning` for the lifecycle. Alignment optimisation deferred. |
| Stanford 18–19, guest lectures | Deep-dive topics deferred. Schedule identifies speakers without a specific topic. |
| Berkeley 9 Sep, reasoning | `sampling-and-reasoning`, `bounded-loops` |
| Berkeley 16 Sep, agent history and overview | `workflow-spectrum` |
| Berkeley 23 Sep, frameworks and multimodal assistant | `generative-models`, `grounded-answers`, `workflow-spectrum`, `mcp-and-a2a` |
| Berkeley 30 Sep, enterprise applications | `runtime-adapters`, `context-and-memory`, `release-and-recovery` |
| Berkeley 7 Oct, compound systems and DSPy | `multi-agent-review`, `evaluation-baselines`. Framework tuning deferred. |
| Berkeley 14 Oct, software development | `repository-assistants` |
| Berkeley 21 Oct, workflows | `tool-contracts`, `bounded-loops`, `release-and-recovery` |
| Berkeley 28 Oct, neural and symbolic decisions | `workflow-spectrum` for deterministic checks. Specialist neuro-symbolic methods deferred. |
| Berkeley 4 Nov, generalist robotics | Deferred to the robotics course. This project uses documentation and synthetic read-only tools. |
| Berkeley 18 Nov, open science | `runtime-adapters` for artifact compatibility, licensing and provenance. Foundation-model research programme deferred. |
| Berkeley 25 Nov, agent capabilities and scaling policy | `evaluation-baselines`, `release-and-recovery` for task evidence and release gates |
| Berkeley 2 Dec, trust and policy | `defensive-controls`, `release-and-recovery`. Policy design deferred. |

## Outline

### Foundations · trace a model and budget its runtime

| Unit | Lesson ID and outcome | Requires | Media |
| --- | --- | --- | --- |
| Model behaviour | `generative-models` Choose classification, generation or a conventional lookup, and distinguish modalities and diffusion. | Entry preparation | 4 figures |
| | `tokens-and-context` Explain how segmentation changes token count and how IDs map to vectors. | generative-models | 3 figures, Token lab |
| | `causal-attention` Compute a masked attention row and identify what position information contributes. | tokens-and-context | 4 figures, Attention lab |
| | `sampling-and-reasoning` Compare temperature, top-k and nucleus sampling on a next-token distribution. | causal-attention | 3 figures, Sampling lab |
| Inference resources | `weights-and-training` Estimate weight bytes and choose prompting, supervised or parameter-efficient adaptation for a task. | sampling-and-reasoning | 6 figures, Weight-fitting lab |
| | `kv-cache` Estimate weights plus key/value storage for concurrent sequences. | causal-attention, weights-and-training | 4 figures, Memory lab |
| | `inference-serving` Interpret time to first token, decode time and throughput under load. | kv-cache | 4 figures, Batching lab |

### Applied · ship a grounded answer within explicit budgets

| Unit | Lesson ID and outcome | Requires | Media |
| --- | --- | --- | --- |
| Runtime and context | `runtime-adapters` Route between an offline fixture, local service and hosted adapter by policy. | inference-serving | 4 figures |
| | `prompts-and-schemas` Validate a structured response and its business constraints. | runtime-adapters | 3 figures, Reply-check lab |
| | `context-and-memory` Allocate prompt space and retain authoritative state beyond one request. | tokens-and-context, prompts-and-schemas | 3 figures, Budget lab |
| Retrieval | `retrieval-indexes` Design versioned chunks with useful search and provenance fields. | context-and-memory | 4 figures, Chunking lab |
| | `ranking-and-retrieval` Compare cosine, lexical ordering, fusion, reranking and retrieval metrics. | retrieval-indexes | 5 figures, Retrieval lab |
| | `grounded-answers` Verify a citation against returned evidence or abstain. | ranking-and-retrieval, prompts-and-schemas | 3 figures, Claim lab |

### Advanced · govern and evaluate tool-enabled systems

| Unit | Lesson ID and outcome | Requires | Media |
| --- | --- | --- | --- |
| Bounded execution | `workflow-spectrum` Allocate actions to fixed code, assistant or constrained agent. | grounded-answers | 3 figures |
| | `tool-contracts` Validate and authorise a proposed tool call. | workflow-spectrum | 4 figures, Tool-gate lab |
| | `bounded-loops` Trace a capped read-only loop with approval, checkpoint and retry. | tool-contracts | 4 figures, Tool-run lab |
| Composed systems | `mcp-and-a2a` Distinguish negotiated tool access from remote agent task delegation. | bounded-loops | 4 figures |
| | `repository-assistants` Scope a repo assistant and apply reviewed instructions and skill resources. | mcp-and-a2a | 3 figures |
| | `multi-agent-review` Allocate workers and independent review, then decide when delegation earns its cost. | repository-assistants | 3 figures, Join lab |
| Evaluation and release | `evaluation-baselines` Compare a deterministic baseline with a stochastic assistant using labelled cases, cost and repeated runs. | grounded-answers, multi-agent-review | 4 figures, Evaluation lab |
| | `defensive-controls` Enforce data trust, access and execution boundaries under malformed or untrusted input. | evaluation-baselines, tool-contracts | 3 figures, Trust-boundary lab |
| | `release-and-recovery` Set release gates, trace failures and choose restart, rollback or fallback. | defensive-controls, bounded-loops | 4 figures, Release lab |

## Figures, labs and verification register

Hand calculations use synthetic inputs. Use a separate calculation from the implementation when writing pure model tests. Reserve decimal kB for 1,000 bytes, and KiB and MiB for 1,024 and 1,048,576 bytes. Use token counts as counts, bytes for storage and USD for synthetic costs.

| Media | Control, model and boundary | Independent expected result |
| --- | --- | --- |
| Generative or fixed output figure | Distinguish answer retrieval from conditional generation | A lookup returns the stored field, a generator emits a continuation |
| Toy tokenisation | Select sample and whole-piece versus UTF-8 byte fallback. This is a small fixed vocabulary. | “café” is one known piece or five UTF-8 bytes. An empty string uses zero tokens. |
| Causal attention | Set query position and compare two-key weights with a future key masked. Values are scalar and projections fixed. | At position two with scores 0 and ln 3, weights are 1/4 and 3/4. Values 2, 6 give 5. Position one gives 2. |
| Sampling | Adjust temperature, k, cumulative p and fixed draw. Apply temperature then top-k then top-p in the toy experiment. | Logits ln(6,3,1) at temperature 1 give 0.6, 0.3, 0.1. At p of 0.8 include the first two and renormalise to 2/3 and 1/3. k of 1 gives probability 1. |
| Inference memory | Change context, simultaneous sequences and weight bit width. Fixed 24 layers, 8 KV heads, 128 dimensions, two bytes per element. | Per token per sequence: 2 × 24 × 8 × 128 × 2 = 98,304 bytes = 98.304 kB = 96 KiB. At 4,096 tokens, 384 MiB per sequence. Two sequences give 768 MiB. 4 billion weights at 4 bits give 2 GB before metadata. |
| Serving figure | Queue, prefill, first token and subsequent decoding | If first token is 0.18 s and four subsequent gaps are 0.05 s, last token is at 0.38 s |
| Context budget | Change history and reserved output while preserving instructions and question. Over-commit remains visible. | 4,096 − 384 − 512 − 768 = 2,432 tokens for evidence. With history 3,584 the base exceeds the window by 640 and evidence capacity is zero. |
| Retrieval pipeline figure | Versioned records, chunks and authorised candidates | Citation includes the stable record ID and revision |
| Retrieval and similarity | Compare lexical, cosine and fusion for fixed queries, then adjust cutoff and optional rerank. Hand vectors encode only toy features. | Exact-ID query: cosine scores 1, 0.8, 0.6 for concept D2, D1, D3. Lexical brings D1 first. Relevant IDs D1 and D3 give dense Recall@1 0, Recall@2 1/2, RR@2 1/2. Zero-length vector is undefined and excluded. |
| Tool state and protocol figures | Trace proposal, validation, policy, bounded execution and verification. Compare MCP tools with A2A task and artifact. | Rejected proposals leave tool execution count at zero |
| Tool lab | Select request, authorisation and step cap. Simulate approval, transient read failure and recovery on in-memory fixtures. | A direct authorised lookup can finish in one call. A first read timeout requires two attempts. A rejected tool stays at zero. |
| Evaluation lab | Compare three fixed policies on the same four labelled cases. Change synthetic price and trial. | Three successes in four cases give 75%. Usage of 1,200 input and 300 output tokens at 2 and 8 USD per million costs 0.0048 USD. Zero successes makes cost per success undefined. |
| Weight-fitting lab | Take gradient steps for one weight on input 2, target 6. Watch an unseen case, input 3, target 8. Opens at w = 2 with step 0.0625. | w goes from 2 to 2.5. Training error falls from 4 to 1 and unseen error from 4 to 0.25. At w = 3 they are 0 and 1. Step 0.25 swings between 2 and 4. |
| Batching lab | Five requests share one processor. A pass costs 40 ms plus 10 ms per active request. Choose places, and fixed or continuous joining. | Two places: fixed batches finish at 690 ms with a slowest first token of 500 ms. Continuous joining gives 530 ms and 360 ms. Four active requests stretch the gap to 80 ms. |
| Reply-check lab | Choose one of seven replies and the retries left. Checks run in order: complete, JSON, fields, supplied source, matching number. | A cut or wrongly typed reply is asked for once more. CAL-17@9 passes the field check and fails the source check. |
| Chunking lab | Cut a 20-word manual by size and overlap and optionally attach its heading. | Size 10 without overlap splits words 9 to 12. One word of overlap keeps the sentence whole. The heading makes that chunk stand alone. |
| Claim lab | Compare source, interval, unit, place and revision status with the cited record. | “Every bench” fails only on place, “working days” only on unit, revision 1 only on being current. No evidence leads to abstention. |
| Tool-gate lab | Change tool, argument, user and calls left. The first failing gate ends the check. | Each of the four gates can stop the proposal alone, with zero reads. |
| Join lab | Two workers take 4 and 3 minutes and the check takes 2. Change order, deadline and case. | Together 6 minutes, in turn 9 minutes, work 9 minutes either way. An unsourced number is withheld even when both repeat it. |
| Trust-boundary lab | A fictional note asks for a forbidden read or an outbound message. Switch the permission check and sandbox. | The permission check stops both. Without it, the sandbox stops only the outbound message. |
| Release lab | Three invented candidates meet four gates. Opens at 36 of 40 tasks and 3.5 s. | Fast fails on one forbidden read under every limit. Cheap passes only after its limit is loosened to 33 or less. Steady passes. |
| Concept figures | About one drawing per concept, placed beside the text it explains. Captions live in `content/diagrams.js`. | A test checks that every drawing has a place in a lesson and every place has a drawing. |

## Assessment and project design

Each lesson has a worked example, revealable practice and a scored decision focused on its outcome. Model behaviour checks representation and probability. Resource accounting connects sequence growth and hardware. Runtime and context connects authorisation and available prompt space. Retrieval distinguishes evidence availability from claim support. Bounded execution tests policy, attempt limits and recovery. Composed systems matches coordination to boundaries. Evaluation and release checks cost, regressions and fallback.

The capstone builds a deterministic versioned-record lookup, then a grounded assistant with the same records and a fixed output schema, then an optional bounded read-only tool loop. Use a fixture adapter for repeatability. Produce a case table with exact identifiers, conceptual requests, conflicting records, missing evidence, rejected requests, and a simulated interruption. Compare the same labelled cases and denominators at each stage. Save versions, traces, run commands and costs. Submit a release or rollback decision grounded in correctness and access checks, with an explicit human decision for any proposal outside read-only scope. Spend time on representative JavaScript and Python examples, local and hosted adapters and fake protocol exchange, with the latter confined to an in-memory simulation.

## Notation

| Quantity | Symbols and units |
| --- | --- |
| Attention | Query and key vectors q and k, value v, score s, attention weight a and head output y in unitless model coordinates. Head dimension d counts scalars. |
| Generation | Logit z, sampling probability p and temperature τ are unitless. Top-k counts candidates. |
| Serving | N counts weights, b is bits per weight, and cache storage uses layers L, key/value heads H_KV, head dimension d, S simultaneous sequences, T live tokens per sequence and bytes per cached scalar b_KV. TTFT and decode gaps use seconds. |
| Context | W, I, H, R and E count window, fixed input, selected history, reserved output and evidence tokens respectively. |
| Retrieval | q and d denote query and document vectors in retrieval. F is a fusion score and c is the positive rank offset. Recall uses a relevant-item denominator and reciprocal rank uses position. |
| Evaluation | n_in and n_out count billed tokens across attempts. r_in and r_out are rates in USD per million tokens. C is total token charges in USD. |

## Misconceptions and limits

Token counts depend on segmentation and message overhead. Attention weights describe mixing within a toy head. A larger context does not guarantee evidence use. Lower temperature or constrained JSON cannot guarantee correctness. Quantising weights leaves KV precision as an independent choice. Active expert parameters and resident bytes answer different questions. Recall and hit rate diverge with several relevant chunks. A correct format or existing citation can accompany an unsupported claim. An Agent Card or tool schema describes a capability and the host still enforces authorisation. A replayed model call can change a decision. A tiny golden set diagnoses regressions and cannot estimate broad reliability. Human review and independent reviewer passes are separately reportable.

## Deferred and excluded material

Deferred topics include distributed training implementation, kernel optimisation, scaling-law fitting, alignment optimisation, web-scale training corpus construction, specialist robotics and neuro-symbolic methods, framework tuning and policy design.

Excluded topics by title: exploit reproduction, offensive cyber workflows, and guardrail evasion. Applications are limited to civilian knowledge assistance and benign repository tasks. The teaching implementation contains no general shell, open network discovery, or unrestricted actions.

## Review record

2026-12-05 plan author pass. Cross-checked prerequisite ordering, schedules and manual benchmarks before course code. AI review uses local recalculation and deterministic tests. An independent reviewer and human subject-matter review remain pending with integration.

## Implementation evidence

- 22 lessons across seven units, 17 lazy labs, 82 static figures, 45 glossary entries, seven equations and a project capstone. The Sources view renders the coverage map and runnable examples.
- The independent calculation check caught a context overage subtraction error in the initial plan. The final expected overage is 640 tokens. The focused test also checks exact fit, empty tokenisation, masked attention, a one-token decode, empty cache, zero-length vectors, failed retrieval and a serialised retry checkpoint.
- Chromium exercised temporary registration in the production bundle at 320 and 1,280 px in both themes. Checks covered lesson routes, math, glossary keyboard interaction, lab updates and reset, assessment persistence, completion persistence, Sources and the capstone route. For example, Arrow Right on Simultaneous sequences increases cache from 384 MiB to 768 MiB at 4,096 tokens. Arrow Right on the dense retrieval cutoff went from 0.0% to 50.0% recall with reciprocal rank 0.500.
- The offline JavaScript and Python examples ran with the bundled synthetic fixtures. The live runtime adapters were checked with injected responses. Live local inference, hosted inference and actual MCP network transport remain outside this evidence. The capstone and labs use synthetic results and are not deployment benchmarks.
- 2026-12-23 visual revision. The five boxed diagrams were replaced by 82 drawings, all eight labs were rebuilt and nine were added. Every sheet was rendered at 1,280 and 375 px in the light theme and at 320 px in the dark theme, and looked at by eye. The label check found no overlaps in the opening states or in 48 further lab states. `browser/generative-ai-agentic-systems.spec.js` moves every control of every lab and requires the drawing to change and to return on reset. Gemini reviewed the rendered course independently, and its must-fix findings are resolved. Subject-matter review remains pending.
