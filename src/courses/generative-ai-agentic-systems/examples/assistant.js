import { pathToFileURL } from 'node:url';
import { records } from './corpus.js';

export function fixtureLookup(query) {
  return records.find(record => record.sourceId.split('@')[0] === query) ?? null;
}

const providers = {
  local: {
    endpoint: 'http://127.0.0.1:11434/api/chat',
    request: (model, messages) => ({ model, messages, stream: false }),
    text: data => data.message?.content,
    usage: data => ({ input: data.prompt_eval_count, output: data.eval_count }),
  },
  hosted: {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    request: (model, messages) => ({ model, messages, stream: false }),
    text: data => data.choices?.[0]?.message?.content,
    usage: data => ({ input: data.usage?.prompt_tokens, output: data.usage?.completion_tokens }),
  },
};

export async function ask(query, {
  route = 'fixture', dataScope = 'restricted', model, key, fetchImpl = fetch,
} = {}) {
  const exact = fixtureLookup(query);
  if (exact) return { status: 'answered', answer: exact.text, sourceIds: [exact.sourceId] };
  if (query !== 'What is the North Bench inspection schedule?') {
    return { status: 'insufficient', answer: 'No applicable controlled record.', sourceIds: [] };
  }

  const record = fixtureLookup('CAL-17');
  if (route === 'fixture') {
    return { status: 'answered', answer: record.text, sourceIds: [record.sourceId] };
  }

  const provider = Object.hasOwn(providers, route) ? providers[route] : null;
  if (!provider || !model) throw new Error('Select a known inference route and configured model.');
  if (route === 'hosted' && (dataScope !== 'synthetic-public' || !key)) {
    throw new Error('Hosted inference requires approved synthetic data and credentials.');
  }

  const messages = [
    { role: 'system', content: 'Return only a JSON object with answer and sourceIds. Copy the evidence sentence exactly.' },
    { role: 'user', content: JSON.stringify({ query, evidence: { id: record.sourceId, text: record.text } }) },
  ];
  const headers = { 'Content-Type': 'application/json' };
  if (route === 'hosted') headers.Authorization = 'Bearer ' + key;
  const response = await fetchImpl(provider.endpoint, {
    method: 'POST', headers, signal: AbortSignal.timeout(10_000),
    body: JSON.stringify(provider.request(model, messages)),
  });
  if (!response.ok) throw new Error('Inference request failed with status ' + response.status);
  const data = await response.json();
  const usage = provider.usage(data);

  // This exact-fact demonstration uses a strict comparison with one evidence sentence.
  let draft;
  try {
    draft = JSON.parse(provider.text(data));
  } catch {
    return { status: 'insufficient', answer: 'The response could not be validated.', sourceIds: [], usage };
  }
  if (draft?.answer !== record.text || !Array.isArray(draft.sourceIds) ||
      draft.sourceIds.length !== 1 || draft.sourceIds[0] !== record.sourceId) {
    return { status: 'insufficient', answer: 'The response could not be validated.', sourceIds: [], usage };
  }
  return { status: 'answered', answer: draft.answer, sourceIds: draft.sourceIds, usage };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await ask('What is the North Bench inspection schedule?', {
    route: process.env.BENCH_ROUTE,
    model: process.env.BENCH_MODEL,
    dataScope: process.env.BENCH_DATA_SCOPE,
    key: process.env.OPENAI_API_KEY,
  });
  console.log(JSON.stringify(result, null, 2));
}
