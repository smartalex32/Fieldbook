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
| Hitzler, Pascal, et al., eds. [OWL 2 Web Ontology Language Primer, second edition](https://www.w3.org/TR/owl2-primer/). W3C Recommendation, 2012, §§3–5, 9–10. | Open world, class expressions, restrictions, property characteristics, equality and tool boundaries. |
| Isaac, Antoine, and Ed Summers, eds. [SKOS Simple Knowledge Organization System Primer](https://www.w3.org/TR/skos-primer/). W3C Working Group Note, 2009, §§2–3. | Labels, broader concepts, mappings and concept schemes. |
| Harris, Steve, and Andy Seaborne, eds. [SPARQL 1.1 Query Language](https://www.w3.org/TR/sparql11-query/). W3C Recommendation, 2013, §§4–9, 12–13, 15–16. | Pattern matching, filters, optional values, paths, datasets and result forms. |
| Knublauch, Holger, and Dimitris Kontokostas, eds. [Shapes Constraint Language](https://www.w3.org/TR/shacl/). W3C Recommendation, 2017, §§2–3, 4.1–4.3, 4.8. | Targets, reports, datatype, counts and closed shapes. |
| Lebo, Timothy, Satya Sahoo and Deborah McGuinness, eds. [PROV-O: The PROV Ontology](https://www.w3.org/TR/prov-o/). W3C Recommendation, 2013, §3. | Entities, activities, agents, derivation and generation. |
| Apache Software Foundation. [Apache Jena ARQ](https://jena.apache.org/documentation/query/) and [Apache Jena SHACL](https://jena.apache.org/documentation/shacl/), query and validation sections. | Jena 5.5.0 commands, query outputs and validation reports. |
| Neo4j. [MATCH](https://neo4j.com/docs/cypher-manual/5/clauses/match/) and [The impact of indexes on query performance](https://neo4j.com/docs/cypher-manual/5/indexes/performance-indexes/using-indexes/), Cypher Manual. | Property patterns, label/property lookup and plans. Examples use explicit Cypher 5 on Neo4j Community 2025.12.1. |
| RDFLib contributors. [RDFLib overview](https://rdflib.readthedocs.io/en/stable/) and [Querying with SPARQL](https://rdflib.readthedocs.io/en/stable/intro_to_sparql/). | Python parsing, graph terms and SPARQL execution. |
| pySHACL contributors. [pySHACL 0.31.0](https://pypi.org/project/pyshacl/0.31.0/). | Independent SHACL validation implementation used by the optional verifier. |
| Franz, Max, et al. [Cytoscape.js documentation](https://js.cytoscape.org/), Introduction and Elements. | Representative node and edge visualisation tooling and model separation. |
| Bordes, Antoine, et al. [Translating Embeddings for Modeling Multi-relational Data](https://papers.nips.cc/paper_files/paper/2013/hash/1cecc7a77928ca8133fa24680a88d2f9-Abstract.html). NeurIPS 26, 2013. | Relation translation and distance scoring. |
| Edge, Darren, et al. [From Local to Global: A Graph RAG Approach to Query-Focused Summarization](https://arxiv.org/abs/2404.16130). arXiv:2404.16130 v2, 2025. | Community-summary architecture and task-specific evaluation scope. |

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
| Describe station evidence | What evidence belongs together? (`station-evidence`) | Opening reading. A station reviewer has five separate records. Define entity, relationship, property and evidence path. | Entry skills | Evidence chain figure |
| | Choose a graph representation (`graph-data-models`) | One test carries its own duration. Compare typed nodes, directed edges and properties. Explain when to promote a link to an identified record. | `station-evidence` | Representation comparison |
| | Give records stable names (`stable-identifiers`) | A label changes while a pump stays put. Naming reading introduces identifiers, namespaces, compact prefixes and Internationalized Resource Identifiers. | `graph-data-models` | — |
| | Write station facts as triples (`rdf-triples`) | Two files must agree which pump they describe. Define subject, predicate, object, literal, datatype and Turtle. | `graph-data-models`, `stable-identifiers` | G1 assertions |
| | Cumulative review | Trace a claim, choose a representation and decode a compact identifier. | All lessons in unit | Native assessment |
| Explain what statements mean | What can the records tell us? (`meaning-before-rules`) | Opening reading. A circulation pump search should find a component. Separate vocabulary, classification and an inference. | `rdf-triples` | — |
| | Follow class membership into a wider group (`rdfs-inference`) | An asserted component list is empty. Explain rules for subclass, subproperty, domain and range and compute a finite closure. | `meaning-before-rules` | G1 subclass rules |
| | Read some, every and only (`logic-bridge`) | A reviewer encounters equipment class conditions. Teach membership, intersection, existential and universal quantification. | `rdfs-inference` | — |
| | Describe equipment with OWL (`owl-restrictions`) | Classify a loop with an observed pump, then reason about a loop that asserts existence without naming a pump. Teach restrictions, equivalence and identity. | `logic-bridge`, `rdfs-inference` | — |
| | Decide what a missing statement means (`open-world-assumptions`) | A pump has no serial number in the file. Contrast unknown facts and closed task assumptions. Compare SKOS labels and broader relationships with class inclusion. | `owl-restrictions` | Class and concept hierarchy figure |
| | Cumulative review | Predict a derived membership and explain why a missing property stays unknown. | All lessons in unit | Native assessment |

### Applied · Queries and integration

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Find graph records | Turn questions into patterns (`questions-as-patterns`) | Opening reading. Trace a reviewer’s question along arrows, leaving a blank for each value to bind. | `rdf-triples` | — |
| | Query triples with SPARQL (`sparql-queries`) | Find a qualifying run and report. Match, join, filter, keep optional values, and query variable-length paths. | `questions-as-patterns`, `rdfs-inference` | — |
| | Match property graphs with Cypher (`cypher-queries`) | Repeat the selection in Neo4j. Explain labels, relationship types, properties, parameter use, and edge direction. | `questions-as-patterns`, `graph-data-models`, `sparql-queries` | G2 graph queries |
| | Measure the work of finding a path (`graph-indexes`) | A selective start still fans out. Compare index seek, join/expansion, degree and bounded traversal. | `sparql-queries`, `cypher-queries` | — |
| | Cumulative review | Choose a starting key, predict matching rows and interpret a missing optional value. | All lessons in unit | Native assessment |
| Build a graph you can revise | Bring in records with their evidence (`import-with-evidence`) | Opening reading. Three data exports disagree on a name. Define mapping, raw record, canonical identifier, extraction and lineage. | `rdf-triples` | — |
| | Decide which records refer to one object (`entity-resolution`) | One display label fits two pumps. Teach blocking, scoring, abstention, review, and false merge/split costs. | `import-with-evidence`, `stable-identifiers` | G2 identity |
| | Record where and when a claim came from (`provenance-time`) | A corrected report arrives six days after the first version. Define named graph, entity/activity/agent and valid versus recorded time. Rebuild the as-known view. | `entity-resolution`, `sparql-queries` | Provenance figure and G2 revisions |
| | Change a vocabulary without losing old evidence (`schema-evolution`) | A link now distinguishes test evidence from simulation. Version mapping, shapes and query contracts. Compare old and new queries against retained snapshots. | `provenance-time`, `open-world-assumptions` | — |
| | Cumulative review | Decide whether to merge a candidate and recover the evidence available at a previous date. | All lessons in unit | Native assessment |

### Advanced · Validation and graph-backed retrieval

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Check a release graph | Ask what the release record must contain (`release-gate`) | Opening reading. A declared export must carry a serial number. Explain focus node, constraint and release snapshot. | `open-world-assumptions`, `provenance-time` | — |
| | Validate a snapshot with SHACL (`shacl-validation`) | Run and repair a missing serial witness. Teach target, path, count, datatype and report. | `release-gate`, `rdf-triples` | — |
| | Read query, inference and validation results together (`compare-three-views`) | A true inferred membership still fails a release rule. Choose input graph, entailment scope and shape coverage. | `shacl-validation`, `rdfs-inference`, `sparql-queries` | Contract comparison and G1 release |
| | Cumulative review | Diagnose a blank query, an inferred type and an incomplete record independently. | All lessons in unit | Native assessment |
| Retrieve and evaluate evidence | Find evidence for a question (`finding-evidence`) | Opening reading. A search ranks a similar report about the wrong pump. Distinguish evidence candidates, relevance and support. | `sparql-queries`, `provenance-time` | — |
| | Read a vector as coordinates (`vector-bridge`) | Two short lists point in different directions. Explain coordinate, vector length, dot product, cosine and the zero-vector case. | `finding-evidence` | — |
| | Use graph embeddings and semantic search (`graph-embeddings`) | Wording varies, and some links are missing. Compare learned relation offsets and text similarity with explicit graph statements. | `finding-evidence`, `vector-bridge`, `rdfs-inference` | — |
| | Build a graph-backed retrieval pipeline (`graphrag-architectures`) | Follow Pump17 from a question to its source. Define retrieval-augmented generation and compare direct queries, entity expansion, hybrids and community summaries. | `graph-embeddings`, `provenance-time`, `graph-indexes` | Retrieval pipeline figure |
| | Compare retrieval and answer quality (`retrieval-evaluation`) | A trace retrieves the right report but a draft reverses its meaning. Work through rank cutoffs, precision, recall, claim support and coverage gaps. | `graphrag-architectures`, `compare-three-views` | G3 retrieval comparison |
| | Cumulative review and capstone | Build and validate a station evidence release, then compare retrieval runs and audit a cited answer. | All units | Native assessments |

## Labs and technical witnesses

The [shared visual checkpoint](batch-18/visual-design.md#knowledge-graphs-figures-and-labs) informed the final media placements. The approved workstream keeps its 25 lesson IDs. Each stage exposes only the controls it has introduced. Course graphics use the existing static figure wrapper, and every diagram has equivalent relationships in a table. The course uses three lazy labs across seven placements.

| Lab and relationship | Default witness and limiting states |
| --- | --- |
| G1 · Construct, infer and check. Toggle station assertions and select asserted or subclass view. In the release lesson, use the serial toggle and preset. | The visible evidence ledger has fixed test, simulation and document links. The asserted Component query returns 0 rows. CirculationPump → Pump → Component derives Pump17 once. Without the last edge, only Pump is derived. Zero serial strings gives one result for the explicitly targeted Pump17, independent of classification. The repair is the synthetic string P-017. The browser rule subset handles type propagation and the fixed serial count. The runnable shape also checks datatype. |
| G2 · Query a graph at a revision. Change the query, dialect, depth and valid day. Inspect or confirm an identity after checking inventory evidence. | The compact revision exercise keeps R-17 as the anchor and projects directly to T1 and T2. Two hops on day 2 yield two paths to one distinct report D1. On day 3 they yield D1 and D2. D2 is valid starting day 3 and recorded day 4. One hop gives zero reports. The optional back link creates two additional traversed paths at depth 3 and leaves report results unchanged. A confirmed shared inventory key permits one combined view with both source records. A name alone scores 0.30 under the lesson’s separate weighted method. The weighted example scores 0.90 for each candidate tied across name, station and model. The replay exposes representative Cypher 5 and SPARQL 1.1 patterns on the day graph. |
| G3 · Compare ranked and graph-linked evidence. Select the question, method and result cutoff. | A and B are relevant to the current measured-flow question. At cutoff 2, lexical orders C, A and gets precision, recall and reciprocal rank of 0.5 each. Embedding orders A, C and gets 0.5, 0.5, 1. Graph-assisted expansion orders A, B and gets 1, 1, 1. It adds B via the current test-evidence link and fills leftover places using the fixed cosine ranking. For R-99 the answer is unavailable and the exercise abstains. With zero returned and two judged relevant items, precision is unavailable and recall is zero. The fixed draft’s measured 0.46 is unsupported even when both sources are returned. |

Use `k` for the requested item cutoff, `r_k` for unique returned items, `g` for judged relevant items, `h_k` for hits, and `P_k` and `R_k` for unitless precision and recall. Vectors `x` and `y` have unitless coordinates, and `h`, `r`, and `t` are starting entity, relation and destination vectors in the translation example. All retrieval judgments and entity match weights describe synthetic exercises.

### Executed technical witnesses

- RDFLib 7.2.1 and pySHACL 0.31.0 reproduced the 0/1/0 Component rows in asserted, derived and broken-chain views. The explicit target gave one violation with no serial, one with an integer serial, and zero after the string repair. The measured query kept Test17 and 0.43 when the optional link was removed and left the report unbound.
- Apache Jena 5.5.0 on Java 21 matched the same asserted and derived rows and returned the same serial outcomes before and after repair. Its explicit superclass materialisation uses the SPARQL property path in the supplied `superclasses.rq`.
- Neo4j Community 2025.12.1 executed the supplied projection and lookup with Cypher 5. Its selected row was Test17, 0.43, Report17, equal to the projected row from the SPARQL example.
- The optional offline files and versioned commands are in the course’s Sources view. The in-browser graph, shape and retrieval views are bounded replays. They execute no external query engines or trained models. The fixed G3 judgments support comparison on one answerable question and one abstention case.

## Future candidates

Specialist graph neural network training, full description-logic proof calculi, distributed SPARQL optimisation, incremental materialisation under deletes at scale, causal and vision scene graphs, and industry-specific guest cases are beyond the course’s station engineering scope. Basic recognition and trade-offs remain covered as mapped above.

## Excluded topics

None in approved Course 11 scope.


## Candidate verification

### Maintainability review

The course manifest imports ordered lesson data and lazy media. Three lab models are pure modules beside their views. The source fixture lives with the course and loads only through its Sources view. Reviewed all 25 lessons against the plain-English and prerequisite sequence. The six opener-to-practice paths and three separate bridges follow the recorded plan. Verified all published refresher route IDs, figure and lab placements, and assessment answer keys in the local catalog. The six course tests cover layout-independent witnesses including cycles, absent evidence, score bounds, mistaken identity and invalid restored selections. Typecheck and production build passed with temporary local registration. The candidate contains 3 groups, 6 units, 25 lessons, 33 revealable questions, 6 figures and 3 labs used in 7 lessons. There are 8 scored assessments with 22 items, 51 glossary entries and 3 reference equations.

### Desktop acceptance

The focused production suite passed 20 Chromium cases and 20 WebKit cases. The 1280 × 800 checks exercised light and dark themes, pointer navigation, keyboard controls, glossary and equation definitions, practice, assessment and progress persistence. All seven lab routes and six figure routes were checked. A desktop preview inspected the subclass ladder and its equivalent table in the lesson.

### Mobile acceptance

Both browser engines checked every lesson at 320 CSS px in both themes, including direct routes, exact lab readouts, accessible table movement and Sources. The touch cases emulated an iPhone SE at 375 CSS px and changed and reset construction and retrieval inputs. A dark 320 px preview inspected the lab’s graph and serial result.

### Adversarial UI testing

Both engines exercised 200% root text, reduced motion, keyboard traversal, the sparse hierarchy, zero results, repeated paths, conflicting identities, a long multilingual table value, and the unanswerable retrieval state. A blocked retrieval module import showed a local lab error and recovered on reload while keeping lesson progress. The initial shared touch helper observed the reset control before the lazy lab’s checkbox had mounted. The course-specific touch checks wait for that actual control and cover both checkbox and slider changes.

Touch was emulated. Final batch-wide regression checks and author-independent review are integration work. Human subject-matter review is pending.
