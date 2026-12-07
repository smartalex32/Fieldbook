# Infrastructure & Cloud Architecture course plan

## Audience and scope

Fieldbook ID `infrastructure-cloud-architecture`, Infrastructure discipline, Applied entry level. The audience is STEM professionals who can read a simple system diagram, follow a file or web request and calculate rates and percentages. The course teaches the infrastructure decisions behind a workload, from a single physical server to owned, rented and mixed platforms. It uses international English and decimal SI data units unless stated otherwise. The course-agent review checkpoint defaults to proceeding through implementation. No cloud account, Kubernetes installation or Linux shell is required.

The fictional Alder Basin Observatory collects environmental sensor readings. Raw coordinates stay inside the observatory's approved facilities. Only approved derived tiles may use public cloud workers. The case begins on one server, adds site storage and segmented networks, then evaluates burst processing, site loss and disconnected operations. Preparation links are optional and point directly to Linux & Operating Systems, Containerization, Computer Networking, Distributed Systems, High Performance Computing, Observability & Reliability Engineering and DevSecOps & CI/CD lessons.

Calibration used the Batch 8 report, the Observability & Reliability Engineering manifest, lessons and sources, and the four Radar models. Radar's first two lessons use three concepts and two questions each, introducing sensing and round-trip delay through lab contrasts. Pulse echo uses four concepts and four questions, with a width, separation and repetition-rate lab. The phasor lesson uses three concepts and three questions to connect quadrature, samples and spectra, with no lab prompt. Apply the same progression from a visible workload to quantified decisions.

## Sources and inspection

Public material inspected 7 December 2026. NIST Special Publications 800-145 and 800-146 provide the neutral cloud curriculum. The independently authored Google Cloud Well-Architected Framework provides the second body of knowledge. SNIA and Uptime Institute independently establish storage and facilities coverage. These provider materials describe service-specific behaviour. The course uses synthetic rates, workloads, costs and recovery timings.

| Reference | Inspection and lesson use |
| --- | --- |
| Peter Mell and Timothy Grance, NIST SP 800-145, *The NIST Definition of Cloud Computing* (2011), [full text](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf) | Inspected the five characteristics and service/deployment models. |
| Lee Badger, Tim Grance, Robert Patt-Corner and Jeff Voas, NIST SP 800-146, *Cloud Computing Synopsis and Recommendations* (2012), [full text](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-146.pdf) | Inspected the contents and scoped chapters on roles, service models, risks and adoption. Historical service examples have been superseded by product documentation. |
| Google Cloud Architecture Center, [Google Cloud Well-Architected Framework](https://docs.cloud.google.com/architecture/framework) | Inspected the six pillars, perspectives and deployment archetypes. |
| Storage Networking Industry Association (SNIA), Ethernet Storage Forum, [File vs. Block vs. Object Storage](https://www.snia.org/sites/default/files/ESF/SNIA-Block-File-Object-Storage-Webcast-Final.pdf) (2018) | Inspected access paths, interface and workload comparisons. Historical protocol speed tables are outside the examples. |
| Uptime Institute, [Tier Classification System](https://uptimeinstitute.com/tiers) | Inspected the public classifications for redundancy, concurrent maintainability and fault tolerance. Certification criteria remain outside scope. |
| Karen Scarfone, Murugiah Souppaya and Paul Hoffman, NIST SP 800-125, [Guide to Security for Full Virtualization Technologies](https://csrc.nist.gov/pubs/sp/800/125/final) (2011) | Inspected the summary and boundary of full virtualisation. |
| Amazon Web Services, [Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html), [Plan for disaster recovery](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13.html), [Compare VPC security features](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security.html) and [AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) | Inspected reliability, recovery, VPC controls and event compute guidance. |
| Microsoft, [Azure Well-Architected Framework](https://learn.microsoft.com/en-us/azure/well-architected/), [Regions and availability zones](https://learn.microsoft.com/en-us/azure/well-architected/design-guides/regions-availability-zones), [Network security groups](https://learn.microsoft.com/en-us/azure/virtual-network/network-security-groups-overview) and [Azure Functions](https://learn.microsoft.com/en-us/azure/azure-functions/functions-overview) | Inspected reliability boundaries, rule applicability and event-driven execution. |
| Google Cloud, [Virtual Private Cloud](https://docs.cloud.google.com/vpc/docs/vpc), [Cloud Run](https://docs.cloud.google.com/run/docs/overview/what-is-cloud-run), [IAM overview](https://docs.cloud.google.com/iam/docs/overview) and [Data residency](https://docs.cloud.google.com/assured-workloads/docs/data-residency) | Inspected network and subnet scope, managed compute, resource access and location controls. |
| Kubernetes documentation, [Components](https://kubernetes.io/docs/concepts/overview/components/), [Services](https://kubernetes.io/docs/concepts/services-networking/service/), [Topology spread constraints](https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/) and [Horizontal Pod Autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/) | Inspected control and data planes, discovery, placement and feedback scaling. The exercise uses a simplified worker model. |
| Podman contributors, [podman(1)](https://docs.podman.io/en/latest/markdown/podman.1.html) | Inspected rootless operation, daemonless execution and systemd integration. |
| HashiCorp, [What is Terraform?](https://developer.hashicorp.com/terraform/intro) | Inspected desired state, plan, apply and state. |
| Remzi H. Arpaci-Dusseau and Andrea C. Arpaci-Dusseau, [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/), version 1.10 | Inspected the public chapter index for processor, memory and I/O coverage. |
| NIST SP 800-34 Rev. 1, [Contingency Planning Guide for Federal Information Systems](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final) | Inspected the public guidance for contingency planning. |
| OpenTelemetry contributors, [Signals](https://opentelemetry.io/docs/concepts/signals/) | Inspected the taxonomy of emitted telemetry. |
| SchedMD, [Slurm Overview](https://slurm.schedmd.com/overview.html) | Inspected the resource scheduling overview. |
| AWS, [Regions](https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html), [IAM roles](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html), [EBS volume types](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html), [S3 lifecycle](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html) | Checked supplementary placement, identity and data-lifecycle references. |
| Microsoft, [Managed identities for Azure resources](https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview) | Checked the workload identity boundary. |

## Coverage map

| Body and topic | Destination |
| --- | --- |
| NIST 800-145 characteristics and service/deployment models, 800-146 §§1–2 introduction and definition | `cloud-service-models`; `elastic-compute` |
| NIST 800-146 §3 commercial terms of service and §4 general cloud environments | `cloud-service-models`; `regions-zones`; `restricted-and-hybrid` |
| NIST 800-146 §§5–6 software and platform services | `cloud-service-models`; `elastic-compute` |
| NIST 800-146 §7 infrastructure services, guest control, storage and portability | `virtualisation-and-placement`; `storage-interfaces`; `cloud-network-topology`; `infrastructure-as-code` |
| NIST 800-146 §8 performance, offline synchronisation, reliability, economics, agreements, jurisdiction and security | `storage-performance`; `ha-and-failure-domains`; `recovery-objectives`; `cost-and-utilisation`; `restricted-and-hybrid`; `delivery-and-identity`. Safety-critical qualification and service-contract law are deferred. |
| NIST 800-146 §9 general recommendations and Appendix D references | `architecture-decision`; course Sources. Other appendices supply terms and acronyms. |
| Google Cloud framework core principles for system design and documentation and its operational excellence pillar | `delivery-environments`; `observe-and-size`; `architecture-decision` |
| Google security, privacy and compliance pillar | `delivery-and-identity`; `restricted-and-hybrid` |
| Google reliability pillar | `regions-zones`; `ha-and-failure-domains`; `recovery-objectives` |
| Google cost and performance pillars | `servers-and-bottlenecks`; `storage-performance`; `elastic-compute`; `observe-and-size`; `cost-and-utilisation` |
| Google sustainability pillar and deployment archetypes | `data-centre-dependencies`; `cost-and-utilisation`; `restricted-and-hybrid` |
| Google cross-pillar perspectives | AI/ML in `specialised-compute`; sector-specific financial services guidance deferred. |
| Uptime Institute facility topology, NIST 800-125 hardware abstraction | `data-centre-dependencies`; `virtualisation-and-placement` |
| SNIA block, file, object organisation, access and use cases | `storage-interfaces`; `storage-performance`; `durable-data-lifecycle` |
| Kubernetes components, Services, placement, scaling; Podman rootless | `containers-and-orchestration`; `delivery-environments`; `elastic-compute`; `restricted-and-hybrid` |

## Prerequisite-first sequence

After the opening reading, each lesson includes a worked application, a revealable transfer exercise and a scored check. Two scored items per unit combine ideas from the unit. A three-item capstone accompanies an architecture artefact with four review criteria. Allow four minutes for each introduction, 13 minutes per application lesson, six minutes per unit review and 45 minutes for the project (388 minutes total). See the [lesson concept map](batch-09/lesson-flow.md#infrastructure--cloud-architecture) for guidance on when each preparation skill is needed.

| Group and unit | Lesson ID and outcome | Earlier lesson prerequisites | Planned media |
| --- | --- | --- | --- |
| Foundations · Host and site | `host-and-site-introduction` — Where does a workload run? | Entry preparation | — |
| | `servers-and-bottlenecks` — locate CPU, memory, device and network limits | `host-and-site-introduction` | Server path figure |
| | `data-centre-dependencies` — trace shared rack, power, cooling and network dependencies | `servers-and-bottlenecks` | Site paths figure |
| | `virtualisation-and-placement` — place virtual machines on hosts with isolation and reserve | `servers-and-bottlenecks`, `data-centre-dependencies` | Host stack figure |
| Foundations · Data infrastructure | `data-infrastructure-introduction` — Trace a reading from a write to a restore | `servers-and-bottlenecks` | — |
| | `storage-interfaces` — choose an interface and attachment model | `servers-and-bottlenecks`, `data-infrastructure-introduction` | Storage interface figure |
| | `storage-performance` — estimate throughput and identify a bottleneck | `storage-interfaces` | Storage trade-off lab |
| | `durable-data-lifecycle` — retain, protect and prove a restore | `storage-interfaces`, `storage-performance` | Data protection figure |
| Cloud & deployment · Service and traffic design | `service-and-traffic-introduction` — Who runs the service and where does traffic go? | `virtualisation-and-placement`, `storage-interfaces` | — |
| | `cloud-service-models` — compare service and deployment responsibilities | `virtualisation-and-placement`, `storage-interfaces`, `service-and-traffic-introduction` | — |
| | `regions-zones` — choose placement by failure and location boundaries | `cloud-service-models`, `data-centre-dependencies` | — |
| | `cloud-network-topology` — trace reachability and delivery across network layers | `regions-zones`, `virtualisation-and-placement` | Topology lab |
| | `delivery-and-identity` — separate application traffic, workload identity and administrative access | `cloud-network-topology` | — |
| Cloud & deployment · Deploy and scale | `deploy-and-scale-introduction` — How do more workers start serving jobs? | `cloud-service-models`, `delivery-and-identity` | — |
| | `elastic-compute` — size elastic workers and decide what belongs in functions | `cloud-service-models`, `delivery-and-identity`, `deploy-and-scale-introduction` | Capacity lab |
| | `infrastructure-as-code` — review the lifecycle of a repeatable infrastructure change | `cloud-service-models`, `delivery-and-identity` | — |
| | `containers-and-orchestration` — place and discover a workload using a cluster | `virtualisation-and-placement`, `elastic-compute`, `infrastructure-as-code` | Cluster paths figure |
| | `delivery-environments` — promote an immutable artefact across isolated environments | `containers-and-orchestration`, `delivery-and-identity` | — |
| Operational architecture · Reliable operation | `reliable-operation-introduction` — What must still work after a failure? | `regions-zones`, `elastic-compute` | — |
| | `ha-and-failure-domains` — size surviving capacity and recognise common-mode dependencies | `regions-zones`, `elastic-compute`, `reliable-operation-introduction` | — |
| | `recovery-objectives` — screen recovery paths against time and data objectives | `ha-and-failure-domains`, `durable-data-lifecycle` | Recovery lab |
| | `observe-and-size` — gather evidence for deployment capacity and failure assumptions | `elastic-compute`, `recovery-objectives` | — |
| Operational architecture · Location and economics | `location-and-economics-introduction` — What changes when a job runs somewhere else? | `observe-and-size`, `storage-performance` | — |
| | `cost-and-utilisation` — compare matched monthly cost and sensitivity | `observe-and-size`, `storage-performance`, `location-and-economics-introduction` | Cost lab |
| | `specialised-compute` — match local and cloud hardware to scientific jobs and AI inference | `observe-and-size`, `cost-and-utilisation` | — |
| | `restricted-and-hybrid` — trace permitted data and disconnected dependencies | `specialised-compute`, `delivery-environments`, `recovery-objectives` | Hybrid boundaries figure |
| Operational architecture · Architecture study | `architecture-study-introduction` — How do you compare deployment alternatives? | `restricted-and-hybrid`, `cost-and-utilisation`, `recovery-objectives` | — |
| | `architecture-decision` — justify an Alder Basin design against competing candidates | `restricted-and-hybrid`, `cost-and-utilisation`, `recovery-objectives`, `architecture-study-introduction` | — |

## Labs and independent verification

The models are deterministic and deliberately small. Each uses native controls, written outputs and local reset. The visual topology is paired with a labelled path and status for each hop. Numerical outputs can be read independently of colour. Inputs use decimal GB, MB and kB (1,000-based), Gbit/s for line rates, minutes for recovery, seconds for startup, and fictional credits (cr) for cost.

| Lab | Controls and model | Independent benchmark and limits |
| --- | --- | --- |
| Trace an archive request | Four binary controls for application route, service ingress rule, DNS and archive read permission. The client follows DNS → load balancer → route → network rule → app → archive authorisation. Assume working front end, healthy target, permitted return path and a cache miss. | All controls on reaches the archive. Disable one control at a time and identify the first failure. Toggle multiple controls to check ordering. Cloud products impose additional routes, filters and policies. |
| Compare storage bottlenecks | Choose local block, shared file or remote object fixture, vary transfer size and mean in-flight operations. Estimate an upper bound as the minimum of fixture operation rate, concurrency divided by service time and byte path cap divided by operation size. | Local block with 1 ms service time, 1 in flight and 4 kB per operation gives 1,000 ops/s and 4 MB/s. At 8 in flight and 64 kB, a 400 MB/s path caps the result at 6,250 ops/s. Check exact ties, small requests and large requests. Interface names do not determine measured performance. |
| Plan elastic worker capacity | Adjust offered jobs/s, startup delay and a replica ceiling. Start with two 50 jobs/s workers and size the target at 70% utilisation. During queue clearance the model uses full service capacity per ready worker. | 140 jobs/s and 30 s gives four workers, 1,200 queued jobs and 20 s to drain. At a two-worker ceiling the queue grows. At equilibrium with an empty queue, drain time is zero. Capacity appears all at once after the delay. |
| Screen a site-loss plan | Switch between routine operation, one pool lost and site lost. Vary backup interval, transfer rate and deployed pools. Two live pools have 60 requests/s each, and demand is 90 requests/s. Site restore covers 120 GB, with 45 min for fixed steps including detection, setup and validation, plus 5 min copy lag for recovery-point age. Objectives are 90 min and 30 min. | At 1.2 Gbit/s, transfer takes 800 s, giving 58.33 min elapsed. A 20 min interval gives 25 min worst-case data age. One pool leaves a 30 requests/s shortfall. A zero link makes restore time unavailable. Test exact objective equality and each objective failing independently. |
| Compare cost at matched scope | Vary burst duration and billable transfer. Four slots cover the baseline for 720 h, and eight more cover the peak. Hybrid covers four of the eight burst slots locally and rents four. The owned 12-slot candidate costs 2,500 cr. Cloud compute costs 0.40 cr/slot-h and cloud-only fixed services cost 240 cr. Hybrid uses 1,800 cr for the owned sites and 100 cr for fixed cloud services. Apply 0.08 cr/GB to a common billable bundle. | At 60 h and 2,000 GB the costs are 2,500 / 1,744 / 2,156 cr for owned / cloud / hybrid. At zero burst and transfer the cloud and hybrid totals are 1,392 and 1,900 cr. The hybrid ties owned at 6,300 GB with a 60 h burst. |

The capstone compares a 12-slot owned expansion, a cloud-only processing design, and an eight-slot owned site plus four rented burst slots. Hybrid can serve four raw and four tile slots locally when the WAN fails. The other tile jobs remain queued. Learners also screen inter-site recovery, copy age and outage capacity. Deliver a labelled placement and data-flow diagram, a capacity ledger, a contingency test and an architecture decision record. A matched cost comparison ranks candidates that pass mandatory constraints.

## Notation and pitfalls

Use throughput (MB/s), operations per second (IOPS), request size (kB/operation), mean service time (ms/operation) and concurrency (in-flight operations). The equation sheet uses B for storage byte rate, q for operation rate, b for request size, n for worker count, λ for arrival rate, ρ for target fraction, μ for service rate per worker, D for volume in GB, v for link rate and t for transfer time. In the cost ledger C is total cost, F is fixed cost, h is allocated slot-hours, r is compute price per slot-hour and p is transfer price per GB.

Keep a desired replica count distinct from a quota-clamped deployed target and the measured ready count. Separate demand (jobs/s), backlog (jobs) and clearance time (s). Treat recovery time objective and recovery point objective as requirements and calculate estimates separately. Place independent dependencies in the failure model explicitly. Verify application-level restoration with a known result. Separate storage interface, attachment topology and protection policy. Compare billed bytes on named paths, calendar periods and comparable service boundaries. Capacity, availability, data residency and cost claims require provider and environment evidence before use in production.

## Verification and handoff

Check manifest order, stable IDs, direct preparation links, figure/lab references, question keys and numeric boundaries. Independently work the lab benchmarks and capstone arithmetic, including offsets for detection, restore and validation. Check for unexpected throughput units, unbounded queues, missing next hops, shared dependencies and positive costs for idle reserved resources.

For integrated validation, confirm direct routes and normal learner navigation, references and Sources, completion/assessment persistence, and lab reset. Exercise desktop pointer/keyboard and mobile touch, 320 px and representative desktop layouts in both themes, enlarged text and input endpoints. Check overflow, focus, status updates, unavailable results and state recovery. Run Node, type checking, production build and applicable Playwright tests. Record the integrated evidence with the publishing change.

### Course implementation evidence

- **Maintainability review.** Checked the course manifest against the planned order, media, prerequisite routes, source inventory and assessment keys. The pure lab calculations are separate from the lazy React controls. An exact-rational replay reproduced the storage limits, queue clearance, recovery estimates, cost tie and offline buffer. Seven focused Node tests passed, along with the PostgreSQL-backed repository suite, type checking and production compilation.
- **Desktop acceptance.** A temporary production bundle loaded the course through the normal Fieldbook entry and domain route. Chromium at 1280 px in both themes exercised every lesson, figure and lab. Keyboard and pointer checks covered glossary and figure focus return, revealable practice, a failed and retried unit assessment, capstone scoring, completion and score persistence, a direct refresher link, Reference and Sources.
- **Mobile acceptance.** Chromium at 320 px exercised the same learner flow in both themes. Chromium Pixel 7 and WebKit iPhone 13 emulation exercised topology and cost controls and reset by touch in both themes.
- **Adversarial UI testing.** Across 84 lesson views, 72 keyboard boundary checks and eight touch checks, the tested layouts stayed within the viewport and generated valid readouts. Scenarios included a blocked route and denied archive access, a capped worker pool, a zero-rate restore link and maximum transfer. The labs also fit at 150% root text scale at 320 and 1280 px in both themes.

The temporary bundle injected the course definition at build time. Publishing still requires normal catalog registration, generation of the site search index and the integration branch’s compatibility checks. Lab evidence comes from synthetic fixtures. Provider deployments, physical restore drills and real billing remain deployment-specific validation.

## Future candidates

Storage protocol design, facilities certification and electrical engineering, scheduling internals, vendor product certification, financial-sector architecture and legal compliance analysis require separate specialist treatment. Advanced orchestration implementation belongs in Kubernetes & Orchestration. Provider product availability, pricing and quotas are version- and region-sensitive and belong in deployment-specific validation.

## Excluded topics

Hypervisor escape techniques and offensive network activity.
