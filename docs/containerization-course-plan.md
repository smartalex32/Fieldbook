# Containerization course plan

## Audience and scope

Curious adults with secondary-school algebra can start without Linux, networking, cloud, or programming knowledge. Later lessons reach early-practitioner depth. A small document preview service called Pages recurs from local build to production. It eventually gains a background worker and durable data. Read the examples in order to learn the vocabulary, then use the capstone to choose a stack based on failure and ownership requirements.

The course ID is `containerization`. No sources were supplied. The core follows two independent technical books, cross-checked against Linux Foundation and CNCF syllabi, and extends into alternative runtimes, orchestration, managed platforms, and adjacent delivery workflows. The review checkpoint defaults to no. Use international English, seconds for time, requests per second for throughput, and explicitly labelled binary units where examples count storage. Numbers in exercises and simulations are constructed inputs. Kubernetes CPU examples use millicores (m), where 1,000 m = one CPU unit.

## Sources

The two book contents and the two supplementary syllabus outlines were consulted on 2026-12-02. Lesson references use the relevant standards and project documentation for technical details.

- **D.** Nigel Poulton, *Docker Deep Dive*, 3rd ed., Packt, 2024. Background, build and run, Compose, Swarm, networking, storage, security. [Table of contents](https://www.oreilly.com/library/view/docker-deep-dive/9781835884386/toc.xhtml)
- **K.** Brendan Burns, Joe Beda, Kelsey Hightower and Lachlan Evenson, *Kubernetes: Up and Running*, 3rd ed., O’Reilly Media, 2022. Cluster architecture, workload and service models, operations, governance, and organisation. [Table of contents](https://www.oreilly.com/library/view/kubernetes-up-and/9781098110192/)

- **L.** Linux Foundation Education, *Containers Fundamentals* (LFS253). Supplementary cross-check for single-host concepts and workflows. [Course syllabus](https://training.linuxfoundation.org/training/containers-fundamentals/)
- **C.** Cloud Native Computing Foundation and Linux Foundation, *Kubernetes and Cloud Native Associate* curriculum. Supplementary cross-check for cloud-native operations and delivery. [Curriculum domains](https://github.com/cncf/curriculum/blob/main/kcna/README.md#domains)

The Sources view lists the technical bibliography, including document titles, URLs, access date and the lessons each document supports. These are also linked in the corresponding lessons.

## Coverage map

Rows cover both books at chapter level and the supplementary syllabi at chapter or domain level. Subtopics are grouped by the mechanism taught. Front and back matter that describes the books is listed as editorial material.

| Topic | Reference | Destination |
| --- | --- | --- |
| Book orientation and workflow perspectives | D 0, 4; K preface, 1 | `what-is-a-container`, `running-and-debugging`, `delivery-pipeline` |
| Virtual machines, Linux and Windows execution, Docker, Kubernetes | D 1 | `what-is-a-container`, `kernel-isolation`, `cluster-control-loop` |
| Standards and container tooling | D 2, 5 | `runtime-stack`, `image-layers`, `registry-and-platforms` |
| Desktop, Linux and virtualised development environments | D 3 | `what-is-a-container`, `running-and-debugging`; per-OS setup deferred |
| Pull, image naming, digest, scan, layers, platform index, local cleanup | D 6 | `image-layers`, `registry-and-platforms`, `artifact-trust` |
| Start, inspect, attach, write, stop, restart, remove and debug | D 7; K 2 | `running-and-debugging`, `persistent-data`, `resource-controls` |
| Dockerfile, multi-stage and multi-platform builds, cache and builders | D 8; K 2 | `build-an-image`, `registry-and-platforms`, `build-options`; hosted builder setup deferred |
| Local multi-service definitions | D 9 | `compose-a-stack` |
| Swarm roles, services, secure setup and stack deploy | D 10–11 | `scheduler-alternatives`, `network-traffic`; cluster installation deferred |
| WebAssembly packaging and execution | D 1, 12 | `isolation-options`; toolchain walkthrough deferred |
| Single-host bridge, DNS and port mapping | D 13 | `network-traffic` |
| Overlay networking and cross-host packet paths | D 14 | `network-traffic`, `service-discovery` |
| Container writes and volumes | D 15; K 5, 16 | `persistent-data`, `stateful-workloads` |
| Kernel controls, Docker security, scanning, signing and secrets | D 16; K 19 | `kernel-isolation`, `workload-security`, `artifact-trust`, `config-and-secrets`; legacy trust tooling deferred |
| Reference terms, next steps and editorial back matter | D after 16; K after 22 | Glossary, capstone and Sources view |
| Immutable artefacts, declaration, decoupling, self-healing and scaling | K 1 | `cluster-control-loop`, `deployments-and-rollouts`, `scaling-and-capacity`, `choose-a-stack` |
| Managed and local clusters, client, proxy and DNS | K 3, appendix A | `cluster-control-loop`, `service-discovery`, `managed-platforms`; installation recipes deferred |
| Contexts, namespaces, object management, labels and debugging | K 4, 6 | `pods-and-probes`, `service-discovery`, `observe-and-debug` |
| Pod lifecycle, health, resources and volumes | K 5 | `pods-and-probes`, `resource-controls`, `scheduling`, `stateful-workloads` |
| Service discovery, endpoints and external services | K 7, 16 | `service-discovery`, `stateful-workloads` |
| Edge routing and load balancing | K 8 | `ingress-and-gateway` |
| Replica control, autoscaling and rollout | K 9–10 | `deployments-and-rollouts`, `scaling-and-capacity` |
| Node agents, run-to-completion work and schedules | K 11–12 | `jobs-and-node-agents` |
| Settings, credentials and private image pulls | K 13 | `config-and-secrets` |
| Roles, identities and bindings | K 14 | `workload-security`; role aggregation deferred |
| Service mesh, traffic controls and identity | K 15 | `service-mesh` |
| Claims, dynamic allocation, reliable singletons and replicated state | K 16 | `stateful-workloads`, `recovery-and-availability` |
| Extensions, custom resources, operators, API clients and watch | K 17–18 | `operators-and-gitops`; language-specific SDK tutorials deferred |
| Admission flow and policy | K 19–20 | `workload-security`, `artifact-trust`; Gatekeeper authoring deferred |
| Multiple clusters, geography and partitions | K 21 | `recovery-and-availability`, `choose-a-stack`; detailed federation deferred |
| Version control, templates, promotion and monitoring | K 22 | `delivery-pipeline`, `operators-and-gitops`, `observe-and-debug` |

| Course orientation and virtualisation | L 1–2 | `what-is-a-container`, `isolation-options` |
| Operating-system resource mechanisms | L 3 | `kernel-isolation`, `resource-controls`, `image-layers` |
| Standards, implementations and images | L 4–5 | `runtime-stack`, `image-layers`, `registry-and-platforms` |
| Operate and build containers | L 6–7 | `running-and-debugging`, `compose-a-stack`, `build-an-image`, `build-options` |
| Networking, storage and defensive controls | L 8–10 | `network-traffic`, `persistent-data`, `workload-security`, `artifact-trust` |
| Kubernetes fundamentals | C domain 1 | `what-is-a-container`, `cluster-control-loop`, `pods-and-probes`, `scheduling` |
| Container orchestration | C domain 2 | `service-discovery`, `stateful-workloads`, `workload-security`, `observe-and-debug` |
| Cloud-native application delivery | C domain 3 | `delivery-pipeline`, `deployments-and-rollouts`, `observe-and-debug` |
| Cloud-native architecture | C domain 4 | `observe-and-debug`, `operators-and-gitops`, `scheduler-alternatives`, `choose-a-stack`; project contributor workflows deferred |

## Outline

Each row gives the lesson ID, its main outcome, prerequisite IDs, and illustration. Earlier rows supply the required concepts. Plan roughly 10–15 minutes per lesson.

### Foundations — explain what happens on one host

| Unit | Lesson | Outcome | Prerequisites | Illustration |
| --- | --- | --- | --- | --- |
| Execution | `what-is-a-container` | Distinguish an image, a process and a virtual machine | Audience default | Figure |
| Execution | `kernel-isolation` | Trace what namespaces and control groups each control | `what-is-a-container` | Figure |
| Execution | `runtime-stack` | Follow a run request across the engine, manager and runtime | `kernel-isolation` | Figure |
| Execution | `running-and-debugging` | Inspect lifecycle and reason about process exit | `runtime-stack` | — |
| Artefacts | `image-layers` | Explain shared read-only layers and private writes | `running-and-debugging` | Figure |
| Artefacts | `build-an-image` | Read a Dockerfile and predict a cache miss | `image-layers` | Figure |
| Artefacts | `registry-and-platforms` | Select a digest and platform and estimate a pull | `image-layers` | Lab |
| Artefacts | `build-options` | Choose between recipe, convention, and language-first builds | `build-an-image`, `registry-and-platforms` | — |
| Local applications | `network-traffic` | Trace a peer or published-port connection | `kernel-isolation` | Figure |
| Local applications | `persistent-data` | Match a storage lifetime to the data | `image-layers` | Figure |
| Local applications | `compose-a-stack` | Assemble an app and database with explicit boundaries | `network-traffic`, `persistent-data`, `build-an-image` | Figure |

### Orchestration — run a workload across machines

| Unit | Lesson | Outcome | Prerequisites | Illustration |
| --- | --- | --- | --- | --- |
| Control and placement | `cluster-control-loop` | Trace a write from the API through controllers to a node | `runtime-stack`, `compose-a-stack` | Figure |
| Control and placement | `pods-and-probes` | Distinguish Pod lifecycle and health checks | `cluster-control-loop`, `running-and-debugging` | — |
| Control and placement | `resource-controls` | Explain requests, CPU throttling and memory limits | `pods-and-probes`, `kernel-isolation` | — |
| Control and placement | `scheduling` | Predict feasible placement using free capacity and constraints | `resource-controls` | Lab |
| Workloads | `deployments-and-rollouts` | Work out the availability and capacity costs of an update | `pods-and-probes`, `scheduling` | Lab |
| Workloads | `jobs-and-node-agents` | Choose a controller by completion and placement goal | `deployments-and-rollouts` | — |
| Workloads | `stateful-workloads` | Trace a claim and reason about recovery and replication | `persistent-data`, `deployments-and-rollouts` | Figure |
| Workloads | `config-and-secrets` | Set configuration and credentials with clear update semantics | `pods-and-probes`, `registry-and-platforms` | — |
| Traffic and capacity | `service-discovery` | Trace a request through discovery and a Service | `network-traffic`, `pods-and-probes`, `deployments-and-rollouts` | Figure |
| Traffic and capacity | `ingress-and-gateway` | Match the edge routing API with its implementation | `service-discovery` | Figure |
| Traffic and capacity | `scaling-and-capacity` | Estimate scale changes and identify which bottleneck matters | `resource-controls`, `scheduling`, `service-discovery` | — |

The Control and placement unit ends with **Check Pages placement and readiness** (`pages-placement-check`). It checks feasible scheduling, readiness and CPU limits using the Pages service from the local stack.

### Delivery and operations — ship and maintain the system

| Unit | Lesson | Outcome | Prerequisites | Illustration |
| --- | --- | --- | --- | --- |
| Delivery and trust | `delivery-pipeline` | Promote one artefact with environment-specific configuration | `registry-and-platforms`, `config-and-secrets`, `deployments-and-rollouts` | Figure |
| Delivery and trust | `artifact-trust` | Explain inventory, scanning, signing, provenance and admission | `delivery-pipeline` | Figure |
| Delivery and trust | `workload-security` | Choose runtime, API, admission and network controls | `artifact-trust`, `config-and-secrets`, `service-discovery`, `kernel-isolation` | — |
| Delivery and trust | `operators-and-gitops` | Distinguish package rendering, desired-state sync and domain controllers | `delivery-pipeline`, `cluster-control-loop`, `workload-security` | Figure |
| Running production | `observe-and-debug` | Narrow an incident by following events, metrics, logs and traces | `pods-and-probes`, `service-discovery`, `ingress-and-gateway` | — |
| Running production | `service-mesh` | Assess the cost and reach of service-to-service traffic controls | `ingress-and-gateway`, `observe-and-debug`, `workload-security` | Figure |
| Running production | `recovery-and-availability` | Separate replica availability from data recovery objectives | `stateful-workloads`, `observe-and-debug`, `scheduling` | — |

### Platform choices — match responsibility to the workload

| Unit | Lesson | Outcome | Prerequisites | Illustration |
| --- | --- | --- | --- | --- |
| Alternatives | `isolation-options` | Compare shared-kernel, sandboxed, guest-kernel and Wasm boundaries | `kernel-isolation`, `runtime-stack`, `workload-security` | Figure |
| Alternatives | `scheduler-alternatives` | Compare Compose, Swarm, Nomad, ECS and Kubernetes by operating model | `cluster-control-loop`, `jobs-and-node-agents`, `service-discovery` | — |
| Alternatives | `managed-platforms` | Compare managed clusters with managed container execution | `scheduler-alternatives`, `scaling-and-capacity` | — |
| Architecture | `choose-a-stack` | Choose and defend a platform for three variants of Pages | `managed-platforms`, `recovery-and-availability`, `artifact-trust` | — |

## Labs

- **Estimate a registry pull**. Change delivery rate and the number of cached layers in `registry-and-platforms`. Three layers have fixed compressed sizes. The estimate assumes sequential transfer at a steady effective rate and omits setup, retries and unpacking.
- **Place a Pod**. Change the Pod's CPU request and the required zone in `scheduling`. The model filters a fixed snapshot by zone and remaining CPU and memory. It omits priority, preemption, scoring and changing node state.
- **Budget a rolling update**. Change desired replicas, allowed unavailability, and spare slots in `deployments-and-rollouts`. The model compares update budgets with available slots and evaluates the first possible step. It assumes healthy old replicas, identical Pod footprints, integer bounds and no unrelated changes.

Equation quantities are defined in their lessons. Pull time is uncached compressed size divided by effective speed. The availability margin is ready replicas minus the minimum required number. Scaling uses the target-utilisation ratio before rounding up and applying real controller limits. In that equation, $N$ and $N_{next}$ count current and suggested replicas, while $U$ and $T$ denote observed and target utilisation in percent.

## Future candidates

- Per-OS and multi-node installation walkthroughs, hosted build setup, and full end-to-end Windows and WebAssembly projects. These depend on the learner's host and chosen platform.
- Vendor-specific setup for storage, service meshes and managed platforms. The course covers their boundaries and trade-offs.
- Legacy Docker trust tooling, advanced role aggregation, Gatekeeper constraint authoring, per-language Kubernetes API tutorials and cluster federation and project contributor workflows. These fit follow-on courses with a dedicated environment.

## Excluded topics

- Container escape exploitation.
- Cluster intrusion and vulnerability reproduction.
