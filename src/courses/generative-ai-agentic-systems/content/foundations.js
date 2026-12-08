import { lesson } from './lesson.js';

const math = String.raw;

export const models = lesson({
  id: 'generative-models',
  title: 'Choosing what the system should generate',
  summary: 'Choose between record lookup, classification and generation for an engineering task.',
  outcome: 'Match a task and its evidence requirements to an appropriate output mechanism.',
  intuition: 'The fictional North Bench has a controlled manual. An engineer wants the exact inspection interval and a short explanation for a new technician.',
  figureAfter: 'Three ways to answer',
  concepts: [
    ['Three ways to answer', 'A lookup returns a stored value for a key. A discriminative model predicts a fixed target such as a category given an input. A generative model learns a distribution of possible outputs, such as sequences of words or images, and can produce a new sample. A generator may also be prompted to classify, but a fixed classifier or direct lookup can be easier to evaluate.'],
    ['Language models', math`A language model can assign a probability to each possible continuation of a prefix, the sequence already present. An autoregressive model appends one piece at a time and conditions its next prediction on the extended prefix. If the probability of “30” after “inspect every” is 0.6 and the probability of “days” after “inspect every 30” is 0.5, the model assigns the two-piece continuation probability $0.6 \times 0.5 = 0.30$. Both factors are unitless. The second factor depends on the first piece having been chosen. The probabilities reflect patterns learned during training and supplied context.`],
    ['Images and other modalities', 'A modality is a kind of input or output such as text, speech or imagery. A multimodal model processes more than one kind, for example by turning image patches into vectors alongside text. A diffusion model learns to reverse a noise-adding process. At generation time it starts with noise and iteratively denoises, optionally conditioned on text. An inspection image generated this way is a new sample and cannot serve as evidence of the bench condition.'],
  ],
  worked: ['Two deliverables, two checks', 'For the exact interval, return the controlled record and revision. For the explanation, generate a short draft from that record and check that the interval and units match. This keeps the part requiring exactness easy to verify.'],
  questions: [
    ['A support question must be routed to one of four fixed teams. Which method is a suitable starting point for the routing decision?', 'Use a rule or classifier over the fixed set of destinations.'],
    ['A support router has already selected one of four teams. How can an optional generated explanation stay consistent with that routing decision?', 'Generate from the recorded destination and its routing evidence, then check that the explanation agrees with the route.'],
  ],
  check: ['Which component should supply an exact interval stored by record ID?', ['A lookup on the controlled record', 'A classifier trained on nearby records', 'A diffusion model conditioned on the ID'], 0, 'The stored field can be retrieved exactly and its revision can travel with it.'],
  sourceKeys: ['stanford', 'berkeley', 'diffusion'],
});

export const tokens = lesson({
  id: 'tokens-and-context',
  title: 'Tokens, embeddings and context',
  summary: 'Trace text through segmentation and vector representation and count what fits into a model input.',
  outcome: 'Explain why the same text can have different token counts and distinguish IDs from embeddings.',
  prerequisites: ['generative-models'],
  intuition: 'A system accepts “café” and the bench code “CAL-17”. The input meter rises by different amounts for the two strings.',
  concepts: [
    ['From text to IDs', 'A **tokenizer** splits text into pieces called tokens and looks up a number for each piece in its vocabulary. Tokens may be subwords, punctuation, spaces or bytes, depending on the tokenizer. A byte fallback can encode unfamiliar text without assuming one token per character. A production budget should count with the deployed tokenizer and the runtime’s message template.'],
    ['From IDs to vectors', 'An **embedding** represents something as a list of numbers, called a vector. A model typically starts each token with a vector taken from a table it learned during training. The ID itself is a key, so subtracting two IDs says nothing about likeness. A position signal helps the model distinguish sequences with the same tokens in a different order. Later layers can build different contextual representations for the same initial token.'],
    ['Context and output', 'The context window bounds how much sequence the runtime can process together. A request can use space for instructions, messages, document excerpts and a generated continuation. Some interfaces enforce separate limits as well. Count the composed request and reserve room for the answer before allocating optional evidence.'],
  ],
  lab: 'toy-tokenisation',
  labPrompt: 'Select café and switch from vocabulary pieces to UTF-8 bytes. Compare count and IDs.',
  worked: ['One known piece, five bytes', 'The toy vocabulary includes the whole word café. UTF-8 byte mode uses one byte each for c, a and f, and two for é. The same four visible letters occupy five byte tokens in that mode.'],
  practice: ['Why might a text-only count understate a structured chat request?', 'The serving template may add message roles, separators and special tokens. A tool schema or image representation can consume additional input capacity. Count the actual request following the deployed interface.'],
  check: ['What does subtracting two vocabulary IDs measure?', ['Their difference in embedding angle', 'Their difference as integer keys', 'Their number of shared bytes'], 1, 'IDs are lookup keys. Any similarity measure must use an appropriate representation.'],
  sourceKeys: ['stanford', 'attention'],
});

export const attention = lesson({
  id: 'causal-attention',
  title: 'Causal attention in a transformer',
  summary: 'Calculate how one attention head mixes information from allowed positions.',
  outcome: 'Use a causal mask and a softmax to compute a small attention result.',
  prerequisites: ['tokens-and-context'],
  intuition: 'When processing “bench temperature”, the temperature position can draw information from bench. At the earlier position, temperature is still in the future.',
  concepts: [
    ['Queries, keys and values', 'A transformer is a stack of blocks that mix information across positions and transform each position’s representation. In self-attention, the current representation supplies a query, each eligible position supplies a key and a value, and learned projections produce those vectors. A dot product compares query and key. The weights produced from those comparisons mix the values. Multiple heads can learn different comparisons.'],
    ['Make one score from the vectors', 'At position 2 (“temperature”), use query (1, 1). Set the key at position 1 (“bench”) to (2, −2), and the key at position 2 to (√2 ln 3, 0). A dot product multiplies corresponding entries and sums them: the first is 1 × 2 + 1 × (−2) = 0 and the second is √2 ln 3. Divide both by √2 because the vectors have two entries. The scaled scores are 0 and ln 3. Exponentiation undoes the natural logarithm, so exp(0) = 1 and exp(ln 3) = 3. Scaling moderates scores before the exponential; normalisation divides by the sum to get weights. Position 3 is in the future and contributes no exponential to the sum.'],
    ['Mask before normalisation', math`For one head, the score is $s_i=q^\mathsf{T}k_i/\sqrt{d}$ and the output is $y=\sum_i a_i v_i$ with $a_i=\exp(s_i)/\sum_j\exp(s_j)$ over allowed positions. Here $q$ and $k_i$ are the dimensionless query and key vectors, $d$ is their dimension, $s_i$ is a dimensionless score, $a_i$ its unitless weight, and $v_i$ and $y$ are value and output vectors. A causal mask excludes future positions before the denominator is computed. A residual connection carries the original representation forward around each transformation.`],
    ['What a weight expresses', 'The row shows how one head mixed its current value vectors. Position signals influence the comparisons. Other heads, layers and residual paths also shape the final prediction, so one high weight alone cannot establish why the model answered as it did.'],
  ],
  lab: 'attention-row',
  labPrompt: 'Move Query position from 1 to 2. Compare the weight for the second value and the resulting mixture.',
  worked: ['Read one row by hand', 'Scores 0 and ln 3 have exponentials 1 and 3. Normalise by 4 to obtain 0.25 and 0.75. With scalar values 2 and 6, the output is 0.25 × 2 + 0.75 × 6 = 5. A future position contributes zero, regardless of its score. For the full block and prompt processing, see [The Transformer Architecture, Positional Encodings, and KV Caching](#course/ai-ml/genai-tf-arch).'],
  practice: ['At position 2 of “pump pressure today”, use query (0, 1), keys (1, √2 ln 2) and (2, 0), and values 9 and 3. Position 3 has value 100. What is the weighted result?', 'The first two dot products are √2 ln 2 and 0, so the scaled scores are ln 2 and 0. Their exponentials are 2 and 1, giving weights 2/3 and 1/3. The future token has weight 0. The result is (2/3) × 9 + (1/3) × 3 = 7.'],
  check: ['Which row satisfies a causal mask at position 1 of a three-token prefix?', ['Weights 0.2, 0.3, 0.5', 'Weights 0.5, 0.5, 0', 'Weights 1, 0, 0'], 2, 'Only position 1 is allowed, and the eligible weights sum to one.'],
  sourceKeys: ['attention'],
});

export const sampling = lesson({
  id: 'sampling-and-reasoning',
  title: 'Sampling and checking a continuation',
  summary: 'Control variation in next-token sampling and verify an answer with independent evidence.',
  outcome: 'Predict how temperature, top-k and top-p alter the eligible continuation set.',
  prerequisites: ['causal-attention'],
  intuition: 'A draft can start with “Inspect”, “Check” or “Review”. Repeating the same request can change the first word.',
  concepts: [
    ['Scores become probabilities', math`A **logit** is a score the model gives a possible next token. The sampler turns all the scores into probabilities that add to one. At temperature $\tau>0$, a sampler assigns $p_i=\exp(z_i/\tau)/\sum_j\exp(z_j/\tau)$. Here $z_i$ is a unitless logit, $\tau$ is a positive unitless scale and $p_i$ is a probability. A smaller temperature sharpens unequal scores. Greedy decoding chooses a highest-scoring token under a tie rule. A sampling draw chooses from the distribution.`],
    ['Cut the tail', 'Top-k keeps the k highest-scoring candidates. Top-p, also called nucleus sampling, keeps the smallest sorted prefix whose cumulative probability reaches p. Both renormalise the remaining mass. Here the order is temperature, top-k, then top-p. Record the implementation order and tie rule when comparing deployments.'],
    ['Reasoning requires a check', 'A system can devote extra inference to candidate generation, checking intermediate outputs or observing results from a tool. Some models are trained to improve multi-step task performance. A fluent rationale can still contain a mistake. Prefer a check outside the completion, such as comparing a quoted interval with the controlled record or evaluating an arithmetic result independently.'],
  ],
  lab: 'next-token',
  labPrompt: 'Set nucleus threshold to 0.8 and compare candidate weights with the unfiltered row. Change the fixed draw to explore selection.',
  worked: ['Remove one candidate', 'At temperature 1 the toy logits ln 6, ln 3 and ln 1 yield 0.6, 0.3 and 0.1. A nucleus threshold of 0.8 takes the first two with mass 0.9. Their new probabilities are 2/3 and 1/3.'],
  practice: ['What happens if k is 1, temperature is doubled and the highest logit is unique?', 'Top-k keeps the same single winner because scaling positive temperatures keeps rank order. The remaining candidate has probability 1. The correctness of that token still depends on the task.'],
  check: ['What does top-p of 0.8 constrain?', ['The minimum mass of the kept sorted prefix', 'The number of candidates kept in every context', 'The chance that the generated statement is true'], 0, 'Top-p is defined by cumulative model probability and the count varies with the distribution.'],
  sourceKeys: ['sampling', 'react', 'stanford'],
});

export const weights = lesson({
  id: 'weights-and-training',
  intuition: 'An inspection manual changes from one revision to the next. Updating the manual supplied with a request changes what the model sees. Training changes the values the model carries into every request.',
  title: 'Weights, training and adaptation',
  summary: 'Distinguish the learned model from data supplied at request time and estimate resident weight bytes.',
  outcome: 'Choose a lifecycle intervention and calculate an idealised weight footprint.',
  prerequisites: ['sampling-and-reasoning'],
  concepts: [
    ['Training and inference', 'Weights are numerical parameters learned during training. Pretraining can fit a next-token objective across a corpus. Supervised fine-tuning fits examples of desired behaviour. Preference or reinforcement stages can target selected behavioural objectives. Inference uses the resulting artifact to answer a request. A new prompt or manual supplied at inference leaves the installed weights unchanged.'],
    ['Watch a weight change the loss', 'A toy predictor multiplies input 2 by a weight w. Its target is 6. At w = 2 it predicts 4, so squared error (6 − 4)² is 4. At w = 2.5 it predicts 5 and loss falls to 1 for that training case. The loss measures the prediction against a training target. Changing the weight changes the predictor for every subsequent input, so check unseen cases before keeping the change.'],
    ['Read rank as independent directions', 'A matrix with columns (1, 2) and (3, 6) has rank one: the second column is three times the first. It can be written as the column (1, 2) times the row (1, 3). An adapter can learn similarly factored changes with fewer parameters than a general matrix update.'],
    ['Dense and expert computation', 'A dense feed-forward block uses the same learned matrices for each token. A mixture-of-experts block has several expert sub-networks and a router that selects a subset per token. Active parameters describe work selected for that token. Total parameters still matter to storage, placement and movement across devices. Shared layers also have weights.'],
    ['Adapters and precision', math`Parameter-efficient fine-tuning (PEFT) updates a small fraction of the system’s parameters. Low-rank adaptation (LoRA) freezes a base matrix and learns an update factored into two smaller matrices. Quantisation represents numbers at lower precision, sometimes with block scales and mixed precision. For $N$ weights stored at $b$ bits each, the ideal storage is $Nb/8$ bytes. $N$ is a count and $b$ is bits per weight. Include scale metadata, tensor alignment and runtime memory when sizing a real deployment.`],
  ],
  worked: ['Size a fictional checkpoint', 'Four billion parameters at 4 bits per parameter require 16 billion bits, or 2 billion bytes (2 GB) of ideal weight storage. At 16 bits they use 8 GB. Execution speed depends on operators, conversions, bandwidth and workload.'],
  practice: ['The calibration manual changes each week and response formatting is already adequate. Which layer should change first?', 'Update the versioned evidence store and rerun the evaluation cases. Updating weights each week would complicate provenance and recovery without addressing the need to cite the actual manual version.'],
  check: ['Which quantity should size accelerator storage for a mixture-of-experts checkpoint placed entirely on one accelerator?', ['Only the experts active on one token', 'All resident weights and runtime overhead', 'Only the router and its token probabilities'], 1, 'Expert sparsity affects per-token work. All resident weights still occupy storage.'],
  sourceKeys: ['stanford', 'moe', 'lora', 'gguf'],
});

export const cache = lesson({
  id: 'kv-cache',
  intuition: 'A model generates an answer one token at a time. It saves some calculations from earlier tokens to reuse them. Longer requests and more simultaneous answers make that saved data grow.',
  title: 'Key/value cache and memory sizing',
  summary: 'Calculate how live sequence length and concurrency change serving memory.',
  outcome: 'Estimate cache bytes separately from quantised weight storage.',
  prerequisites: ['causal-attention', 'weights-and-training'],
  concepts: [
    ['Prefill and decode', '**Prefill** processes the prompt you send. **Decode** adds the answer one token at a time. In a causal transformer, past key and value vectors are reusable because adding a future token does not change what earlier positions could attend to. A key/value (KV) cache stores those vectors per layer to avoid recomputing them. This runtime state differs from a stored chat history.'],
    ['Count the tensors', math`For equal-length independent sequences, $M_{KV}=2L H_{KV}dSTb_{KV}$ bytes, with $L$ layers, $H_{KV}$ key/value heads, $d$ scalars per head, $S$ simultaneous sequences, $T$ live tokens per sequence, and $b_{KV}$ bytes per cached scalar. The leading 2 counts key and value. For unequal lengths use the sum of live tokens in place of $ST$. Grouped-query attention shares key/value heads among several query heads. Use the actual key/value head count.`],
    ['Fit the whole deployment', 'Add weights, cache and a headroom allowance for temporary buffers, allocator overhead and other processes. Cache blocks can round allocations up. Shared prefixes and sliding windows can change the accounting. Weight-only quantisation leaves cache bytes as shown when cache precision is unchanged.'],
  ],
  applications: 'In vLLM v0.22.0, --kv-cache-memory-bytes sets the key/value allocation budget per GPU, --block-size counts tokens, --kv-cache-dtype selects cached values’ representation and --quantization controls weight quantisation. Check which precisions the model and backend support. Measure actual allocation, throughput and output quality on the target runtime.',
  lab: 'inference-memory',
  labPrompt: 'At 4,096 live tokens increase simultaneous sequences from 1 to 2. Compare the key/value cache with ideal weight storage.',
  worked: ['Use binary memory units', 'At 24 layers, 8 key/value heads, 128 scalars per head and 2 bytes per scalar, each live token adds 98,304 bytes or 96 KiB. At 4,096 tokens, one sequence uses 402,653,184 bytes or 384 MiB. Two use 768 MiB before allocator effects.'],
  practice: ['What is the ideal cache per sequence if the key/value head count halves?', 'All other quantities held fixed, the cache halves from 384 to 192 MiB. The query head count by itself does not determine the cache footprint.'],
  check: ['Which change doubles the ideal cache at fixed precision?', ['Doubling weight bit width', 'Doubling the number of live tokens', 'Doubling the installed disk capacity'], 1, 'There is one key/value allocation per live token under the stated model.'],
  sourceKeys: ['vllmCache', 'attention', 'gqa', 'serving'],
});

export const serving = lesson({
  id: 'inference-serving',
  intuition: 'A technician waits for an answer to start, then reads it as it arrives. A slow first word and long gaps through the answer come from different parts of the service.',
  title: 'Serving latency and hardware',
  summary: 'Track time to first token, decode gaps and useful throughput across a serving system.',
  outcome: 'Interpret measurements under concurrent load and identify the next benchmark to run.',
  prerequisites: ['kv-cache'],
  figureAfter: 'Measure the serving timeline',
  concepts: [
    ['Measure the serving timeline', 'Time to first token (TTFT) runs from the client’s request start to its first output token. It can include network, queue and prefill. Time per output token after the first is measured from decode gaps. Throughput is completed work per unit time, for example generated tokens per second across all requests. Track latency percentiles and throughput together under a declared input and output length mix.'],
    ['Scheduling and hardware', 'Batching combines work from many requests. Continuous batching can admit or retire requests at decode steps, improving utilisation when lengths vary. Oversubscription can increase queue time or cache pressure. A central processing unit (CPU) may offer enough system memory for a modest offline workload. A graphics processing unit (GPU) can provide parallel arithmetic and high bandwidth. Unified memory can reduce explicit copies on some systems, while capacity and bandwidth remain shared constraints. Measure on the chosen machine.'],
    ['Diagnose the bottleneck', 'Prefill often has more parallel work than single-sequence decode. Decode can be limited by moving weights and cached vectors each step. Under the simplified assumption of fetching 2 GB of weights once per step from a store providing 100 GB/s, weight transfer alone takes 0.02 s per step. Tensor sharding adds communication and kernel choices affect utilisation. Measure queue, memory pressure and decode gaps before buying more compute.'],
  ],
  worked: ['Count gaps after the first token', 'If a request’s first token arrives at 0.18 s and its four subsequent gaps are each 0.05 s, the fifth and final token arrives at 0.38 s. Report 0.18 s TTFT and 0.05 s per subsequent token.'],
  practice: ['Aggregate output tokens per second rise under batching while p95 TTFT worsens. Is this possible?', 'Yes. Requests can spend longer waiting before service even as batching produces more output per second across the population. Compare both against the intended workload and latency limit.'],
  check: ['Which measurement includes waiting in the queue for a streaming request?', ['The installed weight size', 'The guarded decode step count', 'Client time to first token'], 2, 'The first client-visible token follows queueing and the initial processing.'],
  sourceKeys: ['stanford', 'serving', 'vllm'],
});
