export const documents = [
  { id: 'A', name: 'RequirementsV1', passageKey: 'RequirementsV1#limit', revision: 'Current', passage: 'R-17 requires a flow of at least 0.40 L/s at 12.0 V with a clean filter.', vector: [1, 0] },
  { id: 'B', name: 'Report17', passageKey: 'Report17#flow', revision: 'Corrected', passage: 'Test17 on Pump17 measured 0.43 L/s at 12.0 V with a clean filter.', vector: [0, 1] },
  { id: 'C', name: 'RequirementsV0', passageKey: 'RequirementsV0#limit', revision: 'Superseded', passage: 'R-17 previously required a minimum of 0.38 L/s.', vector: [3, 4] },
  { id: 'D', name: 'Guide4', passageKey: 'Guide4#loop', revision: 'Reference', passage: 'The station circulation pump supplies the sampling loop.', vector: [-1, 0] },
];
export const question = requirement => `Did the pump reach the minimum flow required by ${requirement}?`;

const smallWords = new Set(['a', 'at', 'by', 'did', 'of', 'the', 'with']);
const words = text => text.split(' ').map(word => word.replace(/[.?]$/, '')).filter(word => !smallWords.has(word.toLowerCase()));

/** Different words of the question that also stand in the passage, small words left out. */
export function sharedWords(passage, asked = question('R-17')) {
  const found = new Set(words(passage).map(word => word.toLowerCase()));
  return [...new Set(words(asked))].filter(word => found.has(word.toLowerCase()));
}

for (const doc of documents) doc.lexical = sharedWords(doc.passage).length;
export const relevantPassages = ['A', 'B'];
export const retrievalDefaults = { method: 'lexical', k: 2, question: 'current' };

export function cosineSimilarity(x, y) {
  if (!Array.isArray(x) || !Array.isArray(y) || x.length !== y.length
      || !x.every(Number.isFinite) || !y.every(Number.isFinite)) return null;
  const xLength = Math.hypot(...x);
  const yLength = Math.hypot(...y);
  if (!xLength || !yLength || !Number.isFinite(xLength) || !Number.isFinite(yLength)) return null;
  return x.reduce((sum, value, index) => sum + (value / xLength) * (y[index] / yLength), 0);
}

export function retrievalMetrics(resultIds, judgedIds, k) {
  const results = [...new Set(resultIds)].slice(0, k);
  const relevant = new Set(judgedIds);
  const hits = results.filter(id => relevant.has(id)).length;
  const firstHit = results.findIndex(id => relevant.has(id)) + 1;
  return {
    hits,
    returned: results.length,
    relevant: relevant.size,
    precision: results.length ? hits / results.length : null,
    recall: relevant.size ? hits / relevant.size : null,
    reciprocalRank: relevant.size ? (firstHit ? 1 / firstHit : 0) : null,
  };
}

export function retrievalState(options = {}) {
  const method = ['lexical', 'embedding', 'graph'].includes(options?.method) ? options.method : retrievalDefaults.method;
  const k = [0, 1, 2, 3].includes(options?.k) ? options.k : retrievalDefaults.k;
  if (options?.question === 'unrecorded') {
    return { results: [], metrics: retrievalMetrics([], [], k), answerable: false };
  }
  const candidates = documents.map(doc => ({ ...doc, cosine: cosineSimilarity([1, 0], doc.vector) }));
  const sorted = [...candidates].sort((a, b) => {
    const field = method === 'lexical' ? 'lexical' : 'cosine';
    return b[field] - a[field] || a.id.localeCompare(b.id);
  });
  // A is the embedding seed. A current, typed evidence link reaches B.
  const expanded = method === 'graph' ? [sorted[0], candidates.find(doc => doc.id === 'B'), ...sorted] : sorted;
  const ranked = [...new Map(expanded.map(doc => [doc.id, doc])).values()].slice(0, k);
  return {
    results: ranked.map(doc => ({ ...doc, relevant: relevantPassages.includes(doc.id) })),
    metrics: retrievalMetrics(ranked.map(doc => doc.id), relevantPassages, k),
    answerable: true,
  };
}
