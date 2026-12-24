import { lesson } from './lesson.js';

const math = String.raw;

export const models = lesson({
  id: 'generative-models',
  title: 'Choosing what the system should generate',
  summary: 'Decide whether a task needs a stored fact, a label from a fixed list or newly written text.',
  outcome: 'Match a task and its evidence requirements to an appropriate output mechanism.',
  intuition: 'Ask a librarian for one exact sentence and they fetch the page. Ask where a book belongs and they pick a shelf. Ask for a short introduction to the subject and they write something new. Software can do all three jobs, and each needs a different check.\n\nThis course follows one small example. The North Bench is a fictional test bench in a workshop. Its **controlled manual**, the one official version, says how often to inspect it. An engineer wants that exact interval, plus a short explanation for a new technician.',
  figureAfter: 'Three ways to answer',
  conceptFigures: {
    'Language models': ['next-piece-odds', 'feed-back'],
    'Images and other modalities': 'denoising',
  },
  concepts: [
    ['Three ways to answer', 'A **lookup** returns a stored value for a key, such as the interval stored under CAL-17. A **classifier** predicts one entry from a fixed list. It is the most common kind of **discriminative model**, a model that predicts a set target from an input.\n\nA **generative model** learns which outputs are likely, such as which words tend to follow each other, and can produce a new one. That new output is called a **sample**. You can also ask a generator to classify, but a fixed classifier or a direct lookup can be easier to check.'],
    ['Language models', math`A language model starts from a **prefix**, the text already present, and gives each possible continuation a probability. An **autoregressive** model adds one piece at a time, then predicts again from the longer prefix.

If the probability of “30” after “inspect every” is 0.6 and the probability of “days” after “inspect every 30” is 0.5, the model assigns the two-piece continuation probability $0.6 \times 0.5 = 0.30$. The second factor applies only once the first piece has been chosen.

The probabilities reflect patterns learned during training and supplied context.`],
    ['Images and other modalities', 'A **modality** is a kind of input or output such as text, speech or pictures. A multimodal model handles more than one kind, for example by turning small patches of an image into lists of numbers that it processes together with text.\n\nA **diffusion model** is trained on images to which noise was added, and learns to undo the noise. To generate, it starts with pure noise and cleans it up step by step. A text description can guide each step.\n\nAn inspection image generated this way is a new sample and cannot serve as evidence of the bench condition.'],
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
  summary: 'Follow text as it is cut into pieces and turned into numbers, then count what fits into a model input.',
  outcome: 'Explain why the same text can have different token counts and distinguish IDs from embeddings.',
  prerequisites: ['generative-models'],
  intuition: 'Think of a printer with a tray of ready-made word blocks and a box of single letters. A common word needs one block. A rare word has to be spelled out and uses many. A model reads text in a similar way, and you pay for the number of blocks, not the number of words.\n\nThe system accepts “café” and the bench code “CAL-17”. The two can use up different amounts of the input allowance.',
  figureAfter: 'From text to IDs',
  conceptFigures: {
    'From IDs to vectors': 'id-to-vector',
    'Context and output': 'context-window',
  },
  concepts: [
    ['From text to IDs', 'A **tokenizer** splits text into pieces called tokens and looks up a number for each piece in its vocabulary, the fixed list of pieces it knows. That number is the token’s **ID**. Tokens may be whole words, parts of words, punctuation, spaces or bytes, depending on the tokenizer.\n\nA **byte** is a number from 0 to 255. Computers store text as bytes under a common scheme called UTF-8, in which plain letters use one byte and é uses two. Falling back to bytes lets a tokenizer handle any text, even a word it has never seen.\n\nThe **runtime**, the software that runs the model, may add its own markers around each message. To budget for a real system, count with its own tokenizer and message format.'],
    ['From IDs to vectors', 'An **embedding** represents something as a list of numbers, called a vector. A model typically starts each token with a vector taken from a table it learned during training. The ID only says which row to read, like a page number, so subtracting two IDs says nothing about how alike the tokens are.\n\n“Bench tests gauge” and “gauge tests bench” use the same tokens. A position signal tells the model where each token stands, so it can treat them differently. Models work in steps called **layers**. Later layers adjust the numbers to suit the surrounding text, so the same token can end up with a different vector in another sentence.'],
    ['Context and output', 'The **context window** is the largest number of tokens the model can handle at once. Instructions, messages, document excerpts and the answer all take space in it. Some services set separate limits as well. Count the whole request and reserve room for the answer before you add optional excerpts.'],
  ],
  lab: 'toy-tokenisation',
  labPrompt: 'Select café and switch from “Known pieces first” to “Bytes only”. Compare count and IDs.',
  worked: ['One known piece, five bytes', 'The toy vocabulary includes the whole word café. UTF-8 byte mode uses one byte each for c, a and f, and two for é. The same four visible letters occupy five byte tokens in that mode.'],
  practice: ['Why might a text-only count understate a structured chat request?', 'The serving template may add message roles, separators and special tokens. Descriptions of tools and any images take up space too. Count the actual request following the deployed interface.'],
  check: ['What does subtracting two vocabulary IDs measure?', ['Their difference in embedding angle', 'Their difference as integer keys', 'Their number of shared bytes'], 1, 'IDs are lookup keys. Any similarity measure must use an appropriate representation.'],
  sourceKeys: ['stanford', 'attention'],
});

export const attention = lesson({
  id: 'causal-attention',
  title: 'Causal attention in a transformer',
  summary: 'See how a model lets each word draw on the words before it, and work out one small case by hand.',
  outcome: 'Use a causal mask and a softmax to compute a small attention result.',
  prerequisites: ['tokens-and-context'],
  intuition: 'In a meeting you listen more closely to the people whose remarks matter for your own question, and you cannot quote something nobody has said yet. Attention gives each word a similar rule.\n\nIn “bench temperature today”, the word “temperature” can draw on “bench”. At “bench”, the word “temperature” still lies in the future.',
  figureAfter: 'Queries, keys and values',
  conceptFigures: {
    'Make one score from the vectors': 'dot-products',
    'Mask before normalisation': 'mask-then-share',
    'What a weight expresses': 'heads-and-bypass',
  },
  concepts: [
    ['Queries, keys and values', 'A **transformer** is a stack of blocks. Each block lets the positions in the text exchange information and then updates the vector held at each position.\n\nThe exchange is called **self-attention**. The current position supplies a **query**, which says what it is looking for. Each position it may read supplies a **key**, which says what it has to offer, and a **value**, the content it passes on. All three are vectors that the model calculates with numbers learned in training.\n\nEach key is compared with the query. A close match gives that position a large weight, which here means a share of the result. The values are then mixed according to those shares. One such comparison is called a **head**, and a block usually has several.'],
    ['Make one score from the vectors', 'A **dot product** multiplies matching entries of two vectors and adds the results. It is large when the vectors point the same way.\n\nAt position 2 (“temperature”), use the query (1, 1). The key at position 1 (“bench”) is (2, −2). The key at position 2 is (√2 ln 3, 0), about (1.55, 0). The numbers are chosen to make the result come out neatly. The first dot product is 1 × 2 + 1 × (−2) = 0. The second is √2 ln 3.\n\nDivide both by √2, because the vectors have two entries. This keeps scores from growing just because vectors are long. The scaled scores are 0 and ln 3, about 1.10.\n\nNow turn the scores into shares. The exponential exp(x) makes every score positive, and it undoes the natural logarithm: exp(0) = 1 and exp(ln 3) = 3. Dividing each by the total, 4, gives 0.25 and 0.75. This recipe, exponentials divided by their sum, is called a **softmax**. Position 3 lies in the future and adds nothing to the total.'],
    ['Mask before normalisation', math`The **causal mask** removes future positions before the total is worked out. Hiding them afterwards would leave shares that no longer add up to one.

In symbols, the score for one head is $s_i=q^\mathsf{T}k_i/\sqrt{d}$ and the output is $y=\sum_i a_i v_i$ with $a_i=\exp(s_i)/\sum_j\exp(s_j)$ over allowed positions. Here $q$ and $k_i$ are the query and key vectors, $q^\mathsf{T}k_i$ is their dot product, $d$ is how many entries each has, $s_i$ is a score, $a_i$ is its weight, and $v_i$ and $y$ are the value and output vectors. None of them has a unit.`],
    ['What a weight expresses', 'The weights at one position show how one head mixed its values. They are only part of the calculation. Other heads and layers make their own mixtures. The original vector also travels around each step and is added back in, a path called a **residual connection**.\n\nAll of these shape the final prediction, so one high weight cannot prove why the model answered as it did.'],
  ],
  lab: 'attention-row',
  labPrompt: 'Move Query position from 1 to 2. Compare the weight for the second value and the resulting mixture. Then stay at position 2, switch the mask off and see what leaks in from “today”.',
  worked: ['Read one row by hand', 'Scores 0 and ln 3 have exponentials 1 and 3. Normalise by 4 to obtain 0.25 and 0.75. With the single numbers 2 and 6 as values, the output is 0.25 × 2 + 0.75 × 6 = 5. A future position contributes zero, regardless of its score. For the full block and prompt processing, see [The Transformer Architecture, Positional Encodings, and KV Caching](#course/ai-ml/genai-tf-arch).'],
  practice: ['At position 2 of “pump pressure today”, use query (0, 1), keys (1, √2 ln 2) and (2, 0), and values 9 and 3. Position 3 has value 100. What is the weighted result?', 'The first two dot products are √2 ln 2 and 0, so the scaled scores are ln 2 and 0. Their exponentials are 2 and 1, giving weights 2/3 and 1/3. The future token has weight 0. The result is (2/3) × 9 + (1/3) × 3 = 7.'],
  check: ['Which row satisfies a causal mask at position 1 of a three-token prefix?', ['Weights 0.2, 0.3, 0.5', 'Weights 0.5, 0.5, 0', 'Weights 1, 0, 0'], 2, 'Only position 1 is allowed, and the eligible weights sum to one.'],
  sourceKeys: ['attention'],
});

export const sampling = lesson({
  id: 'sampling-and-reasoning',
  title: 'Sampling and checking a continuation',
  summary: 'Control how much the next token can vary, and check the answer against something outside the model.',
  outcome: 'Predict how temperature, top-k and top-p alter the eligible continuation set.',
  prerequisites: ['causal-attention'],
  intuition: 'Picture a spinning wheel with a slice for each possible next word. Likely words get wide slices. You can change how wide the slices are, or remove the narrow ones, before you spin.\n\nA draft can start with “Inspect”, “Check” or “Review”. Because of the spin, the same request can begin with a different word the next time.',
  figureAfter: 'Scores become probabilities',
  conceptFigures: {
    'Cut the tail': 'cut-and-rescale',
    'Reasoning requires a check': 'check-outside',
  },
  concepts: [
    ['Scores become probabilities', math`A **logit** is a score the model gives a possible next token. The **sampler** is the step that picks the next token. It first turns all the scores into probabilities that add to one, with the same softmax recipe as in attention.

A setting called **temperature** stretches or squeezes the scores first. At temperature $\tau>0$ the probability is $p_i=\exp(z_i/\tau)/\sum_j\exp(z_j/\tau)$. Here $z_i$ is a logit, $\tau$ is a positive number without a unit and $p_i$ is a probability. A smaller temperature gives the favourite an even larger share.

**Greedy decoding** always takes the highest score. **Sampling** makes a random draw, so likely tokens come up more often.`],
    ['Cut the tail', 'The long tail of unlikely tokens can still be drawn now and then. Two rules cut it off. **Top-k** keeps the k highest-scoring candidates. **Top-p**, also called nucleus sampling, goes down the list from the most likely candidate and stops as soon as the running total reaches p.\n\nAfter each cut, the remaining probabilities are scaled up so that they add to one again. This is called renormalising. Here the order is temperature, top-k, then top-p. Systems differ in this order and in how they break ties, so record both when you compare two of them.'],
    ['Reasoning requires a check', 'A system can spend extra computing time on a hard question. It can write several candidates, check its steps or use the result of a tool. Some models are trained to work through tasks in several steps.\n\nA smooth explanation can still contain a mistake. Prefer a check that does not come from the model’s own text, such as comparing a quoted interval with the controlled record or evaluating an arithmetic result independently.'],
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
  intuition: 'A student who has studied for years answers from memory. Hand them a new manual and they can use it at once, but their years of study have not changed. A model works in a similar way. Training shapes what it carries into every request. A document in the request only changes what it can see this time.\n\nThe inspection manual is revised from time to time. Decide which of the two should change when it is.',
  title: 'Weights, training and adaptation',
  summary: 'Separate what a model learned from what you supply with a request, and estimate how much memory its weights need.',
  outcome: 'Decide whether to change the training, the prompt or the supplied data, and calculate how many bytes the weights need.',
  prerequisites: ['sampling-and-reasoning'],
  figureAfter: 'Training and inference',
  conceptFigures: {
    'Watch a weight change the loss': 'loss-curve',
    'Read rank as independent directions': 'rank-one',
    'Dense and expert computation': 'dense-and-experts',
    'Adapters and precision': ['adapter-update', 'precision-storage'],
  },
  concepts: [
    ['Training and inference', '**Weights** are the numbers a model learns during training. They are also called parameters. (An attention weight, by contrast, is worked out afresh for each request.)\n\nTraining usually has stages. **Pretraining** teaches the model to predict the next token across a large collection of text, called a corpus. **Fine-tuning** continues with examples of the behaviour you want. Further stages can reward answers that people prefer or that pass a test.\n\n**Inference** means using the finished model to answer a request. A new prompt or manual supplied at that point leaves the weights unchanged.'],
    ['Watch a weight change the loss', 'The **loss** measures how far a prediction is from its target. Take a tiny predictor that multiplies its input by one weight, w. For input 2 the target is 6. At w = 2 it predicts 4, so the squared error (6 − 4)² is 4. At w = 2.5 it predicts 5, and the loss falls to 1.\n\nTraining finds such changes step by step. It looks at the slope of the loss, meaning which direction leads down and how steeply, and moves the weight a little that way. The **step size** sets how far.\n\nA changed weight affects every later input. An improvement on the training case can make other cases worse, so check cases the training never saw before you keep the change.'],
    ['Read rank as independent directions', 'Models keep their weights in large tables called matrices. Some tables contain less information than their size suggests. In a matrix with columns (1, 2) and (3, 6), the second column is just three times the first. One column and one row, (1, 2) and (1, 3), are enough to rebuild all of it. Such a matrix has **rank** one.\n\nA change to a large matrix can be learned in this compact form, with far fewer numbers than the full table. The section on adapters below uses this idea.'],
    ['Dense and expert computation', 'After attention, each transformer block processes every position on its own in a feed-forward part. In a **dense** model, this part uses all of its weights for every token.\n\nA **mixture-of-experts** model has several smaller parts, called experts, and a router that picks one or a few of them for each token. The **active** parameters are those that work on a token. The **total** still has to be stored and moved between devices, and layers shared by all tokens have weights as well.'],
    ['Adapters and precision', math`Parameter-efficient fine-tuning (PEFT) trains only a small number of parameters. **Low-rank adaptation (LoRA)** is a common form. It freezes the original matrix and learns a compact change, stored as two smaller matrices.

**Quantisation** stores each number with fewer bits, much like rounding prices to whole pounds. The file shrinks and the numbers get coarser, so test the answers again afterwards.

For $N$ weights stored at $b$ bits each, the ideal storage is $Nb/8$ bytes, because one byte has 8 bits. Real files are somewhat larger. They also hold scaling factors and padding, and the running model needs working memory.`],
  ],
  lab: 'fit-one-weight',
  labPrompt: 'Take one training step and compare the two errors. Take more steps and watch the case that training never sees. Then start again with the large step size.',
  worked: ['Size an invented model file', 'Four billion parameters at 4 bits per parameter require 16 billion bits, or 2 billion bytes (2 GB) of ideal weight storage. At 16 bits they use 8 GB. Execution speed depends on operators, conversions, bandwidth and workload.'],
  practice: ['The calibration manual changes each week and response formatting is already adequate. Which layer should change first?', 'Update the versioned evidence store and rerun the evaluation cases. Updating weights each week would make it harder to trace an answer to its manual or to undo a mistake, without addressing the need to cite the actual manual version.'],
  check: ['A mixture-of-experts model is loaded entirely onto one processor. Which quantity decides how much memory it needs?', ['Only the experts active on one token', 'All resident weights and runtime overhead', 'Only the router and its token probabilities'], 1, 'Expert sparsity affects per-token work. All resident weights still occupy storage.'],
  sourceKeys: ['stanford', 'moe', 'lora', 'gguf'],
});

export const cache = lesson({
  id: 'kv-cache',
  intuition: 'Someone who takes notes during a long meeting does not have to replay it before each reply. But the notes fill more pages as the meeting goes on, and ten meetings need ten notebooks.\n\nA model writes an answer one token at a time and keeps notes on the earlier tokens in the same way. Longer requests and more answers at once make those notes grow.',
  title: 'Key/value cache and memory sizing',
  summary: 'Calculate how live sequence length and concurrency change serving memory.',
  outcome: 'Estimate cache bytes separately from quantised weight storage.',
  prerequisites: ['causal-attention', 'weights-and-training'],
  figureAfter: 'Prefill and decode',
  conceptFigures: {
    'Count the tensors': ['cache-tensor', 'shared-heads'],
    'Fit the whole deployment': 'memory-fit',
  },
  concepts: [
    ['Prefill and decode', '**Prefill** processes the prompt you send. **Decode** adds the answer one token at a time.\n\nWith a causal mask, an earlier position never looks at a later one. Its keys and values therefore stay the same when a new token arrives, and they can be used again. The **key/value (KV) cache** stores them for each layer. It is temporary working data in the processor’s memory and is not the same as a saved chat history.'],
    ['Count the tensors', math`A **tensor** is a grid of numbers, such as a list or a table. Each token leaves one key and one value in every layer and every head. Multiply all of these counts by the size of one stored number, then by the number of tokens and of answers in progress. Each request with its answer so far is called a **sequence**.

For independent sequences of equal length, $M_{KV}=2L H_{KV}dSTb_{KV}$ bytes, with $L$ layers, $H_{KV}$ key/value heads, $d$ numbers (scalars) per head, $S$ simultaneous sequences, $T$ live tokens per sequence, and $b_{KV}$ bytes per cached number. The leading 2 counts key and value. For unequal lengths, use the total number of live tokens in place of $ST$.

Some models use **grouped-query attention**, in which several query heads share one set of keys and values. Count the key/value heads, not the query heads.`],
    ['Fit the whole deployment', 'Add the weights, the cache and some spare memory for temporary work and other programs. Memory is often handed out in blocks, which rounds the cache up. Requests that begin with the same text can sometimes share part of a cache, and some models keep only the most recent tokens.\n\nQuantising the weights makes the weights smaller. It does not shrink the cache, unless you also store the cache at a lower precision.'],
  ],
  applications: 'vLLM is a program that serves models. In version 0.22.0, --kv-cache-memory-bytes sets the key/value memory for each graphics processor (GPU), --block-size counts tokens, --kv-cache-dtype selects cached values’ representation and --quantization controls weight quantisation. Check which precisions the model and backend support. Measure actual allocation, throughput and output quality on the target runtime.',
  lab: 'inference-memory',
  labPrompt: 'At 4,096 live tokens increase simultaneous sequences from 1 to 2. Compare the key/value cache with ideal weight storage.',
  worked: ['Use binary memory units', 'Memory is often counted in steps of 1,024. One KiB is 1,024 bytes and one MiB is 1,024 KiB.\n\nAt 24 layers, 8 key/value heads, 128 numbers per head and 2 bytes per number, each live token adds 98,304 bytes or 96 KiB. At 4,096 tokens, one sequence uses 402,653,184 bytes or 384 MiB. Two use 768 MiB before any rounding to whole memory blocks.'],
  practice: ['What is the ideal cache per sequence if the key/value head count halves?', 'All other quantities held fixed, the cache halves from 384 to 192 MiB. The query head count by itself does not determine the cache footprint.'],
  check: ['Which change doubles the ideal cache at fixed precision?', ['Doubling weight bit width', 'Doubling the number of live tokens', 'Doubling the installed disk capacity'], 1, 'There is one key/value allocation per live token under the stated model.'],
  sourceKeys: ['vllmCache', 'attention', 'gqa', 'serving'],
});

export const serving = lesson({
  id: 'inference-serving',
  intuition: 'In a café you wait in the queue, then for the kitchen, and then the dishes arrive one by one. A slow first dish and long pauses between dishes have different causes.\n\nA technician waits for an answer to start, then reads it as it arrives. The slow first word and the gaps after it also come from different parts of the service.',
  title: 'Serving latency and hardware',
  summary: 'Track time to first token, decode gaps and useful throughput across a serving system.',
  outcome: 'Interpret measurements under concurrent load and identify the next benchmark to run.',
  prerequisites: ['kv-cache'],
  figureAfter: 'Measure the serving timeline',
  conceptFigures: {
    'Scheduling and hardware': 'batching-two-ways',
    'Diagnose the bottleneck': ['one-load', 'weight-transfer'],
  },
  concepts: [
    ['Measure the serving timeline', '**Time to first token (TTFT)** runs from sending the request to receiving the first token. It covers the network, the queue and prefill. After that, measure the gaps between tokens.\n\n**Throughput** is the work finished per second, for example tokens generated for all users together. **Latency** is how long one user waits.\n\nAn average hides the unlucky users. The 95th percentile, written p95, is the time within which 95 of 100 requests finish. Report latency percentiles and throughput together, and say how long the test questions and answers were.'],
    ['Scheduling and hardware', '**Batching** processes several requests in one pass, much like filling a bus. If the whole batch has to finish before the next one starts, short requests leave empty seats. **Continuous batching** lets a new request take a free place after any decode step.\n\nThere is a limit. With more requests than the service can handle, the queue grows or the cache fills the memory.\n\nA central processing unit (CPU), the general processor in any computer, can be enough for a small workload without a hurry. A graphics processing unit (GPU) does many calculations at once and reads memory quickly. In some machines both share one memory. That saves copying, but they then compete for the same space and speed. Measure on the machine you plan to use.'],
    ['Diagnose the bottleneck', 'Prefill can work on all prompt tokens at the same time, so it often keeps the processor busy. Decoding one answer produces a single token per step. It may spend most of that step fetching weights and cached vectors from memory.\n\nFor a rough estimate, assume that each step fetches 2 GB of weights once from memory that delivers 100 GB/s. The transfer alone then takes 0.02 s per step, whatever the processor’s speed.\n\nSplitting a model over several devices adds communication between them. Measure the queue, the memory use and the gaps between tokens before you buy more hardware.'],
  ],
  lab: 'serving-batch',
  labPrompt: 'Compare the wait for the first token when requests join in batches and when they join as soon as a place is free. Then raise the number of places and look at the longest gap.',
  worked: ['Count gaps after the first token', 'If a request’s first token arrives at 0.18 s and its four subsequent gaps are each 0.05 s, the fifth and final token arrives at 0.38 s. Report 0.18 s TTFT and 0.05 s per subsequent token.'],
  practice: ['Aggregate output tokens per second rise under batching while p95 TTFT worsens. Is this possible?', 'Yes. Requests can spend longer waiting before service even as batching produces more output per second across the population. Compare both against the intended workload and latency limit.'],
  check: ['Which measurement includes waiting in the queue for a streaming request?', ['The installed weight size', 'The number of decode steps', 'Client time to first token'], 2, 'The first client-visible token follows queueing and the initial processing.'],
  sourceKeys: ['stanford', 'serving', 'vllm'],
});
