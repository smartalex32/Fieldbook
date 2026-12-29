# Containerization · visual and language plan

33 lessons. Drawings 17 → 72. Lessons with a lab 3 → 20.

## Live errors and misleading results

Corrected in this change. The original findings below refer to `42227862`. Each fix gives the updated lines relative to this course. Checked the affected lessons at 390 and 1280 px in light and dark.

- `figures/local.jsx:31–35,56`. Memory is drawn at exactly 0.78, the threshold, yet labelled “over limit: OOM kill”. Equality shows no overrun. Even beyond it termination depends on pressure. Say “At limit. Further allocation may trigger termination.”
  - **Corrected.** `figures/local.jsx:56`, `diagrams.js:9`. At 0.78 the bar meets the line. The caption explains why a further allocation can trigger a kill.
- `figures/local.jsx:115–128` differs from `foundations.js:129–139`. It changes both base tags, omits the build alias and working directory and copies src/ rather than the whole context. Following the pictured instructions would leave build undefined as a local stage. Show the actual inputs and refer to the complete recipe.
  - **Corrected.** `figures/local.jsx:115–132`, `diagrams.js:21`. Compared the stage name, base tags, working directory, files and output to `foundations.js:129–139` and [Docker’s named stages](https://docs.docker.com/build/building/multi-stage/). The figure summarises that recipe.
- `figures/local.jsx:189–190,208–216`, `diagrams.js:33` against `foundations.js:265–268,285–295`. The pictured Compose fragment has a scalar ports value instead of a list, loses loopback binding, lacks images and changes the mount to [cache] without a valid absolute target. Use the actual list entries `"127.0.0.1:8080:80"` and `render-cache:/var/cache/nginx`. Label the renderer arrow “manual wget”. Stock nginx has no such automatic upstream.
  - **Corrected.** `figures/local.jsx:192–219`, `diagrams.js:33`. The settings summary matches `foundations.js:285–295`. The arrow is the separate manual wget check. Compared the list entries with the Compose specification for [ports](https://github.com/compose-spec/compose-spec/blob/main/workload_spec.md#ports) and [volume mounts](https://github.com/compose-spec/compose-spec/blob/main/container_spec.md#volumes).
- `orchestration.js:17–18`. Plain `kubectl get pods` omits NODE. Pending can also occur after assignment. Use `kubectl get pods -o wide` and inspect NODE, then `kubectl describe pod <actual-name>` for events.
  - **Corrected.** `orchestration.js:17–18`. Checked [wide output](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/) and [named Pod inspection](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_describe/). Read NODE separately from Pending.
- `diagrams.js:41` overstates a stable DNS entry. A StatefulSet supplies a stable identity. With the governing headless Service pictured in `figures/cluster.jsx:46`, a replacement’s address normally needs readiness before publication. Also state the claim template assumption.
  - **Corrected.** `diagrams.js:41`. Checked [Pod DNS readiness](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/) and [claim templates](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/). Both assumptions are now explicit.
- `figures/platform.jsx:88–94` suggests both apps must address localhost for mesh calls. In transparent sidecar mode Pages still calls the renderer’s service name. Label the two local legs “captured outbound” and “delivered inbound”. Explicit local proxy configuration would be a separate example.
  - **Corrected.** `figures/platform.jsx:87–94`, `diagrams.js:65`. Traced the service name, outbound capture and inbound delivery through the two sidecars.

**Scored items.** No incorrect key found across the two unit checks and project. Keep all choices and answers.

## Sequence and shared parts

Use the live overview’s entry skills (read a command, follow a web request and recognise a port). Explain a process number before the first figure. Introduce the digest as a content fingerprint at 6 before 7. Separate the Node build illustration from the small nginx exercise. At 9 explain that the database path is hypothetical. At 11 swap in the renderer. Before 12 explain that Kubernetes keeps a shared record even when a machine goes away. Read the one-copy trace as supplied evidence. The executable two-copy example comes in 20. At 15 separate hard NoSchedule from the softer PreferNoSchedule. Before 23 distinguish local image ID from a registry manifest digest. At 30 return to the kernel cross-section. At 33 use the pilot’s overnight allowance and four-hour data limit.

Share cutaway image sheets, process tracks, host and Pod contours, socket arcs, readiness marks, two-resource rulers and the release fingerprint. Keep models.js and LabParts. Use SystemFigure Tracks and Ladder where elapsed time and separate connections matter. Distinguish assignment, startup, availability and a successful user request throughout.

## Public checks and limits

Read 29 December 2026. Kubernetes links showed v1.38. Other links use rolling editions unless specified.

- 1–5. [Docker containers](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/) covers the Linux guest on a Mac. [exec](https://docs.docker.com/reference/cli/docker/container/exec/) needs the main process running. [stop](https://docs.docker.com/reference/cli/docker/container/stop/) allows a configured signal before forced termination. [Linux OverlayFS](https://docs.kernel.org/filesystems/overlayfs.html) describes copy-up and whiteouts. No universal storage driver or shim parentage assumed.
- 6–8. [Docker stages](https://docs.docker.com/build/building/multi-stage/) support named sources. [Cache rules](https://docs.docker.com/build/cache/invalidation/) ignore mtime alone. [BuildKit timestamps](https://docs.docker.com/build/ci/github-actions/reproducible-builds/) describe SOURCE_DATE_EPOCH. No repeat build, registry digest, native builder or emulation speed verified.
- 9–11. [RFC 7348 §5](https://www.rfc-editor.org/rfc/rfc7348) gives the eight-byte tunnel header. [Bridge DNS](https://docs.docker.com/engine/network/drivers/bridge/), [port publication](https://docs.docker.com/engine/network/port-publishing/) (flag the pre-28.0.0 local-network caveat), [volumes](https://docs.docker.com/engine/storage/volumes/) and [tmpfs](https://docs.docker.com/engine/storage/tmpfs/) support the examples. Compare [Compose main schema](https://raw.githubusercontent.com/compose-spec/compose-spec/main/schema/compose-spec.json), [service examples](https://docs.docker.com/reference/compose-file/services/) and [down](https://docs.docker.com/reference/cli/docker/compose/down/). Named volumes survive ordinary down. Image tag contents, wget availability and curl version were not tested.
- 12–16. [kubectl get](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/), [etcd 3.6 quorum](https://etcd.io/docs/v3.6/faq/), [probe order](https://kubernetes.io/docs/concepts/workloads/pods/probes/), [resource enforcement](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/), [taint effects](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/) and [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) support the distinctions above. A surge allowance does not create machine space. Terminating Pods may still consume resources.
- 17–22. [Jobs](https://kubernetes.io/docs/concepts/workloads/controllers/job/) can repeat work and [CronJobs](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/) can miss or duplicate runs. Check [Pod DNS](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/), [ConfigMap subPath](https://kubernetes.io/docs/concepts/configuration/configmap/) (no live updates), [port-forward](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_port-forward/) (selected Pod), [Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/) (frozen) and [autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/) (ratio subject to policy).
- 23–33. [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) grants combine additively. [Argo CD stable](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/) distinguishes self-healing. [Istio latest](https://istio.io/latest/docs/ops/deployment/architecture/) describes proxy mediation. [Disruption budgets](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/) cannot prevent involuntary losses. [Cloud Run contract](https://docs.cloud.google.com/run/docs/container-contract) requires the ingress container to listen on 0.0.0.0 at the supplied port, default 8080. Did not validate inventory standards editions, controller installations, platform quotas, current scheduler integrations, command execution or a running cluster.

## Reading the plan

Read with the [course plan](containerization-course-plan.md) and [visual guide](visualization-design-language.md). Line references use ea3499c7 under [the course](../src/courses/containerization), relative to that directory. Keep published routes, order, lesson, question and choice IDs and all answer keys. Use each opening as a lead or keep an equivalent one. Expand abbreviations on first use in each lesson. Add any extra example inputs beside the drawing as illustrative assumptions.

Each bullet is one inline StaticFigure directly after the quoted concept. Keep retains the subject and ID with the specified refinements. Replace redraws under the same ID. Follow Security+ and Photonics with a local diagram catalogue, conceptFigures, FigureKit and pure model functions shared with the lab. Use the named quantities as short direct labels, the calculation in accessible text or an adjacent table and the final observation in the caption. Draw requests in accent, replies in teal, commands dashed, limits dotted, failures crossed and unknowns hollow. Use ink and theme tokens. Avoid sentences in artwork.

Lab controls use whole steps unless specified. Parentheses give defaults. Show the stated comparison while paused. Use LabBench, keyboard controls and reset. For sequences, show the full path with a single cursor, step and pause. Recompute every readout before rounding. Keep zero distinct from missing. Unlisted lessons use the fixed comparisons. At 320 and 375 px stack subject, aligned plot, controls and reading. Keep the deciding tick visible. For implementation, verify the cases below and extremes, then check both themes there and at 1280 px with touch, keyboard, reduced motion, 200% text, zoom and focus return. These are handoff checks. This plan used source inspection and arithmetic without running the app or test suites.

## Processes and runtimes

### 1. What is a container? · `what-is-a-container`

A document opens on your laptop but fails on the office server. Which files travelled with it?

`foundations.js:9` “A process is a program at work. Two people can start separate copies from the same saved files.”

- Keep `what-is-a-container` after “An image supplies files, a container runs code”. Draw one Pages image beneath two private writing surfaces. Two processes, one shared starting file, two different edits. Each sees its own change.

- Add `guest-cutaway` after “Where the operating system lives”. Slice a Linux host and a Mac running a Linux virtual machine. Trace two processes to one Linux kernel in each, plus the Mac host kernel below the guest. The image still needs a compatible kernel.

### 2. How Linux separates containers · `kernel-isolation`

Two flats both have a room numbered one. How can two running programs both be number one?

`foundations.js:27` “A control group measures and can cap what processes use. A namespace changes what they can see.”

- Add `pid-window` after “One kernel, different views”. Draw host process numbers 421 and 506 through two separate lenses, each showing 1. Two host numbers map to one local number per view.

- Replace `kernel-isolation` after “Resource use has a separate control”. Replace abstract gauges with processor time over 100 ms. Ask for 80 ms with 50 allowed. Hatch 80−50=30 ms deferred. Beside it mark 512 MiB memory as a limit with possible termination under pressure.

- Add `user-map` after “Permissions still matter”. Draw a mapping strip for local user 0 to ordinary host user 1000 in this example. Two names for one mapped identity do not imply host administrator rights.

### 3. From a command to a process · `runtime-stack`

You click Run once. Which helper has to stay around after the programme starts?

`foundations.js:44` “A daemon is a background program that waits for requests.”

- Replace `runtime-stack` after “The manager and runtime do different jobs”. Draw lifelines for client, engine, containerd, shim, runc and Pages on a common event axis. Mark launch then runc exit. Of shim and runc, 2−1=1 remains in this example.

- Add `bundle-edge` after “Standards give the layers a boundary”. Split a prepared bundle into root files and start settings. One registry fetch on a cold host, zero on an already prepared host. Both can lead to one launch.

### 4. Start, inspect and stop a container · `running-and-debugging`

The preview command printed the right message and stopped. Did it fail?

`foundations.js:61` “PID means process identifier. The main process is usually number 1 inside the container.”

- Add `echo-life` after “Inspect before changing”. Draw echo, message, exit 0, saved log and removal along a time axis. Between exit and removal there is one log and zero live processes. Inspection still works.

- Add `shutdown-window` after “Stopping needs cooperation”. Plot an 8 s request against a stop deadline at 5 s. Hatch 8−5=3 s unfinished. The last request can be cut short.

**Lab `drain-window`** “Give the server three more seconds. Which work now finishes?” Remaining work 1–12 s (8), grace 0–15 s (5). Shade max(0,work−grace). Default 3 s cut, 8 s grace exactly fits, 10 s gives 2 spare. Assume immediate signal delivery and completion wins a tie, no new work.

## Build and distribute images

### 5. Image layers and container writes · `image-layers`

Two people edit their own copy of a document. How much space do the unchanged pages take?

`foundations.js:91` “A merged view shows the topmost visible version of each path. One mebibyte (MiB) is 1,048,576 bytes.”

- Keep `image-layers` after “A writable view sits on top”. Draw shared 100 MiB base and two 5 MiB private sheets. Bend A’s app.conf read up to its edit, B’s to the base. 100+5+5=110 MiB stored.

- Add `buried-directory` after “Deleting a file in a later layer”. Show 60 MiB added below a deletion marker. Visible 60−60=0, old layer still holds 60 MiB. Hiding a name cannot shrink that layer.

**Lab `layer-view`** “Hide the folder in A. Can B still see it? Leave it out of the build next.” Base contains folder yes/no (yes), A hides yes/no (yes). Toggle cutaway outlines. Stored=60 if included else 0 MiB, B sees stored, A sees 0 if hidden else stored. Default stored/A/B 60/0/60, show 60/60/60, omit 0/0/0. Ignore marker size, compression and other files.

### 6. Build recipes, caching and stages · `build-an-image`

You fix one spelling mistake. Must the builder download every library again?

`foundations.js:126` “A lockfile records chosen package versions. The builder can reuse a saved result when its inputs still match. That store is the cache.”

- Replace `build-an-image` after “Separate the dependency inputs”. Draw four linked operations copy package files, install, copy source, build. A source edit leaves 2/4 reusable. Match node:22-alpine, WORKDIR /app and COPY . . in the surrounding recipe.

- Add `stage-sieve` after “Control what reaches the image”. Show two stage cutaways. Only dist/ crosses onto nginx:alpine. Of compiler, sources and output, 1/3 crosses. The final stage has its own base.

**Lab `cache-boundary`** “Switch the edit from source to lockfile. Which step runs first?” Edit none/source/lockfile (source). Hatch from first affected step through step 4. Reused/rerun 4/0, 2/2, 0/4. Hold base, commands and all other inputs fixed, exclude final export and independent branches.

### 7. Registries, digests and platforms · `registry-and-platforms`

You download the same app on two laptops with different processors. Will both fetch the same files?

`foundations.js:161` “A tag is a movable name. A digest identifies the exact contents. A manifest lists the parts to fetch.”

- Add `platform-fork` after “One reference can cover several platforms”. One index with two leaves linux/amd64 and linux/arm64. Highlight 1 of 2 for an ARM64 laptop. One index can name different builds.

- Add `cached-transfer` after “Estimate a cold pull”. Draw proportional 40, 20 and 30 MiB strips. At 30 MiB/s compare 90/30=3 s against (90−60)/30=1 s. The last strip still travels.

**Reuse `pull`** “Keep 30 MiB/s. Cache two layers, then all three. Which part of the wait disappears?” Cached prefix 0–3 (0), rate 5–60 by 5 (30). Run one clock over cumulative uncached sizes divided by rate. Default ends at 4/3, 2 and 3 s. Two cached leaves 30 MiB and 1 s, three leaves zero transfer and disables play. No setup, verification, parallelism or unpacking.

### 8. Choose an image builder · `build-options`

Every team writes the same build steps. Which choices could they share?

`foundations.js:178` “A buildpack recognises a kind of project and supplies build steps for it.”

- Add `detection-fork` after “Convention-based builds”. Fan three repositories to one builder. Two have the expected project file, one lacks it. 3−1=2 detected under this rule. Detection can fail before compilation.

- Add `build-location` after “Language-first and centralised execution”. Draw local and remote build paths for the same two Java layers. Change only app code. One of two layers changes in either place. Recipe and location are separate choices.

## Connect a local application

### 9. Network boundaries and port publishing · `network-traffic`

The web page opens, but the document list is empty. Which connection failed?

`foundations.js:201` “Loopback means this machine as seen from here. Inside Pages that usually means Pages itself.” Expand Hypertext Transfer Protocol and Transmission Control Protocol before the table.

- Keep `network-traffic` after “Follow Pages from the browser to its database”. Trace 127.0.0.1:8080 to Pages:80, then a distinct connection to db:5432. Two connections, one published port. Draw the failed local loop inside Pages.

- Add `tunnel-cutaway` after “Crossing hosts”. Nest an inner Ethernet frame in an outer packet between two hosts. One outer crossing carries one inner frame. The bridge at either end sees the inner addresses.

- Add `header-space` after “Budget room for a tunnel header”. Draw a byte ruler with enlarged header inset. 20+8+8+14=50 bytes for IPv4, UDP, VXLAN and inner Ethernet. 1500−50=1450 remain for inner IP.

**Lab `tunnel-budget`** “Reduce the outer limit to 1,450 bytes. Does the same inner packet fit?” Outer 1300–1600 bytes by 10 (1500), inner 1200–1550 by 10 (1450). Show spare=outer−50−inner. Default 0, reduced −50, inner 1400 restores 0. No tags, options, fragmentation or path discovery.

### 10. Files that outlive a container · `persistent-data`

You replace the preview server. Which notes survive?

`foundations.js:242` “A bind mount shows a chosen host path inside the container. A temporary filesystem (tmpfs) loses its contents at stop.”

- Add `volume-return` after “Reuse the image and keep the data somewhere durable”. Draw a marker in private space and one in volume pgdata. Replace the container and reattach pgdata. Of two markers only one returns.

- Keep `persistent-data` after “Persistence is one piece of recovery”. Align stop, removal, host loss and restore on writable layer, volume and external backup tracks. Copy at minute 0, change at 8, lose host at 10. Up to 10−0=10 min at risk.

**Lab `file-lifetime`** “Stop Pages, replace it, then lose the host. Which marker survives each step?” Stop/replace/host loss (replace), reattach yes/no (yes). Draw one marker each in tmpfs, private layer and local volume, plus one external copy. Accessible local counts 2, 1, 0 respectively with reattachment. Replace without it gives 0 accessible, 1 detached. External copy remains. Assume no automatic removal at stop or remote storage.

### 11. One local stack with Compose · `compose-a-stack`

The front door opens. Can the person at reception reach the print room?

`foundations.js:281` “These two web servers stand in for Pages and its renderer. The second serves a sample page.”

- Replace `compose-a-stack` after “Read the service and storage declarations”. Draw two network namespaces on the project bridge, 127.0.0.1:8080 → pages:80 and a separate wget call to renderer:80. One published port, one internal peer, render-cache mounted at /var/cache/nginx. No automatic forwarding.

- Add `renderer-marker` after “Started and ready mean different things”. Mark write preview-v2, remove renderer 1, start renderer 2, read preview-v2 on a volume timeline. Two containers see one retained marker. A separate successful request tests readiness.

## Control and placement

### 12. How a cluster converges · `cluster-control-loop`

A machine disappears overnight. Who remembers how many copies of Pages should be running?

`orchestration.js:10` “The application programming interface (API) accepts the request. A controller checks what still needs doing.”

- Add `desired-gap` after “Change an object through the API”. Draw three requested impressions and two live Pods after a loss. 3−2=1 to replace. The request survives the machine.

- Replace `cluster-control-loop` after “Read one submitted Pages declaration”. Draw aligned event tracks for one replica. Submit, create, assign worker-a, start 0/1, pass 1/1. Only the last of five observations shows readiness.

- Add `voter-majority` after “From a local cluster to production”. Arrange 3, 4, 5 voters in circles. Mark floor(n/2)+1=2,3,3 needed. Spare votes 1,1,2. A fourth voter adds no failure tolerance.

### 13. Pods, probes and readiness · `pods-and-probes`

The shop lights are on but the till is still starting. Should customers come in?

`orchestration.js:42` “A sidecar is a helper that travels with the main container. Both share the Pod’s network address.”

- Add `shared-socket` after “Build a scheduling unit”. Draw one Pod outline around Pages:80 and helper:81 with a local arc. Two listeners, one address. A second claim on the same address and port would clash here.

- Add `probe-tracks` after “Health checks have different consequences”. Align start, ready and alive tracks. Startup succeeds at 10 s, ready at 15, fails at 20, alive throughout. 20−15=5 s eligible, zero restarts.

**Lab `probe-gate`** “Fail readiness, then fail liveness instead. Which action restarts the container?” After startup select healthy/readiness fails/liveness fails (readiness), consecutive checks 1–4 (3), threshold 3 for both. Draw checks and action at third failure. Default 0 eligible, 0 restarts. Liveness case triggers 1 restart. Two failures leave initial ready state. Freeze at first action, assume restart policy Always and immediate endpoint update.

### 14. Requests, limits and contention · `resource-controls`

Four boxes fit by weight. Do they also fit on the shelf?

`orchestration.js:63` “One gibibyte (GiB) holds 1,024 mebibytes (MiB). Check memory separately from processor time.”

- Add `cpu-period` after “Limits affect runtime behaviour”. One busy thread uses 50 of 100 ms at a 500 m processor limit, 500/1000×100=50 ms. Shade the remaining wait. It stays alive.

- Add `two-rulers` after “Capacity is allocated in more than one dimension”. Draw 2000 m in 250 m slices and 2048 MiB in 512 MiB slices. min(8,4)=4 Pods. Memory fills first.

**Lab `packed-node`** “Raise memory to 768 MiB. Would a smaller processor request help?” CPU 125–1000 m by 125 (250), memory 256–1024 MiB by 128 (512). Fill paired rulers to min(floor(2000/CPU),floor(2048/memory)). Default 4, 768 gives 2, then 125 still 2. Empty node, identical requests, no extra placement rules.

### 15. Where a Pod can run · `scheduling`

Two rooms each have six spare seats. Can a group of nine sit together?

`orchestration.js:78` “Filtering rules out machines that cannot take the whole Pod. Scoring ranks those left. Binding records one choice.”

- Add `placement-pair` after “Filter, score, bind”. Draw A 600/768, B 400/1024, C 1000/384 in m and MiB. Mark a 500/256 request on paired scales. A and C pass, B lacks 100 m.

- Add `fragmented-room` after “Free capacity can be fragmented”. Two separate 600 m rails, 900 m template above each. 600+600=1200 yet each lacks 300. Spare capacity cannot be pooled.

**Reuse `placement`** “Raise 500 to 750 m. Now require East. Why do 2,000 spare millicores buy no placement?” CPU 250–1250 m by 250 (500), memory 128–1024 MiB by 128 (256), any/East/West (any). A,B East, C West. Mark every failed zone or request>free test on placement-pair. Default A,C. At 750 only C. East then yields zero. No scoring, pre-emption or changing state.

## Workload controllers and state

### 16. Replicas and rolling updates · `deployments-and-rollouts`

Can a shop change all three tills while keeping three open?

`orchestration.js:110` “maxUnavailable sets how far availability can fall during a planned change. maxSurge allows extra copies during the overlap.”

- Add `version-turn` after “A template with a target count”. Draw one Deployment above old and new Pod groups. Show four old becoming three old and one new. 3+1=4 can still answer if ready.

- Add `rollout-band` after “Read both update budgets”. Mark desired 4, floor 4−1=3, upper count 4+1=5 non-terminating. Use separate active and available tracks. An extra starting copy need not serve yet.

- Add `canary-fan` after “Recreate, rolling, blue-green and canary”. Split 20 sample requests as 19 old and 1 new versus an all-at-once switch. 1/20=5% sees the trial release.

**Reuse `rollout`** “Remove the spare slot. Then allow one copy to be unavailable. Which move becomes possible?” Desired D 2–8 (3), unavailable U 0–1 (0), spare S 0–2 (1). Show slots and count trace. Remove old above D, otherwise add new below min(D+1,D+S), otherwise remove old only if ≥D−U remain. Stop at D new or blocked. Default 3→4→3 repeated three times, six moves. S=0 stalls immediately. U=1 then permits 3→2→3 three times. Immediate readiness and removal, no Pending objects modelled.

### 17. Jobs, schedules and node agents · `jobs-and-node-agents`

A dozen documents need converting. Can three workers finish them in a minute?

`orchestration.js:124` “One completion means one successful piece of work. Parallelism limits how many attempts can run together.”

- Add `conversion-waves` after “Run until success”. Draw three lanes of four 30 s tasks each. 12/3×30=120 s. The last wave sets the finish.

- Add `cleanup-overlap` after “Start work on a schedule”. Show hourly starts at 0 and 60 with 75 min runs. 75−60=15 min overlap if allowed. Mark the skipped start if forbidden.

- Add `agent-coverage` after “Cover the fleet”. Draw three eligible nodes becoming four. One agent each gives 3+1=4 while an independent three-copy service stays at three.

**Lab `batch-waves`** “Add a fourth worker. Does a fifth save another full wave?” Jobs 1–24 (12), parallelism 1–6 (3). Pack lanes left to right in 30 s waves. Finish=30×ceil(jobs/parallelism). Three gives 120, four 90, five 90 s with three empty spaces. Equal tasks, no retries or startup.

### 18. Claims, identity and databases · `stateful-workloads`

A replacement librarian takes desk two. Which filing cabinet belongs to that desk?

`orchestration.js:143` “An ordinal is a fixed position number. A replacement for db-0 can ask for db-0’s own files.”

- Add `claim-fit` after “Attach storage by claim”. Draw one 10 GiB claim tied to a 10 GiB volume in zone A. A candidate in B has 0 accessible volumes under this attachment rule. Size alone cannot decide.

- Replace `stateful-workloads` after “A stable identity can matter”. Nest db-0 and db-1 in separate zones. Lead each name to data-db-0 or data-db-1 on its own disc. 2×10=20 GiB provisioned. Draw application replication separately.

### 19. Settings and credentials at runtime · `config-and-secrets`

The office changes its door code. Which running copies still use the old one?

`orchestration.js:159` “An environment variable gives a process a value when it starts. A mounted file can change while it runs.”

- Add `settings-lag` after “One image, different inputs”. Align setting v2 at minute 0, projected file at 1 and reload at 2. The running app reads v1 for 2−0=2 more minutes. Restart-only input stays v1.

- Add `credential-split` after “Use distinct identities”. Draw registry, database and cluster interface around a worker. Three distinct identities each have one intended destination. Removing the pull grant need not terminate a running query.

**Lab `read-settings`** “Advance to minute two. Which copy still needs a restart?” Input environment/file/subPath (file), minute 0–3 (2). Draw source, visible input and app. File changes at 1, reload at 2. Others keep v1 until restart at 3. File at 1 shows v2/v2/v1, at 2 all v2. Environment at 2 v2/v1/v1. Times invented, no instant propagation guarantee.

## Traffic and capacity

### 20. Services and changing endpoints · `service-discovery`

A shop keeps its phone number when staff change. How does a call find someone working today?

`orchestration.js:179` “The Domain Name System (DNS) looks up the name. An EndpointSlice lists possible destinations and records which are ready.”

- Keep `service-discovery` after “A fixed destination for changing copies”. Show pages:8080 resolving to 10.96.0.15. Draw one connection to a ready port 80, alternative dashed, third crossed. 3−1=2 eligible in this separate example.

- Add `headless-answers` after “Choose the scope of access”. Contrast one virtual address with two individual ready addresses for a headless Service. Two answers leave peer selection with the caller.

- Add `tunnel-check` after “Follow the label from a declaration to a request”. Use the manifest’s two Pods, one application port each. Contrast Service 8080→80 with a local forward 8080→one Pod:80. The latter exercises 0 Service forwarding rules.

**Lab `endpoint-choice`** “Break the selector, then restore it and fail one readiness check. What changes in the list?” Two app=pages Pods. Selector pages/other (pages), ready count 0–2 (1). Draw matching addresses and filter ready subset. Default 2 listed, 1 eligible. Other 0/0. Pages with zero ready 2/0. Stable name throughout. No stale state, terminating endpoints or special publication options.

### 21. Route traffic into the cluster · `ingress-and-gateway`

Two shops share one entrance. Which sign sends the visitor to the right counter?

`orchestration.js:236` “An application programming interface (API) records a routing rule. A controller has to put it into effect.”

- Keep `ingress-and-gateway` after “A declaration needs implementation”. Draw one listener on 443 branching at / and /render. Mark platform ownership around listener and two app route owners. Two paths share one entry.

- Add `entry-break` after “Follow the boundaries in order”. Show two requests along the same route. First stops at certificate check, second reaches a matched rule with zero ready backends. 0/2 succeed at different boundaries.

### 22. Autoscaling and its bottlenecks · `scaling-and-capacity`

Demand rises by half. Can the machines run the extra copies?

`orchestration.js:252` “The brackets mean round up. Processor use is measured against the amount requested. A reading of 75% means three quarters of that request.”

- Add `ratio-steps` after “Scale replicas from a signal”. Plot suggested count against utilisation with four current and 50% target. 4×75/50=6, ceil(4×76/50)=7. Show open and closed ends at 75%.

- Add `pending-scale` after “Scale at the right layer”. Overlay six Pod outlines on four existing slots and one spare. 6−5=1 waits. A request for more copies does not add a machine.

**Lab `scaling-preview`** “Increase 75% to 76%. Which copy has nowhere to run?” Current 1–8 (4), use 10–150% (75), target 25–100% by 5 (50), total slots 1–16 (5, minimum current). Draw ceil(current×use/target) and waiting=max(0,suggestion−slots). At 75 get 6/1 waiting, 76 gives 7/2, 50 gives 4/0. Pure ratio, omit tolerance, stabilisation and missing samples.

## Delivery and trust

### 23. Build once and promote by digest · `delivery-pipeline`

A preview passed in testing. How do we know the public site received the same build?

`operations.js:7` “A commit records a version of the source. The image digest identifies the built contents.”

- Keep `delivery-pipeline` after “Follow one change to a running release”. Branch digest 4f9a…c21 from commit a1b2c3d into staging and production. One staging copy plus three live copies share one build. Label database settings separately.

- Add `incomplete-release` after “Plan for partial failure”. Timeline with push, update, readiness and sample response. Mark 2/4 complete before readiness. The first two successes leave user experience unknown.

### 24. Inventory, signatures and provenance · `artifact-trust`

A parcel has a contents list and a seal. Who packed it, and what did they put in?

`operations.js:24` “An advisory describes a known problem. A scan compares what it found against the advisories available that day.”

- Add `changing-report` after “Know what you shipped”. Same three package marks on two dates, one newly matched advisory. Matches rise 0→1 with 0 changed packages. Date the evidence.

- Replace `artifact-trust` after “Connect an identity to an artefact”. Draw three threads from inventory, signer and build record to digest D. Divert one to E. Only 2/3 match, so the example policy blocks D.

**Lab `release-evidence`** “Change the build record to the other release. Does the signature alone settle the decision?” Each of three records D/E/missing (D,D,E). Connect only to matching digest. Require three accepted D records. Default two matches, blocked. All D three, proceed. Missing inventory two, incomplete. Assumes underlying evidence already verified, no real trust validation.

### 25. Reduce workload privileges · `workload-security`

A viewer needs to read documents and write temporary files. Which doors should open?

`operations.js:44` “A system call asks the kernel to do something. Seccomp can limit which calls a process may make.”

- Add `write-boundary` after “Constrain the process”. Draw read-only application files beneath one writable scratch mount. Two writes, 1 succeeds. A selected mount can have different permissions.

- Add `two-sided-policy` after “Constrain network reachability”. Draw Pages and an unrelated worker aiming at a database. With isolated destination and only Pages allowed, 1/2 connects if source permits. Cross the other path at ingress. Other grants could change this.

### 26. Templates, GitOps and operators · `operators-and-gitops`

Someone changes the live copy count by hand. Does the change last?

`operations.js:65` “Rendering turns a template and chosen settings into the actual objects the cluster will receive.”

- Add `desired-drift` after “Synchronise from a reviewed source”. Plot reviewed count 3 and live 3→2→3. Shade gap 3−2=1 until correction. Mark the alternative flat 2 with automatic repair disabled.

- Replace `operators-and-gitops` after “Encode a domain workflow”. Two loops meet at one database object. Delivery writes desired 3, operator sees 2 and requests 1 more. Draw the returned status arrow. Different controllers own different changes.

**Lab `drift-replay`** “Turn off automatic repair. Which difference survives the next comparison?” Desired 1–5 (3), manual count 1–5 (2), repair on/off (on). Draw before and after one successful comparison. Gap before 1, after 0 if on or 1 if off. Manual 4 gives −1 before, 0 after repair. Ignore retries, conflicting writers and delays.

## Operate under real conditions

### 27. Observe the request path · `observe-and-debug`

A release went out at noon. Which evidence explains the blank previews?

`operations.js:87` “Pending means the Pod has yet to finish starting. First check whether it has a node and read the reason in its events.”

- Add `pending-split` after “Start with the symptom and the boundary”. Draw two Pending timelines. A stops before assignment with FailedScheduling. B reaches a node then a failed pull. Of two waiting Pods only one is assigned.

- Add `error-window` after “Keep resource and user signals together”. Plot failures over four equal batches of 500 requests, counts 0,10,30,10 aligned to the release. 50/2000=2.5% overall, peak 30/500=6%. An average hides the burst.

### 28. Service mesh and internal traffic · `service-mesh`

Both the customer and the courier resend a lost order. How many copies can reach the shop?

`operations.js:105` “Mutual Transport Layer Security (mTLS) lets each end check the other’s identity and protects their connection.”

- Keep `service-mesh` after “Manage requests between services”. Draw Pages and renderer Pods with a proxy in each, two dashed policy feeds and one protected inter-proxy leg. Of three legs only the middle one is claimed protected here.

- Add `retry-tree` after “What a mesh can provide”. Fork two client attempts into two sends each. (1+1)×(1+1)=4 possible backend attempts. Independent retries multiply.

**Lab `retry-count`** “Disable the mesh retry. How many calls could one request now cause?” Client and mesh retries each 0–3 (1 each). Draw the branching tree and worst-case sends (1+c)(1+m). Default 4, mesh 0 gives 2, both 0 gives 1. Every attempt fails retriably, no shared deadline or backoff.

### 29. Availability, backups and recovery · `recovery-and-availability`

Three copies are running when the only machine fails. How many can still serve?

`operations.js:121` “A failure domain groups things a single fault can stop. A disruption budget limits certain planned removals.”

- Add `host-spread` after “Choose the failure domain”. Draw 3+0 versus 2+1 placements. Lose the first host, leaving 0 or 1. Spread changes what survives.

- Add `recovery-interval` after “Set two recovery targets”. Place backup −30, loss 0, provision +20 and restored +32 min. 20+12=32 before checks. Data age can already exceed 15 by 15 min.

**Lab `restore-check`** “Halve the backup interval. Which of the two targets still fails?” Backup interval 5–60 min by 5 (30), provisioning 0–30 min (20), restore 1–30 min (12). Draw worst nominal age against 15 and summed minimum time against 30. Default 30/32 miss both, 15/32 misses time, 15/30 at 18 provisioning fits on paper. No lag, detection or validation included.

## Compare execution platforms

### 30. Choose an isolation boundary · `isolation-options`

Two workshops unpack the same kit. Which tools stand between the app and the machine?

`platforms.js:7` “The Open Container Initiative (OCI) defines packaging rules. The host chooses how to run compatible contents.”

- Keep `isolation-options` after “Insert another boundary”. Trace one system request through shared Linux, a user-space mediator or a separate guest. Count extra guest kernels 0,0,1 respectively. Mediation differs from a guest.

- Add `module-host` after “Change the execution format”. Draw two proposed module operations at the host interface. One supplied file operation passes, one absent interface stops. 1/2 available in this example. Packaging cannot create a missing interface.

### 31. Compare orchestrators · `scheduler-alternatives`

An office grows from one machine to three. Who notices when one disappears?

`platforms.js:25` “A scheduler chooses where work runs. A supervisor on one host can restart a process while that host still works.”

- Add `supervisor-loss` after “A file for one engine or a service across hosts”. Draw three local processes on host A and three distributed one per host. Lose A, leaving 0 versus 2 immediately. Replacement requires spare capacity and a working controller.

- Add `workflow-move` after “Compare complete workflows”. Draw a single image crossing between schedulers. Leave three unfilled connectors for discovery, credentials and storage. 1 portable artefact still needs 3 integrations rechecked.

### 32. Managed clusters and managed execution · `managed-platforms`

The site sleeps overnight. Can the first visitor get a preview within two seconds?

`platforms.js:53` “A managed endpoint gives clients an address. Check where the program must listen inside its container.”

- Add `ownership-cut` after “Managed Kubernetes retains the Kubernetes API”. Draw cluster management above three worker machines. Hatch provider control plane, leave 3 node patch owners marked as questions until mode is chosen. Managed control alone settles 0/3.

- Add `cold-request` after “Measure total operating effort”. Draw 7 s startup across a 2 s deadline. 7−2=5 s late before any work. Compare an already running copy.

**Lab `first-view`** “Keep one copy warm. Which part of the first wait disappears?” Warm 0/1 (0), start 0–10 s (7), work 1–4 s (1). Plot work+(warm?0:start) against 2. Default 8, warm 1, cold with 1 s start exactly 2. No queue, network or scale-out.

## Make a platform decision

### 33. Capstone: design the Pages platform · `choose-a-stack`

Three hundred documents arrive at once. Can the team clear them before the next delivery?

`platforms.js:75` “The pilot can stop overnight after host loss. Its records still need a recovery copy no more than four hours old.”

- Add `pilot-paths` after “Trace the system across three paths”. Show one pilot host, web and renderer processes, one named volume and a separate backup. Lose the host. Zero live processes, one recovery source. Label release, request and restore arrows distinctly.

- Add `batch-drain` after “Put a number on the uncertain claims”. Plot remaining documents against minutes. Start 300. Three workers at 10/min finish in 300/30=10 min or 300/(30−15)=20 min. New work halves the net rate.

**Lab `renderer-queue`** “Keep three workers. Raise arrivals from 15 to 30 a minute. When will the pile disappear?” Workers w 1–6 (3), arrivals a 0–60/min by 5 (15). Draw max(0,300+(a−10w)t) over 30 min and exact finish if 10w>a. Default 20 min, zero arrivals 10, 30 arrivals stays 300. No warm-up, contention or failures.
