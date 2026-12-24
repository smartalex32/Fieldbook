## Run the station evidence checks

The station, run results and records are synthetic. Both projections use one verified condition identifier per requirement or run. `CleanFilter12V` means 12.0 V with a clean filter. Test17 measures 0.43 litres per second under that condition and meets the 0.40 minimum. Test17Clogged uses the same equipment and measures the same flow with a clogged filter. Both queries exclude it. The simulation predicts 0.46. Use the Capstone evidence packet to find the dated report versions and inspection behind these checks.

Save the code blocks below in one directory using their displayed filenames. Use the stated tool versions if you want to reproduce the examples exactly. The Fieldbook labs replay small, fixed cases in the browser and require no external software.

### Python · triples, queries and shape reports

Run the following in the example directory with Python 3.10 or later and [uv](https://docs.astral.sh/uv/). The script declares RDFLib 7.2.1 and pySHACL 0.31.0. The first run installs the pinned libraries if needed.

~~~sh
uv run --script verify.py
~~~

The script checks the asserted graph, materialises only superclass types using the two subclass edges, and compares the match results. It then removes a premise, repairs the missing serial, checks which activity made each report and tests an optional report. Its output should include the following lines.

~~~text
Asserted components 0. Derived components 1. Broken chain 0.
Test17 made the measurement. Correction17 made Report17, a revision of Report17-v1.
Serial violations: missing 1, integer 1, repaired 0.
Test17, 0.43 L/s, Report17. With no report link: Test17, 0.43 L/s, unbound.
Test17Clogged has the same flow and is excluded. Wrong or missing Test17 condition: 0 rows.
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

Run the statements in `station.cypher` once in an empty Neo4j Community 2025.12.1 database using Cypher 5. Use the configured local database and your own session credentials when prompted. The script creates seven nodes in a small projection of the evidence trace. Run the query portion again to repeat the measurement selection without creating new records.

~~~sh
cypher-shell --format plain -f station.cypher
~~~

The selected row is `"Test17", 0.43, "Report17"`. Both queries exclude runs with a missing or different condition identifier. The Component label is explicitly stored in the Cypher projection. A missing optional report returns null. In the Resource Description Framework (RDF) example, a missing optional report leads to an unbound variable. Check the equipment association, condition and value against the dated passages and run the serial check before deciding release.

### Revision and candidate queries

Open **Fixed query example** in the [provenance lab](#course/knowledge-graphs-semantic-engineering/provenance-time) or the [identity lab](#course/knowledge-graphs-semantic-engineering/entity-resolution). Copy the query and the matching **Runnable projection** for the selected language. For SPARQL save the projection as `projection.ttl`, the query as `projection.rq`, and run `arq --data projection.ttl --query projection.rq`. For Cypher save both blocks in order as `projection.cypher`, leave a semicolon after each statement, and run `cypher-shell --format plain -f projection.cypher` on a separate empty database. Use a fresh database when switching the projection.

In the provenance lab, set **Day asked about** to 2. The report query returns T1 → D1 and T2 → D1. On day 3 it returns T2 → D1 and T1 → D2 in report order. Ledger entries that were replaced, or that apply to other days, are included as records with no link, so the query does not return them. These are valid-day projections of the latest ledger, so **Known by the end of day** does not change them. The identity query returns ROW-1 → Pump41 and ROW-2 → Pump42, even when the review view groups both rows under one pump. These two records are a separate case from the REG records in the capstone packet.

### Learn a relation offset

Run `python3 learn-offset.py`. The script uses fixed entity coordinates and tries small changes to one relation offset. It starts with two distances of 2 and a margin loss of 1. After one step the distances are 1 to the observed destination and 3 to the comparison destination, giving a loss of 0. This small training exercise is independent of the fixed vectors used for retrieval in Fieldbook.
