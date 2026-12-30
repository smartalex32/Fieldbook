import { lesson } from './lesson.js';
import { s } from './sources.js';
import { cedarPacket, cedarRestoreRecord } from './cedar-evidence.js';

export const delivery = [
  lesson({
    id: 'who-owns-desired-state', title: 'Who owns the next version?',
    summary: 'Explain where the team records the next release, how it describes that release and what keeps the cluster in step.',
    intro: true, minutes: 6, prerequisites: ['authorise-identities', 'roll-a-deployment'],
    intuition: 'Two people keep changing the same thermostat. Which setting will stick?',
    concepts: [
      ['Separate inputs and running objects', 'Rendering makes a file. Applying sends the finished description to the cluster. One team reviews a versioned description of the desired state. A rendering tool fills in the values in a reusable template to produce complete object descriptions. Those descriptions still need a tool or controller to apply them through an application programming interface (API) server.'],
      ['Decide who keeps the live state in line', 'A release process can apply once, or a controller can observe live state and repeatedly try to match it to a reviewed description. **Drift** is a difference between the intended declaration and live state. Agree which actor owns a field, especially when an autoscaler changes the number of copies as demand changes. Try the count experiment in [the release lesson](#course/kubernetes-orchestration/package-a-release).'],
    ],
    sources: [s.controllers, s.charts, s.gitops],
  }),
  lesson({
    id: 'package-a-release', title: 'Package and inspect a release',
    summary: 'Check what a release package would send to each cluster before allowing the installation.',
    minutes: 14, prerequisites: ['who-owns-desired-state', 'read-api-objects'],
    relevance: 'Refresh [Infrastructure as code](#course/infrastructure-cloud-architecture/infrastructure-as-code) to connect reviewed inputs with the running system.',
    intuition: 'The same recipe works at the east branch. Why does the west branch send requests to an empty desk?',
    concepts: [
      ['Distinguish a chart, its inputs and a release', 'A Helm **chart** packages Kubernetes templates, metadata and default values. Site values fill in details such as port numbers. A Helm **release** is an installation of a chart with a selected configuration. Chart version and application image version can move independently. Pin both inputs, review dependencies and render the final objects for the intended environment.'],
      ['Read the generated output', 'Check the rendered namespaces, selectors, identities, ports and resource changes. Check who sets the replica count too. If a delivery controller keeps applying three while the autoscaler requests four, the two can undo each other. To give the count to the autoscaler, leave `spec.replicas` out of the file that delivery applies. Plan the handover first. Removing the field can briefly drop the count to the default of one.\n\nHelm 4 is the current major version. These examples use Helm 3, which receives security patches until 10 February 2027. Check your installed version. For this example, assume the chart is in the local cedar directory and the site file is available. Then `helm template cedar ./cedar -f west-values.yaml` renders a release named cedar locally. The -f option supplies the site values. Review privately because output can contain credentials. Application programming interface (API) validation or admission must still be checked against the intended environment. Helm upgrade changes a release. Helm rollback can restore an earlier release configuration, while data and external changes need separate recovery. Helm records the rollback as a new revision, keeping both the failed release and the return in its history.'],
      ['Use an overlay when composition is enough', 'Kustomize can apply an **overlay**, a set of changes to a shared **base** of Kubernetes objects. This is useful when only a few declared fields differ between sites. For example, keep the Service target port at 8080 and add a site annotation in West. An annotation is a note attached to the object. This separate example keeps the correct port in both sites. A custom resource definition extends the cluster API with a new object type. Plan its lifecycle explicitly. Helm creates definitions in the chart’s `crds` directory at installation. It skips them on upgrade and rollback and does not delete them automatically.'],
    ],
    lab: 'count-owner',
    labPrompt: 'Set Delivery writes count to No. This represents omitting spec.replicas so the autoscaler owns the count. Which change stops repeating?',
    examples: [['Review Cedar’s two outputs', 'Chart 1.4.0 renders Service port 80 in both sites. Site-east values set targetPort 8080 and site-west values set 8081. The live Cedar build listens only on 8080. The west render is syntactically valid and has the wrong backend destination. Align the value with the application contract and recheck the rendered object.']],
    practice: [
      ['The app digest changed but the chart version and values path look familiar. What artefact shows exactly which image is proposed?', 'The rendered workload manifest shows its image reference. Check the exact digest and the reviewed inputs that produced it.'],
      ['How many Helm releases can two sites run from the same chart?', 'Each site can have its own release from the same package and configure it with different values. The chart itself describes the shared package.'],
    ],
    sources: [s.charts, s.helm, s.helmSupport, s.helmTemplate, s.overlays],
  }),
  lesson({
    id: 'extend-with-operators', title: 'Decide where an operator belongs',
    summary: 'Explain how Kubernetes can accept a new kind of request and how a controller can act on it.',
    minutes: 14, prerequisites: ['package-a-release', 'reconcile-replicas'],
    intuition: 'The backup clerk restarts halfway through the paperwork. Has the copy already been made?',
    lab: 'replay-backup',
    labPrompt: 'The first pass stopped after copying. Move the interruption to before the copy. What must the next pass create?',
    concepts: [
      ['Extend the vocabulary of the API', 'A **CustomResourceDefinition** (CRD) tells the application programming interface (API) about a new type of object. It also gives the schema, the rules for which fields that object can contain. A **custom resource** is an object of that type. The API can validate and store an object after registration. A program still has to read the object and carry out the requested work, such as making a backup.'],
      ['Put repeated operational knowledge in a controller', 'An **operator** uses a controller to manage application-specific steps from custom resources. For Cedar it can request a backup job, observe whether it completed, and record an application-level result. Use stable operation identities so running the controller again after an interruption can find existing work instead of creating duplicate backups.'],
      ['Review ownership and deleting with data present', 'Identify who installs the CRD, who upgrades its schema and who gives the controller permission to act. Check status and reconcile errors separately from the resource spec. Test repeated requests, interrupted work and recovery on synthetic data before granting write powers. Deleting the CRD deletes every backup request of that type. Deleting an owner can also delete objects it owns. A **finalizer** is a marker that makes Kubernetes wait for cleanup. The object stays in a deleting state until its controller removes the marker. Whether the backup copy itself survives depends on what the operator does.'],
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
    intuition: 'The release page says the change was applied, but no new reader can serve the index.',
    lab: 'sync-health',
    labPrompt: 'The template matches but the new reader fails. Make it ready. Then turn off application of the change. What remains unknown?',
    concepts: [
      ['Pull a version that can be identified later', 'Git records versions of files in a repository. Call the baseline a, the change b and the reviewed revert c. In the OpenGitOps model the repository says what should run. A reviewed version stays fixed. The delivery agent fetches it automatically and keeps comparing it with the running system so it can bring the two into line. Record the reviewed revision and pinned dependencies. The delivery agent compares the rendered target with what it observes from the Kubernetes application programming interface (API).'],
      ['Distinguish sync, drift repair and health', 'In the Argo continuous delivery project (Argo CD), automated sync can apply a new desired revision. You can configure it to remove resources that disappear from Git, a step called **pruning**. A separate **self-healing** setting controls whether it repairs changes made directly to the cluster. Sync means the fields being compared agree. Health asks whether the running service works. Verify Deployment health and representative requests separately. Argo CD can render Helm charts while Argo CD owns the live sync lifecycle.'],
      ['Recover where the desired version is owned', 'Commit a reviewed revert or correction when delivery is owned through Git. If someone must make an emergency edit directly, agree on how the delivery controller should handle it. Record when the edit expires and who takes responsibility for it. Avoid continuous conflicts on fields such as replica count when an autoscaler owns them. Check data compatibility before restoring an earlier workload revision. Cedar v1 can still read its unchanged index. In a separate database example, suppose v2 renames a column from name to title. A return to v1 leaves the new column name in place. The old program looks for name and cannot read its data.'],
    ],
    examples: [['Recover a Git-owned release', 'Revision b asks for Cedar v2. Its Pod template reaches the cluster but the replacement never becomes ready. A reviewed revision c restores the known-compatible v1 template. Verify that c is the version the controller selected, then check available copies and a normal catalogue response. Any data migration has its own recovery decision.']],
    practice: [
      ['Someone edits one live field while self-healing is enabled and the Git target is unchanged. What might the controller do?', 'It may reapply the declared value after observing drift. Send an authorised correction through the versioned source or agree an explicit temporary override.'],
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
    intuition: 'The first failed search appears just after a release. Did the release cause it?',
    concepts: [
      ['Start at the observed symptom', 'A Hypertext Transfer Protocol (HTTP) response with status 200 reports success. Check the contents too. Record what failed and when, including an ordinary request that should succeed. A symptom is an observed result. A hypothesis is an explanation you can check against evidence from a relevant boundary. A nearby change in time provides a lead.'],
      ['Contain and verify', 'A safe response limits further changes while you compare plausible causes. Once you have a bounded repair, check the same user path again and look at the workload and dependency state. Note outcomes you could not observe during the incident.'],
    ],
    sources: [s.debug, s.logCommand, s.logs, s.deployment],
  }),
  lesson({
    id: 'read-cluster-evidence', title: 'Trace a symptom to its failing boundary',
    summary: 'Use the cluster and application records to decide what to check after a catalogue request fails.',
    minutes: 15, prerequisites: ['when-the-dashboard-turns-red', 'follow-a-service', 'schedule-a-pod'],
    intuition: 'Two readers are in the Pending phase. Which one has actually reached a machine?',
    concepts: [
      ['Scope the observation and read the state', 'In an authorised training context, confirm the cluster, namespace, time window and expected version. Start with `kubectl get pods -n cedar -o wide`. The -n option names the namespace. The -o option chooses an output format. The wide output includes the assigned node. In the example below both Pods are in the Pending phase. The STATUS column may show a more specific reason, so cedar-b can appear as ImagePullBackOff while cedar-a appears as Pending. Inspect the Deployment and its Pod status, then recent events. A Pod with no node and a scheduling failure has a different next check from an assigned Pod with an image pull failure. FailedScheduling means placement failed. ImagePullBackOff means a failed download is waiting for another try. Conditions describe observations and may be stale when the component that reports them is unavailable.'],
      ['Use outputs that answer different questions', 'Container logs record output written by a process. Previous container output can help after a restart if still present. Events describe cluster actions or observed issues. Kubernetes keeps them for one hour by default. Logs and metrics have their own retention rules. Resource metrics such as those from Metrics Server serve current resource views and autoscaling. Service error and latency trends need an application or ingress metrics path and historical storage.'],
      ['Test a boundary and keep the time window', 'Use the authorised training context. Replace POD_NAME with a catalogue Pod from step 1. The -c option selects the container and -l filters by label. Keep any sensitive output private.\n\n1. `kubectl get pods -n cedar` lists the Pods. Which one failed?\n2. `kubectl describe pod POD_NAME -n cedar` shows its placement and events. Did it get a node?\n3. `kubectl logs -n cedar POD_NAME -c catalogue` reads the current log. What did the program report?\n4. `kubectl logs -n cedar POD_NAME -c catalogue --previous` asks for the previous instance’s log if retained. What happened before the restart?\n5. `kubectl get endpointslices -n cedar -l kubernetes.io/service-name=cedar` filters the backend lists by Service label. Which addresses are ready?\n\n Compare a known healthy version or replica against the failed one. Once the Domain Name System (DNS) resolves the name, check which Pods the Service selects. Then check whether they are ready, which port the Service uses and what the application returns.'],
    ],
    examples: [['Distinguish absence from an image error', 'Pod cedar-a has no node and reports FailedScheduling due to memory on eligible nodes. Pod cedar-b is assigned and reports ImagePullBackOff. For cedar-a inspect assigned requests and filters. For cedar-b inspect the image digest, registry reachability and authorised pull access. A registry change cannot fix a node budget.']],
    practice: [
      ['The rollout is synced, a Pod has a node, and its restart count rises. What two observations distinguish a memory kill from a readiness-only failure?', 'Inspect the last termination reason and resource history. An out-of-memory termination (OOMKilled) supports a memory-related explanation. A failed readiness probe alone removes the Pod from normal traffic without restarting the container.'],
      ['A Service suddenly has zero ready endpoints. Its name still resolves. What should you compare next?', 'Compare selector labels, EndpointSlice conditions and Pod readiness. DNS resolution established only that the caller could resolve the stable name.'],
    ],
    sources: [s.debug, s.logCommand, s.logs, s.metrics, s.probes, s.endpoints],
  }),
  lesson({
    id: 'recover-a-release', title: 'Recover a stalled service safely',
    summary: 'Match a repair to the failed boundary and verify that representative requests work again.',
    minutes: 17, prerequisites: ['read-cluster-evidence', 'reconcile-from-git', 'roll-a-deployment'],
    intuition: 'Only two of three catalogue desks are serving. Should you replace the software or the machine?',
    concepts: [
      ['Preserve evidence while you reduce change', 'Record the current revision, available copies, node conditions, endpoint readiness and a representative response. Pause further promotion while investigating. A stalled rollout does not automatically undo the revision. A PodDisruptionBudget limits some planned removals, such as moving work off a node for maintenance. A Deployment rollout uses the Deployment’s availability settings.'],
      ['Match the intervention to evidence', 'Two faults can both leave two of three readers working. In the first, a reader has a machine but fails its check. In the second, a machine is lost and the third reader has nowhere to run.\n\n**Release fault.** The rollout succeeded. A later restart exposed a fault in a new setting. Check that v1 can still read the data. For a Git-owned release, review and apply the revert through Git.\n\n**Worker fault.** East has 250 millicores (mCPU) and 256 mebibytes (MiB) free. The waiting reader needs 500 mCPU and 512 MiB. Restore eligible capacity. Changing the template alone leaves the shortage in place.'],
      ['Confirm the same path after recovery', 'Check how many copies are ready, then check the Hypertext Transfer Protocol (HTTP) reply. A 200 status can still carry the wrong index. Route a representative request through the normal Service and inspect its expected content and response. Record what data version was tested and how long the service met the required signal. Escalate to the appropriate data or infrastructure owner if the check fails.'],
    ],
    examples: [['Read two traces with the same initial count', 'Desired replicas are 3 and available is 2. In trace A, one assigned v2 Pod fails readiness after a later restart. The v2-c log shows that a setting added in v2 fails when a reader restarts. The other two v2 readers have not restarted yet. In trace B, West is lost with two v1 Pods. By default Kubernetes normally waits about five minutes after marking a node unreachable before evicting ordinary Pods. This trace starts after that wait. One replacement fits on East and the other remains unassigned. A reviewed template revert addresses A if v1 is compatible. Restoring feasible placement addresses B. Both need the same request verification after repair.']],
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
    intuition: 'The outside link is down. Can a brand-new machine start the catalogue from local supplies?',
    lab: 'rack-fault',
    labPrompt: 'With the first rack down, pair two voters there. Can the remaining member decide? Now lose the second rack instead.',
    concepts: [
      ['List which artefacts and services must be local', 'List the approved image identifiers, or digests, for Kubernetes itself, its add-ons and Cedar. Include the versions you would return to if a release fails. Use the approved transfer process to bring packages, charts, dependencies and keys for checking package and image signatures onto the site. Install the certificate each new machine needs to trust the local registry. Set up the authorised login used to pull images. Check expiry dates and test both steps without the outside link. A private mirror can serve that material inside the boundary. Verify resolved content and access using a clean eligible worker. A cached image on one existing node is insufficient evidence about recovery.'],
      ['Assign an owner to each infrastructure dependency', 'With kubeadm, administrators bootstrap the cluster, meaning they set up the first working control plane and nodes, and install the Pod network add-on. Client certificates created by kubeadm last one year by default. A kubeadm control-plane upgrade normally renews them. Administrators can also renew them by command. The difference between component versions is called **version skew**. Check which differences Kubernetes supports and follow the upgrade order for the release. A bare-metal LoadBalancer Service needs an implementation that allocates and announces addresses, such as MetalLB. Identify local name, time, identity, storage and routing services and test the platform’s actual rootless or non-root settings.'],
      ['Plan for control-plane and data recovery', 'A rack is a cabinet that holds several machines. A highly available application programming interface (API) needs a reachable listener and a healthy backing store. In a three-member etcd cluster a voting majority is two, so one member failure can be tolerated if the others still communicate. Place members where one failure, such as a rack losing power, is unlikely to take down more than one member. The parts that can fail together make up a **failure domain**. Without a majority, the cluster cannot save changes or place new Pods. Running readers may keep serving.\n\nAn etcd backup holds the cluster’s object records, including Secrets, so protect it. It leaves out files on the index volume. In a full recovery from a snapshot, stop all API servers, restore etcd following the instructions for that version and restart the API servers. Recheck the cluster and restore application data separately. If the local registry or approved Git mirror fails, existing workloads may keep serving while cold starts or changes fail.'],
    ],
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
    intuition: 'A librarian wants proof that tomorrow’s release will work during a disconnection. Which records would convince them?',
    lab: 'cedar-decision',
    labPrompt: 'Remove the maintenance job. How many workers can take the first copy? Does the decision change? Restore the job and change the stale reply to an approved one. Then try the earlier backup. Which checks fail?',
    concepts: [
      ['Make the release claim falsifiable', 'Say what result would stop the release. Even a successful reply fails if it carries the wrong index. Count processor capacity in millicores (mCPU) and memory in mebibytes (MiB). Record the number of copies, the resources each needs and how many old and new copies may run together. Say what each copy must do before it can receive traffic and what a normal request should return. List the resources available on each node to show where the extra copy can run. Record the normal edge-to-Pod route, what persistent backing is read and which identity can edit the declaration.'],
      ['Rehearse a success and a failure', 'Record the reviewed source revision and the local release and rollback digests. Start each rehearsal from its named baseline. The worker failure starts before maintenance. Capture a healthy rollout trace and a contrasting blocked trace, then carry out the matching repair in the synthetic stepper. If a node-loss case drops below the ordinary rollout floor, report that shortfall and the time or steps to recover.'],
      ['Separate proof of placement, health and recoverability', 'First find where the copy runs. Then check whether it is ready to receive requests. Finally ask for CED-42 through the normal route and check that the answer uses index-042. For the stored index, cite the verified restore point and compare it with the allowed data-loss window. Mark locally verified facts and untested dependencies explicitly.'],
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
