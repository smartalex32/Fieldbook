# Knowledge Graphs & Semantic Engineering course plan

## Audience and scope

STEM practitioners who can read a table, distinguish a record key from a display name, follow arrows on a diagram and work with fractions. No graph software, ontology, or machine-learning background is required. The course starts at Foundations, progresses through Applied construction and query work, then reaches Advanced semantics and retrieval evaluation. Use international English and SI units where physical values occur. The approved Course 11 scope and the common requirements in sections 7–11 govern this course. Continue through implementation without an intermediate approval gate. The station, identifiers, reported measurements, document versions, dates, and retrieval judgments are synthetic.

The civilian field station circulates water through an environmental sampling loop. The team needs to trace requirement R-17 through physical component Pump17 to a simulation, a test, and their documents. The course models the claims and their origins. It leaves requirement derivation and physical pump engineering to their owning disciplines. The AI Evaluation course owns release assurance and experimental methodology at greater depth. The two concurrent courses have no required dependency on each other.

## Preparation by stage

| Skill | First use | Where to prepare |
| --- | --- | --- |
| Read a table, identify a row key and follow a directed link | `station-evidence` | Entry skills. Optional Graph Theory Graph kinds (`#course/graph-theory-network-science/graph-kinds`) for vertices and edges. |
| Distinguish a requirement, a design claim and a test result | `graph-data-models` | `station-evidence`. Optional Digital Engineering & MBSE Requirements and traceability (`#course/digital-engineering-mbse/requirements-and-traceability`). |
| Read an ordered statement with an identifier or literal | `rdf-triples` | `station-evidence`, `graph-data-models`, and the naming reading `stable-identifiers`. |
| Read set inclusion and distinguish some from every | `rdfs-inference`, then `owl-restrictions` | `meaning-before-rules`, then the separate `logic-bridge`. |
| Match a graph pattern, substitute a variable and join by a shared value | `sparql-queries` | `questions-as-patterns` explains bindings. Optional Database Engineering Joins and aggregates (`#course/database-engineering/db-sql-joins-aggregates`) and Graph Theory Walks and distance (`#course/graph-theory-network-science/walks-and-distance`). |
| Compare a selective lookup with expansion from the matched node | `graph-indexes` | `questions-as-patterns` and query practice. Optional Database Engineering Indexing strategies and selectivity (`#course/database-engineering/db-indexing-strategies-selectivity`). |
| Compute a weighted score and distinguish a source ID from an entity ID | `entity-resolution` | `import-with-evidence` sets up the rows and identity evidence. Score arithmetic is refreshed before decisions. |
| Follow versioned inputs, outputs and dates | `provenance-time` | `import-with-evidence` and `entity-resolution`. Optional Data Engineering Lineage (`#course/data-engineering/de-lineage`). |
| Compare structural expectations before and after a version change | `schema-evolution` | Optional Data Engineering Schema compatibility (`#course/data-engineering/de-schema`). |
| Distinguish an omitted value from a rule failure | `shacl-validation` | `open-world-assumptions`, then `release-gate` explains the release snapshot. |
| Read vectors as ordered lists and compute distances or cosine similarity | `graph-embeddings` | `finding-evidence` followed by `vector-bridge`. |
| Interpret ranked lists and compare fractions with fixed denominators | `retrieval-evaluation` | `finding-evidence`, `vector-bridge` and `graphrag-architectures`. Optional Generative AI Ranking and retrieval (`#course/generative-ai-agentic-systems/ranking-and-retrieval`). |

## Sources

All web sources below were inspected on 11 December 2026. The approved curriculum attachment, Course 11 and sections 7–11, supplies scope. [Batch 18 preflight](batch-18/preflight.md) supplies the initial inference and validation witness.

| Source | Supports |
| --- | --- |
| Chaudhri, Vinay K., Naren Chittar and Michael Genesereth. [CS 520, Knowledge Graphs: Data Models, Knowledge Acquisition, Inference and Applications](https://web.stanford.edu/class/cs520/). Stanford University, Spring 2021, weeks 1–10. | Independent anchor for models, schema, acquisition, inference, interaction, evolution, use cases and tools. |
| Sack, Harald. [Knowledge Graphs: Foundations and Applications](https://open.hpi.de/learn/knowledgegraphs2023). openHPI, public course description and learning goals. | Independent anchor for semantic web foundations, ontology design, RDF, OWL, SPARQL, embeddings and search. The logged-in lesson sequence was outside the inspected public outline. |
| Hogan, Aidan, et al. [Knowledge Graphs](https://arxiv.org/html/2003.02320v6). ACM Computing Surveys 54(4), 2021, §§2–3, 6. | Supplementary cross-check for graph structures, reification, identity and graph creation. |
| Schreiber, Guus, and Yves Raimond, eds. [RDF 1.1 Primer](https://www.w3.org/TR/rdf11-primer/). W3C Working Group Note, 2014, §§3–5. | Triples, terms, datasets and Turtle. |
| Brickley, Dan, and R. V. Guha, eds. [RDF Schema 1.1](https://www.w3.org/TR/rdf-schema/). W3C Recommendation, 2014, §§2–3. | Subclasses, subproperties, domain and range. |
| Hitzler, Pascal, et al., eds. [OWL 2 Web Ontology Language Primer, second edition](https://www.w3.org/TR/owl2-primer/). W3C Recommendation, 2012, §§3–6, 9–10. | Open world, class expressions, restrictions, property characteristics, equality and tool boundaries. |
| Isaac, Antoine, and Ed Summers, eds. [SKOS Simple Knowledge Organization System Primer](https://www.w3.org/TR/skos-primer/). W3C Working Group Note, 2009, §§2–3. | Labels, broader concepts, mappings and concept schemes. |
| Harris, Steve, and Andy Seaborne, eds. [SPARQL 1.1 Query Language](https://www.w3.org/TR/sparql11-query/). W3C Recommendation, 2013, §§4–9, 12–13, 15–16. Glimm, Birte, and Chimezie Ogbuji, eds. [SPARQL 1.1 Entailment Regimes](https://www.w3.org/TR/sparql11-entailment/). W3C Recommendation, 2013. | Pattern matching, filters, optional values, paths, datasets, solution modifiers and which entailments enter a match. |
| Knublauch, Holger, and Dimitris Kontokostas, eds. [Shapes Constraint Language](https://www.w3.org/TR/shacl/). W3C Recommendation, 2017, §§2–3, 4.1–4.3, 4.8. | Targets, reports, datatype, counts and closed shapes. |
| Lebo, Timothy, Satya Sahoo and Deborah McGuinness, eds. [PROV-O: The PROV Ontology](https://www.w3.org/TR/prov-o/). W3C Recommendation, 2013, §3. | Entities, activities, agents, derivation and generation. |
| Apache Software Foundation. [Apache Jena ARQ](https://jena.apache.org/documentation/query/) and [Apache Jena SHACL](https://jena.apache.org/documentation/shacl/), query and validation sections. | Jena 5.5.0 commands, query outputs and validation reports. |
| Neo4j. [MATCH](https://neo4j.com/docs/cypher-manual/5/clauses/match/) and [The impact of indexes on query performance](https://neo4j.com/docs/cypher-manual/5/indexes/performance-indexes/using-indexes/), Cypher Manual. | Property patterns, label/property lookup and plans. Examples use explicit Cypher 5 on Neo4j Community 2025.12.1. |
| RDFLib contributors. [RDFLib 7.2.1 overview](https://rdflib.readthedocs.io/en/7.2.1/) and [Querying with SPARQL](https://rdflib.readthedocs.io/en/7.2.1/intro_to_sparql.html). | Python parsing, graph terms and SPARQL execution. |
| pySHACL contributors. [pySHACL 0.31.0](https://pypi.org/project/pyshacl/0.31.0/). | Independent SHACL validation implementation used by the optional verifier. |
| Franz, Max, et al. [Cytoscape.js documentation](https://js.cytoscape.org/), Introduction and Elements. | Representative node and edge visualisation tooling and model separation. |
| Bordes, Antoine, et al. [Translating Embeddings for Modeling Multi-relational Data](https://papers.nips.cc/paper_files/paper/2013/hash/1cecc7a77928ca8133fa24680a88d2f9-Abstract.html). NeurIPS 26, 2013. | Relation translation and distance scoring. |
| Edge, Darren, et al. [From Local to Global: A Graph RAG Approach to Query-Focused Summarization](https://arxiv.org/abs/2404.16130v2). arXiv:2404.16130 v2, 2025. | Community-summary architecture and task-specific evaluation scope. |

The examples use RDF and SPARQL 1.1 and the 2017 SHACL Recommendation. The checked 2026 [RDF 1.2 Concepts](https://www.w3.org/TR/2026/CRD-rdf12-concepts-20261111/) and [SHACL 1.2 Core](https://www.w3.org/TR/2026/WD-shacl12-core-20261102/) publications are drafts. The course keeps explicit Cypher 5 on Neo4j Community 2025.12.1 so that the lab snippets, manual links and verified station files use a single dialect. This is a course-level departure from the visual checkpoint’s Cypher 25 choice.

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Knowledge representation, entities, relationships, properties and graph-based models | Course 11, Stanford weeks 1–2, openHPI foundations | `station-evidence`, `graph-data-models` |
| Labelled property graphs, statements with attributes, and relation direction | Course 11, Stanford weeks 2–3 | `graph-data-models`, `cypher-queries` |
| Semantic Web, identifiers, namespaces, RDF triples, literal types and graph interchange | Course 11, openHPI course description and goals, RDF §§3–5 | `stable-identifiers`, `rdf-triples` |
| Ontology design, semantic relationships, taxonomy and controlled vocabulary | Course 11, Stanford week 3, openHPI ontology goals | `meaning-before-rules`, `open-world-assumptions` |
| RDF Schema, symbolic reasoning and semantic inference | Course 11, Stanford week 6, openHPI semantic technologies | `rdfs-inference`, `logic-bridge`, `owl-restrictions` |
| Description logic, OWL restrictions, equality and the open-world assumption | Course 11, openHPI description | `logic-bridge`, `owl-restrictions`, `open-world-assumptions` |
| Graph query languages, SPARQL, Cypher, graph databases, indexing and traversal | Course 11, Stanford weeks 2, 7 and 10, openHPI description | `questions-as-patterns`, `sparql-queries`, `cypher-queries`, `graph-indexes` |
| Construction, data integration, cleaning and extraction from documents | Course 11, Stanford weeks 4–5, openHPI construction goal | `import-with-evidence`, `entity-resolution`, `provenance-time` |
| Entity resolution and disambiguation | Course 11, Stanford week 4 | `entity-resolution` |
| Schema evolution, ontology evolution, provenance and temporal knowledge | Course 11, Stanford week 8 | `provenance-time`, `schema-evolution` |
| Graph validation, closed-world interpretation and SHACL | Course 11, SHACL §§2–4 | `release-gate`, `shacl-validation`, `compare-three-views` |
| Graph embeddings and AI/ML uses | Course 11, openHPI learning goals, Stanford week 6 | `vector-bridge`, `graph-embeddings` |
| User interaction, knowledge panels, semantic and exploratory search, grounds for explainability | Course 11, Stanford weeks 7, 9–10, openHPI applications | `finding-evidence`, `graphrag-architectures`, `retrieval-evaluation` |
| Graph-based retrieval-augmented generation, architectures and evaluation | Course 11, Edge et al. v2 | `graphrag-architectures`, `retrieval-evaluation`, capstone |
| Graph neural networks, specialised causal/scene graphs, distributed query internals and incremental-view algorithms | Stanford invited sessions weeks 2, 5, 6, 8 | Bounded introductions to distributed execution, maintenance, extraction and learned vectors in `graph-indexes`, `schema-evolution`, `import-with-evidence` and `graph-embeddings`. Research-level internals deferred. |
| Consumer, planetary and finance case seminars, expert tools, logical English and language model question answering | Stanford weeks 7, 9–10 | Station trace, tooling and retrieval equivalents in `graph-indexes` and `graphrag-architectures`. Vertical case details deferred. |

## Outline

Study-time estimates allow 4–7 minutes for each explanation-only reading, 10–21 minutes for a technical lesson including worked and independent practice, and about 12 minutes per unit review plus 45 minutes for the reproducible capstone. In each row, terms are introduced after the opening problem and before examples. The 321 minutes of lesson study plus six 12-minute reviews and a 45-minute capstone give 438 minutes of total study. Unit reviews follow their lessons.

### Foundations · Records, graphs and meaning

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Describe station evidence | What evidence belongs together? (`station-evidence`) | Opening reading. A station reviewer has five separate records. Define entity, relationship, property and evidence path. | Entry skills | 3 figures |
| | Choose a graph representation (`graph-data-models`) | One test carries its own duration. Compare typed nodes, directed edges and properties. Explain when to promote a link to an identified record. | `station-evidence` | 3 figures, “Where should a result live?” lab |
| | Give records stable names (`stable-identifiers`) | A label changes while a pump stays put. Naming reading introduces identifiers, namespaces, compact prefixes and Internationalized Resource Identifiers. | `graph-data-models` | 2 figures |
| | Write station facts as triples (`rdf-triples`) | Two files must agree which pump they describe. Define subject, predicate, object, literal, datatype and Turtle. | `graph-data-models`, `stable-identifiers` | 3 figures, “Read a file as a graph” lab |
| | Cumulative review | Trace a claim, choose a representation and decode a compact identifier. | All lessons in unit | Native assessment |
| Explain what statements mean | What can the records tell us? (`meaning-before-rules`) | Opening reading. A circulation pump search should find a component. Separate vocabulary, classification and an inference. | `rdf-triples` | 2 figures |
| | Follow class membership into a wider group (`rdfs-inference`) | An asserted component list is empty. Explain rules for subclass, subproperty, domain and range and compute a finite closure. | `meaning-before-rules` | 4 figures, “Follow the subclass rule” lab |
| | Read some, every and only (`logic-bridge`) | A reviewer encounters equipment class conditions. Teach membership, intersection, existential and universal quantification. | `rdfs-inference` | 3 figures |
| | Describe equipment with OWL (`owl-restrictions`) | Classify a loop with an observed pump, then reason about a loop that asserts existence without naming a pump. Teach restrictions, equivalence and identity. | `logic-bridge`, `rdfs-inference` | 4 figures, “Some pump or only pumps?” lab |
| | Decide what a missing statement means (`open-world-assumptions`) | A pump has no serial number in the file. Contrast unknown facts and closed task assumptions. Compare SKOS labels and broader relationships with class inclusion. | `owl-restrictions` | 3 figures, “What does the blank mean?” lab |
| | Cumulative review | Predict a derived membership and explain why a missing property stays unknown. | All lessons in unit | Native assessment |

### Applied · Queries and integration

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Find graph records | Turn questions into patterns (`questions-as-patterns`) | Opening reading. Trace a reviewer’s question along arrows, leaving a blank for each value to bind. | `rdf-triples` | 2 figures |
| | Query triples with SPARQL (`sparql-queries`) | Find a qualifying run and report. Match, join, filter, keep optional values, and query variable-length paths. | `questions-as-patterns`, `rdfs-inference` | 5 figures, “Match a query line by line” lab |
| | Match property graphs with Cypher (`cypher-queries`) | Repeat the selection in Neo4j. Explain labels, relationship types, properties, parameter use, and edge direction. | `questions-as-patterns`, `graph-data-models`, `sparql-queries` | 3 figures, “Follow the hops” lab |
| | Measure the work of finding a path (`graph-indexes`) | A selective start still fans out. Compare index seek, join/expansion, degree and bounded traversal. | `sparql-queries`, `cypher-queries` | 3 figures, “How far does a search spread?” lab |
| | Cumulative review | Choose a starting key, predict matching rows and interpret a missing optional value. | All lessons in unit | Native assessment |
| Build a graph you can revise | Bring in records with their evidence (`import-with-evidence`) | Opening reading. Three data exports disagree on a name. Define mapping, raw record, canonical identifier, extraction and lineage. | `rdf-triples` | 3 figures |
| | Decide which records refer to one object (`entity-resolution`) | One display label fits two pumps. Teach blocking, scoring, abstention, review, and false merge/split costs. | `import-with-evidence`, `stable-identifiers` | 3 figures, “One pump or two?” lab |
| | Record where and when a claim came from (`provenance-time`) | A corrected report arrives six days after the first version. Define named graph, entity/activity/agent, revision and valid versus recorded time. Rebuild the as-known view. | `entity-resolution`, `sparql-queries` | 5 figures, “What was known, and when?” lab |
| | Change a vocabulary without losing old evidence (`schema-evolution`) | A link now distinguishes test evidence from simulation. Version mapping, shapes and query contracts. Compare old and new queries against retained snapshots. | `provenance-time`, `open-world-assumptions` | 3 figures, “Move old links to a new schema” lab |
| | Cumulative review | Decide whether to merge a candidate and recover the evidence available at a previous date. | All lessons in unit | Native assessment |

### Advanced · Validation and graph-backed retrieval

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Check a release graph | Ask what the release record must contain (`release-gate`) | Opening reading. A declared export must carry a serial number. Explain focus node, constraint and release snapshot. | `open-world-assumptions`, `provenance-time` | 2 figures |
| | Validate a snapshot with SHACL (`shacl-validation`) | Run and repair a missing serial witness. Teach target, path, count, datatype and report. | `release-gate`, `rdf-triples` | 3 figures, “Check the serial” lab |
| | Read query, inference and validation results together (`compare-three-views`) | A true inferred membership still fails a release rule. Choose input graph, entailment scope and shape coverage. | `shacl-validation`, `rdfs-inference`, `sparql-queries` | 3 figures, “Query, reasoner and check side by side” lab |
| | Cumulative review | Diagnose a blank query, an inferred type and an incomplete record independently. | All lessons in unit | Native assessment |
| Retrieve and evaluate evidence | Find evidence for a question (`finding-evidence`) | Opening reading. A search ranks a similar report about the wrong pump. Distinguish evidence candidates, relevance and support. | `sparql-queries`, `provenance-time` | 2 figures |
| | Read a vector as coordinates (`vector-bridge`) | Two short lists point in different directions. Explain coordinate, vector length, dot product, cosine and the zero-vector case. | `finding-evidence` | 2 figures |
| | Use graph embeddings and semantic search (`graph-embeddings`) | Wording varies, and some links are missing. Compare learned relation offsets and text similarity with explicit graph statements. | `finding-evidence`, `vector-bridge`, `rdfs-inference` | 4 figures, “Find the step from pump to test” lab |
| | Build a graph-backed retrieval pipeline (`graphrag-architectures`) | Follow Pump17 from a question to its source. Define retrieval-augmented generation and compare direct queries, entity expansion, hybrids and community summaries. | `graph-embeddings`, `provenance-time`, `graph-indexes` | 4 figures, “Collect evidence for one answer” lab |
| | Compare retrieval and answer quality (`retrieval-evaluation`) | A trace retrieves the right report but a draft reverses its meaning. Work through rank cutoffs, precision, recall, claim support and coverage gaps. | `graphrag-architectures`, `compare-three-views` | 5 figures, “Compare three searches” lab |
| | Cumulative review and capstone | Build and validate a station evidence release, then compare retrieval runs and audit a cited answer. | All units | Native assessments |

## Labs and technical witnesses

Every lesson has at least two drawings, and every lesson with practice questions has a lab. Each term, record and class keeps one colour and one shape through the course: requirements are violet, equipment is blue, measured evidence is teal, simulations are orange, classes are grey pills, and anything derived or proposed is dashed amber. Rose marks something missing, wrong or refused. The key is in `parts.jsx`. The [earlier visual checkpoint](batch-18/visual-design.md#knowledge-graphs-figures-and-labs) describes the six figures and three labs that these replaced.

| Lab (ID) and controls | Default and limiting states |
| --- | --- |
| Where should a result live? (`store-the-result`). Place and number of tests. | On the pump only the last result survives. On a link all survive, but no report can point to one. A run of its own keeps both. |
| Read a file as a graph (`file-to-graph`). Lines read and quoted name. | Six lines give five statements, because one repeats. In quotes, Test17 is text and the path to Report17 breaks. |
| Follow the subclass rule (`construct-and-check`). Three facts and passes of the rule. | Opens at pass 0. Two passes derive Pump and Component. Without the last subclass link only Pump is derived. |
| Some pump or only pumps? (`some-or-only`). Recorded parts and open or complete list. | One pump in an open list proves “some” and leaves “only” open. An empty complete list rules out “some” and satisfies “only”. |
| What does the blank mean? (`read-a-blank`). File entry and reader. | For the archive a blank is unknown. The release check counts 0 serials and stops. |
| Match a query line by line (`match-line-by-line`). Lines, minimum flow, condition and report link. | Rows after each line are 1, 2, 1, 1, 1 and the last is Test17, 0.43, Report17. A minimum of 0.44 leaves 0 rows. Without the condition the clogged run stays. |
| Follow the hops (`follow-the-hops`). Pattern, hops, distinct reports and a link back. | Day 2 of the ledger. Two hops give two rows and one document. Distinct reports changes the example query too. One hop gives none. The link back adds two paths at three hops and no row. |
| How far does a search spread? (`spread-of-a-search`). Lookup and three numbers of links. | 40 requirements read, then 2 + 6 + 12 = 20 links. With the index 1 is read and the 20 remain. |
| One pump or two? (`match-two-records`). Cues, lowest score accepted, inventory evidence and decision. | ROW-1 and ROW-2 are separate from the packet’s REG records. Same name, station and model score 0.90 against 0.80. The missing serial leaves 0.10 out of reach and sends the pair to review. A line at 1.00 cannot be reached. Different keys block the merge. Only the same verified key offers a confirmation. Both source records remain. |
| What was known, and when? (`two-dates`). Day asked about and day of knowledge. | Opens on day 3 as known on day 3, which gives D1. From day 4 the answer is D2. The bottom row of the grid agrees with `revisionPaths`. The grid and the copyable data read one ledger of four entries. |
| Move old links to a new schema (`move-old-links`). Treatment of an unclear link and a mix-up. | Opens with a guess, which fails two of three checks. Swapping Test17 and Sim17 passes the count and fails the names. |
| Check the serial (`check-the-serial`). Serial, maximum count, target and subclass link. | No serial gives one minCount result. The integer 17 gives datatype. A class target without the subclass link checks 0 records and conforms. |
| Query, reasoner and check side by side (`three-results`). Three facts. | 0 stored rows in every state, one derived Component type and one serial failure at the start. |
| Find the step from pump to test (`find-the-step`). Two coordinates of the relation. | Opens at (2, 0), nearer to the wrong run. At (0, 2) the distances are 0 and 3. The margin is 1. |
| Collect evidence for one answer (`collect-the-evidence`). Hops, room and two filters. | Three hops and three places hand over both requirement versions and the guide, and miss Report17. With both filters the two needed passages fit. |
| Compare three searches (`compare-ranked-evidence`). Question, method, cutoff and flow in the draft. | The word counts are computed from the question and the passages: C 3, A 2, D 1, B 0. At cutoff 2, by words gives C, A with precision, recall and reciprocal rank 0.5 each. By meaning gives A, C with 0.5, 0.5, 1. With links gives A, B with 1, 1, 1. For R-99 nothing is judged and all three are undefined. The draft’s 0.46 is unsupported even when both passages are found. |

The identity, date and path labs offer the query and a copyable data set in SPARQL and Cypher. Drawings that show a result compute it with the functions the labs use.

Use `k` for the requested item cutoff, `r_k` for unique returned items, `g` for judged relevant items, `h_k` for hits, and `P_k` and `R_k` for unitless precision and recall. Vectors `x` and `y` have unitless coordinates, and `h`, `r`, and `t` are starting entity, relation and destination vectors in the translation example. All retrieval judgments and entity match weights describe synthetic exercises.

### Executed technical witnesses

- The pinned Python verifier ran with RDFLib 7.2.1 and pySHACL 0.31.0. Component rows were 0 asserted, 1 derived and 0 after breaking the subclass chain. The serial shape reported one violation for missing serial, one for an integer serial and zero with the string repair. Jena 5.5.0 on Java 21 reproduced asserted and materialised type results and the missing and repaired serial reports.
- RDFLib and Jena ARQ executed 17 cases each. Neo4j Community 2025.12.1 ran 13 seed and query cases in disposable embedded stores on Java 21. All three agreed on the station row Test17, 0.43, Report17, with Test17Clogged excluded. Changing Test17 to the wrong condition, omitting its condition or raising the threshold to 0.44 gave zero rows. Removing the optional report kept the run with an unbound or null report. Adding a second report returned two ordered rows.
- The engines ran the revision lab’s generated projections for days 1–4 and all three inventory states. Report order was D1 via T1 then T2 on days 1–2, and D1 via T2 then D2 via T1 on days 3–4. The day 3 seed included the optional back link. Day 2 also showed why the browser needs a separate depth gate. The two-edge query returns the two report rows on that projection even when the lab is set to one hop and skips it. All candidate states returned the two source and asset pairs, which have since been renamed ROW-1/Pump41 and ROW-2/Pump42.
- The standard-library learning script moved a one-dimensional relation offset from 0 to 1. The observed and comparison distances changed from 2 and 2 to 1 and 3, giving margin loss 0 from 1. The retrieval replay uses its own fixed vectors, counts and one graph link.

## Future candidates

Specialist graph neural network training, full description-logic proof calculi, distributed SPARQL optimisation, incremental materialisation under deletes at scale, causal and vision scene graphs, and industry-specific guest cases are beyond the course’s station engineering scope. Basic recognition and trade-offs remain covered as mapped above.

## Excluded topics

None in approved Course 11 scope.


## Independent review disposition

Applied on registered integration base `329601ec31bad1602e07425834e9175b6900a0eb`. [Independent findings](batch-18/reviews/knowledge-graphs.md)

| Finding | Course disposition |
| --- | --- |
| Measured-run eligibility | Match one verified condition identifier on the requirement and run in both dialects. Include the same-flow clogged-filter run on Pump17. The capstone records separate flow, equipment identity, test condition and serial findings. |
| Capstone packet | Sources supplies the report passage keys and supersession, the dated serial inspection and maintenance records, and the fixed retrieval pool. The as-known witness uses end of 6 May 2026 (Report17-v1#flow, 0.41 L/s) and end of 10 May 2026 (Report17#flow, 0.43 L/s). At cutoff two lexical gives C, A while graph-assisted gives A, B. The packet and lab share the same passage data. |
| Revision and identity | Explain the one-hop gate beside the results. Export a runnable projection of the selected valid day or raw candidates. Describe the known-at boundary and when the earlier interval end was revised. The weighted lesson defers a missing serial even for the lone 0.90 candidate after the other candidate’s veto. The lab’s independent verified-key policy preserves both records when grouping. |
| Diagram layout | Give the opening figure the full concept grid width. Space the graph boxes and labels, retain the expansion interaction and show equivalent wrapping relationships at narrow widths. |
| First use and source precision | Explain the assertion record and its source in the figure. Define hops, expand abbreviations at the affected direct routes, clarify subclass inclusion and use a separate loop for the universal restriction example. Repair source fragments and link solution modifiers, SHACL targets and query entailment where used. |
| Judgment and training | Show all four judgments for the current pool. Demonstrate provisional scoring for unjudged items with 3/4 pool coverage and 1/2 returned coverage. Include the runnable one-offset learning example in Sources. |

## Visual revision

The drawings and labs were rebuilt and the explanations revised after the review below was recorded. The course went from 6 figures and 3 labs to 79 figures and 16 labs. IDs, lesson order and correct answers did not change. The figure and lab counts in the following record describe the earlier version.

An independent design and teaching review of the rebuilt course led to these changes.

| Finding | Course disposition |
| --- | --- |
| Shortened SPARQL query | The lab now shows the patterns that bind `?condition`, `?minimum` and `?flow`. A drawing shows why a shared variable excludes the clogged run, and another compares `*` with `+`. |
| Word counts | The question is now “Did the pump reach the minimum flow required by R-17?”. Counts are computed from the text, so readers can check them. The packet, lesson, lab and figures use the same question. |
| “Every” and “only” | The opening example uses “every key I have works”, which is true with no keys. |
| Provenance of Report17 | Test17 generated the measured value on 3 May. The correction on 10 May generated Report17, a revision of Report17-v1. `station.ttl`, `verify.py`, the lesson and two figures agree. |
| Report ledger | One ledger of four entries feeds the date grid and the copyable data. Entries that do not apply are kept as records without a link. |
| Identity lab | The threshold has the lesson’s meaning, the lowest score the automatic rule accepts. Conflicts go to review. The lab’s records have their own IDs. |
| Drawings of prose | The three-tools, claim check, missing evidence and release file drawings now show the records themselves. |
| New drawings | Shared variables, zero or more steps, report revision, group summaries, and one overlap with two totals. |
| Checks | Tests compare word counts, the ledger, the provenance links and the key values in captions. The keyboard check covers a control that another control adds. |

The Python verifier was run again with RDFLib 7.2.1 and pySHACL 0.31.0 after these changes. The generated SPARQL projections for days 1–4 and all three inventory states were run in RDFLib. Jena and Neo4j were not available for this revision, so the results for those engines below and above describe the earlier data.

## Remediation verification

### Maintainability review

The existing registry supplied the course throughout validation. Lesson prose, figure layout, lab model and offline examples remain course-owned. Checked the full diff and the matching lesson and source query blocks. The candidate has 3 groups, 6 units, 25 lessons, 33 revealable questions, 6 figures, 3 labs used in 7 lessons, 8 scored assessments with 22 items, 51 glossary entries and 3 reference equations. Course, lesson, assessment and question IDs were preserved.

Eight focused Node tests passed. The full Node suite passed 971 of 974 cases with the three database-dependent PostgreSQL suites skipped. Typecheck, the registered production build and the Git whitespace check passed. Checked 11 source destinations, including repaired fragments and the pinned RDFLib page. Replayed the capstone’s two dates and cutoff-two ranks from the packet and shared retrieval data.

### Desktop acceptance

The focused production Playwright suite passed 21 cases on Chromium and 21 on WebKit. At 1280 × 800 the course ran in both themes with pointer and keyboard navigation, figure expansion, exact lab rows, equations, source access, scoring and progress persistence. Inspected the station, provenance and retrieval figures. The opening labels measured approximately 16 CSS pixels in both engines, and the concept card spanned the grid.

### Mobile acceptance

Both engines checked every registered lesson at 320 CSS pixels in both themes and navigated from the capstone to the dated evidence and judged pool. The narrow diagrams have wrapping 14 CSS pixel relationship lists at normal text size and 28 CSS pixel lists at 200% text. The expansion control remains available. Touch emulation on an iPhone SE viewport at 375 CSS pixels changed and reset construction and retrieval controls in both engines and themes.

### Adversarial UI testing

Both engines checked 320 and 1280 CSS pixels in light and dark themes at 200% root text with reduced motion. All six figures passed checks for view-box containment, node overlaps and text intersections with other labels or nodes. Tested keyboard focus and table scrolling, a long multilingual identifier, zero results at one hop, repeat paths with a cycle, missing and conflicting identity keys, and retrieval abstention. Aborting the retrieval module produced a local error, and reloading restored the lab while retaining lesson progress.

Engine checks used embedded Neo4j and did not exercise the Cypher Shell client. The browser suite used a production build and touch emulation. Physical-device, screen-reader user, production-account and batch-wide browser acceptance remained outside this course handoff. Reasoning checks covered the supplied subclass rules and examples. Human subject-matter review is pending.
