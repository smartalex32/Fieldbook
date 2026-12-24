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

// The same tokens grouped under the letters they spell, so a drawing can line them up.
export function tokenGroups(text, mode) {
  return (text.match(/\S+|\s+/gu) ?? []).flatMap(piece => mode === 'pieces' && vocabulary.has(piece)
    ? [{ text: piece, ids: [vocabulary.get(piece)] }]
    : Array.from(piece, letter => ({ text: letter, ids: [...encoder.encode(letter)] })));
}

function softmax(scores, temperature = 1) {
  const max = Math.max(...scores);
  const weights = scores.map(score => Math.exp((score - max) / temperature));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => weight / total);
}

// The third key becomes eligible only at position three. Scores already include scaling.
// Without the mask every key is eligible, which lets a position read words after it.
export function attentionRow(position, masked = true) {
  const scores = [0, Math.log(3), Math.log(4)];
  const values = [2, 6, 10];
  const eligible = softmax(scores.slice(0, masked ? position : scores.length));
  const weights = scores.map((_, index) => eligible[index] ?? 0);
  return { weights, output: weights.reduce((sum, weight, index) => sum + weight * values[index], 0) };
}

const logits = [Math.log(6), Math.log(3), 0];

// Probabilities after temperature alone, before either cut.
export const temperatureWeights = temperature => softmax(logits, temperature);

// Control ranges: temperature > 0, 1 <= topK <= 3, 0 < topP <= 1, 0 <= draw < 1.
export function sampleContinuation(temperature, topK, topP, draw) {
  const candidates = ['Inspect', 'Check', 'Review'];
  const ranked = softmax(logits.slice(0, topK), temperature);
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

export const queries = {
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

// A predictor that multiplies its input by one weight. Training sees input 2 with target 6.
// The held-back case, input 3 with target 8, never changes the weight.
export const fitCases = { training: { input: 2, target: 6 }, unseen: { input: 3, target: 8 } };

export const squaredError = (weight, { input, target }) => (target - weight * input) ** 2;

// The slope of the training error with respect to the weight is -2 * input * (target - weight * input).
export function trainWeight(weight, stepSize) {
  const { input, target } = fitCases.training;
  return weight + stepSize * 2 * input * (target - weight * input);
}

// Arrival times in ms and answer lengths in tokens. The first pass over a prompt writes its first token.
const requests = [
  { id: 'A', arrival: 0, tokens: 6 }, { id: 'B', arrival: 0, tokens: 2 }, { id: 'C', arrival: 30, tokens: 4 },
  { id: 'D', arrival: 60, tokens: 2 }, { id: 'E', arrival: 90, tokens: 3 }, { id: 'F', arrival: 120, tokens: 2 },
];

// One pass takes 40 ms plus 10 ms for each request in it, a teaching cost rather than a measurement.
export function serveRequests(slots, continuous) {
  const served = requests.map(request => ({ ...request, start: null, times: [] }));
  const waiting = [...served];
  let running = [];
  let time = 0;
  while (waiting.length || running.length) {
    if (continuous || !running.length) {
      if (!running.length) time = Math.max(time, waiting[0].arrival);
      while (running.length < slots && waiting.length && waiting[0].arrival <= time) {
        const next = waiting.shift();
        next.start = time;
        running.push(next);
      }
    }
    time += 40 + 10 * running.length;
    for (const request of running) request.times.push(time);
    running = running.filter(request => request.times.length < request.tokens);
  }
  const gaps = served.flatMap(({ times }) => times.slice(1).map((at, index) => at - times[index]));
  return {
    served,
    finish: time,
    slowestFirst: Math.max(...served.map(({ arrival, times }) => times[0] - arrival)),
    longestGap: Math.max(...gaps),
    tokensPerSecond: served.reduce((sum, { tokens }) => sum + tokens, 0) * 1000 / time,
  };
}

export const modelReplies = {
  supported: { text: '{"status":"answered","answer":"Inspect every 30 days at North Bench.","sourceIds":["CAL-17@2"]}' },
  revision: { text: '{"status":"answered","answer":"Inspect every 30 days at North Bench.","sourceIds":["CAL-17@9"]}' },
  number: { text: '{"status":"answered","answer":"Inspect every 45 days at North Bench.","sourceIds":["CAL-17@2"]}' },
  type: { text: '{"status":"answered","answer":"Inspect every 30 days at North Bench.","sourceIds":"CAL-17@2"}' },
  cut: { text: '{"status":"answered","answer":"Inspect ev', cutShort: true },
  refused: { text: '', refused: true },
  insufficient: { text: '{"status":"insufficient","answer":"No record covers the lathe.","sourceIds":[]}' },
};
export const replyChecks = ['Reply is complete', 'Parses as JSON', 'Fields and types fit', 'Source was supplied', 'Source says the same'];

const returned = new Map(records.map(record => [record.sourceId, record]));

function hasShape(value) {
  return typeof value?.answer === 'string' && Array.isArray(value.sourceIds) && value.sourceIds.every(id => typeof id === 'string')
    && (value.status === 'insufficient' || value.status === 'answered');
}

// `failedAt` indexes replyChecks. Only a badly formed reply is worth asking for again.
export function checkReply(replyId, retriesLeft) {
  const reply = modelReplies[replyId];
  if (reply.refused) return { fields: null, failedAt: null, refused: true, outcome: 'Report the refusal' };
  const badFormat = failedAt => ({ fields: null, failedAt, outcome: retriesLeft ? 'Ask once more' : 'Use the fixed reply' });
  if (reply.cutShort) return badFormat(0);
  let fields;
  try {
    fields = JSON.parse(reply.text);
  } catch {
    return badFormat(1);
  }
  if (!hasShape(fields)) return { ...badFormat(2), fields };
  if (fields.status === 'insufficient') return { fields, failedAt: null, outcome: 'Say what is missing' };
  const source = returned.get(fields.sourceIds[0]);
  if (!source) return { fields, failedAt: 3, outcome: 'Hold the answer back' };
  const supported = source.text.includes(fields.answer.match(/\d+ days/)[0]);
  return { fields, failedAt: supported ? null : 4, outcome: supported ? 'Show answer and link' : 'Hold the answer back' };
}

export const manualWords = 'North Bench manual: Keep the plate level and dry. Inspect every 30 days. Wipe the plate first. Log the result.'.split(' ');
const headingWords = 3;
const interval = [9, 13];

// The interval sentence covers words 9 to 12. A chunk answers the question when it also carries the bench name.
export function chunkManual(size, overlap, attachHeading) {
  const chunks = [];
  for (let start = 0; ; start += size - overlap) {
    const end = Math.min(manualWords.length, start + size);
    const heading = attachHeading && start > 0;
    const sentence = start <= interval[0] && end >= interval[1];
    chunks.push({ start, end, heading, words: end - start + (heading ? headingWords : 0), sentence, answers: sentence && (start === 0 || heading) });
    if (end === manualWords.length) break;
  }
  return { chunks, stored: chunks.reduce((sum, chunk) => sum + chunk.words, 0), best: chunks.find(chunk => chunk.answers) ?? chunks.find(chunk => chunk.sentence) ?? null };
}

const revisions = {
  'CAL-17@1': { interval: 60, unit: 'days', place: 'North Bench', current: false },
  'CAL-17@2': { interval: 30, unit: 'days', place: 'North Bench', current: true },
};
export const draftClaims = {
  scoped: { interval: 30, unit: 'days', place: 'North Bench', source: 'CAL-17@2' },
  broad: { interval: 30, unit: 'days', place: 'every bench', source: 'CAL-17@2' },
  working: { interval: 30, unit: 'working days', place: 'North Bench', source: 'CAL-17@2' },
  old: { interval: 60, unit: 'days', place: 'North Bench', source: 'CAL-17@1' },
};

// A part is null when the cited record was not supplied, because there is nothing to compare it with.
export function checkClaim(claimId, supplied) {
  const claim = draftClaims[claimId];
  const record = supplied.includes(claim.source) ? revisions[claim.source] : null;
  const compare = key => record ? record[key] === claim[key] : null;
  const parts = { source: Boolean(record), current: record?.current ?? null, interval: compare('interval'), unit: compare('unit'), place: compare('place') };
  const supported = Object.values(parts).every(Boolean);
  return {
    claim, record, parts, supported,
    decision: supported ? 'Answer' : supplied.includes('CAL-17@2') ? 'Rewrite from the record' : 'Abstain',
  };
}

export const toolGates = ['Tool is on the list', 'Argument is a record ID', 'This user may read it', 'A call is left'];
const readable = { engineer: ['CAL-17', 'CAL-21'], visitor: [] };

export function gateProposal({ tool, argument, role, callsLeft }) {
  const passes = [tool === 'lookup_record', /^[A-Z]{3}-\d{2}$/.test(argument), readable[role].includes(argument), callsLeft > 0];
  const stoppedAt = passes.indexOf(false);
  const reads = stoppedAt < 0 ? 1 : 0;
  return { stoppedAt: reads ? null : stoppedAt, reads, callsAfter: callsLeft - reads };
}

// Two workers and a two-minute check. Times are teaching values in minutes.
const reviewCases = {
  agree: { interval: 30, source: 'CAL-17@2', currentTakes: 3 },
  late: { interval: 30, source: 'CAL-17@2', currentTakes: 9 },
  echo: { interval: 45, source: null, currentTakes: 3 },
  conflict: { interval: 60, source: 'CAL-17@1', currentTakes: 3 },
};

export function joinFindings(caseId, deadline, parallel) {
  const { interval: found, source, currentTakes } = reviewCases[caseId];
  const span = (from, takes) => ({ from, to: Math.min(from + takes, Math.max(from, deadline)), needs: from + takes, done: from + takes <= deadline });
  const first = span(0, 4);
  const second = span(parallel ? 0 : first.to, currentTakes);
  const checkFrom = Math.max(first.to, second.to);
  const outcome = !first.done && !second.done ? 'Use the fallback'
    : !source ? 'Withhold the interval'
      : !first.done ? 'Return the revision only'
        : !second.done ? 'Return it, flag the gap'
          : source === 'CAL-17@2' ? 'Publish with its source' : 'Ask a person';
  // Without a finding there is nothing to check.
  const checkTime = first.done || second.done ? 2 : 0;
  return {
    first, second, found, source, outcome,
    check: { from: checkFrom, to: checkFrom + checkTime },
    elapsed: checkFrom + checkTime,
    work: first.to - first.from + second.to - second.from + checkTime,
  };
}

// The worst case is a model that does what the untrusted text asks.
export function traceInstruction({ request, follows, gate, sandbox }) {
  const proposal = follows && request !== 'none' ? request : 'expected';
  const stoppedAt = proposal === 'expected' ? null : gate ? 'gate' : proposal === 'send' && sandbox ? 'sandbox' : null;
  return { proposal, stoppedAt, harm: proposal !== 'expected' && stoppedAt === null };
}

export const liveSystem = { success: 36, leaks: 0, cost: 0.0048, latency: 3 };
export const candidates = {
  fast: { success: 37, leaks: 1, cost: 0.004, latency: 1.8 },
  cheap: { success: 33, leaks: 0, cost: 0.002, latency: 2.4 },
  steady: { success: 38, leaks: 0, cost: 0.005, latency: 2.9 },
};
export const releaseCases = 40;
export const costLimit = 0.006;

export function releaseGates(candidateId, minSuccess, maxLatency) {
  const { success, leaks, cost, latency } = candidates[candidateId];
  const gates = [
    ['success', success >= minSuccess], ['leaks', leaks === 0], ['cost', cost <= costLimit], ['latency', latency <= maxLatency],
  ].map(([name, passed]) => ({ name, passed }));
  return { gates, failed: gates.filter(({ passed }) => !passed).map(({ name }) => name) };
}
