import { lesson } from './lesson.js';

const math = String.raw;

export const runtimes = lesson({
  id: 'runtime-adapters',
  intuition: 'The local model and the hosted service accept requests in different formats. Give the rest of the app one request format and let an adapter translate it at each boundary.',
  title: 'Local and hosted runtime adapters',
  summary: 'Choose a serving boundary and keep provider-specific request formats behind one interface.',
  outcome: 'Route a request according to data policy, required capabilities and measured performance.',
  prerequisites: ['inference-serving'],
  concepts: [
    ['Separate artifacts, engines and servers', 'A tensor container such as GGUF stores weights and metadata. A runtime loads supported tensors and executes model operations. A model server exposes inference through an application programming interface (API). Check architecture support, tokenizer and template, quantisation variant, provenance and licence before deployment. Two endpoints with similar chat request shapes may differ in schema support, error handling, usage and stop behaviour.'],
    ['An adapter per boundary', 'Normalise application input to messages and a typed result with text, usage and errors. Keep model IDs, limits and timeouts in deployment configuration. The examples use an offline fixture, an Ollama chat adapter, and a hosted OpenAI Chat adapter. vLLM documents a compatible server interface for some clients and options. Treat compatibility as a contract to test for each model and runtime combination.'],
    ['Route from trusted metadata', 'Classify data sensitivity before selecting a provider. Restricted material stays on the approved local boundary. Isolate the serving process, disable unnecessary network paths and check its logs and retention. An allowed public request may use a hosted provider after checking policy. Compute costs across all attempts, including retries. If the local service costs 24 USD per day including amortised hardware and operations and completes 600 successful tasks, the average is 0.04 USD per success at that utilisation. Compare with hosted charges over the same task mix, retaining failed and retried work in both totals.'],
  ],
  worked: ['One request, two routes', 'An offline calibrator has the fictional manual indexed locally. Its internal notes take a local route with the network disabled. A synthetic demonstration can opt in to the hosted adapter. If the local route times out for restricted data, return an approved excerpt or pause for review.'],
  practice: ['A provider change preserves the request schema but changes output length and tokenisation. What should be compared?', 'Run the same task set across both providers and compare correctness, abstention, usage, cost and latency. Repeat across realistic output lengths. Verify that previously supported schema and stopping behaviour still work.'],
  check: ['A restricted request times out on the approved local model. Which fallback honours the boundary?', ['Send the full prompt to the public adapter', 'Return locally available evidence or abstain', 'Let the model decide the request classification'], 1, 'The application chooses routing from trusted policy. A local fallback can preserve the boundary.'],
  sourceKeys: ['ollama', 'hosted', 'vllm', 'gguf', 'risk'],
});

export const prompts = lesson({
  id: 'prompts-and-schemas',
  intuition: 'A report form needs an answer and the record it came from. Check that the generated result has the required fields, then check whether the cited record actually supports the answer.',
  title: 'Prompts and structured answers',
  summary: 'Give the model a task contract and validate the resulting data before use.',
  outcome: 'Distinguish field validation from evidence and policy checks.',
  prerequisites: ['runtime-adapters'],
  concepts: [
    ['Write the smallest useful contract', 'State the task, evidence boundary, output shape and abstention rule. Keep trusted instructions separate from retrieved text and user messages with distinct fields. Provide one worked example if it resolves ambiguity. Version prompts so a regression can be attributed to the exact template that produced it.'],
    ['Validate shape at the boundary', 'A JSON Schema declares constraints such as required properties, allowed types and enumerated statuses. A model or runtime can sometimes constrain decoding to a schema subset. Always parse and validate the result in application code. Treat refusals, truncation, timeouts and invalid output as separate outcomes. Retry format failures within a fixed budget, or fall back to a deterministic response.'],
    ['Validate meaning separately', 'A valid string may still contain an unverifiable claim. For an answered status, require source IDs from the returned evidence and verify the text or typed fact. For an insufficient-evidence status, permit an empty source list and explain what is missing. Reject unavailable document IDs before showing links.'],
  ],
  worked: ['An answer contract', 'Use status values `answered` and `insufficient`, a string `answer`, and an array of string `sourceIds`. An object with status answered and source CAL-17@9 passes shape checks. It fails the evidence check if only CAL-17@2 was returned.'],
  practice: ['A schema-compliant answer quotes a number absent from its source. Which check should fail?', 'The support check should fail. Preserve the source ID and quoted span in an audit record, then return a corrected sourced answer or abstain.'],
  check: ['Where should the app reject a well-formed but inaccessible document ID?', ['In the output length check', 'In the post-parse evidence and access check', 'In the tokenizer’s vocabulary lookup'], 1, 'The application can evaluate membership and access using trusted returned records.'],
  sourceKeys: ['schema', 'hosted', 'risk'],
});

export const context = lesson({
  id: 'context-and-memory',
  intuition: 'The service must fit instructions, past messages, manual excerpts and the new answer into one request budget. Keep decisions the app must remember in its own records.',
  title: 'Context budgets and durable memory',
  summary: 'Reserve space for evidence and output while keeping durable state outside the prompt.',
  outcome: 'Calculate remaining context and choose what can safely be compressed.',
  prerequisites: ['tokens-and-context', 'prompts-and-schemas'],
  concepts: [
    ['Reserve space before selection', math`For a service with one shared window, remaining evidence capacity is $E=\max(0,W-I-H-R)$, where $W$ is the window, $I$ is required instructions and current request, $H$ is selected history, and $R$ is reserved generation. All are token counts. If $I+H+R>W$, reduce optional content or return a bounded failure before sending. Count tool definitions and message framing where the runtime uses them.`],
    ['Store state outside the model', 'Application state records current facts and decisions, such as selected manual revision and pending approval. Conversation history records what was exchanged. Long-lived memory is data intentionally retained and recalled across requests, with access, expiry and correction rules. The inference key/value cache only accelerates computation over a prefix. It cannot be the authority for a past approval.'],
    ['Compress with provenance', 'Summaries can omit exceptions and can accidentally promote a suggestion into a decision. Preserve exact units, dates, source identifiers and approval events in structured fields. Store the original records with access controls so a summary can be rebuilt. Test where evidence appears in the prompt, because some models use information less effectively when it is surrounded by unrelated text.'],
  ],
  lab: 'context-allocation',
  labPrompt: 'Raise history from 512 to 3,584 tokens. Observe evidence capacity and overage with the output reservation held fixed.',
  worked: ['Budget the request', 'At a 4,096-token limit, reserve 384 tokens for the fixed request, 512 for history and 768 for output. The remaining evidence capacity is 2,432 tokens. With 3,584 history tokens, the request is over budget by 640 tokens even before inserting evidence.'],
  practice: ['A summary says an engineer approved publication, but the durable event store has no approval. Should the workflow publish?', 'Keep the workflow at the approval gate. Use a signed or authenticated approval event that identifies the exact proposal and revision. Rebuild the summary from approved events.'],
  check: ['What is evidence capacity with W = 2,000, I = 350, H = 250 and R = 400 tokens?', ['600 tokens', '1,000 tokens', '1,400 tokens'], 1, 'Subtract instructions, history and the output reservation from the shared budget.'],
  sourceKeys: ['context', 'serving', 'temporal'],
});

export const indexes = lesson({
  id: 'retrieval-indexes',
  intuition: 'A long maintenance manual holds the right inspection interval. Cut it into searchable pieces that keep each interval next to the bench name and revision that make it meaningful.',
  title: 'Retrieval-augmented generation and indexing',
  summary: 'Prepare versioned chunks for retrieval and carry their source identity into a prompt.',
  outcome: 'Design chunk boundaries, metadata and access controls for a small manual index.',
  prerequisites: ['context-and-memory'],
  figureAfter: 'Evidence through the pipeline',
  concepts: [
    ['Evidence through the pipeline', 'Retrieval-augmented generation (RAG) retrieves external records and supplies selected excerpts as input when answering. Ingest controlled records, split them into useful chunks, index them, retrieve eligible candidates and supply selected chunks with citations. Re-index new revisions and expire obsolete entries according to the same snapshot policy used by the source store.'],
    ['Chunk for self-contained evidence', 'A chunk is a bounded piece of a document. Preserve section headings, units and relevant table labels. Overlap near boundaries can preserve context at the cost of duplicate tokens. Assign each chunk an immutable source ID, revision and span. Use parent sections when a short matching excerpt depends on surrounding definitions.'],
    ['Index for intended queries', 'A **lexical index** looks for the words or pieces of text in the query. That helps when the query contains an exact part name. An embedding index stores vectors derived from chunks so conceptual queries can retrieve similar descriptions. Approximate nearest-neighbour indexes trade candidate completeness for speed. Apply tenant, revision and permissions filters at the retrieval boundary. Test filtered recall because filtering after a small candidate pool can hide eligible evidence.'],
  ],
  worked: ['Keep the qualifier attached', 'The fictional CAL-17@2 manual says “inspect every 30 days on the North Bench”. Split at section boundaries and carry the bench scope with the interval. Record D1 as the current CAL-17@2 span with the scoped interval. D2 is an overview that points to a bench manual and D3 is an inspection log that also names CAL-17. For “CAL-17 interval”, D1 and D3 are labelled relevant. Keyword matching starts with the literal ID, while the vector index may find the overview by topic. Follow these same records in [Similarity, hybrid search and reranking](#course/generative-ai-agentic-systems/ranking-and-retrieval).'],
  practice: ['A chunk has “30” but its table header says “days” on another page. What changes?', 'Join the relevant header to the chunk or attach its parent section during selection. Version the transformation and retest cases that depend on units.'],
  check: ['Which chunk identity can survive a manual replacement?', ['The current search result rank alone', 'A document title with the model name', 'A stable source ID plus revision and span'], 2, 'A citation can then resolve to the exact evidence version even after re-indexing.'],
  sourceKeys: ['rag', 'context', 'risk'],
});

export const ranking = lesson({
  id: 'ranking-and-retrieval',
  intuition: 'The question contains a part code and a description of the job. A text search may find the exact code and a vector search may find similar descriptions. Compare where each puts the records that answer the question.',
  title: 'Similarity, hybrid search and reranking',
  summary: 'Compare lexical and vector candidates and compute rank-sensitive retrieval metrics.',
  outcome: 'Use separate measures for relevant evidence found and first relevant result position.',
  prerequisites: ['retrieval-indexes'],
  concepts: [
    ['Compare vectors and terms', math`Cosine similarity compares vector direction as $\cos(q,d)=q^\mathsf{T}d/(\|q\|_2\|d\|_2)$, where $q$ and $d$ are query and chunk vectors and the score is unitless. Exclude zero-length vectors because their direction is undefined. Lexical weighting such as Best Matching 25 (BM25) favours query terms by frequency and rarity with length normalisation. The lab uses exact identifier matches and fixed vectors to make the differences inspectable.`],
    ['Track the same query in two lists', `For “CAL-17 interval”, the demo uses query vector (1, 0). Its first coordinate selects the first component of each chunk vector in the dot product. D1 and D3 have length 5; D2 has length 1.

| Chunk | Evidence | Cosine score and dense rank | Exact ID score and lexical rank |
| --- | --- | --- | --- |
| D1 | North Bench manual | 4/5 = 0.8, rank 2 | 1, rank 1 |
| D2 | Generic overview | 1/1 = 1.0, rank 1 | no match, absent |
| D3 | Inspection log | 3/5 = 0.6, rank 3 | 1, rank 2 |

A score describes the method’s comparison. A rank is its position in the sorted list, with this lexical tie ordered by ID. Fusion with c = 60 gives D1 1/62 + 1/61 ≈ 0.03252, D3 1/63 + 1/62 ≈ 0.03200, and D2 1/61 ≈ 0.01639. It ranks D1, D3, D2. See [Retrieval-Augmented Generation, Dense Embeddings, and Evaluation](#course/ai-ml/genai-aa-rag) for deeper study.`],
    ['Fuse ranks, then spend more on shortlisted pairs', math`Reciprocal rank fusion (RRF) assigns each candidate $F(d)=\sum_r (c+\operatorname{rank}_r(d))^{-1}$, summed over lists $r$ containing candidate $d$. Rank starts at one and $c>0$ is a smoothing constant. The score is unitless. A reranker scores query–candidate pairs after retrieval, potentially using a joint model. It can improve an existing candidate order and cannot restore a candidate omitted from the pool.`],
    ['Define the denominator', 'Recall at k counts distinct relevant items found in the top k divided by all labelled relevant items for that query. Hit at k indicates whether at least one relevant item was found. Reciprocal rank is the inverse rank of the first relevant item, or zero on a miss. Mean reciprocal rank averages those values. For unanswerable queries, separately report abstention and false positive rates.'],
  ],
  lab: 'rank-evidence',
  labPrompt: 'For the exact CAL-17 query, compare dense and lexical order. Return to dense and move cutoff from 1 to 2. Read Recall@k and reciprocal rank.',
  worked: ['Several relevant records', 'CAL-17 is covered by D1 and D3. The dense order is D2, D1, D3. At cutoff two, recall is 1/2, hit is 1 and reciprocal rank is 1/2. The three measures answer different questions.'],
  questions: [
    ['In the lesson\'s ranking example, how does retrieval recall change when the cutoff grows from two to three?', 'The cutoff includes the second relevant record, raising recall from 1/2 to 2/2.'],
    ['In the lesson\'s ranking example, the first relevant record stays at rank two when the cutoff grows from two to three. What is reciprocal rank at the new cutoff?', 'It remains 1/2. Reciprocal rank uses the first relevant result, whose position did not change.'],
  ],
  check: ['Three records are relevant and the only relevant hit is at rank two. What is Recall@2?', ['0', '1/3', '1/2'], 1, 'One of three relevant records is found. The reciprocal rank is independently 1/2.'],
  sourceKeys: ['rag', 'rrf'],
});

export const grounding = lesson({
  id: 'grounded-answers',
  intuition: 'A manual says to inspect one bench every 30 days. An answer that says every bench has that interval extends the rule beyond its evidence, even with the correct citation.',
  title: 'Grounded claims and citations',
  summary: 'Check claims against returned evidence and represent missing or conflicting facts explicitly.',
  outcome: 'Decide when to answer, qualify an answer or abstain.',
  prerequisites: ['ranking-and-retrieval', 'prompts-and-schemas'],
  concepts: [
    ['Check claims against source spans', '**Grounding** connects what the model says to evidence it was given. The evidence needs to support the claim with the same scope and conditions. For each material claim, check that the citation resolves to an authorised chunk, and that the relevant span supports the meaning, including units, conditions and date. A link that resolves can still lead to an unrelated or contradictory passage.'],
    ['Resolve versions before generation', 'An index can legitimately hold historical and current records. Use the source-of-truth revision policy to select for the question’s effective date. If policy cannot resolve a contradiction, show the conflict or abstain. Use a direct lookup for exact fields and a draft for explanation when both are useful.'],
    ['Locate the failure', 'First check if the gold passage appeared among candidates. Next check whether selection included it in the model input. Then check how the answer used it. Correct retrieval with an unsupported claim indicates a downstream problem. A missing passage calls for examining ingestion, access, ranking and budgeting before changing the prompt.'],
  ],
  worked: ['A plausible citation can fail', 'The selected record says “30 days at North Bench”. The answer “all benches require inspections every 30 days” cites the right record but broadens the scope. Return the scoped statement and abstain on other benches.'],
  questions: [
    ['A retrieval system finds the relevant item and records Recall@k of 1, but the final answer says evidence is missing. How can context composition cause this outcome?', 'The context builder may drop the relevant item to stay within its input budget. Inspect the exact composed input to see whether the model received it.'],
    ['The final composed input of an assistant contains the relevant evidence, but the answer still says evidence is missing. What failure at generation time could explain it?', 'The model may overlook the passage or respond to a conflicting excerpt. Check how the answer uses the actual passages before treating retrieval recall as the cause.'],
  ],
  check: ['Which answer is supported by “30 days at North Bench” alone?', ['30 days at every bench', '30 days for North Bench', '30 working days at North Bench'], 1, 'The record supports that interval for North Bench and supplies no working-day qualifier.'],
  sourceKeys: ['rag', 'verification', 'context'],
});
