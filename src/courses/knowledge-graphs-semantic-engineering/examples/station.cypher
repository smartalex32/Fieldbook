// Neo4j Cypher 5. Run in a disposable, empty database.
CYPHER 5
CREATE (r:Requirement {id: 'R-17', minimumFlowLitresPerSecond: 0.40,
                       conditionId: 'CleanFilter12V'}),
       (p:Component {id: 'Pump17'}),
       (t:TestRun {id: 'Test17', flowLitresPerSecond: 0.43, conditionId: 'CleanFilter12V'}),
       (w:TestRun {id: 'Test17Clogged', flowLitresPerSecond: 0.43,
                   conditionId: 'CloggedFilter12V'}),
       (d:Report {id: 'Report17'}),
       (s:SimulationRun {id: 'Sim17', flowLitresPerSecond: 0.46}),
       (m:Model {id: 'Model17'}),
       (r)-[:CONCERNS]->(p),
       (p)-[:HAS_TEST]->(t),
       (p)-[:HAS_TEST]->(w),
       (p)-[:HAS_SIMULATION]->(s),
       (t)-[:HAS_REPORT]->(d),
       (s)-[:HAS_MODEL]->(m);

CYPHER 5
MATCH (r:Requirement {id: 'R-17'})-[:CONCERNS]->(:Component)
      -[:HAS_TEST]->(t:TestRun)
WHERE t.flowLitresPerSecond >= r.minimumFlowLitresPerSecond
  AND t.conditionId = r.conditionId
OPTIONAL MATCH (t)-[:HAS_REPORT]->(d:Report)
RETURN DISTINCT t.id AS run, t.flowLitresPerSecond AS flow, d.id AS report
ORDER BY run, flow, report;
