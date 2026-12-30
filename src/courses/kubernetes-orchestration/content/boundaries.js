import { lesson } from './lesson.js';
import { s } from './sources.js';

export const accessAndData = [
  lesson({
    id: 'stable-addresses-and-data', title: 'Keep names and data stable',
    summary: 'Explain how the catalogue keeps the same address and data when a new copy takes over.',
    intro: true, minutes: 6, prerequisites: ['choose-workload'],
    intuition: 'A new librarian takes over. Visitors still need the same phone number and the same records.',
    concepts: [
      ['Give callers a stable destination', 'A replacement Pod can have a different Internet Protocol (IP) address. A **Service** gives clients a stable destination while the copies that answer requests change. Each answering copy is a **backend**. The service name is resolved by the Domain Name System (DNS). A port identifies which network endpoint on an address should receive the connection.'],
      ['Decide which data must outlive the copy', 'A Pod can mount a **volume**, which makes storage available as files or as a raw device depending on its configuration. Temporary scratch space can go away with a Pod. Files required after replacement need a backing store with the appropriate lifetime and a recovery plan.'],
    ],
    sources: [s.services, s.dns, s.emptyDir, s.storage],
  }),
  lesson({
    id: 'follow-a-service', title: 'Follow a Service to a ready backend',
    summary: 'Follow a request from the catalogue name to the port on a Pod that is ready to answer.',
    minutes: 14, prerequisites: ['stable-addresses-and-data', 'choose-workload'],
    relevance: 'Review [Network boundaries and port publishing](#course/containerization/network-traffic) for ports and [Cloud network topology](#course/infrastructure-cloud-architecture/cloud-network-topology) for ownership at network boundaries.',
    intuition: 'The catalogue name resolves. Why does no one answer?',
    concepts: [
      ['Start with Pod-to-Pod delivery', 'This example follows two Pods, separate from the three-copy release. The Domain Name System (DNS) looks up addresses. An ordinary Pod has an address on the cluster network. Its containers share a network namespace, a common view of network addresses and ports. A process can use localhost to reach another container in the same Pod. The Pod network connects addresses across nodes subject to the cluster’s traffic policy. A direct connection to a Pod suits a controlled diagnostic because the destination is known. A Service gives callers a stable address while the Pod identities change.'],
      ['Connect the name and port to a Service', 'An ordinary **ClusterIP** Service has a cluster-internal virtual Internet Protocol (IP) address. The full name is `service.namespace.svc.cluster-domain`. Service cedar in namespace cedar becomes `cedar.cedar.svc.cluster.local` when the cluster domain is cluster.local. Cluster DNS, often CoreDNS, returns the address to the client. Clients send to the declared Service port, and cluster forwarding delivers to the backend’s targetPort when an eligible backend exists. A named target such as http (Hypertext Transfer Protocol) refers to the named container port, here 8080.'],
      ['Use labels to find candidates and readiness to qualify them', 'A Service with a selector matches Pods by label. The cluster publishes backend addresses and conditions in **EndpointSlices**, which are objects listing subsets of the available endpoints. A listed address can still be unready. Normal Service routing uses ready backends. Address publication, readiness and successful application response are separate evidence. A Service without a selector can use separately managed EndpointSlices.'],
      ['Select reachability on purpose', 'A NodePort Service normally exposes a port on each node. A LoadBalancer Service requests external reachability from an installed implementation. The default implementation, kube-proxy, or a compatible substitute watches Service and EndpointSlice state and configures forwarding. A **headless Service**, configured with clusterIP set to None, can publish backend addresses instead of a virtual IP.'],
    ],
    examples: [['Trace Cedar over a virtual port', 'Cedar listens on 8080 inside each Pod. Clients use Service port 80. The selector app=cedar finds two Pods, but only one is ready. A request sent to cedar:80 in the same namespace uses the Service path to port 8080 on the ready Pod in this model.']],
    applications: [
      'This internal Service uses the labels and listener from the Cedar Deployment. The service resource exposes one port and targets the named container port.',
      `~~~yaml
apiVersion: v1
kind: Service
metadata:
  name: cedar
  namespace: cedar
spec:
  type: ClusterIP
  selector:
    app: cedar
  ports:
    - port: 80
      targetPort: http
~~~`,
      'A namespace peer addresses cedar on port 80. Its chosen backend has port http mapped to 8080. Change the selector to app: cedr in the lab to compare the resulting endpoint evidence.',
    ].join('\n\n'),
    lab: 'network',
    labPrompt: 'Trace the healthy request, then select the wrong Service selector. Compare DNS, forwarding and backend configuration evidence. Select All matched Pods unready and identify which check now explains the same forwarding failure.',
    practice: [
      ['The Service resolves and selects two Pods, but both are unready. Which evidence distinguishes this from a wrong selector?', 'EndpointSlice conditions can show matched addresses that are unready. A wrong selector has no matched Cedar Pods. Inspect the selector and Pod labels alongside the endpoint conditions.'],
      ['A Service uses port 80 and numeric targetPort 8080. Which port must the application accept on the Pod path?', 'Port 8080. Port 80 is the client-facing Service port, and the forwarding destination is 8080.'],
    ],
    sources: [s.networkModel, s.services, s.dns, s.endpoints, s.virtualIPs],
  }),
  lesson({
    id: 'route-external-requests', title: 'Route a request from outside',
    summary: 'Follow a web request from the public address to the Service that should handle its path.',
    minutes: 13, prerequisites: ['follow-a-service'],
    intuition: 'One entrance serves both the catalogue and the status page. Which sign changes the destination?',
    concepts: [
      ['Separate the edge address from the route', 'A client looks up the address at the edge of the site. A listener accepts the connection. A route chooses a destination using the requested name and path. Follow two candidate Pods here, separately from the three-copy release. An **Ingress** resource contains rules for web requests, such as which Service handles a host and path. An Ingress controller configures the actual proxy or load balancer. Transport Layer Security (TLS) protects the client connection when configured with the matching certificate and listener. Backend transport has its own security requirements.'],
      ['Read which team owns each Gateway resource', 'The Kubernetes Ingress application programming interface (API) is stable and frozen. The project recommends Gateway API for new capabilities. The infrastructure team chooses the implementation through a GatewayClass. The site team uses a Gateway to specify where it should listen. Application teams can maintain separate routes. An HTTPRoute describes how to direct Hypertext Transfer Protocol (HTTP) requests to the systems that answer them. Check that the route is accepted by the intended listener and that references resolve. These resources need an installed, compatible implementation.'],
      ['Confirm the full route', 'A working edge listener can coexist with a route mismatch, no ready endpoints or an incorrect backend port. Compare Domain Name System (DNS) resolution, certificate, route status, Service and Pod response separately. A **service mesh** is a layer that can route or protect connections between workloads.'],
    ],
    examples: [['Check a host and path together', 'The edge listens for catalogue.example.test. It sends /catalogue to cedar:80 and /status to status:80. A request to catalogue.example.test/catalogue resolves to the shared edge, matches the first route and reaches the Cedar Service on port 80. If the route is absent from the listener, Cedar’s healthy internal Service is reachable only by the paths that still point to it.']],
    practice: [
      ['The certificate works and the Cedar Service succeeds from inside, but the Gateway reports that the HTTPRoute was not accepted. Which boundary has the first failed evidence?', 'Route attachment at the Gateway listener. Check class, listener, allowed routes and parent references before changing the workload.'],
      ['The cluster stores an Ingress, but has no compatible controller. What implementation work remains?', 'Install or select a supported controller and bind the Ingress to the intended class. The saved rule alone does not establish a working listener or proxy path.'],
    ],
    sources: [s.ingress, s.gateway, s.gatewayRelease, s.services, s.policy],
  }),
  lesson({
    id: 'bind-persistent-data', title: 'Bind durable storage to a workload',
    summary: 'Follow a storage request from the Pod to a volume and check what happens to the volume when the claim is removed.',
    minutes: 14, prerequisites: ['stable-addresses-and-data', 'schedule-a-pod'],
    relevance: 'Refresh [the durable data lifecycle](#course/infrastructure-cloud-architecture/durable-data-lifecycle) before deciding how storage must survive replacement.',
    intuition: 'The catalogue has enough disc space, but it is in the other building.',
    lab: 'claim-location',
    labPrompt: 'With the reader in West, double the disc size. Try a new delayed claim. Which disc holds the old index?',
    concepts: [
      ['Ask for storage through a claim', 'An emptyDir volume lives with the Pod and is useful for scratch space. A **PersistentVolume** (PV) represents storage that can outlive a Pod. A **PersistentVolumeClaim** (PVC) requests storage with a size and access mode. A Pod names a claim. Binding pairs that claim with a suitable volume. Attachment, where needed, makes the storage available on a machine. Sizes here use gibibytes (GiB). A **StorageClass** describes how to set up storage. A Container Storage Interface (CSI) driver can create a volume on demand. The StorageClass binding mode controls when that happens.'],
      ['Consider the attachable location', 'A claim and volume can match on class, capacity and access mode and still constrain node placement. With a compatible driver, WaitForFirstConsumer delays binding or provisioning until placement requirements for a consuming Pod are considered. ReadWriteOnce means read-write from a single node, so multiple Pods on that node may share access where supported. ReadWriteOncePod restricts read-write use to one Pod for supported CSI volumes.'],
      ['Plan for shared reads', 'ReadOnlyMany expresses read-only access from multiple nodes when the volume and storage implementation support it. Check that all intended workers can mount the volume. Use a read-only volume mount and storage-side permissions to protect the data after mounting. The access mode alone does not enforce write protection.'],
      ['Record reclaim and restore separately', 'The **reclaim policy** determines what happens after a claim is released. Volumes created on demand use Delete unless their StorageClass says otherwise. With Retain the volume enters the Released state. Its data stays on the disc and a new claim cannot take it yet. An administrator can recover the data or prepare the volume for reuse by hand. Delete can remove the backing storage when the driver supports that operation. Backups and tested application-level recovery are independent of those lifecycle choices.'],
    ],
    examples: [['Resolve a volume topology conflict', 'Cedar requests 10 GiB using a class whose existing 20 GiB volume is in east. If the claim is already bound there, a west-only Pod cannot attach that east-only volume. A compatible delayed-provisioning class can create in an eligible west location for a new claim. Data migration from the old volume still needs a separate procedure.']],
    practice: [
      ['A ReadWriteOnce volume is mounted read-write by one Pod on east. Does the name alone establish that no second Pod on east can mount it?', 'No. That mode constrains the node. A supported ReadWriteOncePod mode expresses single-Pod read-write access.'],
      ['A claim backed by a Delete-policy volume is about to be removed. What should be verified first if the data must be preserved?', 'Verify the effective reclaim policy and a recoverable backup or migration. The backing storage can be deleted with the claim.'],
    ],
    sources: [s.emptyDir, s.storage, s.classes],
  }),
  lesson({
    id: 'protect-stateful-data', title: 'Recover identity and data separately',
    summary: 'Check which member came back and how much of its data you recovered.',
    minutes: 13, prerequisites: ['bind-persistent-data', 'follow-a-service'],
    intuition: 'A replacement desk has the right number. Does its drawer contain today’s records?',
    concepts: [
      ['Keep each member recognisable', 'A StatefulSet gives each copy a stable number and network name. A **headless Service** can let clients look up the individual members by name without using a shared virtual address. A volume claim template can give each member a separate claim. Its replacement can reuse its identity and storage if the claim and backing remain usable.'],
      ['Know what scales and what replicates', 'StatefulSet creates and updates Pods with identity and order rules. Database replication is the application’s responsibility. Claim retention is governed by StatefulSet policy where configured, and volume reclaim has its own rules. Record those policies before scaling down or deleting resources.'],
      ['Prove the application can read the recovered data', 'A volume snapshot or copy can help recovery. Check which writes the copy includes. The application may need to pause writes or coordinate the backup across its members to make a consistent copy. Restore into a separate destination. Read a known record and compare its identifier and contents with the approved version. Evaluate recoverable data age and time to reopen service separately.'],
    ],
    examples: [['Check the restored index age', 'This drill uses a different backup from the later site exercise. Cedar last completed a consistent backup at 10:00. The volume fails at 10:12, and the restored service opens at 10:20. If the backup is the only recovery source, the recovery point precedes failure by 12 min. The service took 8 min from failure to verified recovery. A stable Pod name changes neither quantity.']],
    practice: [
      ['Three StatefulSet Pods are ready. What evidence shows all three can serve the current approved data?', 'Check the application’s replication or version status and use a representative read against each member. Kubernetes readiness alone gives only the contract implemented by the probe.'],
      ['Your allowed data loss window is 10 min. The only verified restore point is 12 min before failure. Does the restore meet that bound?', 'No. The point is 12 min old at failure, exceeding the 10 min window by 2 min.'],
    ],
    sources: [s.stateful, s.storage],
  }),
];

export const defensiveBoundaries = [
  lesson({
    id: 'who-can-change-what', title: 'Who should be allowed to change what?',
    summary: 'Name the boundaries that protect the catalogue and its credentials.',
    intro: true, minutes: 6, prerequisites: ['stable-addresses-and-data'],
    intuition: 'Changing the catalogue language and changing who can read it need different approvals.',
    concepts: [
      ['Give settings and credentials different treatment', 'A setting can describe the catalogue’s response language. A credential proves an identity or allows access to data. Both can be delivered to a process at startup. Credentials also need controls over storage, readers and replacement.'],
      ['Ask which boundary should decide', 'The cluster checks who the caller is and what action they are allowed to take. It checks new object settings before accepting them. Network rules decide which connections are allowed, and runtime settings constrain what a process can do on the machine. These controls act at different points.'],
    ],
    sources: [s.configs, s.secrets, s.access, s.policy, s.standards],
  }),
  lesson({
    id: 'deliver-settings-and-secrets', title: 'Deliver settings and rotate credentials',
    summary: 'Choose how to send a language setting and a new credential to Cedar, then check that both changes took effect.',
    minutes: 14, prerequisites: ['who-can-change-what', 'choose-workload'],
    intuition: 'Two desks use the new pass. A third still has yesterday’s pass.',
    lab: 'rotation-count',
    labPrompt: 'One reader has lost access. Restore the old grant. Switch all three readers, then withdraw the old grant again.',
    concepts: [
      ['Keep configuration outside the image', 'A **ConfigMap** stores non-confidential settings. A Kubernetes **Secret** is an object for sensitive data. Unless encryption is configured, Kubernetes stores a Secret unencrypted. Anyone who can create a Pod in the namespace can potentially use it to read the namespace’s Secrets. Base64 encoding transforms bytes for representation and provides no confidentiality. Configure encryption at rest for stored Secrets where you operate the application programming interface (API) data store, limit read access and prevent disclosure in logs and version history.'],
      ['Choose a reload boundary deliberately', 'Environment variables, settings passed to a program as it starts, are read when the container starts. A **projected file** is a file kubelet gives the container from one of these objects. Kubelet can update that file after a delay. The application must reread it to use the new value. A file mounted with subPath does not get the automatic updates. An immutable object or named version makes the selected configuration easier to audit.'],
      ['Test the new credential before removing the old one', 'Check whether the backing service supports a period of overlap. Deliver the new credential, reload or replace copies and verify a representative read under the new credential without printing it. Revoke the old credential and record completion. If overlap is forbidden, design a bounded maintenance window with a recovery decision.'],
    ],
    examples: [['Rotate across three copies', 'Two Pods were replaced after the credential change. The third still runs the original container and uses the earlier environment value. Restart or replace that container or Pod. Verify all copies with an authorised operation under the new credential before revocation, or route away from the outstanding copy under an explicit availability decision.']],
    practice: [
      ['The projected Secret file has updated, but the app keeps an in-memory copy. What additional action is required?', 'Use the application’s supported reload or restart so it rereads the file. Verify an authorised operation under the new credential before declaring rotation complete.'],
      ['A reviewer sees a base64 string in a proposed Git commit. What treatment does it require if it represents a secret?', 'Treat it as the original credential. Keep raw secret material outside the configuration history and use the approved secret delivery path.'],
    ],
    sources: [s.configs, s.secrets, s.secretEnvironment, s.protectSecrets],
  }),
  lesson({
    id: 'authorise-identities', title: 'Authorise a narrowly scoped identity',
    summary: 'Find out who can read Cedar’s status and how to give the monitor only that access.',
    minutes: 14, prerequisites: ['who-can-change-what', 'read-api-objects'],
    intuition: 'The monitor needs to see whether the catalogue is open. Should it be able to change the opening hours?',
    concepts: [
      ['Make three decisions at distinct gates', 'The Kubernetes application programming interface (API) evaluates the request. Authentication checks identity. Authorisation checks whether the identity can perform a requested action on the resource. Admission can validate or change an object write after authorisation. A clean authorisation result does not show that an object would satisfy admission.'],
      ['Bind only the required verbs and resources', 'Role-based access control (RBAC) uses a role to list permitted actions and a binding to say who gets those permissions. A Role grants rules within a namespace. A ClusterRole can define cluster-wide rules or reusable rules. A RoleBinding grants namespaced access in its own namespace even when it references a ClusterRole. A ClusterRoleBinding can grant cluster-wide access. RBAC permissions add up. No role can take away what another binding grants.'],
      ['Use a distinct workload identity', 'A **ServiceAccount** identifies a workload using the cluster API. Give the monitor its own account. Omit unnecessary automatic token mounting for workloads without API access. Test the expected allowed and denied actions under the intended identity. From the authorised monitor context, `kubectl auth can-i get deployments.apps -n cedar` checks read permission for Deployments in cedar. Test admission separately with the proposed write.'],
    ],
    examples: [['Review what the monitor should be able to do', 'A namespaced Role allows get on deployments in the apps API group. A RoleBinding in cedar binds it to the monitor’s ServiceAccount. Getting a Deployment in cedar passes the intended rule. Updating that Deployment and getting Secrets are outside the permission. Test that no other bindings supply the forbidden actions.']],
    practice: [
      ['A RoleBinding in cedar references a ClusterRole granting get on Deployments. Does that binding grant get on Deployments in another namespace?', 'No. The binding makes the grant in cedar. Check other bindings before concluding the account has no access elsewhere.'],
      ['A workload identity can create a Pod, but the server rejects its settings under a security rule. Which gate made the second decision?', 'Admission. The request passed authorisation, and the subsequent object validation rejected the proposed settings.'],
    ],
    sources: [s.access, s.roles, s.accounts],
  }),
  lesson({
    id: 'isolate-pod-traffic', title: 'Allow just the intended Pod traffic',
    summary: 'Work out whether both ends allow a connection and design an enforcement test.',
    minutes: 14, prerequisites: ['follow-a-service', 'authorise-identities'],
    intuition: 'A courier can leave the library, but the receiving office only admits the backup team.',
    lab: 'policy-intersection',
    labPrompt: 'Add an allowance for the frontend. Close its exit next. Where does the connection stop?',
    concepts: [
      ['Determine the direction for each Pod', 'A frontend accepts user requests. The indexer listens on Transmission Control Protocol (TCP) port 9090. A NetworkPolicy selects Pods in its namespace and sets rules for inbound traffic (ingress), outbound traffic (egress), or both. By default, both directions are open. Once a policy selects a Pod for a direction, that Pod is isolated in that direction. Only connections allowed by at least one applicable rule can pass. For two Pods, check the sender’s egress and the receiver’s ingress. Both must allow the connection, even when the Pods share a node. Replies to an allowed connection can pass.'],
      ['Distinguish the node from its Pods', 'NetworkPolicy cannot block a Pod from reaching itself. It also allows traffic between a Pod and its own node. A different Pod running on that node still has to pass the same checks as a Pod on another node.'],
      ['Check the actual enforcement path', 'Without a network plugin that supports NetworkPolicy, the cluster stores the policy but the policy blocks nothing. Test with known source and destination labels and verify the selected ports. Cluster name lookup through the Domain Name System (DNS) may need an explicit outbound allowance under an egress isolation policy. Pod traffic rules do not implement application identity or content inspection. Peer authentication and transport protection are separate controls.'],
      ['Collect positive and negative evidence', 'Use two approved synthetic clients with known labels. Record one allowed connection to the intended port and one expected denial from the other client. Keep the destination healthy for both tests and check name resolution independently. A timed-out request alone cannot identify a policy decision.'],
    ],
    examples: [['Inspect two independent gate decisions', 'The Cedar frontend is allowed to send to the indexer on Transmission Control Protocol (TCP) port 9090. The indexer’s ingress only allows the backup worker on that port. Cedar’s connection therefore fails the receiver gate, even though the sender gate allows it. Review the intended frontend identity and port before changing the receiver policy.']],
    practice: [
      ['An unrelated allow policy is added to the same selected Pods. Can it remove an existing allowed path?', 'No. Applicable allow rules combine by union in each direction. Removing an allowance requires reviewing all applicable policies and both ends of the path.'],
      ['A new outbound policy makes service names stop resolving. What is a controlled check?', 'Compare name resolution through the intended DNS path with an approved direct connectivity check in the same model. Inspect outbound allowances for DNS before changing the destination Service.'],
    ],
    sources: [s.policy, s.dns],
  }),
  lesson({
    id: 'run-with-less-privilege', title: 'Run a workload with less privilege',
    summary: 'Choose what the Cedar process can do, how the host identifies it and what rules a new Pod must meet.',
    minutes: 14, prerequisites: ['authorise-identities', 'isolate-pod-traffic'],
    relevance: 'For process and host identities, see [How Linux separates containers](#course/containerization/kernel-isolation).',
    intuition: 'The reader runs under a new account. Can it still open the index?',
    concepts: [
      ['Set the process constraints explicitly', 'A **security context** carries security settings for a Pod or container. Run the process as non-root, disallow privilege escalation where appropriate and grant only required capabilities, which are individual operating-system privileges. A system call asks the operating system to perform a task. A secure computing (seccomp) profile limits which calls the program can make. A user identifier (ID) determines which owner permissions apply. Test data and volume permissions using the image’s intended user.'],
      ['Enforce a workload baseline at admission', 'Pod Security Standards offer three profiles. **Privileged** imposes no restrictions. **Baseline** blocks common ways to gain extra power, such as privileged containers or sharing the host network. On Linux, **Restricted** adds rules including a non-root user, no privilege escalation, dropping all capabilities and using a seccomp profile. Only NET_BIND_SERVICE, which lets a process bind low ports, may be added back. Restricted also limits volume types.\n\nPod Security Admission applies the chosen profile in a namespace. Warn gives feedback, audit records the breach and enforce rejects a Pod that breaks the rules. Check the profile version and measure failures before enforcement.'],
      ['Decide which kind of rootless you need', 'Rootless can mean three things.\n\n1. **The process runs as a non-root user.** Its user ID inside the container is different from zero.\n2. **The Pod has a user namespace.** Setting `hostUsers: false` maps its IDs to different host IDs, so even root inside the Pod has limited power outside it.\n3. **The kubelet runs without host root.** The machine runs Kubernetes node components in a user namespace of their own.\n\n**Compatibility note.** Pod user namespaces are stable from Kubernetes v1.36. They need compatible Linux, runtime and storage support, including ID-mapped mounts (storage that translates file owners to match). Check restrictions on host namespaces and raw block volumes. The separate KubeletInUserNamespace feature is beta in v1.37. Check networking, mounts and device access for that mode.'],
    ],
    examples: [['Test one practical constraint', 'Cedar starts as user ID 10001, but an index directory is only readable by its prior owner. Set the intended supported volume ownership and verify a normal read under the actual user and storage driver. Verify an expected denial for a path outside the workload’s required access.']],
    practice: [
      ['The image runs as non-root. Has that alone established a separate host ID mapping?', 'No. Non-root defines the process identity inside the container. Check whether the Pod uses a compatible user namespace to obtain the intended host mapping.'],
      ['Namespace policy is set to warn, and a Pod receives a Restricted warning. Has admission enforced the profile?', 'No. Warn is feedback. The enforce mode rejects requests that violate the selected profile.'],
    ],
    sources: [s.context, s.standards, s.admission, s.users, s.rootless],
  }),
];
