import { records } from '../examples/corpus.js';

const vocabulary = new Map([['café', 256], ['CAL-17', 257], [' ', 258]]);
const encoder = new TextEncoder();

// The vocabulary's IDs start above the byte range. Unknown pieces use byte IDs.
export function tokenise(text, mode) {
  return (text.match(/\S+|\s+/gu) ?? []).flatMap(piece =>
    mode === 'pieces' && vocabulary.has(piece)
      ? [{ label: piece === ' ' ? 'space' : piece, id: vocabulary.get(piece) }]
      : Array.from(encoder.encode(piece), byte => ({
        label: '0x' + byte.toString(16).padStart(2, '0'),
        id: byte,
      })),
  );
}

function softmax(scores, temperature = 1) {
  const max = Math.max(...scores);
  const weights = scores.map(score => Math.exp((score - max) / temperature));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => weight / total);
}

// The third key becomes eligible only at position three. Scores already include scaling.
export function attentionRow(position) {
  const scores = [0, Math.log(3), Math.log(4)];
  const values = [2, 6, 10];
  const eligible = softmax(scores.slice(0, position));
  const weights = scores.map((_, index) => eligible[index] ?? 0);
  return { weights, output: weights.reduce((sum, weight, index) => sum + weight * values[index], 0) };
}

// Control ranges: temperature > 0, 1 <= topK <= 3, 0 < topP <= 1, 0 <= draw < 1.
export function sampleContinuation(temperature, topK, topP, draw) {
  const candidates = ['Inspect', 'Check', 'Review'];
  const ranked = softmax([Math.log(6), Math.log(3), 0].slice(0, topK), temperature);
  let mass = 0;
  let kept = 0;
  for (const probability of ranked) {
    mass += probability;
    kept++;
    // Allow roundoff accumulated across the three probabilities at exact cutoffs.
    if (mass >= topP - ranked.length * Number.EPSILON) break;
  }
  const weights = candidates.map((_, index) => index < kept ? ranked[index] / mass : 0);
  let selected = kept - 1;
  let cumulative = 0;
  for (let index = 0; index < kept; index++) {
    cumulative += weights[index];
    if (draw < cumulative) {
      selected = index;
      break;
    }
  }
  return { candidates, weights, selected: candidates[selected] };
}

// Independent full prefixes, no allocator, sharing, sliding window or temporary storage.
export function inferenceMemory(tokens, sequences, bits) {
  const perTokenBytes = 2 * 24 * 8 * 128 * 2;
  const kvBytes = perTokenBytes * tokens * sequences;
  const weightBytes = 4e9 * bits / 8;
  return { perTokenBytes, kvBytes, weightBytes, totalBytes: kvBytes + weightBytes };
}

export function contextBudget(window, instructions, history, reserve) {
  const remaining = window - instructions - history - reserve;
  return { evidence: Math.max(0, remaining), overage: Math.max(0, -remaining) };
}

const queries = {
  exact: { vector: [1, 0], term: 'CAL-17', relevant: ['D1', 'D3'] },
  overview: { vector: [0, 1], term: 'CAL-21', relevant: ['D2'] },
};

export function cosine(query, chunk) {
  const norm = Math.hypot(...query) * Math.hypot(...chunk);
  return norm ? query.reduce((sum, component, i) => sum + component * chunk[i], 0) / norm : null;
}

function ranked(rows) {
  return rows.toSorted((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id));
}

export function retrieve(queryId, method, cutoff, rerank) {
  const { vector, term, relevant } = queries[queryId];
  const dense = ranked(records.map(record => ({ record, score: cosine(vector, record.vector) })).filter(row => row.score !== null));
  const lexical = records.filter(record => record.identifiers.includes(term)).map(record => ({ record, score: 1 }));
  const scores = new Map();
  for (const list of [dense, lexical]) {
    list.forEach(({ record }, index) => {
      scores.set(record, (scores.get(record) ?? 0) + 1 / (60 + index + 1));
    });
  }
  const fusion = ranked(Array.from(scores, ([record, score]) => ({ record, score })));
  // Pedagogical exact-match reranker only. It can reorder eligible candidates.
  const candidates = { dense, lexical, fusion }[method];
  const ordered = rerank
    ? candidates.toSorted((a, b) => Number(b.record.identifiers.includes(term)) - Number(a.record.identifiers.includes(term)))
    : candidates;
  const hits = ordered.slice(0, cutoff);
  const first = hits.findIndex(({ record }) => relevant.includes(record.id));
  const retrieved = hits.filter(({ record }) => relevant.includes(record.id)).length;
  return { hits, recall: retrieved / relevant.length, reciprocalRank: first < 0 ? 0 : 1 / (first + 1) };
}

// Checkpoints are plain data. The lab serialises a timeout checkpoint to model recovery.
export function startToolRun(scenario, limit, approved) {
  const state = { status: 'Ready', attempts: 0, remaining: limit, events: ['Proposal recorded'] };
  if (scenario === 'denied') {
    return { ...state, status: 'Denied', events: [...state.events, 'Record access denied'] };
  }
  if (scenario === 'approval' && !approved) {
    return { ...state, status: 'Waiting for approval', events: [...state.events, 'Approval gate waiting'] };
  }
  return { ...state, events: [...state.events, scenario === 'approval' ? 'Approval matched' : 'Read permitted'] };
}

export function advanceToolRun(state, scenario) {
  if (state.status !== 'Ready') return state;
  if (state.remaining === 0) {
    return { ...state, status: 'Budget exhausted', events: [...state.events, 'Stopped before dispatch'] };
  }

  const attempts = state.attempts + 1;
  const timedOut = scenario === 'timeout' && attempts === 1;
  const observation = timedOut
    ? 'Read 1 timed out; attempt recorded'
    : 'Read succeeded; source CAL-17@2 verified';
  return {
    status: timedOut ? 'Ready' : 'Verified',
    attempts,
    remaining: state.remaining - 1,
    events: [...state.events, observation],
  };
}

export function simulateToolRun(scenario, limit, approved) {
  const state = advanceToolRun(startToolRun(scenario, limit, approved), scenario);
  if (state.status !== 'Ready') return state;

  const checkpoint = JSON.parse(JSON.stringify(state));
  return advanceToolRun({ ...checkpoint, events: [...checkpoint.events, 'Resumed from checkpoint'] }, scenario);
}

const cases = ['Exact record', 'Paraphrased question', 'Missing evidence', 'Unauthorised request'];
const policies = {
  lookup: { outcomes: [true, false, true, true], input: 0, output: 0 },
  grounded: { outcomes: [true, true, true, false], alternate: [true, false, true, true], input: 1200, output: 300 },
  review: { outcomes: [true, true, true, true], alternate: [true, false, true, true], input: 1800, output: 420 },
};

export function evaluatePolicy(policy, trial, inputRate, outputRate) {
  const { outcomes, alternate, input, output } = policies[policy];
  const results = cases.map((name, index) => ({ name, passed: (trial === 2 ? alternate ?? outcomes : outcomes)[index] }));
  const successes = results.filter(result => result.passed).length;
  const cost = (input * inputRate + output * outputRate) / 1e6;
  return { results, successes, successRate: successes / cases.length, cost, perSuccess: successes ? cost / successes : null };
}
