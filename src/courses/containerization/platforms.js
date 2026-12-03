import { lesson, unit } from './lesson.js';

const alternatives = unit('platform-alternatives', 'Compare execution platforms', [
  lesson('isolation-options', 'Choose an isolation boundary', 'Compare shared-kernel containers, mediated system calls, guest kernels and WebAssembly.', {
    figure: true,
    concepts: [
      ['Package and isolate are separate decisions', 'A team can ship OCI images and select different execution boundaries. Ordinary Linux containers use host kernel services directly, with namespaces and resource controls applied. Docker or Podman can provide the developer interface, and a cluster runtime can select an execution handler for the workload. Rootless operation reduces host privilege in the management path while continuing to share a kernel.'],
      ['Insert another boundary', 'gVisor mediates many application system calls with a user-space application kernel. This reduces direct exposure to the host kernel interface, with compatibility and performance costs for some workloads. Kata Containers puts container workloads inside a small virtual machine with a guest kernel. Firecracker supplies a **microVM** virtual machine monitor with a limited device model. A guest kernel gives a hardware-virtualisation boundary and introduces requirements for startup, memory and platform support.'],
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
  lesson('scheduler-alternatives', 'Compare orchestrators', 'Choose a scheduler by workload types, deployment model and integration cost.', {
    concepts: [
      ['A file for one engine or a service across hosts', 'Compose can describe a local multi-container workload. Docker **Swarm mode** adds manager and worker nodes, replicated or per-node services, and cluster networking. A stack deploy groups services in Swarm, while an ordinary Compose run targets one engine. Swarm can suit a team already invested in Docker operations. Check how its deployment API and integrations cover the services the team needs.'],
      ['Compare what each scheduler owns', `All of these choices can start a container. The useful distinctions appear when it fails, needs a policy, or must reach another service.

| Choice | Benefit | Cost or dependency |
| --- | --- | --- |
| Compose with a host supervisor | Straightforward local parity and one-host operations | Host failover and traffic changes need other systems |
| Docker Swarm | Replicated services and overlay networking in the Docker stack | Requires managing managers, workers and Swarm-specific integrations |
| HashiCorp Nomad | A job scheduler with drivers for container and other workloads | Plan separate discovery and secret management integrations where needed |
| Amazon Elastic Container Service (ECS) | Managed scheduling with Amazon Web Services integrations | Task and service definitions and many integrations are AWS-specific |
| Kubernetes | Broad cluster API and extension ecosystem | Requires ownership of cluster add-ons, upgrades and operational policy |`],
      ['Compare complete workflows', 'Nomad can integrate with Consul for discovery and Vault for secrets. ECS services keep a specified number of tasks running and integrate with cloud load balancing and identity. Kubernetes uses separate workload, network and policy resources built around Kubernetes APIs. A migration can preserve image format while still requiring changes to service discovery, credentials, storage and release configuration.'],
    ],
    practice: [
      ['A team schedules both containerised APIs and other batch jobs and already runs Consul. Which option belongs on its shortlist, and what should it test?', 'Evaluate Nomad and the required task drivers and integration with the existing discovery stack. Test job placement, secrets, upgrades and failure recovery using representative work.'],
      ['Can a team switch from ECS to Kubernetes by copying only the image and its tag?', 'The image may run if compatible. Recreate the desired workload, network path, identities, data access, scaling and monitoring in the target platform. Record the digest to preserve exact artefact identity.'],
    ],
    sources: [
      ['Docker Docs · Swarm mode key concepts', 'https://docs.docker.com/engine/swarm/key-concepts/'],
      ['Docker Docs · Deploy a stack to a swarm', 'https://docs.docker.com/engine/swarm/stack-deploy/'],
      ['HashiCorp · What is Nomad?', 'https://developer.hashicorp.com/nomad/intro'],
      ['AWS · What is Amazon ECS?', 'https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html'],
      ['Kubernetes · Overview', 'https://kubernetes.io/docs/concepts/overview/'],
    ],
  }),
  lesson('managed-platforms', 'Managed clusters and managed execution', 'Compare who owns nodes, scaling and the runtime contract across managed platforms.', {
    concepts: [
      ['Managed Kubernetes retains the Kubernetes API', 'Amazon Elastic Kubernetes Service (EKS), Google Kubernetes Engine (GKE) and Azure Kubernetes Service (AKS) provide managed Kubernetes options. The provider operates the control plane. Node and add-on responsibilities vary by mode. A team can still use Kubernetes resources and extensions, but cloud identity, storage, networking and upgrade workflows affect portability. Determine who patches nodes and who maintains tenant policy before choosing a mode.'],
      ['Use a platform-shaped execution contract', 'Cloud Run and Azure Container Apps can run container images behind a managed endpoint or as jobs, within their platform contracts. AWS Fargate supplies managed task or Pod compute through integrations such as ECS or EKS. It is a compute option within those systems. These choices can reduce host operations and offer managed scaling, while imposing limits on workload shape, runtime privileges or networking. Test the container’s listen address, port, startup latency and durable storage assumptions.'],
      ['Measure total operating effort', 'An infrequent web app can benefit from scaling to zero on a suitable managed platform. A steady workload with latency constraints may need warm instances. An always-running system with custom networking or node agents may suit a cluster API where those extensions are supported. Compare predictable traffic and peaks separately, considering build and registry work, incident response, data transfer and dependency costs.'],
    ],
    practice: [
      ['Pages has irregular traffic and a 7-second warm-up, but its first request needs to finish within 2 seconds. What should the team test?', 'A cold start can consume more than the objective on its own. Test minimum warm capacity or reduce startup time, then measure behaviour at peak scale-out and after idle periods.'],
      ['The team adopts managed Kubernetes to avoid control-plane operations. Which security and application work still needs an owner?', 'Assign ownership for workload identity, permissions, image updates, policies, telemetry and data recovery. Confirm node and add-on responsibilities for the provider and mode.'],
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
  lesson('choose-a-stack', 'Capstone: design the Pages platform', 'Defend a stack by tracing a release, a request and a failure.', {
    concepts: [
      ['Start with a workload and constraints', 'Pages now has a stateless web service, a background renderer, and records that must survive replacement. Consider three deployments. The internal pilot can tolerate one host outage and has two maintainers. The public site sees bursts and needs a quick first response. The regulated edition needs scoped access, reviewed deployment changes and recovery across a zone failure. Each calls for a different ownership decision.'],
      ['Trace the system across three paths', 'For the pilot, build with a Dockerfile or buildpacks, publish a digest, and start the components with Compose on a monitored host. For a public bursty site, test a managed request service alongside a managed job or queue worker and database. For the regulated edition, consider a managed Kubernetes cluster with reviewed manifests, narrowly scoped identities and tested multi-zone placement. In each case trace the release from source to running digest, the request from client to healthy service, and recovery from an unavailable host or data store.'],
      ['Put a number on the uncertain claims', 'Write the latency, capacity, downtime and data-loss objectives alongside the stack choice. Suppose a renderer completes 10 documents per minute and a burst adds 300 queued documents. Three equally fast workers can clear that batch in 10 minutes with no new work, no cold start and no downstream contention. If new work arrives at 15 per minute, the net drain is 15 per minute, so the backlog lasts 20 minutes. Pick a platform that can meet the objective after including delays and dependencies.'],
    ],
    practice: [
      ['The pilot has one host, an overnight recovery target and a four-hour data-loss budget. What should the design include before launch?', 'Use a Compose definition and pinned image references to recreate the services. Store backups outside the host on a schedule of at most four hours under ideal execution, monitor successful backups, and test provisioning, restoration and route recovery in the overnight window.'],
      ['The regulated edition inherits three replicas in one zone and nightly backups. It needs to survive a zone outage with a ten-minute data-loss limit. What architecture decision matters first?', 'Plan data replication or recovery that meets the ten-minute recovery point across zones. Spread application replicas and reserve capacity where the data can still be reached. Then test a full zone-loss exercise including identity, routing and actual restoration.'],
      ['Write a release and recovery check for the bursty public site. What evidence would justify keeping the chosen platform?', 'Deploy the tested digest with production runtime settings, confirm requests reach a ready version, and load-test the first request after idle plus burst throughput. Interrupt a worker, verify safe retry without duplicate conversion, and test restoring the database. Compare the measured results and ownership burden with the stated objectives.'],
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
