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
| Match a graph pattern, substitute a variable and join by a shared value | `sparql-queries` | `questions-as-patterns` explains bindings. Optional Graph Theory Walks and distance (`#course/graph-theory-network-science/walks-and-distance`). |
| Compare a selective lookup with expansion from the matched node | `graph-indexes` | `questions-as-patterns` and query practice. Optional Database Engineering Indexing strategies and selectivity (`#course/database-engineering/db-indexing-strategies-selectivity`). |
| Compute a weighted score and distinguish a source ID from an entity ID | `entity-resolution` | `import-with-evidence` sets up the rows and identity evidence. Score arithmetic is refreshed before decisions. |
| Follow versioned inputs, outputs and dates | `provenance-time` | `import-with-evidence` and `entity-resolution`. Optional Data Engineering Lineage (`#course/data-engineering/de-lineage`). |
| Distinguish an omitted value from a rule failure | `shacl-validation` | `open-world-assumptions`, then `release-gate` explains the release snapshot. |
| Read vectors as ordered lists and compute distances or cosine similarity | `graph-embeddings` | `finding-evidence` followed by `vector-bridge`. |
| Interpret ranked lists and compare fractions with fixed denominators | `retrieval-evaluation` | `finding-evidence`, `vector-bridge` and `graphrag-architectures`. Optional Generative AI Ranking and retrieval (`#course/generative-ai-agentic-systems/ranking-and-retrieval`). |

## Sources

All web sources below were inspected on 11 December 2026. The approved curriculum attachment, Course 11 and sections 7–11, supplies scope. [Batch 18 preflight](batch-18/preflight.md) supplies the initial inference and validation witness.

| Source | Supports |
| --- | --- |
| Chaudhri, Vinay K., Naren Chittar and Michael Genesereth. [CS 520, Knowledge Graphs: Data Models, Knowledge Acquisition, Inference and Applications](https://web.stanford.edu/class/cs520/). Stanford University, Spring 2021, weeks 1–10. | Independent anchor for models, schema, acquisition, inference, interaction, evolution, use cases and tools. |
| Sack, Harald. [Knowledge Graphs: Foundations and Applications](https://open.hpi.de/learn/knowledgegraphs2023). openHPI, public course description and learning goals. | Independent anchor for semantic web foundations, ontology design, RDF, OWL, SPARQL, embeddings and search. The logged-in lesson sequence was outside the inspected public outline. |
| Schreiber, Guus, and Yves Raimond, eds. [RDF 1.1 Primer](https://www.w3.org/TR/rdf11-primer/). W3C Working Group Note, 2014, §§3–5. | Triples, terms, datasets and Turtle. |
| Brickley, Dan, and R. V. Guha, eds. [RDF Schema 1.1](https://www.w3.org/TR/rdf-schema/). W3C Recommendation, 2014, §§2–3. | Subclasses, subproperties, domain and range. |
| Hitzler, Pascal, et al., eds. [OWL 2 Web Ontology Language Primer, second edition](https://www.w3.org/TR/owl2-primer/). W3C Recommendation, 2012, §§3–5, 9–10. | Open world, class expressions, restrictions, property characteristics, equality and tool boundaries. |
| Isaac, Antoine, and Ed Summers, eds. [SKOS Simple Knowledge Organization System Primer](https://www.w3.org/TR/skos-primer/). W3C Working Group Note, 2009, §§2–3. | Labels, broader concepts, mappings and concept schemes. |
| Harris, Steve, and Andy Seaborne, eds. [SPARQL 1.1 Query Language](https://www.w3.org/TR/sparql11-query/). W3C Recommendation, 2013, §§4–9, 12–13, 15–16. | Pattern matching, filters, optional values, paths, datasets and result forms. |
| Knublauch, Holger, and Dimitris Kontokostas, eds. [Shapes Constraint Language](https://www.w3.org/TR/shacl/). W3C Recommendation, 2017, §§2–3, 4.1–4.3, 4.8. | Targets, reports, datatype, counts and closed shapes. |
| Lebo, Timothy, Satya Sahoo and Deborah McGuinness, eds. [PROV-O: The PROV Ontology](https://www.w3.org/TR/prov-o/). W3C Recommendation, 2013, §3. | Entities, activities, agents, derivation and generation. |
| Apache Software Foundation. [Apache Jena SHACL](https://jena.apache.org/documentation/shacl/), command-line and validation sections. | Representative Jena validation and report commands. |
| Neo4j. [MATCH](https://neo4j.com/docs/cypher-manual/current/clauses/match/) and [The impact of indexes on query performance](https://neo4j.com/docs/cypher-manual/current/indexes/performance-indexes/using-indexes/), Cypher Manual. | Property patterns, label/property lookup and plans. Examples use the Neo4j Cypher 5 dialect. |
| RDFLib contributors. [RDFLib overview](https://rdflib.readthedocs.io/en/stable/). | Python parsing, graph terms and SPARQL execution. |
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

Study-time estimates allow 4–7 minutes for each explanation-only reading, 10–21 minutes for a technical lesson including worked and independent practice, and about 12 minutes per unit review plus 45 minutes for the reproducible capstone. In each row, terms are introduced after the opening problem and before examples. Media assignments are provisional until the common visual checkpoint. Unit reviews follow their lessons.

### Foundations · Records, graphs and meaning

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Describe station evidence | What evidence belongs together? (`station-evidence`) | Opening reading. A station reviewer has five separate records. Define entity, relationship, property and evidence path. | Entry skills | Evidence chain figure |
| | Choose a graph representation (`graph-data-models`) | One test carries its own duration. Compare typed nodes, directed edges and properties. Explain when to promote a link to an identified record. | `station-evidence` | Graph construction |
| | Give records stable names (`stable-identifiers`) | A label changes while a pump stays put. Naming reading introduces identifiers, namespaces, compact prefixes and Internationalized Resource Identifiers. | `graph-data-models` | — |
| | Write station facts as triples (`rdf-triples`) | Two files must agree which pump they describe. Define subject, predicate, object, literal, datatype and Turtle. | `graph-data-models`, `stable-identifiers` | — |
| | Cumulative review | Trace a claim, choose a representation and decode a compact identifier. | All lessons in unit | Native assessment |
| Explain what statements mean | What can the records tell us? (`meaning-before-rules`) | Opening reading. A circulation pump search should find a component. Separate vocabulary, classification and an inference. | `rdf-triples` | — |
| | Follow class membership into a wider group (`rdfs-inference`) | An asserted component list is empty. Explain rules for subclass, subproperty, domain and range and compute a finite closure. | `meaning-before-rules` | Inference |
| | Read some, every and only (`logic-bridge`) | A reviewer encounters equipment class conditions. Teach membership, intersection, existential and universal quantification. | `rdfs-inference` | — |
| | Describe equipment with OWL (`owl-restrictions`) | Classify a loop with an observed pump, then reason about a loop that asserts existence without naming a pump. Teach restrictions, equivalence and identity. | `logic-bridge`, `rdfs-inference` | — |
| | Decide what a missing statement means (`open-world-assumptions`) | A pump has no serial number in the file. Contrast unknown facts and closed task assumptions. Compare SKOS labels and broader relationships with class inclusion. | `owl-restrictions` | — |
| | Cumulative review | Predict a derived membership and explain why a missing property stays unknown. | All lessons in unit | Native assessment |

### Applied · Queries and integration

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Find graph records | Turn questions into patterns (`questions-as-patterns`) | Opening reading. Trace a reviewer’s question along arrows, leaving a blank for each value to bind. | `rdf-triples` | — |
| | Query triples with SPARQL (`sparql-queries`) | Find a qualifying run and report. Match, join, filter, keep optional values, and query variable-length paths. | `questions-as-patterns`, `rdfs-inference` | Graph queries |
| | Match property graphs with Cypher (`cypher-queries`) | Repeat the selection in Neo4j. Explain labels, relationship types, properties, parameter use, and edge direction. | `questions-as-patterns`, `graph-data-models` | — |
| | Measure the work of finding a path (`graph-indexes`) | A selective start still fans out. Compare index seek, join/expansion, degree and bounded traversal. | `sparql-queries`, `cypher-queries` | — |
| | Cumulative review | Choose a starting key, predict matching rows and interpret a missing optional value. | All lessons in unit | Native assessment |
| Build a graph you can revise | Bring in records with their evidence (`import-with-evidence`) | Opening reading. Three data exports disagree on a name. Define mapping, raw record, canonical identifier, extraction and lineage. | `rdf-triples` | — |
| | Decide which records refer to one object (`entity-resolution`) | One display label fits two pumps. Teach blocking, scoring, abstention, review, and false merge/split costs. | `import-with-evidence`, `stable-identifiers` | Entity resolution |
| | Record where and when a claim came from (`provenance-time`) | A corrected report arrives six days late. Define named graph, entity/activity/agent and valid versus recorded time. Rebuild the as-known view. | `entity-resolution`, `sparql-queries` | Provenance figure |
| | Change a vocabulary without losing old evidence (`schema-evolution`) | A link now distinguishes test evidence from simulation. Version mapping, shapes and query contracts. Compare old and new queries against retained snapshots. | `provenance-time`, `open-world-assumptions` | — |
| | Cumulative review | Decide whether to merge a candidate and recover the evidence available at a previous date. | All lessons in unit | Native assessment |

### Advanced · Validation and graph-backed retrieval

| Unit | Lesson (ID) | Problem and sequence | Preparation | Media |
| --- | --- | --- | --- | --- |
| Check a release graph | Ask what the release record must contain (`release-gate`) | Opening reading. A declared export must carry a serial number. Explain focus node, constraint and release snapshot. | `open-world-assumptions`, `provenance-time` | — |
| | Validate a snapshot with SHACL (`shacl-validation`) | Run and repair a missing serial witness. Teach target, path, count, datatype and report. | `release-gate`, `rdf-triples` | Validation |
| | Read query, inference and validation results together (`compare-three-views`) | A true inferred membership still fails a release rule. Choose input graph, entailment scope and shape coverage. | `shacl-validation`, `rdfs-inference`, `sparql-queries` | Contract comparison |
| | Cumulative review | Diagnose a blank query, an inferred type and an incomplete record independently. | All lessons in unit | Native assessment |
| Retrieve and evaluate evidence | Find evidence for a question (`finding-evidence`) | Opening reading. A search ranks a similar report about the wrong pump. Distinguish evidence candidates, relevance and support. | `sparql-queries`, `provenance-time` | — |
| | Read a vector as coordinates (`vector-bridge`) | Two short lists point in different directions. Explain coordinate, vector length, dot product, cosine and the zero-vector case. | `finding-evidence` | — |
| | Use graph embeddings and semantic search (`graph-embeddings`) | Wording varies, and some links are missing. Compare learned relation offsets and text similarity with explicit graph statements. | `vector-bridge`, `rdfs-inference` | — |
| | Build a graph-backed retrieval pipeline (`graphrag-architectures`) | Follow Pump17 from a question to its source. Define retrieval-augmented generation and compare direct queries, entity expansion, hybrids and community summaries. | `graph-embeddings`, `provenance-time`, `graph-indexes` | Retrieval pipeline figure |
| | Compare retrieval and answer quality (`retrieval-evaluation`) | A trace retrieves the right report but a draft reverses its meaning. Work through rank cutoffs, precision, recall, claim support and coverage gaps. | `graphrag-architectures`, `compare-three-views` | Retrieval comparison |
| | Cumulative review and capstone | Build and validate a station evidence release, then compare retrieval runs and audit a cited answer. | All units | Native assessments |

## Labs and technical witnesses

Browser models are deterministic and labelled simulations of the specified policy. A separate runnable example uses actual Turtle, SPARQL and a SHACL engine. The common visual checkpoint governs final visual form.

| Relationship and controls | Default witness and limiting states |
| --- | --- |
| Graph construction and query. Select typed links, query target, and explicit or derived view where applicable. | The path from R-17 through Pump17 to Test17 and Report17 has three edges. Removing any required edge breaks the complete match. The released trace includes a separate Sim17 and Model17 branch. Duplicate evidence paths must not inflate distinct document counts. |
| Inference and validation. Switch rule view, subclass edge and serial value. | Independently chain the two stated subclass premises from CirculationPump to Pump to Component. The asserted Component query returns 0 rows. The educational subclass closure returns Pump17 once. Without Pump → Component it returns 0. An explicitly targeted SHACL min-count reports 1 violation at zero serial values, then 0 after adding one conforming string. The browser rule model omits other RDF Schema rules and the wider OWL semantics. |
| Entity resolution. Compare evidence against thresholds and a confirmed identifier conflict. | Equal 0.90 scores on two candidates are ambiguous. A name alone worth 0.30 cannot meet a threshold of 0.80. A trustworthy, applicable contradictory ID blocks automatic merge even when other features agree. Candidate scores are dimensionless and uncalibrated. |
| Retrieval. Choose method and result depth over one fixed question, corpus and judging set. | At a cutoff of 2 with two relevant source passages, a baseline returning one relevant passage has precision and recall 0.5. Finding both gives 1 for each. No retrieved items give undefined precision and zero recall where the relevant set exists. With zero judged relevant items, report undefined recall. An answer citation still needs a separate support verdict. This is a deliberately small synthetic example. |

Use `k` for the requested item cutoff, `r_k` for unique retrieved items at that cutoff, `g` for judged relevant items, `h_k` for their intersection count, `P_k` and `R_k` for unitless precision and recall, `s` for the unitless match score, `x` and `y` for vectors, and `h`, `r`, `t` for entity, relation and destination vectors in the translation example. In the match score example, weights are synthetic and total 1. No score is a calibrated probability.

Reference verification will run the same station fixture through independent RDFLib SPARQL and a SHACL implementation, checking the asserted, one-rule-derived and repaired views. Cypher examples will declare the dialect, graph projection and expected rows. Apache Jena commands will declare inputs and expected outcomes.

## Future candidates

Specialist graph neural network training, full description-logic proof calculi, distributed SPARQL optimisation, incremental materialisation under deletes at scale, causal and vision scene graphs, and industry-specific guest cases are beyond the course’s station engineering scope. Basic recognition and trade-offs remain covered as mapped above.

## Excluded topics

None in approved Course 11 scope.
