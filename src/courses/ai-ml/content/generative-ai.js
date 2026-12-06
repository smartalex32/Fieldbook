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
          "title": "The Transformer Architecture, Positional Encodings, and KV Caching",
          "summary": "Replacing recurrence with self-attention unlocked massive parallel pretraining on modern GPUs, establishing the Transformer as the universal backbone of large language, vision, and multimodal models. Understanding its tensor shapes, causal masking, rotary positional geometry, and autoregressive KV cache is essential for both training and serving foundation models.",
          "outcome": "Assemble a Multi-Head Self-Attention (MHSA) decoder block with Pre-Norm residual connections, Rotary Position Embeddings (RoPE), and SwiGLU feed-forward layers, and compute Key-Value (KV) cache memory requirements during autoregressive generation.",
          "markdown": true,
          "concepts": [
            {
              "title": "Multi-Head Self-Attention (MHSA) and Causal Masking",
              "text": "A single attention head operates on a low-dimensional subspace $d_k = d_{\\text{model}} / H$. **Multi-Head Self-Attention (MHSA)** runs $H$ parallel heads with distinct learned projections $\\mathbf{W}_i^Q, \\mathbf{W}_i^K \\in \\mathbb{R}^{d_{\\text{model}} \\times d_k}$ and $\\mathbf{W}_i^V \\in \\mathbb{R}^{d_{\\text{model}} \\times d_v}$, allowing different heads to specialize in syntactic, positional, or semantic relationships simultaneously:\n\n$$\n\\operatorname{head}_i = \\operatorname{Attention}\\left(\\mathbf{X}\\mathbf{W}_i^Q,\\, \\mathbf{X}\\mathbf{W}_i^K,\\, \\mathbf{X}\\mathbf{W}_i^V\\right), \\qquad \\operatorname{MHSA}(\\mathbf{X}) = \\operatorname{Concat}(\\operatorname{head}_1, \\dots, \\operatorname{head}_H)\\mathbf{W}^O\n$$\n\nwhere $\\mathbf{W}^O \\in \\mathbb{R}^{(H d_v) \\times d_{\\text{model}}}$ mixes outputs across heads.\n\nIn autoregressive (decoder-only) language models, token $t$ may only attend to tokens at positions $j \\le t$. This is enforced by adding a **causal mask** $\\mathbf{M} \\in \\mathbb{R}^{T \\times T}$ before softmax, where $M_{tj} = 0$ for $j \\le t$ and $M_{tj} = -\\infty$ for $j > t$ (so $e^{-\\infty} = 0$)."
            },
            {
              "title": "Positional Encodings: Sinusoidal to RoPE",
              "text": "Self-attention is inherently **permutation-equivariant**—shuffling input rows produces identically shuffled outputs unless token order is injected.\n* **Absolute Sinusoidal Encoding (Vaswani et al., 2017):** Adds fixed sine/cosine waves of geometrically spaced wavelengths to input token embeddings.\n* **Rotary Position Embedding (RoPE, Su et al., 2024):** Encodes *relative* distance $(m - n)$ directly into the inner product $\\langle \\mathbf{q}_m, \\mathbf{k}_n \\rangle$ by rotating consecutive 2D pairs $(q_{2i}, q_{2i+1})$ of Query and Key vectors at token position $m$ by angle $m\\theta_i$, where $\\theta_i = 10000^{-2i / d_k}$:\n  \n  $$\n  \\begin{bmatrix} q'_{2i} \\\\ q'_{2i+1} \\end{bmatrix} = \\begin{bmatrix} \\cos(m\\theta_i) & -\\sin(m\\theta_i) \\\\ \\sin(m\\theta_i) & \\cos(m\\theta_i) \\end{bmatrix} \\begin{bmatrix} q_{2i} \\\\ q_{2i+1} \\end{bmatrix}\n  $$\n  \n  Because orthogonal rotation matrices satisfy $\\mathbf{R}_m^\\top \\mathbf{R}_n = \\mathbf{R}_{n - m}$, the dot product $(\\mathbf{R}_m \\mathbf{q})^\\top (\\mathbf{R}_n \\mathbf{k}) = \\mathbf{q}^\\top \\mathbf{R}_{n - m} \\mathbf{k}$ depends strictly on relative offset $(n - m)$."
            },
            {
              "title": "Pre-Norm Decoder Block, SwiGLU, and KV Caching",
              "text": "Modern decoder-only Transformers (Llama, Qwen, Mistral) place RMSNorm *before* each sub-layer (**Pre-Norm**) and replace the standard 2-layer MLP with a gated **SwiGLU** feed-forward network ($\\text{FFN}_{\\text{SwiGLU}}(\\mathbf{x}) = (\\operatorname{SiLU}(\\mathbf{x}\\mathbf{W}_1) \\odot (\\mathbf{x}\\mathbf{W}_3))\\mathbf{W}_2$, typically with intermediate dimension $d_{\\text{ff}} \\approx \\frac{8}{3}d_{\\text{model}}$ to keep parameter count equal to $8d_{\\text{model}}^2$):\n\n$$\n\\mathbf{h}'_l = \\mathbf{h}_l + \\operatorname{MHSA}(\\operatorname{RMSNorm}(\\mathbf{h}_l)), \\qquad \\mathbf{h}_{l+1} = \\mathbf{h}'_l + \\operatorname{FFN}_{\\text{SwiGLU}}(\\operatorname{RMSNorm}(\\mathbf{h}'_l))\n$$\n\n\nDuring autoregressive inference, generating token $t+1$ requires the Key and Value vectors of all prior tokens $1 \\dots t$. Rather than recomputing $\\mathbf{K}_{1:t}, \\mathbf{V}_{1:t}$ from scratch at every step ($O(T^2)$ redundant FLOPs), inference engines store past $\\mathbf{K}$ and $\\mathbf{V}$ tensors in GPU memory (**KV Cache**). For a model with $L$ layers, $H_{\\text{kv}}$ key-value heads (with **Grouped-Query Attention, GQA**, $H_{\\text{kv}} < H$ shares keys/values across query head groups), head dimension $d_k$, batch size $B$, sequence length $S$, and $b_{\\text{bytes}}$ bytes per element (`2` for FP16/BF16):\n\n$$\n\\text{KV Cache Memory (bytes)} = 2 \\times L \\times H_{\\text{kv}} \\times d_k \\times B \\times S \\times b_{\\text{bytes}}\n$$\n\n\n**Numerical Example (KV Cache Footprint):** Consider a 7B-parameter Llama-style model with $L = 32$ layers, $H = 32$ query heads, $H_{\\text{kv}} = 8$ GQA key-value heads, $d_k = 128$, precision `BF16` ($2\\,\\text{bytes}$), batch size $B = 1$, and context length $S = 8,192$ tokens:\n* Per token across all layers: $2 \\times 32 \\times 8 \\times 128 \\times 2\\,\\text{bytes} = 131,072\\,\\text{bytes} = 128\\,\\text{KB/token}$.\n* For $S = 8,192$ tokens: $128\\,\\text{KiB} \\times 8,192 = 1,048,576\\,\\text{KiB} = 1.00\\,\\text{GiB}$ (compared to $4.00\\,\\text{GiB}$ without GQA!)."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Multi-Head Attention has $H$ times more parameters and FLOPs than single-head attention of the same model width $d_{\\text{model}}$.\n  * *Correction:* Because each head projects down to $d_k = d_{\\text{model}} / H$, concatenating $H$ heads yields $H \\cdot (d_{\\text{model}} \\cdot \\frac{d_{\\text{model}}}{H}) = d_{\\text{model}}^2$ projection parameters—the **exact same** parameter count and matrix-multiplication FLOPs as a single full-width head, while providing $H$ independent attention distributions."
            }
          ],
          "lab": "lab-rope-kv-calculator",
          "labPrompt": "Vary relative token distance and watch the rotary similarity curve oscillate. Then change context length, batch size, or the number of KV heads and compare the estimated cache size.",
          "questions": [
            {
              "prompt": "Calculation (GQA KV Cache Memory Reduction) · A 70B-parameter Transformer has \\(L = 80\\) layers, \\(H = 64\\) query heads, and head dimension \\(d_k = 128\\). Compare the KV cache memory (in \\(\\text{GB}\\), \\(1\\,\\text{GB} = 10^9\\,\\text{bytes}\\)) for a single sequence (\\(B = 1\\)) of length \\(S = 32,768\\) tokens stored in FP16 (\\(2\\,\\text{bytes/scalar}\\)) under: (a) Standard Multi-Head Attention (\\(H_{\\text{kv}} = 64\\)), and (b) Grouped-Query Attention with \\(H_{\\text{kv}} = 8\\).",
              "answer": "* Formula: $\\text{Bytes} = 2 \\times L \\times H_{\\text{kv}} \\times d_k \\times B \\times S \\times 2$.\n* (a) *Standard MHA ($H_{\\text{kv}} = 64$):*\n\n  $$\n  \\text{Bytes}_{\\text{MHA}} = 2 \\times 80 \\times 64 \\times 128 \\times 1 \\times 32,768 \\times 2 = 85,899,345,920\\,\\text{bytes} \\approx 85.90\\,\\text{GB}\n  $$\n\n* (b) *Grouped-Query Attention ($H_{\\text{kv}} = 8$):*\n\n  $$\n  \\text{Bytes}_{\\text{GQA}} = 2 \\times 80 \\times 8 \\times 128 \\times 1 \\times 32,768 \\times 2 = 10,737,418,240\\,\\text{bytes} \\approx 10.74\\,\\text{GB}\n  $$\n\n* *Interpretation:* GQA reduces KV cache size by an exact factor of $64 / 8 = 8\\times$, reducing one part of the memory budget. For a 70-billion-parameter model, raw 4-bit weights would occupy about 35 GB and the BF16 cache about 10.74 GB. Check quantization metadata, activations, and runtime workspace before concluding that an 80 GB device has sufficient capacity."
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
          "title": "Self-Supervised Pretraining, Tokenization, and Neural Scaling Laws",
          "summary": "Foundation models acquire broad world knowledge and reasoning capabilities without manual labels by predicting missing or next tokens across trillions of bytes of raw text, code, and scientific data. Remarkably, pretraining loss follows predictable power laws spanning orders of magnitude in compute, parameters, and data.",
          "outcome": "Trace Byte-Pair Encoding (BPE) subword tokenization, formulate Causal Language Modeling (CLM) and Perplexity, and apply Kaplan and Chinchilla compute-optimal scaling laws to allocate FLOP budgets between model parameters $N$ and training tokens $D$.",
          "markdown": true,
          "concepts": [
            {
              "title": "Subword Tokenization: Byte-Pair Encoding (BPE)",
              "text": "Raw character sequences are too long ($O(T^2)$ attention), while word-level vocabularies explode in size and fail on unseen technical terms or code identifiers (`Out-Of-Vocabulary`). **Byte-Pair Encoding (BPE)** (Sennrich et al., 2016) constructs a compact vocabulary $\\mathcal{V}$ of size $|\\mathcal{V}| \\in [32\\text{k}, 256\\text{k}]$ by starting from individual UTF-8 bytes ($256$ base tokens) and iteratively merging the most frequent adjacent token pair in a training corpus until $|\\mathcal{V}|$ is reached. Common words remain single tokens (`\"function\"`), while rare STEM terms split into meaningful subwords (`\"electro\"`, `\"magnet\"`, `\"ism\"`)."
            },
            {
              "title": "Self-Supervised Objectives and Perplexity",
              "text": "Given a tokenized sequence $(x_1, x_2, \\dots, x_T) \\in \\mathcal{V}^T$:\n1. **Causal Language Modeling (CLM / Next-Token Prediction):** Factorizes the exact joint sequence probability via the chain rule of probability:\n   \n   $$\n   P_{\\boldsymbol{\\theta}}(x_1, \\dots, x_T) = \\prod_{t=1}^T P_{\\boldsymbol{\\theta}}(x_t \\mid x_{<t})\n   $$\n   \n   minimizing the average token-level cross-entropy loss:\n   \n   $$\n   \\mathcal{L}_{\\text{CLM}}(\\boldsymbol{\\theta}) = -\\frac{1}{T} \\sum_{t=1}^T \\ln P_{\\boldsymbol{\\theta}}(x_t \\mid x_{<t})\n   $$\n   \n2. **Masked Language Modeling (MLM, Devlin et al., 2019):** Used in bidirectional encoders (BERT, ESM protein models), randomly masking $15\\%$ of tokens and predicting masked identities from full left-and-right context.\n\nLanguage model quality is standardly reported via **Perplexity (PPL)**, defined as the exponential of token cross-entropy loss (in nats):\n\n$$\n\\operatorname{PPL} = \\exp\\left(\\mathcal{L}_{\\text{CLM}}\\right) = \\left( \\prod_{t=1}^T P_{\\boldsymbol{\\theta}}(x_t \\mid x_{<t}) \\right)^{-1/T}\n$$\n\nIntuitively, $\\operatorname{PPL}$ equals the **effective branching factor** (average number of equally likely candidate tokens the model is uncertain among at each step). A uniform random guesser over $|\\mathcal{V}| = 50,000$ tokens has $\\mathcal{L}_{\\text{CLM}} = \\ln(50,000) \\approx 10.82\\,\\text{nats}$ and $\\operatorname{PPL} = 50,000$."
            },
            {
              "title": "Neural Scaling Laws (Kaplan vs. Chinchilla)",
              "text": "Hoffmann et al. (2022, **Chinchilla**) proposed an empirical fit for pretraining cross-entropy loss $L(N, D)$ follows a smooth parametric power law in non-embedding parameter count $N$ and training dataset tokens $D$:\n\n$$\nL(N, D) = E + \\frac{A}{N^\\alpha} + \\frac{B}{D^\\beta}\n$$\n\nwhere $E \\approx 1.69\\,\\text{nats}$ is the fitted asymptotic loss floor for this dataset and model family, $A \\approx 406.4, B \\approx 410.7$, $\\alpha \\approx 0.34$, and $\\beta \\approx 0.28$ (Hoffmann et al., 2022).\n\nFor a dense Transformer, training compute $C$ (in FLOPs) is approximated by $C \\approx 6 N D$ ($2ND$ FLOPs for the forward pass + $4ND$ FLOPs for the backward pass). Substituting $D=C/(6N)$ makes the fixed-budget loss a sum of a term that falls with $N$ and a term that rises with $N$. Set its derivative to zero to obtain\n\n$\nN_{\\mathrm{opt}} = \\left[\\frac{\\alpha A}{\\beta B}\\left(\\frac{C}{6}\\right)^\\beta\\right]^{1/(\\alpha+\\beta)}, \\qquad D_{\\mathrm{opt}} = \\frac{C}{6N_{\\mathrm{opt}}}.\n$\n\nWith the coefficients above, the parameter and token exponents are approximately $0.45$ and $0.55$. Another fit in the same study found values close to $0.5$ for both. The often-used $D \\approx 20N$ rule is a rough planning heuristic for the studied regime. The interactive lab minimizes the parametric fit directly.\n\n**Numerical Example (Compute Budget & Chinchilla Allocation):** Suppose a research lab allocates a fixed training compute budget of $C = 1.2 \\times 10^{21}\\,\\text{FLOPs}$.\n* Using $C \\approx 6 N D$ and the planning heuristic $D = 20 N$:\n  \n  $$\n  6 N (20 N) = 120 N^2 = 1.2 \\times 10^{21} \\implies N^2 = 1.0 \\times 10^{19} \\implies N = \\sqrt{10} \\times 10^9 \\approx 3.16 \\times 10^9 \\text{ parameters (3.16B)}\n  $$\n  \n* Corpus size under this heuristic:\n  \n  $$\n  D = 20N = 6.32 \\times 10^{10} \\text{ tokens (63.2B tokens)}\n  $$\n\nFor the same compute budget, minimizing the displayed fit gives about $1.98$ billion parameters and $101$ billion tokens. Report which method generated an estimate because they yield different allocations."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Perplexity values can be compared directly across two models that use *different* tokenizers (e.g., a 32k BPE tokenizer vs. a 128k BPE tokenizer).\n  * *Correction:* Perplexity is measured *per token*. A larger vocabulary merges more characters into each token, making individual tokens harder to predict and artificially inflating per-token PPL even if the model assigns higher probability to the exact same text string! Always compare cross-tokenizer models using **bits-per-byte (BPB)**: $\\text{BPB} = \\frac{\\mathcal{L}_{\\text{CLM}} \\cdot N_{\\text{tokens}}}{\\ln(2) \\cdot N_{\\text{bytes}}}$."
            }
          ],
          "lab": "lab-scaling-law-planner",
          "labPrompt": "Change the GPU count, training days, and FLOPs utilization to set a compute budget. Move the model-size slider and compare the predicted loss with the minimum under the displayed fit.",
          "questions": [
            {
              "prompt": "Calculation (Cross-Entropy to Perplexity & Effective Branching) · A causal language model achieves an average validation cross-entropy loss of \\(\\mathcal{L}_{\\text{CLM}} = 2.0794\\,\\text{nats}\\) on a scientific abstract corpus. Compute the model's Perplexity (\\(\\text{PPL}\\)) and interpret what this number means physically in terms of next-token uncertainty.",
              "answer": "* Perplexity is the natural exponential of cross-entropy in nats:\n\n  $$\n  \\operatorname{PPL} = e^{\\mathcal{L}_{\\text{CLM}}} = e^{2.0794} \\approx 8.00\n  $$\n\n* *Interpretation:* The geometric mean probability assigned to the observed next token is about $1/8$. This gives the same average log loss as assigning probability $1/8$ to each correct token. It does not imply the model considers exactly eight tokens possible at each step."
            },
            {
              "prompt": "Calculation (Pretraining FLOPs and Wall-Clock Time) · You plan to train a \\(1.5\\text{B}\\)-parameter dense Transformer (\\(N = 1.5 \\times 10^9\\)) on \\(D = 30\\text{B}\\) tokens (\\(D = 3.0 \\times 10^{10}\\)) using a cluster of \\(16\\) GPUs, each delivering \\(312\\,\\text{TFLOPS}\\) peak BF16 compute at an achieved Model FLOPs Utilization (MFU) of \\(45\\%\\). Using \\(C \\approx 6ND\\), calculate the total required FLOPs \\(C\\) and the expected training duration in hours.",
              "answer": "* *Total training FLOPs:*\n\n  $$\n  C = 6 \\times (1.5 \\times 10^9) \\times (3.0 \\times 10^{10}) = 2.70 \\times 10^{20}\\,\\text{FLOPs}\n  $$\n\n* *Effective cluster throughput (FLOPs/second):*\n\n  $$\n  \\text{Throughput} = 16 \\times (312 \\times 10^{12}\\,\\text{FLOP/s}) \\times 0.45 = 2.2464 \\times 10^{15}\\,\\text{FLOP/s}\n  $$\n\n* *Training duration:*\n\n  $$\n  t_{\\text{sec}} = \\frac{2.70 \\times 10^{20}}{2.2464 \\times 10^{15}} \\approx 120,192\\,\\text{seconds}\n  $$\n\n\n  $$\n  t_{\\text{hours}} = \\frac{120,192}{3,600} \\approx 33.39\\,\\text{hours}\n  $$\n\n* *Interpretation:* The run completes in roughly $1.39$ days on $16$ GPUs."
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
          "title": "Parameter-Efficient Fine-Tuning: LoRA, QLoRA, and Instruction Tuning",
          "summary": "Base pretrained LLMs are raw next-token predictors—given a question, they often generate more questions rather than answering. Full fine-tuning of a 70B-parameter model requires \\(>500\\,\\text{GB}\\) of GPU memory for optimizer states alone; Parameter-Efficient Fine-Tuning (PEFT) freezes the pretrained weights and adapts behavior using lightweight low-rank updates representing \\(<1\\%\\) of model parameters.",
          "outcome": "Formulate Supervised Fine-Tuning (SFT) with prompt-loss masking, derive Low-Rank Adaptation (LoRA) matrix factorization and parameter/VRAM savings, and explain 4-bit NormalFloat quantization in QLoRA.",
          "markdown": true,
          "concepts": [
            {
              "title": "Supervised Fine-Tuning (SFT) and Loss Masking",
              "text": "To adapt a base model into a domain specialist or instruction follower, we curate high-quality prompt-response pairs $(\\mathbf{x}^{(i)}, \\mathbf{y}^{(i)})$ formatted with special chat delimiters (`<|user|>`, `<|assistant|>`). Crucially, during **Supervised Fine-Tuning (SFT)**, cross-entropy loss is computed **exclusively over the target assistant response tokens** $\\mathbf{y}^{(i)}$, masking out prompt tokens $\\mathbf{x}^{(i)}$ (`label = -100`) so model capacity is not wasted memorizing user queries:\n\n$$\n\\mathcal{L}_{\\text{SFT}}(\\boldsymbol{\\theta}) = -\\frac{1}{\\sum_i |\\mathbf{y}^{(i)}|} \\sum_{i} \\sum_{t=1}^{|\\mathbf{y}^{(i)}|} \\ln P_{\\boldsymbol{\\theta}}\\left(y_t^{(i)} \\,\\middle|\\, \\mathbf{x}^{(i)}, y_{<t}^{(i)}\\right)\n$$"
            },
            {
              "title": "Low-Rank Adaptation (LoRA)",
              "text": "Aghajanyan et al. (2021) showed that weight updates $\\Delta \\mathbf{W} \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ learned during fine-tuning have remarkably low **intrinsic rank**. **LoRA** (Hu et al., 2022) freezes the pretrained weight matrix $\\mathbf{W}_0 \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ and constrains its update to a product of two skinny low-rank matrices $\\mathbf{B} \\in \\mathbb{R}^{d_{\\text{out}} \\times r}$ and $\\mathbf{A} \\in \\mathbb{R}^{r \\times d_{\\text{in}}}$ with rank $r \\ll \\min(d_{\\text{in}}, d_{\\text{out}})$ (typically $r \\in [8, 64]$):\n\n$$\n\\mathbf{h} = \\mathbf{W}_0 \\mathbf{x} + \\frac{\\alpha}{r} \\mathbf{B}\\mathbf{A}\\mathbf{x}\n$$\n\n* **Initialization:** $\\mathbf{A}$ is initialized with random Gaussian noise ($A_{ij} \\sim \\mathcal{N}(0, \\sigma^2)$) and $\\mathbf{B}$ is initialized to **exact zeros** ($\\mathbf{B} = \\mathbf{0}$), ensuring $\\Delta \\mathbf{W} = \\mathbf{B}\\mathbf{A} = \\mathbf{0}$ at step $t = 0$ so fine-tuning begins from the exact pretrained model without initial shock.\n* **Scaling Hyperparameter $\\alpha$:** Scaling by $\\frac{\\alpha}{r}$ keeps gradient magnitudes roughly invariant when changing rank $r$, avoiding the need to retune learning rates across ranks.\n* **Zero Inference Latency:** After training, $\\mathbf{W}_{\\text{merged}} = \\mathbf{W}_0 + \\frac{\\alpha}{r}\\mathbf{B}\\mathbf{A}$ can be added directly into $\\mathbf{W}_0$ offline, introducing **zero** additional latency at inference!"
            },
            {
              "title": "Memory Accounting & QLoRA",
              "text": "Full fine-tuning in mixed precision (`BF16` weights/gradients + `FP32` AdamW master weights, momentum $\\mathbf{m}$, and variance $\\mathbf{v}$) consumes $2 + 2 + (4 + 4 + 4) = 16\\,\\text{bytes per parameter}$ ($112\\,\\text{GB}$ just for static states of a 7B model, before activations!). With LoRA, optimizer states are allocated *only* for the tiny $\\mathbf{A}, \\mathbf{B}$ matrices.\n\n**QLoRA** (Dettmers et al., 2023) pushes memory savings further by:\n1. Quantizing the frozen base weights $\\mathbf{W}_0$ into **4-bit NormalFloat (`NF4`)**, an information-theoretically optimal 16-bin quantile grid tailored to zero-centered normal weight distributions ($\\approx 0.5\\,\\text{bytes/param}$),\n2. Using **Double Quantization** (quantizing the blockwise quantization scaling constants themselves), and\n3. Dequantizing blocks on-the-fly to `BF16` during forward/backward matrix multiplications while keeping LoRA adapters $\\mathbf{A}, \\mathbf{B}$ in `BF16`, enabling fine-tuning of a **65B–70B parameter model on a single $48\\,\\text{GB}$ GPU**.\n\n**Numerical Example (LoRA Parameter Reduction):** Consider a square Transformer projection matrix $\\mathbf{W}_0 \\in \\mathbb{R}^{4096 \\times 4096}$ ($16,777,216$ frozen parameters). Applying LoRA with rank $r = 16$:\n* Trainable parameters: $\\text{Params}(\\mathbf{A}) + \\text{Params}(\\mathbf{B}) = (16 \\times 4096) + (4096 \\times 16) = 65,536 + 65,536 = 131,072$ parameters.\n* Compression ratio: $\\frac{131,072}{16,777,216} = \\frac{2r}{d} = \\frac{32}{4096} = 0.0078125$ (**$0.78\\%$** of original parameters—a $128\\times$ reduction!)."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Applying LoRA solely to Query ($\\mathbf{W}_Q$) and Value ($\\mathbf{W}_V$) attention projections matches full fine-tuning on complex STEM/code tasks.\n  * *Correction:* While early LoRA experiments targeted only $\\mathbf{W}_Q, \\mathbf{W}_V$, Dettmers et al. (2023) and subsequent empirical studies established that applying LoRA to **all linear layers**—including Key, Output, and especially the SwiGLU MLP projections ($\\mathbf{W}_1, \\mathbf{W}_2, \\mathbf{W}_3$)—is essential to match full fine-tuning quality on reasoning-intensive domains."
            }
          ],
          "lab": "lab-lora-rank-memory",
          "labPrompt": "Choose a model profile and base-weight precision, then compare adapter ranks and target modules. Inspect how trainable parameters and estimated static memory change.",
          "questions": [
            {
              "prompt": "Calculation (LoRA Parameter Count & Compression) · You apply LoRA with rank \\(r = 8\\) to all \\(4\\) attention matrices (\\(\\mathbf{W}_Q, \\mathbf{W}_K, \\mathbf{W}_V, \\mathbf{W}_O\\), each of shape \\(2048 \\times 2048\\)) across all \\(L = 24\\) layers of a \\(1.3\\text{B}\\)-parameter Transformer. Calculate the total number of trainable LoRA parameters and what percentage of the \\(1.3 \\times 10^9\\) model parameters are trainable.",
              "answer": "* Each adapted $2048 \\times 2048$ matrix adds $\\mathbf{A} \\in \\mathbb{R}^{8 \\times 2048}$ and $\\mathbf{B} \\in \\mathbb{R}^{2048 \\times 8}$:\n\n  $$\n  \\text{Params per matrix} = 2 \\times (2048 \\times 8) = 32,768\n  $$\n\n* Across $4$ matrices per layer and $24$ layers:\n\n  $$\n  P_{\\text{LoRA}} = 24 \\times 4 \\times 32,768 = 96 \\times 32,768 = 3,145,728 \\text{ parameters } (\\approx 3.15\\text{M})\n  $$\n\n* Percentage of total model parameters:\n\n  $$\n  \\frac{3,145,728}{1.3 \\times 10^9} \\times 100\\% \\approx 0.242\\%\n  $$\n\n* *Interpretation:* Less than one-quarter of $1\\%$ of the model's parameters are updated during fine-tuning."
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
          "summary": "Token-level cross-entropy treats every token error equally—misspelling a conjunction incurs the same penalty as fabricating a hazardous chemical synthesis step or refusing a safe engineering query. Alignment methods train models on pairwise human or AI preference rankings (\\(y_w \\succ y_l\\)) to optimize holistic helpfulness, honesty, and safety without collapsing model fluency.",
          "outcome": "Formulate pairwise human preference learning via the Bradley–Terry model, write the KL-regularized RLHF objective, and derive the Direct Preference Optimization (DPO) closed-form loss that eliminates the separate reward model and RL loop.",
          "markdown": true,
          "concepts": [
            {
              "title": "From one preference to a policy change",
              "text": "Suppose a library assistant can answer with a verified opening time or guess. A reviewer sees both and prefers the verified answer. This pair supplies a training signal even if many different wordings would be acceptable. If a reward model assigns the two answers scores 2 and 1, Bradley–Terry takes the difference, +1, and maps it through 1/(1 + exp(−1)) ≈ 0.73. It estimates a 73% chance the reviewer prefers the verified answer. A reinforcement-learning policy can sample answers, score them and use those scores to raise the probability of useful responses. Keep a reference policy and limit drift so the model keeps other capabilities. Direct preference optimization instead uses recorded pairs to update relative response probabilities. Compare the updated system on fresh library questions with missing or conflicting hours."
            },
            {
              "title": "Bradley–Terry Preference Model and Reward Modeling",
              "text": "Given a prompt $x$ and two candidate completions $(y_w, y_l)$ where human annotators prefer $y_w$ (\"winner\") over $y_l$ (\"loser\"), the **Bradley–Terry model** posits that preference probability follows a logistic sigmoid over latent scalar reward scores $r_{\\boldsymbol{\\phi}}(x, y) \\in \\mathbb{R}$:\n\n$$\nP(y_w \\succ y_l \\mid x) = \\sigma\\left( r_{\\boldsymbol{\\phi}}(x, y_w) - r_{\\boldsymbol{\\phi}}(x, y_l) \\right) = \\frac{1}{1 + \\exp\\left(-(r_{\\boldsymbol{\\phi}}(x, y_w) - r_{\\boldsymbol{\\phi}}(x, y_l))\\right)}\n$$\n\nWe train a **Reward Model** $r_{\\boldsymbol{\\phi}}$ (initialized from the SFT model with a scalar linear head) via maximum likelihood on preference dataset $\\mathcal{D}_{\\text{pref}}$:\n\n$$\n\\mathcal{L}_{\\text{RM}}(\\boldsymbol{\\phi}) = -\\mathbb{E}_{(x, y_w, y_l) \\sim \\mathcal{D}_{\\text{pref}}} \\left[ \\ln \\sigma\\left( r_{\\boldsymbol{\\phi}}(x, y_w) - r_{\\boldsymbol{\\phi}}(x, y_l) \\right) \\right]\n$$"
            },
            {
              "title": "KL-Constrained RLHF and Reward Hacking",
              "text": "**Reinforcement learning primer.** A policy is the model’s probability distribution over the next token given the prompt and previous tokens. A reward model scores a completed response. A value function, called a critic when used to guide the policy update, estimates expected future reward from a partial response. Proximal policy optimization (PPO) updates the policy while discouraging large changes in action probabilities. The [reinforcement learning unit](#course/ai-ml/rlprod-rl-mdp) develops these ideas in full.\n\nOptimizing policy $\\pi_{\\boldsymbol{\\theta}}(y \\mid x)$ solely to maximize $r_{\\boldsymbol{\\phi}}(x, y)$ leads to **reward hacking** (Goodhart's Law): the policy exploits spurious flaws in the imperfect proxy reward model by generating repetitive, sycophantic, or gibberish text that scores artificially high. To prevent the policy from drifting too far from the coherent SFT reference policy $\\pi_{\\text{ref}}$, **RLHF** (Ouyang et al., 2022) maximizes expected reward regularized by a reverse KL divergence penalty scaled by $\\beta > 0$:\n\n$$\n\\max_{\\pi_{\\boldsymbol{\\theta}}} \\mathbb{E}_{x \\sim \\mathcal{D},\\, y \\sim \\pi_{\\boldsymbol{\\theta}}(y \\mid x)} \\left[ r_{\\boldsymbol{\\phi}}(x, y) \\right] - \\beta\\, D_{\\text{KL}}\\left( \\pi_{\\boldsymbol{\\theta}}(y \\mid x) \\,\\|\\, \\pi_{\\text{ref}}(y \\mid x) \\right)\n$$\n\nIn classic RLHF, this objective is optimized using Proximal Policy Optimization (**PPO**, Lesson [Policy Gradients, Actor-Critic, and Proximal Policy Optimization (PPO)](#course/ai-ml/rlprod-rl-pg)), requiring **four** models in memory simultaneously (actor $\\pi_{\\boldsymbol{\\theta}}$, reference $\\pi_{\\text{ref}}$, reward $r_{\\boldsymbol{\\phi}}$, and value critic $V_{\\boldsymbol{\\psi}}$)."
            },
            {
              "title": "Direct Preference Optimization (DPO)",
              "text": "Rafailov et al. (2023) proved that the exact analytical maximizer $\\pi^*(y \\mid x)$ of the KL-regularized RLHF objective has a closed-form Boltzmann relationship with the optimal reward $r^*(x, y)$:\n\n$$\n\\pi^*(y \\mid x) = \\frac{1}{Z(x)} \\pi_{\\text{ref}}(y \\mid x) \\exp\\left( \\frac{1}{\\beta} r^*(x, y) \\right) \\iff r^*(x, y) = \\beta \\ln \\frac{\\pi^*(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)} + \\beta \\ln Z(x)\n$$\n\nSubstituting this reparameterization of $r^*(x, y)$ directly into the Bradley–Terry preference likelihood causes the intractable partition function $\\beta \\ln Z(x)$ to **cancel out identically** between $y_w$ and $y_l$:\n\n$$\n\\mathcal{L}_{\\text{DPO}}(\\boldsymbol{\\theta}; \\pi_{\\text{ref}}) = -\\mathbb{E}_{(x, y_w, y_l) \\sim \\mathcal{D}_{\\text{pref}}} \\left[ \\ln \\sigma\\left( \\beta \\ln \\frac{\\pi_{\\boldsymbol{\\theta}}(y_w \\mid x)}{\\pi_{\\text{ref}}(y_w \\mid x)} - \\beta \\ln \\frac{\\pi_{\\boldsymbol{\\theta}}(y_l \\mid x)}{\\pi_{\\text{ref}}(y_l \\mid x)} \\right) \\right]\n$$\n\nDPO trains the language model directly on offline preference pairs using standard supervised gradient descent—eliminating the reward model, critic network, and online RL sampling instability.\n\n**Numerical Example (DPO Implicit Reward Margin & Loss):** Suppose for prompt $x$ and $\\beta = 0.1$, the log-probabilities of winner $y_w$ and loser $y_l$ under the reference and current policy are:\n* $\\ln \\pi_{\\text{ref}}(y_w \\mid x) = -20.0$, $\\ln \\pi_{\\boldsymbol{\\theta}}(y_w \\mid x) = -18.0 \\implies \\Delta_w = -18.0 - (-20.0) = +2.0\\,\\text{nats}$.\n* $\\ln \\pi_{\\text{ref}}(y_l \\mid x) = -19.0$, $\\ln \\pi_{\\boldsymbol{\\theta}}(y_l \\mid x) = -24.0 \\implies \\Delta_l = -24.0 - (-19.0) = -5.0\\,\\text{nats}$.\n* Implicit reward margin:\n  \n  $$\n  u = \\beta(\\Delta_w - \\Delta_l) = 0.1 \\times (2.0 - (-5.0)) = 0.1 \\times 7.0 = +0.70\n  $$\n  \n* Implicit preference probability: $\\sigma(0.70) = \\frac{1}{1 + e^{-0.70}} \\approx 0.6682$.\n* Sample DPO loss: $\\ell_{\\text{DPO}} = -\\ln(0.6682) \\approx 0.4032\\,\\text{nats}$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* During DPO training, the log-probability of the preferred response $\\ln \\pi_{\\boldsymbol{\\theta}}(y_w \\mid x)$ must strictly increase above its initial SFT value $\\ln \\pi_{\\text{ref}}(y_w \\mid x)$.\n  * *Correction:* DPO depends only on the *difference* $\\Delta_w - \\Delta_l$. Empirically, DPO often lowers the absolute probabilities of *both* $y_w$ and $y_l$ while pushing $\\ln \\pi_{\\boldsymbol{\\theta}}(y_l \\mid x)$ down much faster than $\\ln \\pi_{\\boldsymbol{\\theta}}(y_w \\mid x)$ (known as likelihood displacement), which can degrade generation quality if $\\beta$ is too small or learning rates are too high."
            }
          ],
          "lab": "lab-dpo-beta-dynamics",
          "labPrompt": "Set the DPO preference margin above and below zero. Compare the pair loss and gradient weight as you change beta. Use the separate illustrative curve to explore how a proxy score can diverge from the true target.",
          "questions": [
            {
              "prompt": "Calculation (Bradley–Terry Preference Probability & Reward Loss) · A reward model assigns scalar scores \\(r_{\\boldsymbol{\\phi}}(x, y_w) = 2.4\\) to the human-preferred engineering summary and \\(r_{\\boldsymbol{\\phi}}(x, y_l) = 1.0\\) to the rejected summary. Compute the model's predicted preference probability \\(P(y_w \\succ y_l \\mid x)\\) and the corresponding pairwise reward loss \\(\\mathcal{L}_{\\text{RM}}\\) (in nats).",
              "answer": "* Score difference: $\\Delta r = 2.4 - 1.0 = 1.4$.\n* Predicted probability:\n\n  $$\n  P(y_w \\succ y_l \\mid x) = \\sigma(1.4) = \\frac{1}{1 + e^{-1.4}} \\approx \\frac{1}{1 + 0.2466} \\approx 0.8022 \\quad (80.22\\%)\n  $$\n\n* Pairwise loss:\n\n  $$\n  \\mathcal{L}_{\\text{RM}} = -\\ln(0.80218) \\approx 0.2204\\,\\text{nats}\n  $$\n\n* *Interpretation:* Because the reward margin is $+1.4$, the reward model assigns an $80.2\\%$ probability to the human preference and incurs a low loss of $0.2204\\,\\text{nats}$."
            },
            {
              "prompt": "Decision-Making (Choosing SFT vs. DPO vs. RLHF) · An aerospace engineering team has a 8B-parameter base LLM and wants to deploy an internal assistant that: (1) outputs valid JSON flight-telemetry schemas, and (2) avoids fabricating unverified FAA regulation citations when documentation is ambiguous. They have \\(10,000\\) verified JSON input-output examples and \\(5,000\\) pairs of candidate answers ranked by senior certification engineers. Outline the exact two-stage post-training pipeline and justify the choice of algorithms.",
              "answer": "* *Stage 1 (Supervised Fine-Tuning with QLoRA/LoRA):* Train the base 8B model on the $10,000$ verified JSON pairs using SFT with prompt-token loss masking. SFT teaches the exact structural output syntax and domain vocabulary that a base next-token model lacks.\n* *Stage 2 (Direct Preference Optimization — DPO):* Using the Stage-1 SFT checkpoint as $\\pi_{\\text{ref}}$, train $\\pi_{\\boldsymbol{\\theta}}$ on the $5,000$ engineer-ranked preference pairs via DPO ($\\beta \\approx 0.1$). DPO directly penalizes plausible-sounding fabricated citations ($y_l$) relative to calibrated, cautious responses ($y_w$) while requiring only 2 models in VRAM rather than 4-model PPO."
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
          "title": "Retrieval-Augmented Generation, Dense Embeddings, and Evaluation",
          "summary": "Parametric LLM weights are static snapshots frozen at pretraining time, cannot access private corporate engineering manuals, and hallucinate when asked about obscure facts. Retrieval-Augmented Generation (RAG) grounds generation in external, auditable knowledge bases dynamically at query time without retraining model weights.",
          "outcome": "Architect a Retrieval-Augmented Generation (RAG) pipeline combining chunking, bi-encoder dense embeddings, hybrid BM25 lexical search, and cross-encoder reranking, and evaluate retrieval quality using Recall@$k$ and Mean Reciprocal Rank (MRR).",
          "markdown": true,
          "concepts": [
            {
              "title": "Dense Embeddings, Contrastive InfoNCE, and Hybrid Search",
              "text": "A **bi-encoder** embedding model $E_{\\boldsymbol{\\theta}}$ maps any text passage $d$ or user query $q$ into a unit-normalized dense vector $\\mathbf{v} = \\frac{E_{\\boldsymbol{\\theta}}(d)}{\\|E_{\\boldsymbol{\\theta}}(d)\\|_2} \\in \\mathbb{R}^m$ ($m \\in [384, 3072]$), so cosine similarity simplifies to an inner product $\\operatorname{sim}(q, d) = \\mathbf{v}_q^\\top \\mathbf{v}_d$. Bi-encoders are trained via **InfoNCE contrastive loss** over in-batch negatives $\\{d_j^-\\}$ with temperature $\\tau > 0$:\n\n$$\n\\mathcal{L}_{\\text{InfoNCE}} = -\\ln \\frac{\\exp(\\mathbf{v}_q^\\top \\mathbf{v}_{d^+} / \\tau)}{\\exp(\\mathbf{v}_q^\\top \\mathbf{v}_{d^+} / \\tau) + \\sum_{j} \\exp(\\mathbf{v}_q^\\top \\mathbf{v}_{d_j^-} / \\tau)}\n$$\n\nBecause dense embeddings can miss exact part numbers, chemical formulas, or error codes (`\"ERR_0x80042\"`), production pipelines combine dense vector search (**HNSW** — Hierarchical Navigable Small World approximate nearest neighbor graphs, $O(\\ln N)$ search) with sparse lexical keyword matching (**BM25**) via **Reciprocal Rank Fusion (RRF)**:\n\n$$\n\\operatorname{RRF}(d) = \\sum_{r \\in \\{\\text{dense}, \\text{BM25}\\}} \\frac{1}{k_{\\text{rrf}} + \\operatorname{rank}_r(d)}, \\qquad k_{\\text{rrf}} = 60\n$$"
            },
            {
              "title": "Cross-Encoder Reranking and Retrieval Metrics",
              "text": "Bi-encoders encode $q$ and $d$ separately (enabling offline indexing of millions of chunks), sacrificing fine-grained token-by-token cross-attention between query and document. Therefore, a two-stage pipeline retrieves the top $K = 50\\text{--}100$ candidates with fast hybrid bi-encoder/BM25 search, then scores `(q, d)` pairs jointly using a **Cross-Encoder Reranker** to select the top $k = 3\\text{--}5$ chunks injected into the LLM prompt.\n\nRetrieval quality is evaluated independently of LLM generation using:\n* **Recall@$k$:** Fraction of queries for which at least one ground-truth relevant chunk appears within the top-$k$ retrieved results.\n* **Mean Reciprocal Rank (MRR@$k$):** Average inverse rank of the *first* relevant chunk across $|Q|$ queries (zero if absent from top $k$):\n  \n  $$\n  \\text{MRR} = \\frac{1}{|Q|} \\sum_{i=1}^{|Q|} \\frac{1}{\\operatorname{rank}_i}\n  $$\n  \nGeneration faithfulness is audited via the **RAG Triad**: (1) *Context Relevance* (did retrieval fetch the right facts?), (2) *Groundedness / Faithfulness* (are all claims in the answer entailed by the retrieved chunks?), and (3) *Answer Relevance* (does the answer address the user's prompt?).\n\n**Numerical Example (Reciprocal Rank Fusion & MRR):** Across $3$ queries, the first relevant document appears at rank $1$ for Query 1, rank $4$ for Query 2, and is not retrieved in top-$5$ for Query 3 ($\\text{RR}_3 = 0$).\n* $\\text{Recall}@5 = \\frac{1 + 1 + 0}{3} = \\frac{2}{3} \\approx 66.7\\%$.\n* $\\text{MRR}@5 = \\frac{1}{3}\\left( \\frac{1}{1} + \\frac{1}{4} + 0 \\right) = \\frac{1.25}{3} \\approx 0.4167$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Simply stuffing $100$ retrieved chunks into a long-context LLM ($128\\text{k}$ context window) eliminates the need for chunking and reranking.\n  * *Correction:* Liu et al. (2024, *\"Lost in the Middle\"*) demonstrated that LLM retrieval accuracy degrades sharply when key facts are buried in the middle of long contexts, while token latency and cost scale linearly/quadratically with prompt length. Reranking can reduce irrelevant context. Choose the retrieval budget by comparing retrieval recall and grounded answer quality on the target evaluation set."
            }
          ],
          "lab": "lab-hybrid-rrf-retrieval",
          "labPrompt": "Choose an exact-code or conceptual query in the synthetic hardware corpus. Compare the ranked results at the dense-only and lexical-only endpoints, then choose a blend and inspect how reciprocal-rank fusion changes the order.",
          "questions": [
            {
              "prompt": "Calculation (Reciprocal Rank Fusion Score) · In a retrieval pipeline using RRF with smoothing constant \\(k_{\\text{rrf}} = 60\\), Document A is ranked \\(\\#1\\) by dense vector search and \\(\\#15\\) by BM25 keyword search. Document B is ranked \\(\\#4\\) by dense vector search and \\(\\#3\\) by BM25 keyword search. Compute the exact RRF score for both documents and determine which document is ranked higher after fusion.",
              "answer": "* Formula: $\\operatorname{RRF}(d) = \\frac{1}{60 + \\operatorname{rank}_{\\text{dense}}(d)} + \\frac{1}{60 + \\operatorname{rank}_{\\text{BM25}}(d)}$.\n* *Document A ($\\text{rank}_{\\text{dense}} = 1, \\text{rank}_{\\text{BM25}} = 15$):*\n\n  $$\n  \\operatorname{RRF}(A) = \\frac{1}{60 + 1} + \\frac{1}{60 + 15} = \\frac{1}{61} + \\frac{1}{75} \\approx 0.016393 + 0.013333 = 0.029727\n  $$\n\n* *Document B ($\\text{rank}_{\\text{dense}} = 4, \\text{rank}_{\\text{BM25}} = 3$):*\n\n  $$\n  \\operatorname{RRF}(B) = \\frac{1}{60 + 4} + \\frac{1}{60 + 3} = \\frac{1}{64} + \\frac{1}{63} \\approx 0.015625 + 0.015873 = 0.031498\n  $$\n\n* *Interpretation:* Because $\\operatorname{RRF}(B) = 0.03150 > \\operatorname{RRF}(A) = 0.02973$, **Document B** ranks higher; RRF rewards documents that achieve strong consensus across both retrieval modalities without requiring score calibration between cosine similarities and unbounded BM25 scores."
            },
            {
              "prompt": "Diagnosis (Low Answer Quality Despite High Recall@5) · A biomedical RAG system achieves \\(\\text{Recall}@5 = 94\\%\\) on a benchmark dataset, meaning the gold-standard clinical paragraph is nearly always present in the top-5 retrieved chunks. However, end-to-end answer accuracy is only \\(58\\%\\), with the LLM frequently answering “The provided context does not contain this information.” Diagnose two likely failure modes between retrieval and generation and propose concrete fixes.",
              "answer": "* *Failure Mode 1 (Chunk Fragmentation / Lost Context):* Splitting documents into fixed 256-token chunks separated the relevant numerical dosage table from its section header, leaving the retrieved chunk ambiguous without surrounding context. *Fix:* Implement **parent-document / small-to-big retrieval** (index small child chunks for sharp embedding similarity, but pass the surrounding 1,024-token parent section to the LLM).\n* *Failure Mode 2 (Lost in the Middle / Distractor Dilution):* When the gold chunk sits at rank $4$ or $5$ surrounded by 4 noisy distractor chunks, weaker LLMs miss the needle. *Fix:* Add a **cross-encoder reranker** to promote the true answer to rank $\\#1$ and prune low-scoring distractors below a relevance threshold."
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
          "title": "Variational Autoencoders and Denoising Diffusion Probabilistic Models",
          "summary": "Generating continuous high-dimensional data—such as photorealistic images, 3D protein structures, or fluid velocity fields—requires learning complex probability densities \\(p_{\\boldsymbol{\\theta}}(\\mathbf{x})\\) over \\(\\mathbb{R}^D\\). Latent-variable VAEs and iterative Denoising Diffusion models transform intractable marginal likelihoods into tractable variational and score-matching objectives.",
          "outcome": "Derive the Evidence Lower Bound (ELBO) and reparameterization trick for Variational Autoencoders (VAEs), and formulate the forward Gaussian noising schedule and reverse noise-prediction objective of Denoising Diffusion Probabilistic Models (DDPMs).",
          "markdown": true,
          "concepts": [
            {
              "title": "Variational Autoencoders (VAEs) and the ELBO",
              "text": "A **VAE** (Kingma & Welling, 2014) models observed data $\\mathbf{x} \\in \\mathbb{R}^D$ as generated from a low-dimensional latent variable $\\mathbf{z} \\in \\mathbb{R}^d$ with prior $p(\\mathbf{z}) = \\mathcal{N}(\\mathbf{0}, \\mathbf{I}_d)$ and decoder likelihood $p_{\\boldsymbol{\\theta}}(\\mathbf{x} \\mid \\mathbf{z})$. Because the marginal likelihood $p_{\\boldsymbol{\\theta}}(\\mathbf{x}) = \\int p_{\\boldsymbol{\\theta}}(\\mathbf{x} \\mid \\mathbf{z}) p(\\mathbf{z})\\, d\\mathbf{z}$ is intractable, we introduce a neural **encoder (inference network)** $q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x}) = \\mathcal{N}(\\boldsymbol{\\mu}_{\\boldsymbol{\\phi}}(\\mathbf{x}), \\operatorname{diag}(\\boldsymbol{\\sigma}_{\\boldsymbol{\\phi}}^2(\\mathbf{x})))$. By Jensen's inequality, $\\ln p_{\\boldsymbol{\\theta}}(\\mathbf{x})$ is lower-bounded by the **Evidence Lower Bound (ELBO)**:\n\n$$\n\\ln p_{\\boldsymbol{\\theta}}(\\mathbf{x}) \\ge \\mathcal{L}_{\\text{ELBO}}(\\boldsymbol{\\theta}, \\boldsymbol{\\phi}; \\mathbf{x}) = \\underbrace{\\mathbb{E}_{q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x})}\\left[ \\ln p_{\\boldsymbol{\\theta}}(\\mathbf{x} \\mid \\mathbf{z}) \\right]}_{\\text{Reconstruction Fidelity}} - \\underbrace{D_{\\text{KL}}\\left( q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x}) \\,\\|\\, p(\\mathbf{z}) \\right)}_{\\text{Prior Regularization}}\n$$\n\nFor diagonal Gaussian $q_{\\boldsymbol{\\phi}}$ and standard normal $p(\\mathbf{z}) = \\mathcal{N}(\\mathbf{0}, \\mathbf{I}_d)$, the KL term has an exact closed form:\n\n$$\nD_{\\text{KL}}\\left( q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x}) \\,\\|\\, \\mathcal{N}(\\mathbf{0}, \\mathbf{I}_d) \\right) = -\\frac{1}{2} \\sum_{j=1}^d \\left( 1 + \\ln(\\sigma_j^2) - \\mu_j^2 - \\sigma_j^2 \\right)\n$$\n\nTo backpropagate gradients through stochastic sampling $\\mathbf{z} \\sim q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x})$, the **reparameterization trick** isolates randomness into an auxiliary noise variable $\\boldsymbol{\\epsilon} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I}_d)$:\n\n$$\n\\mathbf{z} = \\boldsymbol{\\mu}_{\\boldsymbol{\\phi}}(\\mathbf{x}) + \\boldsymbol{\\sigma}_{\\boldsymbol{\\phi}}(\\mathbf{x}) \\odot \\boldsymbol{\\epsilon}\n$$"
            },
            {
              "title": "Denoising Diffusion Probabilistic Models (DDPMs)",
              "text": "**DDPMs** (Ho et al., 2020) achieve sharper sample fidelity than VAEs by replacing a single-step decoder with a Markov chain of $T$ incremental Gaussian denoising steps ($T = 1,000$):\n1. **Forward Diffusion Process ($q$):** Gradually corrupts clean data $\\mathbf{x}_0$ with variance schedule $\\beta_1, \\dots, \\beta_T \\in (0, 1)$: $q(\\mathbf{x}_t \\mid \\mathbf{x}_{t-1}) = \\mathcal{N}(\\sqrt{1 - \\beta_t}\\mathbf{x}_{t-1}, \\beta_t \\mathbf{I})$. Defining $\\alpha_t = 1 - \\beta_t$ and cumulative product $\\bar{\\alpha}_t = \\prod_{s=1}^t \\alpha_s$, we can sample $\\mathbf{x}_t$ at **any arbitrary step $t$ in closed form**:\n   \n   $$\n   \\mathbf{x}_t = \\sqrt{\\bar{\\alpha}_t}\\,\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\,\\boldsymbol{\\epsilon}, \\qquad \\boldsymbol{\\epsilon} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})\n   $$\n   \n   As $t \\to T$, $\\bar{\\alpha}_T \\to 0$, so $\\mathbf{x}_T \\approx \\mathcal{N}(\\mathbf{0}, \\mathbf{I})$ becomes pure isotropic Gaussian noise.\n2. **Reverse Denoising Training Objective:** A U-Net or Diffusion Transformer (DiT) $\\boldsymbol{\\epsilon}_{\\boldsymbol{\\theta}}(\\mathbf{x}_t, t)$ is trained to predict the exact noise vector $\\boldsymbol{\\epsilon}$ added at step $t$ via simple MSE loss:\n   \n   $$\n   \\mathcal{L}_{\\text{simple}}(\\boldsymbol{\\theta}) = \\mathbb{E}_{t \\sim \\text{Uniform}(1, T),\\, \\mathbf{x}_0,\\, \\boldsymbol{\\epsilon} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})} \\left[ \\left\\| \\boldsymbol{\\epsilon} - \\boldsymbol{\\epsilon}_{\\boldsymbol{\\theta}}\\left(\\sqrt{\\bar{\\alpha}_t}\\mathbf{x}_0 + \\sqrt{1 - \\bar{\\alpha}_t}\\boldsymbol{\\epsilon},\\, t\\right) \\right\\|_2^2 \\right]\n   $$\n   \n   At generation time, starting from $\\mathbf{x}_T \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})$, each reverse step removes predicted noise:\n   \n   $$\n   \\mathbf{x}_{t-1} = \\frac{1}{\\sqrt{\\alpha_t}} \\left( \\mathbf{x}_t - \\frac{1 - \\alpha_t}{\\sqrt{1 - \\bar{\\alpha}_t}} \\boldsymbol{\\epsilon}_{\\boldsymbol{\\theta}}(\\mathbf{x}_t, t) \\right) + \\sigma_t \\mathbf{z}, \\qquad \\mathbf{z} \\sim \\mathcal{N}(\\mathbf{0}, \\mathbf{I})\n   $$\n   \n   Modern **Latent Diffusion Models** (Stable Diffusion) combine both paradigms: a pretrained VAE compresses high-resolution pixels into a compact latent space, and a Diffusion Transformer runs fast denoising in latent space.\n\n**Numerical Example (VAE KL Divergence & DDPM Signal-to-Noise Ratio):**\n* *VAE KL:* Suppose a 2D latent encoder outputs $\\boldsymbol{\\mu} = [1.0, -0.5]^\\top$ and $\\boldsymbol{\\sigma} = [0.5, 1.0]^\\top$ ($\\boldsymbol{\\sigma}^2 = [0.25, 1.00]^\\top$).\n  \n  $$\n  D_{\\text{KL}} = -\\frac{1}{2} \\left[ (1 + \\ln(0.25) - 1.0^2 - 0.25) + (1 + \\ln(1.0) - (-0.5)^2 - 1.0) \\right]\n  $$\n  \n  \n  $$\n  D_{\\text{KL}} = -\\frac{1}{2} \\left[ (1 - 1.3863 - 1.25) + (1 + 0 - 0.25 - 1.0) \\right] = -\\frac{1}{2}[-1.6363 - 0.25] = +0.9431\\,\\text{nats}\n  $$\n  \n* *DDPM Forward Step:* If $\\bar{\\alpha}_t = 0.64$, then signal scale $\\sqrt{\\bar{\\alpha}_t} = 0.80$, noise scale $\\sqrt{1 - \\bar{\\alpha}_t} = \\sqrt{0.36} = 0.60$, and Signal-to-Noise Ratio $\\text{SNR}(t) = \\frac{\\bar{\\alpha}_t}{1 - \\bar{\\alpha}_t} = \\frac{0.64}{0.36} \\approx 1.778$."
            },
            {
              "title": "Common Misconceptions",
              "text": "* *Misconception:* Generating an image with a trained DDPM always requires running all $T = 1,000$ reverse diffusion steps sequentially.\n  * *Correction:* While DDPMs are trained on $T = 1,000$ discrete steps, formulating the reverse process as a deterministic Probability Flow ODE (**DDIM**, Song et al., 2021; or **Flow Matching / Rectified Flow**) allows high-fidelity generation in just **$10\\text{--}30$ solver steps** ($30\\text{--}100\\times$ faster inference)."
            }
          ],
          "lab": "lab-diffusion-forward-reverse",
          "labPrompt": "Compare the linear and cosine schedules while moving the diffusion step. Switch on the oracle reverse path to see the reconstruction possible when the original noise is known.",
          "questions": [
            {
              "prompt": "Calculation (DDPM Forward Diffusion Schedule) · In a diffusion model, at timestep \\(t = 250\\), the cumulative signal retention parameter is \\(\\bar{\\alpha}_{250} = 0.36\\). Compute: (a) The signal scaling factor \\(\\sqrt{\\bar{\\alpha}_{250}}\\), (b) The noise scaling factor \\(\\sqrt{1 - \\bar{\\alpha}_{250}}\\), and (c) The Signal-to-Noise Ratio \\(\\text{SNR}(250) = \\frac{\\bar{\\alpha}_{250}}{1 - \\bar{\\alpha}_{250}}\\).",
              "answer": "* (a) Signal scale: $\\sqrt{\\bar{\\alpha}_{250}} = \\sqrt{0.36} = 0.60$.\n* (b) Noise scale: $\\sqrt{1 - \\bar{\\alpha}_{250}} = \\sqrt{1 - 0.36} = \\sqrt{0.64} = 0.80$.\n* (c) Signal-to-Noise Ratio:\n\n  $$\n  \\text{SNR}(250) = \\frac{0.36}{0.64} = \\frac{9}{16} = 0.5625\n  $$\n\n* *Interpretation:* For a unit-variance clean coordinate and independently sampled unit Gaussian noise, at $t = 250$ $36\\%$ of the variance comes from the clean image and $64\\%$ comes from added Gaussian noise ($\\text{SNR} < 1$)."
            },
            {
              "prompt": "Diagnosis (Posterior Collapse in VAEs) · While training a VAE with an expressive autoregressive decoder on text/images, the training ELBO converges, the KL divergence term \\(D_{\\text{KL}}(q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x}) \\,\\|\\, p(\\mathbf{z}))\\) drops to \\(0.000\\,\\text{nats}\\), and generated samples ignore the latent code \\(\\mathbf{z}\\) completely. Identify this phenomenon and list two standard remedies.",
              "answer": "* *Diagnosis:* **Posterior Collapse** (KL vanishing). Early in training, when $\\mathbf{z}$ is still noisy and uninformative, the optimizer minimizes the KL penalty by setting $q_{\\boldsymbol{\\phi}}(\\mathbf{z} \\mid \\mathbf{x}) = \\mathcal{N}(\\mathbf{0}, \\mathbf{I})$ for every input $\\mathbf{x}$, while the powerful decoder learns to ignore $\\mathbf{z}$ and model $p(\\mathbf{x})$ unconditionally.\n* *Remedies:*\n  1. **KL Annealing ($\\beta$-warmup):** Multiply the KL term by a weight $\\beta_t$ that starts at $0$ and anneals linearly to $1.0$ over the first several epochs, allowing the encoder to organize informative latent codes before full prior regularization applies.\n  2. **Free Bits:** Clamp the minimum KL penalty per latent dimension $j$ at a threshold $\\lambda_{\\text{fb}}$ ($\\sum_j \\max(\\lambda_{\\text{fb}}, D_{\\text{KL}, j})$) so the encoder is not penalized for encoding up to $\\lambda_{\\text{fb}}$ nats of information per dimension."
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
