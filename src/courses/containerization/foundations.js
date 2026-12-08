import { lesson, unit } from './lesson.js';

const execution = unit('execution', 'Processes and runtimes', [
  lesson('what-is-a-container', 'What is a container?', 'Distinguish a saved application image from a running container and a virtual machine.', {
    figure: true,
    relevance: 'For an optional kernel refresher, see [What the operating system controls](#course/os/os-abstractions-user-kernel).',
    concepts: [
      ['The same app on two computers', 'Imagine that Pages, a site that previews documents, starts on your laptop but fails on a server because the server has a different version of a library. A **library** supplies code the application uses. An **image** packages the application, its libraries, and information about how to start it into a reusable artefact. Shipping the image gives both machines the same starting files.'],
      ['An image supplies files, a container runs code', 'A **process** is a running instance of a program. A **container** gives one or more processes a controlled view of the machine and starts them using the image. Two containers can start from the same image and have different running state, settings, and files they have written. The **host** is the machine or operating environment that runs them.'],
      ['Where the operating system lives', 'An operating system **kernel** manages hardware, memory and processes. An ordinary Linux container uses the kernel of its Linux host, which is one reason it can usually start with less overhead than a separate **virtual machine** (VM). A VM runs its own guest kernel on virtual hardware. On a Mac, Docker Desktop runs Linux containers inside a Linux VM, so the processes use that guest kernel. Windows containers require a compatible Windows environment. A portable image still needs a compatible operating system and processor architecture.'],
    ],
    practice: [
      ['Two instances of Pages run from the same image. One receives ten requests and the other none. How many distinct images are in use?', 'One image. Both instances use the same packaged filesystem and startup configuration.'],
      ['Pages starts twice from one image and both copies stay running. How many running containers does that produce?', 'Two. Each has its own running processes and state, so their request counts can differ.'],
      ['Would copying a Linux image to a Windows machine automatically make it a Windows program?', 'The image still expects Linux. The machine can run it through a compatible Linux environment, such as a Linux virtual machine, while a native Windows container needs an image built for Windows.'],
    ],
    sources: [
      ['Docker Docs · What is a container?', 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/'],
      ['Docker Docs · Docker Desktop networking overview', 'https://docs.docker.com/desktop/features/networking/'],
      ['Microsoft Learn · Windows container version compatibility', 'https://learn.microsoft.com/en-us/virtualization/windowscontainers/deploy-containers/version-compatibility'],
    ],
  }),
  lesson('kernel-isolation', 'How Linux separates containers', 'Explain which controls change what a process can see and how much of the host it can use.', {
    figure: true,
    concepts: [
      ['One kernel, different views', 'Two Pages containers can each see their own main process as process number 1. A Linux **namespace** gives related processes their own view of a kernel resource. The process identifier (PID) namespace changes which processes are visible and how they are numbered. A mount namespace changes which file systems are visible. A network namespace can give each container separate interfaces, routes, and port numbers.'],
      ['Resource use has a separate control', 'Linux **control groups** (cgroups) organise processes into groups for resource accounting and control. For instance, suppose two containers share a machine. The kernel can cap the memory available to one group or limit how much processor time it consumes over an interval. A namespace governs the view of a resource. A cgroup governs usage and measurement.'],
      ['Permissions still matter', 'Containers that share a kernel also share exposure to defects in it. A **user namespace** maps user identifiers between the container and host, so the identity that appears to be the superuser inside can map to an ordinary identity outside. **Rootless** tools run the engine or container management process without host superuser privileges, using mechanisms such as user namespaces. Host files or devices deliberately shared with a container can still increase what its processes can reach.'],
    ],
    practice: [
      ['Two containers listen on port 8000 at the same time without conflict. Which isolation control makes this possible?', 'Separate network namespaces give the containers different network stacks and independently usable port numbers.'],
      ['One container uses more memory than its allocation. Which kernel control can constrain its memory usage?', 'A cgroup memory limit constrains usage. A namespace provides a separate view of resources, while the resource limit belongs to the cgroup.'],
      ['A process can see its own file tree and identifiers. Does that prove it has a separate kernel?', 'Those are views provided by namespaces. They can differ even though both containers make requests to the same Linux kernel.'],
    ],
    sources: [
      ['Linux man-pages · namespaces(7)', 'https://man7.org/linux/man-pages/man7/namespaces.7.html'],
      ['Linux kernel documentation · Control Group v2', 'https://docs.kernel.org/admin-guide/cgroup-v2.html'],
      ['Docker Docs · Rootless mode', 'https://docs.docker.com/engine/security/rootless/'],
    ],
  }),
  lesson('runtime-stack', 'From a command to a process', 'Follow a run command from the tool you call to the program that starts on the host.', {
    figure: true,
    concepts: [
      ['The engine accepts the request', 'When you ask Docker to run Pages, the command-line client sends a request to Docker Engine. The engine offers an application programming interface (API), a contract through which software submits requests. It handles settings such as networking, mounts, and the container name. A container engine is the user-facing management layer. Podman offers a similar local workflow and normally runs local commands without a persistent central daemon.'],
      ['The manager and runtime do different jobs', 'Docker Engine uses **containerd** for container lifecycle management. A common Linux stack uses an on-node **shim**, a helper that remains associated with the running container, to mediate between containerd and the process. A low-level **runtime** such as runc applies the resource, filesystem and process configuration and launches the process. Another manager, CRI-O, targets the Kubernetes node interface. Those combinations share building blocks even though they serve different callers.'],
      ['Standards give the layers a boundary', 'The **Open Container Initiative** (OCI) publishes specifications for image format, distribution, and runtime behaviour. A runtime receives a bundle containing a root filesystem and configuration such as the command and namespace settings. A registry transfers image objects, while a runtime starts a process with a prepared filesystem. Compatibility at one boundary leaves choices about host, networking and storage at other boundaries.'],
    ],
    practice: [
      ['You can pull an image but the host runtime rejects its configuration. Which boundary has already worked?', 'Image distribution worked. The low-level execution boundary can still fail, for instance when the configuration requires a capability the host does not supply.'],
      ['A teammate proposes using runc alone for the Pages developer workflow. What work would the team have to supply?', 'runc can start a process from a prepared bundle. The team would need other tooling to pull and prepare the image, configure network and storage, and provide the higher-level management workflow.'],
    ],
    sources: [
      ['Open Container Initiative · Runtime Specification', 'https://specs.opencontainers.org/runtime-spec/'],
      ['containerd · Runtime v2', 'https://github.com/containerd/containerd/blob/main/docs/runtime-v2.md'],
      ['Podman · What is Podman?', 'https://docs.podman.io/en/latest/'],
      ['CRI-O project', 'https://cri-o.io/'],
    ],
  }),
  lesson('running-and-debugging', 'Start, inspect and stop a container', 'Read why a program stopped and check its logs before trying a replacement.', {
    concepts: [
      ['A container follows its main process', 'A container runs its configured command as its main process. With the usual private process namespace, that process has PID 1. If it exits, the container stops. A foreground server keeps running. A one-off converter may be expected to exit successfully after it writes a result. A restart policy tells the engine under specified conditions to start a stopped container again.'],
      ['Inspect before changing', `On a machine with Docker Engine, these commands start a small foreground program that exits, display the message it wrote to standard output, and inspect its exit status.

\`\`\`sh
docker run --name pages-demo alpine:3 echo "Pages ready"
docker logs pages-demo
docker inspect --format '{{.State.ExitCode}}' pages-demo
docker rm pages-demo
\`\`\`

An exit status of zero means that this command reports success. A failed service can still print useful startup logs. A command such as \`docker exec\` starts a new process in a running container and needs the requested executable to exist in the image.`],
      ['Stopping needs cooperation', 'The engine normally asks the main process to terminate before it forcibly stops it after a grace period. A server can use that interval to stop accepting work and finish requests. A shell wrapper that fails to forward the termination signal can prevent the server from receiving it. An exec-form launch command runs the application directly. An init helper can also forward signals and collect exited child processes.'],
    ],
    practice: [
      ['A report command prints its result and exits with status 0. It no longer appears in the running-container list. What should you check?', 'Check the stopped-container list, its logs and its exit status. It completed the expected one-off work, so a restart would run the job again.'],
      ['Pages has 8-second requests and a 5-second termination grace period. What could happen to work accepted just before shutdown?', 'One of those requests could have nearly 8 seconds left. If the engine forcibly stops the process after 5 seconds, it can interrupt the request. Drain new traffic and test the shutdown budget with active work.'],
    ],
    sources: [
      ['Docker Docs · Running containers', 'https://docs.docker.com/engine/containers/run/'],
      ['Docker Docs · docker container stop', 'https://docs.docker.com/reference/cli/docker/container/stop/'],
      ['Docker Docs · JSON arguments recommended', 'https://docs.docker.com/reference/build-checks/json-args-recommended/'],
    ],
  }),
]);

const artifacts = unit('artefacts', 'Build and distribute images', [
  lesson('image-layers', 'Image layers and container writes', 'See which files two containers share when they start and where each container saves its own changes.', {
    figure: true,
    concepts: [
      ['An image records filesystem changes', 'Suppose Pages adds its code on top of a base image containing system libraries. An image **layer** describes a filesystem change, such as adding or removing paths. The image also has configuration describing how to run it. Engines can share unchanged layer contents between images, which reduces repeated storage and transfer.'],
      ['A writable view sits on top', 'With a layered filesystem such as OverlayFS, reads see a combined view of the image layers and a private writable layer. An edited lower-layer file is copied to the upper layer on first write under typical OverlayFS file-copy semantics. A deletion hides the lower entry with a marker called a **whiteout**. Container A’s changes are visible in A’s merged view while container B still reads its own view. A tiny overwrite can still trigger a large first copy, so a mounted volume can be a better home for a frequently updated large file.'],
      ['Deleting a file in a later layer', 'Suppose a build adds a 60 MiB directory and later deletes it. The final filesystem view hides the directory, but the earlier layer still contains its bytes. Data you want to exclude from distribution must stay out of the distributed layer history. Keeping build-only material in a separate stage can make the final image both smaller and easier to review.'],
    ],
    practice: [
      ['Two containers start from a 100 MiB image and each writes 5 MiB of new data. What is the rough total ignoring filesystem metadata and compression?', 'Count the shared base once and both private writes. The estimate is 100 MiB + 5 MiB + 5 MiB = 110 MiB given shared local layers.'],
      ['A build adds a large file in one layer and removes it in the next. Is the file still part of what the registry stores?', 'The earlier layer still holds it. The later change affects what the combined filesystem displays. Rebuild from instructions that keep the file out of the published layers.'],
    ],
    sources: [
      ['Open Container Initiative · Image Specification', 'https://specs.opencontainers.org/image-spec/'],
      ['Docker Docs · Storage drivers and layers', 'https://docs.docker.com/engine/storage/drivers/'],
      ['Linux kernel · Overlay Filesystem, non-directories and copy-up', 'https://docs.kernel.org/filesystems/overlayfs.html#non-directories'],
    ],
  }),
  lesson('build-an-image', 'Build recipes, caching and stages', 'Read a Dockerfile and order the work so code edits reuse dependency layers.', {
    minutes: 20,
    applications: `**Pages exercise 1 · Package a visible change.** Use a new folder with a Docker engine running. Save a file named \`index.html\` containing \`<h1>Pages v1</h1>\` and this Dockerfile:

\`\`\`dockerfile
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/index.html
\`\`\`

\`\`\`sh
docker build -t fieldbook-pages:v1 .
docker image inspect --format '{{.Id}}' fieldbook-pages:v1
docker run --rm -d --name fieldbook-pages -p 127.0.0.1:8080:80 fieldbook-pages:v1
curl --retry 5 --retry-connrefused -fsS http://127.0.0.1:8080/
docker stop fieldbook-pages
\`\`\`

Change the marker to Pages v2 and build with tag \`fieldbook-pages:v2\`. Run the new tag with the same mapping and verify the marker changed. Record the tag, local image ID and response for each build. Stop the second container before starting the Compose exercise.`,
    figure: true,
    intuition: "Pages changes its source often and updates its dependencies less often. Put the dependency step first so a small source edit can keep using the saved result.",
    concepts: [
      ['A recipe with inputs', 'A **Dockerfile** describes the inputs and instructions for building an image. The **build context** is the set of files the builder can access for instructions such as COPY. A .dockerignore file excludes paths like local build output or credentials. FROM picks a base, RUN executes a build-time command, and CMD supplies runtime defaults. A successful build does not start a persistent service.'],
      ['Separate the dependency inputs', `For a Node.js Pages app with a lockfile and a build script that writes to \`dist/\`, the first stage can install dependencies and compile static pages. The second stage serves just the compiled files.

\`\`\`dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
\`\`\`

BuildKit executes a graph of operations linked by their inputs. It can evaluate independent work in parallel and use the graph to identify reusable results. Docker Buildx is a client that can select and configure builders. A **cache** reuses results for matching instructions and relevant inputs. Copying the lockfile before the rest of the source lets an ordinary source edit reuse the dependency install. A lockfile records resolved dependency versions.`],
      ['Control what reaches the image', 'A **multi-stage build** copies selected outputs into a final stage. Here the final image inherits the web server and compiled files, leaving the compiler behind. The readable base tags are convenient during development. A release can pin reviewed base digests and update those pins through a tested process. BuildKit secret mounts provide temporary build inputs without deliberately adding the secret to an image layer, but a build command can still write that value into an output file.'],
      ['Make two builds comparable', 'A reproducible build aims to produce identical output from the same inputs. Pin the base image digest, dependency versions and build tools. Even when versions match, file timestamps or an uncontrolled download can change the bytes. BuildKit can use SOURCE_DATE_EPOCH to normalise timestamps. Rebuild with the same inputs and compare digests for the same platform to test the result.'],
    ],
    practice: [
      ['The dependency manifest and lockfile are unchanged but a Pages component changes. Which instructions rerun?', 'Assuming the same base and cache availability, the dependency COPY and RUN can hit cache. The source COPY changes, so compilation and the final copy use a new result.'],
      ['Should a private package token be copied into the first stage if the final stage only copies dist?', 'Use a build secret mount for the install command. Even with a separate final stage, a copied token can end up in intermediate build state. Check that the install and build do not place it in outputs.'],
    ],
    sources: [
      ['Docker Docs · Build context', 'https://docs.docker.com/build/concepts/context/'],
      ['Docker Docs · Multi-stage builds', 'https://docs.docker.com/build/building/multi-stage/'],
      ['Docker Docs · Cache invalidation', 'https://docs.docker.com/build/cache/invalidation/'],
      ['Docker Docs · BuildKit, low-level build graph', 'https://docs.docker.com/build/buildkit/#llb'],
      ['Docker Docs · Reproducible builds', 'https://docs.docker.com/build/building/reproducible-builds/'],
      ['Docker Docs · Build secrets', 'https://docs.docker.com/build/building/secrets/'],
    ],
  }),
  lesson('registry-and-platforms', 'Registries, digests and platforms', 'Follow an image pull and choose an identity that survives tag changes.', {
    lab: { id: 'pull', prompt: 'Keep the delivery rate fixed and increase Cached layers from 0 to 2. Compare the remaining transfer and estimated pull time.' },
    intuition: "Two developers ask for the same tag on different days. They could get different images. A digest names the exact content, and an image index can choose a version for each processor and operating system.",
    concepts: [
      ['Resolve the name, fetch the objects', 'A **registry** serves image content. The repository groups related versions. A **tag** is a readable name that can usually be moved, depending on registry policy. A **digest** identifies exact bytes by a cryptographic hash. An image **manifest** points by digest to its configuration and layer data. The pull client can reuse matching local content and verify fetched bytes against the expected hashes.'],
      ['One reference can cover several platforms', 'An **image index** may point to different manifests for Linux on x86-64 and Linux on ARM64, for example. A client selects a compatible manifest for the target operating system and processor. Pinning the index digest fixes the set of platform manifests. Pinning one manifest digest selects that particular image. Native builders avoid emulation overhead. Emulation is convenient at small scale, and cross-compilation needs toolchain and dependency support.'],
      ['Estimate a cold pull', 'Suppose the client needs 90 MiB of compressed layers and sustains 30 MiB/s. Transfer time is 90 MiB divided by 30 MiB/s, or 3 s. If it already has 60 MiB, the remaining 30 MiB takes about 1 s. The estimate ignores connection setup, retries, concurrent downloads and unpacking. Registry choices such as Docker Hub, GitHub Container Registry and private cloud registries chiefly differ here in access, geography, maintenance and integration with the deployment platform.'],
    ],
    practice: [
      ['Staging tests an image called pages:release at noon. Why might a production pull at 16:00 produce a different image?', 'A publisher with permission can update the tag between the pulls. Promote the expected digest and make sure production can still retrieve it.'],
      ['An x86-64 laptop built an image and the ARM64 runner reports an incompatible executable. What should the publisher produce?', 'Produce an ARM64 build. To publish both flavours under one reference, assemble an image index containing the two platform manifests. Packaging alone cannot translate the machine code.'],
    ],
    sources: [
      ['Open Container Initiative · Distribution Specification', 'https://specs.opencontainers.org/distribution-spec/'],
      ['Open Container Initiative · Image index', 'https://specs.opencontainers.org/image-spec/image-index/'],
      ['Docker Docs · Multi-platform builds', 'https://docs.docker.com/build/building/multi-platform/'],
    ],
  }),
  lesson('build-options', 'Choose an image builder', 'Choose a build tool based on what your app needs to package and how much control you want over the steps.', {
    concepts: [
      ['Explicit recipes', 'A team that needs custom system libraries can choose Dockerfiles and BuildKit for control over base images, build tools and output. Podman builds use a Containerfile or Dockerfile and Buildah provides lower-level image-building commands. An explicit recipe is inspectable and flexible. It also makes the application team responsible for base-image updates and build conventions.'],
      ['Convention-based builds', 'Cloud Native **Buildpacks** detect a project type, assemble its dependencies and export an image using a standard lifecycle. A team can centralise language versions and base-image policy in its choice of builder. This avoids duplicating recipes across similar projects. Constraints surface when detection or supported stacks diverge from a project’s needs.'],
      ['Language-first and centralised execution', 'A Java team can use Jib to create an image with separate dependency and application layers. That removes a separate Dockerfile workflow for a compatible application, with less room for arbitrary operating-system setup. A build can also execute on a remote BuildKit worker, which concentrates caches and native build capacity but creates a shared service that needs access controls, isolation and maintenance. Decide independently which recipe format you need and where you want to execute it.'],
    ],
    practice: [
      ['Fifteen services use the same language and ordinary dependencies. One needs a specialist system library. What could the build standard be?', 'A shared buildpack builder suits the fifteen similar services. A reviewed explicit recipe can handle the specialist library. Both can publish OCI-compatible images and follow the same distribution and review workflow.'],
      ['A Java service frequently changes only its own classes. Why is it useful to put dependencies and code in separate layers?', 'A rebuild can publish a changed code layer while leaving the dependency layer reusable. The registry and clients can reuse the exact unchanged dependency content.'],
    ],
    sources: [
      ['Cloud Native Buildpacks · Concepts', 'https://buildpacks.io/docs/for-app-developers/concepts/'],
      ['Podman · podman build', 'https://docs.podman.io/en/latest/markdown/podman-build.1.html'],
      ['GoogleContainerTools · Jib for Java', 'https://github.com/GoogleContainerTools/jib'],
      ['Docker Docs · Builders', 'https://docs.docker.com/build/builders/'],
    ],
  }),
]);

const localApplications = unit('local-applications', 'Connect a local application', [
  lesson('network-traffic', 'Network boundaries and port publishing', 'Find where another container can reach the app and decide whether hosts outside that network need access.', {
    figure: true,
    relevance: 'For an optional refresher on how HTTP travels over TCP, see [Choose a transport](#course/computer-networking/transport-choices).',
    figureAfter: 'Follow Pages from the browser to its database',
    concepts: [
      ['Identify both ends', 'An Internet Protocol (IP) address locates a network interface. A **port** is a number used to direct a connection to a service on that address. A **bridge** joins virtual interfaces on a host. On a Docker user-defined bridge, Pages can find a database container by name through the Domain Name System (DNS), which maps the name to the database address. The database must listen on an interface reachable by its peers.'],
      ['Publish only where clients need it', 'A **published port** maps a host address and port to the container port. With Docker, `-p 127.0.0.1:8080:80` publishes container port 80 to host port 8080 on the host loopback address. Inside Pages, localhost refers to its own network namespace. Its connection to another container usually uses that container’s DNS name and listening port, even when the database has no published host port.'],
      ['Follow Pages from the browser to its database', `Imagine a server-side Pages instance that looks up document metadata. The browser and Docker host are on the same machine. Pages and the database have separate network namespaces on one bridge.

| Hop | Address | What the receiving layer does |
| --- | --- | --- |
| Browser → host | HTTP to 127.0.0.1:8080 | Host loopback reaches the published TCP port |
| Host → Pages | Published mapping 127.0.0.1:8080 → Pages:80 | Host forwards to the Pages container interface. Pages listens on port 80 on that interface |
| Pages → database | TCP to db:5432 over the project bridge | Internal DNS resolves db to the database interface. The database listens there on port 5432 |
| Within either container | 127.0.0.1 | Loopback stays in that container. A Pages request to 127.0.0.1:5432 stays with Pages |

The browser’s HTTP conversation ends at Pages, which starts a separate database connection. The database needs an internal listener and can stay off the host’s published ports. The runnable Compose exercise uses a renderer as the internal peer. Its route follows the same boundaries.`],
      ['Crossing hosts', 'A simple bridge directly connects peers on one host. An **overlay network** can carry a logical network across hosts by encapsulating its packets inside traffic the underlying network can route. This supports stable logical connectivity while adding overhead, extra packet headers and another network to troubleshoot. Some cluster networks route Pod addresses directly instead. Host networking shares the host’s network namespace on Linux and removes the separate port space.'],
      ['Budget room for a tunnel header', `For the single-host Pages path above, start by checking the published mapping and the peer’s listener. If peers move onto separate hosts connected by a tunnel, check the outer and inner path sizes as a separate step. The maximum transmission unit (MTU) here is the largest IP packet the specified path supports without fragmentation.

\`\`\`text
Outer IPv4 packet (at most 1,500 bytes)
  Outer IPv4 header             20 bytes
  UDP header                      8 bytes
  VXLAN header                    8 bytes
  Inner Ethernet header          14 bytes
  Inner IP packet             1,450 bytes max
\`\`\`

VXLAN (Virtual Extensible Local Area Network) carries the inner Ethernet frame inside UDP (User Datagram Protocol) and an outer IP packet. These headers occupy 50 bytes of the outer IP MTU with no IPv4 options or inner VLAN tag. Check the actual headers and path MTU when small requests work and larger transfers stall.`],
    ],
    practice: [
      ['The browser reaches Pages at localhost:8080. Pages is configured to contact localhost:5432, but the database is in a separate bridge-network container named db. What should Pages use?', 'Use db:5432 and verify that the database listens on a reachable container interface. The browser’s published port mapping is independent of the internal database connection.'],
      ['Can two containers both serve port 80 and publish port 8080 on the same host address?', 'Both can listen on port 80 in their own namespaces. One host address, protocol and port tuple cannot be published independently for both at the same time. Use different host ports or have a proxy accept traffic and forward it.'],
      ['The same IPv4 VXLAN path is limited to an outer MTU of 1,450 bytes. What inner IP MTU fits with the stated headers?', 'The headers still total 50 bytes. Subtract them from 1,450 bytes to get a 1,400-byte inner IP MTU. This assumes no extra headers or tags.'],
    ],
    sources: [
      ['Docker Docs · Bridge network driver', 'https://docs.docker.com/engine/network/drivers/bridge/'],
      ['Docker Docs · Port publishing and mapping', 'https://docs.docker.com/engine/network/port-publishing/'],
      ['Docker Docs · Overlay network driver', 'https://docs.docker.com/engine/network/drivers/overlay/'],
      ['IETF RFC 7348 · VXLAN Frame Format', 'https://www.rfc-editor.org/rfc/rfc7348.html#section-5'],
    ],
  }),
  lesson('persistent-data', 'Files that outlive a container', 'Decide where to place files that must survive a container replacement and which files can disappear.', {
    figure: true,
    concepts: [
      ['Reuse the image and keep the data somewhere durable', 'Deleting a container removes its private writable layer. A **mount** attaches storage at a path visible to the process. Docker **volumes** are managed by the engine independently of the container lifecycle. Replacing Pages’ database container can preserve its files when the replacement uses the same volume. A typical local volume still depends on the host disk.'],
      ['Host coupling and temporary data', 'A **bind mount** exposes a particular path in the host environment. Mounting a source directory is convenient for live edits, while dependence on a precise path and its permissions makes the same setup less portable. A **tmpfs** mount holds temporary data in memory-backed storage and does not preserve it on container stop. Mounting over a path hides the image files already present at that location.'],
      ['Persistence is one piece of recovery', 'A volume can outlive a container without surviving loss of the host. A **backup** is a separate copy intended for restoration. For a database, use an application-aware backup or a coordinated snapshot so related writes form a consistent recovery point. Test a restore onto replacement storage and check that the recovered application can read the result.'],
    ],
    practice: [
      ['What container storage fits a developer\'s live source tree that needs to reflect edits on the host?', 'Use a bind mount of the host source tree.'],
      ['What container storage fits thumbnails that can be regenerated and discarded between runs?', 'Use temporary storage, with enough capacity to hold the working thumbnail set.'],
      ['What container storage fits a database that should survive replacement of its container?', 'Use a named volume or an external durable store. Backups cover loss of the underlying storage itself.'],
      ['The team keeps a named volume on the same disk as the host. After disk failure, can it depend on that volume for recovery?', 'The volume’s lifetime is independent of the container, but its bytes still depend on the disk. Recovery requires a separate copy or a storage system that survives that failure.'],
    ],
    sources: [
      ['Docker Docs · Storage', 'https://docs.docker.com/engine/storage/'],
      ['Docker Docs · Volumes', 'https://docs.docker.com/engine/storage/volumes/'],
      ['PostgreSQL documentation · Backup and restore', 'https://www.postgresql.org/docs/current/backup.html'],
    ],
  }),
  lesson('compose-a-stack', 'One local stack with Compose', 'Describe how the app, its internal service and its storage start together on one machine.', {
    minutes: 25,
    prerequisites: ['build-an-image', 'network-traffic', 'persistent-data'],
    applications: `**Pages exercise 2 · Check routing and persistence.** Use the Compose file above in a new exercise directory. Change the Pages image to \`fieldbook-pages:v2\` if you built it locally. The internal renderer still serves the stock page. Run:

\`\`\`sh
docker compose up -d
curl --retry 5 --retry-connrefused -fsS http://127.0.0.1:8080/
docker compose exec -T pages sh -c '
  for attempt in 1 2 3 4 5; do
    wget -T 2 -qO- http://renderer/ && exit 0
    sleep 1
  done
  exit 1
'
docker compose exec renderer sh -c 'echo preview-v2 > /var/cache/nginx/fieldbook-marker'
docker compose up -d --force-recreate renderer
docker compose exec renderer cat /var/cache/nginx/fieldbook-marker
docker compose down
\`\`\`

The host request should show the front-end page. The request from Pages should reach the internal renderer. Record the renderer response and check that the replacement container still reads \`preview-v2\`. The marker tests the named volume's lifetime. A reboot or host replacement requires separate recovery evidence. Compose down keeps the volume.`,
    figure: true,
    concepts: [
      ['Declare the parts together', 'Docker Compose reads a file describing **services**, or runnable application components, plus their networks and mounts. This example uses nginx for the Pages front end and a separate nginx process as a stand-in for an internal rendering service. Compose puts them on a project network and gives the renderer the hostname renderer. Only the front end is published to the host.'],
      ['Read the service and storage declarations', `Run \`docker compose up -d\` from the directory containing this \`compose.yaml\`. The browser can use http://127.0.0.1:8080. A client inside the project network can resolve \`renderer\`. To create a real front-end-to-renderer call, configure the application or reverse proxy to use that name.

\`\`\`yaml
services:
  pages:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
  renderer:
    image: nginx:alpine
    volumes:
      - render-cache:/var/cache/nginx
volumes:
  render-cache:
\`\`\`

The example keeps nginx’s cache directory in a named volume to demonstrate the mount. nginx in this example does not generate previews.`],
      ['Started and ready mean different things', 'Starting the renderer process only establishes that it launched. Being **ready** means it can accept useful work. Compose can gate startup on a configured health check with a service dependency. A resilient client still needs timeouts and retries because a dependency can become unavailable after launch. Compose gives a repeatable single-engine environment. A deployment that must recover after an entire host fails needs another mechanism.'],
    ],
    practice: [
      ['The team removes the published port from the renderer. Which clients can still reach it?', 'Project-network clients can still call renderer:80 as long as the renderer listens there. The host lacks a direct published mapping to that service.'],
      ['A service starts immediately but loads its dictionary for 20 seconds. How can Pages avoid treating startup as readiness?', 'Use a health check that reports ready once the dictionary is loaded, then make Compose wait on that health status at startup. Keep timeouts and bounded retries for later failures.'],
    ],
    sources: [
      ['Docker Docs · Compose application model', 'https://docs.docker.com/compose/intro/compose-application-model/'],
      ['Docker Docs · Startup order', 'https://docs.docker.com/compose/how-tos/startup-order/'],
      ['Docker Docs · Networking in Compose', 'https://docs.docker.com/compose/how-tos/networking/'],
      ['Docker Docs · Compose exec', 'https://docs.docker.com/reference/cli/docker/compose/exec/'],
      ['Docker Docs · Compose up', 'https://docs.docker.com/reference/cli/docker/compose/up/'],
      ['Docker Docs · Volumes', 'https://docs.docker.com/engine/storage/volumes/'],
    ],
  }),
]);

export default {
  id: 'foundations',
  title: 'Foundations',
  description: 'Follow an application from packaged files to a running stack on one host.',
  units: [execution, artifacts, localApplications],
};
