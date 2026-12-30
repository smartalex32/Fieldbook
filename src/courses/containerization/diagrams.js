export const diagrams = {
  'what-is-a-container': {
    title: 'Two edits to one starting file',
    caption: 'Both processes start with Draft. The private copies hold Letter and Report. The image still says Draft.',
  },
  'guest-cutaway': {
    title: 'Which kernel runs Pages?',
    caption: 'Both apps use Linux. On the Mac they share the Linux kernel inside the virtual machine.',
  },
  'pid-window': {
    title: 'Two views of process 1',
    caption: 'The host distinguishes processes 421 and 506. Each is the first process in its own namespace.',
  },
  'kernel-isolation': {
    title: 'Waiting for processor time',
    caption: 'Of 80 milliseconds requested, 50 run now and 30 wait. Memory is exactly at its limit. A further allocation could lead to termination if the kernel cannot free enough memory.',
  },
  'user-map': {
    title: 'Who is user 0 on the host?',
    caption: 'In this mapping, user 0 inside corresponds to ordinary host user 1000. The process gains no host superuser rights from that number.',
  },
  'runtime-stack': {
    title: 'Which helper stays?',
    caption: 'Follow the dashed calls down to Pages at event 5. In this example runc exits at 6. Of the two helpers, only the shim stays with Pages. The client leaves too because this is a detached start (docker run -d). Without -d the client stays connected to show output.',
  },
  'bundle-edge': {
    title: 'A launch needs a prepared bundle',
    caption: 'An empty host fetches the image once. A host with the bundle ready can skip that fetch. The manager prepares both root files and settings for runc, which launches Pages.',
  },
  'echo-life': {
    title: 'A result survives the process',
    caption: 'After exit, the process has gone. You can still read the saved message and status 0 until removal. Hollow dots mean there is no record yet. Crosses mean it has gone.',
  },
  'shutdown-window': {
    title: 'When the grace period ends',
    caption: 'The server gets five seconds to finish eight seconds of work. The stripes show the three seconds that would be cut off.',
  },
  'image-layers': {
    title: 'Where each read ends',
    caption: 'The dashed arrow copies the whole 5 MiB file before A edits it. A reads its copy. B still reads the original. Counting 100 mebibytes once and two private layers of 5 gives 110 mebibytes stored.',
  },
  'buried-directory': {
    title: 'Hidden bytes still occupy space',
    caption: 'Read upwards from the base. The deletion marker hides the folder. The image still stores all 60 MiB and a host missing that layer must download it. The figures count only the folder, before compression. They exclude the base layer.',
  },
  'build-an-image': {
    title: 'Where a source edit breaks reuse',
    caption: 'In the build stage the first two operations can reuse saved results. The stripes mark the two that run again. The later copy of dist/ into the serving stage also runs again if the compiled files change. That copy is outside this drawing.',
  },
  'stage-sieve': {
    title: 'What crosses into the serving stage?',
    caption: 'Only the compiled files in dist/ cross. The compiler and sources stay behind. The web server comes from the new base.',
  },
  'platform-fork': {
    title: 'Two builds behind one name',
    caption: 'The laptop selects the arm64 manifest. The other branch targets an x86-64 processor.',
  },
  'cached-transfer': {
    title: 'Only missing layers travel',
    caption: 'Widths show compressed size. The two dashed layers save 60 MiB of transfers. The remaining 30 MiB take one second.',
  },
  'detection-fork': {
    title: 'Recognition before compilation',
    caption: 'This builder requires a particular project file. It recognises two projects and stops before compiling C.',
  },
  'build-location': {
    title: 'Same recipe, different machines',
    caption: 'With separate local caches, each laptop builds the library layer once. On the right, both laptops send the work to one remote server. Its shared cache lets the second build reuse the first build’s library layer. Either route can publish the same image.',
  },
  'network-traffic': {
    title: 'Two connections, one published port',
    caption: 'A browser on the host reaches Pages. Pages opens its own connection to db:5432. Its loopback stays inside Pages, where no database listens.',
  },
  'tunnel-cutaway': {
    title: 'One frame inside a routed packet',
    caption: 'The sending host wraps the frame. The receiving host unwraps it. The bridges at the ends see the original Ethernet addresses.',
  },
  'header-space': {
    title: 'How much of the packet is left?',
    caption: 'The four headers occupy 20 + 8 + 8 + 14 = 50 bytes. Subtract 50 from 1,500 to leave 1,450 bytes for the inner packet.',
  },
  'volume-return': {
    title: 'One of two markers returns',
    caption: 'The private marker goes with the old container. Mounting pgdata again gives the replacement access to the saved marker.',
  },
  'persistent-data': {
    title: 'Which copy can be restored?',
    caption: 'Restore the separate copy made at minute zero. The volume moves to v2 at minute eight. The backup stays at v1. The private row tracks a separate file. Up to ten minutes of changes are at risk when the host fails.',
  },
  'compose-a-stack': {
    title: 'A separate test across the bridge',
    caption: 'Only pages publishes a host port. The manual wget command inside pages calls renderer by name. The web server does not forward automatically. The renderer mounts render-cache at /var/cache/nginx.',
  },
  'renderer-marker': {
    title: 'Two containers read one volume',
    caption: 'The first renderer writes preview-v2. Its replacement reads that same marker. A separate web request tests whether it can serve a page.',
  },
  'renderer-ready': {
    title: 'When can Pages start?',
    caption: 'Dots mark starts. With the default dependency, Pages starts at about zero seconds. Three checks fail while the dictionary loads. With the health condition, Pages waits for the first pass at 20 seconds. The bars show running time in this example.',
  },
  'desired-gap': {
    title: 'The target survives a host loss',
    caption: 'The shared record still asks for three copies of version one. Only two remain. A controller requests one replacement.',
  },
  'api-watch': {
    title: 'Who acts on the shared record?',
    caption: 'Dashed arrows show watches for changes at the API server. A controller requests a Pod. The scheduler assigns it to node A. The kubelet sees the assignment, asks the manager to start the container and reports back. Controllers can then check the result.',
  },
  'cluster-control-loop': {
    title: 'Five observations of one copy',
    caption: 'Node A is worker-a in the supplied record. The Pod exists before it has a node. Only the last column shows one ready container out of one.',
  },
  'voter-majority': {
    title: 'How many votes are enough?',
    caption: 'Filled dots form the smallest majority. Three and four voters can each lose one. Five can lose two if the remaining voters can communicate.',
  },
  'shared-socket': {
    title: 'Two listeners share one address',
    caption: 'The main server reaches its helper on local port 81. If the helper also tried port 80 on the same address and protocol, it would fail because Pages already holds it.',
  },
  'probe-tracks': {
    title: 'Alive throughout, ready for five seconds',
    caption: 'Startup succeeds at 10 seconds. Pages is ready from 15 until the failed check at 20. No restart occurs.',
  },
  'cpu-period': {
    title: 'A busy thread meets a time limit',
    caption: 'A 500 millicore limit gives 500 ÷ 1,000 × 100 = 50 milliseconds of execution here. The thread stays alive through the wait.',
  },
  'two-rulers': {
    title: 'Fill both resources together',
    caption: 'Eight requests fit by processor time, four by memory. The stripes show four Pods reserving all the memory but only half the processor capacity.',
  },
  'placement-pair': {
    title: 'Which machines pass both tests?',
    caption: 'Each pair shows free processor time above free memory. A and C reach both dashed marks. B has 400 millicores and needs another 100.',
  },
  'fragmented-room': {
    title: 'Spare capacity on separate nodes',
    caption: 'The two nodes have 1,200 millicores free between them. Each falls 300 short of the 900 that one Pod needs.',
  },
  'version-turn': {
    title: 'Four copies across two versions',
    caption: 'The Deployment lowers one ReplicaSet count and raises the other. Three old copies plus one new copy can still serve four shares of work if all are ready.',
  },
  'rollout-band': {
    title: 'One extra copy is still starting',
    caption: 'The active ceiling is 4 + 1 = 5. Four copies can serve, above the floor of 4 − 1 = 3. The new copy has yet to become available.',
  },
  'canary-fan': {
    title: 'Who sees the new version?',
    caption: 'Each mark is a request. One diamond in twenty sends 5% to the trial version. A full switch sends all twenty there.',
  },
  'conversion-waves': {
    title: 'Three workers convert twelve documents',
    caption: 'Each row is a worker. Each numbered task takes 30 seconds. Four waves finish in 120 seconds. The dashed line marks that three-worker finish.',
  },
  'cleanup-overlap': {
    title: 'Three policies for the second start',
    caption: 'A 75-minute run overlaps the next hourly start by 15 minutes if both can run. Forbid blocks the start at minute 60 but may allow a late start if the deadline permits. Replace ends the first run at 60 and starts the new one.',
  },
  'agent-coverage': {
    title: 'A new node needs an agent',
    caption: 'A fourth eligible machine takes the agent count from three to four. The separate Pages target stays at three.',
  },
  'claim-fit': {
    title: 'A disk in the wrong zone',
    caption: 'The volume satisfies the 10 gibibyte claim but only attaches in zone A. A candidate in B can reach none of this storage.',
  },
  'stateful-workloads': {
    title: 'A disk for each stable name',
    caption: 'The claim template provisions 2 × 10 = 20 GiB. The dashed link needs database replication. With a governing headless Service, name lookup normally publishes a replacement address once the Pod is ready.',
  },
  'settings-lag': {
    title: 'When does the program change?',
    caption: 'The setting changes at minute zero, the mounted file at one and Pages at two. The environment stays at v1 until Pod replacement at three.',
  },
  'credential-split': {
    title: 'Three permissions, three destinations',
    caption: 'The worker pulls an image, the application queries a database and a service account grants a separate identity at the cluster interface. Revoking the pull grant need not end a query.',
  },
  'service-discovery': {
    title: 'One connection to a ready endpoint',
    caption: 'This separate example has three addresses. The name resolves to a virtual address. The solid line reaches one ready Pod. The other ready Pod is an alternative. The crossed path is unavailable.',
  },
  'headless-answers': {
    title: 'One address or two?',
    caption: 'In this single-network example the ordinary Service returns one virtual address. A headless Service exposes two ready addresses and the caller chooses a peer.',
  },
  'tunnel-check': {
    title: 'Two ways to check a page',
    caption: 'In the cluster a connection to port 8080 goes through Service forwarding to port 80. The local forward travels through the API server to one Pod and bypasses those forwarding rules.',
  },
  'ingress-and-gateway': {
    title: 'Two paths share one entrance',
    caption: 'The platform team runs the secured listener on 443. Application teams manage the routes for / and /render. Each route needs a working Service with ready destinations.',
  },
  'entry-break': {
    title: 'Two requests fail at different points',
    caption: 'Call A fails the certificate check. Hollow marks show stages it never reaches. Call B matches a route but finds zero ready destinations.',
  },
  'ratio-steps': {
    title: 'Rounding creates a step at 75%',
    caption: 'With four copies and a 50% target, a filled end includes 75% at six copies. The hollow end excludes it from seven. At 76%, 6.08 rounds up to seven.',
  },
  'pending-scale': {
    title: 'Six suggested, five slots',
    caption: 'Each square holds one copy. The sixth, shown as a hollow circle, waits. The Pod autoscaler does not add machines. A separate node autoscaler could.',
  },
  'delivery-pipeline': {
    title: 'One tested image in both environments',
    caption: 'Commit a1b2c3d led to the build shown by its shortened digest. Once the staging copy passes its tests, three production copies use that same digest. Their database settings differ.',
  },
  'incomplete-release': {
    title: 'Only two checks have passed',
    caption: 'The registry accepted the push and the cluster recorded the update. The hollow dots show missing evidence. Readiness and a real response still need checks.',
  },
  'changing-report': {
    title: 'One new match in an unchanged image',
    caption: 'In this example a new advisory matches package B on 8 June. The package list is unchanged. The earlier report only described what was known then.',
  },
  'artifact-trust': {
    title: 'Which release does the record describe?',
    caption: 'The inventory and the signature from Pages CI both refer to D. The dashed line takes the build record to E. Two matches out of three block D under this policy.',
  },
  'write-boundary': {
    title: 'A writable area inside a read-only tree',
    caption: 'Only the scratch write succeeds. The viewer can save previews without changing the installed program.',
  },
  'role-grant': {
    title: 'What can Pages read?',
    caption: 'In the pages namespace the RoleBinding links the service account to a role that permits reading the ConfigMap. No other permissions apply here, so the Secret stays private.',
  },
  'two-sided-policy': {
    title: 'A database with one incoming grant',
    caption: 'Both sources may send. Only Pages matches the incoming grant, so one of two connections succeeds under these rules.',
  },
  'desired-drift': {
    title: 'One missing copy until repair',
    caption: 'The dashed target stays at three. The live count falls from three to two. With automatic repair it returns to three at the next successful check. The hollow point shows where it would stay without repair.',
  },
  'operators-and-gitops': {
    title: 'Two controllers share one record',
    caption: 'The delivery agent pulls the approved target from Git and compares it with the cluster object. With two copies live, the operator copies data to a third, joins it as a standby and reports status.',
  },
  'pending-split': {
    title: 'Two Pending Pods, two stopping points',
    caption: 'A has no node. B has one but cannot fetch its image. Hollow dots show stages each Pod has yet to reach.',
  },
  'request-spans': {
    title: 'Which work holds up the response?',
    caption: 'Read down the arrows as Pages calls the renderer and the renderer calls the database. Follow the replies back up. The bottom strip counts each millisecond once. The database occupies 600 of the 1,000 ms on this critical path.',
  },
  'error-window': {
    title: 'A burst after the release',
    caption: 'Four equal groups contain 50 failures in 2,000 attempts, or 2.5%. Batch three alone reaches 30 in 500, or 6%. Timing suggests a check without proving the cause.',
  },
  'service-mesh': {
    title: 'Which part of the trip is protected?',
    caption: 'Pages calls renderer by name. The first proxy captures the outgoing call. The second delivers it locally. Only the middle of the three legs is shown protected by mutual Transport Layer Security.',
  },
  'retry-tree': {
    title: 'A retry at each level',
    caption: 'One request can produce two client attempts. Each can make two sends through the proxy. Four crosses mark four possible failed sends.',
  },
  'host-spread': {
    title: 'Losing the same host twice',
    caption: 'These are alternative placements. Losing A leaves zero copies above and one below, assuming the other host and dependencies survive.',
  },
  'recovery-interval': {
    title: 'Two limits measured from the loss',
    caption: 'At minute zero the backup can be 30 minutes old, 15 beyond the age limit. Provisioning and restoration alone take 32 minutes, two beyond the recovery limit. Dashed lines mark both targets.',
  },
  'isolation-options': {
    title: 'Three paths for a system call',
    caption: 'In the middle, gVisor answers the app’s call in its own user-space kernel. It makes a smaller, restricted set of its own calls to the host. The guest path adds a kernel and virtual hardware above the host kernel.',
  },
  'module-host': {
    title: 'Which operations does the host supply?',
    caption: 'The host supplies a file operation but no socket operation in this example. Packaging the module cannot add the missing interface.',
  },
  'supervisor-loss': {
    title: 'What can still run immediately?',
    caption: 'The local supervisor disappears with host A. With one process on each host, two survive. The surviving manager schedules a replacement on B using spare capacity. The dashed circle shows the planned copy.',
  },
  'workflow-move': {
    title: 'What moves with the image?',
    caption: 'A compatible image can move unchanged. The dashed arrows show work to rebuild for Kubernetes. A service account still needs a link to cloud permissions. A storage claim alone moves no data.',
  },
  'ownership-cut': {
    title: 'Who patches the workers?',
    caption: 'In this example the team controls its app, data and permissions in all three cases. For managed Kubernetes, check the service mode for node patches and add-ons. The managed execution example exposes no cluster add-ons.',
  },
  'cold-request': {
    title: 'The first visitor after an idle night',
    caption: 'A seven-second start alone runs five seconds past the deadline. With one second of work the total is eight. A warm copy can finish in one second here.',
  },
  'platform-choices': {
    title: 'What survives a failure?',
    caption: 'The pilot’s backup sits outside the host. The public service can replace a failed worker if its queue survives. The regulated design keeps the web service, renderer and data in both zones, with a backup outside both. Test the remaining capacity and practise restoring the backup.',
  },
  'pilot-paths': {
    title: 'Three paths through the pilot',
    caption: 'The dashed release path and the request both lead to a single host. Losing it stops both processes. A separate backup still gives one recovery source for a new host.',
  },
  'batch-drain': {
    title: 'When will the pile disappear?',
    caption: 'Three workers clear 30 documents per minute. Without arrivals 300 take ten minutes. The dashed line includes 15 new arrivals per minute, doubling the time to twenty minutes.',
  },
};
