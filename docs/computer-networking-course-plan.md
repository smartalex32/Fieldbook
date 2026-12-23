# Computer Networking course plan

## Audience and scope

For STEM professionals and software developers who can read simple code and do secondary-school arithmetic with powers of two. No networking or administration experience is assumed. The lesson sequence progresses from local forwarding to fault diagnosis and deployment choices. The default Fieldbook audience, SI units, international English and continuous implementation checkpoint apply. The course ID and municipal water/weather case are supplied by the brief.

The fictional Northbank station sends river-level and rainfall records via a field gateway to a municipal collector. Operations staff read a dashboard on another segment. All names and packet records are synthetic. 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 and 2001:db8::/32 appear only as documentation addresses. The code example uses 127.0.0.1 and an OS-assigned port. The browser models do not send traffic. The assessment case has no physical control path.

Estimated workload is 354 minutes. The 21 lessons total 264 minutes including worked practice, lab observations and lesson checks. Allow 35 minutes for seven unit assessments and 55 minutes for the capstone.

## Sources

All sources checked on 2026-12-03. See also the lesson-specific sections in the course Sources view. The two calendars inform scope independently of the protocol references.

- Stanford University, [CS144 Introduction to Computer Networking, Fall 2010 schedule](https://www.scs.stanford.edu/10au-cs144/sched/). Undergraduate core and labs.
- MIT OpenCourseWare, Hari Balakrishnan, [6.829 Computer Networks, Fall 2002 calendar](https://ocw.mit.edu/courses/6-829-computer-networks-fall-2002/pages/calendar/). Resource management, systems and engineering extensions.
- ITU-T, [Recommendation X.200, Basic Reference Model](https://www.itu.int/rec/T-REC-X.200-199407-I/en), in force. Open Systems Interconnection layers.
- IEEE, [Std 802.3-2022, Ethernet](https://standards.ieee.org/standard/802_3-2022.html), clause 3, and [Std 802.1Q-2022, Bridges and Bridged Networks](https://standards.ieee.org/standard/802_1Q-2022.html), clauses 8–9. Both base editions are listed as active. Frame structure, bridge forwarding, virtual LANs and tags.
- Linux kernel, [Ethernet Bridging](https://docs.kernel.org/networking/bridge.html). Bridge, VLAN and spanning tree behavior.
- IANA, [IPv4 Special-Purpose Address Space](https://www.iana.org/assignments/iana-ipv4-special-registry), [IPv6 Special-Purpose Address Space](https://www.iana.org/assignments/iana-ipv6-special-registry) and [Service Name and Transport Protocol Port Number Registry](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml). Address examples and assigned ports.
- NIST, Scarfone and Hoffman, [SP 800-41 Rev. 1, Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final), §§2–4. Stateful policy, proxies and verification.
- Docker, [Engine networking overview](https://docs.docker.com/engine/network/) and [Bridge network driver](https://docs.docker.com/engine/network/drivers/bridge/). Host and container boundaries, service names and port publishing.
- Kubernetes, [Service](https://kubernetes.io/docs/concepts/services-networking/service/) and [DNS for Services and Pods](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/). Stable service discovery and endpoint selection.
- Node.js, [Net API](https://nodejs.org/api/net.html) and [Stream API](https://nodejs.org/api/stream.html). Local sockets, buffered writes, read chunks and backpressure.
- Wireshark, [User’s Guide §6.12, Time Display Formats and Time References](https://www.wireshark.org/docs/wsug_html_chunked/ChWorkTimeFormatsSection.html). Capture timing and observation points.

### RFC status and topic ledger

Statuses are RFC Editor or IETF Datatracker maturity labels. Base documents with updates are linked for the specific behavior taught. The RFC information pages track updates and errata. TCP uses RFC 9293 after RFC 793, IPv6 uses RFC 8200 after RFC 2460, DHCPv6 uses RFC 9915 after RFC 8415, loss measurement uses RFC 7680 after RFC 2680, DNS terminology uses RFC 9499 after RFC 8499, and MLDv2 uses RFC 9777 after RFC 3810.

| Topics | Authoritative RFC citations and maturity |
| --- | --- |
| Internet layering, forwarding, IPv4, IPv6 and address architecture | [1122 §1.1.3](https://www.rfc-editor.org/info/rfc1122), [791 §3.1](https://www.rfc-editor.org/info/rfc791), [8200 §§3–5](https://www.rfc-editor.org/info/rfc8200), Internet Standards. [1812 §5](https://www.rfc-editor.org/info/rfc1812), Proposed Standard. [4291 §§2.2–2.7](https://www.rfc-editor.org/info/rfc4291), Draft Standard. |
| Prefixes, documentation space, next-hop resolution and discovery | [4632 §3.1 and §5.1](https://www.rfc-editor.org/info/rfc4632), Best Current Practice. [3021 §2](https://www.rfc-editor.org/info/rfc3021), Proposed Standard. [5737 §3](https://www.rfc-editor.org/info/rfc5737), [3849 §2](https://www.rfc-editor.org/info/rfc3849), Informational. [826](https://www.rfc-editor.org/info/rfc826), Internet Standard. [4861 §§4, 5.2, 7](https://www.rfc-editor.org/info/rfc4861), [4862 §5](https://www.rfc-editor.org/info/rfc4862), Draft Standards. [5942 §4](https://www.rfc-editor.org/info/rfc5942), Proposed Standard. |
| Routing and delivery scope | [2328 §§1–2](https://www.rfc-editor.org/info/rfc2328), [1112 §§2, 6](https://www.rfc-editor.org/info/rfc1112), [9776 §§2–4](https://www.rfc-editor.org/info/rfc9776) and [9777 §1](https://www.rfc-editor.org/info/rfc9777), Internet Standards. [4271 §§3, 9](https://www.rfc-editor.org/info/rfc4271), Draft Standard. |
| Transport, ports and recovery | [768](https://www.rfc-editor.org/info/rfc768) and [9293 §3](https://www.rfc-editor.org/info/rfc9293), Internet Standards. [8085 §§3.1–3.2](https://www.rfc-editor.org/info/rfc8085) and [6335 §6](https://www.rfc-editor.org/info/rfc6335), Best Current Practices. [5681 §§2–3](https://www.rfc-editor.org/info/rfc5681), Draft Standard. [9000 §§2, 5, 7, 9](https://www.rfc-editor.org/info/rfc9000), [9001 §4](https://www.rfc-editor.org/info/rfc9001), [9002 §§6–7](https://www.rfc-editor.org/info/rfc9002), Proposed Standards. |
| Naming, host configuration and translation | [1034 §§4–5](https://www.rfc-editor.org/info/rfc1034), [1035 §3](https://www.rfc-editor.org/info/rfc1035), [3596 §2](https://www.rfc-editor.org/info/rfc3596), [9915 §§5–6](https://www.rfc-editor.org/info/rfc9915), Internet Standards. [9499 §§4–6](https://www.rfc-editor.org/info/rfc9499) and [2606 §§2–3](https://www.rfc-editor.org/info/rfc2606), Best Current Practices. [2131 §§3.1, 4.4.5](https://www.rfc-editor.org/info/rfc2131), Draft Standard. [3022 §2](https://www.rfc-editor.org/info/rfc3022), Informational. |
| HTTP semantics, versions, TLS and identity | [9110 §§4, 7, 9, 15](https://www.rfc-editor.org/info/rfc9110), [9111 §4.2](https://www.rfc-editor.org/info/rfc9111) and [9112 §§2, 6](https://www.rfc-editor.org/info/rfc9112), Internet Standards. [9113 §§4–5](https://www.rfc-editor.org/info/rfc9113), [9114 §§1, 4](https://www.rfc-editor.org/info/rfc9114), [9846 §§1–2, 8](https://www.rfc-editor.org/info/rfc9846), July 2026 successor to RFC 8446, [9525 §6](https://www.rfc-editor.org/info/rfc9525), Proposed Standards. |
| Measurement and queueing | [3393 §§2–4](https://www.rfc-editor.org/info/rfc3393), Proposed Standard. [7680 §2](https://www.rfc-editor.org/info/rfc7680), Internet Standard. [6349 §§2–4](https://www.rfc-editor.org/info/rfc6349), Informational. [7567 §§1–3](https://www.rfc-editor.org/info/rfc7567), Best Current Practice. |
| Traffic policy and virtual networking | [2474 §3](https://www.rfc-editor.org/info/rfc2474), Proposed Standard. [2475 §§2–3](https://www.rfc-editor.org/info/rfc2475), [4594 §§2–4](https://www.rfc-editor.org/info/rfc4594), [7348 §§3–5](https://www.rfc-editor.org/info/rfc7348), Informational. |
| Diagnostic signals and path MTU | [792](https://www.rfc-editor.org/info/rfc792), [8201 §§3–4](https://www.rfc-editor.org/info/rfc8201), Internet Standards. [4443 §§3–4](https://www.rfc-editor.org/info/rfc4443), [8899 §§2–6](https://www.rfc-editor.org/info/rfc8899), Proposed Standards. |

## Coverage map

S refers to the Stanford schedule and M to the MIT calendar. This maps their calendar topics at the level taught here. Specialized mechanisms and advanced implementations appear under future candidates.

| Topic | Calendar | Lesson IDs or disposition |
| --- | --- | --- |
| Intro, internetworking, packet switching, IP/TCP split and datagrams | S week 1, M L1–2 | `network-paths`, `layering`, `ip-addresses`, `transport-choices` |
| Application protocols | S week 1 | `http-and-tls`, `socket-programming`, `distributed-delivery` |
| Reliability, stop and wait, sliding windows, end-to-end and assisted congestion control | S week 2 and labs 1–2, M L8–9, T5 | `tcp-state`, `latency-and-capacity`, `congestion-and-loss`; stop-and-wait and sliding-window algorithm implementation deferred. The lessons introduce cumulative acknowledgements, receive windows and sizing |
| Scaling IP, forwarding path, static and dynamic routing, routing in practice | S weeks 3–4 and labs 3–4, M L2–5 | `cidr-and-subnetting`, `routing-and-neighbours`, `diagnosing-a-path` |
| Router implementation and architecture | M L6 | Forwarding behavior in `routing-and-neighbours`; implementation deferred |
| Physical and link layers | S week 4 | `layering`, `ethernet-switching`; coding and physical implementations deferred |
| IPv6 and multicast routing and transport | S week 9, M T3 and L21–22 | `ip-addresses`, `routing-and-neighbours`, `delivery-scope`; advanced group routing deferred |
| DNS, resource discovery and other lookups | S week 5, M L18 | `dns-and-address-configuration`, `virtual-networks` |
| DCCP and NAT | S week 6 and lab 5 | `nat-and-endpoints`; DCCP deferred |
| Wireless, wireless routing, full duplex and cross-layer sensor dissemination | S weeks 6 and 11, M L19–20 | Deferred for standalone link and radio study |
| Queuing, caching and content distribution | S week 7, M L9–10 | `congestion-and-loss`, `quality-of-service`, `http-and-tls`, `distributed-delivery`; CDN internals deferred |
| Network coding | S week 7 | Deferred for a coding theory prerequisite |
| Defensive security and resilience | S weeks 8–9, M L7 and L22 | `http-and-tls`, `segments-and-policy`, `diagnosing-a-path`, `distributed-delivery` |
| Packet trains, traffic self-similarity, simulation and tools | M L11, L15, T1–2 | `latency-and-capacity`, `congestion-and-loss`, `diagnosing-a-path`; stochastic measurement and ns-2 exercises deferred |
| Adaptive applications, QoS models and properties | M L12–14 | `congestion-and-loss`, `quality-of-service`, `distributed-delivery` |
| Peer-to-peer networks, distributed hash tables, overlay routing and anonymity | M L16–17, T11 | Overlay terminology in `virtual-networks`; algorithms and anonymity deferred |
| Internet Today guest lecture and lab project | S week 11, M project calendar | `network-design-review` and the capstone provide an engineering synthesis; guest content deferred |

## Outline

Each arrow names a prerequisite lesson. “Figure” indicates a captioned structural illustration. Lesson checks assess the listed skill and the unit checks connect multiple lessons.

| Group and unit | Lesson ID and outcome | Prerequisite IDs | Media |
| --- | --- | --- | --- |
| Foundations · Local delivery | `network-paths` — distinguish endpoints, links, switches and routers | — | Figure, packet path |
| | `layering` — identify nested headers and their scopes | `network-paths` | Figure, packet path |
| | `ethernet-switching` — predict learning and frame forwarding | `layering` | Figure |
| Foundations · Internetworking | `ip-addresses` — read IPv4 and IPv6 addresses and identify scope | `layering` | — |
| | `cidr-and-subnetting` — derive a range and choose a matching route | `ip-addresses` | Prefix lab |
| | `routing-and-neighbours` — choose a next hop and resolve its link address | `cidr-and-subnetting`, `ethernet-switching` | Figure, packet path |
| Protocols · Transport and delivery | `delivery-scope` — choose unicast, broadcast or multicast | `routing-and-neighbours` | Figure |
| | `transport-choices` — choose UDP, TCP or QUIC by service properties | `delivery-scope` | Figure |
| | `tcp-state` — infer states and acknowledgements from an exchange | `transport-choices` | TCP state lab |
| Protocols · Networked applications | `dns-and-address-configuration` — distinguish name resolution from address configuration | `routing-and-neighbours`, `transport-choices` | DHCP state lab |
| | `nat-and-endpoints` — reason about forward and reverse translation | `tcp-state`, `dns-and-address-configuration` | Figure |
| | `http-and-tls` — trace an HTTPS request and its identity boundary | `dns-and-address-configuration`, `transport-choices` | Figure |
| Protocols · Programming and time | `socket-programming` — run a framed exchange on loopback | `tcp-state`, `http-and-tls` | Runnable example |
| | `latency-and-capacity` — calculate delay, throughput and goodput | `socket-programming` | Figure, queue lab |
| | `congestion-and-loss` — assess overload, variation and loss | `latency-and-capacity` | Queue lab |
| Operations · Deploying and sharing networks | `segments-and-policy` — trace a permitted request through defensive policy | `nat-and-endpoints`, `http-and-tls` | Figure, topology lab |
| | `virtual-networks` — trace discovery, a listener and a published port | `segments-and-policy`, `socket-programming` | Figure, topology lab |
| | `quality-of-service` — evaluate class scheduling and overload trade-offs | `congestion-and-loss`, `segments-and-policy` | Queue lab with priority option |
| Operations · Engineering evidence | `distributed-delivery` — define retries, deadlines and deduplication | `quality-of-service`, `http-and-tls` | Figure |
| | `diagnosing-a-path` — locate the first unconfirmed stage in synthetic evidence | `virtual-networks`, `distributed-delivery` | Topology lab |
| | `network-design-review` — compare isolation, performance and recovery options | `diagnosing-a-path`, `quality-of-service` | Figure |

## Figures

Most lessons have two to four drawings, and each sits after the concept it explains. The lesson's main figure uses `figureAfter`. The others use `conceptFigures`. Titles and captions are in `content/diagrams.js`. The drawings are in `figures/`.

## Labs and expectations

- **Packet path**. Step through an IPv4 packet from a sensor via an Ethernet switch, router and collector link. IP endpoints stay fixed, the switch preserves the frame addresses, and the router replaces the local link addresses and decreases time to live from 64 to 63. Neighbour caches and routes are populated. Step controls always work, playback starts only on request and reduced-motion preference makes the marker jump between stops.
- **Prefix boundaries**. Select a documentation host and adjust the IPv4 prefix from /0 to /32. The default 192.0.2.77/26 spans .64–.127 with 64 addresses. /31 is a two-address point-to-point case and /32 is a single-address prefix. The range is mathematical and large prefixes can span reserved and otherwise special addresses.
- **Switch learning**. Choose a sender and receiver among four devices on one switch. The first frame to an unknown receiver leaves on every other port. The switch learns each sender, so the reply leaves on one port. Entries do not age in the model.
- **Loss recovery**. Lose one of six packets under UDP, TCP or QUIC. Packets leave 10 ms apart, travel for 25 ms and arrive 50 ms later when resent. With packet 2 lost, the first alert is readable at 85 ms under TCP and 45 ms with separate QUIC streams. Recovery timers and congestion control are omitted.
- **TCP states**. Step the client and collector through a normal handshake, a lost initial SYN with a retransmission, or an orderly client-initiated close. Synthetic sequence numbers start at 100 and 700. The state list omits options, timers and simultaneous close.
- **DHCP states**. Step through discovery, offer, request and acknowledgement, or compare an unacknowledged request and renewal. Fixed initial lease, server and timing abstractions.
- **Record framing**. Cut two 43-byte newline-terminated records into equal reads of 5 to 86 bytes. A read can bring part of a record, or both at once.
- **Deployment topology**. Choose a client and destination, introduce a dependency failure and locate the first gate evaluated by the simplified topology. Default sensor to collector succeeds. An operations-to-collector request is denied at the firewall. The diagram assumes one route, one service port and independent evidence gates.
- **Queue and service**. Adjust offered rates, a finite buffer and the bottleneck capacity. Compare proportional sharing and strict alert priority in a deterministic one-second fluid queue. Defaults admit 6 Mb/s bulk and 1 Mb/s alerts into an 8 Mb/s link with no queue. At 10 Mb/s bulk and 1 Mb/s alerts, an initially empty 4 Mb buffer fills in about 1.33 s under 8 Mb/s service, dropping 2 Mb by 2 s. No real congestion controller or packet scheduler is emulated.
- **Retry and receipt**. Lose nothing, the request or the receipt, then retry with a new or unchanged ID. Only a lost receipt with a new ID stores the reading twice.

## Notation and scenario conventions

| Symbol | Meaning |
| --- | --- |
| \(p,N\) | IPv4 prefix length in bits and inclusive block size in addresses |
| \(L,C\) | Frame length at the measured link boundary in bits and link capacity in bits/s |
| \(d,v\) | Link length in metres and propagation speed in metres/s |
| \(T_s,T_p,T_q,T_f,T_o,T_{rtt},T_{fill}\) | Serialisation, propagation, queueing, processing, observation duration, round-trip time and buffer fill time in seconds |
| \(D,G,A\) | Measured throughput, useful goodput and offered rate in bits/s |
| \(B,Q\) | Buffer capacity and instantaneous backlog in bits |
| \(n_s,n_l\) | Sent and lost packet counts at stated observation points |
| \(W\) | In-flight data budget in bytes, with an explicit round-trip interval |

Northbank example rates, routes, policies, timing and packet records are invented teaching inputs. The wired-only design and the alert fallback design in the capstone are scenario options. Numeric worked results follow the stated formulas and carry units.

## Nearby Fieldbook courses

- [Security+ network and system primer](../src/courses/security-plus/content/preparation.js) refreshes vocabulary. Use [objective 3.2](../src/courses/security-plus/content/domain-3.js) for defensive infrastructure controls and [defensive casework](../src/courses/security-plus/content/preparation.js) for incident evidence. Their routes are [primer](#course/security-plus/network-and-system-primer) and [controls](#course/security-plus/objective-3-2).
- [Containerization traffic and service discovery](#course/containerization/network-traffic) rehearses host port publishing and same-network service names through the app delivery workflow.
- [Software Architecture & System Design deployment boundaries](#course/software-architecture-system-design/deployment-boundaries) builds on network traces to explain deployment units, failure scope and recovery ownership.

## Future candidates

Transport and router implementations, dynamic convergence internals, multicast routing protocols, DCCP, radio access and wireless routing, coding theory, CDN internals, packet-train experiments, stochastic traffic and simulation, peer-to-peer overlays and anonymity, and guest-lecture-specific material. Each requires additional prerequisites or an isolated implementation environment.

## Excluded topics

Offensive workflows, intrusion, exploit development, vulnerability reproduction, and malware propagation. The course focuses on engineering and defensive validation.

## Review record

Radar calibration used 3 concepts and 2 questions in each of `what-is-radar` and `how-an-echo-measures-distance` (detection, range, echo; pulse, round-trip delay and propagation speed). Their activities step the signal and contrast two target ranges. `pulse-echo` uses 4 concepts and 3 questions (slant range, pulse width, bin spacing and unambiguous range). `iq-phasors-spectra` uses 3 and 3 (I/Q, phase, aliasing and observation time). Their manifest lab entries point to pulse and I/Q models without custom prompt text in those two lesson records.

Author review on 2026-12-03 checked prerequisites, question alignment and the worked arithmetic against the pure models. The ten focused checks validate the standalone manifest, equations and model outcomes. The loopback example prints `accepted` and exits. The repository Node and browser suites pass with the existing registry. An in-memory Vite registration compiles the course’s lazy assets and exercises all 21 lessons, available labs, reference, sources and capstone at 320 px and 1280 px in both themes. The integrated browser evidence is recorded in the Batch 3 roadmap.

Independent technical AI review by Codex Sol on 3 December 2026 covered all 21 lessons, 13 figures, six labs and the scored assessments. It verified 231 subnet ranges, queue and QoS benchmarks, the loopback fixture and the Node suite. Integration separates observed HTTP responses from operation outcomes, makes fallback standby explicit during the capstone burst, processes one newline-delimited record regardless of receive chunking, updates TLS 1.3 and multicast references, and clarifies forwarding and IPv6 next-hop rules. Human subject-matter expert approval is pending.

On 3 December 2026 Claude Sonnet independently reviewed all 21 lessons, assessments, lab models, glossary and plan. Integration defines delivery scope and link terms before use, adds cross-lesson assessment tasks and tighter distractors, practises window sizing and unequal path outcomes, and adds a controlled evidence reveal for diagnostics. The capstone now separates the healthy burst from failover and draws on a worked detection-to-receipt budget. The container topology exercise isolates listener scope, while the text and reference material cover bridge and port mapping. Additional worked examples expand switching, transport, naming, HTTPS and policy.
