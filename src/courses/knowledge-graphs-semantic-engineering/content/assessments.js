const item = (id, lessonId, prompt, choices, correct, explanation) => ({
  id, lessonId, prompt, choices, correct, explanation,
});

export const constructionCheck = {
  id: 'choose-the-run-record',
  title: 'Choose where to store the result',
  questions: [
    item('repeat', 'graph-data-models', 'Two runs used the same pump and procedure on different dates. Which representation keeps their results independently citable?',
      ['A pump node with one current flow value', 'Two run nodes with separate report identifiers', 'A procedure node with the average run value'], 1,
      'Each run can have its own date, measured value and source. Both runs may point to the same procedure.'),
  ],
};

export const reviews = {
  representation: {
    id: 'representation-review', title: 'Review station graph records',
    questions: [
      item('path', 'station-evidence', 'Which link sequence gets a reviewer from a minimum-flow requirement to measured evidence?',
        ['Requirement → pump → simulation → model', 'Requirement → pump → test → report', 'Requirement → manual → station → pump'], 1,
        'The test path ends at the report documenting measured performance. The model path supports a prediction.'),
      item('key', 'stable-identifiers', 'A label changes after service, but the pump is physically the same. What should the integrator keep?',
        ['The old identifier and the updated label', 'The old label and an unrelated identifier', 'The new label as the identifier for every record'], 0,
        'The stable identifier keeps old evidence connected to the same entity. A label can change independently.'),
      item('value', 'rdf-triples', 'In a Turtle triple about Test17, which object denotes a decimal value?',
        ['"0.43"', 'st:Flow43', '0.43'], 2, 'An unquoted decimal in Turtle is a typed numeric literal. The quoted option is a string and the prefixed name denotes a resource.'),
    ],
  },
  semantics: {
    id: 'semantics-review', title: 'Review rules and missing facts',
    questions: [
      item('wider-class', 'rdfs-inference', 'Pump17 is a CirculationPump. CirculationPump is a subclass of Pump and Pump a subclass of Component. What Component result should you expect?',
        ['One asserted row and one total row after closure', 'Zero asserted rows and one total row after closure', 'Zero asserted rows and two total rows after closure'], 1,
        'The assertion supplies CirculationPump. Two steps of subclass propagation derive one distinct Component type for Pump17.'),
      item('existence', 'owl-restrictions', 'An ontology says an ApprovedLoop has some inspection report. Loop4 is an ApprovedLoop and has no named report in the data. What follows?',
        ['A report exists, and its identifier is unknown', 'A report exists, and its identifier is Loop4', 'A report is optional until a name is supplied'], 0,
        'A class condition using “some” entails existence. The data need extra facts to identify a specific report.'),
      item('blank', 'open-world-assumptions', 'The serial is absent from a file that must contain one to be released. Which interpretation follows?',
        ['Release passes and the serial remains unknown', 'Release fails and the serial is known to be absent on the pump', 'Release fails and the serial remains unknown'], 2,
        'The release check counts values in the supplied file. The absent statement leaves the serial of the physical object open.'),
    ],
  },
  queries: {
    id: 'query-review', title: 'Review query results and traversal',
    questions: [
      item('optional', 'sparql-queries', 'A test passes the flow filter and has two report links, each with a different report identifier. What does SELECT DISTINCT over run and report return?',
        ['One row with an unbound report', 'One row with the first report', 'Two rows, one per report'], 2,
        'The report bindings differ, so both projected rows are distinct.'),
      item('direction', 'cypher-queries', 'A graph stores a HAS_TEST relationship from the pump to the run. How can a Cypher pattern start with the run and find the pump?',
        ['Match a directed HAS_TEST edge into the run', 'Match a directed HAS_TEST edge out of the run', 'Match an undirected HAS_REPORT edge from the run'], 0,
        'You can write the run node first and draw the arrow toward it, preserving the stored direction.'),
      item('work', 'graph-indexes', 'A declared key matches one component, which has 50 test links. What does an index lookup on the key directly speed up?',
        ['Following the 50 outgoing test links', 'Finding the matching component node', 'Checking the reports behind all test links'], 1,
        'The key lookup finds a starting record. The query still expands the matching relationship set.'),
    ],
  },
  integration: {
    id: 'integration-review', title: 'Review identity, provenance and change',
    questions: [
      item('identity', 'entity-resolution', 'Two candidates share a name and tie at 0.90. The match threshold is 0.80. What action follows under the taught policy?',
        ['Merge with both eligible candidates', 'Merge with the first source record', 'Keep the decision open for review'], 2,
        'A score above the threshold still needs a unique, conflict-free leader. The tie prevents automatic assignment.'),
      item('date', 'provenance-time', 'A correction recorded on 10 May describes the test on 3 May. Which value belongs in a report of what the registry knew on 6 May?',
        ['The correction made on 10 May', 'The original value recorded on 4 May', 'The mean of the two recorded values'], 1,
        'The first version was available on 6 May. The original test date did not change.'),
      item('migration', 'schema-evolution', 'An old evidence link gives no run method. Which migration keeps the evidence without inventing a method?',
        ['Keep the broad evidence link pending source review', 'Treat the evidence as measured until challenged', 'Replace the evidence link with a simulation link'], 0,
        'Keep the earlier, broader assertion. Add a more specific link when the source establishes the method.'),
    ],
  },
  validation: {
    id: 'validation-review', title: 'Review release checks',
    questions: [
      item('target', 'release-gate', 'A report shows conformance for a shape whose target query selected no records. What should the release reviewer check?',
        ['Whether its serial condition uses a long enough string', 'Whether the expected focus nodes were selected', 'Whether materialised component labels are alphabetised'], 1,
        'A validation rule may pass without reaching any equipment. Check which records were selected as focus nodes.'),
      item('report', 'shacl-validation', 'A targeted pump has exactly one serial value of integer type. What does the shape with minCount 1 and datatype string return?',
        ['A datatype violation and a passing count', 'A count violation and a passing datatype', 'A passing count and a passing datatype'], 0,
        'One value meets the count. The integer fails the string datatype requirement.'),
      item('separate-results', 'compare-three-views', 'The serial repair adds one string and leaves all type facts unchanged. Which result changes?',
        ['The stored-only Component row count', 'The subclass-derived Component row count', 'The serial validation violation count'], 2,
        'With the explicit target, adding a valid serial removes the minimum-count violation. The asserted and inferred types stay the same.'),
    ],
  },
  retrieval: {
    id: 'retrieval-review', title: 'Review graph-backed evidence',
    questions: [
      item('search', 'graph-embeddings', 'An embedding ranks a report about Pump22 next to a Pump17 query. Which check establishes that the result can support a Pump17 claim?',
        ['Check the report’s equipment identifier and test scope', 'Check that the report is above the cosine threshold', 'Check that the two passages use the same wording'], 0,
        'A ranking score proposes relevance. Identity and test scope determine whether the report can support the claim.'),
      item('scope', 'graphrag-architectures', 'Which retrieval approach best fits an exact request for the report on a known test identifier?',
        ['Start with corpus-wide summaries of all stations', 'Start at the known test and follow its report link', 'Start from the item with the highest typical degree'], 1,
        'The exact identifier and relation make a structured lookup a direct route to the applicable document.'),
      item('support', 'retrieval-evaluation', 'Two retrieved passages are both relevant. A third judged relevant passage was missed, and the draft misquotes one result. What should be recorded?',
        ['Precision 2/3, recall 1, and a supported claim', 'Precision 2/3, recall 2/3, and an unsupported claim', 'Precision 1, recall 2/3, and an unsupported claim'], 2,
        'All returned passages were relevant, and only two of three relevant passages were retrieved. A misquote fails its own claim check.'),
    ],
  },
};

export const capstone = {
  id: 'station-evidence-review',
  title: 'Release and audit a station evidence graph',
  description: 'Build a versioned evidence packet. The scored items check reasoning about the supplied case. Use the criteria to review your packet and answer.',
  task: `A civilian monitoring station asks whether the measured Pump17 run supports releasing the sampling loop. Open **Capstone evidence packet** and **Run the station examples** in the [course Sources](#course/knowledge-graphs-semantic-engineering/sources).

1. Draw or encode the requirement, pump, simulation, test, report and technical reference. Use the packet’s test register and maintenance rows to document the equipment link and the separate [identity review](#course/knowledge-graphs-semantic-engineering/entity-resolution). Keep the raw source keys and explain the tie before 7 May and the decision after the verified conflict.
2. Use the station files for the stored and subclass-derived Component queries. Remove the final subclass edge, rerun the type query and record the difference. Save the separate serial validation report before and after repair. Cite the inspection by its passage key and date.
3. Run or replay the station evidence query in both dialects. Explain the Test17 row, the excluded same-flow Test17Clogged row and the effect of an absent optional report. Follow the packet’s report ledger to reconstruct the evidence available at the end of **6 May 2026** and **10 May 2026**. Give the measured value and passage key for each date.
4. Use the packet’s four current passages and the [retrieval lab](#course/knowledge-graphs-semantic-engineering/retrieval-evaluation) to compare lexical and graph-assisted retrieval at **cutoff two**. Save the ranked IDs, judgments and arithmetic. Cite exact passages for the current threshold and measurement. Audit a draft that calls the simulated 0.46 litres per second a measurement. State the evidence gap for an unrecorded requirement.
5. Record separate findings for the measured flow against the minimum, the equipment identity, the condition and the serial gate. Give your release recommendation for the original snapshot and for the snapshot repaired from the inspection. Keep the draft claim-support finding with its own citation.`,
  criteria: [
    'Measured and simulated paths stay distinct. Both candidate source keys and their evidence survive the identity decision. After the veto, the remaining 0.90 candidate still needs review because its serial is missing.',
    'Query mode, reasoner subset, validation targets and source versions accompany zero stored Component rows, one derived row with the full chain, and zero with the final edge removed. The serial gate fails before the inspection repair and conforms after it.',
    'The measurement lookup requires the correct equipment path and condition as well as 0.43 ≥ 0.40. The clogged run is excluded. The release recommendation gives separate findings for flow, identity, condition and serial conformance.',
    'The 6 May audit cites Report17-v1#flow for 0.41 litres per second. The 10 May audit cites Report17#flow for 0.43 and records the supersession.',
    'At cutoff two, lexical returns C, A with all three scores at 0.50. Graph-assisted retrieval returns A, B with all three at 1.00. Report17#flow does not support a measured 0.46 claim. An unanswerable question receives a scoped abstention.',
  ],
  questions: [
    item('release', 'compare-three-views', 'The derived query returns Pump17, but no serial is supplied. What should the operator record?',
      ['The type inference holds and the serial gate fails', 'The type inference holds and the serial gate passes', 'The type inference fails and the serial gate passes'], 0,
      'Subclass propagation identifies a component. The independently targeted serial check still reports a missing value.'),
    item('passage', 'provenance-time', 'For an as-known decision on 6 May, which passage could support the registered measured value?',
      ['Model17 with the simulated 0.46', 'The initial Test17 report with 0.41', 'The corrected Test17 report with 0.43'], 1,
      'The initial report was recorded on 4 May. The correction became available on 10 May.'),
    item('answer', 'retrieval-evaluation', 'The requirement and current test report are both in the retrieved set. A draft calls 0.46 the measured value. What did this run demonstrate?',
      ['Incomplete retrieval with a supported measured claim', 'Incomplete retrieval with an unsupported measured claim', 'Complete retrieval with an unsupported measured claim'], 2,
      'Retrieval found both judged sources. The draft used the prediction as a measurement, so the measured claim lacked support.'),
  ],
};
