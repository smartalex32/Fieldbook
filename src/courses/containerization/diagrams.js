// Titles and captions for each lesson figure. The drawings live in figures/ and are keyed by the same lesson IDs.
export const diagrams = {
  'what-is-a-container': {
    title: 'Two copies of one image',
    caption: 'The same read-only image starts two containers. Each container adds its own writable layer and runs its own Pages process. Both processes make system calls to the same host kernel.',
  },
  'kernel-isolation': {
    title: 'Separate views and budgets',
    caption: 'Namespaces decide what the process can see, such as process IDs, network interfaces and mounts. A control group decides what it can use. Over its CPU limit a process is throttled. The memory gauge is at the limit. If the process asks for more and the kernel cannot free enough memory, it may kill a process.',
  },
  'runtime-stack': {
    title: 'One Linux execution stack',
    caption: 'A Docker request passes from the client to the engine and then to containerd over their APIs. containerd starts a shim, which runs runc. runc sets up namespaces and cgroups, starts the Pages process and exits. The shim stays as the process’s parent.',
  },
  'image-layers': {
    title: 'Two private layers over shared content',
    caption: 'Both containers read the same image layers, stored once on disk. When container A first edits app.conf, the file is copied up into A’s writable layer. Container B still reads the original.',
  },
  'build-an-image': {
    title: 'A dependency cache and two stages',
    caption: 'The full Dockerfile names stage 1 build. In /app it copies package.json and package-lock.json and installs dependencies before copying the rest of the build context. After a source edit, those first steps are reused from the cache and only the later steps run again. Stage 2 copies only the built files onto the web-server base.',
  },
  'network-traffic': {
    title: 'Published and internal connections',
    caption: 'The browser reaches Pages through the published host port 127.0.0.1:8080, which maps to port 80 inside the container. Pages connects to db:5432 across the bridge network. Internal DNS resolves db to the database container’s address. The database port is not published to the host.',
  },
  'persistent-data': {
    title: 'Three lifetimes for working files',
    caption: 'Removing the old container discards writes in its writable layer. The named volume outlives the container and the replacement mounts it again. The backup copy is taken earlier and stored apart, so it can restore data if the volume itself is lost.',
  },
  'compose-a-stack': {
    title: 'A front end and an internal peer',
    caption: 'Both services join the project network. Only pages publishes a host port ("127.0.0.1:8080:80"). The exercise runs wget inside pages to contact renderer by name. The web server does not forward browser requests automatically. The renderer mounts render-cache:/var/cache/nginx.',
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
