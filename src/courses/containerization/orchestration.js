import { pagesPlacementAssessment } from './assessments.js';
import { lesson, unit } from './lesson.js';

const placement = unit('control-and-placement', 'Control and placement', [
  lesson('cluster-control-loop', 'How a cluster converges', 'Trace a change from the Kubernetes control plane through controllers to a worker.', {
    figure: true,
    intuition: 'A machine disappears overnight. Who remembers how many copies of Pages should be running?',
    figureAfter: 'Read one submitted Pages declaration',
    conceptFigures: {
      'Change an object through the API': 'desired-gap',
      'Carry out the work on the node': 'api-watch',
      'From a local cluster to production': 'voter-majority',
    },
    concepts: [
      ['State the outcome', 'Kubernetes keeps a shared record of the copies you ask for. A **cluster** is a set of machines working together. Each running copy is a **replica**. In a cluster, one machine can disappear and the desired number still needs to hold. **Orchestration** coordinates container execution and related resources across machines. A **declaration** records a desired result, such as three replicas. **Reconciliation** repeatedly compares desired and observed state and takes steps to close the gap.'],
      ['Change an object through the API', 'A Kubernetes **node** runs workloads. The **control plane** coordinates the cluster. The application programming interface (API) accepts changes through its server, and etcd is the usual backing store for cluster state. A **controller** is a program that checks what still needs doing. Controllers watch objects and write changes through the API. For example, a workload controller creates Pod objects for missing copies. A **Pod** groups one or more containers scheduled together as a unit. The scheduler assigns unscheduled Pods to eligible nodes.'],
      ['Carry out the work on the node', 'The **kubelet** is a node agent that observes Pods bound to its node and works to run them. It calls a container manager over the **Container Runtime Interface** (CRI). The manager can use an Open Container Initiative (OCI) runtime to start the process. The kubelet reports status through the API server, so controllers can check what still needs doing. These steps are asynchronous. A successful API response can mean the declaration was stored even while the image is pulling or the Pod waits for capacity. Use status and events, which record observations, to tell those cases apart.'],
      ['Read one submitted Pages declaration', `Read this supplied record before trying the two-copy exercise in the Services lesson. A Deployment describes the template and target count. Here it asks for one copy and a readiness probe, a check that the web page answers. The command-line tool kubectl reports the following observations in order.

| Transition | Observe | What the observation establishes |
| --- | --- | --- |
| API accepts the declaration | kubectl get deployment lists pages and shows 0/1 ready | The declaration exists and one replica is desired |
| Controllers create a Pod | kubectl get pods -o wide lists pages-… as Pending with no name in the NODE column | The Pod exists and awaits placement |
| Scheduler assigns a node | kubectl describe pod POD_NAME shows a Scheduled event naming worker-a. Replace POD_NAME with the name from the list | Placement succeeded |
| Node starts Pages | Pod phase is Running, with 0/1 containers ready | The process started and the readiness signal is still false |
| Readiness check succeeds | Ready=True on the Pod and the Deployment shows 1/1 ready | This replica can receive ordinary service traffic |

If a Pending Pod has no assigned node and a FailedScheduling event reports insufficient central processing unit (CPU) capacity, investigate capacity and placement. If the same status appears with a node assignment and an image-pull event, start with image availability. Pending covers multiple stages.`],
      ['From a local cluster to production', 'kind runs Kubernetes nodes as containers, which makes disposable test clusters easy to recreate. minikube can use a container or virtual-machine driver depending on the host. Local clusters are useful for checking API objects and basic interactions. A multi-zone storage or load-balancing test needs an environment with the relevant infrastructure. A production etcd cluster needs a **quorum**, a majority of its voting members, to commit changes. Three voters need two votes and four need three, so both configurations tolerate one unavailable voter. Five can tolerate two, provided the remaining voters can communicate.'],
    ],
    practice: [
      ['The Pages Deployment has a Pod bound to worker-b. Its phase is Running, its ready count is 0/1 and the HTTP readiness probe has failed. What does the trace establish about the replica?', 'The API and placement steps succeeded and the process started. The replica has yet to demonstrate readiness, so exclude it from the serving count.'],
      ['A running Pages Pod fails its HTTP readiness probe. What evidence would help isolate the probe failure?', 'Check the configured port and path, the app logs and the response to the probe\'s request from its actual network context.'],
      ['After applying a request for three copies, one node fails and only two are observed. What work is still necessary?', 'Once the controllers recognise the loss, the workload controller can create a replacement Pod. The scheduler must find an eligible node, and the kubelet there must start the containers. There must be capacity and the inputs must be reachable.'],
      ['The scheduler chose a node, but the image cannot be pulled. Should you start by changing placement rules?', 'The binding already succeeded, so check image reference, registry reachability and pull credentials on the node path. Changing placement only helps if the problem is specific to that node.'],
      ['Two of five voting etcd members are unavailable. Can the remaining voters still commit a cluster state change?', 'A majority of five is three. The three remaining members can still form a quorum if they communicate. Losing one more would leave only two, below the quorum.'],
    ],
    sources: [
      ['Kubernetes · Cluster Architecture', 'https://kubernetes.io/docs/concepts/architecture/'],
      ['Kubernetes · Controllers', 'https://kubernetes.io/docs/concepts/architecture/controller/'],
      ['etcd · Why an odd number of cluster members?', 'https://etcd.io/docs/v3.6/faq/#why-an-odd-number-of-cluster-members'],
      ['Kubernetes · Container Runtime Interface', 'https://kubernetes.io/docs/concepts/architecture/cri/'],
      ['Kubernetes · Learning environment options', 'https://kubernetes.io/docs/setup/learning-environment/'],
    ],
  }),
  lesson('pods-and-probes', 'Pods, probes and readiness', 'Decide what to check before startup finishes, before serving requests and before restarting a stuck program.', {
    intuition: 'The shop lights are on but the till is still starting. Should customers come in?',
    conceptFigures: {
      'Build a scheduling unit': 'shared-socket',
      'Health checks have different consequences': 'probe-tracks',
    },
    lab: { id: 'probe-gate', prompt: 'Run a fourth readiness check, then switch to liveness failures. Which action restarts the container?' },
    concepts: [
      ['Build a scheduling unit', 'A Pod groups containers on one machine. A Pages Pod might run the main server alongside a **sidecar**, a helper container with a closely related lifetime. Containers in the Pod share its network identity and can reach each other on localhost. They can share explicitly mounted volumes. They compete for the same Pod port space, so choose different ports when both listen. Put independently scaled components in different Pods.'],
      ['Health checks have different consequences', 'A **startup probe** gives a slow-starting process time to initialise and holds back the other probes until it succeeds. A **readiness probe** reports whether the container should receive ordinary Service traffic. Once the configured failure threshold is reached, ordinary routing stops choosing that Pod. Readiness checks keep running, so the Pod can rejoin when they pass again. The timeline uses a threshold of one. The lab uses three. A **liveness probe** decides whether repeated failures should cause a container restart. Treat a dependency outage cautiously in liveness checks because restarts may increase load without repairing the dependency.'],
      ['Look at the correct object', 'A Kubernetes **namespace** scopes names and policies for many objects in the application programming interface (API). This is separate from the Linux namespaces inside a process. A kubectl **context** selects a cluster, credentials, and potentially a default namespace. Labels are key-value metadata used to select sets of objects. For investigation, confirm the context and namespace, list Pods, and use `kubectl describe pod` and `kubectl logs` with the Pod name and appropriate container.'],
    ],
    practice: [
      ['Pages takes 40 seconds to initialise. Which probe allows that warm-up before Kubernetes starts its normal probe checks?', 'Use a startup probe, with a failure budget long enough for the supported warm-up time.'],
      ['Pages may become unable to serve during a dependency outage and recover once the dependency returns. Which probe should control whether it receives new traffic?', 'Use a readiness probe to remove it from serving endpoints while it cannot answer requests.'],
      ['Which condition suits a Pages liveness probe during operation?', 'Use a local fault a restart can plausibly fix, such as a stalled main loop. A dependency outage belongs in the readiness decision.'],
      ['A worker Pod runs its helper on localhost:8000. Can a second container in the same Pod listen on the same address and port?', 'Ordinarily it cannot. Both see the same network namespace and would compete for that socket. Give the helper or the application a distinct port.'],
    ],
    sources: [
      ['Kubernetes · Pods', 'https://kubernetes.io/docs/concepts/workloads/pods/'],
      ['Kubernetes · Liveness, Readiness, and Startup Probes', 'https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/'],
      ['Kubernetes · Namespaces', 'https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/'],
      ['Kubernetes · Configure Access to Multiple Clusters', 'https://kubernetes.io/docs/tasks/access-application-cluster/configure-access-multiple-clusters/'],
    ],
  }),
  lesson('resource-controls', 'Requests, limits and contention', 'Use placement requests and processor and memory limits to explain why a workload waits or slows.', {
    intuition: 'Four boxes fit by weight. Do they also fit on the shelf?',
    conceptFigures: {
      'Limits affect runtime behaviour': 'cpu-period',
      'Capacity is allocated in more than one dimension': 'two-rulers',
    },
    lab: { id: 'packed-node', prompt: 'Raise memory to 768 MiB. Would a smaller processor request help?' },
    concepts: [
      ['Requests reserve room in the placement model', 'A **resource request** tells the scheduler how much node capacity to account for when placing a workload. A request of 250 millicores (250 m) represents one-quarter of one central processing unit (CPU) in Kubernetes accounting. A container can often use more than its CPU request when spare time is available. Requests are a basis for placement and can influence relative shares during contention.'],
      ['Limits affect runtime behaviour', 'A CPU **limit** normally constrains processor time through periodic throttling. For example, in a 100 millisecond (ms) period a busy thread with a 500 m limit may run for 50 ms and then wait. A throttled process stays alive and resumes when budget becomes available. A memory limit has a different consequence because allocated memory cannot simply be paused. Under pressure, the kernel may kill a process that cannot stay within the cgroup’s memory budget. The term **out of memory** (OOM) describes that condition.'],
      ['Capacity is allocated in more than one dimension', 'One gibibyte (GiB) holds 1,024 mebibytes (MiB). Consider a node with 2,000 m CPU and 2 GiB memory allocatable to Pods, after reservations. A Pod asking for 250 m and 512 MiB fits at most eight times by CPU and four times by memory. With no other requests or constraints, four fit. Right-sizing from actual memory peaks and CPU demand balances packing density, latency and protection from one workload crowding others.'],
    ],
    practice: [
      ['A Pod requests 250 m CPU and has a 500 m limit. Latency rises under load and CPU throttling rises too. What hypothesis does that support?', 'It may be reaching its 500 m runtime budget even if the node has idle CPU. Check throttling and application throughput together. Raising only the request changes placement accounting and may leave that limit in effect.'],
      ['A 2 GiB node has space for six Pods by CPU, but each Pod asks for 768 MiB. How many fit if all capacity is allocatable?', '2 GiB is 2,048 MiB. Two Pods request 1,536 MiB, while three request 2,304 MiB. Memory limits placement to two Pods.'],
    ],
    sources: [
      ['Kubernetes · Resource Management for Pods and Containers', 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/'],
      ['Linux kernel documentation · Control Group v2', 'https://docs.kernel.org/admin-guide/cgroup-v2.html'],
    ],
  }),
  lesson('scheduling', 'Where a Pod can run', 'Work out why a Pod can stay pending even when the cluster has spare capacity.', {
    intuition: 'Two rooms each have six spare seats. Can a group of nine sit together?',
    conceptFigures: {
      'Filter, score, bind': 'placement-pair',
      'Free capacity can be fragmented': 'fragmented-room',
    },
    lab: { id: 'placement', prompt: 'Raise 500 to 750 m. Now require East. Why do 2,000 spare millicores buy no placement?' },
    concepts: [
      ['Filter, score, bind', 'The scheduler considers a Pod that has no node assignment. Filtering rules out machines that cannot take the whole Pod. Scoring ranks those left. Binding records the choice. Measure processor capacity in millicores (m) of a central processing unit (CPU) and memory in mebibytes (MiB). For a CPU fit test, compare the Pod’s request with remaining allocatable capacity on each node after existing requests. Memory and other requested resources must fit on the same node. The lab models filtering and leaves scoring to the actual scheduler.'],
      ['Use placement rules for real constraints', 'A **node selector** matches node labels such as a hardware class. **Affinity** expresses required or preferred placement based on labels or other workloads. A **taint** tells the scheduler to avoid a node. Without a matching exception, called a **toleration**, NoSchedule rules it out for new placement. PreferNoSchedule only lowers its priority. A toleration permits a placement but does not select that node by itself. A topology spread rule can distribute replicas across failure domains, such as zones that might lose power independently.'],
      ['Free capacity can be fragmented', 'Suppose Nodes A and B each have 600 m free. Together they have 1,200 m, yet a Pod requesting 900 m cannot fit either one. If only A has compliant memory or zone placement, B contributes nothing to this decision. Loosening a required constraint can make a Pod schedulable but may change its performance, fault tolerance or access to data.'],
    ],
    practice: [
      ['Two eligible nodes each have 500 m CPU left. A Pod requests 750 m. Does adding their capacity solve placement?', 'The aggregate is 1,000 m. Each individual node has only 500 m, so neither can host it. Free capacity on one node, add suitable capacity, or revise the request based on evidence.'],
      ['A team adds a toleration for nodes with a graphics processing unit (GPU). Why could its Pod still be scheduled elsewhere?', 'The toleration removes a barrier to using tainted nodes. To require suitable hardware, request the resource and set any appropriate required node labels or affinity.'],
    ],
    sources: [
      ['Kubernetes · Kubernetes Scheduler', 'https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/'],
      ['Kubernetes · Assigning Pods to Nodes', 'https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/'],
      ['Kubernetes · Taints and Tolerations', 'https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/'],
      ['Kubernetes · Pod Topology Spread Constraints', 'https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/'],
    ],
  }),
]);

const workloads = unit('workloads', 'Workload controllers and state', [
  lesson('deployments-and-rollouts', 'Replicas and rolling updates', 'Replace running copies gradually while leaving enough capacity to serve requests.', {
    minutes: 18,
    applications: `**Pages exercise 3 · Plan a release under constrained capacity.** You verified a replacement and an internal request in the local stack. Now predict how Pages can replace three healthy replicas with a new version. A smoke check is a quick test of a basic request. Change one input at a time in the lab and record the availability floor and possible first move.

| Spare slots | Replicas allowed unavailable | What to record |
| --- | --- | --- |
| 1 | 0 | Can a new replica start without stopping an old one? |
| 0 | 0 | Can either first move satisfy both limits? |
| 0 | 1 | What availability floor does this choice permit? |

The team requires three ready replicas during the change. Choose a feasible row with that floor. Add two observations to the release record: when the replacement becomes ready and when a smoke check first succeeds against the new version. The lab models placement and availability budgets. A live release also depends on startup, readiness, dependencies and traffic routing.`,
    intuition: 'Can a shop change all three tills while keeping three open?',
    conceptFigures: {
      'A template with a target count': 'version-turn',
      'Read both update budgets': 'rollout-band',
      'Recreate, rolling, blue-green and canary': 'canary-fan',
    },
    lab: { id: 'rollout', prompt: 'Remove the spare slot. Then allow one copy to be unavailable. Which move becomes possible?' },
    concepts: [
      ['A template with a target count', 'A **ReplicaSet** works to maintain a count of Pods matching a selector, using a template for new Pods. A **Deployment** manages ReplicaSets and changes the template across releases. When the Pages image digest changes, a rolling update can grow the new ReplicaSet and shrink the old one. This works best when old and new copies can serve side by side against the same dependencies.'],
      ['Read both update budgets', 'With four desired copies, `maxUnavailable` of 1 permits the controller to work towards a floor of three available copies during the update. `maxSurge` of 1 permits up to one extra non-terminating replica above the target count. A starting Pod can occupy a slot without serving yet. Availability can also require a minimum ready period. The lab starts a separate case with three desired copies and one spare slot. The lab assumes equal Pod footprints and a healthy starting state. Real scheduling limits and slow termination can make an update slower or temporarily consume more resources.'],
      ['Recreate, rolling, blue-green and canary', 'A recreate update takes old Pods down before bringing new ones up as part of an update. That can suit incompatible versions but introduces a gap. Rolling limits extra capacity and serves mixed versions. **Blue-green** runs old and new environments and switches traffic, trading extra capacity for a fast switch. A **canary** exposes a small part of the traffic to a new release before wider rollout, at the cost of routing and measurement. Rolling back a Pod template keeps any external writes or schema changes already made.'],
    ],
    practice: [
      ['Four copies are ready. One can surge, zero may be unavailable, and there are no spare schedulable slots. Why can the update stall?', 'The controller can request a new Pod but it cannot get a slot. The zero-unavailable budget also prevents intentionally taking an old available replica away first. The team needs spare capacity or an approved change to the availability budget.'],
      ['The new version writes an incompatible record format. Does switching traffic back to the old version guarantee a recovery?', 'The old version must still read the records written during the release. Test mixed-version compatibility and use a data migration and recovery plan that addresses those writes.'],
    ],
    sources: [
      ['Kubernetes · Deployments, updating and rolling updates', 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/'],
      ['Argo Rollouts · Concepts', 'https://argo-rollouts.readthedocs.io/en/stable/concepts/'],
    ],
  }),
  lesson('jobs-and-node-agents', 'Jobs, schedules and node agents', 'Choose whether work must finish a set number of times, start on a schedule or run on each eligible machine.', {
    intuition: 'A dozen documents need converting. Can three workers finish them in a minute?',
    conceptFigures: {
      'Run until success': 'conversion-waves',
      'Start work on a schedule': 'cleanup-overlap',
      'Cover the fleet': 'agent-coverage',
    },
    lab: { id: 'batch-waves', prompt: 'Add a fourth worker. Does a fifth save another full wave?' },
    concepts: [
      ['Run until success', 'A Pages server is intended to stay up. A conversion run has a completion point. A Kubernetes **Job** creates Pods and tracks successful completion, retrying within its policy. One completion means one successful piece of work. A Job can have multiple completions and a separate parallelism setting that controls how many attempts can run at once. The app needs **idempotence**, the property that repeating an operation has the intended effect only once, when a retry could repeat external work.'],
      ['Start work on a schedule', 'A **CronJob** creates Jobs from a schedule. If an hourly cleanup is still running when the next hour starts, the CronJob’s concurrency policy determines what happens to the two runs. **Allow**, the default, lets both run. **Forbid** holds back the new run while the old one is active. It can start late if the start deadline allows. **Replace** cancels the old run and starts a new one. Scheduling can be interrupted or produce duplicate work in some circumstances. Pair a schedule with observable results and a replay-safe application.'],
      ['Cover the fleet', 'A **DaemonSet** runs a copy of a Pod on every eligible node, such as an agent that ships that node’s logs. Add a node that matches the requirements and the controller works to add a corresponding Pod. A Deployment targets a total count across nodes. The two controllers implement different notions of coverage.'],
    ],
    practice: [
      ['Twelve independent documents take 30 seconds each to convert. With three parallel slots and no overhead, how long does conversion take?', 'There are 12 ÷ 3 = 4 waves of work. At 30 s per wave, allow 120 s under the stated assumptions. Retries or unequal costs make actual completion time longer.'],
      ['A log collector must run on all six eligible nodes now and any added later. Which controller meets this goal?', 'Use a DaemonSet. Its target is one collector per eligible node, so coverage grows as nodes are added.'],
    ],
    sources: [
      ['Kubernetes · Jobs', 'https://kubernetes.io/docs/concepts/workloads/controllers/job/'],
      ['Kubernetes · CronJob', 'https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/'],
      ['Kubernetes · DaemonSet', 'https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/'],
    ],
  }),
  lesson('stateful-workloads', 'Claims, identity and databases', 'Trace how a Pod gets persistent storage and decide who owns data recovery.', {
    figure: true,
    intuition: 'A replacement librarian takes desk two. Which filing cabinet belongs to that desk?',
    figureAfter: 'A stable identity can matter',
    conceptFigures: {
      'Attach storage by claim': 'claim-fit',
    },
    concepts: [
      ['Attach storage by claim', 'A **PersistentVolume** (PV) represents cluster storage. A **PersistentVolumeClaim** (PVC) requests storage with properties such as capacity and access mode. A **StorageClass** can provide instructions for allocating a volume on demand. The **Container Storage Interface** (CSI) lets a driver integrate the storage system and perform operations such as attaching and mounting a volume. Some volumes attach only in one zone. For example, a 10 gibibyte (GiB) volume in A might be unusable in B.'],
      ['A stable identity can matter', 'A **StatefulSet** gives each Pod a stable position number called an **ordinal** (for example, 0 in db-0) and can provide a separate claim for each replica. A replacement can reconnect to that identity’s volume when placement and storage allow it. A governing headless Service lets clients look up individual Pod addresses by name. This is useful when database members track each other by name or preserve their own logs. The StatefulSet provides identity and lifecycle rules. The database provides replication and decides who can accept writes.'],
      ['Choose who operates the data layer', 'A managed database can supply a service endpoint and reduce the team’s responsibility for patching, replication and backups, depending on the service. Keeping the database on the cluster can offer more control over versions, locality and extensions. That choice gives the team more recovery work. Even with managed storage or a managed database, test restore and application connectivity against the required failure scenarios.'],
    ],
    practice: [
      ['A single database Pod has a disk available only in zone A. Zone A is unreachable. Can a replacement in zone B necessarily mount the same disk?', 'Only if the storage system supports access or recovery there. A claim names requested storage, but the bound volume’s topology constrains placement. Use a supported replication or recovery design for zone loss.'],
      ['Three StatefulSet Pods each have their own claim. Have you made a consistent three-copy database?', 'You have three identities and volumes. Set up and verify the database’s replication, membership, write handling and restore process to obtain a coherent database.'],
    ],
    sources: [
      ['Kubernetes · Persistent Volumes', 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/'],
      ['Kubernetes · Storage Classes', 'https://kubernetes.io/docs/concepts/storage/storage-classes/'],
      ['Kubernetes · StatefulSets', 'https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/'],
      ['Container Storage Interface · Specification', 'https://github.com/container-storage-interface/spec/blob/master/spec.md'],
    ],
  }),
  lesson('config-and-secrets', 'Settings and credentials at runtime', 'Give the same image different settings and decide how to deliver and replace credentials safely.', {
    intuition: 'The office changes its door code. Which running copies still use the old one?',
    conceptFigures: {
      'One image, different inputs': 'settings-lag',
      'Use distinct identities': 'credential-split',
    },
    lab: { id: 'read-settings', prompt: 'Go back to minute one and then return to two. Compare File with Environment. Which copy still needs a restart?' },
    concepts: [
      ['One image, different inputs', 'Pages may use a local database in development and a managed endpoint in production. A **ConfigMap** stores ordinary configuration outside the image. A Pod can consume it as environment variables, command arguments or files. An environment variable gives a process a value when it starts. Mounted ConfigMap files can be updated after a delay, with exceptions such as a subPath mount that exposes one part of a volume and misses live ConfigMap updates, and the application must read the new values.'],
      ['Storage, access and rotation', 'A Kubernetes **Secret** groups sensitive values such as database credentials or registry authentication. Base64 is a way to represent bytes as text and does not provide encryption. Use encryption at rest, limit access to the application programming interface (API) and choose carefully which Pods receive each credential. An external secrets service can supply short-lived credentials or rotate them centrally. The app needs a reload or restart strategy when the credential changes.'],
      ['Use distinct identities', 'A registry credential authorises the container pull. An application credential authorises the running service to reach a dependency. A **service account** is an identity a workload can use to call the cluster API and, on supporting managed platforms, to obtain workload credentials for cloud services. Giving identities separate roles makes it easier to limit permissions and revoke one kind of access independently.'],
    ],
    practice: [
      ['Pages reads its database address from an environment variable. You edit a ConfigMap and existing Pods still call the old database. Why?', 'Their environment was set at startup. Replace the Pods in a controlled rollout, or design the application to reload from an updateable mount.'],
      ['The image pulls successfully, but Pages cannot authenticate to the database. Which identity should you inspect?', 'Inspect the application’s database credential or workload identity. The successful pull already exercised the registry credential, which has a different purpose.'],
    ],
    sources: [
      ['Kubernetes · ConfigMaps', 'https://kubernetes.io/docs/concepts/configuration/configmap/'],
      ['Kubernetes · Secrets', 'https://kubernetes.io/docs/concepts/configuration/secret/'],
      ['Kubernetes · Service Accounts', 'https://kubernetes.io/docs/concepts/security/service-accounts/'],
    ],
  }),
]);

const traffic = unit('traffic-and-capacity', 'Traffic and capacity', [
  lesson('service-discovery', 'Services and changing endpoints', 'Trace how a stable name reaches ready Pods even as their addresses change.', {
    figure: true,
    intuition: 'A shop keeps its phone number when staff change. How does a call find someone working today?',
    figureAfter: 'A fixed destination for changing copies',
    conceptFigures: {
      'Choose the scope of access': 'headless-answers',
      'Follow the label from a declaration to a request': 'tunnel-check',
    },
    lab: { id: 'endpoint-choice', prompt: 'Choose other, restore pages and raise Ready Pods to two. Then fail one readiness check by reducing it to one. What changes in the list?' },
    concepts: [
      ['A fixed destination for changing copies', 'Replacement Pods can have different addresses. A Kubernetes **Service** lets callers keep using the same name and virtual address while the cluster updates which Pods can receive their requests. A selector identifies the matching Pods by label. **EndpointSlices** hold network endpoint and readiness information. The Domain Name System (DNS) looks up the name. Forwarding rules send traffic to a suitable address and port.'],
      ['A network interface with replaceable implementations', 'The **Container Network Interface** (CNI) defines how a runtime invokes plugins to attach a workload to a network. Kubernetes also needs a Service data plane, which may be provided by kube-proxy or another implementation. Cilium can provide this function using extended Berkeley Packet Filter (eBPF) programs in the kernel. Project choices vary in routing design, policy enforcement and debugging tools. CNI and Service forwarding solve related but distinct problems.'],
      ['Choose the scope of access', 'An Internet Protocol (IP) address identifies a network destination. A ClusterIP Service can provide an internal virtual address. A NodePort allocates a port on nodes for Service traffic. A LoadBalancer Service asks a supported implementation to provision or configure a load balancer. A **headless Service** omits a cluster virtual address and can expose individual endpoints through DNS, useful when a client needs a particular peer. The application protocol and the client’s connection behaviour still affect traffic balance.'],
      ['Follow the label from a declaration to a request', `Use a disposable cluster that allows this sample image and a fresh namespace in the selected kubectl context. Keep port 8080 free. With that setup, save these two objects as \`pages.yaml\`. The built-in nginx page stands in for Pages. The Deployment creates Pods with label \`app: pages\`. The Service uses that label to find backends and maps its own port 8080 to port 80 in a selected Pod.

\`\`\`yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pages
spec:
  replicas: 2
  selector:
    matchLabels:
      app: pages
  template:
    metadata:
      labels:
        app: pages
    spec:
      containers:
        - name: pages
          image: nginx:alpine
          readinessProbe:
            httpGet:
              path: /
              port: 80
---
apiVersion: v1
kind: Service
metadata:
  name: pages
spec:
  selector:
    app: pages
  ports:
    - port: 8080
      targetPort: 80
\`\`\`

Apply with \`kubectl apply -f pages.yaml\`. Check \`kubectl rollout status deployment/pages\` and inspect the EndpointSlices with \`kubectl get endpointslices -l kubernetes.io/service-name=pages\`. The Service is internal by default. For a local smoke check, use \`kubectl port-forward service/pages 8080:8080\` and open http://127.0.0.1:8080. Keep the command running during the check. That tunnel selects a Pod through the application programming interface (API) and checks its application response. A client within the cluster calling \`http://pages:8080\` from the same namespace exercises the Service network path.`],
    ],
    practice: [
      ['DNS resolves Pages, but a newly deployed Service has no ready endpoints. Which objects should you inspect?', 'Compare the Service selector with the Pod labels, then check Pod readiness and EndpointSlices. Successful name resolution does not establish that a ready destination exists.'],
      ['A database member needs the address for a specific peer. What makes a headless Service useful?', 'It can expose individual endpoint records for discovery. The client selects the required member instead of always using a single virtual address that forwards to an arbitrary ready backend.'],
    ],
    sources: [
      ['Kubernetes · Service', 'https://kubernetes.io/docs/concepts/services-networking/service/'],
      ['Kubernetes · EndpointSlices', 'https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/'],
      ['CNI project · Specification', 'https://www.cni.dev/docs/spec/'],
      ['Cilium · Kubernetes Without kube-proxy', 'https://docs.cilium.io/en/stable/network/kubernetes/kubeproxy-free/'],
    ],
  }),
  lesson('ingress-and-gateway', 'Route traffic into the cluster', 'Follow an outside request to the right service and identify who makes that routing rule work.', {
    figure: true,
    intuition: 'Two shops share one entrance. Which sign sends the visitor to the right counter?',
    figureAfter: 'A declaration needs implementation',
    conceptFigures: {
      'Follow the boundaries in order': 'entry-break',
    },
    concepts: [
      ['Forward by hostname or path', 'An edge **reverse proxy** accepts a client request then sends it to an internal service. It can send pages.example to Pages and api.example to an application programming interface (API) service through a shared listener. It often terminates **Transport Layer Security** (TLS), meaning it handles the encrypted client connection using a certificate. The next hop may have its own protection, depending on configuration.'],
      ['A declaration needs implementation', 'An API stores a route, but a controller must put it into effect. A Kubernetes **Ingress** declares Hypertext Transfer Protocol (HTTP) routing rules. An Ingress controller reads them and configures the proxy or load balancer. The stable Ingress API is frozen for new feature development. **Gateway API** represents entry infrastructure and application routes separately, such as Gateway and HTTPRoute resources. A platform team can own listener configuration while app teams manage routes allowed to attach to it.'],
      ['Follow the boundaries in order', 'An external request can travel from a public Domain Name System (DNS) lookup to an edge address, through a secured listener and route rule, then through a Service to a ready Pod. A cipher or certificate failure happens before application routing. A hostname mismatch can choose the wrong rule or fail to match. A correct route can still have no backends. Trace these as distinct requests and state transitions.'],
    ],
    practice: [
      ['You applied an Ingress resource and it never receives an address. What cluster dependency should you check first?', 'Check that an Ingress implementation is installed and that the resource selects its class. Then inspect controller status and events for provisioning issues.'],
      ['Two teams share one gateway but should update only their own host rules. Where can ownership be separated?', 'The platform team can manage the Gateway and listener attachment policy. App teams can own their HTTPRoute objects subject to allowed attachment and API permissions.'],
    ],
    sources: [
      ['Kubernetes · Ingress', 'https://kubernetes.io/docs/concepts/services-networking/ingress/'],
      ['Gateway API · Introduction', 'https://gateway-api.sigs.k8s.io/'],
      ['Gateway API · HTTPRoute', 'https://gateway-api.sigs.k8s.io/reference/api-types/httproute/'],
    ],
  }),
  lesson('scaling-and-capacity', 'Autoscaling and its bottlenecks', 'Estimate a replica change and distinguish adding Pods, adjusting requests and growing the cluster.', {
    intuition: 'Demand rises by half. Can the machines run the extra copies?',
    conceptFigures: {
      'Scale replicas from a signal': 'ratio-steps',
      'Scale at the right layer': 'pending-scale',
    },
    lab: { id: 'scaling-preview', prompt: 'Increase 75% to 76%. How many more copies are suggested, and how many now have nowhere to run? Then add slots until they all fit.' },
    concepts: [
      ['Scale replicas from a signal', 'The Kubernetes **Horizontal Pod Autoscaler** (HPA) adjusts a workload’s desired replica count from observed metrics. For processor scaling, central processing unit (CPU) use is measured against the amount requested. A reading of 75% means three quarters of that request. A basic calculation multiplies current replicas by observed metric divided by target, then rounds up.\n\n$$\nN_{next} = \\left\\lceil N \\frac{U}{T} \\right\\rceil\n$$\n\nHere $N_{next}$ is the suggested replica count, $N$ is the current replica count, $U$ is the observed utilisation in percent, and $T$ is the target utilisation in percent. The ceiling brackets round up to a whole replica. With four replicas at average 75% CPU utilisation and a 50% target, the estimate is 4 × 75 ÷ 50 = 6 replicas. For utilisation-based CPU scaling, usage is relative to requests. Actual decisions account for tolerances, missing metrics and policy bounds.'],
      ['Scale at the right layer', 'Horizontal scaling adds copies. Vertical scaling changes per-Pod resources, which can help a worker that needs more memory for a single input. Node autoscaling adjusts available machines, often in response to Pods that cannot fit. Adding Pods can leave them pending until node capacity appears. Adding machines can still fail to help Pods constrained by an incompatible disk topology or unsuitable hardware.'],
      ['Choose a metric that matches the work', 'An interactive service can scale against demand or observed resource use. A background queue can have little CPU use while a large backlog waits on an external dependency. KEDA (Kubernetes Event-driven Autoscaling) connects external events or metrics to scaling. Scale-to-zero can reduce idle cost for some workloads, while image pulls, process warm-up and dependency setup increase first-request latency or time to drain a queue.'],
    ],
    practice: [
      ['Three replicas average 80% utilisation with a target of 60%. What replica count does the basic ratio suggest?', 'The ratio gives 3 × 80 ÷ 60 = 4 replicas, assuming measured requests and no policy or tolerance adjustment. Pending Pods may still limit the achieved capacity.'],
      ['The web service autoscaler adds Pods but the database has reached its connection limit. What evidence matters before raising the replica cap?', 'Compare request latency, database connection occupancy and app connection pools. More Pods can add more database connections without adding useful capacity. Address the database ceiling, query demand or admission of new work.'],
    ],
    sources: [
      ['Kubernetes · Horizontal Pod Autoscaling, algorithm details', 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/'],
      ['Kubernetes · Node Autoscaling', 'https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/'],
      ['KEDA · Concepts', 'https://keda.sh/docs/latest/concepts/'],
    ],
  }),
]);

export default {
  id: 'orchestration',
  title: 'Orchestration',
  description: 'Follow desired state, placement, updates and traffic across machines.',
  units: [{ ...placement, assessment: pagesPlacementAssessment }, workloads, traffic],
};
