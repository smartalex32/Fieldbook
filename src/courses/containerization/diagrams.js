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
    title: 'Which account owns the file?',
    caption: 'In this mapping, user 0 inside corresponds to ordinary host user 1000. The process gains no host administrator rights from that number.',
  },
  'runtime-stack': {
    title: 'Which helper stays?',
    caption: 'Follow the dashed calls down to Pages at event 5. In this example runc exits at 6. Of the two helpers, only the shim stays with Pages.',
  },
  'bundle-edge': {
    title: 'A launch needs a prepared bundle',
    caption: 'An empty host fetches the image once. A host with the bundle ready can skip that fetch. Both supply the same files and settings for one launch.',
  },
  'echo-life': {
    title: 'A result survives the process',
    caption: 'After exit, the process has gone. You can still read the saved message and status 0 until removal. Hollow dots mean there is no record yet or it has gone.',
  },
  'shutdown-window': {
    title: 'When the grace period ends',
    caption: 'The server gets five seconds to finish eight seconds of work. The stripes show the three seconds that would be cut off.',
  },
  'image-layers': {
    title: 'Where each read ends',
    caption: 'A reads its edit. B bypasses its own unrelated files. Counting 100 mebibytes once and two private layers of 5 gives 110 mebibytes stored.',
  },
  'buried-directory': {
    title: 'Hidden bytes still occupy space',
    caption: 'A hides the directory. B can still read all 60 MiB from the shared layer. A deletion in a later build layer works the same way for the old bytes.',
  },
  'build-an-image': {
    title: 'Where a source edit breaks reuse',
    caption: 'In the build stage the first two operations can reuse saved results. The stripes mark the two that run again. The final export is separate.',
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
    caption: 'Both workers can keep the Java library layer and replace just the application layer. The build location is a separate choice.',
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
    caption: 'Restore the separate copy made at minute zero. The change at minute eight is absent. Up to ten minutes of changes are at risk when the host fails.',
  },
  'compose-a-stack': {
    title: 'A separate test across the bridge',
    caption: 'Only pages publishes a host port. The manual wget command inside pages calls renderer by name. The web server does not forward automatically. The renderer mounts render-cache at /var/cache/nginx.',
  },
  'renderer-marker': {
    title: 'Two containers read one volume',
    caption: 'The first renderer writes preview-v2. Its replacement reads that same marker. A separate web request tests whether it can serve a page.',
  },
  'desired-gap': {
    title: 'The target survives a host loss',
    caption: 'The shared record still asks for three copies of version one. Only two remain. A controller requests one replacement.',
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
    caption: 'The main server reaches its helper on local port 81. Port 80 on the same address and protocol is already in use here.',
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
    caption: 'Eight requests fit by processor time, four by memory. The stripes show four Pods using all memory but only half the processor allowance.',
  },
  'placement-pair': {
    title: 'Which machines pass both tests?',
    caption: 'Each pair shows free processor time above free memory. A and C reach both dotted marks. B has 400 millicores and needs another 100.',
  },
  'fragmented-room': {
    title: 'Spare capacity on separate nodes',
    caption: 'The two nodes have 1,200 millicores free between them. Each falls 300 short of the 900 that one Pod needs.',
  },
  'version-turn': {
    title: 'Four copies across two versions',
    caption: 'Three old copies plus one new copy can still serve four shares of work if all are ready.',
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
    caption: 'Each row is a worker. Each numbered task takes 30 seconds. Four waves finish in 120 seconds.',
  },
  'cleanup-overlap': {
    title: 'Two policies for the second start',
    caption: 'A 75-minute run overlaps the next hourly start by 15 minutes if both can run. Forbid skips that scheduled start while the earlier Job is active.',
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
    caption: 'In the cluster a connection to port 8080 goes through Service forwarding to port 80. A local forward selects one Pod and bypasses those forwarding rules.',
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
    caption: 'Each square holds one copy. The sixth, shown as a hollow circle, waits. A request for more copies cannot create another machine.',
  },
  'delivery-pipeline': {
    title: 'One digest in both environments',
    caption: 'A reviewed commit is tested and built, and the registry records the image digest. Staging and production run that same digest. Each environment supplies its own settings, such as replica count and database address.',
  },
  'artifact-trust': {
    title: 'Three pieces of release evidence',
    caption: 'An inventory lists the contents, a signature ties a signer identity to the digest and provenance records how and from what source the image was built. A release policy can admit the image only when all three match that digest.',
  },
  'operators-and-gitops': {
    title: 'From version control to application state',
    caption: 'A GitOps agent renders reviewed files, compares them with live objects and applies the difference. An operator watches its custom resource and carries out domain steps, such as failover order and backups, through the same API.',
  },
  'service-mesh': {
    title: 'Identity and traffic policy between services',
    caption: 'Pages calls renderer by its service name. In transparent sidecar mode the local proxy captures the outbound call. The receiving proxy delivers it to the renderer app. The proxies authenticate each other with mutual TLS and apply the routing rules and certificates supplied by the control plane.',
  },
  'isolation-options': {
    title: 'Where application requests go',
    caption: 'A container’s system calls go straight to the shared host kernel, separated by namespaces and cgroups. A VM-backed workload calls its own guest kernel, which reaches the host through hardware virtualisation.',
  },
};
