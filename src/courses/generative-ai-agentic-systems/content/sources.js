const catalog = {
  stanford: ['Hashimoto and Liang, Stanford CS336 (2025), Spring schedule and assignments', 'https://cs336.stanford.edu/spring2025/index.html'],
  berkeley: ['Song and Chen, UC Berkeley RDI CS 294/194-196 (2024), syllabus', 'https://github.com/rdi-berkeley/llm-agents-mooc/blob/main/f24.md'],
  attention: ['Vaswani et al. (2017), Attention Is All You Need, §3', 'https://arxiv.org/abs/1706.03762'],
  sampling: ['Holtzman et al. (2020), The Curious Case of Neural Text Degeneration, §§2–3', 'https://arxiv.org/abs/1904.09751'],
  diffusion: ['Ho, Jain and Abbeel (2020), Denoising Diffusion Probabilistic Models, §2', 'https://arxiv.org/abs/2006.11239'],
  moe: ['Fedus, Zoph and Shazeer (2022), Switch Transformers, §2', 'https://arxiv.org/abs/2101.03961'],
  lora: ['Hu et al. (2022), LoRA: Low-Rank Adaptation of Large Language Models, §4', 'https://arxiv.org/abs/2106.09685'],
  gqa: ['Ainslie et al. (2023), GQA, §2', 'https://arxiv.org/abs/2305.13245'],
  serving: ['Kwon et al. (2023), PagedAttention, §§2–4', 'https://arxiv.org/abs/2309.06180'],
  rag: ['Lewis et al. (2020), Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks, §2', 'https://arxiv.org/abs/2005.11401'],
  context: ['Liu et al. (2024), Lost in the Middle, §§2–3', 'https://arxiv.org/abs/2307.03172'],
  rrf: ['Cormack, Clarke and Büttcher (2009), Reciprocal Rank Fusion', 'https://research.google/pubs/reciprocal-rank-fusion-outperforms-condorcet-and-individual-rank-learning-methods/'],
  verification: ['Chen, Choi and Durrett (2021), Can NLI Models Verify QA Systems’ Predictions?', 'https://arxiv.org/abs/2104.08731'],
  react: ['Yao et al. (2023), ReAct: Synergizing Reasoning and Acting in Language Models, §2', 'https://arxiv.org/abs/2210.03629'],
  workflows: ['Schluntz and Zhang (2024), Building effective agents, Workflows and Agents', 'https://www.anthropic.com/research/building-effective-agents'],
  risk: ['NIST (2024), AI 600-1, Generative AI Profile, §§2–3', 'https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence'],
  mcp: ['Model Context Protocol 2025-11-25, Tools', 'https://modelcontextprotocol.io/specification/2025-11-25/server/tools'],
  lifecycle: ['Model Context Protocol 2025-11-25, Lifecycle', 'https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle'],
  mcpVersion: ['Model Context Protocol 2026-07-28, Versioning', 'https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning'],
  a2a: ['Agent2Agent v1.0.1, Specification, §§2.2, 3 and 3.6', 'https://a2a-protocol.org/v1.0.1/specification/'],
  schema: ['JSON Schema Draft 2020-12, Validation', 'https://json-schema.org/draft/2020-12'],
  ollama: ['Ollama, Generate a chat message, accessed 2026-12-05', 'https://docs.ollama.com/api/chat'],
  hosted: ['OpenAI, Chat API reference, accessed 2026-12-05', 'https://developers.openai.com/api/reference/resources/chat'],
  vllmCache: ['vLLM v0.22.0, Engine arguments', 'https://docs.vllm.ai/en/v0.22.0/configuration/engine_args/'],
  vllm: ['vLLM v0.10.2, OpenAI-compatible server', 'https://docs.vllm.ai/en/v0.10.2/serving/openai_compatible_server.html'],
  gguf: ['GGML project, GGUF specification, accessed 2026-12-05', 'https://github.com/ggml-org/ggml/blob/master/docs/gguf.md'],
  skills: ['Agent Skills, Format specification, accessed 2026-12-05', 'https://agentskills.io/specification'],
  temporal: ['Temporal, Workflow Execution overview, accessed 2026-12-05', 'https://docs.temporal.io/workflow-execution'],
};

export function sources(keys) {
  return keys.map(key => {
    const [label, url] = catalog[key];
    return { label, url };
  });
}
