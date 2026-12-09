# Kubernetes & Orchestration course plan

## Audience and scope

Stable ID `kubernetes-orchestration`. Applied Infrastructure & security course for STEM professionals who can distinguish an image from its running process, read an indented configuration file, trace a basic web request by name and port, and work with whole numbers, proportions and small tables. Kubernetes and cluster administration are new. The course follows the shared core of two independent bodies of material, then extends it into defensive deployment, evidence-driven recovery and constrained sites. Examples and traces are original and synthetic. The learner needs a browser and no live cluster, credentials or internet access from a cluster. Use international English and SI where applicable, with Kubernetes-native millicores, MiB and GiB for resource accounting. The review checkpoint is disabled by request. The final project is a design and rehearsal of a read-only regional specimen catalogue called Cedar.

## Preparation by stage

| Skill or concept | First use | Preparation |
| --- | --- | --- |
| Image versus container, read an indentation hierarchy | `from-container-to-cluster`, `read-api-objects` | Entry skill. Review Containerization `what-is-a-container`. The opening sketches object structure and `read-api-objects` teaches it. |
| Immutable image identity, registry, digest | `read-api-objects` | Containerization `registry-and-platforms`. The lesson explains a digest before the first manifest. |
| Trace a web request and distinguish failure domains | `trace-control-plane`, `follow-a-service` | Use Containerization `network-traffic` and Infrastructure & Cloud Architecture `cloud-network-topology` and `ha-and-failure-domains`. Refresh names, ports and boundaries in the access introduction. |
| Compare observed to desired and distinguish a Pod from a container | `reconcile-replicas` | `from-container-to-cluster`, `read-api-objects`, `trace-control-plane`. |
| Choose a workload controller and interpret readiness | `choose-workload`, `roll-a-deployment` | `reconcile-replicas` prepares the controller. `choose-workload` defines probes. Containerization `pods-and-probes` is optional further preparation. |
| Convert millicores, binary memory units and apply two independent budgets | `requests-and-limits`, `schedule-a-pod` | `why-work-waits`, then the `budget-resources` bridge before placement. |
| Follow ownership of stored data across replacement | `bind-persistent-data` | Infrastructure & Cloud Architecture `durable-data-lifecycle` prepares the storage model. Refresh lifetime in `stable-addresses-and-data`. |
| Trace source-to-destination and least privilege | `isolate-pod-traffic` | `follow-a-service`, `who-can-change-what`, `authorise-identities`. |
| Tell an image user from a host identity | `run-with-less-privilege` | Containerization `kernel-isolation` prepares the host boundary. Teach the user mapping before applying policy. |
| Compare a versioned configuration change and live state | `package-a-release`, `reconcile-from-git` | `who-owns-desired-state` introduces ownership. Refresh Infrastructure & Cloud Architecture `infrastructure-as-code` in overview. |
| Separate event, hypothesis and verification. Compare recovery time and data loss | `read-cluster-evidence`, `recover-a-release`, `operate-a-restricted-site` | `when-the-dashboard-turns-red` introduces diagnosis. Review Infrastructure & Cloud Architecture `recovery-objectives` and `restricted-and-hybrid`. |

The first two proposed overview links are Containerization `what-is-a-container` and `registry-and-platforms`. Follow those with Infrastructure & Cloud Architecture `cloud-network-topology`, `ha-and-failure-domains`, `infrastructure-as-code` and `recovery-objectives`, in that order. The remaining published links are stage-level refreshers. The proposed links are acyclic in the current registry.

## Sources

Accessed 9 December 2026. The textbook's publisher table of contents and the CNCF PDF's actual domain and objective outline were read for scope. The public table of contents identifies chapter sections. Access to the publisher contents, OpenGitOps and Argo CD was through the web reader. The CNCF PDF was downloaded and page 2 was extracted locally. Project documentation supplies the lesson claims. The Kubernetes references use upstream v1.37 documentation at access time. The initial v1.37 website snapshot pins Pod user namespace requirements and version skew. Controller references use the v1.37.0 sources. Helm chart and release references use the v3 documentation, displayed as v3.22.1 when consulted. Gateway roles were checked against the API overview and the v1.5.1 standard bundle. API examples identify their API group/version independently of the server release.

- Burns, Brendan, Joe Beda, Kelsey Hightower and Lachlan Evenson. *Kubernetes: Up and Running*, 3rd ed. O’Reilly Media, August 2022, ISBN 9781098110192. [Publisher contents, chapters 1–22 and Appendix A](https://www.oreilly.com/library/view/kubernetes-up-and/9781098110192/).
- Cloud Native Computing Foundation. *Certified Kubernetes Administrator (CKA) Exam Curriculum*, v1.37, p. 2. [Official curriculum PDF](https://raw.githubusercontent.com/cncf/curriculum/master/CKA_Curriculum_v1.37.pdf). Compared at objective level. Exam weights give context and are separate from this course's scoring.
- Kubernetes authors. [Kubernetes Components, Control plane and Node components](https://kubernetes.io/docs/concepts/overview/components/), [Controllers, Desired versus current state and Control via API server](https://kubernetes.io/docs/concepts/architecture/controller/), [Objects in Kubernetes, Object spec and status and Required fields](https://kubernetes.io/docs/concepts/overview/working-with-objects/), [Labels and Selectors, Label selectors](https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/#label-selectors), [Declarative Management, Overview and how apply calculates differences](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/declarative-config/). Control path, object lifecycle and matching.
- Kubernetes authors. [Workload Management, workload resources](https://kubernetes.io/docs/concepts/workloads/controllers/), [Pod Lifecycle, Pod phase and Container probes](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/), [Owners and Dependents, Owner references](https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/), [Deployments, Updating a Deployment, Strategy, Min Ready Seconds and Failed Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [Deployment v1 API, DeploymentSpec and DeploymentStatus](https://kubernetes.io/docs/reference/kubernetes-api/apps/deployment-v1/). Controller selection, probes, rollout arithmetic and observed conditions. [Kubernetes v1.37.0 old ReplicaSet scale-down](https://github.com/kubernetes/kubernetes/blob/v1.37.0/pkg/controller/deployment/rolling.go#L70-L149) supports the relaxed-budget contrast.
- Kubernetes authors. [Resource Management for Pods and Containers, Requests and limits, Resource units and How Pods with resource requests are scheduled](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/), [Reserve Compute Resources, Node Allocatable](https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/#node-allocatable), [Kubernetes Scheduler, kube-scheduler](https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/), [Assigning Pods to Nodes, nodeSelector and Affinity and anti-affinity](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/), [Taints and Tolerations, Concepts](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/), [Horizontal Pod Autoscaling, Algorithm details and Support for resource metrics](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/), [Node Autoscaling, Cluster Autoscaler and Karpenter](https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/). Compute accounting and distinct scaling loops. Kubernetes authors, v1.37.0 source, [GetResourceUtilizationRatio in utilization.go](https://github.com/kubernetes/kubernetes/blob/v1.37.0/pkg/controller/podautoscaler/metrics/utilization.go#L25-L52) confirms aggregation by total included usage over total included requests.
- Kubernetes authors. [Services, Load Balancing, and Networking, The Kubernetes network model](https://kubernetes.io/docs/concepts/services-networking/#the-kubernetes-network-model), [Service, Defining a Service, EndpointSlices and Service type](https://kubernetes.io/docs/concepts/services-networking/service/), [DNS for Services and Pods, Services and Namespaces](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/), [EndpointSlices, Conditions](https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/), [Ingress, What is Ingress and Prerequisites](https://kubernetes.io/docs/concepts/services-networking/ingress/). Service discovery, backend readiness, routing implementations and frozen Ingress API status. [Virtual IPs and Service Proxies](https://kubernetes.io/docs/reference/networking/virtual-ips/) describes forwarding from Service and endpoint state.
- Kubernetes SIG Network. GatewayClass, Gateway and HTTPRoute. [API overview](https://gateway-api.sigs.k8s.io/docs/concepts/api-overview/) · [Gateway API v1.5.1 release](https://github.com/kubernetes-sigs/gateway-api/releases/tag/v1.5.1).
- Kubernetes authors. [Volumes, emptyDir](https://kubernetes.io/docs/concepts/storage/volumes/#emptydir), [Persistent Volumes, including access modes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes), [Storage Classes, Volume binding mode](https://kubernetes.io/docs/concepts/storage/storage-classes/#volume-binding-mode), [StatefulSets, Limitations, Pod Identity and PersistentVolumeClaim retention](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/). Lifetime, topology, access, identity and data recovery.
- Kubernetes authors. [ConfigMaps, ConfigMaps and Pods and Mounted ConfigMaps are updated automatically](https://kubernetes.io/docs/concepts/configuration/configmap/), [Secrets, Uses for Secrets and Using Secrets as files](https://kubernetes.io/docs/concepts/configuration/secret/), [Good practices for Kubernetes Secrets, Configure encryption at rest and Configure least-privilege access](https://kubernetes.io/docs/concepts/security/secrets-good-practices/). Delivery and rotation. [Secret-backed container environment variables](https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/#define-container-environment-variables-using-secret-data).
- Kubernetes authors. [Controlling Access to the Kubernetes API, Authentication, Authorization, Admission control](https://kubernetes.io/docs/concepts/security/controlling-access/), [Using RBAC Authorization, Role and ClusterRole, RoleBinding and ClusterRoleBinding](https://kubernetes.io/docs/reference/access-authn-authz/rbac/), [Service Accounts, What are service accounts and Assign a ServiceAccount to a Pod](https://kubernetes.io/docs/concepts/security/service-accounts/), [Network Policies, Prerequisites, The two sorts of pod isolation, What you can't do](https://kubernetes.io/docs/concepts/services-networking/network-policies/). Defensive boundaries and enforcement checks.
- Kubernetes authors. [Configure a Security Context, Set the security context for a Pod and for a Container](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/), [Pod Security Standards, Baseline and Restricted](https://kubernetes.io/docs/concepts/security/pod-security-standards/), [Pod Security Admission, Modes and Labels](https://kubernetes.io/docs/concepts/security/pod-security-admission/), [Pod user namespaces, initial v1.37 snapshot](https://github.com/kubernetes/website/blob/snapshot-initial-v1.37/content/en/docs/concepts/workloads/pods/user-namespaces.md), [KubeletInUserNamespace v1.37 feature announcement](https://kubernetes.io/blog/2026/09/04/kubernetes-v1-37-rootless-beta/). Current Pod user namespace status and separate node-level rootless support.
- Kubernetes authors. [Custom Resources, Custom controllers and CustomResourceDefinitions](https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/), [Operator pattern, Operators in Kubernetes and Example](https://kubernetes.io/docs/concepts/extend-kubernetes/operator/), [Kustomize, Bases and Overlays](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/). Extension responsibilities and declarative composition.
- Helm maintainers. Helm v3.22.1 documentation at review. [Charts, templates, values and CRD lifecycle](https://helm.sh/docs/v3/topics/charts/) and [Using Helm, concepts and release updates](https://helm.sh/docs/v3/intro/using_helm/). Package inputs, rendering, release history and CRD lifecycle.
- OpenGitOps working group. [GitOps Principles v1.0.0, all four principles](https://opengitops.dev/). Argo Project. Argo CD stable documentation, [Automated Sync Policy, Automatic Pruning and Automatic Self-Healing](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/) and [Helm, Declarative](https://argo-cd.readthedocs.io/en/stable/user-guide/helm/). Pull, drift, repair, health and rendering ownership.
- Kubernetes authors. [Troubleshooting Applications, Debugging Pods and Services](https://kubernetes.io/docs/tasks/debug/debug-application/), [Logging Architecture, Basic logging and cluster-level logging architectures](https://kubernetes.io/docs/concepts/cluster-administration/logging/), [Resource metrics pipeline, Metrics Server](https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/), [Disruptions, Pod disruption budgets](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/). Evidence and separate voluntary disruption scope.
- Kubernetes authors. [Creating a cluster with kubeadm, kubeadm skew, required images, offline use and Pod network add-on](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/), [Highly Available Clusters, Before you begin and Stacked control plane and etcd nodes](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/), [Version Skew Policy, initial v1.37 snapshot](https://github.com/kubernetes/website/blob/snapshot-initial-v1.37/content/en/releases/version-skew-policy.md), [Operating etcd clusters, Backing up and restoring](https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/). Operational boundary, quorum checks, upgrades and disaster recovery.
- MetalLB maintainers. [Concepts, Address allocation and External announcement](https://metallb.io/concepts/). Example of the implementation needed for bare-metal Service exposure.

## Coverage map

All 22 substantive textbook chapters and the appendix are mapped. The preface and back matter provide publication and study context. The CKA rows map the five domains on p. 2 and identify where practice is deferred. This course uses synthetic reasoning exercises and does not assess hands-on certification readiness.

| Reference | Topic | Destination |
| --- | --- | --- |
| Book ch. 1 | Desired state, immutability, scaling, separation of concerns | `from-container-to-cluster`, `reconcile-replicas`, `scale-work-and-nodes`. Organisation design deferred to Architecture |
| Book ch. 2 | Images, building, registries, runtime and resource ceilings | Containerization entry contract with `read-api-objects`, `requests-and-limits`. Book's example app and build recipes deferred |
| Book ch. 3 and app. A | Cluster installation, client, components, DNS, local and provider environments | `trace-control-plane`, `follow-a-service`, `operate-a-restricted-site`. Provider-specific, dashboard and board installation walkthroughs deferred |
| Book ch. 4 | Contexts, namespaces, inspection, apply, metadata and debugging | `read-api-objects`, `read-cluster-evidence`. Command completion and alternate dashboards deferred |
| Book ch. 5 | Pod manifest, health, diagnostics, resource budgets and volumes | `read-api-objects`, `choose-workload`, `requests-and-limits`, `bind-persistent-data`, `read-cluster-evidence`. Interactive container shells and copying files deferred |
| Book ch. 6 | Labels, matching and annotations | `read-api-objects`, `follow-a-service` |
| Book ch. 7 | Discovery, DNS, readiness, virtual endpoints and external dependencies | `follow-a-service`, `route-external-requests`. Service environment variables and external endpoint administration deferred |
| Book ch. 8 | Host/path routing, transport security, controller ownership and future API | `route-external-requests`. Provider-specific install, rewrites and multi-controller migration deferred |
| Book ch. 9 | ReplicaSet, template, reconciliation and scaling | `reconcile-replicas`, `roll-a-deployment`, `scale-work-and-nodes`. Manual adoption/orphaning deferred |
| Book ch. 10 | Deployment strategies, health, updates and history | `roll-a-deployment`, `recover-a-release` |
| Book ch. 11 | Node agents, selection and DaemonSet update | `choose-workload`, `schedule-a-pod`. DaemonSet update tuning deferred |
| Book ch. 12 | Jobs, parallel work and CronJobs | `choose-workload` covers Job completion, retries and CronJob scheduling. Parallel Jobs, indexed queues and Job API retry tuning deferred |
| Book ch. 13 | ConfigMaps, Secrets, private registry and updates | `deliver-settings-and-secrets`, `operate-a-restricted-site` |
| Book ch. 14 | Identity, authorisation, bindings and verification | `authorise-identities`. Aggregated roles and provider identity federation deferred |
| Book ch. 15 | Mesh, peer authentication, traffic shaping and observability | `isolate-pod-traffic`, `route-external-requests`. Implementation and rollout with a mesh deferred |
| Book ch. 16 | External stores, claims, stable identity, dynamic provisioning | `follow-a-service`, `bind-persistent-data`, `protect-stateful-data`. Specific SQL and document-store deployments deferred |
| Book ch. 17 | Extension points and operators | `extend-with-operators` covers ownership, replay and status. Installing or configuring operators and writing controllers deferred |
| Book ch. 18 | Clients, object changes, API watch | `read-api-objects`, `trace-control-plane`. Generated clients and interactive attach deferred |
| Book ch. 19 | Security context, standards, workload identity, network and provenance | `authorise-identities`, `isolate-pod-traffic`, `run-with-less-privilege`, `operate-a-restricted-site`. RuntimeClass and vendor tools deferred |
| Book ch. 20 | Admission and policy enforcement | `authorise-identities`, `run-with-less-privilege`. Gatekeeper-specific policy writing, mutation and audit queries deferred |
| Book ch. 21 | Load balancing across failure boundaries and data ownership | `operate-a-restricted-site`, `rehearse-cedar`. Federation and regional traffic algorithms deferred |
| Book ch. 22 | Reviewed declarations, release promotion, templates, monitoring | `package-a-release`, `reconcile-from-git`, `read-cluster-evidence`. Fleet management and worldwide rollout deferred |
| CKA Architecture | RBAC, underlying infrastructure, kubeadm lifecycle, availability, Helm and Kustomize, extension interfaces and CRDs/operators | `authorise-identities`, `operate-a-restricted-site`, `package-a-release`, `extend-with-operators`, `trace-control-plane`. Live kubeadm build, upgrade and restoration drills and hands-on installation and configuration of operators deferred |
| CKA Workloads | Rolling update, rollback, config, secrets, scaling, robust workloads, admission and placement | `roll-a-deployment`, `recover-a-release`, `deliver-settings-and-secrets`, `scale-work-and-nodes`, `choose-workload`, `run-with-less-privilege`, `schedule-a-pod` |
| CKA Networking | Pod connectivity, policies, Service types and endpoints, Gateway, Ingress and CoreDNS | `follow-a-service`, `isolate-pod-traffic`, `route-external-requests`. Interpreting policy direction and designing enforcement checks are covered. Authoring and enforcing a NetworkPolicy in a live cluster and CoreDNS plugin configuration deferred |
| CKA Storage | Classes, provisioning, modes, reclaim, volume and claim management | `bind-persistent-data`, `protect-stateful-data` |
| CKA Troubleshooting | Clusters, nodes, components, resource usage, output streams, Services and networking | `read-cluster-evidence`, `recover-a-release`, `operate-a-restricted-site`. Implementation-specific node debugging deferred |
| Batch 12 extension | Pull-based GitOps, restricted network, on-premises and rootless options | `reconcile-from-git`, `operate-a-restricted-site`, `run-with-less-privilege`, `rehearse-cedar` |

## Outline

Read each unit downwards. Durations are minutes. Openings and the resource bridge are explanation-only. Each other reading includes a worked case and independent revealable practice. Each unit is followed by three scored questions spread across its applied outcomes. The six unit reviews, one three-item lesson check and six-item capstone together use each correct position nine times. Capstone scoring covers bounded decisions, with five self-review criteria for the design and rehearsal.

### Cluster foundations · Desired state and workloads

| ID | Lesson and teaching order | Prerequisites | Media |
| --- | --- | --- | --- |
| `from-container-to-cluster` | From a running image to a cluster (6, intro). Machine, Pod, desired count, failed copy, ownership. | Entry skills | — |
| `read-api-objects` | Read a Kubernetes object (13). Context and namespace, YAML object, spec/status, labels and selectors, dry run and diff. | from-container-to-cluster | — |
| `trace-control-plane` | Trace the control plane (13). Request identity, API and etcd, controllers and scheduler, kubelet and interfaces. | read-api-objects | Control-plane figure |
| `reconcile-replicas` | Follow a reconciliation loop (13). Template, ReplicaSet, compare and correct, repeated observation. | trace-control-plane | Reconciliation stepper |
| `choose-workload` | Choose a workload and its health signals (14). Deployment, Job, CronJob, DaemonSet, three probes. | reconcile-replicas | — |

### Cluster foundations · Placement and change

| ID | Lesson and teaching order | Prerequisites | Media |
| --- | --- | --- | --- |
| `why-work-waits` | Why does work wait for a machine? (6, intro). Node, reservation, headroom, overlap during change. | choose-workload | — |
| `budget-resources` | Read a two-resource budget (6, bridge). Millicores, MiB, GiB, separate resource tallies, equality. | why-work-waits | — |
| `requests-and-limits` | Separate requests, limits and use (13). Allocatable, request, limit, CPU throttle versus memory termination. | why-work-waits, budget-resources | — |
| `schedule-a-pod` | Find a node that can run a Pod (15). Filter then score, required affinity and taints, remaining CPU/memory. | requests-and-limits | Scheduling topology |
| `roll-a-deployment` | Roll forward within an availability budget (17). Revision, rounding, readiness versus availability, deadline and history. | schedule-a-pod, choose-workload | Rollout stepper and budget equation |
| `scale-work-and-nodes` | Scale replicas, requests and nodes (14). Sampled utilisation, ceiling, bounds, unavailable metrics, separate loops. | requests-and-limits, roll-a-deployment | Autoscaling equation |

### Workload boundaries · Access and data

| ID | Lesson and teaching order | Prerequisites | Media |
| --- | --- | --- | --- |
| `stable-addresses-and-data` | Keep names and data stable (6, intro). Ephemeral identity, stable service name, persistent backing. | choose-workload | — |
| `follow-a-service` | Follow a Service to a ready backend (14). Pod IP, DNS, selector, EndpointSlice, ports and Service types. | stable-addresses-and-data, choose-workload | Network topology |
| `route-external-requests` | Route a request from outside (13). Edge, Ingress resource and controller, host/path/TLS, Gateway roles. | follow-a-service | Routing figure |
| `bind-persistent-data` | Bind durable storage to a workload (14). Volume, PV, PVC, class, CSI, binding and reclaim. | stable-addresses-and-data, schedule-a-pod | Storage figure |
| `protect-stateful-data` | Recover identity and data separately (13). StatefulSet identity, claim retention, application backup and restore. | bind-persistent-data, follow-a-service | — |

### Workload boundaries · Configuration and defence

| ID | Lesson and teaching order | Prerequisites | Media |
| --- | --- | --- | --- |
| `who-can-change-what` | Who should be allowed to change what? (6, intro). Settings, credentials, authorisation, network and runtime. | stable-addresses-and-data | — |
| `deliver-settings-and-secrets` | Deliver settings and rotate credentials (14). ConfigMap, Secret, encoding, mounts versus env, reload and rotation. | who-can-change-what, choose-workload | — |
| `authorise-identities` | Authorise a narrowly scoped identity (14). Authentication, RBAC roles and bindings, service accounts, admission. | who-can-change-what, read-api-objects | Identity figure |
| `isolate-pod-traffic` | Allow just the intended Pod traffic (14). Direction, selectors, additive allow, DNS, verify CNI. | follow-a-service, authorise-identities | — |
| `run-with-less-privilege` | Run a workload with less privilege (14). Security context, standards and admission, user namespace versus rootless runtime. | authorise-identities, isolate-pod-traffic | — |

### Production operation · Delivery and extensions

| ID | Lesson and teaching order | Prerequisites | Media |
| --- | --- | --- | --- |
| `who-owns-desired-state` | Who owns the next version? (6, intro). Render, compare, reconcile, distinct responsibilities. | authorise-identities, roll-a-deployment | — |
| `package-a-release` | Package and inspect a release (14). Chart, values, rendering, Helm release, Kustomize base and overlay. | who-owns-desired-state, read-api-objects | — |
| `extend-with-operators` | Decide where an operator belongs (14). CRD, custom resource, controller, safe repeated actions and status. | package-a-release, reconcile-replicas | — |
| `reconcile-from-git` | Reconcile reviewed declarations from Git (14). Immutable version, pull, diff, sync, health, prune, revert. | extend-with-operators, roll-a-deployment | Delivery figure |

### Production operation · Recovery and site constraints

| ID | Lesson and teaching order | Prerequisites | Media |
| --- | --- | --- | --- |
| `when-the-dashboard-turns-red` | What changed when a request began to fail? (6, intro). User signal, evidence boundaries, containment and verification. | follow-a-service, reconcile-from-git | — |
| `read-cluster-evidence` | Trace a symptom to its failing boundary (15). Context, status, events, logs, monitoring and comparison. | when-the-dashboard-turns-red, follow-a-service, schedule-a-pod | — |
| `recover-a-release` | Recover a stalled service safely (17). Release versus node evidence, containment, reviewed recovery, verify. | read-cluster-evidence, reconcile-from-git, roll-a-deployment | Failure recovery stepper |
| `operate-a-restricted-site` | Operate a cluster with restricted connectivity (17). Offline supply, infrastructure owners, quorum, maintenance and test recovery. | protect-stateful-data, recover-a-release, run-with-less-privilege | Site figure |
| `rehearse-cedar` | Rehearse a release for the Cedar catalogue (18). Budget, endpoints, authorised change, offline recovery evidence. | operate-a-restricted-site, scale-work-and-nodes, recover-a-release | — |

Study estimate 413 minutes. Lesson times total 373 minutes. Six unit assessments and the capstone evidence review account for 40 minutes. The lessons use $D$ desired replica count, $U$ maximum unavailable replica count, $A_{min}$ planned availability floor, $N$ current replica count, $u$ observed request-weighted CPU utilisation as a percentage of total requests, $u_t$ target utilisation in the same units, $N_{rec}$ uncapped replica recommendation. Examples use fixed inputs and show rounding.

## Labs

| Lab | Named scenario, controls and witness | Assumptions and limits |
| --- | --- | --- |
| Reconciliation | Cedar replica request. Step through create, schedule, start and observe while changing desired replicas from two to three. Toggle API access to see reconciliation stop. Restore access and repeat the comparison. | One action per step, synchronous status in the displayed snapshot, one uniform availability check. A real running Pod can keep serving during API trouble. Work and status updates depend on components. |
| Scheduling topology | Cedar workers. Select request CPU and memory and optional east/west placement. Default 500 mCPU/512 MiB fits both nodes. 750 mCPU fits east only. West-only is Pending despite 1,250 mCPU aggregate headroom. Expand the allocatable and resident-request ledger. | Static two-node snapshot, one candidate, model uses deterministic first-eligible tie-break. No scheduler scoring, preemption, overhead or time simulation. |
| Network topology | Cedar request routing. Select healthy, mismatched selector or all unready. Compare stable DNS and forwarding with the first failed configuration check. | A selector-backed ClusterIP Service and a normal ready-only traffic path. No fail-open or external traffic-policy variants. |
| Rolling deployment | Cedar v1 to v2. Choose spare slots, allowed unavailability and readiness of replacement, then step. At three desired, one surge slot, zero allowed unavailable, one physically free slot, a failed readiness check stalls at three available and four live copies. Zero spare and zero allowed unavailable block placement. With one spare and one allowed unavailable, compare the model’s retention of the three old replicas with the upstream controller’s permitted retirement of one. | Serial actions, readiness-first retention after assignment, instantaneous removal, immediate availability on readiness, fixed slot count and budgets, no concurrent scaling. |
| Failure recovery | Cedar loses readiness on a release or loses a worker. Step through observations, test a corrective action, then verify application responses. Reverting a release helps the release fault. Restoring placement capacity helps the worker fault. Compare the unsuccessful action with the matched repair. | The release case follows a later v2 readiness failure. The worker case starts after West loss and one successful replacement on East. Inputs include the synthetic source revisions, local digests, endpoint sets and an edge response. A stale 200 response withholds acceptance. Steps are event indexes and each matched repair shows its settled snapshot. |

The capstone links the scheduling, rollout and recovery labs and a worked packet. Cedar assumes a supported site-local ReadOnlyMany claim with read-only mounts and export permissions on the eligible workers. The packet includes a separately timed restore from an application-consistent backup, with site validation required for the actual cold pulls, mounts, routing and restore.

The topology labs use labelled route stages and node cards. For discrete capacity and state decisions this keeps the blockers beside the relevant node or hop. The three steppers use the same event navigation and status pattern. All five expose a text ledger or trace. The shared lab wrapper supplies reset. Static figures show paths at the point of first use. Numeric and trace witnesses are independent Node assertions, with browser coverage for reset, blocked transitions and changes in evidence.

## Future candidates

- Live installation, highly available upgrades, certificate and etcd recovery drills with a disposable cluster. Platform-specific versions and infrastructure dependencies warrant their own exercises.
- Scheduler profiles, preemption/tuning under contention, autoscaling implementation details and cluster comparative performance. The course uses a bounded decision model.
- CSI and CNI implementation, CoreDNS internals, data plane tracing, production mesh adoption and federation. These need implementation-specific witnesses.
- Writing and testing production controllers, conversion webhooks, advanced policy engines and chart lifecycle functions. The course evaluates ownership, replay and blast radius.
- Full ingress implementation migrations, provider installation and cert-specific exercises. The course teaches portable decision points and evidence.

## Excluded topics

- Cluster intrusion and exploit development.
- Automated offensive workflows.

## Validation and review

The author runs scoped checks with temporary registry integration. The integration lead owns the final registration, prerequisite registry, published-ID fixture and independent technical/editorial review.

### Maintainability review

- This course adds 30 lessons across three groups and six units. Seven lessons introduce or bridge concepts. The other 23 supply worked examples and 47 revealable questions. The course has 39 glossary entries, six figures, five labs and 27 scored questions. The three answer positions are used nine times each.
- Verified backward preparation links, coverage map destinations, lesson and assessment IDs, independent manifest import, referenced published lessons and registration in a temporary catalog containing 60 courses. Compared with d163197, each of the 1,536 base lesson IDs and 1,282 base assessment IDs and revisions across 59 courses resolved in the same order. Reviewed the staged files against the Batch 12 base. Visuals load lazily and reuse StaticFigure, the lab wrapper and PlotKit. Both pure lab modules run without React or external state.
- Validated the example Deployment and Service against the [upstream v1.37.0 OpenAPI schema](https://github.com/kubernetes/kubernetes/blob/v1.37.0/api/openapi-spec/swagger.json), interpreting the Kubernetes int-or-string format for rollout budgets. Cross-checked selectors, named ports, readiness settings, requests and budgets between examples and exercises.
- Independently checked model snapshots by expected values. East starts with 750 mCPU and 768 MiB headroom. West has 500 mCPU and 1,024 MiB. The 750 mCPU west-only case is short by 250 mCPU. The surge case distinguishes pending placement from an assigned unready copy. Recovery restores the third available replica before the representative request can pass.
- Node 26.14.0 with dedicated PostgreSQL 17 databases passed 706 tests, including seven focused tests. Typecheck and the production build passed. Comparing frozen d163197 with temporary integration, the Vite minified entry grew from 8,607.11 to 8,711.20 kB. Vite gzip grew from 2,906.03 to 2,940.25 kB. The existing chunk-size warning also appears on the base. The PostgreSQL-backed role and progress browser suite passed four tests. Node and both Worker runtime smoke checks passed.

### Desktop acceptance

- At 1,280 × 760 px, exercised all lesson routes, figures, labs, glossary, Sources, reference and capstone in both themes. Verified direct entry to each first practice and keyboard progression from its unit introduction. Checked keyboard figure expansion and focus return, worked answers and equation terms. Exercised catalog search, scored feedback and persisted progress. Used pointer steps for the capacity-blocked rollout.
- Reviewed the control-plane figure visually and rerouted the kubelet observation arrow to keep the persistence label clear.

### Mobile acceptance

- At 320 px in both themes, exercised all lesson routes with figure captions, responsive model readouts and table disclosures. No page-level horizontal overflow in the course checks.
- Emulated phone touch for the full failure recovery flow, including a wrong intervention, both matching repairs, representative request verification and reset. Used the 320 px layout for all preparation links and the fuller phone viewport for touch controls.

### Adversarial UI testing

- Exercised 320 and 1,280 px in both themes at 200% root text size with reduced motion and keyboard focus under the sticky headers. Opened and focused each lab ledger. Verified boundary inputs, valid readouts, API loss and resumption, empty endpoints and two distinct stalled rollout states. Verified reset returns focus and initial controls.
- With built assets on the Node runtime, the functional course assertions completed. The console-clean assertions detected shared production content-security-policy warnings for the inline theme script and inlined fonts and an unauthenticated `/api/me` response. Reproduced all three on the d163197 production build with Radar’s pulse lesson. Course acceptance uses the repository's normal Playwright development server.

- The full Chromium run passed 650 of 653 tests, including the 16 course checks. It timed out in the Reedbank colony replay, ordering trace and computer networking packet animation. All three cases passed their isolated Chromium rerun on the candidate and on d163197. The final course-specific run passed all 16 cases in Chromium and all 16 in WebKit, including the added Pod-to-Pod explanation and normal Service path.
