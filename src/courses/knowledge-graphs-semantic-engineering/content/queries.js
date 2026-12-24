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
    figureAfter: 'Follow links from a known start',
    conceptFigures: { 'Leave a blank for each unknown': 'blanks-and-bindings' },
    intuition: 'A form with blanks tells a clerk what to look up: “Report ___ describes test ___ of pump 17.” A graph query is a form of this kind.\n\nA reviewer knows the requirement identifier and wants to find the run addresses and source reports. The rest of the chain must come from the graph.',
    concepts: [
      {
        title: 'Follow links from a known start',
        text: 'Start with R-17. Follow “concerns” to a pump, “has test” to a test run, and “has report” to a document. A traversal follows one or more links. Each link followed counts as one hop.\n\nThe same pump can lead to several runs. Plan which kinds and directions of links are acceptable before looking for matches.',
      },
      {
        title: 'Leave a blank for each unknown',
        text: 'A graph pattern gives the entities and links a query should match. A variable names a blank. A binding is the value found for a variable in one match.\n\nA join combines matches that agree on a shared variable. In the station path the run referred to by the pump and the run referred to by the report link must be the same. This prevents a result from pairing Test17 with a report from an unrelated test.',
      },
    ],
    questions: [],
    sources: [sources.sparql, sources.cypher],
  },
  {
    id: 'sparql-queries',
    title: 'Query triples with SPARQL',
    summary: 'Match, filter and select columns from a station evidence path in an RDF graph.',
    outcome: 'Predict the returned rows and explain what happens when an optional report is absent.',
    minutes: 20,
    prerequisites: ['questions-as-patterns', 'rdfs-inference'],
    markdown: true,
    lab: 'match-line-by-line',
    labPrompt: 'Move Lines applied from 2 to 5 and watch which run drops out. Then raise the minimum to 0.44. Go back to 0.40, clear Require the same condition and look for the false evidence.',
    labModelNote: 'The query is shortened here, but every pattern that decides a row is shown. The full text is in the worked example. A real engine may take the lines in another order and return the same rows.',
    figureAfter: 'Match statements, then choose columns',
    conceptFigures: { 'Choose which links are required': ['shared-condition', 'optional-or-required'], 'Name the graph being queried': ['same-query-two-graphs', 'zero-or-more-steps'] },
    intuition: 'Looking for a flat, you strike out adverts one condition at a time: right area, enough rooms, low enough rent. A graph query narrows its matches in the same way.\n\nThe reviewer wants measured runs for R-17 that used its required test condition and reached its flow minimum. Some qualifying runs may still lack a linked report.',
    relevance: 'Optional refresher · [Walks and distance](#course/graph-theory-network-science/walks-and-distance). The [course sources](#course/knowledge-graphs-semantic-engineering/sources) include a small prepared data set that you can run.',
    concepts: [
      {
        title: 'Match statements, then choose columns',
        text: 'SPARQL stands for SPARQL Protocol and RDF Query Language. Resource Description Framework (RDF) graphs store triples, and a SPARQL basic graph pattern matches several triples together.\n\nPrefix declarations expand abbreviated identifiers. A name starting with `?` is a variable. `SELECT` keeps only the columns you ask for. `ASK` returns a Boolean indicating whether a match exists. `CONSTRUCT` uses matches to build triples.',
      },
      {
        title: 'Choose which links are required',
        text: 'A property path describes several steps in one line. It uses `/` to follow successive relationships and `+` to match one or more steps of the same relationship. `*` means zero or more steps, so it also matches the place where the path starts.\n\nA variable used in two places must have the same value in both. In the query below, `?condition` appears on the requirement and on the run, so only a run with the required test condition can match.\n\n`FILTER` keeps bindings that meet a condition. `OPTIONAL` adds bindings when its pattern matches and keeps the other bound fields when it cannot. A missing optional report appears as an unbound variable, a blank without a value.\n\nResults can contain duplicate rows once columns are left out. Use `DISTINCT` when the task asks for unique rows.',
      },
      {
        title: 'Name the graph being queried',
        text: 'A query sees only the graph it is given. It can see an asserted-only graph or a graph containing inferred facts, depending on the engine and dataset.\n\nA path such as `a/rdfs:subClassOf*` first takes the recorded type and then follows zero or more subclass links. The zero matters: it keeps the recorded class itself in the answer. The prefix `rdfs:` stands for the Resource Description Framework Schema (RDFS) vocabulary. That path answers this one class-chain question. It does not apply all possible entailment rules.',
      },
    ],
    examples: [{
      title: 'Match the condition and compare the measured flow',
      text: `The example data uses one verified condition identifier per requirement and run. CleanFilter12V means 12.0 V with a clean filter. Sharing the variable \`?condition\` requires that both records supply the same identifier.

~~~sparql
PREFIX st: <https://station.example/id/>
SELECT DISTINCT ?run ?flow ?report WHERE {
  st:R17 st:concerns/st:hasTest ?run ;
         st:minimumFlowLitresPerSecond ?minimum ;
         st:condition ?condition .
  ?run a st:TestRun ;
       st:flowLitresPerSecond ?flow ;
       st:condition ?condition .
  OPTIONAL { ?run st:hasReport ?report }
  FILTER (?flow >= ?minimum)
}
ORDER BY ?run ?flow ?report
~~~

R-17 concerns Pump17. Test17 matches the condition and its 0.43 litres per second reaches the 0.40 minimum. The row binds Test17, 0.43 and Report17. Test17Clogged measures the same flow on the same pump with a clogged filter and is excluded. A run missing a condition is also excluded. Sim17 predicts 0.46 litres per second and is outside the measured path. Before making a release decision, verify the equipment link and test condition against the cited version and check the serial rule separately.`,
    }],
    questions: [
      { prompt: 'Test17 still has a recorded flow of 0.43 litres per second, but its report link is removed. What does the query return?', answer: 'It still returns Test17 and 0.43. The report column is unbound because the report pattern is optional. If the query required that pattern, the row would disappear.' },
      { prompt: 'If the requirement minimum becomes 0.44 litres per second, what measured rows survive?', answer: 'Zero. Both linked tests measured 0.43 litres per second. Sim17 remains outside the test pattern.' },
    ],
    applications: 'The Apache Jena ARQ query engine and Python’s RDFLib can both parse the supplied Turtle graph and execute the query. Neo4j holds the example property-graph projection and accepts Cypher. Run the two clients with the same example data and compare returned identifiers before comparing query plans.',
    sources: [sources.sparql, sources.solutionModifiers, sources.entailment, sources.rdflib, sources.arq],
  },
  {
    id: 'cypher-queries',
    lab: 'follow-the-hops',
    labPrompt: 'At two hops, count the rows and the different documents. Choose Distinct reports and compare. Then allow one hop. Last, add the link back to R-17 and allow three hops.',
    labModelNote: 'This small graph is separate from the station graph. Its testedBy link goes straight from R-17 to a test, so a report is two hops away here and three in the station graph.',
    figureAfter: 'Read nodes and relationships',
    conceptFigures: { 'Keep the meaning through the projection': 'two-projections', 'Check the missing-value contract': 'duplicate-rows' },
    title: 'Match property graphs with Cypher',
    summary: 'Express the test evidence query over explicitly labelled nodes and typed edges.',
    outcome: 'Write a directed property-graph pattern and compare its result contract with the triple query.',
    minutes: 16,
    prerequisites: ['questions-as-patterns', 'graph-data-models', 'sparql-queries'],
    markdown: true,
    intuition: 'A sketch on a napkin, two circles joined by an arrow, says more than a long sentence. The query language Cypher lets you type such a sketch.\n\nThe station’s maintenance system stores the same test trace in Neo4j. Its identifiers and relation names are mapped into a labelled property graph.',
    concepts: [
      {
        title: 'Read nodes and relationships',
        text: 'This example uses the Neo4j Cypher 5 dialect.\n\nParentheses describe a node, square brackets describe a relationship, and an arrow gives the direction. The arrow can also point left. `(t:TestRun)<-[:HAS_TEST]-(p:Component)` starts with the run, and the stored link still goes from the pump to the run.\n\n`(r:Requirement {id: $requirementId})` binds variable `r` to a node with the Requirement label and matching property.\n\nA parameter like `$requirementId` supplies a value separately from the query text. Match by the station’s stable key.',
      },
      {
        title: 'Keep the meaning through the projection',
        text: 'A projection is a copy of the data in another shape, made for one use. This one creates separate `HAS_TEST` and `HAS_SIMULATION` relationship types. The minimum and measured flow are numeric properties expressed in litres per second.\n\nThe Component label is stored on the pump in this projection. A label match uses the labels available in the property graph. To match a type inferred from the station’s triple vocabulary, materialise the relevant label or express the required class path in the property graph.',
      },
      {
        title: 'Check the missing-value contract',
        text: 'Use `OPTIONAL MATCH` to keep a qualifying test with no report. The report expression then returns null, the word for “no value”. An unbound variable in a SPARQL result on the Resource Description Framework (RDF) graph serves a similar purpose.\n\nCompare identifiers, units, conditions, optional fields and counts of repeated rows before treating two queries as equivalent.',
      },
    ],
    examples: [{
      title: 'Repeat the measured-run lookup',
      text: `The projection stores one verified condition identifier on each requirement and run. CleanFilter12V means 12.0 V with a clean filter. The \`WHERE\` clause requires both the matching identifier and sufficient measured flow.

~~~cypher
CYPHER 5
MATCH (r:Requirement {id: 'R-17'})-[:CONCERNS]->(:Component)
      -[:HAS_TEST]->(t:TestRun)
WHERE t.flowLitresPerSecond >= r.minimumFlowLitresPerSecond
  AND t.conditionId = r.conditionId
OPTIONAL MATCH (t)-[:HAS_REPORT]->(d:Report)
RETURN DISTINCT t.id AS run, t.flowLitresPerSecond AS flow, d.id AS report
ORDER BY run, flow, report
~~~

Load the projection in the [runnable examples](#course/knowledge-graphs-semantic-engineering/sources). The expected row is Test17, 0.43, Report17. Test17Clogged is linked to the same pump and measures 0.43 with a clogged filter, so it fails the condition check. A missing condition also excludes the run. The row answers the measured-run lookup. Review the underlying report, identity and serial evidence separately for release. Bind the requirement key as a parameter when issuing this query from an application.`,
    }],
    questions: [
      { prompt: 'What changes if you reverse the HAS_TEST arrow while using the same stored graph?', answer: 'The match fails. The projected HAS_TEST edge runs from Pump17 to Test17. Reversing the arrow asks for it from the test back to the pump.' },
      { prompt: 'Why can this query find Pump17 with a Component label while the asserted-only triple lookup has no Component match?', answer: 'The property-graph import explicitly assigned the Component label. The RDF example data only asserted CirculationPump for Pump17, so the asserted-only type pattern did not find Component.' },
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
    lab: 'spread-of-a-search',
    labPrompt: 'Switch to Index on the key and see what gets shorter. Then raise Tests per pump and Reports per test and see what still grows.',
    labModelNote: 'No node is shared in this drawing. In a real graph, paths can meet again, and an engine may start somewhere else.',
    figureAfter: 'Find a starting point',
    conceptFigures: { 'Budget the expansion after the lookup': 'sixty-four-walks', 'Inspect the plan and its evidence': 'two-plans' },
    intuition: 'The index of a phone book finds one person in seconds. Calling everyone that person knows, and everyone they know, still takes all day.\n\nA key can take the query straight to one pump. That pump may still connect to hundreds of test records and several versions of each document.',
    concepts: [
      {
        title: 'Find a starting point',
        text: 'A graph database stores graph data and executes queries over it. An index provides a structure for locating values or patterns efficiently.\n\nIn Neo4j, a label and property index can help locate a requirement using its identifier. A triple store is a database for triples. It can keep the same triples sorted in several orders, for example by subject or by object, so that it can start from whichever part is known.\n\nEngines may choose different entry points or join orders based on expected selectivity, the share of records passing a condition.',
      },
      {
        title: 'Budget the expansion after the lookup',
        text: 'After finding an anchor, a traversal examines adjoining links. The number of incident links of a specified kind is its degree for that relationship.\n\nStarting at one record and taking three steps with four choices at each step yields up to 4 × 4 × 4 = 64 length-three walks in the ideal tree case. A walk is a sequence of links.\n\nReal graphs share destinations, contain cycles and may restrict paths differently. Count candidate steps, unique nodes and emitted rows separately.',
      },
      {
        title: 'Inspect the plan and its evidence',
        text: 'A query plan describes the operations the engine chose.\n\nIn Neo4j start with `EXPLAIN` to inspect the estimated plan. Use `PROFILE` on a safe query to run it and inspect actual rows and work counters. Compare before and after, using the same graph and query inputs.\n\nExplicit types, direction, a depth bound and permission filters can restrict a retrieval path. A distributed store can also pay to move intermediate bindings between sites, even when local lookups are cheap.',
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
