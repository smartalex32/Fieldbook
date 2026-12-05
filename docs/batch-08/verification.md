# Batch 8 technical verification

## Integration source checks

The integration lead inspected the following primary documentation on 2026-12-05. Course plans record the wider inventory and exact claims supported. The [independent standards review](standards-review.md) compares publication records, release tags and specifications across the five courses. Publication and specification checks establish the stated scope or version, while tool execution and agreement with physical systems require separate evidence.

| Course | Inspected documentation | Finding |
| --- | --- | --- |
| Power Systems | [MATPOWER downloads](https://matpower.org/download/) and [DC modelling, §3.7](https://matpower.app/manual/matpower/DCModeling.html) | The project lists 8.1 dated 2025-07-12. Its DC power flow approximates the AC network using negligible branch resistance and charging, near-unit voltage and small branch angle differences. |
| Renewable Energy | [NLR developer documentation for PVWatts V8](https://developer.nlr.gov/docs/solar/pvwatts/v8/) | V8 is the current API version in the inspected documentation. It estimates grid-connected production and updates the module, inverter and thermal models. The older developer.nrel.gov URL was inaccessible in the source check. |
| Applied Cryptography | [NIST PQC publications](https://csrc.nist.gov/Projects/post-quantum-cryptography/publications), [IR 8547 final](https://csrc.nist.gov/pubs/ir/8547/final) and [NIST FIPS approval notice](https://csrc.nist.gov/news/2024/postquantum-cryptography-fips-approved) | IR 8547 became final on 2026-10-27. FIPS 203 specifies ML-KEM key encapsulation. FIPS 204 and 205 specify ML-DSA and SLH-DSA signatures respectively. |
| Observability | [W3C Trace Context Recommendation](https://www.w3.org/TR/trace-context/) and [OpenTelemetry tracing SDK specification](https://opentelemetry.io/docs/specs/otel/trace/sdk/#built-in-samplers) | Trace Context is a W3C Recommendation dated 2021-11-23. The consulted OpenTelemetry spec is 1.63.0 and identifies the default sampler as ParentBased with an AlwaysOn root delegate. It deprecates TraceIdRatioBased in favour of ProbabilitySampler, whose specification is marked Development. It separately defines ComposableProbability for CompositeSampler. |
| Generative AI | [MCP versioning](https://modelcontextprotocol.io/docs/2026-07-28/learn/versioning) and [A2A specification](https://a2a-protocol.org/latest/specification/) | The MCP site lists 2026-07-28 as current with per-request protocol versioning and optional preselection through server discovery. Discussions of the 2025-11-25 handshake refer to the older revision. The A2A specification describes interoperability through agent discovery, messages and task lifecycle. |

## Independent reference calculations

The integration lead ran these cases with Python complex arithmetic, decimal arithmetic, rational fractions and its standard HMAC library. These baselines establish expected results for the stated inputs.

| Topic | Reproducible inputs and result |
| --- | --- |
| Power flow | A slack at 1∠0 p.u. supplies 0.8 + j0.2 p.u. through j0.25 p.u. without a shunt. Both 0.9 − j0.2 and 0.1 − j0.2 p.u. satisfy the load equation at magnitudes 0.921954 and 0.223607 p.u. Their sending-end powers differ at 0.8 + j0.4 and 0.8 + j3.6 p.u. respectively. For a separate base-conversion case, 100 MVA and 13.8 kV line-to-line give 4,183.698 A and 1.9044 Ω. |
| Three-phase wye | Rectangular phasors for 10 A RMS at 0° and −120° sum to 5 − j8.660254 A. Adding 10 A at +120° makes the sum zero. Opening phase C leaves 10 A of neutral return. Raising C to 15 A leaves 5 A of neutral return, and a rigid 120 V phase source with unity phase PF gives 4.20 kW total. |
| Battery energy | A 40 kWh pack starts at 20 kWh and operates from 8 to 36 kWh with charge and discharge efficiencies of 0.9 and 0.8. A 20 kWh surplus tops it up after accepting 17.777778 kWh on the bus. Subsequent requests for 20 and 5 kWh receive 20 and 2.4 kWh, leaving 8 kWh stored and 2.6 kWh of demand unserved. No power limit or self-discharge is applied in this case. |
| HMAC | SHA-256 with the test key and message in RFC 4231 §4.2 produces the specified 32-byte authentication tag in Python's maintained standard library. [RFC 4231 test vector](https://www.rfc-editor.org/rfc/rfc4231.html#section-4.2) |
| Error-budget burn | A 99.9% objective allows a bad fraction of 0.001. A measured bad fraction of 0.0144 is 14.4× burn. In a 30-day budget, one hour at that rate consumes 2% of the allowance under steady request volume. With variable request volume the budget consumed depends on request counts. [Google SRE Workbook, alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) |
| Inference memory | For one sequence at 8,192 tokens, 32 attention layers of eight key/value heads of width 128 and two bytes per scalar give exactly 1 GiB of key and value payload. An independently specified 8-billion-parameter weight payload at four bits per parameter is 4.0 GB or 3.725 GiB. Runtime allocation also includes overhead whose size depends on the implementation. |

## Local solver and instrumentation cross-checks

These checks used Python 3.13.18 and a disposable environment. They add evidence about installed libraries and do not change Fieldbook’s runtime dependencies.

### Power flow

In pandapower 3.5.6, create a 100 MVA network with two 110 kV buses, a 1∠0° external grid, and a 60 MW + j20 Mvar load. Use a 1 km line with zero resistance and charging, and set the reactance to 60.5 Ω/km or 36.3 Ω/km, respectively. This maps to 0.50 or 0.30 p.u. on the stated base. Run `runpp` with `algorithm='nr'` and `algorithm='gs'` from a flat start, then run `rundcpp`. Repeat at zero load as a boundary check.

| Case | Newton and Gauss–Seidel receiving voltage | DC receiving angle |
| --- | --- | --- |
| 0.50 p.u., 60 MW and 20 Mvar | 0.803087 p.u. ∠−21.935245° | −17.188734° |
| 0.30 p.u., 60 MW and 20 Mvar | 0.914871 p.u. ∠−11.346918° | −10.313240° |
| 0.50 p.u., zero load | 1.000000 p.u. ∠0° | 0° |

The AC magnitudes and angles agree with the course solver and the independently derived upper root at the stated precision. The DC model uses unit magnitude by assumption. Running `rundcpp(pandapower.networks.case9())` also gave 67 MW of slack injection with 315 MW total load, matching the documented MATPOWER case totals. The teaching lab and independent analytic sweep cover the fold and no-equilibrium boundary. The external run checks two-bus AC and DC solutions and the public case’s DC balance. [pandapower 3.5.6 solver documentation](https://pandapower.readthedocs.io/en/v3.5.6/powerflow/run.html), [MATPOWER case9 input tables](https://matpower.org/docs/ref/matpower5.0/case9.html)

### Telemetry propagation and replay

The OpenTelemetry Python SDK 1.46.1 default sampler exported a gateway span and a downstream collector span to an in-memory exporter. Using `opentelemetry.propagate.inject` with a dictionary carrier, then `extract` in the downstream context, preserved the trace ID. The downstream span had its own span ID, and its remote parent ID matched the gateway span. Replacing the sampled flag in the carrier’s `traceparent` with `00` produced a non-recording downstream span and left the exported span count unchanged. This checks SDK behaviour and the local header contract with an in-memory exporter. [W3C Trace Context, header syntax and processing](https://www.w3.org/TR/trace-context/#traceparent-header), [OpenTelemetry SDK default sampler](https://opentelemetry.io/docs/specs/otel/trace/sdk/#built-in-samplers)

Save the three production downloads from Observability’s Sources as `station-replay.mjs`, `station-model.mjs` and `station-oracle-v1.json` in one directory. All 12 combinations of `node station-replay.mjs SCENARIO MODE` passed using the emitted production files. Scenarios are baseline, cpu, memory, network, database and dependency; modes are before and after. The separate test fixture also checks the 250 ms and 60 s inclusive boundaries and rejects late, stale or incorrect responses. Changing the affected memory sample from 480 MiB to the healthy 96 MiB in a disposable copy causes a failing assertion. The replay uses synthetic resource windows and requires no running service.
