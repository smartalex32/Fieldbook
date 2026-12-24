import { chargeLimitReference, chargeLimitRelevance } from '../content/station-reference.js';
import { fraction } from './metrics.js';

export const passages = {
  'R17.2': { source: 'R-17 rev 2', status: 'Superseded', excerpt: 'The charge limit is 45 °C.' },
  'N14.1': { source: 'N-14 rev 1', status: 'Current, unrelated', excerpt: 'Archive the enclosure inspection notes monthly.' },
  'R17.3': { source: 'R-17 rev 3', status: 'Current', excerpt: 'The charge limit is 40 °C. Refer readings above this limit to the station engineer.' },
  'I4.1': { source: 'I-4 rev 1', status: 'Current', excerpt: 'Confirm the reading against the independent probe before requesting review.' },
};

export const retrievalCases = {
  standard: {
    id: chargeLimitReference.id,
    rubric: chargeLimitReference.rubric,
    prompt: chargeLimitReference.prompt,
    ranked: ['R17.2', 'N14.1', 'R17.3', 'I4.1'],
    relevant: chargeLimitRelevance,
    required: Object.keys(chargeLimitReference.facets),
    claims: [
      { facet: 'limit', short: 'limit: 45 °C', text: 'The limit is 45 °C.', citation: 'R17.2', truth: 'False', label: 'Contradicted', supports: [] },
      { facet: 'review', short: 'refer to engineer', text: 'Refer higher readings to the station engineer.', citation: 'R17.3', truth: 'True', label: 'Supported', supports: ['R17.3'] },
      { facet: 'interval', short: '5-minute average', text: 'Use a five-minute averaging window.', citation: null, truth: 'Unknown', label: 'Unverified', supports: [] },
    ],
  },
  weakCitation: {
    prompt: 'What is the current upper charge limit?',
    ranked: ['R17.3', 'N14.1'],
    relevant: ['R17.3'],
    required: ['limit'],
    claims: [
      { facet: 'limit', short: 'limit: 40 °C', text: 'The limit is 40 °C.', citation: 'N14.1', truth: 'True', label: 'Unsupported by citation', supports: ['R17.3'] },
    ],
  },
  missing: {
    prompt: 'What is the current low-temperature charge limit?',
    ranked: ['N14.1', 'I4.1'],
    relevant: null,
    required: [],
    claims: [],
  },
  noResults: {
    prompt: 'What is the current upper charge limit?',
    ranked: [],
    relevant: ['R17.3'],
    required: ['limit'],
    claims: [],
  },
};

export function retrievalMetrics(ranked, relevant, cutoff) {
  const shown = [...new Set(ranked)].slice(0, cutoff);
  if (relevant === null) {
    return { shown, returned: shown.length, hits: null, known: null, precision: null, recall: null, reciprocalRank: null };
  }
  const judgedRelevant = new Set(relevant);
  const hits = shown.filter(id => judgedRelevant.has(id)).length;
  const first = shown.findIndex(id => judgedRelevant.has(id));
  return {
    shown, hits, known: judgedRelevant.size, returned: shown.length,
    precision: fraction(hits, cutoff),
    recall: fraction(hits, judgedRelevant.size),
    reciprocalRank: judgedRelevant.size === 0 ? null : first === -1 ? 0 : 1 / (first + 1),
  };
}

/** How each required part of a saved answer came out, in the words that the lab prints. */
export const facetWord = { Correct: 'right', Incorrect: 'wrong', Omitted: 'missing', Unverified: 'not settled' };

export function auditClaims({ claims, required }) {
  const supported = claims.filter(row => row.label === 'Supported');
  const cited = claims.filter(row => row.citation !== null);
  const correct = cited.filter(row => row.supports.includes(row.citation)).length;
  const confirmed = claims.filter(row => row.truth === 'True');
  const resolved = claims.filter(row => row.truth !== 'Unknown').length;
  const requiredFacets = required.map(facet => {
    const present = claims.find(row => row.facet === facet);
    return [facet, present?.truth === 'True' ? 'Correct' :
      present?.truth === 'False' ? 'Incorrect' : present ? 'Unverified' : 'Omitted'];
  });
  const facets = requiredFacets.filter(([, status]) => status === 'Correct').length;
  return {
    claims, supported: supported.length, cited: cited.length, correct, facets, required: required.length,
    requiredFacets, confirmed: confirmed.length, resolved,
    factualAccuracy: fraction(confirmed.length, resolved),
    groundedRate: fraction(supported.length, claims.length),
    citationAccuracy: fraction(correct, cited.length),
    facetCoverage: fraction(facets, required.length),
  };
}
