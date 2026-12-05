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
| Battery energy | A 40 kWh pack starts at 20 kWh and operates from 8 to 36 kWh with charge and discharge efficiencies of 0.9 and 0.8. A 20 kWh surplus tops it up after accepting 17.777778 kWh on the bus. Subsequent requests for 20 and 5 kWh receive 20 and 2.4 kWh, leaving 8 kWh stored and 2.6 kWh of demand unserved. No power limit or self-discharge is applied in this case. |
| HMAC | SHA-256 with the test key and message in RFC 4231 §4.2 produces the specified 32-byte authentication tag in Python's maintained standard library. [RFC 4231 test vector](https://www.rfc-editor.org/rfc/rfc4231.html#section-4.2) |
| Error-budget burn | A 99.9% objective allows a bad fraction of 0.001. A measured bad fraction of 0.0144 is 14.4× burn. In a 30-day budget, one hour at that rate consumes 2% of the allowance under steady request volume. With variable request volume the budget consumed depends on request counts. [Google SRE Workbook, alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) |
| Inference memory | For one sequence at 8,192 tokens, 32 attention layers of eight key/value heads of width 128 and two bytes per scalar give exactly 1 GiB of key and value payload. An independently specified 8-billion-parameter weight payload at four bits per parameter is 4.0 GB or 3.725 GiB. Runtime allocation also includes overhead whose size depends on the implementation. |
