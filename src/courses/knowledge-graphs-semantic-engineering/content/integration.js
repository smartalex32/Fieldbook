import { sources } from './sources.js';

export const integration = [
  {
    id: 'import-with-evidence',
    title: 'Bring in records with their evidence',
    summary: 'Plan a station import that keeps source records available for later review.',
    minutes: 6,
    intro: true,
    prerequisites: ['rdf-triples'],
    intuition: 'The maintenance register calls Pump17 “Main loop pump”. The test report calls it “Recirc P17”. A simulation export lists its geometry code. The team wants to connect the records and still be able to reopen the originals.',
    concepts: [
      {
        title: 'Keep the original before mapping it',
        text: 'A raw record preserves a value as received. A mapping states how fields or document passages become graph statements. The run’s flow column supplies a measured flow after a unit check. The report identifier and location let a reviewer find the source passage. Lineage tracks the inputs and steps used to make an output. Keep each source version with the map that produced its statements.',
      },
      {
        title: 'Distinguish candidates from accepted facts',
        text: 'Data integration brings records from several sources into a common representation. Choose a canonical identifier, meaning the identifier the integrated system uses for a thing, after checking whether the source rows describe that same thing. Entity resolution is the process of deciding which records refer to one entity. Keep uncertain pairings available for review. Extraction from a document proposes a claim and its supporting passage. A reviewer can then check whether the passage describes the right object and run.',
      },
      {
        title: 'Write the same import twice',
        text: 'An import is idempotent when repeating the same input produces the same state. Give each source batch and record a stable key. Record the mapping version and stage proposed changes before promotion. On replay the same inputs should resolve to the same nodes and links, rather than adding extra copies of a run.',
      },
    ],
    questions: [],
    sources: [sources.acquisition, sources.prov],
  },
  {
    id: 'entity-resolution',
    lab: 'query-a-revision',
    labOptions: { stage: 'identity' },
    labPrompt: 'Start with two source records named North pump. Try conflicting and shared inventory keys, then confirm the shared key and find both retained source rows.',
    title: 'Decide which records refer to one object',
    summary: 'Use candidate generation, evidence and review to link source records to station entities.',
    outcome: 'Apply a match rule and explain the effect of raising a threshold, ties and contradictory identifiers.',
    minutes: 18,
    prerequisites: ['import-with-evidence', 'stable-identifiers'],
    markdown: true,
    intuition: 'The station uses the same pump model at two sites. Both are called “Main loop pump”. A false merge could attach the wrong test evidence to a release.',
    concepts: [
      {
        title: 'Generate plausible candidates',
        text: 'Normalise labels by trimming spaces and applying a consistent letter case for comparison. Retain the raw label. Blocking is the practice of limiting comparisons to likely candidates, for example by maker and model family. If model names can be missing, add a separate block by confirmed identifier. A missed candidate cannot be rescued by the scoring stage.',
      },
      {
        title: 'Score evidence and check conflicts',
        text: 'For this synthetic policy, compare four cues. Add 0.30 for the same normalised name, 0.20 for the same station, 0.40 for the same model and 0.10 for the same verified serial in the maker’s register. Each comparison contributes its full weight or zero. A confirmed serial conflict within that register rules out the match. A missing comparable serial scores zero and always defers automatic acceptance under this policy. These weights give a unitless score for deciding what to review.',
      },
      {
        title: 'Make a decision that can be audited',
        text: 'A threshold is the lowest score the automatic rule accepts. Require one clear top candidate that reaches the threshold and clears the conflict check. Send ties or conflicts to review. With no eligible candidate, keep the raw record unresolved. A false merge combines distinct physical objects. A false split keeps records about one object separate. Track both, and keep a reversible mapping with the chosen identifier, evidence and decision date.',
      },
    ],
    examples: [{
      title: 'Find an ambiguous pair',
      text: 'The [capstone packet](#course/knowledge-graphs-semantic-engineering/sources) gives IMPORT-17 serial P-017 in the Northline maker register. REG-A and REG-B match by name, station and model, with missing serials. Each scores 0.30 + 0.20 + 0.40 = 0.90. Both clear the 0.80 score threshold and the tie goes to review. A later plate check verifies P-022 for REG-B. Exclude it because the serial conflicts in the same maker register. Leave REG-A unresolved at 0.90 because its serial remains missing. Keep both source keys and the dated check. The lab below uses a separate authority, the North Station inventory. Missing keys defer, equal verified keys such as NS-044 and NS-044 permit confirmation, and verified NS-044 and NS-052 establish two assets within that inventory.',
    }],
    questions: [
      { prompt: 'A candidate shares only the normalised name. With the stated weights and a threshold of 0.80, what should happen?', answer: 'Its score is 0.30. Keep the record unresolved because it falls below the threshold. A shared display name is weak evidence for identity.' },
      { prompt: 'Two registry records match by model, station and label. Both have different, confirmed serials in the same maker’s unique identifier scheme. Is an automatic merge allowed?', answer: 'The conflict veto blocks it even though the three agreeing cues score 0.90. Preserve the source records and route the conflict to review.' },
    ],
    takeaways: 'Preserve unresolved records. Record a mapping decision separately before treating two identifiers as strictly identical in an ontology.',
    sources: [sources.stanford, sources.owlIdentity],
  },
  {
    id: 'provenance-time',
    illustration: true,
    figureAfter: 'Keep both kinds of time',
    lab: 'query-a-revision',
    labOptions: { stage: 'revision' },
    labPrompt: 'Compare report paths on days 2 and 3. Read when D2 became valid and when it was recorded.',
    title: 'Record where and when a claim came from',
    summary: 'Trace a station claim to its source, processing step and version, then reconstruct what was known on a given day.',
    outcome: 'Distinguish the time a claim describes from the time it entered a registry.',
    minutes: 19,
    prerequisites: ['entity-resolution', 'sparql-queries'],
    markdown: true,
    relevance: 'Optional refresher · [Data lineage](#course/data-engineering/de-lineage).',
    intuition: 'Test17 ran on 3 May. The registry received a report on 4 May and a corrected report on 10 May. An audit asks what a reviewer could have known on 6 May.',
    concepts: [
      {
        title: 'Preserve the source and the event',
        text: 'Provenance records where data came from and how it was produced. The World Wide Web Consortium’s PROV Ontology (PROV-O) represents entities, activities and agents. A report revision is an entity in this vocabulary. The test run is an activity that generated it. An agent, such as a station team, can be associated with the activity. Use `prov:wasDerivedFrom` to link a claim or report revision to a particular input. Keep the report revision that supports the cited passage.',
      },
      {
        title: 'Choose a unit for grouping statements',
        text: 'A Resource Description Framework (RDF) dataset contains a default graph and can contain named graphs. Each named graph has a graph name and a collection of triples. One design uses graph names for import batches and stores batch provenance in another graph. In SPARQL (SPARQL Protocol and RDF Query Language), `GRAPH st:Import10` limits that pattern to the graph with this name. Record how the name identifies the source, import and version.',
      },
      {
        title: 'Keep both kinds of time',
        text: 'Valid time says when a claim applies in the world being described. Recorded time says when the system held the claim. For the station, the measurement applies to the test on 3 May. The initial report became known on 4 May and the correction on 10 May. To answer an as-known question, consider only versions available by the requested date and apply the recorded supersession rule. To ask what happened on 3 May using today’s evidence, use the latest applicable correction.',
      },
    ],
    examples: [{
      title: 'Read the same run on two dates',
      text: `Both versions describe the test on 3 May. The dates use the station’s local calendar and the selection uses the most recently recorded revision by the end of the requested day.

| Report version | Test date | Recorded date | Flow (litres per second) |
| --- | --- | --- | ---: |
| Report17-v1 | 3 May | 4 May | 0.41 |
| Report17 | 3 May | 10 May | 0.43 |

At the end of 6 May, only Report17-v1 is eligible, so the recorded answer was 0.41 litres per second. At the end of 10 May, the correction yields 0.43 litres per second. The test date stayed the same. In the lab’s compact fixture, two tests share D1 on day 2. From day 3, T1 points to D2 and T2 still points to D1. The D2 change is effective on day 3 and recorded on day 4. These are separate dates even though a current lookup can project the graph as valid on day 3.`,
    }],
    questions: [
      { prompt: 'What flow had the registry recorded for Test17 by the end of 3 May?', answer: 'It had no recorded flow for the test by that date. The first eligible report enters the registry on 4 May.' },
      { prompt: 'What should a 6 May decision cite if the archive now contains Report17?', answer: 'Cite Report17-v1 and its recorded date. That version supports the state of knowledge on 6 May. The retained version and its supersession link explain why today’s answer differs.' },
    ],
    sources: [sources.prov, sources.dataset],
  },
  {
    id: 'schema-evolution',
    title: 'Change a vocabulary without losing old evidence',
    summary: 'Plan a graph change that preserves old claims and makes new relationship meanings explicit.',
    outcome: 'Write a migration test that catches missing or misleading evidence after a vocabulary change.',
    minutes: 14,
    prerequisites: ['provenance-time', 'open-world-assumptions'],
    markdown: true,
    relevance: 'Optional refresher · [Schema compatibility](#course/data-engineering/de-schema).',
    intuition: 'An early station schema used one common evidence link. A new schema needs to select measured reports separately from simulation results. Some old imports never stored that distinction.',
    concepts: [
      {
        title: 'Specify both contracts',
        text: 'A schema defines the structure and vocabulary expected by producers and consumers. Write the old and new meanings down, along with examples and expected results. A narrower new relationship can be declared a subproperty when its old meaning remains true. A change to the everyday name can keep the same identifier when the meaning stays stable. If the meaning changes, give the new relationship its own identifier.',
      },
      {
        title: 'Migrate from evidence you have',
        text: 'Separate an old hasEvidence link into hasTest or hasSimulation only when a run type or source review establishes which is correct. Keep ambiguous links as broader claims. Tag releases with the source snapshot, vocabulary and mapping versions. Retain a way to read the old state while consumers adopt the new query. If earlier materialised facts depend on a changed rule, recompute them from retained assertions or invalidate them using their tracked supports.',
      },
      {
        title: 'Compare old and new results',
        text: 'Regression checks are repeatable tests for behaviour people rely on. Run a broad evidence query and a measured-only query on known cases. Count results, then compare identifiers and kinds so a missing report cannot be hidden by swapping in a simulation. Plan a rollback by keeping the previous snapshot and its release policy together.',
      },
    ],
    examples: [{
      title: 'Carry one ambiguous link forward',
      text: 'An old fixture has three evidence links. The document for Test17 says measured, the record for Sim17 says simulated and a third has no method. After migration the broad view should still cover all three links. The measured-only view should have exactly Test17. The third link stays broader until a source establishes the method. Compare these expected identifiers with each release candidate.',
    }],
    questions: [
      { prompt: 'The measured-only query still returns one row after a migration, but the identifier now names Sim17. What check failed?', answer: 'The expected row identity and method checks fail. A count comparison alone would miss the substitution.' },
      { prompt: 'An ontology revision removes the only link from Pump to Component. What must happen to stored Component memberships derived from that link?', answer: 'Recompute the derived view or invalidate the affected inferences. Keep classifications that still have independent valid support.' },
    ],
    sources: [sources.stanford, sources.rdfs, sources.prov],
  },
];
