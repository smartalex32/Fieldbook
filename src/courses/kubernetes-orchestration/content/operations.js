import { lesson } from './lesson.js';
import { s } from './sources.js';
import { cedarPacket, cedarRestoreRecord } from './cedar-evidence.js';

export const delivery = [
  lesson({
    id: 'who-owns-desired-state', title: 'Who owns the next version?',
    summary: 'Explain where the team records the next release, how it describes that release and what keeps the cluster in step.',
    intro: true, minutes: 6, prerequisites: ['authorise-identities', 'roll-a-deployment'],
    intuition: 'A team edits the running Cedar Deployment for a quick fix. Overnight, a program restores a different image value. Two actors thought they owned the same decision.',
    concepts: [
      ['Separate inputs and running objects', 'One team reviews a versioned description of the desired state. A rendering tool fills in the values in a reusable template to produce complete object descriptions. Those descriptions still need a tool or controller to apply them through an application programming interface (API) server.'],
      ['Decide who keeps the live state in line', 'A release process can apply once, or a controller can observe live state and repeatedly try to match it to a reviewed description. **Drift** is a difference between the intended declaration and live state. Agree which actor owns a field, especially when another controller changes it as part of running the workload.'],
    ],
    sources: [s.controllers, s.charts, s.gitops],
  }),
  lesson({
    id: 'package-a-release', title: 'Package and inspect a release',
    summary: 'Check what a release package would send to each cluster before allowing the installation.',
    minutes: 14, prerequisites: ['who-owns-desired-state', 'read-api-objects'],
    relevance: 'Refresh [Infrastructure as code](#course/infrastructure-cloud-architecture/infrastructure-as-code) to connect reviewed inputs with the running system.',
    intuition: 'Two sites use the same Cedar package, with different ingress names and resources. The reviewer needs to see what each site will actually submit.',
    concepts: [
      ['Distinguish a chart, its inputs and a release', 'A Helm **chart** packages Kubernetes templates, metadata and default values. Values customise the render. A Helm **release** is an installation of a chart with a selected configuration. Chart version and application image version can move independently. Pin both inputs, review dependencies and render the final objects for the intended environment.'],
      ['Read the generated output', 'Check the rendered namespaces, selectors, identities, ports and resource changes. The command helm template cedar ./cedar -f west-values.yaml renders locally from a chart and site values. Application programming interface (API) validation or admission must still be checked against the intended environment. Helm upgrade changes a release. Helm rollback can restore an earlier release configuration, while data and external changes need separate recovery.'],
      ['Use an overlay when composition is enough', 'Kustomize can apply an **overlay**, a set of changes to a shared **base** of Kubernetes objects. This is useful when only a few declared fields differ between sites. Choose based on the package’s sharing and ownership needs. A custom resource definition extends the cluster API with a new object type. Plan its lifecycle explicitly. Helm does not upgrade or delete definitions placed in the chart’s crds directory.'],
    ],
    examples: [['Review Cedar’s two outputs', 'Chart 1.4.0 renders Service port 80 in both sites. Site-east values set targetPort 8080 and site-west values set 8081. The live Cedar build listens only on 8080. The west render is syntactically valid and has the wrong backend destination. Align the value with the application contract and recheck the rendered object.']],
    practice: [
      ['The app digest changed but the chart version and values path look familiar. What artefact shows exactly which image is proposed?', 'The rendered workload manifest shows its image reference. Check the exact digest and the reviewed inputs that produced it.'],
      ['How many Helm releases can two sites run from the same chart?', 'Each site can have its own release from the same package and configure it with different values. The chart itself describes the shared package.'],
    ],
    sources: [s.charts, s.helm, s.overlays],
  }),
  lesson({
    id: 'extend-with-operators', title: 'Decide where an operator belongs',
    summary: 'Explain how Kubernetes can accept a new kind of request and how a controller can act on it.',
    minutes: 14, prerequisites: ['package-a-release', 'reconcile-replicas'],
    intuition: 'The Cedar team wants the cluster to take verified, versioned backups according to a declaration and expose the last successful recovery point.',
    concepts: [
      ['Extend the vocabulary of the API', 'A **CustomResourceDefinition** (CRD) tells the application programming interface (API) about a new type of object. It also gives the schema, the rules for which fields that object can contain. A **custom resource** is an object of that type. The API can validate and store an object after registration. A program still has to read the object and carry out the requested work, such as making a backup.'],
      ['Put repeated operational knowledge in a controller', 'An **operator** uses a controller to manage application-specific steps from custom resources. For Cedar it can request a backup job, observe whether it completed, and record an application-level result. Use stable operation identities so repeating a reconcile after an interruption can find existing work instead of creating duplicate backups.'],
      ['Review ownership and deleting with data present', 'Identify who installs the CRD, who upgrades its schema and who gives the controller permission to act. Check status and reconcile errors separately from the resource spec. Test repeated requests, interrupted work and recovery on synthetic data before granting write powers. Understand the effect of deleting a CRD or an object that owns other resources.'],
    ],
    examples: [['Resume a backup observation', 'The controller creates a backup identified by dataset version 42, then restarts before writing success. On restart it looks up backup 42 and reads its outcome. If the backup exists and is verified, the controller can report it without starting a second copy. A stored schedule by itself would not establish any verified backup.']],
    practice: [
      ['A backup custom resource is accepted and the controller is unavailable. What can you infer about the requested backup?', 'The API accepted the declaration. There is no new backup evidence from the operator. Inspect the controller and the last observation before assuming work occurred.'],
      ['Which evidence shows that a backup operator survived loss of its prior process?', 'Re-run reconciliation after interruption and show that it found or resumed the same operation identity, published a verified result and avoided duplicate writes.'],
    ],
    sources: [s.crds, s.operators, s.controllers, s.owners, s.charts],
  }),
  lesson({
    id: 'reconcile-from-git', title: 'Reconcile reviewed declarations from Git',
    summary: 'Check what Git asks for, what the delivery tool applied and whether the catalogue works.',
    minutes: 14, prerequisites: ['extend-with-operators', 'roll-a-deployment'],
    intuition: 'An emergency edit changes the running Cedar image. The Git repository still asks for the earlier version. The delivery controller needs a clear policy for which version to keep.',
    concepts: [
      ['Pull a version that can be identified later', 'In the OpenGitOps model, the repository says what should run. A reviewed version stays fixed. The delivery agent fetches it automatically and keeps comparing it with the running system so it can bring the two into line. Record the reviewed revision and pinned dependencies. The delivery agent compares the rendered target with what it observes from the Kubernetes application programming interface (API).'],
      ['Distinguish sync, drift repair and health', 'In the Argo continuous delivery project (Argo CD), automated sync can apply a new desired revision. You can configure it to remove resources that disappear from Git, a step called **pruning**. A separate **self-healing** setting controls whether it repairs changes made directly to the cluster. A synced representation indicates alignment with the controller’s comparison rules. Verify Deployment health and representative requests separately. Argo CD can render Helm charts while Argo CD owns the live sync lifecycle.'],
      ['Recover where the desired version is owned', 'Commit a reviewed revert or correction when delivery is owned through Git. If someone must make an emergency edit directly, agree on how the delivery controller should handle it. Record when the edit expires and who takes responsibility for it. Avoid continuous conflicts on fields such as replica count when an autoscaler owns them. Check data compatibility before restoring an earlier workload revision.'],
    ],
    figure: true,
    figureAfter: 'Pull a version that can be identified later',
    examples: [['Recover a Git-owned release', 'Revision b asks for Cedar v2. Its Pod template reaches the cluster but the replacement never becomes ready. A reviewed revision c restores the known-compatible v1 template. Verify that c is the version the controller selected, then check available copies and a normal catalogue response. Any data migration has its own recovery decision.']],
    practice: [
      ['An operator edits one live field while self-healing is enabled and the Git target is unchanged. What might the controller do?', 'It may reapply the declared value after observing drift. Send an authorised correction through the versioned source or agree an explicit temporary override.'],
      ['The repository removes an object but pruning is disabled. What should you check before declaring the object gone?', 'Observe the live object and the controller’s comparison and sync decisions. Removing it from the target does not by itself delete the live object with prune disabled.'],
    ],
    sources: [s.gitops, s.argo, s.argoHelm, s.deployment],
  }),
];

export const recovery = [
  lesson({
    id: 'when-the-dashboard-turns-red', title: 'What changed when a request began to fail?',
    summary: 'Record what the reader sees, find the first step that fails and decide which repair fits the evidence.',
    intro: true, minutes: 6, prerequisites: ['follow-a-service', 'reconcile-from-git'],
    intuition: 'Cedar reports a saved release, but readers see errors. At the same time a platform worker has gone quiet. Which event should guide the next check?',
    concepts: [
      ['Start at the observed symptom', 'Record what failed and when, including an ordinary request that should succeed. A symptom is an observed result. A hypothesis is an explanation you can check against evidence from a relevant boundary. A nearby change in time provides a lead.'],
      ['Contain and verify', 'A safe response limits further changes while you compare plausible causes. Once you have a bounded repair, check the same user path again and look at the workload and dependency state. Note outcomes you could not observe during the incident.'],
    ],
    sources: [s.debug, s.logs, s.deployment],
  }),
  lesson({
    id: 'read-cluster-evidence', title: 'Trace a symptom to its failing boundary',
    summary: 'Use the cluster and application records to decide what to check after a catalogue request fails.',
    minutes: 15, prerequisites: ['when-the-dashboard-turns-red', 'follow-a-service', 'schedule-a-pod'],
    intuition: 'A client receives an error five minutes after a release. Changing the app, scheduler or gateway before finding the failed boundary can introduce a second problem.',
    concepts: [
      ['Scope the observation and read the state', 'Confirm the context, namespace, time window and expected version. Inspect the Deployment and its Pod status, then recent events. A Pod with no node and a scheduling failure has a different next check from an assigned Pod with an image pull failure. Conditions describe observations and may be stale when the component that reports them is unavailable.'],
      ['Use outputs that answer different questions', 'Container logs record output written by a process. Previous container output can help after a restart if still present. Events describe cluster actions or observed issues and have limited retention. Resource metrics such as those from Metrics Server serve current resource views and autoscaling. Service error and latency trends need an application or ingress metrics path and historical storage.'],
      ['Test a boundary and keep the time window', 'In the Cedar example, run `kubectl get pods -n cedar`. Replace POD_NAME with a catalogue Pod name from the list in `kubectl describe pod POD_NAME -n cedar` and `kubectl logs -n cedar POD_NAME -c catalogue`. Add `--previous` to the logs command for a previous container instance if its logs are still available. Check backends with `kubectl get endpointslices -n cedar`. Compare a known healthy version or replica against the failed one. Once the Domain Name System (DNS) resolves the name, check which Pods the Service selects. Then check whether they are ready, which port the Service uses and what the application returns.'],
    ],
    examples: [['Distinguish absence from an image error', 'Pod cedar-a has no node and reports FailedScheduling due to memory on eligible nodes. Pod cedar-b is assigned and reports ImagePullBackOff. For cedar-a inspect assigned requests and filters. For cedar-b inspect the image digest, registry reachability and authorised pull access. A registry change cannot fix a node budget.']],
    practice: [
      ['The rollout is synced, a Pod has a node, and its restart count rises. What two observations distinguish a memory kill from a readiness-only failure?', 'Inspect the last termination reason and resource history. An OOMKilled termination supports a memory-related explanation. A failed readiness probe alone removes the Pod from normal traffic without restarting the container.'],
      ['A Service suddenly has zero ready endpoints. Its name still resolves. What should you compare next?', 'Compare selector labels, EndpointSlice conditions and Pod readiness. DNS resolution established only that the caller could resolve the stable name.'],
    ],
    sources: [s.debug, s.logs, s.metrics, s.probes, s.endpoints],
  }),
  lesson({
    id: 'recover-a-release', title: 'Recover a stalled service safely',
    summary: 'Match a repair to the failed boundary and verify that representative requests work again.',
    minutes: 17, prerequisites: ['read-cluster-evidence', 'reconcile-from-git', 'roll-a-deployment'],
    intuition: 'Cedar needs three available replicas. The deployment and node traces suggest different reasons why the third copy is missing.',
    concepts: [
      ['Preserve evidence while you reduce change', 'Record the current revision, available copies, node conditions, endpoint readiness and a representative response. Pause further promotion while investigating. A stalled rollout does not automatically undo the revision. A PodDisruptionBudget constrains eligible voluntary evictions, for example during a drain. A Deployment rollout uses the Deployment’s availability settings.'],
      ['Match the intervention to evidence', 'If the failure follows a new template and the replacement is running but unready, review the failing readiness contract and a known-compatible prior revision. If the extra Pod is unassigned after a worker loss, restore eligible capacity. Reverting a template leaves a placement shortage in place. In a Git-owned deployment carry the template repair through reviewed desired state.'],
      ['Confirm the same path after recovery', 'A healthy replica summary means the observed workload has recovered that condition. Route a representative request through the normal Service and inspect its expected content and response. Record what data version was tested and how long the service met the required signal. Escalate to the appropriate data or infrastructure owner if the check fails.'],
    ],
    examples: [['Read two traces with the same initial count', 'Desired replicas are 3 and available is 2. In trace A, one assigned v2 Pod fails readiness after a later restart. In trace B, West is lost with two v1 Pods. One replacement fits on East and the other remains unassigned. A reviewed template revert addresses A if v1 is compatible. Restoring feasible placement addresses B. Both need the same request verification after repair.']],
    lab: 'recovery',
    labPrompt: 'Inspect the evidence and compare the wrong repair with the matching repair. Verify the approved response after each fault. Replay with a stale response to see when three ready endpoints still leave recovery unverified.',
    practice: [
      ['Three healthy replicas exist and the eviction budget prevents draining the next node. Can the rollout surge setting alone make that eviction eligible?', 'No. The eviction decision uses the disruption budget and observed availability. Review the remaining capacity and the applicable eviction policy before continuing maintenance.'],
      ['A revert restores three available copies, but the normal request still returns the wrong dataset version. Which recovery claim is supported?', 'The replica-count condition recovered. The service’s data contract still fails the representative request, so the incident is not verified as recovered.'],
    ],
    sources: [s.deployment, s.disruptions, s.debug, s.argo],
  }),
  lesson({
    id: 'operate-a-restricted-site', title: 'Operate a cluster with restricted connectivity',
    summary: 'Plan what Cedar needs on site to keep serving requests and recover when its outside connection goes down.',
    minutes: 17, prerequisites: ['protect-stateful-data', 'recover-a-release', 'run-with-less-privilege'],
    relevance: 'Review [location constraints and disconnected sites](#course/infrastructure-cloud-architecture/restricted-and-hybrid) and [recovery objectives](#course/infrastructure-cloud-architecture/recovery-objectives) before setting a recovery target. For rack and site choices, review [availability and failure domains](#course/infrastructure-cloud-architecture/ha-and-failure-domains).',
    intuition: 'The Cedar laboratory must serve requests when its uplink is down. The people operating on-premises infrastructure also own the load-balancer path, the data and the cluster lifecycle.',
    concepts: [
      ['List which artefacts and services must be local', 'List the approved image identifiers, or digests, for Kubernetes itself, its add-ons and Cedar. Include the versions you would return to if a release fails. Use the approved transfer process to bring packages, charts, dependencies and the material used to verify trust onto the site. A private mirror can serve that material inside the boundary. Verify resolved content and access using a clean eligible worker. A cached image on one existing node is insufficient evidence about recovery.'],
      ['Assign an owner to each infrastructure dependency', 'With kubeadm, the operators bootstrap the control plane and nodes and install the Pod network add-on. The difference between component versions is called **version skew**. Check which differences Kubernetes supports and follow the upgrade order for the release. A bare-metal LoadBalancer Service needs an implementation that allocates and announces addresses, such as MetalLB. Identify local name, time, identity, storage and routing services and test the platform’s actual rootless or non-root settings.'],
      ['Plan for control-plane and data recovery', 'A highly available application programming interface (API) needs a reachable listener and a healthy backing store. In a three-member etcd cluster a voting majority is two, so one member failure can be tolerated if the others still communicate. Place members where one failure, such as a rack losing power, is unlikely to take down more than one member. The parts that can fail together make up a **failure domain**. Test restoration of an etcd backup separately from application data. If the local registry or approved Git mirror fails, existing workloads may keep serving while cold starts or changes fail.'],
    ],
    figure: true,
    figureAfter: 'Assign an owner to each infrastructure dependency',
    examples: [
      ['Exercise an approved disconnected interval', 'Cedar has a three-member etcd cluster split across three independent racks. One rack loses power. Two members that can still talk to each other have a **quorum**, the majority needed to make decisions. On a different eligible worker with a cold image cache, verify that the Cedar rollback digest pulls from the local registry, the volume mounts, and catalogue requests pass. Check which status is still known when the central dashboard is unreachable.'],
      ['Check a timed index restore', cedarRestoreRecord],
    ],
    practice: [
      ['A three-member etcd cluster places two members on one rack. What does the loss of that rack do to quorum?', 'It leaves one voting member. A majority of three requires two, so the remaining member cannot provide quorum.'],
      ['A disconnected site can load its running web page but replacement Pods fail to pull the last approved image. What should a new readiness rehearsal prove?', 'Prove that a clean eligible worker can pull and verify the pinned release and recovery images from the local approved source. Then verify startup and a representative response without the uplink.'],
    ],
    sources: [s.kubeadm, s.ha, s.etcd, s.skew, s.metal, s.users, s.gitops],
  }),
  lesson({
    id: 'rehearse-cedar', title: 'Rehearse a release for the Cedar catalogue',
    summary: 'Collect what a colleague needs to decide whether Cedar is ready to release and verify that it can recover.',
    minutes: 18, prerequisites: ['operate-a-restricted-site', 'scale-work-and-nodes', 'recover-a-release'],
    intuition: 'Cedar has a maintenance window to publish a new index reader. The release must hold three available copies during an ordinary update and recover a verified response after one simulated failure.',
    concepts: [
      ['Make the release claim falsifiable', 'Record the number of copies, the resources each needs and how many old and new copies may run together. Say what each copy must do before it can receive traffic and what a normal request should return. List the resources available on each node to show where the extra copy can run. Record the normal edge-to-Pod route, what persistent backing is read and which identity can edit the declaration.'],
      ['Rehearse a success and a failure', 'Record the reviewed source revision and the local release and rollback digests. Capture a healthy rollout trace and a contrasting blocked trace, then carry out the matching repair in the synthetic stepper. If a node-loss case drops below the ordinary rollout floor, report that shortfall and the time or steps to recover.'],
      ['Separate proof of placement, health and recoverability', 'A placed copy is an input to readiness. A ready copy helps establish an available backend. A representative request tests the user outcome. For the stored index, cite the verified restore point and compare it with the allowed data-loss window. Mark locally verified facts and untested dependencies explicitly.'],
    ],
    examples: [['Replay the Cedar evidence packet', cedarPacket]],
    applications: 'Use the [capstone](#course/kubernetes-orchestration/assessment/cedar-release-rehearsal) to prepare your own packet. Include the initial inputs and step sequence so a colleague can reproduce each observed outcome in the browser.',
    practice: [
      ['Your design requires 3 available copies during updates. East fits the surge request but the new Pod fails readiness. What does the packet need to show?', 'Show the three old copies still available, the extra Pod unready, the unchanged availability floor and the matched corrective action. Then record the normal request and data version after recovery.'],
      ['A prepared route, release and backup all look correct on paper. What independent evidence would you seek for the offline requirement?', 'Verify pull and startup from a clean eligible worker and read the approved data through the normal local route during a controlled disconnect. Record the actual release and data versions observed.'],
    ],
    sources: [s.deployment, s.resources, s.endpoints, s.storage, s.gitops, s.kubeadm],
  }),
];
