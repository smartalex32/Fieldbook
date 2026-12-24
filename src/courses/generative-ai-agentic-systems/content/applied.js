import { lesson } from './lesson.js';

const math = String.raw;

export const runtimes = lesson({
  id: 'runtime-adapters',
  intuition: 'A travel adapter lets one plug fit the sockets of different countries, and the lamp never has to know. An app can treat model services the same way.\n\nA model on your own computer and a hosted service from a provider accept requests in different formats. Give the rest of the app one format and let a small adapter translate it.',
  title: 'Local and hosted runtime adapters',
  summary: 'Decide where the model may run and keep each provider’s request format behind one interface.',
  outcome: 'Route a request according to data policy, required capabilities and measured performance.',
  prerequisites: ['inference-serving'],
  figureAfter: 'Separate artifacts, engines and servers',
  conceptFigures: {
    'An adapter per boundary': 'adapter-shapes',
    'Route from trusted metadata': ['route-by-data', 'cost-per-task'],
  },
  concepts: [
    ['Separate artifacts, engines and servers', 'Three parts are easy to confuse. A **model file**, for example in the GGUF format, stores the weights and some facts about the model. A **runtime** loads that file and does the calculations. A **model server** gives other programs an address to send requests to, called an application programming interface (API).\n\nBefore you use a model, check that the runtime supports its design, tokenizer, message format and quantisation. Check also where the file came from (its **provenance**) and what the licence allows.\n\nTwo servers can accept requests that look alike and still differ in how they report errors, count tokens or decide when to stop.'],
    ['An adapter per boundary', 'Let the app always send the same list of messages and always receive the same three things: text, usage and errors. Each adapter translates for one service. Keep model names, limits and timeouts in the configuration, not in the code.\n\nThe examples use three adapters: a stand-in with fixed replies that works offline, one for Ollama (a program that runs models on your own computer) and one for the hosted OpenAI Chat service. vLLM, a model server, documents a compatible interface for some clients and options. Treat compatibility as a contract to test for each model and runtime combination.'],
    ['Route from trusted metadata', 'Decide how sensitive the data is before you choose a provider. That label must come from the app or the data source, never from the model. Restricted material stays inside the approved local boundary. Close network paths the local service does not need, and check what it logs and how long it keeps it. A public request may use a hosted provider if the policy allows it.\n\nCount the cost of every attempt, including retries. Suppose the local service costs 24 USD per day, with the hardware price spread over its working life, and completes 600 successful tasks. The average is then 0.04 USD per success. With fewer tasks the same daily cost is shared by fewer successes. Compare with hosted charges over the same task mix, retaining failed and retried work in both totals.'],
  ],
  worked: ['One request, two routes', 'An offline calibrator has the fictional manual indexed locally. Its internal notes take a local route with the network disabled. A synthetic demonstration can opt in to the hosted adapter. If the local route times out for restricted data, return an approved excerpt or pause for review.'],
  practice: ['A provider change preserves the request schema but changes output length and tokenisation. What should be compared?', 'Run the same task set across both providers and compare correctness, how often each declines to answer, usage, cost and latency. Repeat across realistic output lengths. Verify that previously supported schema and stopping behaviour still work.'],
  check: ['A restricted request times out on the approved local model. Which fallback honours the boundary?', ['Send the full prompt to the public adapter', 'Return locally available evidence or decline to answer', 'Let the model decide the request classification'], 1, 'The application chooses routing from trusted policy. A local fallback can preserve the boundary.'],
  sourceKeys: ['ollama', 'hosted', 'vllm', 'gguf', 'risk'],
});

export const prompts = lesson({
  id: 'prompts-and-schemas',
  intuition: 'A form at the post office can be filled in perfectly and still carry the wrong address. The clerk can see at a glance that every box is complete. Whether the address exists needs a different check.\n\nA model’s reply needs the same two checks. Does it have the required fields? And does the record it names actually support the answer?',
  title: 'Prompts and structured answers',
  summary: 'Tell the model exactly what to return, then check the reply before you use it.',
  outcome: 'Distinguish field validation from evidence and policy checks.',
  prerequisites: ['runtime-adapters'],
  figureAfter: 'Write the smallest useful contract',
  conceptFigures: {
    'Validate shape at the boundary': 'reply-outcomes',
    'Validate meaning separately': 'shape-then-evidence',
  },
  concepts: [
    ['Write the smallest useful contract', 'State the task, which evidence may be used, what the output looks like and when to say “I do not know”. Declining to answer is called **abstaining**. Put your own instructions in a separate field from retrieved text and user messages. Add one worked example if the task could be misread.\n\nGive each prompt a version number. When answers get worse, you can then see which change caused it.'],
    ['Validate shape at the boundary', '**JSON** (JavaScript Object Notation) is a common text format for named fields, such as `{"status": "answered"}`. A **JSON Schema** is a list of rules for it: which fields are required, which type each has and which words are allowed.\n\nSome runtimes can steer the model so that its output follows a schema. Still read and validate the reply in your own code.\n\nA refusal, a reply that was cut off, a timeout and a wrong format are different outcomes, so record them separately. You may ask again after a format failure, but only a fixed number of times. After that, use a fixed reply that needs no model.'],
    ['Validate meaning separately', 'The right fields can still hold a wrong claim. If the status is `answered`, require source IDs that were really among the supplied evidence, and compare the claim with that source. If the status is `insufficient`, allow an empty source list and say what is missing. Reject an unknown document ID before you show it as a link.\n\nIn this course a source ID has two parts. CAL-17@2 means record CAL-17, revision 2.'],
  ],
  lab: 'reply-checks',
  labPrompt: 'Find the first check that stops each reply. Which replies are worth asking for again, and which would pass if you checked only the fields? For a badly formed reply, a control for the retries appears.',
  worked: ['An answer contract', 'Use status values `answered` and `insufficient`, a string `answer`, and an array of string `sourceIds`. An object with status answered and source CAL-17@9 passes shape checks. It fails the evidence check if only CAL-17@2 was returned.'],
  practice: ['A schema-compliant answer quotes a number absent from its source. Which check should fail?', 'The support check should fail. Save the source ID and the quoted passage in a log, then return a corrected sourced answer or abstain.'],
  check: ['Where should the app reject a well-formed but inaccessible document ID?', ['In the output length check', 'In the post-parse evidence and access check', 'In the tokenizer’s vocabulary lookup'], 1, 'The application can evaluate membership and access using trusted returned records.'],
  sourceKeys: ['schema', 'hosted', 'risk'],
});

export const context = lesson({
  id: 'context-and-memory',
  intuition: 'A desk has room for only so many papers. You choose what lies on it for this task, and the contract stays in the filing cabinet. Nobody relies on a desk that is cleared every evening to prove what was agreed.\n\nThe context window is the desk. Instructions, past messages, manual excerpts and the new answer have to share it. Decisions that the app must remember belong in its own records.',
  title: 'Context budgets and durable memory',
  summary: 'Reserve space for evidence and output while keeping durable state outside the prompt.',
  outcome: 'Calculate remaining context and choose what can safely be compressed.',
  prerequisites: ['tokens-and-context', 'prompts-and-schemas'],
  figureAfter: 'Reserve space before selection',
  conceptFigures: {
    'Store state outside the model': 'after-a-restart',
    'Compress with provenance': 'summary-loses-detail',
  },
  concepts: [
    ['Reserve space before selection', math`Subtract what is fixed first. What is left is the room for evidence.

For a service with one shared window, that room is $E=\max(0,W-I-H-R)$, where $W$ is the window, $I$ is required instructions and current request, $H$ is selected history, and $R$ is reserved generation. All are token counts.

If $I+H+R>W$, the request is already too long. Shorten the optional parts, or stop with a clear message before sending. Descriptions of tools and markers around messages count too, where the runtime uses them.`],
    ['Store state outside the model', 'Four things are often called “memory”.\n\n- **Application state** holds current facts and decisions, such as the selected manual revision or a pending approval.\n- **Conversation history** holds what was said.\n- **Long-lived memory** is data kept on purpose for later requests. It needs rules for who may read it, when it expires and how to correct it.\n- The **key/value cache** only speeds up the current calculation. It can never prove that something was approved.'],
    ['Compress with provenance', 'A summary saves space, but it can drop an exception or turn a suggestion into a decision. Keep exact units, dates, source IDs and approvals in separate fields. Keep the original records too, with access controls, so that you can rebuild the summary.\n\nThe place of a passage in the prompt can also matter. Some models use a passage less well when it sits in the middle of much unrelated text, so test this with your own model.'],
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
  intuition: 'You would not hand a colleague a whole manual to answer one question. You would mark the right page and make sure the heading is still on it. A scrap that says only “every 30” helps nobody.\n\nAn assistant needs the same preparation. Cut the manual into pieces that can be searched, and keep each interval next to its unit, its bench and its revision.',
  title: 'Retrieval-augmented generation and indexing',
  summary: 'Prepare versioned chunks for retrieval and carry their source identity into a prompt.',
  outcome: 'Design chunk boundaries, metadata and access controls for a small manual index.',
  prerequisites: ['context-and-memory'],
  figureAfter: 'Evidence through the pipeline',
  conceptFigures: {
    'Chunk for self-contained evidence': 'good-and-bad-cut',
    'Index for intended queries': ['two-indexes', 'filter-first'],
  },
  concepts: [
    ['Evidence through the pipeline', '**Retrieval-augmented generation (RAG)** means finding relevant records first and giving selected excerpts to the model together with the question.\n\nPart of the work happens in advance. Read in the controlled records, split them into useful pieces and build an **index**, a structure that makes them quick to search. When a question arrives, find pieces this user may read, choose the best and send them along with their sources.\n\nWhen the manual changes, index the new revision and retire the old one, following the same rules as the original store.'],
    ['Chunk for self-contained evidence', 'A **chunk** is one piece of a document. Keep its section heading, units and table labels with it. Neighbouring chunks can overlap, so that a sentence at the edge is whole in at least one of them. The repeated words cost extra space.\n\nGive every chunk a source ID, a revision and a **span**, the exact place in the document, and never change them. If a short passage depends on the text around it, send the larger section it came from.'],
    ['Index for intended queries', 'A **lexical index** looks for the words or pieces of text in the query. That helps when the query contains an exact part name. A **vector index** stores an embedding for each chunk, so a question can find a passage with a similar meaning and different words. Large vector indexes often use an approximate search. It is faster but can miss a good match.\n\nCheck permissions and revisions as part of the search. If you first take a few top results and filter afterwards, forbidden records can use up all the places and hide the ones the user may read.'],
  ],
  lab: 'cut-the-manual',
  labPrompt: 'The interval sentence starts out split between two chunks. Raise the overlap until one chunk holds all of it, then attach the heading. What does each repair add to the store?',
  worked: ['Keep the qualifier attached', 'The fictional CAL-17@2 manual says “inspect every 30 days on the North Bench”. Split at section boundaries and carry the bench scope with the interval. Record D1 as the current CAL-17@2 span with the scoped interval. D2 is an overview that points to a bench manual and D3 is an inspection log that also names CAL-17. For “CAL-17 interval”, D1 and D3 are labelled relevant. Keyword matching starts with the literal ID, while the vector index may find the overview by topic. Follow these same records in [Similarity, hybrid search and reranking](#course/generative-ai-agentic-systems/ranking-and-retrieval).'],
  practice: ['A chunk has “30” but its table header says “days” on another page. What changes?', 'Join the relevant header to the chunk or attach its parent section during selection. Version the transformation and retest cases that depend on units.'],
  check: ['Which chunk identity can survive a manual replacement?', ['The current search result rank alone', 'A document title with the model name', 'A stable source ID plus revision and span'], 2, 'A citation can then resolve to the exact evidence version even after re-indexing.'],
  sourceKeys: ['rag', 'context', 'risk'],
});

export const ranking = lesson({
  id: 'ranking-and-retrieval',
  intuition: 'Two colleagues search the same shelf. One looks for the exact part code on the label. The other looks for anything about the same subject. Each brings back a pile, and you have to decide which paper to read first.\n\nA question about the bench contains both a code and a description. Compare where each search puts the records that answer it.',
  title: 'Similarity, hybrid search and reranking',
  summary: 'Compare lexical and vector candidates and compute rank-sensitive retrieval metrics.',
  outcome: 'Use separate measures for relevant evidence found and first relevant result position.',
  prerequisites: ['retrieval-indexes'],
  figureAfter: 'Compare vectors and terms',
  conceptFigures: {
    'Track the same query in two lists': 'two-lists',
    'Fuse ranks, then spend more on shortlisted pairs': ['fusion-scores', 'rerank-pool'],
    'Define the denominator': 'recall-and-rank',
  },
  concepts: [
    ['Compare vectors and terms', math`Search by meaning compares the direction of two vectors. **Cosine similarity** is 1 when they point the same way and 0 when they are at a right angle. In symbols, $\cos(q,d)=q^\mathsf{T}d/(\|q\|_2\|d\|_2)$, where $q$ and $d$ are the query and chunk vectors and $\|q\|_2$ is the length of $q$. Leave out vectors of length zero, because they have no direction.

Search by words is called **lexical** search. A common scoring rule, Best Matching 25 (BM25), gives more credit to rare words and to words that occur often in a short text. The lab uses exact codes and fixed vectors, so that you can check every score.`],
    ['Track the same query in two lists', `For the question “CAL-17 interval”, the demo uses the query vector (1, 0). The dot product with it is simply the first number of each chunk vector: 4 for D1, 1 for D2 and 3 for D3. D1 and D3 have length 5, and D2 has length 1. Search by meaning is also called **dense** retrieval.

| Chunk | Evidence | Cosine score and dense rank | Exact ID score and lexical rank |
| --- | --- | --- | --- |
| D1 | North Bench manual | 4/5 = 0.8, rank 2 | 1, rank 1 |
| D2 | Generic overview | 1/1 = 1.0, rank 1 | no match, absent |
| D3 | Inspection log | 3/5 = 0.6, rank 3 | 1, rank 2 |

A score describes the method’s comparison. A rank is its position in the sorted list, with this lexical tie ordered by ID.

The next section explains how to combine the two lists. See [Retrieval-Augmented Generation, Dense Embeddings, and Evaluation](#course/ai-ml/genai-aa-rag) for deeper study.`],
    ['Fuse ranks, then spend more on shortlisted pairs', math`Scores from two methods cannot simply be added, because they use different scales. Places in a list can be compared. **Reciprocal rank fusion (RRF)** gives each candidate $F(d)=\sum_r (c+\operatorname{rank}_r(d))^{-1}$, summed over lists $r$ containing candidate $d$. Rank starts at one and $c>0$ is a constant that keeps first place from dominating.

Take the two lists above with $c = 60$. D1 is second and first, so it scores 1/62 + 1/61 ≈ 0.03252. D3 scores 1/63 + 1/62 ≈ 0.03200. D2 is on one list only and scores 1/61 ≈ 0.01639. The combined order is D1, D3, D2.

A **reranker** then reads the question and each shortlisted candidate together and scores the pair. This is slower, so it is used only on the shortlist. It can improve the order but cannot bring back a candidate that was never on the list.`],
    ['Define the denominator', 'To measure a search, someone first labels which records are relevant to each test question. Then look only at the first k results.\n\n- **Recall at k** is the number of relevant records found, divided by all the relevant records there are.\n- **Hit at k** is 1 if at least one was found.\n- **Reciprocal rank** is 1 divided by the place of the first relevant record, or 0 if there is none. Averaged over many questions it is called mean reciprocal rank.\n\nSome questions have no answer in the records. Count separately how often the system correctly declines and how often it answers anyway.'],
  ],
  lab: 'rank-evidence',
  labPrompt: 'For the CAL-17 question, compare the order by meaning (dense) with the order by exact code (lexical). Return to the order by meaning and move the cutoff from 1 to 2. Read Recall@k and reciprocal rank.',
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
  intuition: 'A footnote looks reassuring, but it proves something only if the page it names says the same thing.\n\nA manual says to inspect one bench every 30 days. An answer that says every bench has that interval extends the rule beyond its evidence, even with the correct citation.',
  title: 'Grounded claims and citations',
  summary: 'Check claims against returned evidence and represent missing or conflicting facts explicitly.',
  outcome: 'Decide when to answer, qualify an answer or abstain.',
  prerequisites: ['ranking-and-retrieval', 'prompts-and-schemas'],
  figureAfter: 'Check claims against source spans',
  conceptFigures: {
    'Resolve versions before generation': 'pick-revision',
    'Locate the failure': 'locate-the-failure',
  },
  concepts: [
    ['Check claims against source spans', '**Grounding** connects what the model says to the evidence it was given. The evidence has to support the claim for the same place and under the same conditions.\n\nCheck two things for every important claim. Does the citation lead to a chunk that this user may read? And do the words there really say this, with the same unit, conditions and date? A working link can still lead to a passage that says something else.'],
    ['Resolve versions before generation', 'An index may hold old and current records side by side, and both can be needed. Use the rules of the official record store to pick the revision that applied on the date the question is about. If the rules cannot settle a contradiction, show both statements or abstain.\n\nWhen a question needs an exact value and an explanation, look up the value directly and let the model draft only the explanation.'],
    ['Locate the failure', 'A test question comes with its **gold passage**, the one that contains the answer. When an answer is wrong, follow that passage. Was it among the search results? Was it included in the text sent to the model? Did the answer use it?\n\nIf the passage was sent and the claim is still unsupported, the problem lies in the writing step. If it is missing, look at the index, the access rules, the ranking and the space budget before you change the prompt.'],
  ],
  lab: 'claim-support',
  labPrompt: 'Start with the claim about every bench and find the part without support. Then compare the other claims and take the evidence away.',
  worked: ['A plausible citation can fail', 'The selected record says “30 days at North Bench”. The answer “all benches require inspections every 30 days” cites the right record but broadens the scope. Return the scoped statement and abstain on other benches.'],
  questions: [
    ['A retrieval system finds the relevant item and records Recall@k of 1, but the final answer says evidence is missing. How can context composition cause this outcome?', 'The context builder may drop the relevant item to stay within its input budget. Inspect the exact composed input to see whether the model received it.'],
    ['The final composed input of an assistant contains the relevant evidence, but the answer still says evidence is missing. What failure at generation time could explain it?', 'The model may overlook the passage or respond to a conflicting excerpt. Check how the answer uses the actual passages before treating retrieval recall as the cause.'],
  ],
  check: ['Which answer is supported by “30 days at North Bench” alone?', ['30 days at every bench', '30 days for North Bench', '30 working days at North Bench'], 1, 'The record supports that interval for North Bench and supplies no working-day qualifier.'],
  sourceKeys: ['rag', 'verification', 'context'],
});
