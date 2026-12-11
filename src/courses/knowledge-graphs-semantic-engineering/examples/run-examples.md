## Run the station evidence checks

The station, run results and records are synthetic. The minimum flow is 0.40 litres per second at 12.0 V with a clean filter. Test17 reports 0.43 under that condition. The simulation predicts 0.46. The repair string comes from this exercise’s synthetic inspection record.

Save the code blocks below in one directory using their displayed filenames. Use the stated tool versions if you want to reproduce the examples exactly. The Fieldbook labs replay small, fixed cases in the browser and require no external software.

### Python · triples, queries and shape reports

Run the following in the example directory with Python 3.10 or later and [uv](https://docs.astral.sh/uv/). The script declares RDFLib 7.2.1 and pySHACL 0.31.0. The first run installs the pinned libraries if needed.

~~~sh
uv run --script verify.py
~~~

The script checks the asserted graph, materialises only superclass types using the two subclass edges, and compares the match results. It then removes a premise, repairs the missing serial and tests an optional report. Its output should include the following lines.

~~~text
Asserted components 0. Derived components 1. Broken chain 0.
Serial violations: missing 1, integer 1, repaired 0.
Test17, 0.43 L/s, Report17. With no report link: Test17, 0.43 L/s, unbound.
~~~

### Apache Jena · query and validate the same data

Use the Apache Jena 5.5.0 distribution with Java 21. Put its `bin` directory on your path. Run these commands from the example directory in a POSIX shell.

~~~sh
arq --data station.ttl --query components.rq
arq --data station.ttl --query test-evidence.rq
arq --data station.ttl --query superclasses.rq --results=turtle > derived.ttl
arq --data station.ttl --data derived.ttl --query components.rq
shacl validate --shapes release-shape.ttl --data station.ttl
cat station.ttl serial-repair.ttl > repaired.ttl
shacl validate --shapes release-shape.ttl --data repaired.ttl
~~~

The first Component query has zero rows. The evidence query returns Test17, 0.43 and Report17. The build step explicitly adds superclass types, after which the Component query returns Pump17. The first validation report contains one `MinCountConstraintComponent` result on the serial path of Pump17. The second report conforms. Validate the asserted snapshot specified for the release.

### Neo4j · query a property-graph projection

Run the statements in `station.cypher` once in an empty Neo4j Community 2025.12.1 database using Cypher 5. Use the configured local database and your own session credentials when prompted. The fixture creates six nodes in a small projection of the evidence trace. Run the query portion again to repeat the measurement selection without creating new records.

~~~sh
cypher-shell --format plain -f station.cypher
~~~

The selected row is `"Test17", 0.43, "Report17"`. The Component label is explicitly stored in the projection. A missing optional report returns null. In the Resource Description Framework (RDF) example, a missing optional report leads to an unbound variable. The exact filter and diagnostic run assume that the test record uses the requirement’s stated condition. Always check those conditions in the source before deciding a real release.
