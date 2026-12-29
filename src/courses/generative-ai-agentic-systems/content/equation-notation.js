export default {
  "causal-attention": {
    "q": "Query vector for the token being processed.",
    "k_i": "Key vector at allowed position i.",
    "v_i": "Value vector at allowed position i.",
    "d": "Number of components in the query and key vectors.",
    "s_i": "Scaled dot-product score for position i.",
    "s_j": "Scaled score for position j in the softmax denominator.",
    "a_i": "Normalised attention weight for position i.",
    "i": "Index of the position whose score or weight is being evaluated.",
    "j": "Index over allowed positions when normalising the weights.",
    "y": "Attention output vector, the weighted sum of value vectors."
  },
  "sampling-and-reasoning": {
    "z_i": "Unitless logit for token i.",
    "z_j": "Unitless logit for token j in the sum over candidates.",
    "τ": "Positive unitless temperature controlling the spread of token probabilities.",
    "p_i": "Sampling probability for token i.",
    "i": "Index of a candidate token.",
    "j": "Index over all candidate tokens in the denominator."
  },
  "kv-cache": {
    "M_KV": "Memory for cached keys and values, in bytes.",
    "L": "Number of model layers.",
    "H_KV": "Number of key/value heads per layer.",
    "d": "Number of scalars in a key or value vector per head.",
    "S": "Number of simultaneous sequences.",
    "T": "Number of live tokens per sequence in the equal-length model.",
    "b_KV": "Bytes per cached scalar."
  },
  "context-and-memory": {
    "E": "Remaining context capacity for evidence, in tokens.",
    "W": "Total shared context window, in tokens.",
    "I": "Tokens used for required instructions and the current request.",
    "H": "Tokens used for the selected history.",
    "R": "Tokens reserved for generated output."
  },
  "ranking-and-retrieval": {
    "q": "Vector representation of the query.",
    "d": "Candidate chunk or its vector representation.",
    "F": "Reciprocal rank fusion score for the indicated candidate.",
    "r": "Index of a retrieved list.",
    "c": "Positive smoothing constant for reciprocal rank fusion.",
    "rank_r": "One-based position of the candidate in list r.",
    "rank": "One-based position of the candidate in the retrieved list."
  },
  "evaluation-baselines": {
    "C": "Token-only cost in US dollars.",
    "n_in": "Number of billed input tokens across all attempts.",
    "n_out": "Number of billed output tokens across all attempts.",
    "r_in": "Input price in US dollars per million tokens.",
    "r_out": "Output price in US dollars per million tokens."
  },
  "weights-and-training": {
    "N": "Number of weights stored for the model.",
    "b": "Number of bits used to store each weight.",
    "M_W": "Memory occupied by model weights alone, in bytes before metadata and padding.",
  },
};
