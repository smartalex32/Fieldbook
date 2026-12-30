import { lesson, unit } from './lesson.js';

const alternatives = unit('platform-alternatives', 'Compare execution platforms', [
  lesson('isolation-options', 'Choose an isolation boundary', 'Compare how much of the host each approach shares and what it costs to place another boundary in the way.', {
    figure: true,
    intuition: 'Two workshops unpack the same kit. Which tools stand between the app and the machine?',
    figureAfter: 'Insert another boundary',
    conceptFigures: {
      'Change the execution format': 'module-host',
    },
    concepts: [
      ['Package and isolate are separate decisions', 'The Open Container Initiative (OCI) sets packaging rules. A team can ship OCI images and select different execution boundaries. Ordinary Linux containers use host kernel services directly, with namespaces and resource controls applied. Docker or Podman can provide the developer interface, and a cluster runtime can select an execution handler for the workload. Rootless operation reduces host privilege in the management path while continuing to share a kernel.'],
      ['Insert another boundary', 'In a **mediated** approach, software sits between the application and the host kernel. For example, gVisor implements a kernel in user space. This kernel handles the application’s system calls and makes a smaller, restricted set of calls of its own to the host. This reduces direct exposure to the host kernel interface, with compatibility and performance costs for some workloads. Kata Containers puts container workloads inside a small virtual machine (VM) with a guest kernel. Firecracker supplies a **microVM** virtual machine monitor with a limited device model. A guest kernel gives a hardware-virtualisation boundary and introduces requirements for startup, memory and platform support.'],
      ['Change the execution format', '**WebAssembly** (Wasm) is a portable instruction format executed by a Wasm engine. Host interfaces such as the WebAssembly System Interface (WASI) give modules selected access to services. Tooling can distribute Wasm artefacts alongside container workflows. A conventional Linux executable still needs a Linux-compatible environment. Wasm is useful when the application and interfaces suit the target runtime.'],
    ],
    practice: [
      ['A renderer handles customer-supplied plug-ins and the team cannot recompile them for Wasm. What should a compatibility test compare?', 'Compare a VM-backed or mediated execution environment against the plug-ins’ system calls, storage and network needs. Include startup, memory and throughput measurements before adopting the boundary for all work.'],
      ['Does choosing a different OCI registry change how the kernel isolates the workload?', 'The registry changes distribution. The runtime selected on the execution host determines the isolation boundary. The same image can be used with different compatible runtime handlers.'],
    ],
    sources: [
      ['gVisor · What is gVisor?', 'https://gvisor.dev/docs/'],
      ['Kata Containers · Project overview', 'https://katacontainers.io/'],
      ['Firecracker · Design', 'https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md'],
      ['Bytecode Alliance · WASI', 'https://wasi.dev/'],
      ['Kubernetes · RuntimeClass', 'https://kubernetes.io/docs/concepts/containers/runtime-class/'],
    ],
  }),
  lesson('scheduler-alternatives', 'Compare orchestrators', 'Pick a scheduler by asking where it runs work, what kinds of work it supports and what you would have to manage.', {
    intuition: 'An office grows from one machine to three. Who notices when one disappears?',
    conceptFigures: {
      'A file for one engine or a service across hosts': 'supervisor-loss',
      'Compare complete workflows': 'workflow-move',
    },
    concepts: [
      ['A file for one engine or a service across hosts', 'A scheduler chooses where work runs. A supervisor on one host can restart a process while that host still works. Compose can describe a local multi-container workload. Docker **Swarm mode** adds manager and worker nodes, replicated or per-node services, and cluster networking. A stack deploy groups services in Swarm, while an ordinary Compose run targets one engine. Swarm can suit a team already invested in Docker operations. Check how its deployment application programming interface (API) and integrations cover the services the team needs.'],
      ['Compare what each scheduler owns', `All of these choices can start a container. The useful distinctions appear when it fails, needs a policy, or must reach another service.

| Choice | Benefit | Cost or dependency |
| --- | --- | --- |
| Compose with a host supervisor | Straightforward local parity and one-host operations | Host failover and traffic changes need other systems |
| Docker Swarm | Replicated services and overlay networking in the Docker stack | Requires managing managers, workers and Swarm-specific integrations |
| HashiCorp Nomad | A job scheduler with drivers for container and other workloads | Basic service discovery is built in. HashiCorp recommends Consul for production. Vault can manage secrets. |
| Amazon Elastic Container Service (ECS) | Managed scheduling with Amazon Web Services (AWS) integrations | Task and service definitions and many integrations are AWS-specific |
| Kubernetes | Broad cluster API and extension ecosystem | Requires ownership of cluster add-ons, upgrades and operational policy |`],
      ['Compare complete workflows', 'Nomad can register and find services itself. HashiCorp recommends adding Consul for production. Vault can manage secrets. ECS services keep a specified number of tasks running and integrate with cloud load balancing and identity. Kubernetes uses separate workload, network and policy resources built around Kubernetes APIs. A migration can preserve image format while still requiring changes to service discovery, credentials, storage and release configuration. For example, an ECS task role grants cloud permissions to a running task. In Kubernetes you need to connect a service account to appropriate cloud permissions. A storage claim (PVC) requests storage. You must also move or reconnect the data.'],
    ],
    practice: [
      ['A team already runs Consul and needs a scheduler for containerised APIs and other batch jobs. Which alternative should it shortlist?', 'Shortlist Nomad. Its task-driver model and Consul integration make it a candidate for the mixed workload.'],
      ['A team shortlists Nomad for containerised APIs and non-container batch jobs in its existing discovery stack. What trial would test whether it fits?', 'Try representative jobs with the required task drivers and discovery integration. Exercise placement, secrets, upgrades and failure recovery under those workloads.'],
      ['Can a team switch from ECS to Kubernetes by copying only the image and its tag?', 'The image may run if compatible. Recreate the desired workload, network path, identities, data access, scaling and monitoring in the target platform. Record the digest to preserve exact artefact identity.'],
    ],
    sources: [
      ['Docker Docs · Swarm mode key concepts', 'https://docs.docker.com/engine/swarm/key-concepts/'],
      ['Docker Docs · Deploy a stack to a swarm', 'https://docs.docker.com/engine/swarm/stack-deploy/'],
      ['HashiCorp · Service discovery', 'https://developer.hashicorp.com/nomad/docs/networking/service-discovery'],
      ['HashiCorp · What is Nomad?', 'https://developer.hashicorp.com/nomad/intro'],
      ['AWS · What is Amazon ECS?', 'https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html'],
      ['Kubernetes · Overview', 'https://kubernetes.io/docs/concepts/overview/'],
    ],
  }),
  lesson('managed-platforms', 'Managed clusters and managed execution', 'Find out who runs the machines, who decides how many copies to start and what the app must supply.', {
    intuition: 'The site sleeps overnight. Can the first visitor get a preview within two seconds?',
    conceptFigures: {
      'Managed Kubernetes retains the Kubernetes API': 'ownership-cut',
      'Measure total operating effort': 'cold-request',
    },
    lab: { id: 'first-view', prompt: 'Keep one copy warm. Which part of the first wait disappears?' },
    concepts: [
      ['Managed Kubernetes retains the Kubernetes API', 'An application programming interface (API) lets the team submit and inspect workloads. Amazon Elastic Kubernetes Service (EKS), Google Kubernetes Engine (GKE) and Azure Kubernetes Service (AKS) provide managed Kubernetes options. The provider operates the control plane. Node and add-on responsibilities vary by mode. A team can still use Kubernetes resources and extensions, but cloud identity, storage, networking and upgrade workflows affect portability. Determine who patches nodes and who maintains tenant policy before choosing a mode.'],
      ['Use a platform-shaped execution contract', 'A **managed endpoint** gives callers an address. Cloud Run and Azure Container Apps can run container images behind a managed endpoint or as jobs, within their platform contracts. For example, the receiving container of a Cloud Run service must listen on 0.0.0.0 at the supplied PORT, by default 8080. A loopback-only listener cannot receive those requests. Amazon Web Services (AWS) Fargate supplies computing capacity for tasks in Elastic Container Service (ECS) or Pods in EKS. It is a compute option within those systems. These choices can reduce host operations and offer managed scaling, while imposing limits on workload shape, runtime privileges or networking. Test the container’s listen address, port, startup latency and durable storage assumptions.'],
      ['Measure total operating effort', 'An infrequent web app can benefit from scaling to zero on a suitable managed platform. A steady workload with latency constraints may need warm instances. An always-running system with custom networking or node agents may suit a cluster API where those extensions are supported. Compare predictable traffic and peaks separately, considering build and registry work, incident response, data transfer and dependency costs.'],
    ],
    practice: [
      ['Pages has irregular traffic and a 7-second warm-up, but its first request needs to finish within 2 seconds. What should the team test?', 'A cold start can consume more than the objective on its own. Test minimum warm capacity or reduce startup time, then measure behaviour at peak scale-out and after idle periods.'],
      ['A team moves its control plane to managed Kubernetes. Which workload security decisions still need a team owner?', 'Assign ownership for workload identity and permissions, image updates and deployment policies. Confirm which node and add-on tasks the selected service mode covers.'],
      ['A team moves its control plane to managed Kubernetes. Which application recovery work still needs an owner?', 'Assign ownership for workload telemetry, data backup and tested service recovery. A managed control plane alone does not establish application health or restore its data.'],
    ],
    sources: [
      ['AWS · What is Amazon EKS?', 'https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html'],
      ['Google Cloud · GKE overview', 'https://cloud.google.com/kubernetes-engine/docs/concepts/kubernetes-engine-overview'],
      ['Microsoft Learn · What is AKS?', 'https://learn.microsoft.com/en-us/azure/aks/what-is-aks'],
      ['Google Cloud · Cloud Run container runtime contract', 'https://cloud.google.com/run/docs/container-contract'],
      ['Microsoft Learn · Azure Container Apps overview', 'https://learn.microsoft.com/en-us/azure/container-apps/overview'],
      ['AWS · AWS Fargate for Amazon ECS', 'https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html'],
    ],
  }),
]);

const architecture = unit('architecture', 'Make a platform decision', [
  lesson('choose-a-stack', 'Capstone: design the Pages platform', 'Explain where Pages runs, how a release gets there, how a request reaches it and what happens when part of the system fails.', {
    intuition: 'Three hundred documents arrive at once. Can the team clear them before the next delivery?',
    conceptFigures: {
      'Start with a workload and constraints': 'platform-choices',
      'Trace the system across three paths': 'pilot-paths',
      'Put a number on the uncertain claims': 'batch-drain',
    },
    lab: { id: 'renderer-queue', prompt: 'Keep three workers. Raise arrivals from 15 to 30 a minute. When will the pile disappear?' },
    concepts: [
      ['Start with a workload and constraints', 'Pages now has a stateless web service (it keeps no lasting records of its own), a background renderer, and records that must survive replacement. Consider three deployments. The two maintainers of the internal pilot can accept an overnight stop after host loss. They need a separate recovery copy no more than four hours old. The public site sees bursts and needs a quick first response. The regulated edition needs scoped access, reviewed deployment changes and recovery across a zone failure. The comparison below shows three possible designs. In the public design, a managed endpoint receives requests and a worker takes rendering jobs from a queue. The service can replace a failed instance. Keep queued work and backups separate from the host. In the regulated design, each zone needs working application copies and access to replicated data. Keep a separate backup and test recovery.'],
      ['Trace the system across three paths', 'For the pilot, build with a Dockerfile or buildpacks, publish a digest, and start the components with Compose on a monitored host. For a public bursty site, test a managed request service alongside a managed job or queue worker and database. For the regulated edition, consider a managed Kubernetes cluster with reviewed manifests, narrowly scoped identities and tested multi-zone placement. In each case trace the release from source to running digest, the request from client to healthy service, and recovery from an unavailable host or data store.'],
      ['Put a number on the uncertain claims', 'Write the latency, capacity, downtime and data-loss objectives alongside the stack choice. Suppose a renderer completes 10 documents per minute and a burst adds 300 queued documents. Three equally fast workers can clear that batch in 10 minutes with no new work, no cold start and no downstream contention. If new work arrives at 15 per minute, the net drain is 15 per minute, so the backlog lasts 20 minutes. Pick a platform that can meet the objective after including delays and dependencies.'],
    ],
    practice: [
      ['A single-host pilot has a four-hour data-loss budget. What data protection should the design validate before launch?', 'Schedule backups frequently enough to recover to an accepted point within four hours. Keep them off the host and verify a restore from that copy.'],
      ['A single-host pilot has an overnight recovery target. What exercise should establish that the target is achievable?', 'Rebuild the service on a replacement host using the pinned image and runtime configuration, restore durable state and check the time to an accepted result.'],
      ['The regulated edition inherits three replicas in one zone and nightly backups. It needs to survive a zone outage with a ten-minute data-loss limit. What architecture decision matters first?', 'Plan data replication or recovery that meets the ten-minute recovery point across zones. Spread application replicas and reserve capacity where the data can still be reached. Then test a full zone-loss exercise including identity, routing and actual restoration.'],
      ['A bursty public site is about to release a new image. What check shows that the evaluated image is the ready version serving production traffic?', 'Deploy the tested digest with production runtime settings, verify that this digest is ready, then confirm a real request routes to the new version.'],
      ['A bursty public site may scale down when idle and face rapid traffic growth. What workload test would show that its platform meets the latency and capacity targets?', 'Measure the first request after a representative idle period and the sustained throughput during a representative burst. Compare the results with the stated objectives.'],
      ['A conversion worker for a public site may be interrupted during a job. What result shows that automatic retry is safe?', 'Interrupt a worker during conversion and verify that retry completes the intended job with one durable result, without duplicate conversion effects.'],
      ['What database recovery trial should a public site run when comparing hosting platforms?', 'Restore the database from an off-host backup and verify the recovered data and service. Compare observed recovery point, recovery time and operational effort with the objectives.'],
    ],
    sources: [
      ['Docker Docs · Compose in production', 'https://docs.docker.com/compose/how-tos/production/'],
      ['Google Cloud · Cloud Run container runtime contract', 'https://cloud.google.com/run/docs/container-contract'],
      ['Kubernetes · Pod Topology Spread Constraints', 'https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/'],
      ['AWS Well-Architected · Test disaster recovery', 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_dr_tested.html'],
    ],
  }),
]);

export default {
  id: 'platform-choices',
  title: 'Platform choices',
  description: 'Compare execution environments and choose an operating model for a real workload.',
  units: [alternatives, architecture],
};
