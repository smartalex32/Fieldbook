import { lesson } from './lesson.js';
import { s } from './sources.js';
import { openingCheck } from './assessments.js';
import { cedarReleases } from '../cedar.js';

export const desiredState = [
  lesson({
    id: 'from-container-to-cluster',
    title: 'From a running image to a cluster',
    summary: 'Explain what you ask a cluster to keep running when an individual machine can fail.',
    intro: true,
    minutes: 6,
    intuition: 'The Cedar specimen catalogue is running on a lab server. When that machine is rebooted, the lab staff still need a working catalogue. Who notices a missing copy, and who starts a replacement?',
    concepts: [
      ['A running copy has somewhere to live', 'A container is a running process with an isolated view of parts of its host. Its image is the packaged filesystem and startup metadata. Kubernetes groups one or more cooperating containers in a **Pod**, the smallest unit it places together on a machine. A machine enrolled in the cluster is a **node**.'],
      ['Describe the result you want to keep', 'The desired state is a description of the result, such as two copies running the same image. The observed state is the system’s latest view of what exists and how it is doing. A controller is a program that compares these two views and takes action to narrow the difference. This repeated work is called **reconciliation**.'],
      ['Keep a record that survives one copy', 'The **control plane** is the part of the cluster that accepts descriptions and coordinates changes. Worker nodes carry out the work. A description of two copies leaves a record for recovery. Whether a replacement can actually start depends on the workers and the things those workers need.'],
    ],
    sources: [s.components, s.controllers, s.workloads],
  }),
  lesson({
    id: 'read-api-objects',
    title: 'Read a Kubernetes object',
    summary: 'Find the destination, desired fields and observed fields before proposing a change.',
    minutes: 13,
    prerequisites: ['from-container-to-cluster'],
    relevance: 'For image identities, review [Registries, digests and platforms](#course/containerization/registry-and-platforms).',
    intuition: 'Two clusters contain a namespace called cedar. A perfectly valid change in the wrong cluster can still cause an outage.',
    concepts: [
      ['Confirm the destination', 'The command-line client **kubectl** sends requests to the Kubernetes application programming interface (API). Its current **context** is a named combination of cluster, user and optional default namespace. A **namespace** scopes the names of most workload objects within a cluster. Nodes are cluster-scoped. Read the current context and use an explicit namespace when inspecting Cedar.'],
      ['Read the identity before the intent', 'A **manifest** is a file describing one or more API objects. In YAML (YAML Ain’t Markup Language), indentation nests fields and a dash begins a list item. Read the API version, object kind, and name and namespace under metadata. The spec carries desired fields. When the resource exposes status, that section records observed state. An image **digest** identifies content by a hash and stays tied to that content when a tag changes.'],
      ['Keep matching and ownership separate', 'A **label** is a key-value marker on an object. A **selector** is a test that identifies objects with matching labels. Labels help find copies of Cedar across names. An annotation holds descriptive metadata outside label matching. An explicit owner reference records a management relationship with a particular object.'],
      ['Inspect before submitting', 'In a known training context, `kubectl diff -f cedar.yaml -n cedar` compares the proposed apply with live configuration. A server-side dry run sends the request through server processing without persisting the change. Neither result observes future readiness. Use checked-in manifests with a reviewed destination and instrument the result after applying.'],
    ],
    examples: [['Read a small Pod description', [
      'This YAML is for reading. Its image is a placeholder for an approved, pinned Cedar image.',
      '~~~yaml\napiVersion: v1\nkind: Pod\nmetadata:\n  name: cedar-demo\n  namespace: cedar\n  labels:\n    app: cedar\nspec:\n  containers:\n    - name: catalogue\n      image: registry.example.test/cedar/catalogue:training\n~~~',
      'In context lab-east, this identifies the Pod cedar-demo in namespace cedar. The list contains one container named catalogue. The label matches app=cedar. A stored copy of this file says nothing about whether a node has pulled the image.',
    ].join('\n\n')]],
    practice: [
      ['The manifest says namespace cedar and the context points to lab-west. Which cluster would receive a request using that context?', 'Lab-west. The namespace selects a name scope within the cluster selected by the context. Confirm the cluster and intended identity before a change.'],
      ['A Pod has app=cedar and tier=worker. Does the selector app=cedar,tier=web select it?', 'No. Both equalities must match. The app value matches, but worker fails the tier=web test.'],
    ],
    knowledgeCheck: openingCheck,
    sources: [s.objects, s.labels, s.apply, s.owners],
  }),
  lesson({
    id: 'trace-control-plane',
    title: 'Trace the control plane',
    summary: 'Trace a desired change through storage, observation, placement and execution.',
    minutes: 13,
    prerequisites: ['read-api-objects'],
    intuition: 'The cluster accepts a request for one more Cedar copy. The old copies can still answer while the extra copy waits. The acceptance and the execution have different evidence.',
    concepts: [
      ['Submit and store the description', 'The application programming interface (API) server is the control plane’s front door. It checks the caller’s identity and permission and processes admission rules for object changes. It persists Kubernetes API state in etcd, a distributed key-value store. A successful response to a write establishes that the change was accepted.'],
      ['Observe and act through the API', 'A controller observes relevant objects through the API, often using a **watch**, a stream of changes from the server. It can request creation of a Pod. The scheduler selects a node for a Pod that has no assignment and records the binding through the API. The node’s **kubelet** observes the assignment, asks the container runtime to run the containers and reports status. Controllers can operate independently, so later observations can lag.'],
      ['Distinguish execution from its dependencies', 'The **Container Runtime Interface** (CRI) connects kubelet to the container runtime. The **Container Network Interface** (CNI) is used by networking implementations to connect Pods. The **Container Storage Interface** (CSI) lets drivers provide storage to Kubernetes. A successful API write cannot prove these services worked. End-user network traffic normally takes a data path to the app, separate from this management path.'],
    ],
    figure: true,
    figureAfter: 'Observe and act through the API',
    examples: [['Locate the last completed handoff', 'The API stores a new Pod and the scheduler records worker-east. The Pod’s image pull fails on worker-east. The object and binding establish that the request reached persistence and placement. The next evidence belongs to kubelet and its runtime, such as a pull event and access to the image registry.']],
    practice: [
      ['A Cedar Pod exists with no assigned node. Which recorded fact would establish the next handoff?', 'A binding to a node, visible on the Pod. The scheduler can record that binding before kubelet has started the process.'],
      ['A gateway is serving Cedar requests while the API server cannot accept writes. What can you infer?', 'At least one established data path still works. New changes and status can be delayed or unavailable. A successful user request alone does not establish control-plane health.'],
    ],
    sources: [s.components, s.controllers, s.scheduler, s.access, s.classes],
  }),
  lesson({
    id: 'reconcile-replicas',
    title: 'Follow a reconciliation loop',
    summary: 'Predict which actions make the observed replica count converge toward the desired count.',
    minutes: 13,
    prerequisites: ['trace-control-plane'],
    intuition: 'There are two catalogue copies at the start of the day. The operator asks for three, then briefly loses contact with the cluster’s application programming interface (API).',
    concepts: [
      ['Compare the desired count with what exists', 'A **replica** is a copy of a workload. A ReplicaSet maintains a specified number of selected Pods. Its template describes a fresh Pod. A Deployment manages ReplicaSets to control versions. When a Pod disappears, the controller works from the objects it can observe at that point.'],
      ['Track existence, placement and availability', 'A created Pod can exist before it has a node. A bound Pod can exist before kubelet has started it. For this exercise an **available** Pod is a copy that passes its traffic-readiness check. In a Deployment, availability can require readiness to hold for a configured period. Show all these stages when explaining why a count differs from the target.'],
      ['Expect the loop to run again', 'A retry can follow an interrupted update or controller restart. A repeated observation of a satisfied target should leave it satisfied. An unreachable API blocks new work in this model. Serving copies may continue in a real cluster during a management outage.'],
    ],
    examples: [['Account for one extra copy', 'Desired is 3 and observed available is 2. Creating one Pod narrows the gap in existing objects to 0. Available stays at 2 until that Pod is placed, started and passes its health check. At that point available is 3 and the gap is 0.']],
    lab: 'reconciliation',
    labPrompt: 'Advance from desired 3 and available 2. Pause API access after creating the new Pod. Step once, then restore access and follow the copy through placement and readiness.',
    labModelNote: 'Each click represents one reconciliation event. The model uses immediate observation and treats a ready Pod as available.',
    practice: [
      ['Desired is 3, and 2 Pods are available with 1 more bound. How many extra Pods are needed for the total to match the desired count?', 'Zero. Two available plus one bound is three existing objects. Check the bound Pod’s progress before assuming availability has recovered.'],
      ['You see the same healthy 3-of-3 state twice. What change should the loop make in this case?', 'It should leave the count as it is. Repeating the comparison finds zero difference.'],
    ],
    sources: [s.controllers, s.owners, s.deployment, s.deploymentApi],
  }),
  lesson({
    id: 'choose-workload',
    title: 'Choose a workload and its health signals',
    summary: 'Pair the intended work with a controller and a health check that triggers the right response.',
    minutes: 14,
    prerequisites: ['reconcile-replicas'],
    relevance: 'For a shorter refresher on process checks, see [Pods, probes and readiness](#course/containerization/pods-and-probes).',
    intuition: 'Cedar serves catalogue pages continuously, builds an index every night and gathers machine logs on each eligible node. Each task has a different definition of done.',
    concepts: [
      ['Choose by lifetime and placement', 'A Deployment maintains replaceable copies of a service. A Job manages work that should reach a successful completion count. A CronJob creates Jobs on a schedule. A DaemonSet maintains a copy on each eligible node, for example a log collector. A StatefulSet supplies stable identities for workloads whose copies are distinct.'],
      ['Test startup, readiness and liveness separately', 'A **probe** checks a container. A startup probe allows a slow initialization before other probes act. A readiness probe asks whether the container should receive traffic. A liveness probe detects a condition where restarting that container can help. Use the startup budget for slow initialization and keep liveness limited to failures the process can recover from by restarting.'],
      ['Decide what repeated work would mean', 'A Job can retry a failed attempt. Design index publication to recognise a completed dataset version, so a retried write cannot publish it twice. Set an appropriate CronJob concurrency policy for overlapping runs. If a dependency outage makes Cedar unready, restarting every healthy catalogue process can increase recovery work.'],
    ],
    examples: [['Assign the three Cedar tasks', 'Serve web requests with a Deployment and a readiness probe that checks whether the current index can be read. Use a CronJob to start one index Job each night and make the output key include the dataset version. Use a DaemonSet for the collector on nodes belonging to the managed worker pool.']],
    practice: [
      ['A catalogue process is responsive but has not loaded its index. Which probe should withhold traffic?', 'Readiness. The process can report that it is alive while still being unable to answer catalogue requests.'],
      ['Three eligible nodes join a two-node worker pool. How many collector Pods should a matching DaemonSet seek in steady state?', 'Five, one on each eligible node. A replica count of two describes a different objective.'],
    ],
    sources: [s.workloads, s.probes, s.deployment],
  }),
];

export const placement = [
  lesson({
    id: 'why-work-waits', title: 'Why does work wait for a machine?',
    summary: 'Explain why free capacity across several machines may leave a Pod waiting.',
    intro: true, minutes: 6, prerequisites: ['choose-workload'],
    intuition: 'Two lab benches each have a little unused space. A piece of equipment that needs one wide bench can still wait even when the combined empty space is large.',
    concepts: [
      ['A reservation must fit on one machine', 'The scheduler assigns an entire Pod to one node. A **request** is a declared resource amount used for that decision. The scheduler checks capacity and placement requirements against individual nodes. A waiting Pod may need more central processing unit (CPU) time or memory on the same node.'],
      ['Replacement can need a temporary extra slot', 'A release can create an extra copy before it retires an old one. Its placement still needs capacity. Think of a slot as room for one copy along with all of its requests. The next lessons turn the bench problem into a two-column budget.'],
    ],
    sources: [s.resources, s.scheduler, s.deployment],
  }),
  lesson({
    id: 'budget-resources', title: 'Read a two-resource budget',
    summary: 'Compare each resource request with headroom in the same units.',
    intro: true, minutes: 6, prerequisites: ['why-work-waits'],
    intuition: 'A resource ledger shows central processing unit (CPU) capacity as 500m and memory as 512Mi. Each column measures a different requirement.',
    concepts: [
      ['Use one unit within each column', 'A **millicore** is one thousandth of a CPU unit. Kubernetes writes 500 millicores as 500m, or half a CPU unit. A mebibyte (MiB) is 2²⁰ bytes and a gibibyte (GiB) is 2³⁰ bytes. Kubernetes writes these units as Mi and Gi. One GiB contains 1,024 MiB.'],
      ['Compare separate balances', 'Subtract the requests already counted on a node from its allocatable resources to find remaining headroom. A candidate fits a resource if its request is equal to or smaller than that headroom. Both resource checks must pass on one node. Memory capacity cannot make up for a CPU shortfall.'],
    ],
    sources: [s.resources, s.allocatable],
  }),
  lesson({
    id: 'requests-and-limits', title: 'Separate requests, limits and use',
    summary: 'Explain a placement decision and distinguish it from CPU throttling and memory termination.',
    minutes: 13, prerequisites: ['why-work-waits', 'budget-resources'],
    intuition: 'A worker is nearly idle at midnight. The scheduler still declines to place another copy there. By day, a running copy slows as central processing unit (CPU) demand grows.',
    concepts: [
      ['Start with what is allocatable', 'Node **allocatable** describes the resources available for Pods after capacity reserved for the system and related overhead. The basic placement budget subtracts already assigned requests from allocatable capacity. Measured use is evidence for sizing those requests. It does not replace them in this check.'],
      ['Distinguish CPU time and memory', 'A **limit** gives the runtime an enforcement boundary. On Linux, CPU usage above the effective limit results in throttling, so a runnable process may have to wait. Memory pressure at a container memory limit can lead to an out-of-memory (OOM) kill. A node can also evict Pods under node pressure. Compare the exact status and resource history before changing a limit.'],
      ['Use the relevant accounting model', 'For a Pod with only ordinary app containers, add their requests per resource. Initialization containers, Pod overhead and version-specific Pod-level fields need their own accounting. If only a limit is supplied and no admission-time default supplies a request, Kubernetes copies that limit to the request for that resource. Record both fields in the release review.'],
    ],
    examples: [['Check placement on one quiet node', 'A node has 2,000 mCPU and 2,048 MiB allocatable. Resident requests total 1,400 mCPU and 1,024 MiB, so remaining headroom is 600 mCPU and 1,024 MiB. Cedar asks for 750 mCPU and 512 MiB. It is short by 150 mCPU even if observed CPU use is only 200 mCPU.']],
    practice: [
      ['A node has 1,500 mCPU allocatable and resident requests of 900 mCPU. A new Pod asks for 600 mCPU. Does it pass the CPU check?', 'Yes. The ledger leaves 1,500 − 900 = 600 mCPU. The candidate fits exactly. Memory and other filters still apply.'],
      ['A process spends more time runnable while a CPU throttling metric rises and its restart count stays at zero. What limit effect is consistent with this evidence?', 'CPU throttling is consistent with the signal. Check the configured limit and observed use during the same window before inferring cause.'],
    ],
    sources: [s.resources, s.allocatable],
  }),
  lesson({
    id: 'schedule-a-pod', title: 'Find a node that can run a Pod',
    summary: 'Use a node ledger to find eligible placements and explain a Pending result.',
    minutes: 15, prerequisites: ['requests-and-limits'],
    intuition: 'Cedar has two workers. One has the capacity for a replacement, but the release requires a particular location.',
    concepts: [
      ['Filter before ranking', 'The scheduler filters out nodes that cannot satisfy requirements. It scores eligible nodes using its policy, then records a binding. A Pod with no eligible node may remain Pending, a phase that includes waiting for assignment or for container setup after assignment. Events and Pod conditions help distinguish scheduling failure from startup after assignment.'],
      ['Read filters and preferences', 'A node selector matches node labels. Required node affinity filters nodes, while preferred affinity can influence scores. A **taint** with the NoSchedule effect rules out a new Pod without a matching **toleration**. PreferNoSchedule is a soft preference, so the scheduler may still use that node. A matching toleration leaves the other placement checks in place.'],
      ['Explain a result from the rejected nodes', 'Report the candidate request, each node’s remaining resources, and any constraint that fails there. Free capacity in the wrong location cannot satisfy the requirement. In this model central processing unit (CPU) and memory requests and a location rule are the only filters.'],
    ],
    examples: [['Check 750 mCPU and 512 MiB', 'East has 750 mCPU and 768 MiB free. West has 500 mCPU and 1,024 MiB free. East fits at equality on CPU and passes memory. A west-only rule excludes east. West then fails by 250 mCPU even though aggregate headroom is 1,250 mCPU.']],
    lab: 'scheduling',
    labPrompt: 'Raise CPU request from 500 to 750 mCPU. Require west and explain why the Pod is Pending using each node’s exclusion reason.',
    practice: [
      ['East has 750 mCPU and 768 MiB free. West has 500 mCPU and 1,024 MiB free. With any location, where does a 500 mCPU, 1,024 MiB Pod pass the filters?', 'West only. West matches both values exactly. East has enough CPU but falls short of memory by 1,024 − 768 = 256 MiB.'],
      ['A candidate tolerates East’s NoSchedule taint but requires West. Does the toleration let it run on East?', 'No. The toleration clears the NoSchedule filter. The required location still rules out East.'],
    ],
    sources: [s.scheduler, s.affinity, s.taints, s.resources],
  }),
  lesson({
    id: 'roll-a-deployment', title: 'Roll forward within an availability budget',
    summary: 'Calculate the rollout bounds and predict what stalls a revision change.',
    minutes: 17, prerequisites: ['schedule-a-pod', 'choose-workload'],
    intuition: 'Cedar’s current three copies are healthy. The next release must preserve three available copies during an ordinary update.',
    concepts: [
      ['Change the template to start a revision', 'A Deployment rolls out when its Pod template changes. Its controller manages old and new ReplicaSets. A rolling update gradually replaces old Pods. A Recreate strategy normally removes old Pods before starting new ones during an upgrade, which can interrupt service.'],
      ['Calculate the overlap and availability floor', 'The maximum surge (maxSurge) allows extra replicas above the desired count during a rolling update. Maximum unavailability (maxUnavailable) sets the planned reduction in availability. The controller rounds a percentage surge up and a percentage unavailable down. The availability budget is $$A_{min}=D-U.$$ Here $A_{min}$ is the planned minimum number of available replicas, $D$ is the desired number and $U$ is the resolved maximum unavailable count. These are counts of Pods. Node loss can still drop observed availability below the planned floor.'],
      ['Keep readiness and capacity as separate gates', 'New copies need schedulable capacity and must stay ready for minReadySeconds to count as available. Terminating Pods can still consume resources during their grace period. A stalled rollout can report ProgressDeadlineExceeded in the Deployment conditions. The controller reports the condition and keeps processing. An operator or delivery system must decide how to recover.'],
    ],
    equationNotation: { 'A_{min}': 'Planned availability floor in replicas.', D: 'Desired replica count.', U: 'Resolved maximum unavailable replica count.' },
    examples: [['Resolve the 25% budgets for three copies', 'Three × 25% = 0.75 replicas. Surge rounds up to 1 and unavailable rounds down to 0. The controller aims to keep at least 3 − 0 = 3 available and may target up to 3 + 1 = 4 non-terminating copies during the update. If the new copy fails readiness, the old three still meet the floor and none can be removed under this bounded scenario.']],
    applications: [
      'Read this synthetic Deployment before running the stepper. The image digest identifies an illustrative version at a reserved address. In a real release this would resolve to the approved catalogue build. The three replicas all share the same template.',
      `~~~yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cedar
  namespace: cedar
spec:
  replicas: 3
  selector:
    matchLabels:
      app: cedar
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: cedar
    spec:
      automountServiceAccountToken: false
      containers:
        - name: catalogue
          image: ${cedarReleases.release.image}
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet:
              path: /ready
              port: http
          resources:
            requests:
              cpu: 500m
              memory: 512Mi
          volumeMounts:
            - name: index
              mountPath: /srv/cedar/index
              readOnly: true
            - name: reader-credential
              mountPath: /run/cedar/credentials
              readOnly: true
      volumes:
        - name: index
          persistentVolumeClaim:
            claimName: cedar-index
        - name: reader-credential
          secret:
            secretName: cedar-reader
~~~`,
      'The selector must match the labels in the template. The app’s readiness handler at /ready must actually test readiness to serve. Changing the digest in the template gives the Deployment a new version to roll out. This template assumes the site has prepared its index claim and reader Secret.',
    ].join('\n\n'),
    lab: 'rollout',
    labPrompt: 'Step the default update. Then fail replacement readiness and replay. Compare the last event with the zero-spare-slot case while the availability floor stays at three.',
    labModelNote: 'The stepper keeps one candidate at a time and prefers retaining old copies while a candidate awaits readiness. The lab shows where Kubernetes v1.37 can use the relaxed availability budget differently.',
    practice: [
      ['Desired replicas are five. Both budgets are 25%. What is the planned availability floor?', '5 × 25% = 1.25 replicas. Unavailability rounds down to 1. The floor is 5 − 1 = 4 available replicas.'],
      ['Three copies are available, surge is one, unavailability is zero, and all physical slots are full. What stalls the rollout?', 'The new Pod can be requested under the surge budget, but it cannot get a slot. The availability floor prevents removal of a healthy old copy. Supply headroom or deliberately review a different availability budget.'],
    ],
    sources: [s.deployment, s.deploymentApi, s.rollingController, s.probes],
  }),
  lesson({
    id: 'scale-work-and-nodes', title: 'Scale replicas, requests and nodes',
    summary: 'Compute a workload scale recommendation and identify when a different scaling loop is needed.',
    minutes: 14, prerequisites: ['requests-and-limits', 'roll-a-deployment'],
    intuition: 'Catalogue traffic doubles during a demonstration. Adding desired copies helps only if the application and workers can run them.',
    concepts: [
      ['Work from a measured signal', 'The **Horizontal Pod Autoscaler** (HPA) adjusts the replica target of a workload. For central processing unit (CPU) utilisation as its resource metric, it needs a metrics application programming interface (API) and valid requests for the resource being measured. Kubernetes v1.37 expresses total included CPU use divided by total included CPU requests as a whole percent, truncating any fractional part. This is request-weighted utilisation. With equal requests, the ratios have equal weight.'],
      ['Round a recommendation to whole copies', 'For a clean sample with all relevant Pods reporting, the basic recommendation is $$N_{rec}=\\left\\lceil N\\frac{u}{u_t}\\right\\rceil.$$ Here $N_{rec}$ is the uncapped recommended replica count, $N$ is the current replica count, $u$ is observed request-weighted CPU utilisation and $u_t$ is the target for that same percentage. Actual HPA decisions account for tolerance, missing or unready metrics, bounds and scaling behaviour.'],
      ['Choose the loop that addresses the bottleneck', 'Horizontal scaling changes how many copies should exist. Vertical scaling changes the requests for each copy, such as through a vertical autoscaling controller where installed. A node autoscaler changes the supply of node capacity. A higher replica target can produce Pending placements. Each added Pod still needs a feasible node, and changes to CPU requests also change the denominator for utilisation.'],
    ],
    equationNotation: { 'N_{rec}': 'Uncapped recommendation in replicas.', N: 'Current replica count.', u: 'Observed request-weighted CPU utilisation as a percentage of total requests.', 'u_t': 'Target request-weighted CPU utilisation as a percentage of total requests.' },
    examples: [
      ['Size the next Cedar target', 'There are 3 replicas, each with a 500 mCPU request and 400 mCPU measured use. Request-weighted utilisation is 80%. With a 60% target, 3 × 80% ÷ 60% = 4.0, so the clean recommendation is 4 replicas. A maximum of 3 prevents any increase. A maximum of 5 permits 4, provided the controller’s other checks allow it.'],
      ['Compare Pods with different requests', 'One Pod uses 100 mCPU of its 100 mCPU request. Another uses 450 mCPU of its 900 mCPU request. Request-weighted utilisation is (100 + 450) ÷ (100 + 900) = 55%. An arithmetic mean of the two per-Pod percentages would give (100% + 50%) ÷ 2 = 75%.'],
    ],
    practice: [
      ['Three reporting Pods have equal requests and average 85% utilisation. The target is 60%, the maximum is seven and other checks pass. What is the new target?', 'Three × 85% ÷ 60% = 4.25 replicas. Round up to 5 replicas, within the maximum.'],
      ['Four reporting Pods use 90% of their total CPU requests. The target is 60%, the maximum is seven and other checks pass. What is the new target?', 'The ratio is 90% ÷ 60% = 1.5. Four × 1.5 = 6 replicas, below the maximum of seven.'],
      ['The HPA raises the target to six, but the new Pods have no node assignment because of memory. Which capacity evidence should you inspect next?', 'Inspect per-node memory headroom and the Pods’ placement constraints. Consider eligible node capacity or size requests against measured need before expecting the six copies to serve.'],
    ],
    sources: [s.hpa, s.hpaUtilisation, s.nodes, s.resources],
  }),
];
