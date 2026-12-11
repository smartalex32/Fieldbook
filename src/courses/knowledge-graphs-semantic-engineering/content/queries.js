import { sources } from './sources.js';

export const queries = [
  {
    id: 'questions-as-patterns',
    title: 'Turn questions into patterns',
    summary: 'Turn the evidence path that a reviewer wants into a pattern with blanks for the answers.',
    minutes: 5,
    intro: true,
    prerequisites: ['rdf-triples'],
    markdown: true,
    relevance: 'Optional refresher · [Relational joins](#course/database-engineering/db-sql-joins-aggregates).',
    intuition: 'A reviewer knows the requirement identifier and wants to find the run addresses and source reports. The rest of the chain must come from the graph.',
    concepts: [
      {
        title: 'Follow links from a known start',
        text: 'Start with R-17. Follow “concerns” to a pump, “has test” to a test run, and “has report” to a document. A traversal follows one or more links. The same pump can lead to several runs. Plan which kinds and directions of links are acceptable before looking for matches.',
      },
      {
        title: 'Leave a blank for each unknown',
        text: 'A graph pattern gives the entities and links a query should match. A variable names a blank. A binding assigns a graph term to a variable for one match. A join combines matches with a shared binding. In the station path the run referred to by the pump and the run referred to by the report link must be the same. This prevents a result from pairing Test17 with a report from an unrelated test.',
      },
    ],
    questions: [],
    sources: [sources.sparql, sources.cypher],
  },
  {
    id: 'sparql-queries',
    title: 'Query triples with SPARQL',
    summary: 'Match, filter and project a station evidence path in an RDF graph.',
    outcome: 'Predict the returned rows and explain what happens when an optional report is absent.',
    minutes: 20,
    prerequisites: ['questions-as-patterns', 'rdfs-inference'],
    markdown: true,
    intuition: 'The reviewer wants passing measured runs for R-17 and needs to see which of them still lack a linked report.',
    relevance: 'Optional refresher · [Walks and distance](#course/graph-theory-network-science/walks-and-distance). The [course sources](#course/knowledge-graphs-semantic-engineering/sources) include a runnable fixture.',
    concepts: [
      {
        title: 'Match statements, then choose columns',
        text: 'SPARQL stands for SPARQL Protocol and RDF Query Language. Resource Description Framework (RDF) graphs store triples, and a SPARQL basic graph pattern matches several triples together. Prefix declarations expand abbreviated identifiers. A name starting with `?` is a variable. `SELECT` projects the requested columns. `ASK` returns a Boolean indicating whether a match exists. `CONSTRUCT` uses matches to build triples.',
      },
      {
        title: 'Choose which links are required',
        text: 'A property path uses `/` to follow successive relationships and `+` to match one or more steps of the named relation or expression. A shared variable joins the path to a run’s flow. `FILTER` keeps bindings that meet a condition. `OPTIONAL` adds bindings when its pattern matches and keeps the other bound fields when it cannot. A missing optional report appears as an unbound variable. Results can contain duplicate rows after projection. Use `DISTINCT` when the task asks for unique rows.',
      },
      {
        title: 'Name the graph being queried',
        text: 'A basic type pattern matches the graph the query engine presents to it. It can see an asserted-only graph or a graph containing inferred facts, depending on the engine and dataset. A path such as `a/rdfs:subClassOf*` reaches explicit types and their recorded superclass links when the Resource Description Framework Schema (RDFS) prefix is declared. That path answers this one class-chain question. It does not apply all possible entailment rules.',
      },
    ],
    examples: [{
      title: 'Find measured runs that reach the minimum',
      text: `~~~sparql
PREFIX st: <https://station.example/id/>
SELECT DISTINCT ?run ?flow ?report WHERE {
  st:R17 st:concerns/st:hasTest ?run ;
         st:minimumFlowLitresPerSecond ?minimum .
  ?run st:flowLitresPerSecond ?flow .
  OPTIONAL { ?run st:hasReport ?report }
  FILTER (?flow >= ?minimum)
}
ORDER BY ?run ?flow ?report
~~~

R-17 names Pump17, whose measured run is Test17. The decimal comparison keeps it because 0.43 litres per second is at least 0.40 litres per second. The row binds Test17, 0.43, and Report17 in that order. Sim17 predicts 0.46 litres per second and is outside the requested test path.`,
    }],
    questions: [
      { prompt: 'Test17 still has a recorded flow of 0.43 litres per second, but its report link is removed. What does the query return?', answer: 'It still returns Test17 and 0.43. The report column is unbound because the report pattern is optional. If the query required that pattern, the row would disappear.' },
      { prompt: 'If the requirement minimum becomes 0.44 litres per second, what measured rows survive?', answer: 'Zero. The only linked test has 0.43 litres per second. Sim17 remains outside the test pattern.' },
    ],
    applications: 'The Apache Jena ARQ query engine and Python’s RDFLib can both parse the supplied Turtle graph and execute the query. Neo4j holds the example property-graph projection and accepts Cypher. Run the two clients with the same fixture and compare returned identifiers before comparing query plans.',
    sources: [sources.sparql, sources.rdflib, sources.arq],
  },
  {
    id: 'cypher-queries',
    lab: 'query-a-revision',
    labOptions: { stage: 'query' },
    labPrompt: 'At two hops, count the paths to D1 and the distinct reports. Reduce the budget to one hop. Compare the fixed query in both dialects.',
    title: 'Match property graphs with Cypher',
    summary: 'Express the test evidence query over explicitly labelled nodes and typed edges.',
    outcome: 'Write a directed property-graph pattern and compare its result contract with the triple query.',
    minutes: 16,
    prerequisites: ['questions-as-patterns', 'graph-data-models', 'sparql-queries'],
    markdown: true,
    intuition: 'The station’s maintenance system stores the same test trace in Neo4j. Its identifiers and relation names are mapped into a labelled property graph.',
    concepts: [
      {
        title: 'Read nodes and relationships',
        text: 'This example uses the Neo4j Cypher 5 dialect. Parentheses describe a node, square brackets describe a relationship, and an arrow gives the direction. `(r:Requirement {id: $requirementId})` binds variable `r` to a node with the Requirement label and matching property. A parameter like `$requirementId` supplies a value separately from the query text. Match by the station’s stable key.',
      },
      {
        title: 'Keep the meaning through the projection',
        text: 'This projection creates separate `HAS_TEST` and `HAS_SIMULATION` relationship types. The minimum and measured flow are numeric properties expressed in litres per second. The Component label is stored on the pump in this projection. A label match uses the labels available in the property graph. To match a type inferred from the station’s triple vocabulary, materialise the relevant label or express the required class path in the property graph.',
      },
      {
        title: 'Check the missing-value contract',
        text: 'Use `OPTIONAL MATCH` to keep a qualifying test with no report. The report expression then returns null. An unbound variable in a SPARQL result serves a similar purpose, and each query system has its own expression and filtering rules. Compare selected identifiers, units, optional fields and row multiplicities before treating two queries as equivalent.',
      },
    ],
    examples: [{
      title: 'Repeat the measured-run lookup',
      text: `~~~cypher
MATCH (r:Requirement {id: 'R-17'})-[:CONCERNS]->(:Component)
      -[:HAS_TEST]->(t:TestRun)
WHERE t.flowLitresPerSecond >= r.minimumFlowLitresPerSecond
OPTIONAL MATCH (t)-[:HAS_REPORT]->(d:Report)
RETURN DISTINCT t.id AS run, t.flowLitresPerSecond AS flow, d.id AS report
ORDER BY run, flow, report
~~~

Load the projection in the [runnable examples](#course/knowledge-graphs-semantic-engineering/sources). The expected row is Test17, 0.43, Report17. Bind the requirement key as a parameter when issuing this query from an application.`,
    }],
    questions: [
      { prompt: 'What changes if you reverse the HAS_TEST arrow while using the same stored graph?', answer: 'The match fails. The projected HAS_TEST edge runs from Pump17 to Test17. Reversing the arrow asks for it from the test back to the pump.' },
      { prompt: 'Why can this query find Pump17 with a Component label while the asserted-only triple lookup has no Component match?', answer: 'The property-graph import explicitly assigned the Component label. The RDF fixture only asserted CirculationPump for Pump17, so the asserted-only type pattern did not find Component.' },
    ],
    sources: [sources.cypher, sources.sparql],
  },
  {
    id: 'graph-indexes',
    title: 'Measure the work of finding a path',
    summary: 'Compare the work of finding a starting node with the work of following its relationships.',
    outcome: 'Choose a selective anchor and explain where a traversal or triple join can still become expensive.',
    minutes: 14,
    prerequisites: ['sparql-queries', 'cypher-queries'],
    markdown: true,
    relevance: 'Optional refresher · [Indexing strategies and selectivity](#course/database-engineering/db-indexing-strategies-selectivity).',
    intuition: 'A key can take the query straight to one pump. That pump may still connect to hundreds of test records and several versions of each document.',
    concepts: [
      {
        title: 'Find a starting point',
        text: 'A graph database stores graph data and executes queries over it. An index provides a structure for locating values or patterns efficiently. In Neo4j, a label and property index can help locate a requirement using its identifier. A triple store can index permutations of subject, predicate and object to match different bound terms. Engines may choose different entry points or join orders based on expected selectivity, the share of records passing a condition.',
      },
      {
        title: 'Budget the expansion after the lookup',
        text: 'After finding an anchor, a traversal examines adjoining links. The number of incident links of a specified kind is its degree for that relationship. Starting at one record and taking three steps with four choices at each step yields up to 4 × 4 × 4 = 64 length-three walks in the ideal tree case. A walk is a sequence of links. Real graphs share destinations, contain cycles and may restrict paths differently. Count candidate steps, unique nodes and emitted rows separately.',
      },
      {
        title: 'Inspect the plan and its evidence',
        text: 'A query plan describes the operations the engine chose. In Neo4j start with `EXPLAIN` to inspect the estimated plan. Use `PROFILE` on a safe query to run it and inspect actual rows and work counters. Compare before and after, using the same graph and query inputs. Explicit types, direction, a depth bound and permission filters can restrict a retrieval path. A distributed store can also pay to move intermediate bindings between sites, even when local lookups are cheap.',
      },
    ],
    examples: [{
      title: 'Bound the work from one station key',
      text: 'A lookup locates one requirement. It concerns 2 pumps. Each pump has 3 test links and each test has 2 report links. With no shared nodes and all links eligible, expansion visits 2 pump edge occurrences, 6 test edge occurrences and 12 report edge occurrences, for 20 edge visits and 12 complete paths. A key index helps find the requirement. The work in the stated expansion remains 20 edge visits.',
    }],
    questions: [
      { prompt: 'Each of two pumps has four eligible tests and each test has one report. With no shared nodes, how many complete pump–test–report paths follow the requirement lookup?', answer: 'Two times four times one gives eight paths. Each path contains a pump, a test and its report.' },
      { prompt: 'Ten paths end at the same report. Which number belongs in a count of distinct reports?', answer: 'One report. Preserve the ten paths if their provenance matters, and deduplicate on the report identifier when reporting unique documents.' },
    ],
    sources: [sources.indexes, sources.sparql, sources.stanford],
  },
];
