import { lesson, reference, rfc } from './lesson.js';

export const deployment = [
  lesson({
    id: 'segments-and-policy',
    title: 'Segment the station and enforce policy',
    summary: 'Separate local forwarding domains and make the permitted crossings explicit.',
    outcome: 'Trace how a VLAN, routed firewall and reverse proxy affect different parts of a request.',
    minutes: 13,
    prerequisites: ['nat-and-endpoints', 'http-and-tls'],
    figureAfter: 'Define the shared and separated paths',
    lab: 'deployment-topology',
    labPrompt: 'Trace the sensor to the collector, then try the operations client to the same destination. Change the operations destination to the dashboard and compare the result.',
    intuition: "A sensor can send a reading to a collector without being allowed to reach every other service. First draw which devices share a local link, then name the permitted requests where those links meet.",
    conceptFigures: {
      'Apply defensive policy at the crossing': 'policy-matrix',
      'Separate mediation and distribution': 'proxies-and-balancers',
    },
    concepts: [
      ['Define the shared and separated paths', 'A network segment is a portion of the network with a shared local delivery or policy boundary. A **virtual local area network (VLAN)** divides Ethernet forwarding into separate logical domains. \n\nThe word port here means a socket on the switch. It is not the TCP or UDP port number that identifies a program. A typical access port carries one VLAN for an attached device. A trunk between network devices can carry frames for several VLANs, so each frame carries a small label, called a **tag**, that names its VLAN. The usual tag format is IEEE 802.1Q. A broadcast in the field VLAN stays within its forwarding domain. For routed communication between VLANs, devices need a network-layer path (OSI layer 3). Map the Ethernet domain and Internet Protocol subnet explicitly.'],
      ['Apply defensive policy at the crossing', 'A **stateful firewall** tracks permitted traffic and can allow its replies according to connection state. A simple packet filter uses rules based on packet fields and direction. Northbank permits station clients to submit to the collector on the approved transport and service port. Operations clients reach the dashboard. Check return rules, cover both address families and verify that key service paths work. VLAN membership serves as one part of segmentation. Application clients still need authentication and authorisation.'],
      ['Separate mediation and distribution', 'A **forward proxy** sends requests on behalf of clients. A **reverse proxy** faces clients on behalf of servers and can apply request policy or end Transport Layer Security (TLS). A **load balancer** distributes connections or requests among eligible backends, using transport or application information depending on its design. Health checks determine the set of eligible targets and can miss failures that only affect real requests. Track client-side and backend-side results separately.'],
    ],
    examples: [{ title: 'Read a policy row with its return path', text: 'Field → collector on TCP 8443: permit the request and allow its tracked replies. Operations → dashboard on TCP 443: permit the request and tracked replies. Operations → collector: deny. Test the required allowed and denied crossings and separately test credentials at each allowed service.' }],
    practice: [
      ['The same trunk carries field and operations traffic. Which component controls whether an operations client reaches the field collector?', 'The trunk carries the VLANs while keeping frame forwarding domains separate. The routed firewall at the crossing applies the access policy to permitted inter-domain paths.'],
      ['A proxy accepts 120 connections/s. Three backends share them evenly. A health check removes one backend. What changes in the ideal model?', 'Load rises from 120/3 = 40 to 120/2 = 60 connections/s per surviving backend. Verify they can sustain that rate. Real balancing may be uneven.'],
    ],
    check: ['Which control directly decides whether the operations subnet may open a collector connection?', ['A routed firewall rule at the crossing', 'The presence of an 802.1Q tag on the trunk', 'The load balancer health probe interval'], 0, 'The firewall checks the attempted crossing against policy. Tags identify forwarding domains and health probes help select backends.'],
    sources: [reference('IEEE 802.1Q-2022 · VLAN bridging and tags, clauses 8–9', 'https://standards.ieee.org/standard/802_1Q-2022.html'), reference('NIST SP 800-41 Rev. 1 · Firewall technologies and policy, §§2–4', 'https://csrc.nist.gov/pubs/sp/800/41/r1/final'), rfc(9110, '§3.7', 'HTTP intermediaries')],
  }),
  lesson({
    id: 'virtual-networks',
    title: 'Virtual links and container discovery',
    summary: 'Follow a request through the virtual links and address choices that connect it to a container.',
    outcome: 'Identify the distinct roles of local loopback, a virtual interface, a service name and port publishing.',
    minutes: 13,
    prerequisites: ['segments-and-policy', 'socket-programming'],
    figureAfter: 'Name the boundary before choosing the address',
    lab: 'deployment-topology',
    labOptions: { initialFault: 'listener' },
    labModelNote: 'The topology lab isolates listener scope. Use the worked names and endpoints to reason about bridges and host port mappings.',
    labPrompt: 'Start with the collector listening only on its own loopback. Follow the path to the listener stage, then choose Healthy and inspect the confirmed path.',
    conceptFigures: {
      'Choose service identity independently of instance address': 'stable-service-name',
      'Trace overlays as two paths': 'overlay-packet',
    },
    intuition: 'One computer can contain several small networks made only of software. Each container has its own addresses and its own idea of “this machine”. Most confusion disappears once you ask which of those networks you are standing in.',
    concepts: [
      ['Name the boundary before choosing the address', 'A **container** is a program packaged to run in its own isolated space on a shared computer. Docker is a common tool for running them.\n\nA Linux **network namespace** gives processes a separate view of interfaces, addresses, routes and sockets. A **virtual Ethernet pair** acts as a software link between two interfaces. An endpoint can attach to a software **bridge**, which forwards Ethernet frames between its ports. With the usual Docker bridge networking, inside loopback belongs to that namespace. A collector bound only to 127.0.0.1 inside its container cannot receive a connection addressed to its bridge-facing interface.'],
      ['Choose service identity independently of instance address', 'Containers are often replaced, and each new one gets a new address. Other programs therefore use a name. On a user-defined Docker bridge, an embedded Domain Name System (DNS) resolver can map container names or aliases for peers on that network. Docker port publishing configures access from a host address and port to a container port. \n\nLarger systems spread containers over many computers. Kubernetes is one tool that manages them. Inside a Kubernetes cluster, a Service usually provides a stable name and a stable service address while forwarding to changing endpoints. Service reachability still depends on policy, listeners and ready endpoints.'],
      ['Follow the field sensor through the receiving host', `In [Routing and next-hop resolution](#course/computer-networking/routing-and-neighbours), the field sensor 192.0.2.77/26 reaches collector address 198.51.100.40 via next hop 192.0.2.65. Now run the collector inside a container on the receiving host. The client still dials 198.51.100.40:8443.

| Layer or boundary | Address interpreted there |
| --- | --- |
| Sensor application | Uses the published collector address and TCP port, 198.51.100.40:8443 |
| Physical underlay | The first Ethernet frame goes to the gateway’s link address, resolved for 192.0.2.65. Routers forward the packet toward host 198.51.100.40 |
| Receiving host | The published port maps host 198.51.100.40:8443 to 172.18.0.5:8443 on its local bridge |
| Container interface | A virtual link delivers the translated connection to 172.18.0.5. The collector must listen on port 8443 on that interface or all IPv4 interfaces |
| Collector application | Reads and validates the request after its listener accepts the connection |

A dashboard container on the same bridge can use **collector:8443**, resolved by the bridge’s DNS to 172.18.0.5. Loopback 127.0.0.1 points back to whichever namespace uses it, so the same string has different destinations for host and container.`],
      ['Trace overlays as two paths', 'A network **overlay** carries a logical network over an underlying network by encapsulating inner traffic in outer packets. Virtual Extensible LAN (VXLAN) is one example. The underlying path must reach the tunnel endpoints and support the larger packet, or the overlay must use an effective maximum transmission unit (MTU) that leaves room for added headers. Virtual machines can also attach virtual interfaces to a software switch or use host translation. The delivery context determines which trace to inspect.'],
    ],
    practice: [
      ['A sensor reaches a host’s published port, and a trace shows the host sent the translated packet to the collector’s bridge address. The collector listens on 127.0.0.1:8443 inside its container. Which boundary stops the request?', 'The published mapping and bridge path reached the container’s network namespace. The process has bound only container loopback, which cannot accept a packet arriving at the bridge-facing address. Check the listener binding at the destination.'],
      ['A dashboard and a collector run in separate containers on the same user-defined bridge. Why does a dashboard connection to 127.0.0.1:8443 miss the collector?', 'The address points to the dashboard’s own namespace. Use the collector’s service name and listening container port, and ensure that the collector listens on its container-facing interface.'],
      ['A tunnel adds 50 B of overhead to each inner packet under the model’s assumptions. The underlying path carries at most 1500 B per outer packet. What is the largest inner packet that fits?', '1500 B − 50 B = 1450 B for this model. Count the actual encapsulation and link conventions before using this number in a deployment.'],
    ],
    check: ['The service name resolves to the expected service address. Which check can confirm whether the expected process can accept connections?', ['Verify listener binding and backend readiness', 'Check the length of the resolver cache timer only', 'Check whether the host has a second physical interface'], 0, 'Discovery only identifies the service address. Listener scope, policy and readiness govern the remaining path.'],
    sources: [reference('Docker Engine · Networking overview and published ports', 'https://docs.docker.com/engine/network/'), reference('Docker Engine · Bridge network driver and user-defined bridges', 'https://docs.docker.com/engine/network/drivers/bridge/'), reference('Kubernetes · Service and headless Services', 'https://kubernetes.io/docs/concepts/services-networking/service/'), reference('Kubernetes · DNS for Services and Pods', 'https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/'), rfc(7348, '§§3–5', 'VXLAN scope and encapsulation')],
  }),
  lesson({
    id: 'quality-of-service',
    title: 'Quality of service under shared load',
    summary: 'See which traffic waits when alerts and bulk readings compete for the same link.',
    outcome: 'Compare shared service and strict priority under overload and identify guardrails.',
    minutes: 13,
    prerequisites: ['congestion-and-loss', 'segments-and-policy'],
    lab: 'queue-and-service',
    labOptions: { allowPriority: true, initialBulk: 10 },
    labPrompt: 'Leave the offered rates at 10 Mb/s bulk and 1 Mb/s alerts. Switch from Shared service to Alert priority. Increase alert load towards link capacity and watch the bulk arrow leaving the queue.',
    conceptFigures: {
      'Define the service outcome': 'traffic-classes',
      'Schedule scarce service': 'schedulers',
      'Control traffic at the boundary': 'shape-or-police',
    },
    intuition: 'At a busy checkout, a priority lane helps the people in it by making others wait longer. The shop has not hired anyone. Quality of service works the same way: it chooses who waits.',
    concepts: [
      ['Define the service outcome', '**Quality of Service (QoS)** uses traffic treatment to support objectives such as alert delay or bulk throughput. A class groups packets with similar treatment. The Differentiated Services Code Point (DSCP) occupies six bits of the Differentiated Services field in Internet Protocol headers and can tell each router which rule to apply. Each administrative domain decides which markings it trusts or rewrites. An end-to-end delay target needs a budget spanning every relevant hop.'],
      ['Schedule scarce service', '**Scheduling** decides which waiting traffic receives link time. A strict priority class is served before lower classes, so an unbounded priority stream can starve bulk traffic. Weighted service can give each busy class a share and lend unused service to others. Compare each class’s maximum sustainable rate and delay under the expected offered load. Neither policy adds link capacity.'],
      ['Control traffic at the boundary', '**Shaping** delays excess traffic to fit a desired rate or burst budget. **Policing** checks conformance and may drop or remark excess traffic. Give Northbank alerts a bounded class at the station edge and reserve room for bulk delivery. Test ordinary load and a storm burst. Report dropped work and deadline misses separately for both classes.'],
    ],
    examples: [{ title: 'Compare shared service and priority', text: 'With a 10 Mb/s bulk offer and 1 Mb/s alerts on an 8 Mb/s service, shared proportional service gives alerts 8 × 1/11 ≈ 0.73 Mb/s in the first interval. Strict priority serves all 1 Mb/s of alerts and leaves 7 Mb/s for bulk. If alerts can saturate the link, a bulk minimum still needs an explicit policy.' }],
    practice: [
      ['An 8 Mb/s link serves a 1 Mb/s priority class first. Bulk offers 10 Mb/s continuously. How much service is left for bulk in the simple model?', '8 − 1 = 7 Mb/s. Bulk’s outstanding work grows at 3 Mb/s until it is discarded or reduced.'],
      ['The priority class alone offers 9 Mb/s against an 8 Mb/s link. What happens to bulk under strict priority?', 'No service is left while priority traffic remains continuously backlogged. A bounded priority class or a measured minimum share can preserve bulk service.'],
    ],
    check: ['Which policy change limits starvation when alert markings are applied too broadly?', ['Allow every marked alert to keep strict priority', 'Increase the bulk queue without changing service', 'Constrain admitted alert traffic or allocate minimum bulk service'], 2, 'A limit on priority demand or an explicit minimum for bulk protects its ability to make progress.'],
    sources: [rfc(2474, '§3', 'Differentiated Services field'), rfc(2475, '§§2–3', 'Classification, conditioning and per-hop behavior'), rfc(4594, '§§2–4', 'Classes and service configuration')],
  }),
];

export const operations = [
  lesson({
    id: 'distributed-delivery',
    title: 'Deliver readings across failures',
    summary: 'Handle a missing reply without storing the same reading twice or retrying forever.',
    outcome: 'Define what an accepted reading means and what happens if the confirmation is lost.',
    minutes: 13,
    prerequisites: ['quality-of-service', 'http-and-tls'],
    figureAfter: 'Choose a retry contract',
    lab: 'retry-and-receipt',
    labPrompt: 'The receipt is lost and the station retries with a new ID. Count the stored rows. Switch to the same ID and compare. Then lose the request instead and explain why the ID no longer changes the result.',
    conceptFigures: {
      'The receipt can be lost after storage': 'request-or-publish',
      'Budget time and unfinished work': 'deadline-budget',
    },
    intuition: 'You post a form and hear nothing back. Did the form get lost, or only the reply? Sending it again is safe only if the office can tell that it is the same form.',
    concepts: [
      ['The receipt can be lost after storage', 'A distributed system spans processes with independent failures. In **request–reply**, a client sends an operation and waits for the result. A timeout means that the client has no timely result. The operation may have reached the collector and committed. In **publish–subscribe**, a producer sends to a topic and interested consumers receive through a broker or supported distribution path. Decide whether the broker acknowledgement means buffered, durable or delivered to a consumer.'],
      ['Choose a retry contract', 'An **idempotent** operation has the same intended effect when repeated. For reading submission, an application can give each observed record a stable ID and save the ID and the reading in one all-or-nothing write. If a retry repeats the ID and payload, return the earlier outcome. If the same ID comes with different data, define how the collector reports that conflict. Keep the record of accepted IDs for as long as the sender may try again. A transport acknowledgement or a broker delivery guarantee alone cannot establish exactly one application effect.'],
      ['Budget time and unfinished work', 'A **deadline** bounds the total time available. An attempt timeout bounds a single wait. Backoff increases spacing between retries and random variation in retry timing can prevent clients from restarting in lockstep. Bound queue size and retry count. Live dashboard readings may value freshness over historical completeness, while durable archive submissions can replay after connectivity returns. Track the age of an item, unfinished work and missed post-recovery deadlines.'],
    ],
    examples: [{ title: 'Replay with the same application identity', text: 'The collector durably stores NB-105 but its receipt is lost. The station retries NB-105. The collector looks up that same ID and returns its recorded outcome. The exchange uses two requests, while the storage evidence shows one effect.' }],
    practice: [
      ['The station gives delivery 3 s total, waits 1 s per failed attempt and backs off 0.4 s after the first failure. How much budget remains after two full failures?', 'Two waits and one pause consume 2.4 s, leaving 0.6 s. Any other work or delay must fit in that remainder.'],
      ['Reading NB-358 was written before the reply timed out. What identifying data should a retry carry?', 'Use the same stable record ID and payload. The collector can then recognize a retry of NB-358.'],
      ['A station retries NB-358 with the same ID and payload after the first receipt times out. What result shows the collector handled that retry correctly?', 'The collector returns the prior receipt and its store still contains one accepted reading for NB-358.'],
    ],
    check: ['A collector confirms only after a durable write. A retry arrives with the same reading ID and payload. Which outcome matches the contract?', ['Record a second reading with the same ID', 'Return the stored outcome for that reading', 'Delete the old reading before accepting the retry'], 1, 'Stable IDs and atomic deduplication let repeated delivery preserve one intended effect.'],
    sources: [rfc(9110, '§9.2.2', 'Idempotent methods and retry semantics'), rfc(8085, '§3.1', 'Rate response and retransmission considerations'), reference('MIT 6.829 · L8 and L12, congestion and adaptive applications', 'https://ocw.mit.edu/courses/6-829-computer-networks-fall-2002/pages/calendar/')],
  }),
  lesson({
    id: 'diagnosing-a-path',
    title: 'Diagnose from staged evidence',
    summary: 'Follow a single request using traces and logs, and find the first step you cannot confirm.',
    outcome: 'Propose a narrow follow-up observation and distinguish evidence from a possible explanation.',
    minutes: 13,
    prerequisites: ['virtual-networks', 'distributed-delivery'],
    lab: 'deployment-topology',
    labOptions: { initialFault: 'name', initialOperatorEvidence: false },
    labPrompt: 'Compare Missing name record and Backend unavailable. Start with client evidence and identify the last confirmed stage. Name an operator log you would request, then turn on operator evidence to compare it with your hypothesis.',
    conceptFigures: {
      'Start with a known transaction': 'evidence-stages',
      'Read signals with their limits': 'traceroute-probes',
      'Test one change in an isolated copy': 'packet-too-big',
    },
    intuition: '“The network is down” could mean a missing name, a blocked port or a stopped program. Checking the stages in order shows the last one that worked, and that tells you where to look next.',
    concepts: [
      ['Start with a known transaction', 'Name the client, address family, service name, port, time window and expected application response. Confirm local link and address configuration first. In the lab the resolver is reachable, so observe name resolution, then the route and neighbour to the service, firewall, listener and Transport Layer Security (TLS), HTTP response and successful service operation. Some observations depend on each other and others can be checked independently. Record the capture location and direction when interpreting addresses and timing.'],
      ['Read signals with their limits', 'Internet Control Message Protocol (ICMP) reports selected network conditions and supports echo requests and replies. An echo reply shows one kind of reachability. Traceroute sends probes with successively larger hop budgets. A forwarding node that exhausts the budget may send Time Exceeded. A missing reply can coexist with successful forwarding of packets that still have sufficient budget. A completed Transmission Control Protocol (TCP) handshake shows that a transport endpoint answered. A reset indicates an active rejection or interruption in the observed exchange. A timeout leaves several possibilities, including policy drop, loss or a broken return path.'],
      ['Test one change in an isolated copy', 'For small requests that work while large ones stall, compare the path maximum transmission unit (MTU), tunnel overhead and packet-too-big feedback. In an isolated model, a 1500 B outer path and 50 B of tunnel overhead leave a 1450 B inner packet limit. A 1470 B packet can stall if size feedback never reaches the sender, while a 1200 B packet passes. Use synthetic observations or an isolated environment you own. Check the same request before and after one corrective change. Correlate logs using request IDs or translate the tuples at the observation boundary. Preserve the evidence about which stages were actually observed.'],
    ],
    examples: [{ title: 'A synthetic Northbank trace', text: '| Time | Observation | Evidence |\n| --- | --- | --- |\n| 0 ms | Resolver at 192.0.2.66 returns 198.51.100.40 for collector.example | Name answered |\n| 11 ms | Sensor records TCP connection established | Transport answered |\n| 28 ms | TLS endpoint identity verified | Protected session reached intended edge |\n| 39 ms | Edge responds HTTP 503 with request ID NB-358 | Application boundary replied |\n\nThe first unconfirmed outcome is successful submission. Compare proxy upstream selection, matching backend logs and ready endpoints for NB-358. Client-side evidence alone cannot tell whether the backend saw it.' }],
    practice: [
      ['A lab client resolves the name but receives no SYN-ACK after sending repeated SYNs. What record could confirm a local policy denial?', 'Check the routed firewall decision for the actual connection tuple in that direction.'],
      ['A lab client sends repeated SYNs but receives no SYN-ACK. What trace evidence would point to a broken return path after the request reached the collector?', 'A collector-side trace showing a sent SYN-ACK establishes that the reply left. Compare later observations along the return path to locate where it stopped.'],
      ['A hop fails to answer a time-exceeded probe, but the next hop responds. Must the missing hop be the fault?', 'No. The missing response only tells you that this probe did not return its expected message. Replies from farther along demonstrate that some traffic passed the intervening network.'],
    ],
    check: ['A proxy and client complete TLS. The proxy replies 503 with an ID. Which next observation best tests why the intended operation failed?', ['Repeat the DNS lookup from an unrelated client', 'Read the switch manufacturer name', 'Correlate proxy upstream and backend evidence for the same ID'], 2, 'The request reached the HTTP edge. Correlated upstream evidence can distinguish an unavailable backend from a response returned after reaching one.'],
    sources: [rfc(792, 'Time Exceeded and Echo', 'ICMP messages'), rfc(4443, '§§3–4', 'ICMPv6 errors and echo'), rfc(8201, '§§3–4', 'IPv6 path MTU discovery'), rfc(8899, '§§2–6', 'Datagram path MTU discovery'), reference('Wireshark User’s Guide §6.12 · Time display and references', 'https://www.wireshark.org/docs/wsug_html_chunked/ChWorkTimeFormatsSection.html')],
  }),
  lesson({
    id: 'network-design-review',
    title: 'Review a station network design',
    summary: 'Compare designs using clear service targets, a stated failure and evidence someone else could reproduce.',
    outcome: 'Write a design decision that explains its failure scope, service capacity and validation plan.',
    minutes: 12,
    prerequisites: ['diagnosing-a-path', 'quality-of-service'],
    figureAfter: 'Compare shared points of failure',
    conceptFigures: {
      'Turn service goals into measurements': 'survivor-percentile',
      'Make recovery observable': 'failover-budget',
    },
    intuition: 'A design can look safe on paper because it has two of everything. The useful question is what the two still share, and whether you would notice if one of them failed.',
    concepts: [
      ['Compare shared points of failure', 'A **failure domain** is the set of functions impaired by one failure. Separating alerts from bulk traffic with two virtual local area networks reduces their shared broadcast scope. If both segments still cross one field uplink, an uplink failure still removes both services. Independent paths only reduce that risk if their power, route and recovery mechanisms are also suitably independent. Draw the dependencies that both options share.'],
      ['Turn service goals into measurements', 'Choose the population, time window and measurement point for each target. A percentile such as p95 describes an upper boundary for about 95% of observations. State how it was calculated. Report sample count, late and lost readings and the load in that window. A latency percentile computed only over successes can improve during an outage if the slowest readings are all lost. Pair it with the service’s success rate.'],
      ['Make recovery observable', 'A design review should compare overload and failure cases as well as normal operation. Northbank can use a bounded priority class for alerts and a local queue for eventual replay of archived readings. A second route might preserve service, but stateful translation or ongoing connections may fail over differently from fresh connections. Write an acceptance check for both traffic classes, a failure detection bound and a recovery check that counts unique accepted readings.'],
    ],
    examples: [{ title: 'Budget a failover acknowledgement', text: 'A synthetic monitor probes every 0.5 s and switches after two missed replies. Allow up to 1.0 s to detect failure and 0.3 s to select the fallback. A reconnect and first application receipt needing three 0.10 s round trips add 0.30 s. This totals 1.60 s, leaving 0.40 s of a 2 s requirement for processing, queueing and other margin. Correlate failure and receipt times on comparable clocks and check repeated trials. Retry backoff or waking a radio link can invalidate the budget.' }],
    practice: [
      ['Two VLANs use the same switch, power supply and 8 Mb/s uplink. An otherwise identical design adds an independent wireless route for alerts. Which fault can the second design address?', 'It can cover loss of the wired path when the alert sender, receiver and alternate path remain available and policy and detection support switching. Shared components still need their own failure analysis.'],
      ['The successful-delivery p95 improves from 120 ms to 80 ms while completion falls from 99% to 70%. What should the review conclude?', 'Successful samples are faster in the measured population, but completion fell sharply. Check the withheld or failed readings before claiming improved service.'],
    ],
    check: ['Which evidence best supports a claim that an alert fallback works during uplink loss?', ['Two VLAN names displayed in the topology', 'A baseline and an isolated uplink-loss run with time to verified delivery', 'A larger buffer size in the steady-state diagram'], 1, 'The controlled failure and timed application result demonstrate the relevant operating claim.'],
    sources: [rfc(6349, '§§2–4', 'Measurement conditions and performance'), rfc(7680, '§2', 'Loss observation'), reference('MIT 6.829 · L21–22, scalability and robustness', 'https://ocw.mit.edu/courses/6-829-computer-networks-fall-2002/pages/calendar/')],
  }),
];
