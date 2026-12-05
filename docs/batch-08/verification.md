# Batch 8 technical verification

## Integration source checks

The integration lead inspected the following primary documentation on 2026-12-05. Course plans record the wider inventory and exact claims supported. Publication and specification checks establish the stated scope or version, while tool execution and agreement with physical systems require separate evidence.

| Course | Inspected documentation | Finding |
| --- | --- | --- |
| Power Systems | [MATPOWER downloads](https://matpower.org/download/) and [DC modelling, §3.7](https://matpower.app/manual/matpower/DCModeling.html) | The project lists 8.1 dated 2025-07-12. Its DC power flow approximates the AC network using negligible branch resistance and charging, near-unit voltage and small branch angle differences. |
| Renewable Energy | [NLR developer documentation for PVWatts V8](https://developer.nlr.gov/docs/solar/pvwatts/v8/) | V8 is the current API version in the inspected documentation. It estimates grid-connected production and updates the module, inverter and thermal models. The older developer.nrel.gov URL was inaccessible in the source check. |
| Applied Cryptography | [NIST PQC publications](https://csrc.nist.gov/Projects/post-quantum-cryptography/publications), [IR 8547 final](https://csrc.nist.gov/pubs/ir/8547/final) and [NIST FIPS approval notice](https://csrc.nist.gov/news/2024/postquantum-cryptography-fips-approved) | IR 8547 became final on 2026-10-27. FIPS 203 specifies ML-KEM key encapsulation. FIPS 204 and 205 specify ML-DSA and SLH-DSA signatures respectively. |
| Observability | [W3C Trace Context Recommendation](https://www.w3.org/TR/trace-context/) and [OpenTelemetry tracing SDK specification](https://opentelemetry.io/docs/specs/otel/trace/sdk/#built-in-samplers) | Trace Context is a W3C Recommendation dated 2021-11-23. The consulted OpenTelemetry spec is 1.63.0 and identifies the default sampler as ParentBased with an AlwaysOn root delegate. It deprecates TraceIdRatioBased in favour of composable probability sampling with a transition period. |
| Generative AI | [MCP versioning](https://modelcontextprotocol.io/docs/2026-07-28/learn/versioning) and [A2A specification](https://a2a-protocol.org/latest/specification/) | The MCP site lists 2026-07-28 as current with per-request protocol versioning and optional preselection through server discovery. Discussions of the 2025-11-25 handshake refer to the older revision. The A2A specification describes interoperability through agent discovery, messages and task lifecycle. |
