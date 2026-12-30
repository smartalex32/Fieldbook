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
  'cluster-control-loop': {
    title: 'From desired state to a worker node',
    caption: 'Every component works through the API server, which stores state in etcd. (1) A client submits the Deployment. (2) Controllers create the Pod. (3) The scheduler binds it to a node. (4) The kubelet starts the container through the runtime. (5) A passing readiness probe marks the Pod Ready.',
  },
  'stateful-workloads': {
    title: 'Persistent identity and storage',
    caption: 'Each StatefulSet replica keeps its name. With the headless Service shown here, DNS normally publishes a replacement Pod’s address once it is ready. A claim template gives each replica its own storage claim. Each claim binds to a volume backed by a disk in one zone. The database itself must replicate data between replicas.',
  },
  'service-discovery': {
    title: 'A stable name and replaceable backends',
    caption: 'The client looks up the Service name and gets a virtual address. Forwarding rules send each connection to an address listed as ready in the EndpointSlice. Pod C fails its readiness probe, so it gets no traffic.',
  },
  'ingress-and-gateway': {
    title: 'A shared listener, separate routes',
    caption: 'Public DNS sends the client to the gateway’s address. The platform team owns the HTTPS listener and its certificate. App teams own routes that match a path and send traffic to their Service, which still needs ready endpoints.',
  },
};
