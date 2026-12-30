import { lesson, unit } from './lesson.js';

const delivery = unit('delivery-and-trust', 'Delivery and trust', [
  lesson('delivery-pipeline', 'Build once and promote by digest', 'Trace a tested code change to the exact image deployed in each environment.', {
    figure: true,
    intuition: 'A preview passed in testing. How do we know the public site received the same build?',
    figureAfter: 'Follow one change to a running release',
    conceptFigures: {
      'Plan for partial failure': 'incomplete-release',
    },
    concepts: [
      ['Follow one change to a running release', 'A **commit** records a version of the source. The local image identifier from the build exercise names the local image configuration. For release, record the digest of the manifest or platform index in the registry. Continuous integration (CI) checks proposed source changes and builds deliverables. Continuous delivery keeps a tested change ready to release through repeatable promotion. A pipeline can test Pages, build an image from a specific commit, push it to a registry and record the digest. Staging deploys that digest with test settings. After the tests pass, production uses the same image identity with production configuration.'],
      ['Use each tool at its boundary', 'GitHub Actions or GitLab CI can run build and test steps. Terraform can declare underlying resources such as networks, registries or clusters as **infrastructure as code**, meaning reviewable configuration drives infrastructure changes. Kubernetes manifests describe workloads inside an available cluster. Operating responsibilities can differ even when all three steps start with files in Git.'],
      ['Plan for partial failure', 'A successful push makes the artefact available. A successful deployment update expresses intent. A separate check of healthy replicas and real requests establishes whether the release is working. Keep the previous digest retrievable and retain enough deployment configuration to reproduce it. For schema changes, test a transition where both versions can read the same data before removing old fields.'],
    ],
    practice: [
      ['The Pages image passed tests in staging. Production needs a different database endpoint. Which input should change?', 'Keep the tested digest and change the production runtime setting or credential. Rebuilding for each endpoint creates a different artefact and weakens the test-to-release link.'],
      ['The registry push succeeds and the pipeline marks the release green. Users still receive errors. What evidence was missing?', 'The push checked only the publication step. Check rollout status, ready endpoints and a client request through the production route to verify the actual release.'],
    ],
    sources: [
      ['GitHub Docs · Publishing Docker images', 'https://docs.github.com/en/actions/use-cases-and-examples/publishing-packages/publishing-docker-images'],
      ['HashiCorp · What is Terraform?', 'https://developer.hashicorp.com/terraform/intro'],
      ['Kubernetes · Deployment status', 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#deployment-status'],
    ],
  }),
  lesson('artifact-trust', 'Inventory, signatures and provenance', 'Find what an image contains, who signed it and what the build can prove about where it came from.', {
    figure: true,
    intuition: 'A parcel has a contents list and a seal. Who packed it, and what did they put in?',
    figureAfter: 'Connect an identity to an artefact',
    conceptFigures: {
      'Know what you shipped': 'changing-report',
    },
    lab: { id: 'release-evidence', prompt: 'The build record points to E. Switch it to D. Change the signer to Unknown, restore Pages CI and switch the build record back to E. What blocks each release?' },
    concepts: [
      ['Know what you shipped', 'A **software bill of materials** (SBOM) inventories software components and versions. Formats such as Software Package Data Exchange (SPDX) and CycloneDX make inventories exchangeable. The US Cybersecurity and Infrastructure Security Agency (CISA) publishes minimum elements that an inventory can be checked against. An advisory describes a known problem. Scanners such as Trivy compare detected packages against advisory data. Results depend on package identification and advisory freshness. A clean scan establishes that the configured scanner reported no matches at that time.'],
      ['Connect an identity to an artefact', 'A **signature** proves that a key or recognised signing identity vouched for specific bytes, if verification checks the expected signer against keys or authorities you already trust (trust roots). For example, a valid signature from an unknown team still fails a policy requiring the Pages build system (Pages CI) as signer. Sigstore Cosign can sign and verify Open Container Initiative (OCI) images. **Provenance** records facts about how an artefact was produced, such as builder identity and source inputs. Supply-chain Levels for Software Artifacts (SLSA) specifies provenance and build trust requirements. Verification needs a policy about which identities, sources and builders are sufficient.'],
      ['Make the checks part of release', 'An **admission** check evaluates a request to the application programming interface (API) before a change is persisted, after authentication and authorisation. A platform can require an acceptable image digest and verified attestations, which are statements linked to the artefact. Build-time checks help fix problems before release. Admission checks verify the digest proposed for the cluster. Keep scanning shipped releases because newly published advisories can change the assessment without changing the image.'],
    ],
    practice: [
      ['A signed digest has an SBOM and the scanner reports a newly disclosed issue. Is revoking the SBOM a remediation?', 'The SBOM helps locate the affected dependency. Update or otherwise remediate the component, rebuild, retest and attest the new digest. Decide how to handle the old release using the vulnerability and deployment context.'],
      ['Two images have identical tags in different registries. A verified signature covers one digest. What should the deployment policy compare?', 'Compare the digest of the candidate with the digest named in the signature, and verify the expected identity. The matching tag gives no guarantee that the bytes or signer match.'],
    ],
    sources: [
      ['SPDX project · Specifications', 'https://spdx.dev/use/specifications/'],
      ['OWASP CycloneDX · Specification overview', 'https://cyclonedx.org/specification/overview/'],
      ['Trivy · Vulnerability scanning', 'https://trivy.dev/latest/docs/scanner/vulnerability/'],
      ['Sigstore · Verifying signatures with Cosign', 'https://docs.sigstore.dev/cosign/verifying/verify/'],
      ['SLSA v1.2 · Provenance', 'https://slsa.dev/spec/v1.2/provenance'],
      ['CISA · 2026 Minimum Elements for a Software Bill of Materials', 'https://www.cisa.gov/sites/default/files/2026-07/2026_cisa_sbom_minimum_elements_508c.pdf'],
      ['Kubernetes · Admission Control', 'https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/'],
    ],
  }),
  lesson('workload-security', 'Reduce workload privileges', 'Choose controls for process privileges, API actions and network paths.', {
    intuition: 'A viewer needs to read documents and write temporary files. Which doors should open?',
    conceptFigures: {
      'Constrain the process': 'write-boundary',
      'Constrain API actions and workload admission': 'role-grant',
      'Constrain network reachability': 'two-sided-policy',
    },
    concepts: [
      ['Constrain the process', 'A Linux **capability** is a portion of the permissions historically held by the superuser. A Pages process can run as an ordinary user with unnecessary capabilities removed. A **system call** asks the kernel to perform an operation. **Seccomp** can limit those calls. **Mandatory access control** systems such as AppArmor or Security-Enhanced Linux (SELinux) enforce additional policy over resource access. A read-only root filesystem limits changes to the image-backed paths, while selected mounts can still supply writable storage.'],
      ['Constrain API actions and workload admission', `The application programming interface (API) accepts requests to read or change cluster objects. **Role-based access control** (RBAC) checks which actions an identity can take. A role lists allowed actions. A binding links that role to an identity. For example, a RoleBinding can let the Pages service account read one ConfigMap in the pages namespace. Reading a Secret needs its own permission.

Admission checks proposed changes before the cluster stores them. **Pod Security Standards** define profiles for workload settings. Pod Security Admission can enforce those profiles or warn about violations. Gatekeeper uses a rules engine called Open Policy Agent (OPA) to check an organisation’s own rules.`],
      ['Constrain network reachability', 'A Kubernetes **NetworkPolicy** can restrict traffic by workload, namespace, address and port with a network implementation that enforces the resource. By default these policies leave a Pod free to send and receive. When a policy selects it for a direction, the Pod becomes **isolated** in that direction. Only connections allowed by applicable rules can pass between Pods in that direction. Check the outgoing rules (egress) at the sender and incoming rules (ingress) at the receiver. Here ingress describes a direction. The Ingress resource from the earlier lesson handles web routing. Suppose the database allows incoming connections only from Pages. Unrelated workers cannot connect. Grants from applicable policies add together, so another grant could change this result. Network policy limits connections, service identity establishes who connected, and application authorisation decides which operations that identity may perform.'],
    ],
    practice: [
      ['Pages needs a writable preview cache but should not alter the shipped software files. What container settings fit?', 'Use an ordinary user, a read-only root filesystem and a dedicated writable mount for the cache path. Verify that the chosen user can write there and that the app needs no broader access.'],
      ['What controls whether a deployment can reach the database network address?', 'Routing and network policy govern whether traffic can reach the database.'],
      ['What controls whether a deployment\'s service account can read a Kubernetes Secret directly through the API?', 'API authorisation, such as RBAC, governs the request to read the Secret. Where suitable, project a specific Secret into the Pod to avoid granting the application direct API access.'],
    ],
    sources: [
      ['Kubernetes · Configure a Security Context', 'https://kubernetes.io/docs/tasks/configure-pod-container/security-context/'],
      ['Kubernetes · Using RBAC Authorization', 'https://kubernetes.io/docs/reference/access-authn-authz/rbac/'],
      ['Kubernetes · Pod Security Standards', 'https://kubernetes.io/docs/concepts/security/pod-security-standards/'],
      ['Kubernetes · Network Policies', 'https://kubernetes.io/docs/concepts/services-networking/network-policies/'],
      ['Gatekeeper · Project documentation', 'https://open-policy-agent.github.io/gatekeeper/website/docs/'],
      ['NIST SP 800-190 · Application Container Security Guide', 'https://csrc.nist.gov/pubs/sp/800/190/final'],
    ],
  }),
  lesson('operators-and-gitops', 'Templates, GitOps and operators', 'Separate the tool that fills in a template, the process that applies changes and the controller that carries them out.', {
    figure: true,
    intuition: 'Someone changes the live copy count by hand. Does the change last?',
    figureAfter: 'Encode a domain workflow',
    conceptFigures: {
      'Synchronise from a reviewed source': 'desired-drift',
    },
    lab: { id: 'drift-replay', prompt: 'Turn off automatic repair. Which difference survives the next comparison?' },
    concepts: [
      ['Render the desired objects', 'Helm packages Kubernetes resource templates and default values as a **chart**. Rendering turns the template and chosen values into the actual objects the cluster will receive, while Helm can also manage releases. Kustomize composes a base set of resources with environment overlays. Templates help package reusable applications. Overlays are useful when teams want to see how a shared base changes by environment. Both approaches benefit from reviewing the rendered manifests.'],
      ['Synchronise from a reviewed source', '**GitOps** stores versioned desired state and uses software agents to pull it and reconcile the live environment. Argo CD and Flux can compare declared resources with the cluster. An approved commit can promote a new image digest. A manual edit can produce **drift**, a discrepancy between live and declared state. It may be reverted automatically if self-healing is enabled. Keep continuous integration (CI) responsible for producing the artefact and give the delivery agent scoped cluster permissions.'],
      ['Encode a domain workflow', 'A **CustomResourceDefinition** (CRD) extends the types available through the Kubernetes application programming interface (API). A controller can watch and update these objects through the same API used for built-in kinds. An **operator** uses this approach to automate application-specific actions, such as ordering a database failover and reporting status. A GitOps agent can pull a reviewed commit from Git and compare its target of three database copies with the cluster record. With two copies live, the operator can copy the data to a third and have it join as a standby, ready to take over. An operator adds software to own and upgrade.'],
    ],
    practice: [
      ['A team needs two resource sizes from the same application definition. Which problem comes before reconciliation?', 'Render or compose the environment variants first, using chart values or overlays. Review the output, then let a delivery tool apply and reconcile each variant.'],
      ['An on-call engineer changes a live replica count during an incident, but it later returns to the old value. What should they inspect?', 'Check which controller owns the count, including GitOps, the deployment declaration or an autoscaler. If GitOps is authoritative, use the team’s incident procedure to update desired state or suspend reconciliation temporarily.'],
    ],
    sources: [
      ['Helm · Charts', 'https://helm.sh/docs/topics/charts/'],
      ['Kubernetes · Declarative Management Using Kustomize', 'https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/'],
      ['OpenGitOps · Principles', 'https://opengitops.dev/'],
      ['Argo CD · Automated Sync Policy', 'https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/'],
      ['Flux · Documentation', 'https://fluxcd.io/flux/'],
      ['Kubernetes · Operator pattern', 'https://kubernetes.io/docs/concepts/extend-kubernetes/operator/'],
    ],
  }),
]);

const production = unit('running-production', 'Operate under real conditions', [
  lesson('observe-and-debug', 'Observe the request path', 'Use events, counts, logs and request timelines to locate a broken step after deployment.', {
    intuition: 'A release went out at noon. Which evidence explains the blank previews?',
    conceptFigures: {
      'Start with the symptom and the boundary': 'pending-split',
      'Ask different signals different questions': 'request-spans',
      'Keep resource and user signals together': 'error-window',
    },
    concepts: [
      ['Start with the symptom and the boundary', 'If Pages returns errors immediately after a release, check the route, Service endpoints and readiness before assuming application code is at fault. Pending means startup has yet to finish. Look for a node assignment and read the reason in the events. FailedScheduling with no node points to placement. A scheduled Pod with a pull error points to the image or registry path. A running process with a failed readiness check points to the readiness condition or a dependency. Compare the new replicas with the old ones.'],
      ['Ask different signals different questions', '**Metrics** are numeric measurements over time, such as request rate or latency. **Logs** record events with details, such as an error for one request. A **trace** follows a request across components through linked operations called spans. Its critical path is the sequence of required steps that determines when the response can finish. Suppose Pages waits for a renderer that waits for one database call. Of the 1,000 milliseconds (ms) in this request, the renderer takes 800 ms including 600 ms for the database. The waiting times overlap. Adding the three spans would count the same time more than once. Prometheus can collect metrics, and OpenTelemetry provides instrumentation and telemetry collection protocols and tools. Each signal answers a different kind of question and has different storage and collection costs.'],
      ['Keep resource and user signals together', 'Suppose 50 of 2,000 requests fail during an interval. The request error fraction is 50 ÷ 2,000 = 2.5%. That says something about the user experience. A simultaneous rise in queue depth or database connection wait suggests where to investigate. Use bounded labels such as service and route so a metric backend avoids maintaining a new time series for every individual request. Put request identifiers in logs and traces instead.'],
    ],
    practice: [
      ['Pods are Pending immediately after a rollout and have no application logs. Which evidence should you request first?', 'Read Pod events and selected node status. A capacity or placement error can stop the container before any application code starts, so logs are unlikely to explain that symptom.'],
      ['A trace shows a 1.2-second request with 0.9 seconds in database calls on its critical path. Which test could narrow the cause?', 'Compare query duration and database connection wait for those calls against a known healthy interval. The trace localises most of the delay to that segment, but further timing distinguishes queueing from query execution.'],
    ],
    sources: [
      ['Kubernetes · Debug Running Pods', 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/'],
      ['OpenTelemetry · Signals', 'https://opentelemetry.io/docs/concepts/signals/'],
      ['Prometheus · Instrumentation practices', 'https://prometheus.io/docs/practices/instrumentation/'],
    ],
  }),
  lesson('service-mesh', 'Service mesh and internal traffic', 'Decide when shared rules for calls between services are worth the extra machinery that enforces them.', {
    figure: true,
    intuition: 'Both the customer and the courier resend a lost order. How many copies can reach the shop?',
    figureAfter: 'Manage requests between services',
    conceptFigures: {
      'What a mesh can provide': 'retry-tree',
    },
    lab: { id: 'retry-count', prompt: 'Disable the mesh retry. How many calls could one request now cause?' },
    concepts: [
      ['Manage requests between services', 'An edge gateway manages external entry. On an internal call, a proxy can relay a request on the application’s behalf. A **service mesh** can manage service-to-service calls through a data plane (the proxies that handle calls) and a control plane (the software that sends them rules and identity information). Istio is one widely used mesh. In sidecar mode each participating Pod has its own proxy. In ambient mode a shared proxy on each machine secures traffic for participating Pods. Teams can add a separate waypoint proxy where rules need to read the HTTP request.'],
      ['What a mesh can provide', '**Mutual Transport Layer Security** (mTLS) gives both peers a way to authenticate each other and encrypts the connection. In Istio the default permissive mode accepts both mTLS and plain connections, which helps during migration. Strict mode refuses plain connections. Check which mode is active before relying on it. A mesh can standardise service identity, telemetry, timeouts and traffic splitting across applications. Those controls work only on paths covered by the data plane and policy. A retry at the mesh and a retry in the client can compound load. Retried writes also need application-level correctness.'],
      ['When the extra layer pays for itself', 'A small system with two trusted services can use application libraries, a gateway and network policy with fewer moving parts. A team operating many services across languages may prefer centrally managed identity and traffic rules. Budget for proxy resources, certificates, control-plane upgrades and another place to check when traffic fails. The right comparison uses latency measurements and the team’s ability to operate the added components.'],
    ],
    practice: [
      ['A proxy retries once and the client also retries once. What is the maximum number of backend attempts for one user operation if both retry independently?', 'Two client attempts can each produce two proxy attempts, for up to four backend attempts. Align retry limits and timeouts before enabling both.'],
      ['Can an edge certificate alone authenticate Pages to an internal renderer?', 'It authenticates the edge connection for the client. Internal peer authentication requires its own identities and transport configuration, such as mesh-managed mutual TLS or an application-managed equivalent.'],
    ],
    sources: [
      ['Istio · Architecture', 'https://istio.io/latest/docs/ops/deployment/architecture/'],
      ['Istio · Ambient overview', 'https://istio.io/latest/docs/ambient/overview/'],
      ['Istio · Security', 'https://istio.io/latest/docs/concepts/security/'],
    ],
  }),
  lesson('recovery-and-availability', 'Availability, backups and recovery', 'Estimate what replica placement protects and what needs a separate recovery plan.', {
    intuition: 'Three copies are running when the only machine fails. How many can still serve?',
    conceptFigures: {
      'Choose the failure domain': 'host-spread',
      'Set two recovery targets': 'recovery-interval',
    },
    lab: { id: 'restore-check', prompt: 'Halve the backup interval. Which of the two targets still fails?' },
    concepts: [
      ['Choose the failure domain', 'A **failure domain** groups things a single fault can stop. Three replicas on one host can tolerate some process failures. A host failure takes all three together. Spreading across nodes and zones reduces shared dependence, provided that the network and data services can survive the same failure. A **PodDisruptionBudget** constrains supported voluntary evictions such as node drains. Unexpected failures can still remove replicas.'],
      ['Set two recovery targets', 'A **recovery time objective** (RTO) describes how long recovery can take. A **recovery point objective** (RPO) describes the acceptable age of recovered data, and therefore how much recent work may be lost. If a consistent backup is made every 30 minutes and restore takes 12 minutes, the worst nominal data loss is up to 30 minutes under ideal scheduling. For the lab, allow 15 minutes of data loss and 30 minutes without service. If preparing a machine takes 20 minutes, add 12 minutes to restore it. That already takes 32 minutes. Recovery time includes detection, provisioning, restoration, validation and traffic changes.'],
      ['Choose how far to replicate', 'A second cluster can reduce dependence on one control plane or location, but it brings separate routing, identity, configuration and data recovery. An active-passive design keeps a recovery environment ready but idle. Active-active serves from multiple locations and faces additional write coordination or data partitioning decisions. Test recovery against a specified failure and measure both user-visible recovery time and the restored data point.'],
    ],
    practice: [
      ['A host drain is rejected because all ready Pods are already needed by the disruption budget. What can restore room for voluntary maintenance?', 'Add and verify a healthy replica on eligible capacity before draining, or follow the organisation’s procedure to approve a temporary availability trade-off. The budget is applying the configured condition.'],
      ['Pages has a 15-minute recovery point objective and backs up every 30 minutes. Does the nominal backup interval meet that objective?', 'No. The most recent recoverable point can be 30 minutes old, so the potential data-loss window exceeds the 15-minute objective.'],
      ['Pages has a 25-minute recovery time objective. Provisioning takes 20 minutes and restoration takes another 12. Does the recovery timeline meet that objective?', 'No. Provisioning and restoration alone take 32 minutes, before any service validation.'],
    ],
    sources: [
      ['Kubernetes · Disruptions', 'https://kubernetes.io/docs/concepts/workloads/pods/disruptions/'],
      ['Kubernetes · Pod Topology Spread Constraints', 'https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/'],
      ['AWS Well-Architected · Define recovery objectives', 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_objective_defined_recovery.html'],
      ['AWS Well-Architected · Disaster recovery strategies', 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html'],
    ],
  }),
]);

export default {
  id: 'delivery-and-operations',
  title: 'Delivery and operations',
  description: 'Promote an image, control what can run and diagnose production failures.',
  units: [delivery, production],
};
