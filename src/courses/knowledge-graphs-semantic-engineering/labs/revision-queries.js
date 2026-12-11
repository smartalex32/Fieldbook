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
  candidates: {
    sparql: `PREFIX st: <https://station.example/id/>
SELECT ?source ?asset WHERE {
  ?source st:submittedLabel "North pump" ;
          st:refersTo ?asset .
}
ORDER BY ?source`,
    cypher: `CYPHER 5
MATCH (s:SourceRecord {label:'North pump'})-[:REFERS_TO]->(a:Asset)
RETURN s.id AS source, a.id AS asset
ORDER BY source`,
  },
};
