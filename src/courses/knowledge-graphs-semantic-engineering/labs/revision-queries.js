import { reportLedger } from './revision-model.js';

// Fixed, equivalent examples for the lab's projected day graph.
export const projectedQueries = {
  tests: {
    sparql: `PREFIX st: <https://station.example/id/>
SELECT DISTINCT ?test WHERE {
  st:R17 st:testedBy ?test .
}
ORDER BY ?test`,
    cypher: `CYPHER 5
MATCH (:Requirement {id:'R-17'})-[:TESTED_BY]->(t:Test)
RETURN DISTINCT t.id AS test
ORDER BY test`,
  },
  reports: {
    sparql: `PREFIX st: <https://station.example/id/>
SELECT ?test ?report WHERE {
  st:R17 st:testedBy ?test .
  ?test st:hasReport ?report .
}
ORDER BY ?report ?test`,
    cypher: `CYPHER 5
MATCH (:Requirement {id:'R-17'})-[:TESTED_BY]->(t:Test)
      -[:HAS_REPORT]->(r:Report)
RETURN t.id AS test, r.id AS report
ORDER BY report, test`,
  },
  distinctReports: {
    sparql: `PREFIX st: <https://station.example/id/>
SELECT DISTINCT ?report WHERE {
  st:R17 st:testedBy ?test .
  ?test st:hasReport ?report .
}
ORDER BY ?report`,
    cypher: `CYPHER 5
MATCH (:Requirement {id:'R-17'})-[:TESTED_BY]->(:Test)
      -[:HAS_REPORT]->(r:Report)
RETURN DISTINCT r.id AS report
ORDER BY report`,
  },
  candidates: {
    sparql: `PREFIX st: <https://station.example/id/>
SELECT ?source ?asset WHERE {
  ?source st:submittedLabel "North pump" ;
          st:candidateAsset ?asset .
}
ORDER BY ?source`,
    cypher: `CYPHER 5
MATCH (s:SourceRecord {label:'North pump'})-[:CANDIDATE_ASSET]->(a:Asset)
RETURN s.id AS source, a.id AS asset
ORDER BY source`,
  },
};

const prefix = 'https://station.example/id/';
const iri = id => 'st:' + (id === 'R-17' ? 'R17' : id);
const quote = value => JSON.stringify(value);
const relationshipTypes = { testedBy: 'TESTED_BY', hasReport: 'HAS_REPORT', seeAlso: 'SEE_ALSO' };
const nodeLabel = id => id === 'R-17' ? 'Requirement' : id.startsWith('T') ? 'Test' : 'Report';
const nodePattern = id => '(' + iri(id).slice(3) + ':' + nodeLabel(id) + ' {id: ' + quote(id) + '})';

const statement = ({ subject, predicate, object, from, until, source, logged, replaced }) => [
  '[] a rdf:Statement ;',
  '   rdf:subject ' + iri(subject) + ' ; rdf:predicate st:' + predicate + ' ; rdf:object ' + iri(object) + ' ;',
  '   st:source ' + quote(source) + ' ; st:validFrom ' + from + ' ; st:validUntil ' + until + ' ; st:recordedDay ' + logged
    + (replaced ? ' ; st:replacedDay ' + replaced : '') + ' .',
];

// The revision lab supplies its selected valid-day graph, including links beyond the walk budget.
// Ledger entries outside that day, or replaced since, stay as records without a link. The queries do not match them.
export function dayProjection({ day, edges }, method) {
  const others = reportLedger.filter(entry => !edges.includes(entry));
  if (method === 'sparql') {
    return [
      '@prefix st: <' + prefix + '> .',
      '@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .',
      '# Valid day ' + day + ' in the latest ledger.',
      ...edges.flatMap(edge => [iri(edge.subject) + ' st:' + edge.predicate + ' ' + iri(edge.object) + ' .', ...statement(edge)]),
      '# Other ledger entries, kept as records only.',
      ...others.flatMap(statement),
    ].join('\n');
  }
  const nodes = [...new Set(edges.flatMap(({ subject, object }) => [subject, object]))];
  const patterns = [
    ...nodes.map(nodePattern),
    ...edges.map(({ subject, predicate, object, from, until, source, logged }) =>
      '(' + iri(subject).slice(3) + ')-[:' + relationshipTypes[predicate] + ' {source: ' + quote(source)
        + ', from: ' + from + ', until: ' + until + ', logged: ' + logged + '}]->(' + iri(object).slice(3) + ')'),
    ...others.map(({ subject, object, from, until, source, logged, replaced }) =>
      '(:LedgerEntry {test: ' + quote(subject) + ', report: ' + quote(object) + ', source: ' + quote(source)
        + ', from: ' + from + ', until: ' + until + ', logged: ' + logged + (replaced ? ', replaced: ' + replaced : '') + '})'),
  ];
  return '// Valid day ' + day + ' in the latest ledger.\nCYPHER 5\nCREATE ' + patterns.join(',\n       ') + ';';
}

export function candidateProjection(candidates, method) {
  if (method === 'sparql') {
    return [
      '@prefix st: <' + prefix + '> .',
      ...candidates.map(({ source, asset, label, assetKey }) =>
        iri(source) + ' st:submittedLabel ' + quote(label) + ' ; st:candidateAsset ' + iri(asset)
          + (assetKey ? ' ; st:verifiedInventoryKey ' + quote(assetKey) : '') + ' .'),
    ].join('\n');
  }
  return 'CYPHER 5\nCREATE ' + candidates.map(({ source, asset, label, assetKey }) =>
    '(:SourceRecord {id: ' + quote(source) + ', label: ' + quote(label)
      + (assetKey ? ', verifiedInventoryKey: ' + quote(assetKey) : '')
      + '})-[:CANDIDATE_ASSET]->(:Asset {id: ' + quote(asset) + '})').join(',\n       ') + ';';
}
