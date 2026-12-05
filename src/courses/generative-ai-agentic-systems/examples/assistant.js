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
    complete: data => data.done === true && data.done_reason === 'stop',
    refused: () => false,
    usage: data => ({ input: data.prompt_eval_count, output: data.eval_count }),
  },
  hosted: {
    endpoint: 'https://api.openai.com/v1/chat/completions',
    request: (model, messages) => ({ model, messages, stream: false }),
    text: data => data.choices?.[0]?.message?.content,
    complete: data => data.choices?.[0]?.finish_reason === 'stop',
    refused: data => Boolean(data.choices?.[0]?.message?.refusal) || data.choices?.[0]?.finish_reason === 'content_filter',
    usage: data => ({ input: data.usage?.prompt_tokens, output: data.usage?.completion_tokens }),
  },
};

function abstain(reason, usage) {
  return { status: 'insufficient', reason, answer: 'The response could not be validated.', sourceIds: [], usage };
}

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
  let response;
  try {
    response = await fetchImpl(provider.endpoint, {
      method: 'POST', headers, signal: AbortSignal.timeout(10_000),
      body: JSON.stringify(provider.request(model, messages)),
    });
  } catch {
    return abstain('transport');
  }
  if (!response.ok) return abstain('transport');

  let data;
  try {
    data = await response.json();
  } catch {
    return abstain('response');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return abstain('response');
  const usage = provider.usage(data);
  if (Object.values(usage).some(count => count !== undefined && (!Number.isSafeInteger(count) || count < 0))) {
    return abstain('response');
  }
  if (provider.refused(data)) return abstain('refusal', usage);
  if (!provider.complete(data)) return abstain('incomplete', usage);

  // This fixture requires an exact quote and supports no paraphrased claims.
  const content = provider.text(data);
  if (typeof content !== 'string') return abstain('response', usage);
  let draft;
  try {
    draft = JSON.parse(content);
  } catch {
    return abstain('unverified', usage);
  }
  if (draft?.answer !== record.text || !Array.isArray(draft.sourceIds) ||
      draft.sourceIds.length !== 1 || draft.sourceIds[0] !== record.sourceId) {
    return abstain('unverified', usage);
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
