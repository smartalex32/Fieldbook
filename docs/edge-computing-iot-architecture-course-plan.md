# Edge Computing & IoT Architecture course plan

## Audience and scope

Edge Computing & IoT Architecture is an applied course for software engineers and STEM professionals who must decide where the computing in a sensor system runs and how that system keeps working when its links fail. Learners should be able to read a short block diagram, calculate with rates in bytes per second and bits per second, and follow a short Python or JavaScript function. The course begins with the computing tiers and the field hardware. It ends with fleet operations, defensive device security and a costed edge/cloud trade study.

The course applies protocol semantics taught elsewhere to deployment decisions. Messaging Protocols & Event-Driven Architecture owns MQTT, CoAP and DDS behaviour, Distributed Systems owns consistency models and Embedded & Real-Time Systems owns microcontroller memory and scheduling. This course uses those results to place work, size budgets, survive outages and reconcile state. It teaches every idea it relies on at a level sufficient for its own calculations and links the owning course for a full treatment.

One synthetic case runs through the course. The **Alder Basin Environmental Network** monitors a fictional mountain watershed for floods, water quality and wildfire smoke. All numbers are synthetic and each lesson restates the ones it uses.

| Element | Synthetic specification |
| --- | --- |
| Field nodes | 48 battery-powered nodes in 4 clusters of 12. Each measures stream stage (mm), water temperature (°C) and turbidity (NTU) every 60 s, or every 10 s in storm mode. One reading is 24 B. A microcontroller with 32 KiB of RAM and 256 KiB of flash. A 3.6 V primary cell with 13,000 mAh rated capacity, of which 80 % is treated as usable. |
| Actuator | An automatic water sampler at each stream node. The sampler must start within 5 s of a detected sharp stage rise. Budget detection separately. |
| Field radio | A low-power wide-area radio in a star topology from nodes to their cluster gateway. One uplink or downlink transfer takes 3 s including the duty-cycle wait. |
| Gateways | 4 ridge gateways running Linux on a 64-bit ARM board with 4 GB of RAM, 32 GB of industrial flash and an optional neural processing unit (NPU). Solar-powered with a battery. Two gateways have a smoke camera that captures one 120 kB image per minute. |
| Backhaul | Cellular, 1,000 kbit/s usable uplink and 120 ms round-trip time when available. Outages of up to 18 h occur several times a season. |
| Regional cloud | An analysis centre that archives observations, runs a basin flood forecast, retrains models and serves dashboards. |

The case keeps three kinds of data visibly separate. An **observation** is a measured value with its time, place, unit and quality flag. A **model estimate** is a computed value, such as a smoke probability or a forecast stage, with the model version that produced it. An **engineering decision** is an action or alert taken by a rule or a person from observations and estimates. Figures, lab readouts and examples label each kind.

Security content is defensive. It covers identity, provisioning, signed updates, attestation concepts and secure operation. It contains no attack procedures or exploit workflows.

### Input defaults applied

| Field | Value used |
| --- | --- |
| Course area | Edge computing and IoT architecture, from the Batch 16 roadmap entry and the Course 4 brief |
| Audience | Default STEM professional audience, with rate arithmetic and short-function reading |
| Scope | The shared core of CS2023 and the Buyya–Srirama fog and edge textbook, extended by NIST, IETF, OPC Foundation and edge-AI references |
| Provided sources | None. Public standards, agency publications, peer-reviewed papers and first-party documentation |
| Exclusions | Offensive security procedures, exploit development and bypass techniques. Vendor pricing and benchmark tables, because they change quickly |
| Course ID | `edge-computing-iot-architecture` (reserved in the roadmap) |
| Review checkpoint | `no`. The plan is committed before authoring as the task requires |

Use SI units and international English. Use bytes (B) for stored and transferred data and bits per second (bit/s) for link rates. One kilobyte (kB) is 1,000 B and one megabyte (MB) is 10⁶ B. One kibibyte (KiB) is 1,024 B and appears only where a source uses it.

### Study time basis

The editorial estimate is **858 minutes**. It counts 10 introductions (70 minutes), 36 practice lessons (648 minutes), 10 five-minute unit reviews (50 minutes) and a 90-minute capstone. The focused test recomputes the lesson total.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Read a block diagram with labelled links | `edge-orientation` | Entry skill stated in the overview. |
| Convert between bytes, bits, kbit/s and MB/day | `latency-budgets` | Taught in `placement-orientation` with a worked conversion. |
| Microcontroller memory: flash, RAM and non-volatile storage | `devices-and-gateways` | Summarised in the lesson. Optional refresher: Embedded & Real-Time Systems `emb-memory-flash-ram-nvm`. |
| Average current from duty cycles | `constrained-computing` | Taught in the lesson with a worked example. Optional refresher: Embedded `emb-power-low-power-modes`. |
| Arrival rate, service rate and queue growth | `bandwidth-budgets` | The preceding lesson separates queueing from transmission. The rate model is taught here. Optional refresher: Distributed Systems `backpressure-and-capacity`. |
| Sliding and tumbling windows | `local-stream-processing` | Taught in `edge-data-orientation`. |
| Neural network inference as multiply–accumulate work on stored weights | `edge-inference` | Taught in `edge-ai-orientation`. Optional refresher: AI & Machine Learning `dl-nn-mlp`. |
| Precision, recall and the cost of false alarms | `edge-inference` | Taught in the lesson. Optional refresher: AI & Machine Learning `foundations-sup-eval`. |
| MQTT sessions, QoS and retained messages | `constrained-link-protocols` | Summarised in `field-protocols-orientation`. Optional refresher: Messaging `mqtt-5`. |
| CoAP confirmable messages and observe | `constrained-link-protocols` | Summarised in the lesson. Optional refresher: Messaging `coap`. |
| DDS quality-of-service policies | `dds-and-opc-ua` | Summarised in the lesson. Optional refresher: Messaging `dds-rtps`. |
| Store-and-forward backlog and drain time | `store-and-forward` | Taught in `connectivity-orientation` and the lesson. Optional refresher: Messaging `disconnection-and-recovery`. |
| Availability and failure domains | `intermittent-connectivity` | Taught in the lesson. Optional refresher: Infrastructure `ha-and-failure-domains`. |
| Flash wear and power-loss-safe writes | `local-persistence` | Taught in the lesson. Optional refresher: Embedded `emb-memory-flash-ram-nvm`. |
| Clock offset and causal order | `edge-time` | Taught in the lesson. Optional refresher: Distributed Systems `physical-clocks`, `happens-before`. |
| Eventual, causal and read-your-writes consistency | `eventual-consistency` | Taught in `sync-orientation`. Optional refresher: Distributed Systems `consistency-contracts`. |
| Public-key certificates and mutual TLS at the level of who proves what | `device-identity` | Taught in `trust-orientation`. Optional refresher: Applied Cryptography `certificate-validation`. |
| Digital signatures | `firmware-updates` | Taught in `device-identity`. Optional refresher: Applied Cryptography `digital-signatures`. |
| Metrics, logs and traces | `edge-observability` | Taught briefly in `fleet-orientation`. Optional refreshers: Observability `time-series-and-instruments` and `traces-and-dependencies`. |
| Data residency and restricted sites | `restricted-networks` | Taught in the lesson. Optional refresher: Infrastructure `restricted-and-hybrid`. |
| Cost per unit of use and amortisation | `edge-economics` | Taught in the lesson. Optional refresher: Infrastructure `cost-and-utilisation`. |

All cross-course links point to published lessons and are optional. The preflight's named preparation, Embedded `emb-memory-flash-ram-nvm`, Infrastructure `ha-and-failure-domains`, Distributed Systems `consistency-contracts` and Messaging `mqtt-5`, appears in the overview text and at the point of use. The registered course overview links the published preparation lessons. These are optional routes and do not affect access to any lesson.

## Curriculum maps

The course scope is the overlap of two independent references: the ACM/IEEE-CS/AAAI CS2023 body of knowledge and the Buyya–Srirama fog and edge computing textbook. CS2023 supplies the computing fundamentals. The textbook supplies the fog and edge architecture, middleware and application chapters. NIST, IETF and edge-AI references extend that core to the deployment practice the brief requires.

### Map A. ACM/IEEE-CS/AAAI Computer Science Curricula 2023 (CS2023)

Topics were located in the retrieved Body of Knowledge text.

| CS2023 knowledge unit and topic | Destination |
| --- | --- |
| NC-Applications 2. Distributed application paradigms: client/server, peer-to-peer, cloud, edge and fog | `cloud-fog-edge-models`, `workload-placement` |
| NC-Applications 3. Diversity of networked application demands: latency, bandwidth and loss tolerance | `latency-budgets`, `bandwidth-budgets` |
| NC-Fundamentals 7. Basic queueing concepts and their relation to latency and congestion | `bandwidth-budgets` |
| NC-Mobility 3. Device-to-device communication, such as IoT communication | `sensor-actuator-networks`, `constrained-link-protocols` |
| NC-Mobility 4. Multi-hop wireless networks: ad hoc, opportunistic and delay tolerant | `sensor-actuator-networks`, `intermittent-connectivity`, `restricted-networks` |
| NC-Reliability 2–4. Reliability principles, error control and flow control | `constrained-link-protocols`, `store-and-forward` |
| SPD-Embedded 1. Characteristics of embedded systems, including resource constraints such as memory profiles and deadlines | `devices-and-gateways`, `constrained-computing` |
| SPD-Embedded 3e–f. Interacting with hardware, actuators and sensors. Energy efficiency | `sensor-actuator-networks`, `energy-trade-offs` |
| SPD-Embedded 9. Sensors and actuators | `environmental-sensor-networks` |
| SPD-Embedded 5b, 5d. Time synchronization and latency | `edge-time`, `latency-budgets` |
| SPD-Embedded 8. Safety considerations and safety analysis | `fault-tolerance-and-recovery` |
| AR-Heterogeneity 1, 3a, 3e. SIMD and MIMD architectures including NPUs. Machine learning accelerators. Edge computing devices | `hardware-acceleration` |
| GIT-Physical 1, 3. Acquiring sensor data, driving actuators, IoT connectivity | `sensor-actuator-networks` |
| PDC-Communication 1–2. Media and channels | `field-protocols-orientation` |
| DM transaction management and write-ahead logging | `local-persistence` |
| SEC-SEP 8. Societal impacts of IoT devices on security and privacy | `trust-orientation`, `restricted-networks` |

### Map B. Buyya and Srirama, *Fog and Edge Computing: Principles and Paradigms* (Wiley, 2019)

Chapter titles were read from the publisher’s contents excerpt. This map establishes topical coverage and suggests further reading. Lesson claims use the inspected references.

| Part and chapter | Destination |
| --- | --- |
| I.1 Internet of Things (IoT) and New Computing Paradigms | `edge-orientation`, `cloud-fog-edge-models` |
| I.2 Addressing the Challenges in Federating Edge Resources | `cloud-fog-edge-models`, `hybrid-edge-cloud` |
| I.3 Integrating IoT + Fog + Cloud Infrastructures: System Modeling and Research Challenges | `latency-budgets`, `energy-trade-offs` |
| I.4 Management and Orchestration of Network Slices in 5G, Fog, Edge, and Clouds | Deferred with telecom MEC. `cloud-fog-edge-models` names the idea |
| I.5 Optimization Problems in Fog and Edge Computing | `workload-placement` |
| II.6 Middleware for Fog and Edge Computing: Design Issues | `field-protocols-orientation`, `constrained-link-protocols` |
| II.7 A Lightweight Container Middleware for Edge Cloud Architectures | `devices-and-gateways`, `fleet-management` |
| II.8 Data Management in Fog Computing | `filtering-and-aggregation`, `local-persistence` |
| II.9 Predictive Analysis to Support Fog Application Deployment | `workload-placement`, `edge-economics` |
| II.10 Using Machine Learning for Protecting the Security and Privacy of IoT Systems | `edge-observability` for defensive monitoring. Attack case studies are excluded |
| III.11 Fog Computing Realization for Big Data Analytics | `local-stream-processing` |
| III.12 Exploiting Fog Computing in Health Monitoring | Deferred. Health data is outside the environmental case |
| III.13 Smart Surveillance Video Stream Processing at the Edge | `edge-inference`, `bandwidth-budgets` apply the video-at-the-edge pattern to the smoke camera. Tracking people is excluded |
| III.14 Fog Computing Model for Evolving Smart Transportation Applications | Deferred. Mobility is outside the fixed-site case |
| III.15 Testing Perspectives of Fog-Based IoT Applications | `edge-observability`, capstone evidence |
| III.16 Legal Aspects of Operating IoT Applications in the Fog | `restricted-networks` (data residency) |
| III.17 Modeling and Simulation of Fog and Edge Computing Environments Using iFogSim | Deferred. The labs use analytical models a learner can recalculate |

### Practice references

| Reference | Destination |
| --- | --- |
| NIST SP 500-325 §§2.1–2.9, Figure 1 and Annex A: fog computing, fog node, essential characteristics, node attributes, service and deployment models, mist computing, fog versus edge | `edge-orientation`, `cloud-fog-edge-models`, `workload-placement` |
| Satyanarayanan (2017): cloudlet tier, latency, bandwidth reduction, privacy-policy enforcement, masking cloud outages | `edge-orientation`, `placement-orientation` |
| RFC 7228 §§3–4: constrained device classes, energy limitation classes, power-use strategies | `constrained-computing` |
| Harvard *Machine Learning Systems* Vol. I ch. 10 Model Compression, ch. 11 Hardware Acceleration, ch. 13 Model Serving, ch. 14 ML Operations | `edge-ai-orientation`, `edge-inference`, `quantization`, `hardware-acceleration`, `constrained-model-deployment`, `hybrid-edge-cloud` |
| RFC 8576 §2: the thing lifecycle from manufacture to decommissioning | `trust-orientation`, `fleet-management` |
| NIST IR 8259A: six device cybersecurity capabilities | `device-identity`, `firmware-updates`, `edge-observability` |
| RFC 8995 BRSKI, RFC 9019 SUIT architecture, RFC 9334 RATS | `secure-provisioning`, `firmware-updates`, `device-identity` |
| OPC UA Parts 1 and 14, ISA/IEC 62443 series overview | `dds-and-opc-ua`, `industrial-iot` |

## Sources

All sources were accessed between 10 and 11 December 2026. **Inspected** means the cited passage was retrieved and read. **Identified** means the reference is listed for further study and no claim depends on it.

### Bodies of knowledge and textbooks

- ACM/IEEE-CS/AAAI Joint Task Force. *Computer Science Curricula 2023*, Body of Knowledge: NC-Applications, NC-Fundamentals, NC-Mobility, NC-Reliability, SPD-Embedded, AR-Heterogeneity, GIT-Physical, PDC-Communication and SEC-SEP (2024). Inspected. [Body of Knowledge PDF](https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf)
- Buyya, R. and Srirama, S. N. (eds.). *Fog and Edge Computing: Principles and Paradigms*. Wiley Series on Parallel and Distributed Computing (2019), ISBN 978-1-119-52498-4. Contents inspected. [Publisher page](https://www.wiley.com/en-us/Fog+and+Edge+Computing%3A+Principles+and+Paradigms-p-9781119524984) · [Contents excerpt](https://media.wiley.com/product_data/excerpt/89/11195249/1119524989-3.pdf)
- Janapa Reddi, V. et al. *Machine Learning Systems*, Volume I. Inspected chapters 10 and 14 at initial authoring and §§11.5–11.6, 13.2, 13.4 and 13.7 during the review follow-up. [Volume I](https://mlsysbook.ai/vol1/) · [Chapter 10 Model Compression](https://mlsysbook.ai/vol1/10_model_compression/10_model_compression.html) · [Chapter 11 Hardware Acceleration](https://mlsysbook.ai/vol1/11_hw_acceleration/11_hw_acceleration.html) · [Chapter 13 Model Serving](https://mlsysbook.ai/vol1/13_model_serving/13_model_serving.html) · [Chapter 14 ML Operations](https://mlsysbook.ai/vol1/14_ml_ops/14_ml_ops.html)

### Agency publications and standards

- Iorga, M. et al. *Fog Computing Conceptual Model*. NIST SP 500-325 (March 2018), §§2.1–2.9, Figure 1 and Annex A. Inspected. [doi:10.6028/NIST.SP.500-325](https://doi.org/10.6028/NIST.SP.500-325)
- Fagan, M. et al. *IoT Device Cybersecurity Capability Core Baseline*. NIST IR 8259A (May 2020), §3 capabilities. Inspected. [doi:10.6028/NIST.IR.8259A](https://doi.org/10.6028/NIST.IR.8259A)
- NIST SP 800-213, *IoT Device Cybersecurity Guidance for the Federal Government* (November 2021), §3.3 on choosing device requirements from system controls. Inspected. [Publication PDF](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-213.pdf#page=31)
- NIST SP 800-193, *Platform Firmware Resiliency Guidelines* (May 2018), §§3.6.3–3.6.4 on local and remote recovery and §4.4.1 on recovering authentic firmware. Inspected. [Publication PDF](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-193.pdf#page=25)
- IETF RFC 7228, *Terminology for Constrained-Node Networks* (2014), §3 Table 1, §4.2 Table 3, §4.3 Table 4. Inspected. [RFC 7228](https://www.rfc-editor.org/rfc/rfc7228)
- IETF RFC 8576, *Internet of Things (IoT) Security: State of the Art and Challenges* (2019), §2 lifecycle. Inspected. [RFC 8576](https://www.rfc-editor.org/rfc/rfc8576)
- IETF RFC 8995, *Bootstrapping Remote Secure Key Infrastructure (BRSKI)* (2021), §§1.2–1.3, 2.2–2.3. Inspected. [RFC 8995](https://www.rfc-editor.org/rfc/rfc8995)
- IETF RFC 9019, *A Firmware Update Architecture for Internet of Things* (2021), §§1–3. Inspected in part. [RFC 9019](https://www.rfc-editor.org/rfc/rfc9019)
- IETF RFC 9334, *Remote ATtestation procedureS (RATS) Architecture* (2023), §4. Inspected. [RFC 9334](https://www.rfc-editor.org/rfc/rfc9334)
- IETF RFC 5905, *Network Time Protocol Version 4* (2010), §7.3 and §8. Inspected. [RFC 5905](https://www.rfc-editor.org/rfc/rfc5905)
- IETF RFC 9171, *Bundle Protocol Version 7* (2022), §§1 and 4.3.1. Inspected. [RFC 9171](https://www.rfc-editor.org/rfc/rfc9171)
- Wagner, R. J. et al. *Guidelines and Standard Procedures for Continuous Water-Quality Monitors*. U.S. Geological Survey Techniques and Methods 1–D3 (2006), pp. 12–16 and 25–31. Inspected for fouling and calibration drift. [Report](https://pubs.usgs.gov/tm/2006/tm1D3/pdf/TM1D3.pdf#page=36)
- IETF RFC 7641, *Observing Resources in the Constrained Application Protocol* (2015), §§3.1 and 4.1. Inspected. [RFC 7641](https://www.rfc-editor.org/rfc/rfc7641)
- IETF RFC 7252, *The Constrained Application Protocol (CoAP)* (2014), §§4.2–4.8. Inspected for the Messaging course on 9 December 2026. [RFC 7252](https://www.rfc-editor.org/rfc/rfc7252)
- OASIS. *MQTT Version 5.0* (2019), §§3.1.2.11, 4.3, 4.9. Inspected for the Messaging course. [Specification](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html)
- Object Management Group. *Data Distribution Service (DDS) 1.4* (2015), §2.2.3. Inspected for the Messaging course. [Specification](https://www.omg.org/spec/DDS/1.4/)
- OPC Foundation. *OPC UA Part 1: Overview and Concepts* and *Part 14: PubSub*, version 1.05.06. Contents inspected. [Part 1](https://reference.opcfoundation.org/specs/OPC-10000-1/1) · [Part 14](https://reference.opcfoundation.org/specs/OPC-10000-14/1)
- ISA. *ISA/IEC 62443 Series of Standards* overview. Inspected. [Overview](https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards)
- ETSI Multi-access Edge Computing (MEC) technical committee overview. Inspected. [ETSI MEC](https://www.etsi.org/technical-groups/mec/)
- LoRa Alliance. *About LoRaWAN*. Inspected: unlicensed bands, star-of-stars topology. [About LoRaWAN](https://lora-alliance.org/about-lorawan/)

### Papers

- Satyanarayanan, M. "The Emergence of Edge Computing." *IEEE Computer* 50(1):30–39 (2017). Inspected. [doi:10.1109/MC.2017.9](https://doi.org/10.1109/MC.2017.9) · [Author copy](https://www.cs.cmu.edu/~satya/docdir/satya-edge2016.pdf)
- Jacob, B. et al. "Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference." CVPR 2018, §2.1. Inspected. [arXiv:1712.05877](https://arxiv.org/abs/1712.05877)
- Kulkarni, S. et al. "Logical Physical Clocks and Consistent Snapshots in Globally Distributed Databases." OPODIS 2014, problem statement. Inspected. [Technical report](https://cse.buffalo.edu/tech-reports/2014-04.pdf)
- Preguiça, N., Baquero, C. and Shapiro, M. "Conflict-free Replicated Data Types." *Encyclopedia of Big Data Technologies* (2018), Overview and Key research findings. Inspected. [arXiv:1805.06358](https://arxiv.org/abs/1805.06358)
- Shapiro, M. et al. "Conflict-free Replicated Data Types." SSS 2011. Identified. [HAL inria-00609399](https://inria.hal.science/inria-00609399)

### First-party documentation

- Apache Flink 1.20. Inspected event and processing time, watermarks, lateness, windows and recovery from checkpoints. [Timely Stream Processing](https://nightlies.apache.org/flink/flink-docs-release-1.20/docs/concepts/time/) · [Stateful Stream Processing](https://nightlies.apache.org/flink/flink-docs-release-1.20/docs/concepts/stateful-stream-processing/)
- FinOps Foundation. *Unit Economics*. Inspected resource efficiency metrics and the use of cost per gigabyte transferred. [Guide](https://www.finops.org/framework/capabilities/unit-economics/)
- Google AI Edge. *LiteRT post-training quantization*. Inspected. [Guide](https://ai.google.dev/edge/litert/models/post_training_quantization)
- ONNX Runtime. *Quantize ONNX models*. Inspected. [Guide](https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html)
- SQLite. *Write-Ahead Logging*, §§2–2.3. Inspected. [WAL](https://www.sqlite.org/wal.html)
- AWS IoT Core. *AWS IoT Device Shadow service*. Inspected. [Developer guide](https://docs.aws.amazon.com/iot/latest/developerguide/iot-device-shadows.html)
- Microsoft. *Extended offline operation for IoT Edge devices*, IoT Edge 1.6 LTS. Inspected. [Offline capabilities](https://learn.microsoft.com/en-us/azure/iot-edge/offline-capabilities)

## Coverage map

| Topic from the Course 4 brief | Reference | Destination |
| --- | --- | --- |
| Cloud, fog and edge computing models | NIST SP 500-325 §§2.1–2.9; CS2023 NC-Applications 2 | `cloud-fog-edge-models` |
| Workload placement and architectural boundaries | NIST SP 500-325 §2.3; Buyya–Srirama resource management | `placement-orientation`, `workload-placement` |
| Sensor and actuator networks | CS2023 GIT-Physical 1, NC-Mobility 3–4; LoRa Alliance | `sensor-actuator-networks` |
| Embedded devices and gateways | CS2023 SPD-Embedded 1, 3; NIST SP 500-325 §2.2 | `devices-and-gateways` |
| Constrained computing environments | RFC 7228 §§3–4 | `constrained-computing` |
| Local versus remote processing | Satyanarayanan (2017); CS2023 NC-Applications 3 | `latency-budgets` |
| Latency, bandwidth and energy trade-offs | CS2023 NC-Applications 3, SPD-Embedded 3f | `latency-budgets`, `bandwidth-budgets`, `energy-trade-offs` |
| Edge data filtering and aggregation | Buyya–Srirama data management; Satyanarayanan (2017) bandwidth | `filtering-and-aggregation` |
| Local stream processing | Apache Flink 1.20 on event time, watermarks and checkpointing | `local-stream-processing` |
| Edge AI and model inference | MLSys ch. 13; Buyya–Srirama machine learning | `edge-ai-orientation`, `edge-inference` |
| Quantization and hardware acceleration | Jacob et al. §2.1; ONNX Runtime; LiteRT; MLSys ch. 10–11; CS2023 AR-Heterogeneity | `quantization`, `hardware-acceleration` |
| Resource-constrained model deployment | MLSys ch. 10, 14; LiteRT | `constrained-model-deployment` |
| Intermittent network connectivity | CS2023 NC-Mobility 4 | `intermittent-connectivity` |
| Offline-first architectures | Satyanarayanan (2017) masking outages; Azure IoT Edge offline | `offline-first-architecture` |
| Store-and-forward messaging | Azure IoT Edge offline; MQTT 5 §4.3 | `store-and-forward` |
| Local persistence | SQLite WAL; CS2023 DM | `local-persistence` |
| Synchronization and conflict resolution | Preguiça et al. (2018); AWS Device Shadow | `conflict-resolution`, `reconciliation-protocols` |
| Eventual consistency | Preguiça et al. (2018); CS2023 DM consistency | `sync-orientation`, `eventual-consistency` |
| Device identity and authentication | NIST IR 8259A Device Identification; RFC 8995 IDevID | `device-identity` |
| Secure device provisioning | RFC 8995; RFC 8576 §2 | `secure-provisioning` |
| Firmware and software updates | RFC 9019; NIST IR 8259A Software Update; NIST SP 800-193 | `firmware-updates` |
| Device fleet management | AWS Device Shadow; RFC 8576 §2 | `fleet-management` |
| Edge observability | NIST IR 8259A Cybersecurity State Awareness | `edge-observability` |
| Fault tolerance and recovery | CS2023 SPD-Embedded 8; NIST SP 800-193 | `fault-tolerance-and-recovery` |
| Industrial IoT | OPC UA Parts 1 and 14; ISA/IEC 62443 | `dds-and-opc-ua`, `industrial-iot` |
| Environmental sensor networks | USGS Techniques and Methods 1–D3; CS2023 SPD-Embedded 3e and 9 | `environmental-sensor-networks` |
| Hybrid edge/cloud systems | NIST SP 500-325 §2.7 hybrid node; MLSys ch. 14 | `hybrid-edge-cloud` |
| Restricted-network and disconnected environments | CS2023 NC-Mobility 4; Satyanarayanan (2017) | `restricted-networks` |
| Edge infrastructure economics | FinOps Unit Economics; Buyya–Srirama ch. 9 for further reading | `edge-economics` |
| Representative technologies: MQTT, DDS, CoAP, OPC UA, Linux gateways, embedded platforms, local inference runtimes | Specifications above; LiteRT; ONNX Runtime | `constrained-link-protocols`, `dds-and-opc-ua`, `devices-and-gateways`, `edge-inference` |
| Telecom multi-access edge computing (MEC) | ETSI MEC | `cloud-fog-edge-models` names it. Deployment in operator networks is deferred |
| Federated learning and on-device training | MLSys | Deferred. The case trains centrally |
| Device attack techniques and exploit development | — | Excluded |

## Outline

Every unit opens with an explanation-only introduction (marked *intro*). The first practice lesson in each unit names that introduction in its prerequisites. Each practice lesson names the lesson before it. Prerequisites point only to earlier lessons. Each practice lesson has a worked example distinct from its revealable questions, two or three revealable questions, one scored check and one item in the unit review.

### Group 1. Edge foundations

Describe the computing tiers, the field hardware and the budgets that decide where work runs. Difficulty: Foundations.

#### Unit `computing-tiers` · Where computation runs

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `edge-orientation` — Why compute near the sensor? (*intro*) | A flood rise must start a water sampler within 5 s while the cellular link is down. Edge, gateway, backhaul, cloud, observation, model estimate, engineering decision, the Alder Basin case. Figure: basin topology. |
| `cloud-fog-edge-models` — Cloud, fog and edge computing models | Three vendors use "edge" for three different places. NIST fog computing, fog node, mist computing, edge layer, service and deployment models, cloudlet, MEC as a named variant. Prereq `edge-orientation`. Figure: tier continuum. |
| `sensor-actuator-networks` — Sensor and actuator networks | A sampler must react to a stage sensor 300 m away. Sensor, actuator, transducer output, star, mesh, star-of-stars, duty cycle, uplink and downlink. Prereq `cloud-fog-edge-models`. Figure: three topologies. |
| `devices-and-gateways` — Embedded devices and gateways | The node cannot run the smoke model and the gateway cannot sleep. Microcontroller, application processor, Linux gateway, protocol translation, local broker, container runtime. Prereq `sensor-actuator-networks`. Figure: device ladder. |
| `constrained-computing` — Constrained computing environments | The node battery must last five seasons. RFC 7228 classes C0–C2, energy classes E0–E9, power strategies P0, P1, P9, average current from duty cycle. Prereq `devices-and-gateways`. Lab: resources (node energy). |
| Review | Tiers, hardware classes and energy budgets |

#### Unit `placement` · Latency, bandwidth, energy and placement

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `placement-orientation` — What decides where work runs? (*intro*) | Four workloads, three tiers and one unreliable link. Deadline, data volume, energy, offline continuity, data governance. Unit conversion between B, bit, kbit/s and MB/day. |
| `latency-budgets` — Latency budgets from sensor to decision | The smoke alert must reach an operator within 60 s. Latency budget, transmission time, propagation, round-trip time, processing, queueing, jitter, crossover link rate. Prereq `placement-orientation`. Lab: latency. |
| `bandwidth-budgets` — Bandwidth, utilisation and backhaul volume | Raw images would use a third of the backhaul. Daily volume, link utilisation, offered load, queueing growth near saturation, results-only upload. Prereq `latency-budgets`. Lab: latency (busy link). |
| `energy-trade-offs` — Energy: compute locally or transmit? | Storm mode drains the node six times faster. Energy per sample, per uplink and per inference, compute versus transmit, storm-mode fraction. Prereq `bandwidth-budgets`. Lab: resources (node energy, storm mode). |
| `workload-placement` — Workload placement and architectural boundaries | Assign five workloads to device, gateway or cloud. Placement constraints, feasibility, offline continuity, boundary contracts, data products crossing each boundary. Prereq `energy-trade-offs`. Lab: placement. |
| Review | Budgets and placement |

### Group 2. Processing at the edge

Reduce, process and infer on data close to its source while keeping observations, estimates and decisions distinct. Difficulty: Applied.

#### Unit `edge-data` · Edge data processing

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `edge-data-orientation` — What should leave the site? (*intro*) | A storm hydrograph produces 1,440 readings a day per node. Raw data, derived data, reduction, windows, report by exception, provenance. |
| `filtering-and-aggregation` — Edge filtering and aggregation | Cut messages without hiding a flood peak. Deadband, heartbeat, sample-and-hold reconstruction, tumbling window mean, minimum and maximum, error bound. Prereq `edge-data-orientation`. Lab: filtering. |
| `local-stream-processing` — Local stream processing | Compute a 10-minute rise rate on the gateway when readings arrive late. Stream, operator, tumbling and sliding windows, event time, processing time, watermark, late data, state size. Prereq `filtering-and-aggregation`. |
| `environmental-sensor-networks` — Environmental sensor networks and data quality | A turbidity sensor fouls and drifts. Calibration, drift, fouling, siting, metadata, quality flag, maintenance visit. Prereq `local-stream-processing`. |
| `observations-estimates-decisions` — Observations, estimates and decisions | A dashboard shows a forecast stage as if it were measured. Observation record, model estimate with version, decision record with inputs and rule, provenance chain. Prereq `environmental-sensor-networks`. Figure: three record types. |
| Review | Reduction, streams and provenance |

#### Unit `edge-ai` · Edge AI and model inference

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `edge-ai-orientation` — Running a model where the data is (*intro*) | Two cameras and a 1,000 kbit/s link. Model, weights, inference, training, multiply–accumulate operations, runtime, accelerator. |
| `edge-inference` — Edge AI and model inference | Choose a smoke-alert threshold and where to run it. Inference pipeline, local runtimes (LiteRT, ONNX Runtime), score threshold, precision, recall, alert confirmation, fallback. Prereq `edge-ai-orientation`. |
| `quantization` — Quantization | Fit the classifier into a quarter of the memory. Affine quantization, scale, zero point, INT8, rounding error bound, static and dynamic quantization, calibration data. Prereq `edge-inference`. Lab: inference (quantization). Figure: quantization mapping. |
| `hardware-acceleration` — Hardware acceleration | The CPU takes 800 ms and the NPU 9 ms. Operations, throughput, memory bandwidth, compute-bound and memory-bound, NPU operator support, energy per inference. Prereq `quantization`. Lab: inference (accelerators). |
| `constrained-model-deployment` — Resource-constrained model deployment | Run the classifier on a solar gateway through a cloudy week. Memory budget, model versioning, shadow evaluation, staged rollout, fallback model, energy balance. Prereq `hardware-acceleration`. Lab: resources (gateway power). |
| Review | Inference placement, quantization and deployment |

#### Unit `field-protocols` · Field protocols in deployment

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `field-protocols-orientation` — Protocols as deployment choices (*intro*) | The same reading crosses a radio, a gateway broker and a cellular link. Hop, protocol role, the published semantics this unit applies. |
| `constrained-link-protocols` — MQTT and CoAP on constrained links | Choose for the node-to-gateway and gateway-to-cloud hops. MQTT sessions and QoS per hop, CoAP confirmable messages and observe, keep-alive cost, message overhead. Prereq `field-protocols-orientation`. |
| `dds-and-opc-ua` — DDS and OPC UA at the edge | A treatment-plant partner uses OPC UA and a robot arm uses DDS. Data-centric publish–subscribe, QoS policies, OPC UA information model, client–server and PubSub, gateway translation. Prereq `constrained-link-protocols`. |
| `industrial-iot` — Industrial IoT architecture | Connect the basin to a water utility's control network safely. Industrial control systems, information technology and operational technology, zones and conduits, one-way data export, protocol translation boundaries. Prereq `dds-and-opc-ua`. |
| Review | Protocol roles in a deployment |

### Group 3. Disconnected operation

Keep the site working through outages and reconcile its state afterwards. Difficulty: Applied to Advanced.

#### Unit `offline-first` · Working through outages

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `connectivity-orientation` — Planning for a link that fails (*intro*) | An 18-hour outage during a storm. Availability, outage duration, local authority, backlog, drain. |
| `intermittent-connectivity` — Intermittent network connectivity | Is 97 % availability good enough? Availability, mean time between failures, mean time to restore, outage-duration distribution, contact window, delay-tolerant networking. Prereq `connectivity-orientation`. Lab: contacts. |
| `offline-first-architecture` — Offline-first architectures | The operator tablet at the ridge hut must work offline. Local source of truth, degraded modes, local user interface, command authority, lease, safe defaults. Prereq `intermittent-connectivity`. |
| `store-and-forward` — Store-and-forward messaging | Sixty-four megabytes of spool and twelve hours of storm. Spool, priority classes, overflow policy, drain time with live arrivals, first-in first-out versus priority drain, time to live. Prereq `offline-first-architecture`. Lab: outage. Figure: gateway spool. |
| `local-persistence` — Local persistence | A power cut during a write corrupts the spool. Atomic commit, write-ahead log, checkpoint, fsync and durability modes, flash wear, write amplification, endurance rating. Prereq `store-and-forward`. Lab: resources (flash endurance). |
| Review | Outage planning and local storage |

#### Unit `synchronization` · Synchronization and reconciliation

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `sync-orientation` — Two copies that disagree (*intro*) | The field technician and the analyst both change node N07 during an outage. Replica, partition, update, merge, convergence, eventual consistency. |
| `edge-time` — Time at the edge | A gateway clock runs 40 minutes fast after a battery swap. Clock offset, drift, NTP on-wire offset and delay, GNSS time, monotonic clock, hybrid logical clock. Prereq `sync-orientation`. Lab: clocks. |
| `eventual-consistency` — Eventual consistency at the edge | The dashboard and the gateway show different flags. Eventual consistency, convergence after the same updates, session guarantees, staleness bound. Prereq `edge-time`. Lab: reconciliation (convergence). |
| `conflict-resolution` — Conflict resolution | Merge the two edits to N07. Last-writer-wins, version vector, concurrent update, conflict-free replicated data type (CRDT), counter, add-wins set, multi-value register, domain rule. Prereq `eventual-consistency`. Lab: reconciliation. Figure: partition timeline. |
| `reconciliation-protocols` — Reconciliation and backfill | After reconnect, upload six hours without duplicates or gaps. Sequence numbers, upload cursor, idempotent upload, gap detection, backfill priority, desired and reported state. Prereq `conflict-resolution`. Lab: backfill. |
| Review | Time, consistency and merge rules |

### Group 4. Operating edge fleets

Identify, update, observe and recover devices at scale, then defend an architecture with a trade study. Difficulty: Advanced.

#### Unit `device-trust` · Device identity and trust

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `trust-orientation` — Why devices need their own identity (*intro*) | A shared password is printed on every node label. Device lifecycle, identity, authentication, authorisation, public-key certificate, private key, trust anchor. |
| `device-identity` — Device identity and authentication | Let the cloud know a reading came from gateway G3. Unique identifier, initial device identifier (IDevID), locally significant identifier (LDevID), mutual TLS, digital signature, hardware-protected key, attestation roles. Prereq `trust-orientation`. Lab: admission. |
| `secure-provisioning` — Secure device provisioning | Forty-eight nodes arrive from the factory. Pledge, registrar, voucher, manufacturer authorised signing authority, ownership transfer, provisioning records. Prereq `device-identity`. Figure: provisioning chain. |
| `firmware-updates` — Firmware and software updates | A bad update could brick a gateway on a ridge. Signed manifest, A/B slots, verification before boot, anti-rollback, staged rollout, recovery. Prereq `secure-provisioning`. Figure: A/B update. Lab: ota. |
| Review | Identity, provisioning and updates |

#### Unit `fleet-operations` · Fleets, observability and recovery

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `fleet-orientation` — Running hundreds of devices you rarely see (*intro*) | Nobody has visited gateway G4 for five months. Fleet, desired state, reported state, telemetry, heartbeat, site visit. |
| `fleet-management` — Device fleet management | Change the sampling interval on 48 nodes safely. Device twin or shadow, desired, reported and delta, version numbers, configuration drift, cohorts. Prereq `fleet-orientation`. Figure: desired and reported state. Lab: rollout. |
| `edge-observability` — Edge observability | The dashboard is green while N12 has been silent for a day. Heartbeat, staleness, telemetry budget, local logs, sampled upload, cybersecurity state awareness. Prereq `fleet-management`. Lab: health. |
| `fault-tolerance-and-recovery` — Fault tolerance and recovery | A gateway hangs during a flood. Watchdog, safe state, redundancy, failover between gateways, brownout, recovery runbook. Prereq `edge-observability`. |
| Review | Fleet state, observability and recovery |

#### Unit `edge-systems` · Hybrid systems and trade studies

| Lesson | Opening problem, concepts in order, first-use terms, prerequisites, media |
| --- | --- |
| `systems-orientation` — Putting the tiers together (*intro*) | The basin authority asks for a design they can fund. Control plane, data plane, trade study, decision record. |
| `hybrid-edge-cloud` — Hybrid edge/cloud systems | Train in the cloud, infer at the gateway, learn from the field. Control and data planes, model lifecycle loop, feedback labels, versioned artefacts, cloud dependencies. Prereq `systems-orientation`. Figure: hybrid loop. |
| `restricted-networks` — Restricted-network and disconnected environments | A partner research station allows no inbound connections. Restricted network, outbound-only connection, air gap, approved transfer, data mule, data residency. Prereq `hybrid-edge-cloud`. |
| `edge-economics` — Edge infrastructure economics | Is the NPU worth its cost? Capital and operating cost, amortisation, backhaul cost per GB, site visits, total cost of ownership, sensitivity. Prereq `restricted-networks`. Lab: costs. |
| Review | Hybrid design, restricted sites and costs |

### Capstone · Alder Basin edge architecture

Learners produce a placement table, budgets, an outage and reconciliation plan, a trust and update plan, and a costed trade study for the basin. They run three reproducible lab checks: placement with an outage, the outage lab at 256 kbit/s with priority drain, and the reconciliation lab with clock skew. Four scored questions check the key calculations. Six criteria support self-review.

## Labs

All labs share one lazy entry point (`labs/EdgeLab.jsx`). Models are pure JavaScript in `labs/models.js`, `labs/window-model.js`, `labs/exchange-model.js`, `labs/recovery-model.js`, `labs/fleet-model.js` and `labs/ota-model.js`. All labs use the shared LabBench parts. Each drawing shows the mechanism, and every control changes the drawing. A control that has no effect in the current state is hidden. Readouts are guarded so slider extremes never produce `NaN`, `Infinity` or `undefined`.

| Lab | Relationship shown | Controls | Lessons | Assumptions and limits |
| --- | --- | --- | --- | --- |
| `placement` | Whether each workload meets its deadline, keeps working through an outage and how much backhaul the configuration uses | Tier for each of five workloads, backhaul rate, round-trip time and outage | `workload-placement` | Fixed synthetic compute times per tier. One radio transfer takes 3 s. An outage blocks link delivery, exposes the payload rate that needs storage and marks cloud inputs stale. No queueing. The link price belongs to the `costs` lab. |
| `latency` | Local and remote latency against link rate, the crossover rate, and how background load raises remote latency | Payload size, link rate, round-trip time, background utilisation, gateway and cloud inference time | `latency-budgets`, `bandwidth-budgets` | Remote wait uses the M/M/1 mean wait with service time equal to the payload's transmission time. Propagation is folded into the round-trip time. |
| `filtering` | How deadband, heartbeat and window aggregation reduce messages and what they do to the reconstructed peak | Policy, deadband, heartbeat, window length, window maximum, and the half hour shown up close | `filtering-and-aggregation` | A deterministic 24-hour synthetic hydrograph sampled each minute with seeded noise. Reconstruction holds the last value. |
| `resources` | Node battery life from duty cycles, gateway solar energy balance with inference load, and flash lifetime from write rate | `labOptions.view` picks the budget (`node`, `gateway` or `flash`), because each lesson teaches only one. Then the sliders of that budget. `showStorm: false` hides storm mode until `energy-trade-offs` | `constrained-computing`, `energy-trade-offs`, `constrained-model-deployment`, `local-persistence` | Synthetic currents and ratings. No temperature effects, self-discharge or battery ageing. Flash lifetime is a linear endurance estimate. |
| `inference` | Model size and latency against precision and hardware, and the rounding error of affine quantization | `view: 'weights'`: bits, one weight, an outlier. `view: 'speed'`: precision, hardware, model operations, weights | `quantization`, `hardware-acceleration` | Roofline-style estimate: the slower of compute and memory time plus a fixed overhead. Synthetic effective throughput. Error shown on a fixed weight vector, not on accuracy. |
| `windows` | How a watermark closes 5-minute windows and what happens to one late reading | Gateway clock, watermark wait, rule for late readings | `local-stream-processing` | Fifteen fixed readings of N07. Only the 13:24 reading is late, by 5.4 minutes. |
| `threshold` | Which smoke images and which false alerts lie above the threshold | Alert threshold in steps of 0.1 | `edge-inference` | 1,000 invented scores that give the counts of the worked example. |
| `exchange` | Sends, receipts, repeats and sleep of a node on a lossy link, and radio time in an hour | Way of sending, lost tries, minutes between readings | `constrained-link-protocols` | Send 0.4 s, receipt 0.3 s, listening 0.6 s without an answer. First wait 2 s, doubled after each of at most five tries. Keep-alive every 60 s. |
| `outage` | Which hours of the outage the store holds, has lost and has sent, and how its level rises and falls | Playhead through outage and recovery, outage hours, spool capacity, restored link rate, overflow policy, send order | `store-and-forward` | Constant arrival rates per class. One gateway. Link service counts payload only. Opens at the moment the link returns. |
| `reconciliation` | How two copies of the N07 record change apart, and what each merge rule keeps or loses | `view: 'copies'`: playhead only. Rules view: merge rule, and the gateway clock error for the two rules that use clocks | `eventual-consistency` (`copies`), `conflict-resolution` | A fixed script of seven edits on two replicas. No network delay during merge. The merge rules stay hidden until the lesson that teaches them. |
| `ota` | Two firmware slots, the slot the device starts from and the way back after a failed trial | Step, kind of release, watchdog, power cut during the write | `firmware-updates` | One device. The learner chooses the outcome of the trial. |
| `contacts` | Store level over eight contacts, and how setup time eats into a contact | Contact length, setup time, payload rate, backlog, new data between contacts | `intermittent-connectivity` | Constant payload rate and evenly spaced contacts. |
| `clocks` | Four timestamps of one NTP exchange and the error that unequal delays cause | True clock difference, delay each way | `edge-time` | Delays are exaggerated. The server pauses for 0.2 s. One exchange only. |
| `backfill` | Ten blocks of records at the gateway and in the archive, the receipts and the upload cursor | What happens to the next send, send, take back | `reconciliation-protocols` | Each block stands for ten records. New blocks go first, then blocks without a receipt. |
| `admission` | Four checks in order and where each device stops | Device, cluster it reports for | `device-identity` | Certificate validity periods and other checks are left out. |
| `rollout` | 200 devices in waves of 10, 50 and 140, with a stop rule | First group or all at once, wave, kind of release, automatic way back | `fleet-management` | Uses `ota-model.js`. Exactly one device in ten fails. The devices do not belong to the basin. |
| `health` | Ages of three signals against an age limit, and which faults fit them | Fault, reveal, time since the fault, age limit | `edge-observability` | One fault at a time. |
| `costs` | Monthly cost of two smoke designs against the link price, with the break-even point | Link price, extra purchase, service life, monthly support | `edge-economics` | Two cameras and 30 days. Invented prices. |

### Model witnesses calculated before implementation

| Lab | Inputs | Expected result |
| --- | --- | --- |
| `latency` | 120 kB, 1,000 kbit/s, 120 ms RTT, no background load, gateway 800 ms, cloud 50 ms | Transmission 0.96 s. Remote 1.13 s. Local 0.80 s. Crossover 960,000 bit ÷ 0.63 s ≈ 1,524 kbit/s |
| `latency` | Same with background utilisation 0.5 | Wait 0.96 s. Remote 2.09 s. Crossover ≈ 3,048 kbit/s |
| `placement` | Smoke classifier in the cloud, 2 cameras, 120 kB each minute | 345.6 MB/day. At 1,000 kbit/s the link carries 10,800 MB/day, so utilisation is 3.2 % |
| `placement` | Smoke classifier at the gateway, results 200 B each minute plus one image an hour per camera | 2 × (288,000 + 2,880,000) B = 6.336 MB/day |
| `placement` | Smoke in the cloud with backhaul off | Delivery blocked, zero payload transferred, 345.6 MB/day awaiting backhaul for that workload. The node trigger still meets its deadline and the forecast runs on stale inputs. |
| `placement` | Flood trigger at the gateway | 3 s up + 0.005 s + 3 s down = 6.005 s, which misses the 5 s deadline |
| `filtering` | Deadband 0 mm | 1,440 messages and zero reconstruction error |
| `filtering` | Any deadband \(D > 0\) | Maximum hold error below \(D\). At least one message per heartbeat interval |
| `resources` node | 60 s sampling, 300 s uplink, 10,400 mAh usable | Sleep contributes 0.0099 mA. Average current 0.1379 mA. Life about 75,400 h or 8.6 years |
| `resources` node | 10 s sampling, 60 s uplink | Sleep contributes 0.0094 mA. Average current 0.7161 mA. Life about 1.66 years |
| `resources` gateway | 6 W base and modem load, 60 CPU FP32 inferences an hour at 3.22 J, 60 W panel, 3 peak-sun hours, 0.75 derating, 1,200 Wh battery at 50 % depth of discharge | Inference adds 0.054 W. Load 145.3 Wh/day, generation 135 Wh/day, deficit 10.3 Wh/day. Autonomy without sun 600 ÷ 145.3 ≈ 4.1 days |
| `resources` flash | 2 GB/day, write amplification 3, 30 TB written rating | 5,000 days, about 13.7 years. At 20 GB/day, about 1.37 years |
| `inference` | 3.5 M parameters, 1.6 G operations | FP32 14 MB, INT8 3.5 MB. CPU FP32 ≈ 805 ms. CPU INT8 ≈ 272 ms. NPU INT8 ≈ 9 ms |
| `inference` | Weight range [−0.8, 1.2], 8 bits | Scale 2/255 ≈ 0.00784. Maximum rounding error ≤ 0.00392 |
| `inference` | Weight 0.5, 8 bits | Code 166, which stands for 0.502 |
| `windows` | Wait 2 min | First window closes at 13:27 with 5.3 mm/min. With the late reading it is 8.0 mm/min. A wait of 5 min catches the reading in time |
| `threshold` | 0.5, then 0.4 | 36 of 40 found with 24 false alerts, then 38 of 40 with 50 false alerts |
| `exchange` | One lost try with a receipt | Radio on for 1.7 s. After five lost tries the node gives up at 62 s |
| `outage` | 12 h outage, 64 MB spool, 2,004.86 B/s arrivals, drop newest | Spool full after 31,922 s ≈ 8.87 h. 22.6 MB lost |
| `outage` | Same spool, 256 kbit/s restored link | Drain 64 MB at spare rate 29,995 B/s in about 2,134 s. FIFO delivers the last outage reading after about 2,000 s. Priority drain delivers stored readings and alerts within about 5 s |
| `reconciliation` | Record-level last-writer-wins, no skew | The cloud's last edit (minute 100) beats the gateway's (minute 95). The field-measured offset, the cleaning flag and 360 readings are lost. Count 10,040 instead of 10,400 |
| `reconciliation` | Field-level last-writer-wins, gateway clock 60 min fast | Gateway values win every field. Count 10,360 and the cloud's two flags are lost |
| `reconciliation` | CRDT merge | Count 10,400. Flags {icing, sensor-cleaned, turbidity-spike} under add-wins, because the cloud re-added icing concurrently. Offset keeps +12 and +9 as concurrent values and the domain rule selects the field measurement, +12 mm |
| `rollout` | 10-device canary, signed cold-boot regression and automatic recovery | 9 updated, 1 recovered, 190 held. All-at-once without recovery leaves 20 of 200 requiring intervention. Failed signatures produce no trial boots. |
| `outage` | Default outage, oldest first | The last saved reading is sent after 64,000,000 ÷ 32,000 = 2,000 s |
| `contacts` | 30 MB, 8 min contacts with 3 min setup, 20 kB/s, 1 MB in between | 6 MB per contact. Empty after contact 6 |
| `clocks` | Server 4 s ahead, 0.6 s there, 1.8 s back | Estimate 3.4 s. The error is half of 1.2 s |
| `backfill` | Block 851–860 lost and the receipt for 861–870 lost, then all arrive | Cursor waits at 850, then moves to 900. One repeat is ignored |
| `ota` | Release hangs in the cold | With the watchdog the device starts from slot A. Without it, it stays stuck in slot B |
| `health` | Gateway or backhaul fault, 90 min, 30 min limit | The same three stale signals, so both faults fit |
| `costs` | 600 units over 36 months, 20 units support, 8 units/GB | Local design saves 44.8 units a month. Break-even at 36.67 ÷ 10.178 = 3.60 units/GB |

### Visual direction

The course uses the [Batch 16 visual specification](batch-16/visual-design.md#5-course-4--edge-computing--iot-architecture-edge-computing-iot-architecture). The placement, latency and resource budgets use the same Alder Basin assumptions across separate labs. Outage storage, contacts, clocks, conflict choices and backfill each have a lab. The inference lab plots memory fit, latency and weight error and directs learners to field validation for accuracy. The firmware lab shows one device with two slots, and the rollout lab shows a fleet of 200 test devices. The figures and labs share these practices:

- Theme roles from `src/styles/theme.css` through CSS custom properties only. Lime and amber chart tokens are used for strokes and fills, never for small text. SVG labels use `var(--text)` or `var(--muted)` with a `var(--chart-halo)` halo.
- One colour has one meaning in the whole course: accent for observations, violet for computing and estimates, teal for decisions and goals met, blue for links and data on the move, amber for waiting and limits, rose for lost, late or broken, grey for idle. `figures/parts.jsx` holds the map. Requests use accent and replies use teal. In drawings of two copies, gateway edits use accent and cloud edits use violet.
- Non-colour encoding: states also differ by a label, a shape, a dash pattern or a hollow mark.
- Observations, model estimates and decisions use distinct labels and shapes in every figure where they appear.
- Native deterministic controls. The latency, stream, outage and two-copies labs have a playhead that starts paused, moves in steps and respects reduced motion.
- Every figure has a caption that states its content in words. Labs whose drawing cannot show all values have a `<details>` table.

Static figures are in `figures/`, one file per group, with captions in `content/diagrams.js`. The main figure of a lesson uses the lesson ID. The others are placed by `conceptFigures`.

| Lesson | Figures |
| --- | --- |
| `edge-orientation` | `edge-orientation` (The decision that must not leave the stream); `flood-rise` (Two separate waits); `three-kinds-of-data` (Measured, computed or chosen); `basin-map` (The whole Alder Basin network) |
| `cloud-fog-edge-models` | `cloud-fog-edge-models` (Alder Basin in NIST terms); `cloud-pool` (One large pool, far away); `words-for-edge` (One word, several places) |
| `sensor-actuator-networks` | `sensor-actuator-networks` (Three ways to reach a gateway); `sensor-chain` (Sensing and acting run in opposite directions); `downlink-wait` (A sleeping node cannot hear you); `sampler-race` (Two radio transfers are already too many) |
| `devices-and-gateways` | `devices-and-gateways` (Will the smoke model fit?); `node-memory` (What a node keeps and what it forgets); `gateway-work` (What happens inside the gateway) |
| `constrained-computing` | `constrained-computing` (Where our node sits among the classes); `energy-classes` (Four ways to be supplied with energy); `duty-cycle` (Short pulses, long sleep) |
| `placement-orientation` | `placement-orientation` (How long can each result wait?); `five-questions` (Where each question arises); `bits-and-bytes` (From link rate to daily volume) |
| `latency-budgets` | `latency-budgets` (The faster computer gives the later answer); `image-trip` (One picture on its way to the cloud and back); `crossover` (How fast must the link be?) |
| `bandwidth-budgets` | `bandwidth-budgets` (The same two images on two links); `daily-volume` (Images are what fills the link); `queue-curve` (A nearly full link makes everyone wait) |
| `energy-trade-offs` | `energy-trade-offs` (Energy is the area); `batch-uplinks` (Pay the fixed cost once); `storm-mix` (How much storm can the battery take?) |
| `workload-placement` | `workload-placement` (Follow each job across the cut link); `forecast-inputs` (The place must have the data); `boundary-contract` (What the two sides agree on) |
| `edge-data-orientation` | `edge-data-orientation` (Two ways to group readings); `storm-day` (A quiet day with two important hours); `send-on-change` (Only news is sent); `provenance-trail` (A result that can be checked) |
| `filtering-and-aggregation` | `filtering-and-aggregation` (Send only after a 5 mm change); `heartbeat` (Silence gets a meaning); `window-peak` (The mean hides the peak) |
| `local-stream-processing` | `local-stream-processing` (When it was measured and when it arrived); `stream-operators` (Readings pass through one step after another); `late-reading` (A reading for a window that is already closed) |
| `environmental-sensor-networks` | `environmental-sensor-networks` (The neighbour gives it away); `drift` (Slowly wrong); `reading-with-metadata` (What turns 612 into a measurement); `sensor-siting` (A good sensor in a bad place) |
| `observations-estimates-decisions` | `observations-estimates-decisions` (Each result names what it is based on); `correction-record` (Correct without erasing); `forecast-line` (Do not join measured and forecast values) |
| `edge-ai-orientation` | `edge-ai-orientation` (Multiply, then add); `training-and-inference` (Learn once, use many times) |
| `edge-inference` | `edge-inference` (Two questions about the same 60 alerts); `runtime-offload` (One layer that does not fit); `confirm-steps` (One picture warns, the second confirms) |
| `quantization` | `quantization` (From a real number to a step); `storage-bits` (Fewer bits for each weight); `outlier-range` (One extreme value makes all steps coarser) |
| `hardware-acceleration` | `hardware-acceleration` (The slower of the two decides); `many-lanes` (Many simple multipliers side by side); `size-and-speed` (Smaller does not mean equally faster) |
| `constrained-model-deployment` | `constrained-model-deployment` (A little less comes in than goes out); `memory-budget` (The model is the smallest part); `memory-peak` (Each job fits alone, both together do not); `shadow-rollout` (Let the new model practise first) |
| `field-protocols-orientation` | `field-protocols-orientation` (Three hops with very different problems); `protocol-roles` (Who talks to whom?) |
| `constrained-link-protocols` | `constrained-link-protocols` (Send again until someone answers); `ack-per-hop` (A receipt covers only one step); `keep-alive` (Waking up just to say hello) |
| `dds-and-opc-ua` | `dds-and-opc-ua` (A machine that describes itself); `shared-topics` (Programs share data, not addresses); `late-joiner` (What a latecomer gets to see); `one-way-bridge` (Take two values, give nothing back) |
| `industrial-iot` | `industrial-iot` (Four zones and the paths between them); `it-and-ot` (The same second matters more on the right); `one-way-export` (Read-only is not the same as one-way) |
| `connectivity-orientation` | `connectivity-orientation` (Three jobs in the same outage); `backlog-tank` (Filling, draining or neither); `local-authority` (Allowed here, pending there) |
| `intermittent-connectivity` | `intermittent-connectivity` (The same availability, two different stores); `gap-lengths` (Look at each gap, not only at the total); `store-carry-forward` (Data can travel by car) |
| `offline-first-architecture` | `offline-first-architecture` (The link is back, but the site is not finished); `tablet-view` (A screen that tells the truth); `lease-expiry` (A permission with an end); `mode-changes` (Three modes and what moves the gateway between them) |
| `store-and-forward` | `store-and-forward` (What is left after 12 hours with a 64 MB store); `release-copy` (Which receipt lets you delete?); `drain-share` (Only the spare part of the link helps) |
| `local-persistence` | `local-persistence` (What a power cut takes away); `atomic-commit` (Both or neither); `log-then-file` (First the notebook, then the ledger); `flash-block` (One write becomes three) |
| `sync-orientation` | `sync-orientation` (Two answers to the same question); `arrival-order` (A rule must not depend on the order); `offset-evidence` (Three records, not one number) |
| `edge-time` | `edge-time` (Four moments give the difference); `offset-drift` (A steady error and a growing one); `clock-step` (A timer needs the lower line); `hybrid-clock` (An answer never looks older than the question) |
| `eventual-consistency` | `eventual-consistency` (Different for three hours, then the same); `read-your-writes` (Your own note must not disappear); `age-of-view` (The old view gets older every minute) |
| `conflict-resolution` | `conflict-resolution` (Neither copy has seen everything); `fast-clock-wins` (A wrong clock can beat a newer edit); `counter-merge` (Count apart, then add); `add-wins` (You can remove only what you have seen) |
| `reconciliation-protocols` | `reconciliation-protocols` (The cursor waits at the gap); `record-identity` (Same name, same record); `two-directions` (Two flows that must not be mixed) |
| `trust-orientation` | `trust-orientation` (One lost spare, two results); `proof-permission` (Two questions, one after the other); `certificate-parts` (A name with a seal) |
| `device-identity` | `device-identity` (Show the certificate, then prove that it is yours); `two-certificates` (One from the maker, one from the owner); `attestation-roles` (One reports, one checks, one decides) |
| `secure-provisioning` | `secure-provisioning` (How a new gateway joins); `voucher-parts` (What the voucher says); `ownership-transfer` (Empty before it changes hands) |
| `firmware-updates` | `firmware-updates` (There is always one slot that works); `package-digest` (A short value that notices every change); `version-floor` (Signed, but too old); `canary-wave` (Four nodes try it first) |
| `fleet-orientation` | `fleet-orientation` (Silence shows only on a list); `request-pending` (Asked is not the same as done); `four-signals` (Four ways to tell what is going on) |
| `fleet-management` | `fleet-management` (A wish and a fact, field by field); `four-test-nodes` (Two yes, one no, one unknown); `older-request` (Late messages cannot turn back time); `eligible-nodes` (Not every node can follow) |
| `edge-observability` | `edge-observability` (A green gateway hides a silent node); `health-budget` (Health reports are not free); `trace-id` (The same number in every log); `security-events` (Silence is an event too) |
| `fault-tolerance-and-recovery` | `fault-tolerance-and-recovery` (Two devices, but how many faults?); `watchdog-restart` (A timer that expects a sign of life); `recovery-evidence` (Recovered means that every reading is accounted for) |
| `systems-orientation` | `systems-orientation` (Check the limit before the price); `two-planes` (Data go up, rules come down); `reopen-decision` (A decision with a condition) |
| `hybrid-edge-cloud` | `hybrid-edge-cloud` (More than a model file); `hybrid-ages` (What each side can still do alone); `feedback-loop` (Each round makes the next model better); `review-sample` (Look at the quiet images too) |
| `restricted-networks` | `restricted-networks` (The station always makes the first move); `courier-transfer` (A receipt for every range); `allowed-export` (The images stay, the count may go) |
| `edge-economics` | `edge-economics` (Which guess matters most?); `spread-purchase` (One purchase, 36 small payments) |

## Assessments

- Each practice lesson has one scored knowledge check and two or three revealable practice questions with worked answers.
- Each unit has a review with one question per practice lesson, linked back to that lesson. Lesson checks and unit reviews vary the key position.
- The capstone has four scored questions and a project task with six criteria.
- Assessment revision 2 preserves all assessment and question identifiers. Revision 1 scores no longer count for the revised assessments. Lesson completion and the last visited lesson keep their existing keys.

## Symbol list

| Symbol | Meaning | Unit |
| --- | --- | --- |
| \(t_{\mathrm{tx}}\) | Transmission time of one payload | s |
| \(t_{\mathrm{rtt}}\) | Round-trip time | s |
| \(t_{\mathrm{local}}\), \(t_{\mathrm{cloud}}\) | Processing time at the gateway or in the cloud | s |
| \(W_q\) | Mean waiting time in a link queue | s |
| \(\rho\) | Utilisation of a link or server | dimensionless |
| \(m\) | Payload size | B |
| \(R\) | Link rate | bit/s |
| \(V\) | Daily data volume | B/day |
| \(\bar I\) | Average current | mA |
| \(C_{\mathrm{bat}}\) | Usable battery capacity | mAh |
| \(H\) | Ideal battery life | h |
| \(B\) | Stored backlog | bytes |
| \(t_{\mathrm{drain}}\) | Time to clear the backlog | s |
| \(D\) | Deadband | mm |
| \(S\), \(Z\) | Quantization scale and zero point | real, integer |
| \(q\), \(r\) | Quantized integer and real value | integer, real |
| \(\lambda\) | Arrival rate | B/s or messages/s |
| \(\mu\) | Restored service rate. The backlog drains at \(\mu - \lambda\) | B/s |
| \(A\) | Availability | dimensionless |
| \(T_1,T_2,T_3,T_4\) | Local send, server arrival, server send and local arrival timestamps | s |
| \(\theta\), \(\delta\) | Server-minus-local clock offset and network round-trip delay | s |

## Verification register

| Claim taught | Source and location | Status |
| --- | --- | --- |
| Fog computing is a layered model of fog nodes between end devices and centralised services that minimises request–response time | NIST SP 500-325 §2.1 | Inspected |
| Fog nodes may be physical or virtual, such as gateways, switches, servers and cloudlets | NIST SP 500-325 §2.2 | Inspected |
| Six essential characteristics; node attributes autonomy, heterogeneity, hierarchical clustering, manageability, programmability | NIST SP 500-325 §§2.3, 2.5 | Inspected |
| SaaS, PaaS and IaaS service models; private, community, public and hybrid fog nodes | NIST SP 500-325 §§2.6–2.7 | Inspected |
| Mist computing uses microcomputers and microcontrollers and is optional | NIST SP 500-325 §2.9 | Inspected |
| NIST describes edge computing as the layer of end devices and their users; fog is hierarchical and multi-layer | NIST SP 500-325 Annex A | Inspected |
| Fog is not a mandatory layer, and the cloud is not required for a fog layer to serve devices | NIST SP 500-325 §2.1 | Inspected |
| Cloudlets: low latency and jitter, reduced ingress bandwidth for high-bandwidth sensors, privacy-policy enforcement, masking cloud outages | Satyanarayanan (2017) | Inspected |
| Constrained device classes C0 (≪10 KiB RAM, ≪100 KiB code), C1 (~10 KiB, ~100 KiB), C2 (~50 KiB, ~250 KiB) | RFC 7228 §3 Table 1 | Inspected |
| Energy classes E0 event-limited, E1 period-limited, E2 lifetime-limited, E9 no direct limit | RFC 7228 §4.2 Table 3 | Inspected |
| Power strategies P0 normally-off, P1 low-power, P9 always-on | RFC 7228 §4.3 Table 4 | Inspected |
| LoRaWAN uses unlicensed bands and a star-of-stars topology | LoRa Alliance, About LoRaWAN | Inspected |
| Affine quantization \(r = S(q - Z)\) with positive real scale and integer zero point representing real zero exactly | Jacob et al. (2018) §2.1 | Inspected |
| Static quantization calibrates activation ranges with calibration data; dynamic quantization computes them at run time | ONNX Runtime quantization guide | Inspected |
| LiteRT lists full integer quantization as 4× smaller with 3× or more speed-up on CPU, float16 as 2× smaller | LiteRT post-training quantization | Inspected |
| INT8 cuts FP32 weight storage about 4× and rarely cuts end-to-end latency 4× | MLSys Vol. I ch. 10 §§10.3.5, 10.6 | Inspected |
| CS2023 lists NPUs, machine learning accelerators and edge computing devices under heterogeneous architectures | CS2023 AR-Heterogeneity | Inspected |
| SQLite WAL appends changes to a separate file, checkpoints move them back, readers and one writer run concurrently, and synchronous=NORMAL in WAL mode may lose the latest transactions on power loss | SQLite WAL §§2–2.3 | Inspected |
| NTP offset \(\theta = \tfrac12[(T_2 - T_1) + (T_3 - T_4)]\) and delay \(\delta = (T_4 - T_1) - (T_3 - T_2)\) | RFC 5905 §8 | Inspected |
| A hybrid logical clock keeps happens-before order and stays within a bounded distance of physical time | Kulkarni et al. (2014) problem statement | Inspected |
| Device shadows separate desired, reported and delta state; devices write reported and applications write desired; versions increase per update | AWS IoT Device Shadow service | Inspected |
| IoT Edge hub stores upstream messages while offline and delivers them in stored order; default message time to live 7,200 s | Azure IoT Edge offline capabilities | Inspected |
| Six baseline device capabilities: identification, configuration, data protection, logical access to interfaces, software update, cybersecurity state awareness | NIST IR 8259A §3 | Inspected |
| IDevID is a vendor-installed X.509 identity; a voucher signed by the MASA names the registrar the pledge should trust | RFC 8995 §§1.2, 2.2–2.3 | Inspected |
| BRSKI targets Class 2 or larger devices on non-challenged networks | RFC 8995 §1.3.2 | Inspected |
| Attester, Verifier and Relying Party roles; Evidence and Attestation Results | RFC 9334 §4 | Inspected |
| Firmware images must be authenticated and integrity protected; the manifest carries protected metadata | RFC 9019 §§1–2.1 | Inspected |
| Thing lifecycle: manufactured, installed, commissioned, running, updated, reconfigured, replaced, re-owned, decommissioned | RFC 8576 §2 | Inspected |
| Firmware resiliency: protection, detection and recovery | NIST SP 800-193 abstract, §§3.6.3–3.6.4 and 4.4.1 | Inspected |
| OPC UA PubSub maps to UDP, Ethernet and MQTT transports | OPC UA Part 14 §7.3 contents | Inspected |
| ISA/IEC 62443-3-2 assigns zones and conduits and target security levels | ISA 62443 series overview | Inspected |
| MQTT QoS levels apply per hop; CoAP confirmable retransmission defaults | MQTT 5.0 §4.3; RFC 7252 §4.8 | Inspected for Messaging |
| CoAP Observe registers interest with a GET option and returns later notifications | RFC 7641 §§3.1 and 4.1 | Inspected |
| Fouling and calibration drift have separate field checks and correction records | USGS Techniques and Methods 1–D3, pp. 12–16 and 25–31 | Inspected |
| A CRDT can be modified at any replica without coordination, and replicas that received the same updates reach the same state | Preguiça et al. (2018), Definition | Inspected |
| State-based merge computes the join of a semilattice; operations inflate the state | Preguiça et al. (2018), Synchronization model | Inspected |
| A counter counts increments and decrements, which commute | Preguiça et al. (2018), Concurrency semantics | Inspected. The per-replica counter layout is taught as an implementation and checked by the lab test |
| Add-wins set keeps an element when an add and a remove are concurrent | Preguiça et al. (2018), Set | Inspected |
| A multi-value register keeps all concurrent values; a last-writer-wins register keeps one by a total order such as a hybrid logical clock | Preguiça et al. (2018), Register | Inspected |
| Fog and edge textbook chapter list | Buyya and Srirama (2019), contents | Inspected |

## Common misconceptions addressed

| Misconception | Lesson that corrects it |
| --- | --- |
| Edge always means lower latency | `latency-budgets` shows a fast link and a slow gateway reversing the result |
| Fog and edge are the same thing | `cloud-fog-edge-models` gives NIST's distinction and how vendors use the words |
| A gateway can buffer forever | `store-and-forward` shows the fill time and loss policy |
| Mean aggregation preserves extremes | `filtering-and-aggregation` shows the peak disappearing and the max field keeping it |
| Quantization to INT8 makes inference four times faster | `quantization` and `hardware-acceleration` separate storage from latency |
| A model probability is an observation | `observations-estimates-decisions` |
| Last-writer-wins is safe with synchronised clocks | `conflict-resolution` shows lost counter increments even without skew |
| Eventual consistency means data eventually becomes correct | `eventual-consistency` separates convergence from correctness |
| A shared fleet password is acceptable on isolated networks | `trust-orientation` and `device-identity` |
| A signed update is a safe update | `firmware-updates` adds rollback protection, A/B slots and staged rollout |
| Green dashboards mean healthy devices | `edge-observability` shows staleness hiding silence |
| Edge is always cheaper because bandwidth is expensive | `edge-economics` includes site visits and hardware amortisation |

## Future candidates

- Telecom multi-access edge computing deployment and application programming interfaces, which belong with a future mobile networks course.
- Federated learning and on-device training, which need an evaluation background the course does not assume.
- Time-sensitive networking and deterministic Ethernet, which belong with Industrial control or Computer Networking.
- Energy harvesting circuit design, which belongs with Electrical Engineering or Renewable Energy.

## Excluded topics

- Exploitation of device vulnerabilities, because detailed procedures give uplift toward harm. The course teaches defensive design and links Secure Software Engineering for defensive verification.
- Vendor pricing and benchmark league tables, because they change quickly. Economics uses synthetic, labelled prices.

## Review record

| Date | Reviewer | Scope | Findings and disposition |
| --- | --- | --- | --- |
| 11 December 2026 | Claude Opus 5.5 (author) | Plan, source register, witnesses and verification register | Initial plan committed before authoring. |
| 11 December 2026 | Independent Batch 16 model reviewer | Recovered analytical models and reference witnesses | EC-1 applied across placement, the interactive lab and tests. EC-2 now shows the retained interval by class and plots reconnect beyond 48 h. EC-3 models sleep, sensing, transmit and receive as mutually exclusive states. EC-4 separates the add-wins result from physical evidence, records the tie break and corrects the edit count. EC-5 includes the requested staged OTA lab and witnesses. |
| 11 December 2026 | Codex implementation pass | All 46 lessons, 36 worked examples and knowledge checks, 10 reviews, capstone, 12 figures, eight lab kinds and course references | Checked lesson order, plain-English explanation of decisions, source and model assumptions, practice keys, route IDs, figure anchors, unit conversions and lazy boundaries. Clarified the trigger’s time origin and the source and scope of calibration, deadband and CoAP claims. |
| 11 December 2026 | Gemini 4 Neon (independent review) | All 46 lessons, 185 worked and scored items, 12 figures, eight labs, references and pure models | Full-course report at `4ba1b03c` (`docs/batch-16/reviews/edge-computing.md`). Findings EC-R1–EC-R9 addressed below. |
| 23 December 2026 | Gemini 4 Neon (independent design review) | Rendered figures and labs, lesson text | Linked the sampler decision to both readings, separated stuck from late jobs, hid the health diagnosis until it is asked for. Added `sensor-siting`, `memory-peak`, `late-joiner` and `mode-changes`. See the [domain review](computer-systems-visual-review.md). |
| Pending | Human subject-matter expert | Whole course | Not yet requested. |

### Integration handoff

The course is registered with its four overview preparation links. This follow-up is confined to course content, figures, lab models and their focused tests.

- EC-3 now weights sleep current by the remaining time, rejects duty cycles that exceed the available time and uses 365.25 days per year for both capacity and endurance projections.
- EC-4 validates the strategy and selects observed offset evidence from replayed provenance. Add-wins flags preserve the seven edits’ relevant assertions for review. They describe the merged record and can differ from conditions at the sensor.
- EC-5 covers saturated queues, zero-size payloads, degenerate quantization inputs, undefined availability and unknown inference devices. The lesson controls use bounded inputs and the fixed quantization vector. The latency controls use load below one. If a fixture supplies full utilisation, the lab shows that the modelled mean is unavailable and omits the cloud series.

### Full-course review follow-up

| Finding | Disposition |
| --- | --- |
| EC-R1 | The branch already taught mutually exclusive states. Matched the worked values and lab readout to four decimal places and clarified the sleep contribution. |
| EC-R2 | Every practice lesson now has a separate observable learning outcome. |
| EC-R3 | The voucher returns through the registrar, desired and reported state feed a comparison independently, and reviewed data returns to training and approval. Shortened labels and guarded unmatched figure and lab keys. |
| EC-R4 | Revised distractors and varied key positions for the scored items. Preserved identifiers and incremented the assessment revisions. |
| EC-R5 | Added inspected stream, model serving, accelerator, recovery and cost references. Kept the fog textbook contents as further reading. CS2023 does list sensors as SPD-Embedded 9. The lesson and map now cite that item and its related hardware topic. |
| EC-R6 | Rejected invalid budget and rollout inputs and covered zero load and saturated links. Rates and operating limits remain synthetic classroom settings. |
| EC-R7 | Matched transmission, drain and clock notation across lessons and the reference card. Verified the preparation links against the published catalog. |
| EC-R8 | Put class retention intervals and simultaneous continuity and deadline states above the detail tables. Added visual comparisons for traffic, energy, flash writes and merged counts. The recovery lab still models continuous byte rates and shows one retained interval per class. |
| EC-R9 | Defined first-use terms in the lessons and clarified abbreviations in the review questions and examples. |

#### Maintainability review

Reviewed the integrated course and compared all group, unit, lesson, assessment and question identifiers against `46040616`. The existing lazy entry points and shared lab interfaces are intact. The focused tests cover 46 lesson routes, 47 assessments, 36 distinct outcomes, 12 figure placements, eight lab kinds, linked refreshers and invalid model inputs. Checked assessment revision 2 with both old and current guest score data.

#### Desktop acceptance

Playwright 1.65.2 with Chromium at 1,280 × 760–800 CSS px in Field Paper and Blueprint Dark. Checked every lesson, all 12 figures and label bounds, keyboard expansion and focus return, glossary, scoring, saved completion and the reference and sources pages. Exercised retention, outage placement and the revised budget and merge readouts.

#### Mobile acceptance

Chromium at 320 × 760–800 CSS px in both themes and 375 × 800 in Field Paper. Used touch emulation for diagram expansion, zoom and outage controls. Checked all figures, lab controls and reference and sources routes for document overflow.

#### Adversarial UI testing

The 11 Batch 16 Chromium cases for this course passed on an isolated port. At 320 and 1,280 CSS px with 200% text and reduced motion in both themes, exercised slider endpoints, select choices, checkboxes and reset. Targeted checks distinguished all three retention policies, tested zero storage and zero outage duration, and confirmed that the gateway trigger both continues and misses its deadline during an outage.

The existing lazy-load recovery fixture expects a “Next lesson” link on the last lesson of a unit. The app shows “Take unit assessment.” The same failure reproduces at `46040616`. An injected lab import failure at 320 and 1,280 CSS px confirmed the actual navigation, usable practice and persisted completion through reload once the lab was available again.

Type checking, production build, 14 focused Node tests and `git diff --check` passed. The full Node run passed 882 tests, with three PostgreSQL suites skipped because test database URLs were unset.
