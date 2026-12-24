export default {
  "id": "generative-ai",
  "title": "Foundation Models, Generative AI & Alignment",
  "description": "Study language model pretraining, adaptation, retrieval, and diffusion.",
  "units": [
    {
      "id": "transformers",
      "title": "Transformers & Pretraining",
      "lessons": [
        {
          "id": "genai-tf-arch",
          "intuition": "In a draft about a heater and its sensor, the current word may need information from several earlier words. It also matters which came first. Trace how a transformer uses both the words and their positions.",
          "title": "The Transformer Architecture, Positional Encodings, and KV Caching",
          "summary": "Follow how a transformer mixes information, keeps track of word order and reuses calculations when generating text.",
          "outcome": "Explain what attention heads, the causal mask and rotary positions do, follow a vector through one decoder block, and calculate how much memory the key/value cache needs.",
          "markdown": true,
          "concepts": [
            {
              "title": "Multi-Head Self-Attention (MHSA) and Causal Masking",
              "text": "Read the sentence “The sensor drifted because it got hot.” To understand “it”, you look back to “sensor”. To follow the grammar, you also look at the word just before. One set of attention weights cannot do both jobs well. A transformer therefore runs several attentions side by side. Each one is called a **head**.\n\nEvery head has its own learned way to make queries, keys and values. The roles are found during training. They are not assigned, and many are harder to describe than the two in this example.\n\nThe text is cut into **tokens**, and each token is a word or a piece of a word. A model that represents each token with $d_{\\text{model}} = 4096$ numbers might use $H = 32$ heads. Each head then works with $d_k = 4096 / 32 = 128$ numbers. The results are placed side by side and mixed by one more matrix, $\\mathbf{W}^O$. This is **multi-head self-attention** (MHSA):\n\n$$\n\\operatorname{head}_i = \\operatorname{Attention}\\left(\\mathbf{X}\\mathbf{W}_i^Q,\\, \\mathbf{X}\\mathbf{W}_i^K,\\, \\mathbf{X}\\mathbf{W}_i^V\\right), \\qquad \\operatorname{MHSA}(\\mathbf{X}) = \\operatorname{Concat}(\\operatorname{head}_1, \\dots, \\operatorname{head}_H)\\mathbf{W}^O\n$$\n\n**No looking ahead.** A model that writes text must predict each word from the words before it. During training the whole sentence is present, so the later words have to be hidden. A **causal mask** adds $0$ to the score of every allowed position and $-\\infty$ to every later one.\n\nSoftmax raises $e$ to each score, and $e^{-\\infty} = 0$. The hidden words therefore get exactly none of the attention, and the allowed words still share $100\\%$. For token $t$ and position $j$, the mask is $M_{tj} = 0$ when $j \\le t$ and $M_{tj} = -\\infty$ when $j > t$."
            },
            {
              "title": "Positional Encodings: Sinusoidal to RoPE",
              "text": "“Heater warms sensor” and “sensor warms heater” use the same three words. Attention without a mask or positions treats its input as a set. If you shuffle the words, the outputs are shuffled in the same way and nothing else changes. The model therefore needs some extra information about order: a **positional encoding**.\n\n**Add a pattern to each place.** The original transformer added a fixed pattern of sine and cosine waves to each token’s vector (Vaswani et al., 2017). Every place in the text has a different pattern.\n\n**Turn an arrow for each place.** **Rotary position embedding** (RoPE; Su et al., 2024) takes the numbers of a query or key in pairs and treats each pair as an arrow. The arrow turns by a fixed angle at every place. If the step is $30°$, words at places $1$ and $3$ end up $60°$ apart, and so do words at places $6$ and $8$. The match between a query and a key then depends on the distance between them, not on where they stand.\n\nEach pair turns at its own speed. Pair $i$ turns by $\\theta_i = 10000^{-2i / d_k}$ radians per place, so the first pair turns quickly and the last hardly at all. Together they work like the hands of a clock. At place $m$, a pair of query numbers becomes:\n\n$$\n\\begin{bmatrix} q'_{2i} \\\\ q'_{2i+1} \\end{bmatrix} = \\begin{bmatrix} \\cos(m\\theta_i) & -\\sin(m\\theta_i) \\\\ \\sin(m\\theta_i) & \\cos(m\\theta_i) \\end{bmatrix} \\begin{bmatrix} q_{2i} \\\\ q_{2i+1} \\end{bmatrix}\n$$\n\nThis is the ordinary rule for turning a point through the angle $m\\theta_i$. Keys are turned in the same way, but values are not.\n\n**Why only the distance counts.** Write $\\mathbf{R}_m$ for the turn at place $m$. Turning back by $m$ and forward by $n$ is a single turn by $n - m$, so $\\mathbf{R}_m^\\top \\mathbf{R}_n = \\mathbf{R}_{n - m}$. The score is therefore $(\\mathbf{R}_m \\mathbf{q})^\\top (\\mathbf{R}_n \\mathbf{k}) = \\mathbf{q}^\\top \\mathbf{R}_{n - m} \\mathbf{k}$, which contains only the offset $n - m$."
            },
            {
              "title": "Pre-Norm Decoder Block, SwiGLU, and KV Caching",
              "text": "A transformer stacks many copies of one **decoder block**. Each block works in two steps. First, attention lets every token gather information from earlier tokens. Then a small **feed-forward network** works on each token separately. Both steps add their result to a shortcut, as in the lesson on residual connections.\n\nMany recent language models rescale the input before each step with RMSNorm. This order is called **pre-norm**. In symbols, for block $l$:\n\n$$\n\\mathbf{h}'_l = \\mathbf{h}_l + \\operatorname{MHSA}(\\operatorname{RMSNorm}(\\mathbf{h}_l)), \\qquad \\mathbf{h}_{l+1} = \\mathbf{h}'_l + \\operatorname{FFN}_{\\text{SwiGLU}}(\\operatorname{RMSNorm}(\\mathbf{h}'_l))\n$$\n\n**The feed-forward step.** Many of these models use a gated form called **SwiGLU** (Swish-gated linear unit). One branch passes through SiLU, also called Swish, a smooth bend that keeps large positive numbers and shrinks negative ones towards zero. The result is multiplied, entry by entry, by a second branch. The second branch can turn features up or down: $\\text{FFN}_{\\text{SwiGLU}}(\\mathbf{x}) = (\\operatorname{SiLU}(\\mathbf{x}\\mathbf{W}_1) \\odot (\\mathbf{x}\\mathbf{W}_3))\\mathbf{W}_2$. The gate needs a third matrix. To keep the total near the $8d_{\\text{model}}^2$ weights of the older design, the inner width is often set to about $\\frac{8}{3}d_{\\text{model}}$.\n\n**Writing one token at a time.** To write token 6, the model compares its query with the keys of tokens 1 to 6. The keys and values of tokens 1 to 5 were already calculated and have not changed. A **key/value cache** (KV cache) stores them, so only the new token’s are worked out. For six tokens that means 6 sets instead of $1 + 2 + \\dots + 6 = 21$.\n\n**The cost is memory.** Count one key and one value, for every layer, every stored head, every number in a head, every text in the batch and every token:\n\n$$\n\\text{KV Cache Memory (bytes)} = 2 \\times L \\times H_{\\text{kv}} \\times d_k \\times B \\times S \\times b_{\\text{bytes}}\n$$\n\nHere $L$ is the number of layers, $H_{\\text{kv}}$ the number of key/value heads, $d_k$ the numbers per head, $B$ the texts processed together, $S$ the tokens in each text and $b_{\\text{bytes}}$ the bytes per number. Common 16-bit formats (FP16 and BF16) use 2 bytes.\n\n**Worked example.** Take $L = 32$, $H_{\\text{kv}} = 8$, $d_k = 128$, one text and 2 bytes per number:\n* Each token needs $2 \\times 32 \\times 8 \\times 128 \\times 2 = 131{,}072$ bytes, or $128$ KiB.\n* A text of $8{,}192$ tokens needs $128\\,\\text{KiB} \\times 8{,}192 = 1.00\\,\\text{GiB}$.\n\nThis model has 32 query heads, but groups of four share one set of keys and values. That is **grouped-query attention** (GQA; Ainslie et al., 2023). If every query head had its own set, the cache would be four times larger, at $4.00$ GiB."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Attention with $H$ heads needs $H$ times more weights than attention with one head.\n  * *Correction:* The heads divide the width between them. Each projects $d_{\\text{model}}$ numbers down to $d_{\\text{model}} / H$, so all $H$ heads together use $H \\cdot d_{\\text{model}} \\cdot \\frac{d_{\\text{model}}}{H} = d_{\\text{model}}^2$ weights for each of the query, key and value projections. That equals one full-width head, and the matrix arithmetic is about the same. The gain is $H$ separate patterns of attention."
            }
          ],
          "lab": "lab-rope-kv-calculator",
          "labPrompt": "Change the first word’s place and check that the match stays the same. Then move the words further apart. Next, compare 32, 8 and 1 key/value heads. Which settings of text length and texts at once still fit in 64 GiB?",
          "questions": [
            {
              "prompt": "A Transformer stores FP16 keys and values for 80 layers, 64 key/value heads, 128 scalars per head, one sequence and 32,768 tokens. What is the cache size in decimal GB?",
              "answer": "Bytes total $2(80)(64)(128)(1)(32{,}768)(2)=85{,}899{,}345{,}920$. The first factor counts keys and values and the final factor is bytes per scalar. Divide by $10^9$ to get about 85.90 GB."
            },
            {
              "prompt": "A Transformer uses grouped-query attention with 8 key/value heads, 80 layers, 128 scalars per head, one sequence and 32,768 tokens. What is its FP16 key/value cache size in decimal GB?",
              "answer": "Bytes total $2(80)(8)(128)(1)(32{,}768)(2)=10{,}737{,}418{,}240$, or about 10.74 GB. Using eight heads instead of 64 reduces the cache by a factor of eight. Budget weights, quantization metadata, activations and workspace separately when sizing the device."
            },
            {
              "prompt": "Calculation (Causal Attention Masking) · In a 3-token sequence (\\(T = 3\\)), a single causal attention head produces unmasked scaled dot-product logits \\(\\mathbf{S} = \\begin{bmatrix} 1.0 & 2.0 & 3.0 \\\\ 0.0 & 1.0 & 4.0 \\\\ 2.0 & 0.0 & 2.0 \\end{bmatrix}\\). Apply the causal mask (\\(M_{ij} = -\\infty\\) for \\(j > i\\)) and compute the exact post-softmax attention weight matrix \\(\\mathbf{A} \\in \\mathbb{R}^{3 \\times 3}\\) (to 3 decimal places).",
              "answer": "* *Masked logits $\\mathbf{S} + \\mathbf{M}$:*\n\n  $$\n  \\tilde{\\mathbf{S}} = \\begin{bmatrix} 1.0 & -\\infty & -\\infty \\\\ 0.0 & 1.0 & -\\infty \\\\ 2.0 & 0.0 & 2.0 \\end{bmatrix}\n  $$\n\n* *Row 1 softmax:* Only column 1 is finite $\\implies A_{1,:} = [1.000, 0.000, 0.000]$.\n* *Row 2 softmax:* $[e^0, e^1, 0] / (1 + e^1) = [1, 2.7183, 0] / 3.7183 \\approx [0.269, 0.731, 0.000]$.\n* *Row 3 softmax:* $[e^2, e^0, e^2] / (2e^2 + 1) = [7.3891, 1.0000, 7.3891] / 15.7782 \\approx [0.468, 0.063, 0.468]$.\n* *Interpretation:* Token 1 can only attend to itself ($1.000$), token 2 splits attention between tokens 1 and 2 without seeing future token 3, and token 3 attends across all three positions."
            }
          ],
          "sources": [
            {
              "label": "Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł., & Polosukhin, I. (2017). Attention Is All You Need. Advances in Neural Information Processing Systems (NeurIPS), 30, 5998–6008.",
              "url": "https://arxiv.org/abs/1706.03762"
            },
            {
              "label": "Su, J., Ahmed, M., Lu, Y., Pan, S., Bo, W., & Liu, Y. (2024). RoFormer: Enhanced Transformer with Rotary Position Embedding. Neurocomputing, 568, 127063.",
              "url": "https://arxiv.org/abs/2104.09864"
            },
            {
              "label": "Ainslie, J., Lee-Thorp, J., de Jong, M., Zemlyanskiy, Y., Lebrón, F., & Sanghai, S. (2023). GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints. EMNLP, 4895–4901."
            }
          ]
        },
        {
          "id": "genai-tf-scaling",
          "intuition": "A model can learn a pattern by trying to predict the next piece of text in a long collection. The pieces you choose affect how many predictions the model must make and how long a passage fits.",
          "title": "Self-Supervised Pretraining, Tokenization, and Neural Scaling Laws",
          "summary": "See how models learn from sequences, how tokenisation changes the number of steps, and how measured loss changes with training resources.",
          "outcome": "Trace how byte-pair encoding builds tokens, explain next-token prediction and perplexity, and use a scaling law to divide a training budget between model size and data.",
          "markdown": true,
          "concepts": [
            {
              "title": "Subword Tokenization: Byte-Pair Encoding (BPE)",
              "text": "A language model does not read letters or whole words. It reads **tokens**, pieces of text taken from a fixed list. Single letters would make every text very long, and attention cost grows with the square of the length. A list of whole words would be huge and would still miss new names and codes. Pieces of words are a useful middle way.\n\n**Byte-pair encoding** (BPE) builds the list from examples (Sennrich et al., 2016). It starts with single characters and keeps joining the pair of neighbours that appears most often. Take the text “pump pumps pumping”, which has 16 letters:\n\n1. The pair `p` + `u` appears three times. Join it to make `pu`. Now there are 13 pieces.\n2. The pair `pu` + `m` appears three times. Join it to make `pum`. Now there are 10 pieces.\n3. The pair `pum` + `p` appears three times. Join it to make `pump`. Now there are 7 pieces: `pump`, `pump s` and `pump i n g`.\n\nWhen several pairs are equally common, a fixed rule decides. The process stops when the list, called the **vocabulary**, reaches a chosen size. Vocabularies of roughly 32,000 to 256,000 tokens are common in language models.\n\nMany tokenisers start from bytes, the 256 values that any computer text is made of, so no text is impossible to write. Common words end up as one token. A rarer word such as “electromagnetism” may be split into pieces, though the splits follow frequency and need not match meaningful parts."
            },
            {
              "title": "Self-Supervised Objectives and Perplexity",
              "text": "Cover the next word of this sentence and guess it. Then uncover it and check. A language model trains in this way on a vast amount of text. Nobody has to write labels, because the text contains the answers. This is **self-supervised learning**.\n\n**Predict the next token.** The main method for models that write is **causal language modelling** (CLM). The probability of a whole text is the probability of the first token, times that of the second given the first, and so on. Here $x_{<t}$ means all the tokens before position $t$:\n\n$$\nP_{\\boldsymbol{\\theta}}(x_1, \\dots, x_T) = \\prod_{t=1}^T P_{\\boldsymbol{\\theta}}(x_t \\mid x_{<t})\n$$\n\nTraining lowers the average surprise, which is minus the logarithm of the probability given to each real token:\n\n$$\n\\mathcal{L}_{\\text{CLM}}(\\boldsymbol{\\theta}) = -\\frac{1}{T} \\sum_{t=1}^T \\ln P_{\\boldsymbol{\\theta}}(x_t \\mid x_{<t})\n$$\n\n**Fill in a gap.** Masked language modelling (MLM) hides some tokens, about $15\\%$ in the original BERT model (Devlin et al., 2019), and predicts them from the words on both sides. It suits tasks such as classifying or searching text. It is not a natural way to write from left to right.\n\n**Perplexity turns loss into a number of choices.** Suppose the model gives the real tokens the probabilities $\\frac{1}{2}$, $\\frac{1}{4}$ and $\\frac{1}{8}$. Multiply them and take the cube root. The typical value is $\\frac{1}{4}$, as if the model were choosing between four equally likely tokens each time. Its **perplexity** (PPL) is $4$:\n\n$$\n\\operatorname{PPL} = \\exp\\left(\\mathcal{L}_{\\text{CLM}}\\right) = \\left( \\prod_{t=1}^T P_{\\boldsymbol{\\theta}}(x_t \\mid x_{<t}) \\right)^{-1/T}\n$$\n\nLower is better. A model that guesses evenly among $|\\mathcal{V}| = 50{,}000$ tokens has a loss of $\\ln(50{,}000) \\approx 10.82$ nats and a perplexity of $50{,}000$. A perfect prediction every time would give a perplexity of $1$."
            },
            {
              "title": "Neural Scaling Laws (Kaplan vs. Chinchilla)",
              "text": "Suppose you have a fixed amount of money for training. You can build a large model and show it little text, or a smaller one and show it more. A **scaling law** helps with this choice. It is a formula fitted to many training runs that predicts loss from model size and amount of data.\n\n**The budget.** Training a transformer with $N$ parameters on $D$ tokens takes roughly $C \\approx 6ND$ arithmetic operations (FLOPs). About $2ND$ are spent on the forward pass and $4ND$ on the backward pass. For a fixed $C$, doubling the model halves the number of tokens.\n\n**The fitted law.** Hoffmann et al. (2022), in the study known as **Chinchilla**, found that this formula described their runs well:\n\n$$\nL(N, D) = E + \\frac{A}{N^\\alpha} + \\frac{B}{D^\\beta}\n$$\n\nRead it as three parts. $E \\approx 1.69$ nats is a floor that remains for this kind of data and model. The second part shrinks as the model grows, with $A \\approx 406.4$ and $\\alpha \\approx 0.34$. The third shrinks as the data grows, with $B \\approx 410.7$ and $\\beta \\approx 0.28$.\n\n**The best split.** On a fixed budget, one part falls while the other rises. The best model size is where their sum is lowest. Replacing $D$ with $C/(6N)$ and setting the slope to zero gives:\n\n$$\nN_{\\mathrm{opt}} = \\left[\\frac{\\alpha A}{\\beta B}\\left(\\frac{C}{6}\\right)^\\beta\\right]^{1/(\\alpha+\\beta)}, \\qquad D_{\\mathrm{opt}} = \\frac{C}{6N_{\\mathrm{opt}}}\n$$\n\nWith these numbers, the best model size grows roughly as $C^{0.45}$ and the best amount of data as $C^{0.55}$. Another fit in the same study puts both close to $0.5$. So model and data should grow together. An earlier study by Kaplan et al. (2020) had favoured spending most of any extra budget on a larger model.\n\n**Worked example.** A team has $C = 1.2 \\times 10^{21}$ operations. A common rule of thumb from the Chinchilla results is 20 training tokens per parameter, $D \\approx 20N$:\n\n$$\n6 N (20 N) = 120 N^2 = 1.2 \\times 10^{21} \\implies N^2 = 1.0 \\times 10^{19} \\implies N = \\sqrt{10} \\times 10^9 \\approx 3.16 \\times 10^9 \\text{ parameters (3.16B)}\n$$\n\n$$\nD = 20N = 6.32 \\times 10^{10} \\text{ tokens (63.2B tokens)}\n$$\n\nThe fitted formula itself gives a different answer: about $1.98$ billion parameters and $101$ billion tokens. Say which method you used. Both describe the models and data of that study, so check them with small runs before relying on them for a new setting."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* A model with perplexity 4 is always better than one with perplexity 16.\n  * *Correction:* Perplexity is measured per token, so it depends on how the text is cut up. A tokeniser with longer pieces has fewer but harder guesses. Two models can give a whole text the same probability of $\\frac{1}{256}$, one with four tokens at $\\frac{1}{4}$ and one with two at $\\frac{1}{16}$. To compare models with different tokenisers, divide the total loss by the number of bytes in the text. This gives **bits per byte**: $\\text{BPB} = \\frac{\\mathcal{L}_{\\text{CLM}} \\cdot N_{\\text{tokens}}}{\\ln(2) \\cdot N_{\\text{bytes}}}$. Both models in this example score the same."
            }
          ],
          "lab": "lab-scaling-law-planner",
          "labPrompt": "The lab opens with a 30-billion-parameter model. See which part of the loss is larger than in the best split, then move the model size until the two bars match. Next, double the processors. Does the best size double as well?",
          "questions": [
            {
              "prompt": "A causal language model has an average validation cross-entropy of 2.0794 nats. What is its perplexity?",
              "answer": "Exponentiate the cross-entropy in nats: $\\exp(2.0794)\\approx 8.00$."
            },
            {
              "prompt": "A causal language model has perplexity about 8 on observed next tokens. What does that say about their assigned probabilities?",
              "answer": "It assigns the same average log loss as a model giving probability 1/8 to every observed next token. The geometric mean observed-token probability is about 1/8."
            },
            {
              "prompt": "A dense Transformer has 1.5 billion parameters and trains on 30 billion tokens. Using \\(C\\approx 6ND\\), what total compute does training require?",
              "answer": "$C=6(1.5\\times 10^9)(3.0\\times 10^{10})=2.70\\times 10^{20}$ FLOPs."
            },
            {
              "prompt": "Training requires \\(2.70\\times 10^{20}\\) FLOPs on 16 GPUs, each rated at 312 TFLOP/s peak with 45% achieved model FLOPs utilization. What training duration does the estimate give in hours?",
              "answer": "The effective throughput is $16(312\\times10^{12})(0.45)=2.2464\\times10^{15}$ FLOP/s. Divide total compute by that rate and then by 3,600 to get about 33.39 hours."
            }
          ],
          "sources": [
            {
              "label": "Sennrich, R., Haddow, B., & Birch, A. (2016). Neural Machine Translation of Rare Words with Subword Units. Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics (ACL), 1715–1725.",
              "url": "https://arxiv.org/abs/1508.07909"
            },
            {
              "label": "Hoffmann, J., Borgeaud, S., Mensch, A., et al. (2022). Training Compute-Optimal Large Language Models. Advances in Neural Information Processing Systems (NeurIPS), 35, 30016–30030.",
              "url": "https://arxiv.org/abs/2203.15556"
            }
          ]
        }
      ]
    },
    {
      "id": "adaptation-alignment",
      "title": "Adaptation, Alignment & Retrieval",
      "lessons": [
        {
          "id": "genai-aa-peft",
          "intuition": "A model already knows how to read a maintenance note, but the app needs answers in a consistent format. Teach the answer format while keeping the large base model fixed.",
          "title": "Parameter-Efficient Fine-Tuning: LoRA, QLoRA, and Instruction Tuning",
          "summary": "Change a pretrained model’s behaviour by training a small number of new parameters. Compare how rank and numerical precision affect storage.",
          "outcome": "Explain why only the answer counts in supervised fine-tuning, count the parameters that LoRA trains, and estimate the memory needed for full fine-tuning, LoRA and QLoRA.",
          "markdown": true,
          "concepts": [
            {
              "title": "Supervised Fine-Tuning (SFT) and Loss Masking",
              "text": "A model that has only learned to continue text may answer a question with another question. To teach it a task, show it examples of a request and the answer you want. This is **supervised fine-tuning** (SFT). Good, consistent examples matter more here than a large number of poor ones.\n\nEach example joins the request, called the **prompt**, and the answer. Special tokens mark who is speaking, for example `<|user|>` and `<|assistant|>`. The exact markers depend on the model.\n\n**Score only the answer.** We want the model to learn to answer, not to write the user’s questions. The prompt is still read, but its positions are left out of the loss. This is **loss masking**. If the three tokens of an answer have losses of $0.4$, $0.1$ and $0.7$, the training loss is their average, $0.4$, however long the prompt was.\n\nIn the formula, $\\mathbf{x}^{(i)}$ is prompt $i$, $\\mathbf{y}^{(i)}$ is its answer and $|\\mathbf{y}^{(i)}|$ is the number of answer tokens:\n\n$$\n\\mathcal{L}_{\\text{SFT}}(\\boldsymbol{\\theta}) = -\\frac{1}{\\sum_i |\\mathbf{y}^{(i)}|} \\sum_{i} \\sum_{t=1}^{|\\mathbf{y}^{(i)}|} \\ln P_{\\boldsymbol{\\theta}}\\left(y_t^{(i)} \\,\\middle|\\, \\mathbf{x}^{(i)}, y_{<t}^{(i)}\\right)\n$$\n\nEach answer token is predicted from the prompt and the answer tokens before it. Many libraries mark the skipped positions with the label `-100`."
            },
            {
              "title": "Low-Rank Adaptation (LoRA)",
              "text": "To correct a printed manual, you can reprint every page or slip in a short sheet of changes. **Low-rank adaptation** (LoRA) slips in the sheet. The original weights stay frozen, and training fills two thin matrices that describe the change (Hu et al., 2022).\n\n**Two thin matrices make a full-size change.** Multiply a column of three numbers by a row of three numbers and you get a $3 \\times 3$ table. Six stored numbers change nine weights. The price is that the change can only follow simple patterns: every row is a multiple of the same row. Using $r$ columns and rows adds up $r$ such patterns. The number $r$ is the **rank**.\n\nFor an input $\\mathbf{x}$, the layer adds the frozen result and the learned change:\n\n$$\n\\mathbf{h} = \\mathbf{W}_0 \\mathbf{x} + \\frac{\\alpha}{r} \\mathbf{B}\\mathbf{A}\\mathbf{x}\n$$\n\n$\\mathbf{W}_0$ is the frozen matrix with $d_{\\text{out}}$ rows and $d_{\\text{in}}$ columns. $\\mathbf{B}$ has $d_{\\text{out}}$ rows and $r$ columns. $\\mathbf{A}$ has $r$ rows and $d_{\\text{in}}$ columns. Ranks from 8 to 64 are common starting points.\n\n**Worked example.** A square matrix with 4,096 rows and columns has $16{,}777{,}216$ weights. With $r = 16$, each thin matrix has $16 \\times 4096 = 65{,}536$ numbers, or $131{,}072$ together. That is $\\frac{2r}{d} = \\frac{32}{4096} \\approx 0.78\\%$ of the original, or 128 times fewer.\n\n**Three practical details:**\n* **Start from no change.** $\\mathbf{B}$ begins as zeros and $\\mathbf{A}$ as small random numbers. Their product is zero, so training starts from exactly the pretrained model.\n* **Scale the change.** The factor $\\frac{\\alpha}{r}$ sets how strongly the change counts. It is meant to reduce retuning when you try another rank, but check the learning rate anyway.\n* **Merge for use.** After training you can add $\\frac{\\alpha}{r}\\mathbf{B}\\mathbf{A}$ to $\\mathbf{W}_0$ once. The merged matrix has the original size, so the adapter adds no work per answer."
            },
            {
              "title": "Memory Accounting & QLoRA",
              "text": "A model that fits on a graphics processor (GPU) when it answers may not fit when it trains. Training has to remember more for every weight that changes.\n\n**Full fine-tuning.** One common set-up stores 16 bytes for each parameter:\n\n* 2 bytes for the weight and 2 for its gradient, in the 16-bit format BF16.\n* 4 bytes for a precise 32-bit copy of the weight.\n* 4 bytes each for the two running averages that the AdamW optimiser keeps, momentum $\\mathbf{m}$ and variance $\\mathbf{v}$.\n\nA model with 7 billion parameters then needs $7 \\times 16 = 112$ GB. Activations saved for the backward pass come on top. For 70 billion parameters, the two running averages alone take $70 \\times 8 = 560$ GB.\n\n**With LoRA**, the frozen weights need only their 2 bytes. Gradients, copies and running averages exist just for the small matrices $\\mathbf{A}$ and $\\mathbf{B}$. The 7-billion model needs about 14 GB for its weights plus a small amount for the adapter.\n\n**QLoRA** also shrinks the frozen weights (Dettmers et al., 2023):\n\n1. **Four bits per weight.** Four bits can name only 16 values. The **NF4** format (4-bit NormalFloat) chooses those values to suit weights that cluster around zero in a bell shape. A weight then takes half a byte.\n2. **Smaller scales.** Each block of weights needs a scaling number. QLoRA also stores those numbers in fewer bits, which it calls double quantisation.\n3. **Expand when needed.** Each block is turned back into 16-bit numbers just before it is multiplied. The adapter stays in 16 bits.\n\nThe authors reported fine-tuning a 65-billion-parameter model on a single GPU with 48 GB. Whether your own case fits also depends on the text length, the batch size and the working space."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Adapters on the query and value matrices are always enough to match full fine-tuning.\n  * *Correction:* Early LoRA experiments often adapted only those two. In the tests by Dettmers et al. (2023), adapting **all linear layers**, including the feed-forward ones, was needed to match full fine-tuning. The best choice depends on the task, so compare both on validation data and count the extra memory."
            }
          ],
          "lab": "lab-lora-rank-memory",
          "labPrompt": "Raise the rank and watch the thin matrices and the memory bar. Then switch to the 70-billion-parameter model. Which one change brings it within 80 GB?",
          "questions": [
            {
              "prompt": "A Transformer uses rank-8 LoRA on four 2048 × 2048 attention matrices per layer across 24 layers. How many trainable adapter parameters does it add?",
              "answer": "Each matrix adds $2(2048)(8)=32{,}768$ scalars. Across $4(24)=96$ matrices, it adds 3,145,728 trainable parameters."
            },
            {
              "prompt": "A Transformer with 1.3 billion base parameters updates 3,145,728 adapter parameters. What fraction is trainable relative to the base parameter count, expressed as a percent?",
              "answer": "The percentage is $100(3{,}145{,}728)/(1.3\\times 10^9)\\approx 0.242\\%$."
            },
            {
              "prompt": "Diagnosis (Why \\(\\mathbf{B} = \\mathbf{0}\\) and \\(\\mathbf{A} = \\mathbf{0}\\) Fails) · A junior engineer initializes both LoRA matrices \\(\\mathbf{A}\\) and \\(\\mathbf{B}\\) to all zeros (\\(\\mathbf{A} = \\mathbf{0}, \\mathbf{B} = \\mathbf{0}\\)) so that \\(\\Delta \\mathbf{W} = \\mathbf{0}\\) initially. When they run gradient descent, the LoRA adapter parameters never change from zero. Explain mathematically why.",
              "answer": "* *Diagnosis:* By the matrix chain rule on $\\Delta \\mathbf{W} = \\mathbf{B}\\mathbf{A}$, the gradients with respect to $\\mathbf{A}$ and $\\mathbf{B}$ are:\n\n  $$\n  \\nabla_{\\mathbf{A}} \\mathcal{L} = \\mathbf{B}^\\top (\\nabla_{\\Delta\\mathbf{W}} \\mathcal{L}), \\qquad \\nabla_{\\mathbf{B}} \\mathcal{L} = (\\nabla_{\\Delta\\mathbf{W}} \\mathcal{L}) \\mathbf{A}^\\top\n  $$\n\n* If *both* $\\mathbf{A} = \\mathbf{0}$ and $\\mathbf{B} = \\mathbf{0}$ at $t = 0$, then $\\nabla_{\\mathbf{A}} \\mathcal{L} = \\mathbf{0}$ and $\\nabla_{\\mathbf{B}} \\mathcal{L} = \\mathbf{0}$ identically—a saddle point at the origin where learning cannot start. Initializing $\\mathbf{A}$ with non-zero Gaussian entries and only $\\mathbf{B} = \\mathbf{0}$ ensures $\\Delta\\mathbf{W} = \\mathbf{0}$ at $t = 0$ while yielding a non-zero initial gradient $\\nabla_{\\mathbf{B}}\\mathcal{L} = (\\nabla_{\\Delta\\mathbf{W}}\\mathcal{L})\\mathbf{A}^\\top \\ne \\mathbf{0}$."
            }
          ],
          "sources": [
            {
              "label": "Hu, E. J., Shen, Y., Wallis, P., Allen-Zhu, Z., Li, Y., Wang, S., Wang, L., & Chen, W. (2022). LoRA: Low-Rank Adaptation of Large Language Models. International Conference on Learning Representations (ICLR).",
              "url": "https://arxiv.org/abs/2106.09685"
            },
            {
              "label": "Dettmers, T., Pagnoni, A., Holtzman, A., & Zettlemoyer, L. (2023). QLoRA: Efficient Finetuning of Quantized LLMs. Advances in Neural Information Processing Systems (NeurIPS), 36, 10088–10115.",
              "url": "https://arxiv.org/abs/2305.14314"
            }
          ]
        },
        {
          "id": "genai-aa-rlhf",
          "title": "Alignment: RLHF, Bradley-Terry Reward Modeling, and Direct Preference Optimization",
          "summary": "Use comparisons between answers to change what a model tends to produce. See how reward models and direct preference optimisation use those comparisons.",
          "outcome": "Turn a pair of reward scores into a preference probability, explain why a penalty keeps the model near a reference, and calculate the direct preference optimisation loss for one pair.",
          "markdown": true,
          "concepts": [
            {
              "title": "From one preference to a policy change",
              "text": "Suppose a library assistant can answer with a checked opening time or with a guess. A reviewer sees both answers and prefers the checked one. This one choice is a training signal. Nobody had to write the perfect answer, and many other wordings would also be fine.\n\n**Turn the choice into a number.** A **reward model** gives each answer a score. If the scores are 2 and 1, the lead is +1. The Bradley–Terry formula turns that lead into 1/(1 + exp(−1)) ≈ 0.73, a 73% chance that the reviewer prefers the checked answer.\n\n**Use it to change the assistant.** There are two routes in this lesson:\n* **Reinforcement learning.** The model writes answers, the reward model scores them, and training makes high-scoring answers more likely.\n* **Direct preference optimisation.** The recorded pairs change the model without a separate reward model.\n\nBoth routes keep a copy of the starting model, called the **reference**, and discourage large moves away from it. This helps the assistant keep its other skills. Afterwards, test it on new library questions, including some where the opening hours are missing or contradict each other."
            },
            {
              "title": "Bradley–Terry Preference Model and Reward Modeling",
              "text": "People find it hard to give an answer a mark out of ten and stay consistent. Saying which of two answers is better is easier. A **preference model** learns from such choices.\n\nCall the prompt $x$, the preferred answer $y_w$ (the winner) and the other $y_l$ (the loser). The notation $y_w \\succ y_l$ means that the reviewer preferred $y_w$. A reward model $r_{\\boldsymbol{\\phi}}$ gives each answer one number. The **Bradley–Terry model** says that only the difference between the two numbers matters, and passes it through the sigmoid curve:\n\n$$\nP(y_w \\succ y_l \\mid x) = \\sigma\\left( r_{\\boldsymbol{\\phi}}(x, y_w) - r_{\\boldsymbol{\\phi}}(x, y_l) \\right) = \\frac{1}{1 + \\exp\\left(-(r_{\\boldsymbol{\\phi}}(x, y_w) - r_{\\boldsymbol{\\phi}}(x, y_l))\\right)}\n$$\n\nEqual scores give $50\\%$. A lead of $1$ gives $73\\%$ and a lead of $3$ gives $95\\%$.\n\n**Training the reward model.** It usually starts as a copy of the fine-tuned language model with one extra output, the score. It is trained to give a high probability to the choices that people made. The loss is the average surprise at those choices:\n\n$$\n\\mathcal{L}_{\\text{RM}}(\\boldsymbol{\\phi}) = -\\mathbb{E}_{(x, y_w, y_l) \\sim \\mathcal{D}_{\\text{pref}}} \\left[ \\ln \\sigma\\left( r_{\\boldsymbol{\\phi}}(x, y_w) - r_{\\boldsymbol{\\phi}}(x, y_l) \\right) \\right]\n$$\n\nWith a lead of $1$, the loss for the pair is $-\\ln(0.731) \\approx 0.313$ nats. If the model had the two scores the wrong way round, the loss would be $-\\ln(0.269) \\approx 1.313$."
            },
            {
              "title": "KL-Constrained RLHF and Reward Hacking",
              "text": "A school that rewards only test scores may get pupils who are good at tests and little else. A language model behaves in the same way. **Reinforcement learning from human feedback** (RLHF) trains it to earn high scores from the reward model, and the reward model is only a stand-in for what people want.\n\n**Reward hacking.** Push hard enough, and the model finds answers that score well without being better. They may flatter the reader, repeat themselves or run too long. This is an example of Goodhart’s law: a measure that becomes a target stops being a good measure.\n\n**A leash.** RLHF adds a penalty for moving away from the reference model $\\pi_{\\text{ref}}$, the version before this training (Ouyang et al., 2022). The model is called the **policy**, $\\pi_{\\boldsymbol{\\theta}}$, because it decides what to write next. Training maximises the average reward minus the penalty:\n\n$$\n\\max_{\\pi_{\\boldsymbol{\\theta}}} \\mathbb{E}_{x \\sim \\mathcal{D},\\, y \\sim \\pi_{\\boldsymbol{\\theta}}(y \\mid x)} \\left[ r_{\\boldsymbol{\\phi}}(x, y) \\right] - \\beta\\, D_{\\text{KL}}\\left( \\pi_{\\boldsymbol{\\theta}}(y \\mid x) \\,\\|\\, \\pi_{\\text{ref}}(y \\mid x) \\right)\n$$\n\nThe penalty is the Kullback–Leibler (KL) divergence, a measure of how different two sets of probabilities are. The number $\\beta$ sets the length of the leash. A large $\\beta$ holds the model close to the reference. A small $\\beta$ lets it chase the reward, including any mistakes in the reward model.\n\n**How it is trained.** The usual method has been **proximal policy optimisation** (PPO), which keeps each update small. A typical set-up holds four models in memory:\n* the model being trained, called the actor;\n* the frozen reference;\n* the reward model;\n* a **critic**, which estimates how much reward to expect from a half-written answer.\n\nThe [reinforcement learning unit](#course/ai-ml/rlprod-rl-mdp) builds up these ideas step by step, and [the lesson on policy gradients](#course/ai-ml/rlprod-rl-pg) explains PPO."
            },
            {
              "title": "Direct Preference Optimization (DPO)",
              "text": "RLHF first learns a score and then trains the model to raise it. **Direct preference optimisation** (DPO) skips the middle step (Rafailov et al., 2023). It asks one question about each recorded pair: compared with the reference, has the preferred answer gained more than the rejected one?\n\n**Worked example.** A log-probability is the logarithm of the chance that the model writes exactly this answer. Closer to zero means more likely. Take $\\beta = 0.1$ and one pair:\n\n| Answer | Reference | Now | Change |\n| :--- | :---: | :---: | :---: |\n| Preferred, $y_w$ | $-20$ | $-18$ | $+2$ |\n| Rejected, $y_l$ | $-19$ | $-24$ | $-5$ |\n\n1. The gap between the changes is $2 - (-5) = 7$ nats.\n2. The margin is $\\beta \\times 7 = 0.70$.\n3. The sigmoid turns the margin into a preference: $\\sigma(0.70) \\approx 0.6682$.\n4. The loss for the pair is $-\\ln(0.6682) \\approx 0.4032$ nats.\n\nThe general formula applies the same four steps to every pair and takes the average:\n\n$$\n\\mathcal{L}_{\\text{DPO}}(\\boldsymbol{\\theta}; \\pi_{\\text{ref}}) = -\\mathbb{E}_{(x, y_w, y_l) \\sim \\mathcal{D}_{\\text{pref}}} \\left[ \\ln \\sigma\\left( \\beta \\ln \\frac{\\pi_{\\boldsymbol{\\theta}}(y_w \\mid x)}{\\pi_{\\text{ref}}(y_w \\mid x)} - \\beta \\ln \\frac{\\pi_{\\boldsymbol{\\theta}}(y_l \\mid x)}{\\pi_{\\text{ref}}(y_l \\mid x)} \\right) \\right]\n$$\n\n**Why no reward model is needed.** Suppose the model could take any set of probabilities it liked. The best answer to the RLHF problem can then be written exactly, and turned round to give the reward:\n\n$$\n\\pi^*(y \\mid x) = \\frac{1}{Z(x)} \\pi_{\\text{ref}}(y \\mid x) \\exp\\left( \\frac{1}{\\beta} r^*(x, y) \\right) \\iff r^*(x, y) = \\beta \\ln \\frac{\\pi^*(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)} + \\beta \\ln Z(x)\n$$\n\nIn words, an answer’s reward is $\\beta$ times its gain over the reference, plus a term $\\beta \\ln Z(x)$. That term is a sum over every possible answer, so nobody can calculate it. But it depends only on the prompt. Bradley–Terry subtracts one reward from the other, and the term **cancels**.\n\nDPO therefore needs only the recorded pairs, the model and the frozen reference. It uses ordinary gradient descent, with no critic and no new answers to generate. In exchange, it learns only from the answers in the data set."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* During DPO training, the preferred answer must become more likely than it was at the start.\n  * *Correction:* The loss sees only the gap between the two changes. If the preferred answer falls by 2 nats and the rejected one falls by 8, the gap grows by 6 and the loss improves. Both answers have become less likely, and some other answer has gained. This is called **likelihood displacement**. It can harm quality, so track the log-probability of the preferred answers and read new outputs as well as watching the loss."
            }
          ],
          "lab": "lab-dpo-beta-dynamics",
          "labPrompt": "The model starts by favouring the wrong answer. Move the two sliders until the gap is above zero and watch the loss. Then lower both answers together. Does the loss change? Finally, raise β and see how a smaller gap gives the same margin.",
          "questions": [
            {
              "prompt": "A Bradley–Terry reward model scores a preferred engineering summary at 2.4 and a rejected one at 1.0. What preference probability does it predict for the preferred summary?",
              "answer": "The difference is $2.4-1.0=1.4$. The logistic probability is $1/(1+e^{-1.4})\\approx 0.8022$."
            },
            {
              "prompt": "A reward model assigns the human-preferred summary a pairwise preference probability of 0.80218. What loss does the pair contribute in nats?",
              "answer": "The pairwise loss is $-\\ln(0.80218)\\approx 0.2204$ nats."
            },
            {
              "prompt": "An aerospace team has an 8B-parameter base language model and 10,000 verified input–output examples of flight telemetry JSON. What training stage should it use to teach the output format?",
              "answer": "Use supervised fine-tuning on the verified examples, optionally with LoRA or QLoRA for the parameter budget. Mask the prompt tokens in the loss so the updates train the intended response."
            },
            {
              "prompt": "An aerospace assistant has already learned its telemetry JSON format through supervised fine-tuning. The team has 5,000 engineer-ranked answer pairs about uncertain regulation citations. What post-training method uses those pairs directly?",
              "answer": "Use direct preference optimization with the supervised checkpoint as the reference. The paired objective encourages calibrated responses over fabricated citations without requiring the reward-model and policy-optimization stages of PPO-based RLHF."
            }
          ],
          "sources": [
            {
              "label": "Ouyang, L., Wu, J., Jiang, X., et al. (2022). Training Language Models to Follow Instructions with Human Feedback. Advances in Neural Information Processing Systems (NeurIPS), 35, 27730–27744.",
              "url": "https://arxiv.org/abs/2203.02155"
            },
            {
              "label": "Rafailov, R., Sharma, A., Mitchell, E., Ermon, S., Manning, C. D., & Finn, C. (2023). Direct Preference Optimization: Your Language Model is Secretly a Reward Model. Advances in Neural Information Processing Systems (NeurIPS), 36, 53728–53741.",
              "url": "https://arxiv.org/abs/2305.18290"
            },
            {
              "label": "Gao, L., Schulman, J., & Hilton, J. (2023). Scaling Laws for Reward Model Overoptimization. Proceedings of the 40th International Conference on Machine Learning (ICML), PMLR 202, 10835–10866."
            }
          ]
        },
        {
          "id": "genai-aa-rag",
          "intuition": "An assistant needs the latest inspection interval from a controlled manual. Finding the paragraph and drafting an answer are separate jobs. Check the retrieval result before judging the draft.",
          "title": "Retrieval-Augmented Generation, Dense Embeddings, and Evaluation",
          "summary": "Retrieve passages that can support an answer, choose which ones to give the model and measure whether it uses them faithfully.",
          "outcome": "Explain how a question is matched to passages by meaning and by words, combine two ranked lists, choose passages for the prompt with a reranker, and measure the search with recall and mean reciprocal rank.",
          "markdown": true,
          "concepts": [
            {
              "title": "Dense Embeddings, Contrastive InfoNCE, and Hybrid Search",
              "text": "A language model answers from its weights, much like someone answering from memory. **Retrieval-augmented generation** (RAG) lets it look things up first. A search finds useful passages, and the passages are placed in the prompt. When a manual changes, you update the stored passages and leave the model alone.\n\n**Cut the documents into passages.** A long manual is first split into short pieces, called **chunks**. A small chunk is easier to match with a question, but the cut can separate a table from the heading that explains it. **Parent-child indexing** avoids this choice. The search compares the question with small “child” chunks. When one matches, the model is given the larger “parent” section around it.\n\n**Search by meaning.** “The pump is too hot” and “bearing over temperature” share no important words, but they belong together. An **embedding model** turns each text into a list of numbers, often between a few hundred and a few thousand of them. Texts with similar meaning should point in similar directions.\n\nEach list is scaled to length 1. The match between a question $q$ and a passage $d$ is then the dot product of their vectors, $\\operatorname{sim}(q, d) = \\mathbf{v}_q^\\top \\mathbf{v}_d$. This equals the cosine of the angle between them: $1$ for the same direction and $0$ for a right angle. The question and the passages are encoded separately, so the model is called a **bi-encoder**, and the passages can be prepared in advance.\n\n**Teaching the map.** Training shows the model a question, the passage $d^+$ that answers it and several others $d_j^-$ that do not. The **InfoNCE** loss (information noise-contrastive estimation) is the surprise at picking the right passage out of the group:\n\n$$\n\\mathcal{L}_{\\text{InfoNCE}} = -\\ln \\frac{\\exp(\\mathbf{v}_q^\\top \\mathbf{v}_{d^+} / \\tau)}{\\exp(\\mathbf{v}_q^\\top \\mathbf{v}_{d^+} / \\tau) + \\sum_{j} \\exp(\\mathbf{v}_q^\\top \\mathbf{v}_{d_j^-} / \\tau)}\n$$\n\nThe right passage should take most of the softmax share. The temperature $\\tau$ sets how sharply close matches are separated. For example, with $\\tau = 0.1$, a right passage at $0.8$ and one wrong passage at $0.6$ give $e^{8}/(e^{8} + e^{6}) \\approx 0.88$, and a loss of about $0.13$.\n\n**Searching quickly.** Comparing a question with millions of vectors takes time. An index called **HNSW** (hierarchical navigable small world) links each vector to some neighbours and adds a few layers of long links above them. The search hops towards the question, much like taking a motorway before the side streets. It visits only a small part of the collection. The result is approximate, so it can miss the nearest vector.\n\n**Search by words.** Embeddings can blur exact codes such as `ERR_0x80042`. **BM25** is a formula for ranking passages by keywords. BM stands for “best matching”, and 25 is just its version number. It rewards passages that contain the words of the question, gives rare words more weight and allows for the length of the passage.\n\n**Hybrid search** uses both. Their scores are on different scales, so they cannot simply be added. **Reciprocal rank fusion** (RRF) uses only the places in the two lists:\n\n$$\n\\operatorname{RRF}(d) = \\sum_{r \\in \\{\\text{dense}, \\text{BM25}\\}} \\frac{1}{k_{\\text{rrf}} + \\operatorname{rank}_r(d)}, \\qquad k_{\\text{rrf}} = 60\n$$\n\nA passage that is second by meaning and first by keywords scores $\\frac{1}{62} + \\frac{1}{61} \\approx 0.0325$. One that is first by meaning but only fourth by keywords scores $\\frac{1}{61} + \\frac{1}{64} \\approx 0.0320$, slightly less. The constant $60$ is a common default. It keeps a single first place from outweighing everything else."
            },
            {
              "title": "Cross-Encoder Reranking and Retrieval Metrics",
              "text": "To hire someone, you might skim a hundred applications and then interview five people. Retrieval often works in the same two stages. A fast search makes a shortlist, and a slower model looks at the shortlist closely.\n\n**The careful second look.** A bi-encoder squeezes each text into one vector before any comparison, so details are lost. A **cross-encoder** reads the question and one passage together, and every word can attend to every other. That is far more work per passage, so it is used only for **reranking**. As an example, a system might fetch 50 to 100 passages, score each `(q, d)` pair and put the best 3 to 5 in the prompt.\n\n**Measure the search on its own.** If the right passage never reaches the prompt, better writing cannot fix the answer. Two common measures need a set of questions with known right passages:\n* **Recall@$k$** is used here as the share of questions with at least one right passage in the first $k$ results. This version is also called the hit rate. Some sources instead count the share of all right passages that were found, so check the definition.\n* **Mean reciprocal rank** (MRR) also rewards an early hit. Each question scores one divided by the place of its first right passage, or zero if there is none in the first $k$. MRR is the average over all $|Q|$ questions:\n\n$$\n\\text{MRR} = \\frac{1}{|Q|} \\sum_{i=1}^{|Q|} \\frac{1}{\\operatorname{rank}_i}\n$$\n\n**Worked example.** For three questions, the first right passage is in place 1, in place 4 and missing from the first five:\n* $\\text{Recall}@5 = \\frac{1 + 1 + 0}{3} = \\frac{2}{3} \\approx 66.7\\%$.\n* $\\text{MRR}@5 = \\frac{1}{3}\\left( \\frac{1}{1} + \\frac{1}{4} + 0 \\right) = \\frac{1.25}{3} \\approx 0.4167$.\n\n**Then judge the answer.** Three questions, sometimes called the **RAG triad**, show where a poor answer went wrong:\n1. **Context relevance.** Did the search fetch passages that help with the question?\n2. **Groundedness.** Is every claim in the answer supported by those passages?\n3. **Answer relevance.** Does the answer deal with what the person asked?"
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* A model that can read a very long prompt does not need careful retrieval. You can paste in a hundred passages.\n  * *Correction:* Liu et al. (2024, *“Lost in the Middle”*) found that the models they tested used a key passage less well when it stood in the middle of a long prompt. Newer models may behave differently, so test yours. A longer prompt also costs more and takes longer. Choose the number of passages by measuring both recall and the quality of grounded answers on your own questions."
            }
          ],
          "lab": "lab-hybrid-rrf-retrieval",
          "labPrompt": "The question contains an exact fault code. Compare where D1 stands in each list. Then switch to the question in other words. Which list is right now? Move the weight and look for a blend that handles both.",
          "questions": [
            {
              "prompt": "Document A ranks first in dense retrieval and 15th in BM25. What is its reciprocal rank fusion score when the smoothing constant is 60?",
              "answer": "$\\mathrm{RRF}(A)=1/(60+1)+1/(60+15)=1/61+1/75\\approx 0.029727$."
            },
            {
              "prompt": "Document B ranks fourth in dense retrieval and third in BM25. What is its reciprocal rank fusion score when the smoothing constant is 60?",
              "answer": "$\\mathrm{RRF}(B)=1/(60+4)+1/(60+3)=1/64+1/63\\approx 0.031498$."
            },
            {
              "prompt": "Document A has reciprocal rank fusion score 0.029727 and Document B has 0.031498. Which ranks higher after fusion?",
              "answer": "Document B has the larger score. RRF pools rank positions from both retrievers without requiring their raw score scales to match."
            },
            {
              "prompt": "A retrieval-augmented assistant finds a relevant table but a fixed 256-token chunk separates it from its explanatory header. Which retrieval change can help the model use the table correctly?",
              "answer": "Index the small passages and pass their larger parent sections to the generator. The matched chunk still drives retrieval, and the surrounding section restores the header and interpretation."
            },
            {
              "prompt": "A retrieval-augmented assistant has 94% Recall@5 but only 58% answer accuracy. When the relevant chunk is fifth, the model often overlooks it amid four irrelevant chunks. What retrieval stage can reduce this failure?",
              "answer": "Apply a cross-encoder reranker to the retrieved candidates before generating the answer. Promote the most relevant evidence and prune low-scoring distractors."
            }
          ],
          "sources": [
            {
              "label": "Lewis, P., Perez, E., Piktus, A., et al. (2020). Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. Advances in Neural Information Processing Systems (NeurIPS), 33, 9459–9474.",
              "url": "https://arxiv.org/abs/2005.11401"
            },
            {
              "label": "Malkov, Y. A., & Yashunin, D. A. (2020). Efficient and Robust Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs. IEEE Transactions on Pattern Analysis and Machine Intelligence, 42(4), 824–836."
            },
            {
              "label": "Liu, N. F., Lin, K., Hewitt, J., et al. (2024). Lost in the Middle: How Language Models Use Long Contexts. Transactions of the Association for Computational Linguistics (TACL), 12, 157–173."
            }
          ]
        }
      ]
    },
    {
      "id": "continuous-gen",
      "title": "Continuous Generative Models",
      "lessons": [
        {
          "id": "genai-cg-diffusion",
          "intuition": "Imagine drawing a new landscape from a short set of hidden features, or starting with a noisy picture and refining it in steps. The two methods learn different ways to generate an image.",
          "title": "Variational Autoencoders and Denoising Diffusion Probabilistic Models",
          "summary": "Compare a model that generates from a compressed representation with one that gradually cleans up noise. Follow the training objective for each approach.",
          "outcome": "Explain the two parts of the variational autoencoder’s training objective and the reparameterisation trick, mix a picture with noise at any level, and describe what a diffusion model is trained to predict.",
          "markdown": true,
          "concepts": [
            {
              "title": "Variational Autoencoders (VAEs) and the ELBO",
              "text": "Describe a face to someone who will draw it: round, short hair, glasses. A few features are enough for a recognisable picture. An **autoencoder** works in this way. One network, the **encoder**, squeezes a picture into a few numbers called a **code**. A second network, the **decoder**, rebuilds the picture from the code.\n\nTo make a new picture, you would like to choose a new code and decode it. With a plain autoencoder this often fails, because the space between the known codes means nothing to the decoder. A **variational autoencoder** (VAE; Kingma & Welling, 2014) fixes this in two ways:\n* The encoder gives a range instead of one exact code: a middle $\\boldsymbol{\\mu}$ and a spread $\\boldsymbol{\\sigma}$. The decoder must cope with any code from that range.\n* All the ranges are pulled towards the same standard bell curve, so few gaps remain. That bell curve is the **prior**, $p(\\mathbf{z})$.\n\n**In symbols.** The picture is $\\mathbf{x}$, a list of $D$ pixel values. The code is $\\mathbf{z}$, a list of $d$ numbers, usually far fewer than $D$. The encoder is $q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x})$ and the decoder is $p_{\\boldsymbol{\\theta}}(\\mathbf{x} \\mid \\mathbf{z})$.\n\nWe would like to maximise $p_{\\boldsymbol{\\theta}}(\\mathbf{x})$, the probability that the model gives to real pictures. That requires adding up over every possible code, $\\int p_{\\boldsymbol{\\theta}}(\\mathbf{x} \\mid \\mathbf{z}) p(\\mathbf{z})\\, d\\mathbf{z}$, which is not practical. Training raises a floor under its logarithm instead. The floor is the **evidence lower bound** (ELBO):\n\n$$\n\\ln p_{\\boldsymbol{\\theta}}(\\mathbf{x}) \\ge \\mathcal{L}_{\\text{ELBO}}(\\boldsymbol{\\theta}, \\boldsymbol{\\phi}; \\mathbf{x}) = \\underbrace{\\mathbb{E}_{q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x})}\\left[ \\ln p_{\\boldsymbol{\\theta}}(\\mathbf{x} \\mid \\mathbf{z}) \\right]}_{\\text{Reconstruction Fidelity}} - \\underbrace{D_{\\text{KL}}\\left( q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x}) \\,\\|\\, p(\\mathbf{z}) \\right)}_{\\text{Prior Regularization}}\n$$\n\nThe first part rewards a good copy. The second charges for codes that stray from the prior. The charge is a **Kullback–Leibler (KL) divergence**, a measure of how different two sets of probabilities are. For a bell-shaped code, it has an exact formula:\n\n$$\nD_{\\text{KL}}\\left( q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x}) \\,\\|\\, \\mathcal{N}(\\mathbf{0}, \\mathbf{I}_d) \\right) = -\\frac{1}{2} \\sum_{j=1}^d \\left( 1 + \\ln(\\sigma_j^2) - \\mu_j^2 - \\sigma_j^2 \\right)\n$$\n\n**Worked example.** An encoder with two code numbers gives $\\boldsymbol{\\mu} = [1.0, -0.5]$ and $\\boldsymbol{\\sigma} = [0.5, 1.0]$, so $\\boldsymbol{\\sigma}^2 = [0.25, 1.00]$:\n* First number: $1 + \\ln(0.25) - 1.0^2 - 0.25 = 1 - 1.3863 - 1.25 = -1.6363$.\n* Second number: $1 + \\ln(1.0) - (-0.5)^2 - 1.0 = -0.25$.\n* Charge: $-\\frac{1}{2}(-1.6363 - 0.25) \\approx 0.9431$ nats.\n\nIt would be zero only if every middle were $0$ and every spread $1$.\n\n**When the code goes unused.** A strong decoder can sometimes make good pictures without reading the code. The cheapest choice is then to give every picture the same range, the prior itself. The KL charge falls to zero and the code says nothing about the picture. This is **posterior collapse**, because the encoder's range for one picture is also called the **posterior**. Two remedies are common:\n* **KL annealing:** Multiply the charge by a weight that starts near $0$ and rises to $1$ during training. The code becomes useful before the full charge applies.\n* **Free bits:** Set a small allowance $\\lambda_{\\text{fb}}$ and count each code number as at least that much: $\\max(\\lambda_{\\text{fb}}, D_{\\text{KL},j})$. In the example, the two numbers cost about $0.818$ and $0.125$ nats. With an allowance of $0.5$, they count as $0.818$ and $0.5$. Squeezing the second number below $0.5$ saves nothing, so training has no reason to empty it.\n\n**Training through a random draw.** The code is drawn at random, and a slope cannot be passed back through a dice roll. The **reparameterisation trick** rolls the dice first. Draw plain noise $\\boldsymbol{\\epsilon}$, then stretch it and shift it:\n\n$$\n\\mathbf{z} = \\boldsymbol{\\mu}_{\\boldsymbol{\\phi}}(\\mathbf{x}) + \\boldsymbol{\\sigma}_{\\boldsymbol{\\phi}}(\\mathbf{x}) \\odot \\boldsymbol{\\epsilon}\n$$\n\nThe symbol $\\odot$ means multiplying entry by entry. With middle $1$, spread $0.5$ and noise $0.8$, the code is $1 + 0.5 \\times 0.8 = 1.4$. The noise is now just an input, so the slopes with respect to $\\boldsymbol{\\mu}$ and $\\boldsymbol{\\sigma}$ are easy to find."
            },
            {
              "title": "Denoising Diffusion Probabilistic Models (DDPMs)",
              "text": "Drop ink into water and it spreads until the glass is evenly grey. Imagine a film of this played backwards. A **diffusion model** learns to play that film for pictures. It turns noise into a picture in many small steps. VAEs decode in a single step, and their pictures are often blurry. Diffusion can give much sharper ones, at the price of more work.\n\n**Forward: add noise.** This direction needs no learning. At step $t$, shrink the picture a little and add a little noise. The amount is set by a **schedule** of small numbers $\\beta_1, \\dots, \\beta_T$, with $T = 1{,}000$ steps in the original work (Ho et al., 2020): $q(\\mathbf{x}_t \\mid \\mathbf{x}_{t-1}) = \\mathcal{N}(\\sqrt{1 - \\beta_t}\\,\\mathbf{x}_{t-1}, \\beta_t \\mathbf{I})$.\n\n**Jump to any step.** You do not need to walk through every step. Let $\\alpha_t = 1 - \\beta_t$ be the share of signal power kept at step $t$. Multiply the shares up to that step to get $\\bar{\\alpha}_t$, the share still left. Then one mix of the picture $\\mathbf{x}_0$ and noise $\\boldsymbol{\\epsilon}$ is enough:\n\n$$\n\\mathbf{x}_t = \\sqrt{\\bar{\\alpha}_t}\\,\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\boldsymbol{\\epsilon}, \\qquad \\boldsymbol{\\epsilon} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})\n$$\n\n**Worked example.** Suppose $64\\%$ of the signal power is left, so $\\bar{\\alpha}_t = 0.64$. The picture is multiplied by $\\sqrt{0.64} = 0.80$ and the noise by $\\sqrt{0.36} = 0.60$. The **signal-to-noise ratio** is $0.64 / 0.36 \\approx 1.778$. By the last step $\\bar{\\alpha}_T$ is close to $0$, and almost nothing but noise is left.\n\n**Backward: guess the noise.** We made the noisy picture ourselves, so we know exactly which noise went in. The network $\\boldsymbol{\\epsilon}_{\\boldsymbol{\\theta}}$ sees the noisy picture and the step number, and guesses that noise. The loss is the squared difference between the real noise and the guess:\n\n$$\n\\mathcal{L}_{\\text{simple}}(\\boldsymbol{\\theta}) = \\mathbb{E}_{t \\sim \\text{Uniform}(1, T),\\, \\mathbf{x}_0,\\, \\boldsymbol{\\epsilon} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})} \\left[ \\left\\| \\boldsymbol{\\epsilon} - \\boldsymbol{\\epsilon}_{\\boldsymbol{\\theta}}\\left(\\sqrt{\\bar{\\alpha}_t}\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\boldsymbol{\\epsilon},\\, t\\right) \\right\\|_2^2 \\right]\n$$\n\n**Generating.** Start with pure noise. At each step, take away a part of the guessed noise. In most steps, a little fresh noise is added, so that the result does not collapse to an average. Here $\\mathbf{z}$ is the fresh noise and $\\sigma_t$ its size:\n\n$$\n\\mathbf{x}_{t-1} = \\frac{1}{\\sqrt{\\alpha_t}} \\left( \\mathbf{x}_t - \\frac{1 - \\alpha_t}{\\sqrt{1 - \\bar{\\alpha}_t}} \\boldsymbol{\\epsilon}_{\\boldsymbol{\\theta}}(\\mathbf{x}_t, t) \\right) + \\sigma_t \\mathbf{z}, \\qquad \\mathbf{z} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})\n$$\n\nAt the last step no fresh noise is added.\n\n**Putting both ideas together.** Large pictures have millions of pixel values. A **latent diffusion model** first uses an autoencoder to squeeze the picture into a smaller code, runs the diffusion on the code, and decodes the result at the end. Two common designs for the network that guesses the noise are the U-Net, built mainly from convolutions, and the diffusion transformer."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* A model trained with 1,000 noise levels needs 1,000 steps to make a picture.\n  * *Correction:* The network has learned to guess the noise at every level, so it can also be used on a shorter list of levels. **DDIM** (denoising diffusion implicit model; Song et al., 2021) follows a path with no fresh noise and takes larger steps. Often a few dozen steps are enough, and later methods aim for fewer. Too few steps lose quality, so compare the results at several settings."
            }
          ],
          "lab": "lab-diffusion-forward-reverse",
          "labPrompt": "Press “Next 5 steps” and watch both pictures. The left one loses its shape while the right one gains one. Then change the starting noise. Which picture appears? Compare how early the two schedules hide the left picture.",
          "questions": [
            {
              "prompt": "At diffusion step 250 the cumulative signal retention is \\(\\bar\\alpha_{250}=0.36\\). What signal scaling factor multiplies the clean example?",
              "answer": "The factor is $\\sqrt{\\bar\\alpha_{250}}=\\sqrt{0.36}=0.60$."
            },
            {
              "prompt": "At diffusion step 250 the cumulative signal retention is \\(\\bar\\alpha_{250}=0.36\\). What scaling factor multiplies the sampled Gaussian noise?",
              "answer": "The factor is $\\sqrt{1-\\bar\\alpha_{250}}=\\sqrt{0.64}=0.80$."
            },
            {
              "prompt": "At diffusion step 250, 36% of the variance comes from a unit-variance clean coordinate and 64% from independent unit-variance Gaussian noise. What is the power signal-to-noise ratio?",
              "answer": "The ratio is $0.36/0.64=0.5625$. At this step the noise contributes more variance than the signal."
            },
            {
              "prompt": "A VAE's KL divergence to its prior falls to zero and the expressive decoder ignores its latent code. What phenomenon does this indicate?",
              "answer": "This is posterior collapse. The posterior can match the prior for every input while the decoder models the observations without using the latent code."
            },
            {
              "prompt": "How does KL annealing help address posterior collapse in a VAE?",
              "answer": "Start with a small KL penalty weight and increase it toward 1. The warm-up lets the encoder learn informative codes before enforcing full prior regularization."
            },
            {
              "prompt": "How does the free-bits objective reduce the tendency of a VAE to discard its latent code?",
              "answer": "Apply $\\max(\\lambda_{\\mathrm{fb}}, D_{\\mathrm{KL},j})$ to each latent contribution. Below the threshold the cost is flat, so using that initial amount of latent information does not increase the penalty."
            }
          ],
          "sources": [
            {
              "label": "Kingma, D. P., & Welling, M. (2014). Auto-Encoding Variational Bayes. International Conference on Learning Representations (ICLR).",
              "url": "https://arxiv.org/abs/1312.6114"
            },
            {
              "label": "Ho, J., Jain, A., & Abbeel, P. (2020). Denoising Diffusion Probabilistic Models. Advances in Neural Information Processing Systems (NeurIPS), 33, 6840–6851.",
              "url": "https://arxiv.org/abs/2006.11239"
            }
          ]
        }
      ]
    }
  ]
};
