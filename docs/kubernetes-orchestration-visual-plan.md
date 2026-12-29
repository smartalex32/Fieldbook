# Kubernetes & Orchestration · visual and language plan

30 lessons. Drawings 6 → 75. Lessons with a lab 5 → 16.

## Live errors and misleading results

Corrected in this change. The original findings below refer to `42227862`. Each fix gives the updated lines relative to this course. Checked the affected lessons at 390 and 1280 px in light and dark.

- `foundations.js:36–37` calls the intended image pinned but shows only :training. The host is deliberately reserved. Say “This reading example uses a tag. Lesson 10 shows how the real declaration would identify content by digest.” Do not ask learners to pull either placeholder.
  - **Corrected.** `content/foundations.js:36–37` now distinguishes the reading-only tag from the digest in the Deployment. Compared both strings with the [image reference rules](https://kubernetes.io/docs/concepts/containers/images/).
- `labs/Stages.jsx:50` against `foundations.js:80,85`. Advance reconciliation once. The third object now exists. “1 missing” beside a created Pod conflates 3−3=0 missing objects with 3−2=1 fewer available than requested. Show both counts.
  - **Corrected.** `labs/Stages.jsx:21,28,51`, `labs/steps.js:9–12`. The first step now shows three existing, zero missing and a shortfall of one, including in the accessible description.
- `labs/Labs.jsx:199,204–212`. Set spare to 0 or 2. The introduction still claims one spare at step 0 while the rack has 3 or 5 slots. Derive the sentence from the control. At two spare, one allowed unavailable and failed readiness the same v1.37 caveat as for one spare applies. One surge still limits the target to four. The serial model holds all three old copies, while 4−2−1=1 retirement can be permitted. Show the contrast for both positive settings.
  - **Corrected.** `labs/Labs.jsx:196,208–209`. Checked the introduction against 0, 1 and 2 slots. With failed readiness and a floor of two, both positive settings now explain the v1.37 controller calculation below.
- `labs/Labs.jsx:31–46,55–59` and `labs/steps.js:36–57`. Step again after “Rollout complete” or the same blocking event. The state repeats, but the index increases and eventually displaces evidence from the 16-row ledger. End a run at the first repeated event. Preserve an explicit no-action comparison in reconciliation. Twelve advances really do reach three available v2 copies. The following completion message does no more work.
  - **Corrected.** `labs/Labs.jsx:30–46,56`, `labs/steps.js:1–7`. Play and Step stop before repeated evidence. Tested 24 attempted advances at a stall and after success, API pause and resume, the explicit no-action comparison and completion at step 13 after the last change at 12.
- `operations.js:93` lists bare `kubectl logs` alongside runnable commands. It needs a resource or selector. Give `kubectl logs -n cedar <pod-name> -c catalogue` with the name substituted from the list, and say previous output exists only if retained.
  - **Corrected.** `content/operations.js:93`. Named the Pod, namespace and catalogue container. Checked the [kubectl logs syntax and previous instance option](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/) against the container name in the example.
- `labs/Labs.jsx:244–272` against `cedar-evidence.js:23`. After verification both response selection and further steps are locked. Repeating the same fault with stale data requires switching faults twice or remounting. Add “Replay this fault” to reset evidence without changing the case.
  - **Corrected.** `labs/Labs.jsx:235–240,269`. Replay resets evidence for the selected fault. Repeated both release and worker cases with approved then stale responses and checked the decision changed from Verified to Withhold.

**Scored items.** No incorrect key identified in the opening, unit or project questions. Preserve all answers.

## Sequence and shared parts

Begin with one machine, an image, indented fields and an address with a port. In 2 identify the file as a reading sample. At 4 introduce availability before 5 teaches probes. Preserve the two-resource bridge at 7. Before the manifest at 10 say “The claim names existing storage. The Secret supplies a credential. We will follow each after the rollout.” In 11 weight the readings before rounding. At 12–14 distinguish the illustrative two-Pod Service from the three-copy release. At 16 label the 10:00 backup as a separate drill from 29’s 10:05. At 19 explain a write check before 20’s network checks. At 25 map a/b/c to the idea of baseline/change/revert. Before 28 separate the failed candidate in 10 from the later restart after success. In 30 start each replay from its named baseline. The worker-loss example precedes maintenance.

Keep Diagram.jsx Pod, Store and Zone shapes, Stages.jsx tracks, cedar.js fixtures and the existing pure step functions. Draw a hollow Pod before assignment, a solid outline once placed, a tick on readiness, and a separate application result. Keep identity stable across moves. Use the same mCPU and MiB scales on both machines. Every step is an event without implied seconds. Separate replay from full reset. I ran the pure rollout function across the 12 control combinations. The default availability sequence for steps 0–12 is 3334333433343.

## Public checks and limits

Read 29 December 2026. Use the pinned v1.37 examples for implementation-specific claims. Rolling Kubernetes pages displayed v1.38.

- 1–5. [kubectl diff](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_diff/) uses exit 1 for differences and >1 for errors. [Probe ordering](https://kubernetes.io/docs/concepts/workloads/pods/probes/) gates readiness and liveness behind startup. [Job retries](https://kubernetes.io/docs/concepts/workloads/controllers/job/) can repeat work.
- 6–11. [v1.37 requests](https://raw.githubusercontent.com/kubernetes/website/release-1.37/content/en/docs/concepts/configuration/manage-resources-containers.md) confirms the limit fallback when no request default intervenes. [Taint effects](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/) distinguish preferences. [Deployment rules](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) describe rounding and progress deadlines. [v1.37.0 rolling.go](https://raw.githubusercontent.com/kubernetes/kubernetes/v1.37.0/pkg/controller/deployment/rolling.go) subtracts unavailable new copies when calculating room to scale down. [v1.37.0 utilization.go](https://raw.githubusercontent.com/kubernetes/kubernetes/v1.37.0/pkg/controller/podautoscaler/metrics/utilization.go) divides summed usage times 100 by summed requests as integers before forming the target ratio.
- 12–16. [v1.37 Services](https://raw.githubusercontent.com/kubernetes/website/release-1.37/content/en/docs/concepts/services-networking/service.md) allow named targets. I matched app=cedar and http→8080 in the two snippets. [Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/) is frozen. [Gateway API overview](https://gateway-api.sigs.k8s.io/docs/concepts/api-overview/) separates classes, listeners and routes. [Binding modes](https://kubernetes.io/docs/concepts/storage/storage-classes/) explain delayed provisioning. [v1.37 volumes](https://raw.githubusercontent.com/kubernetes/website/release-1.37/content/en/docs/concepts/storage/persistent-volumes.md) explicitly distinguish access modes from write enforcement.
- 17–21. [v1.37 Secrets](https://raw.githubusercontent.com/kubernetes/website/release-1.37/content/en/docs/concepts/configuration/secret.md) exclude subPath from automatic updates. [RoleBindings](https://raw.githubusercontent.com/kubernetes/website/release-1.37/content/en/docs/reference/access-authn-authz/rbac.md) scope grants. [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) combines allows within each direction. [Pod user namespaces](https://kubernetes.io/docs/concepts/workloads/pods/user-namespaces/) stable since 1.36 and [rootless kubelet](https://kubernetes.io/blog/2026/09/04/kubernetes-v1-37-rootless-beta/) beta in 1.37 are separate.
- 22–30. [Helm v3 charts](https://helm.sh/docs/v3/topics/charts/) excludes automatic upgrade or deletion of crds/ definitions. [Argo CD stable](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/) makes self-healing configurable. [kubectl logs](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/) documents resource selection and previous instance. [Disruptions](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/) distinguish eviction budgets from actual losses. [etcd 3.6](https://etcd.io/docs/v3.6/faq/) requires majority.
- No live schema admission, Gateway bundle compatibility, scheduler ranking, driver support, skew matrix, actual chart rendering, permissions, storage mount or offline drill verified. All Cedar addresses, digests, timings and outcomes are illustrative.

## Reading the plan

Read with the [course plan](kubernetes-orchestration-course-plan.md) and [visual guide](visualization-design-language.md). Line references use ea3499c7 under [the course](../src/courses/kubernetes-orchestration), with bare lesson filenames relative to content/. Keep published routes, order, lesson, question and choice IDs and all answer keys. Use each opening as a lead or keep an equivalent one. Expand abbreviations on first use in each lesson. Add any extra example inputs beside the drawing as illustrative assumptions.

Each bullet is one inline StaticFigure directly after the quoted concept. Keep retains the subject and ID with the specified refinements. Replace redraws under the same ID. Follow Security+ and Photonics with a local diagram catalogue, conceptFigures, FigureKit and pure model functions shared with the lab. Use the named quantities as short direct labels, the calculation in accessible text or an adjacent table and the final observation in the caption. Draw requests in accent, replies in teal, commands dashed, limits dotted, failures crossed and unknowns hollow. Use ink and theme tokens. Avoid sentences in artwork.

Lab controls use whole steps unless specified. Parentheses give defaults. Show the stated comparison while paused. Use LabBench, keyboard controls and reset. For sequences, show the full path with a single cursor, step and pause. Recompute every readout before rounding. Keep zero distinct from missing. Unlisted lessons use the fixed comparisons. At 320 and 375 px stack subject, aligned plot, controls and reading. Keep the deciding tick visible. For implementation, verify the cases below and extremes, then check both themes there and at 1280 px with touch, keyboard, reduced motion, 200% text, zoom and focus return. These are handoff checks. This plan used source inspection and arithmetic without running the app or test suites.

## Desired state and workloads

### 1. From a running image to a cluster · `from-container-to-cluster`

The catalogue server restarts while a librarian is looking up a specimen. What keeps the next search working?

`foundations.js:15` “A cluster is a group of machines managed together. A Pod is the bundle of containers that must land on one machine.”

- Add `nested-copy` after “A running copy has somewhere to live”. Draw two worker outlines. Put one catalogue Pod with a reader and helper in each. 2×2=4 containers, only two placement decisions.

- Add `missing-reader` after “Describe the result you want to keep”. Cross one worker. Keep two outlines in the saved description against one live reader. 2−1=1 to replace. The target survives.

### 2. Read a Kubernetes object · `read-api-objects`

Both the practice and live catalogues are called Cedar. Which one will receive a change?

`foundations.js:30` “Read the cluster, user and namespace together. A name only identifies one object within its resource type and scope.”

- Add `manifest-indent` after “Read the identity before the intent”. Draw indentation guides from metadata to cedar-demo and cedar, from spec to one catalogue container. Two branches, one list item. The programme sits under spec.

- Add `label-sieve` after “Keep matching and ownership separate”. Draw three Pod discs labelled cedar/web, cedar/worker and oak/web. Circle the intersection of app=cedar and tier=web. 1/3 matches. Draw a separate owner tether.

- Add `dry-difference` after “Inspect before submitting”. Overlay current 2 copies and proposed 3. Mark +1 proposed, 0 stored by a dry run. The comparison does not deploy anything.

**Lab `match-set`** “Remove the tier requirement. Which extra Pod appears?” App cedar/oak (cedar), tier web/worker/any (web). Keep both filters on each disc and highlight the intersection. Cedar web 1, cedar any 2, oak worker 0. No expressions, controller adoption or live API.

### 3. Trace the control plane · `trace-control-plane`

The library has accepted a request for another desk. Is anyone sitting there yet?

`foundations.js:56` “A watch reports changes. A binding records the chosen machine. The kubelet is the local agent that acts on that record.”

- Keep `trace-control-plane` after “Observe and act through the API”. Draw a dashed loop via the API, controller creation, scheduler binding to worker-east and status return. Put one solid reader request below. It crosses zero control-plane components in this example.

- Add `pull-interruption` after “Distinguish execution from its dependencies”. Show a Pod record on worker-east and a broken transfer from the registry. One accepted, one assigned, zero started. A stored record cannot serve a search.

### 4. Follow a reconciliation loop · `reconcile-replicas`

Three desks are promised. Two are staffed and a third has just been ordered.

`foundations.js:76` “A ReplicaSet keeps the requested number of Pod objects. A Deployment manages versions of those sets.”

- Add `object-gap` after “Compare the desired count with what exists”. Template above two records and a faint third. After creation 3−3=0 missing objects, 3−2=1 unavailable. Draw different marks for the two totals.

- Add `reader-stages` after “Track existence, placement and availability”. Plot existing/assigned/running/available counts through four events. Start 2/2/2/2, then 3/2/2/2, 3/3/2/2, 3/3/3/2, 3/3/3/3. Only the last event closes the serving gap.

**Reuse `reconciliation`** “Create the third Pod. Turn off API access for one step. Does it need creating again?” Desired 2/3 (3), API reachable yes/no (yes). Show the missing outline and reader-stages tracks. Advance create, assign, start, ready once per step. Freeze offline and hold when met. Default step 4 gives 3 available, off at step 2 leaves 3 existing and 2 available until step 5 with access restored at 3. Desired 2 never creates. No elapsed time, stale reports or failed existing readers.

### 5. Choose a workload and its health signals · `choose-workload`

The catalogue must stay open, but the index only needs rebuilding each night.

`foundations.js:100` “A probe is a check on one container. Wait for startup to succeed before asking whether it can serve or needs restarting.”

- Add `workload-clock` after “Choose by lifetime and placement”. Plot a continuous reader, nightly index Jobs at hours 0 and 24 and collectors on three eligible nodes. Two starts in 25 hours, three collectors. A schedule and coverage count answer different questions.

- Add `probe-decisions` after “Test startup, readiness and liveness separately”. Draw three tracks through startup success, failed readiness and passing liveness. One live container, zero ready destinations, zero restarts. An unready reader may still be alive.

- Add `repeated-index` after “Decide what repeated work would mean”. Draw two attempts writing the same dataset 42 under a one-publication rule. 2 attempts−1 recognised repeat=1 publication. A retry can revisit finished work.

## Placement and change

### 6. Why does work wait for a machine? · `why-work-waits`

Two benches each have a little space left. Can one large specimen use both gaps?

`foundations.js:119` “A request is how much room the scheduler must count for this Pod. Both kinds of room must be on the same machine.”

- Add `indivisible-work` after “A reservation must fit on one machine”. Two benches with 3 and 2 spaces, one rigid four-space tray. 3+2=5 but max=3. Neither takes it whole.

- Add `temporary-place` after “Replacement can need a temporary extra slot”. Three filled positions, fourth outlined for the new release. 3+1=4 during overlap. The fourth place may only be needed briefly.

### 7. Read a two-resource budget · `budget-resources`

One shop quotes kilograms and another grams. Put both on the same scale before subtracting.

`foundations.js:130` “One central processing unit (CPU) here means one unit of processor capacity. The m in 500m means thousandths.”

- Add `unit-ladders` after “Use one unit within each column”. Bisect a 1000 mCPU ruler and a 1024 MiB ruler. Half is 500m or 512Mi respectively. The scales use different conversion factors.

- Add `exact-fit` after “Compare separate balances”. Show 1500−900=600 mCPU and 1024−512=512 MiB. A 600/512 request touches both ends. Equality fits with no room left.

### 8. Separate requests, limits and use · `requests-and-limits`

The processor looks idle. Why is Cedar still waiting for a machine?

`foundations.js:141` “Allocatable is the amount left for Pods after the system has taken its share. Subtract existing requests next.”

- Add `quiet-node` after “Start with what is allocatable”. Draw 2000 mCPU with 1400 booked, measured use 200 as a separate dot. 750−(2000−1400)=150 short. Quiet time does not cancel reservations.

- Add `throttle-wait` after “Distinguish CPU time and memory”. Over 100 ms mark a 500 mCPU allowance as 50 ms of one core. If 80 ms is wanted, hatch 30 deferred. Memory pressure instead risks termination.

- Add `sum-request` after “Use the relevant accounting model”. Show two ordinary containers requesting 250+500=750 mCPU and 128+384=512 MiB. One Pod carries both totals.

**Lab `booked-room`** “Lower measured use to zero. Now lower the amount booked. Which change lets Cedar fit?” Booked 1000–2000 by 50 (1400), measured 0–2000 by 100 (200) mCPU. Show separate dot and signed 2000−booked−750. Default −150, idle −150, booked 1250 gives 0. Memory 2048−1024−512=512 MiB left. No init containers or overhead.

### 9. Find a node that can run a Pod · `schedule-a-pod`

A specimen fits the east bench, but the job has to run in the west room.

`foundations.js:159` “A required label rules machines out. A preference helps rank the machines still in. A toleration removes one objection.”

- Add `east-west-ledger` after “Filter before ranking”. Draw resident Pods as slices of paired processor and memory rails. East 2000−500−750=750 mCPU, 2048−512−768=768 MiB. West 1500−1000=500 and 2048−1024=1024. East has more processor room, West more memory.

- Add `west-only` after “Explain a result from the rejected nodes”. Place a 750/512 footprint on each pair. Cross East for location. West lacks 750−500=250 mCPU despite 1250 total. Show both reasons.

**Reuse `scheduling`** “Raise the request to 750 mCPU, then require West. Why is the Pod waiting?” CPU 250–1500 by 250 (500), memory 256–1536 by 256 (512), any/East/West (any). Test both ≤ headroom and location on each node. Highlight first fit in ledger order. Default both pass, East selected. 750 only East, then West required none. No scoring, pre-emption or resource use. Fix scales per resource across nodes.

### 10. Roll forward within an availability budget · `roll-a-deployment`

Can the library replace each desk without ever falling below three staffed desks?

`foundations.js:178` “Surge is how many extra copies may overlap. Unavailable is the planned shortfall allowed while replacing them.”

- Add `revision-buds` after “Change the template to start a revision”. Draw three v1 Pods, change only the template digest, sprout one v2. 3+1=4 objects in two ReplicaSets. Scaling alone would leave one version.

- Add `quarter-rounding` after “Calculate the overlap and availability floor”. Mark 3×25%=0.75 on a count ruler. Round surge up to 1, unavailable down to 0. Bracket 3−0=3 available and 3+1=4 targeted. They bound different counts.

- Add `stall-pair` after “Keep readiness and capacity as separate gates”. Show four objects in both views. Pending uses 3/3 physical slots, assigned unready 4/4. Both have 3 available. One lacks space, the other readiness.

**Reuse `rollout`** “Run the update, then fail readiness. Compare that stop with no spare room and readiness restored.” Spare 0–2 (1), unavailable 0–1 (0), readiness pass/fail (pass). Show slots, floor 3−U and target ceiling 4. Create one Pending, assign if room else retire one old if above floor else stall. Hold assigned on failure. On pass count new, retire old if above three, repeat. Default three four-event cycles finish step 12 at old/new 0/3. Failure step 3 leaves 3 old plus 1 unready. No spare at floor stalls step 2 with 1 Pending. No termination delay or overlapping candidates. Retain the real controller contrast for any positive spare.

### 11. Scale replicas, requests and nodes · `scale-work-and-nodes`

Each reader is busier than planned. How many more copies should the catalogue ask for?

`foundations.js:253` “Add up the processor time used and divide by the amount requested. A larger request has more influence on the result.”

- Add `weighted-area` after “Work from a measured signal”. Draw adjacent widths 100 and 900 mCPU with 100 and 450 filled. 550/1000=55% versus (100+50)/2=75%. Equal-width bars would mislead.

- Add `replica-stair` after “Round a recommendation to whole copies”. Plot ceil(3u/60) against whole use percentage u. At 80 get 4, at 85 get 5. Mark cap 3 separately. Rounding comes before the cap.

- Add `node-gap` after “Choose the loop that addresses the bottleneck”. Place four proposed readers on three occupied slots. 4−3=1 waiting. Node supply has its own delay.

**Lab `cedar-ratio`** “Set the maximum to three. Raise it to five and increase use to 425. What gets rounded?” Three requests of 500 mCPU. Use each 100–600 by 5 (400), target 40–90% by 5 (60), maximum 3–8 (5). Plot u=floor(100×3×use/1500), min(maximum,ceil(3u/target)). Default 80%,4. Cap 3 gives 3. At 425 and cap 5 get 85%,5. All report, no tolerance, timing or missing samples.

## Access and data

### 12. Keep names and data stable · `stable-addresses-and-data`

A new librarian takes over. Visitors still need the same phone number and the same records.

`boundaries.js:11` “A backend is the copy that answers the request. Its address can change while the Service name stays put.”

- Add `retained-name` after “Give callers a stable destination”. Draw cedar pointing first to .11, then .14 on a replacement. One stable name reaches two successive addresses. Use 192.0.2.x throughout.

- Add `retained-index` after “Decide which data must outlive the copy”. Tear away the Pod’s scratch sheet and leave one mounted index disc. Of two files only the index returns after remounting.

### 13. Follow a Service to a ready backend · `follow-a-service`

The catalogue name resolves. Why does no one answer?

`boundaries.js:25` “An EndpointSlice lists addresses and their conditions. An address can appear there while the Pod is still unready.”

- Add `named-target` after “Connect the name and port to a Service”. Draw the name lookup separately. Follow cedar:80 via targetPort http to :8080. One connection, two port numbers. The name links the fields.

- Add `two-candidates` after “Use labels to find candidates and readiness to qualify them”. Draw two matching labels and endpoint marks, one crossed. 2−1=1 eligible. Indicate that this worked case differs from the healthy lab start.

- Add `headless-lookup` after “Select reachability on purpose”. Compare one virtual address with two ready Pod addresses returned directly. With a headless Service the client chooses a peer.

**Reuse `network`** “Break the selector, then make both matching Pods unready. Which count distinguishes the faults?” Healthy (default), wrong selector, all unready. Draw dashed lookup and endpoint updates behind a solid route to B. For app=cedar both match, app=cedr neither. Matched/ready 2/2 reaches 8080, 0/0 stops for selector, 2/0 stops for readiness. DNS and port 80 persist. Ready-only, no terminating fallback, caches or propagation delay.

### 14. Route a request from outside · `route-external-requests`

One entrance serves both the catalogue and the status page. Which sign changes the destination?

`boundaries.js:61` “A listener accepts the connection. A route chooses a destination using the requested name and path.”

- Keep `route-external-requests` after “Separate the edge address from the route”. Follow catalogue.example.test on 443 to /catalogue, cedar:80 and ready :8080. Filter 2−1=1 ready. A valid listener alone cannot serve the request.

- Add `gateway-split` after “Read which team owns each Gateway resource”. Mark one GatewayClass governing one Gateway. Fan the listener into /catalogue and /status on two HTTPRoutes, each to port 80 of its own Service. Two teams can share one entry.

- Add `missing-turn` after “Confirm the full route”. Remove /catalogue from that listener. One of two routes remains. Draw an internal request still reaching cedar:80. An edge failure can leave the service healthy.

### 15. Bind durable storage to a workload · `bind-persistent-data`

The catalogue has enough disc space, but it is in the other building.

`boundaries.js:82` “Binding pairs a claim with a volume. Attachment makes that storage usable on a machine. Check both.”

- Keep `bind-persistent-data` after “Ask for storage through a claim”. Keep the claim inside the namespace and volume outside. Draw the 10 GiB claim bound to a 20 GiB volume, 20−10=10 GiB above minimum. Mount goes to backing storage.

- Add `east-volume` after “Consider the attachable location”. Draw an east-only volume and a west-only reader. No intersection, 0 eligible nodes. Show an alternative new west volume without the old data.

- Add `readers-share` after “Plan for shared reads”. Draw East and West reading one 10 GiB export. Two mounts, 10 GiB backing once. Mark read-only controls at mount and export.

**Lab `claim-location`** “Move the reader west. Does doubling the disc help? Try a fresh delayed claim.” Reader East/West (West), existing East/new delayed (existing), size 10/20/40 GiB (20). Bind new storage in requested zone, require size≥10 and same zone. Default 0 fits, 40 still 0, delayed 1 fit with no data. No automatic migration, other filters or storage shortages.

### 16. Recover identity and data separately · `protect-stateful-data`

A replacement desk has the right number. Does its drawer contain today’s records?

`boundaries.js:102` “The controller can replace a named member. The database must copy the records between members.”

- Add `numbered-return` after “Keep each member recognisable”. Recreate db-1 between db-0 and db-2. Three member names, one replacement, zero claim changes if retained. Trace its own claim.

- Add `earlier-restore` after “Prove the application can read the recovered data”. Mark 10:00 copy, 10:12 failure, 10:20 reopening. Age 12 min exceeds 10 by 2, downtime 8. A quick restore can be too old.

## Configuration and defence

### 17. Who should be allowed to change what? · `who-can-change-what`

Changing the catalogue language and changing who can read it need different approvals.

`boundaries.js:121` “A setting tells the program how to behave. A credential lets it prove it has access.”

- Add `separate-inputs` after “Give settings and credentials different treatment”. Draw one reader receiving language en and a sealed credential. Two inputs, only one printable value. Display no credential bytes.

- Add `different-gates` after “Ask which boundary should decide”. Trace one proposed change to the cluster and one read from the running reader to the index. Two actions, different decision points. Acceptance of one says nothing about the other.

### 18. Deliver settings and rotate credentials · `deliver-settings-and-secrets`

Two desks use the new pass. A third still has yesterday’s pass.

`boundaries.js:133` “A projected file can change on disc before the program reads it again. A value taken at startup stays in that process.”

- Add `reload-tracks` after “Choose a reload boundary deliberately”. Align change at 0, file delivery at 1, reread at 2 and replacement at 3 illustrative minutes. File user changes at 2, startup user at 3. The extra minute comes from the restart.

- Add `rotation-overlap` after “Test the new credential before removing the old one”. Draw three desks under overlapping old/new validity bands. 3−2=1 still needs the old grant. Show the check before withdrawal.

**Lab `rotation-count`** “Withdraw the old grant with one reader left behind. Restore it until all three have switched.” Readers verified on new 0–3 (2), old valid yes/no (no). Draw synthetic reads, passing=new+(old valid?3−new:0). Default 2 pass, overlap 3 but one old, all switched 3 with none old. No secret data, caching or revocation delay.

### 19. Authorise a narrowly scoped identity · `authorise-identities`

The monitor needs to see whether the catalogue is open. Should it be able to change the opening hours?

`boundaries.js:150` “A role lists permitted actions. A binding gives those actions to a named identity within a scope.”

- Replace `authorise-identities` after “Make three decisions at distinct gates”. Draw one proposed write passing identity and permission checks then stopping at admission. 2/3 checks passed, zero stored writes. Show the accepted path faintly.

- Add `monitor-scope` after “Bind only the required verbs and resources”. Draw a cedar namespace around a Deployment and Secret. One role tether allows get Deployment. Cross update and get Secret. 1/3 actions allowed if no other grants.

- Add `outside-namespace` after “Use a distinct workload identity”. Repeat get on two Deployments in cedar and oak. Only 1/2 matches the cedar RoleBinding. Reusing a ClusterRole need not grant cluster-wide rights.

### 20. Allow just the intended Pod traffic · `isolate-pod-traffic`

A courier can leave the library, but the receiving office only admits the backup team.

`boundaries.js:168` “Egress means leaving the sender. Ingress means entering the receiver. A connection must pass both checks.”

- Add `incoming-gate` after “Determine the direction for each Pod”. Draw frontend → indexer on TCP 9090. Pass exit and stop at entry, where only backup is allowed. One of two gates passes, zero connections.

- Add `controlled-pair` after “Collect positive and negative evidence”. Show backup and frontend approaching the same healthy listener with working name resolution. One success plus one expected denial tests both cases. A timeout alone gives no cause.

**Lab `policy-intersection`** “Add an allowance for the frontend. Close its exit next. Where does the connection stop?” Isolated ends. Frontend exit allowed yes/no (yes), entry backup only/both/neither (backup only). Keep backup exit allowed. Draw both paths. Require sender AND receiver, union matching entry grants. Default 1/2, both 2/2, exit closed 1/2 with a new blocker. Assume enforcement and working name lookup, omit other policies and address translation.

### 21. Run a workload with less privilege · `run-with-less-privilege`

The reader runs under a new account. Can it still open the index?

`boundaries.js:186` “A system call asks the operating system to do work. A seccomp profile limits which requests a program can make.”

- Add `owner-read` after “Set the process constraints explicitly”. Draw user 10001 and a directory readable only by its prior owner 10000. Before and after authorised ownership correction, 0/1 then 1/1 successful reads. Starting is insufficient evidence.

- Add `warn-enforce` after “Enforce a workload baseline at admission”. Same failing Pod proposal in warn and enforce modes. Under this check alone 1 warning with creation versus 1 rejection. The same rule can have different consequences.

- Add `identity-planes` after “Decide which kind of rootless you need”. Draw one process ID for the user, 10001, once unchanged and once translated to 110001 with illustrative offset 100000. Show kubelet outside the mapping. Its own privileges are independent.

## Delivery and extensions

### 22. Who owns the next version? · `who-owns-desired-state`

Two people keep changing the same thermostat. Which setting will stick?

`operations.js:12` “Rendering fills the gaps in a template. Applying sends the finished description to the cluster.”

- Add `render-only` after “Separate inputs and running objects”. Draw template plus value 3 on a sheet above two live Pods. 3−2=1 gap remains after rendering. A file has no direct effect.

- Add `competing-writers` after “Decide who keeps the live state in line”. Plot target changes 3→4→3→4 over four observations, identifying delivery and autoscaler alternately. Three reversals of the setting expose competing ownership.

**Lab `count-owner`** “Let the autoscaler own the count. Which change stops repeating?” Delivery owns count yes/no (yes), desired 2–5 (3), autoscaler 2–5 (4). Show four events starting at desired. Alternate autoscaler and delivery writes, skip delivery if disabled. Default 3,4,3,4. Disabled 3,4,4,4. Both 3 stays 3. Fixed signals, no actual sync intervals.

### 23. Package and inspect a release · `package-a-release`

The same recipe works at the east branch. Why does the west branch send requests to an empty desk?

`operations.js:24` “A chart is the reusable package. A release is one installation with its chosen values.”

- Add `chart-fan` after “Distinguish a chart, its inputs and a release”. Draw chart 1.4.0 branching to east and west values. Two installations can select two different ports from one chart.

- Add `wrong-socket` after “Read the generated output”. Trace both Service ports 80, east→8080 and west→8081. The listener sits at 8080. 1/2 routes reaches it, despite two valid numbers.

- Add `overlay-diff` after “Use an overlay when composition is enough”. Stack a west patch over the base Service. Cross out 8081 and mark 8080. One changed field restores the route without changing port 80.

### 24. Decide where an operator belongs · `extend-with-operators`

The backup clerk restarts halfway through the paperwork. Has the copy already been made?

`operations.js:41` “A schema says which fields a request can contain. Saving a backup request leaves the copying to a program.”

- Add `stored-request` after “Extend the vocabulary of the API”. Draw the new object type as an outline, one stored request for dataset 42 inside it, an empty backup shelf. One accepted, zero verified.

- Add `restart-lookup` after “Put repeated operational knowledge in a controller”. Timeline create backup 42, restart, look up 42, verify, update status. Two passes through the loop produce one backup. Keep the operation identity visible.

**Lab `replay-backup`** “Interrupt after the copy. What should the next pass find?” Stop before copy/after copy/after status (after copy), copy verified yes/no (yes). Show request, retained copy and recorded result. On retry look up 42, create only if absent, record success only after verification. Default 1 copy, 0 extra, success. Before copy 0+1=1. Unverified 1 retained, 0 successes. Single writer, no concurrent failure or real storage.

### 25. Reconcile reviewed declarations from Git · `reconcile-from-git`

The release page says the change was applied, but no new reader can serve the index.

`operations.js:59` “Sync means the compared fields match. Health asks whether the running service works. Pruning removes objects missing from the reviewed description.”

- Keep `reconcile-from-git` after “Pull a version that can be identified later”. Draw the pull and comparison loop from Git b through the delivery agent back from live state. Target and template both v2, zero field differences. Keep a separate loop to the Pods.

- Add `sync-versus-health` after “Distinguish sync, drift repair and health”. Show three old readers and one unready v2. Sync 1/1, new ready 0/1. Alignment cannot prove health.

- Add `source-revert` after “Recover where the desired version is owned”. Mark a→b→c on the revision line and v1→v2→v1 below. Three revisions use two images. A revert creates a new record.

**Lab `sync-health`** “Keep the template in sync and fail the new reader. What can you still claim?” Target b/v2 or c/v1 (b), apply yes/no (yes), candidate ready yes/no (no). Start from a/v1. Draw selected revision, applied revision and candidate. Default b/b synced, 0/1 ready. Pass gives b/b and 1/1. No apply b/a, no candidate, unknown health of proposed change. One attempt, no retries, pruning or migration.

## Recovery and site constraints

### 26. What changed when a request began to fail? · `when-the-dashboard-turns-red`

The first failed search appears just after a release. Did the release cause it?

`operations.js:80` “A symptom is what someone saw. A hypothesis is a possible explanation you can test.”

- Add `adjacent-events` after “Start at the observed symptom”. Mark change 12:00 and failure 12:02 on separate tracks. Two minutes separate them. Leave cause open.

- Add `same-search` after “Contain and verify”. Compare the same CED-42 search before and after repair. Two responses with status 200 but indices 041 and 042. Only 1/2 matches the approved version.

### 27. Trace a symptom to its failing boundary · `read-cluster-evidence`

Two readers say Pending. Which one has actually reached a machine?

`operations.js:93` “Start with kubectl get pods -n cedar -o wide. Use the actual Pod name when reading its events or logs.”

- Add `node-or-pull` after “Scope the observation and read the state”. Draw cedar-a stopped at placement with FailedScheduling, cedar-b on a node with ImagePullBackOff. 2 Pending, 1 assigned. Read the earliest failed stage.

- Add `evidence-span` after “Use outputs that answer different questions”. Align event at minute 2, restart at 3, current sample at 5 and gap before 4 in retained logs. The sample is 3 min after the event. It cannot reconstruct the earlier pressure.

- Add `endpoint-check` after “Test a boundary and keep the time window”. Trace a healthy and a failed request from name through ready address to listener. Two lookups pass, only one reaches 8080. Follow the evidence past DNS.

### 28. Recover a stalled service safely · `recover-a-release`

Only two of three catalogue desks are serving. Should you replace the software or the machine?

`operations.js:108` “A disruption budget limits some planned removals. The Deployment sets its own rules for updating copies.”

- Add `twin-shortfall` after “Match the intervention to evidence”. Draw r18 with one assigned unready v2 versus r17 after losing West and replacing B. Both have 3−2=1 shortfall. East has 750−500=250 mCPU and 768−512=256 MiB left. Only the second needs space.

- Add `verify-index` after “Confirm the same path after recovery”. Follow CED-42 over 443→80→8080. Two HTTP 200 responses show index-041 and index-042. One meets the content test.

**Reuse `recovery`** “Inspect the fault. Try the other repair first. Once three are ready, check a stale reply.” Release/worker (release), revert/capacity (revert), approved/stale (approved). Draw endpoints and last responding address. Inspect first. Wrong action holds 2 ready. Release+revert gives 3 on r19, last .33. Worker+capacity gives 3 on r17, last .15. Require ready, 200, CED-42 and index-042. Default verifies, stale fails with 3 ready, wrong worker revert stays 2 with no sample. Jump to settled snapshots, no duration or all-reader proof.

### 29. Operate a cluster with restricted connectivity · `operate-a-restricted-site`

The outside link is down. Can a brand-new machine start the catalogue from local supplies?

`operations.js:129` “Bootstrap means set up the first working parts. Version skew is the gap between the versions of those parts.”

- Add `cold-supply` after “List which artefacts and services must be local”. Draw empty worker cache, local mirror with v1 and v2, cut uplink. Two required digests minus two local copies leaves zero external pulls. A warm cache would hide omissions.

- Keep `operate-a-restricted-site` after “Assign an owner to each infrastructure dependency”. Trace a local release from mirror to controller and a separate image pull to the worker. One local search reads a mounted index with zero outside crossings. Mark local name and clock dependencies.

- Add `rack-votes` after “Plan for control-plane and data recovery”. Draw three voters as 1+1+1 and 2+1. Lose the first rack, 2 versus 1 remain. Majority floor(3/2)+1=2. Distribution decides quorum.

**Lab `rack-fault`** “Move two voters into the first rack, then lose it. Can the remaining members decide?” Placement separate/paired (separate), loss none/first/second (first). Draw surviving connections and majority line at 2. Default 3−1=2 passes, paired first 3−2=1 fails, paired second 2 pass. Assume remaining members communicate. No election timing or application recovery prediction.

### 30. Rehearse a release for the Cedar catalogue · `rehearse-cedar`

A librarian wants proof that tomorrow’s release will work during a disconnection. Which records would convince them?

`operations.js:150` “Say what result would make you stop. For Cedar even a successful reply fails if it carries the wrong index.”

- Add `maintenance-slot` after “Make the release claim falsifiable”. Draw the pre-release maintenance Pod on West. Free 500−250=250 mCPU and 1024−256=768 MiB. East 750/768 fits 500/512, West fails. Exactly one first placement.

- Add `rehearsal-plot` after “Rehearse a success and a failure”. Plot available at steps 0–12. Default 3 except 4 at 3,7,11. Failed readiness stops at step 3 with 3 old and 0 new available. Same floor, different releases.

- Add `restore-witness` after “Separate proof of placement, health and recoverability”. Align snapshot 10:05, loss 10:12, verified CED-42 at 10:23 UTC. Age 7≤10, elapsed 11 min. Only age has a stated limit.

**Lab `cedar-decision`** “Remove the maintenance job. Now restore it and replay a stale response. Which evidence changes?” Maintenance on/off (on), sample approved/stale/absent (stale), snapshot 10:00/10:05 (10:05). Use scheduling ledger, fixed successful rollout, one edge sample and age at 10:12. Require first slot, approved sample and age≤10. Default 1 fit, 7 min, withhold. Off plus approved 2 fits, 7 min, passes these checks. Earlier snapshot 12 min fails even with approval. Missing sample is unknown. Keep separate offline and per-reader sign-off outstanding.
