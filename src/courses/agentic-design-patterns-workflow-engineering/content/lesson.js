export const sources = {
  patterns: { label: 'Anthropic, Building effective AI agents, §§2–5', url: 'https://www.anthropic.com/research/building-effective-agents' },
  curriculum: { label: 'UC Berkeley, Large Language Model Agents, Fall 2024 syllabus', url: 'https://rdi.berkeley.edu/llm-agents/f24' },
  frameworks: { label: 'Hugging Face, Agents Course, Units 1–4', url: 'https://huggingface.co/learn/agents-course/unit0/introduction' },
  context: { label: 'Anthropic, Effective context engineering for AI agents, §§3–4', url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents' },
  workflow: { label: 'Temporal, Workflow Definition and Workflow Execution', url: 'https://docs.temporal.io/workflows' },
  retry: { label: 'Temporal, Retry Policies', url: 'https://docs.temporal.io/encyclopedia/retry-policies' },
  mcp: { label: 'Model Context Protocol, 2026-07-28, Tools', url: 'https://modelcontextprotocol.io/specification/2026-07-28/server/tools' },
  security: { label: 'OWASP, MCP Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html' },
  provenance: { label: 'W3C, PROV Overview, 30 April 2013, §1', url: 'https://www.w3.org/TR/prov-overview/' },
  blackboard: { label: 'Penny Nii, The Blackboard Model of Problem Solving, AI Magazine 7(2), 1986', url: 'https://doi.org/10.1609/aimag.v7i2.537' },
  reconciliation: { label: 'Kubernetes, Controllers, Control loops', url: 'https://kubernetes.io/docs/concepts/architecture/controller/' },
  jitter: { label: 'AWS Builders’ Library, Timeouts, retries, and backoff with jitter', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/' },
  trace: { label: 'OpenTelemetry, Traces, Spans', url: 'https://opentelemetry.io/docs/concepts/signals/traces/' },
};

export function reading({ id, title, summary, lines, references, ...fields }) {
  return {
    id, title, summary, minutes: 5, intro: true, markdown: true, illustration: Boolean(fields.figureAfter),
    concepts: lines.map(([title, text]) => ({ title, text })),
    questions: [],
    sources: references.map(key => sources[key]),
    ...fields,
  };
}

export function practice({ id, title, outcome, concepts, example, exercise, check, references, ...fields }) {
  const [exampleTitle, text] = example;
  const [prompt, answer] = exercise;
  return {
    id, title, summary: outcome, minutes: 15, markdown: true, illustration: Boolean(fields.figureAfter),
    concepts: concepts.map(([title, text]) => ({ title, text })),
    examples: [{ title: exampleTitle, text }],
    questions: [{ prompt, answer }],
    knowledgeCheck: {
      id: id + '-check',
      title: 'Check your understanding',
      questions: [{ id: 'decision', ...check, lessonId: id }],
    },
    sources: references.map(key => sources[key]),
    ...fields,
  };
}
