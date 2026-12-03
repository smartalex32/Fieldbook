import { question } from './lesson.js';

function assessment(id, title, description, items) {
  return {
    id,
    title,
    description,
    questions: items.map(([itemId, lessonId, ...data]) => question(lessonId, itemId, data)),
  };
}

export const localCheck = assessment('local-delivery-check', 'Trace local delivery',
  'Use the model of layers to predict what a switch forwards.', [
    ['forwarding', 'ethernet-switching', 'A switch with an empty table sees a frame from the sensor on port 1 to the router on port 2. What can it learn and forward?', ['Learn the sensor on port 1 and flood the frame', 'Learn the router on port 2 and forward to it', 'Learn both endpoints and forward to port 2'], 0, 'The first source is observed on ingress. Until a frame from the router reveals its port, its destination is unknown.'],
    ['routed-path', 'network-paths', 'A sensor sends across a router to a remote collector. What destination does its first-hop frame use?', ['The collector’s application service address', 'The router’s address on the sensor link', 'The collector’s link address on the remote link'], 1, 'The packet carries the remote destination, while the first link delivers the frame to the local router.'],
    ['layer', 'layering', 'The gateway forwards the packet onto another Ethernet network. Which pair normally changes?', ['The transport source and destination ports', 'The frame source and destination', 'The Internet source and destination'], 1, 'The outgoing frame uses the local addresses for the new link.'],
  ]);

export const routingCheck = assessment('internetworking-check', 'Choose the next hop',
  'Combine address arithmetic with evidence about route scope.', [
    ['first-address', 'cidr-and-subnetting', 'What is the first address in the /27 containing 192.0.2.111?', ['192.0.2.64', '192.0.2.112', '192.0.2.96'], 2, 'The /27 step is 32. The aligned .96 block ends at .127.'],
    ['ipv6-scope', 'ip-addresses', 'An explicit on-link route covers 2001:db8:12:1::/64. Which destination falls outside that link prefix?', ['2001:db8:12:1::77', '2001:db8:12:1:2::40', '2001:db8:12:2::40'], 2, 'A /64 fixes the first four 16-bit groups. The third choice changes the fourth group.'],
    ['neighbour', 'routing-and-neighbours', 'The host has a default route via 192.0.2.65 and a more-specific route to 198.51.100.0/24 via 192.0.2.66. It sends to 198.51.100.40 from an empty neighbour cache. What does it resolve?', ['The link address of 192.0.2.66', 'The link address of 192.0.2.65', 'The link address of 198.51.100.40'], 0, 'Longest-prefix match selects the /24 route. ARP resolves that route’s gateway on the local link.'],
  ]);

export const transportCheck = assessment('transport-and-delivery-check', 'Select and interpret transport',
  'Reason across receiver scope and per-connection semantics.', [
    ['separate-streams', 'transport-choices', 'Two data feeds share a secure connection. One feed loses a packet, and the other feed’s data arrives. Which design can let the second feed advance independently?', ['One TCP stream with variable record lengths', 'One QUIC connection with independent streams', 'One QUIC stream for both feeds'], 1, 'QUIC delivers ordered data within each stream. Separate streams can progress when their own data are available.'],
    ['group-delivery', 'delivery-scope', 'A station sends one group-addressed datagram to registered receivers. What does that send alone establish?', ['All members stored it after receipt', 'It was addressed to the group, with receipt still unconfirmed', 'Each member established an individual stream'], 1, 'Multicast selects a recipient group. The transport and application determine what receipt evidence is available.'],
    ['ack-gap', 'tcp-state', 'The receiver has acknowledged 201 and then receives four bytes starting at 205. What ACK describes its contiguous prefix?', ['209', '205', '201'], 2, 'Bytes 201–204 are still missing. The cumulative acknowledgement names the next expected byte.'],
  ]);

export const applicationCheck = assessment('application-protocols-check', 'Trace application prerequisites',
  'Connect dynamic configuration, translation and service identity.', [
    ['lease-name', 'dns-and-address-configuration', 'A leased client resolves the collector name correctly, then its TCP SYN receives no answer. What would best narrow the fault?', ['Check firewall and return-path evidence for that connection', 'Check the lease renewal because the SYN lacks a name', 'Check the name record before examining any route'], 0, 'Name resolution succeeded. Investigate the first unconfirmed transport stage with evidence for the selected endpoint.'],
    ['secure-end', 'http-and-tls', 'The client-side proxy certificate verifies correctly. Which claim does this support?', ['The backend stored the reading', 'The proxy-side trusted service identity was verified', 'The proxy-to-backend link uses verified TLS'], 1, 'The observed handshake proves the client-facing identity. Backend protection and storage have independent evidence.'],
    ['return-map', 'nat-and-endpoints', 'A translator receives a reply addressed to 203.0.113.9:62001 for a known flow. Which gateway data is needed to deliver it internally?', ['The authoritative DNS cache entry', 'The Ethernet frame check sequence', 'The recorded inside tuple for the flow'], 2, 'The reverse mapping recovers the intended internal address and port.'],
  ]);

export const programmingCheck = assessment('programming-and-time-check', 'Measure a working exchange',
  'Connect application records, link work and queue accumulation.', [
    ['records', 'socket-programming', 'A receive event delivers half of a newline-delimited reading. When should the application interpret the completed record?', ['Immediately at the end of that receive event', 'After it detects a newline in the accumulated bounded input', 'When the socket’s advertised receive window changes'], 1, 'The application framing rule supplies its message boundaries.'],
    ['rate', 'latency-and-capacity', 'Within a 2 s window, the receiver sees 2 MB of wire bytes but records 1.5 MB of distinct application payload. What is the goodput?', ['8 Mb/s', '6 Mb/s', '1.5 Mb/s'], 1, '1.5 MB × 8 bit/B ÷ 2 s = 6 Mb/s.'],
    ['overflow', 'congestion-and-loss', 'A 5 Mb buffer starts empty. The path offers 10 Mb/s and serves 8 Mb/s for 3 s. How much work is dropped by the end?', ['1 Mb', '2 Mb', '6 Mb'], 0, 'Net excess is (10 − 8) Mb/s × 3 s = 6 Mb. Five fit and one is dropped.'],
  ]);

export const deploymentCheck = assessment('deployment-networks-check', 'Evaluate deployment boundaries',
  'Separate service discovery, permitted crossings and queue service.', [
    ['listen', 'virtual-networks', 'A same-network peer resolves the collector name, but the collector process binds only to its own loopback. Which change addresses this specific service fault?', ['Lengthen the DNS timer', 'Add an operations VLAN', 'Bind the process to the intended service interface'], 2, 'The name step works. The service needs a listener reachable through the destination interface.'],
    ['allow', 'segments-and-policy', 'A valid application request reaches the wrong VLAN crossing and is denied. Which record would confirm the network policy decision?', ['A routed firewall decision for the observed flow', 'The application’s local listen address', 'A healthy load balancer probe only'], 0, 'The firewall decision records which flow matched policy at the crossing.'],
    ['minimum', 'quality-of-service', 'Alerts continuously use all 8 Mb/s on an 8 Mb/s strict-priority link. What change protects bulk progress during that load?', ['Larger alert queue', 'Enforced minimum bulk service', 'Longer address lease'], 1, 'An explicit minimum service allocation protects a class even when priority traffic remains backlogged.'],
  ]);

export const operationsCheck = assessment('operations-evidence-check', 'Defend a recovery claim',
  'Use a failure observation and the intended application effect to evaluate a design.', [
    ['duplicate', 'distributed-delivery', 'A receipt is lost after a durable write. Which observation best supports duplicate handling after the retry?', ['One durable row and the original outcome for the stable ID', 'Two successful socket writes by the client', 'One receipt for each distinct retry ID'], 0, 'The application record and receipt verify the effect across repeated delivery.'],
    ['uncertainty', 'diagnosing-a-path', 'The capture has a valid DNS response and a completed TLS handshake, but shows no HTTP response before the deadline. What remains unconfirmed?', ['The selected service name resolution', 'The observed peer’s service identity', 'The application outcome'], 2, 'Transport and TLS evidence stop before the requested application result.'],
    ['shared', 'network-design-review', 'Two logical segments share the only uplink. Which acceptance run evaluates continuity of alerts during loss of that uplink?', ['Rename one VLAN and inspect the inventory', 'Disable the uplink in the isolated model and time verified fallback deliveries', 'Measure bulk throughput with no failure'], 1, 'The failure run exercises the exact shared dependency and measures application continuity.'],
  ]);

export const capstone = {
  ...assessment('northbank-design-capstone', 'Review the Northbank monitoring network',
    'The scored questions check your interpretation. Use the project criteria to review a separate design and diagnostic record.', [
      ['prefix', 'cidr-and-subnetting', 'Which prefix is the smallest ordinary IPv4 subnet that fits 23 field interfaces including the gateway?', ['/28', '/27', '/30'], 1, 'A /27 has 30 unicast interior addresses, compared with 14 for /28 and two for /30.'],
      ['service-margin', 'quality-of-service', 'A strict-priority 8 Mb/s link carries 1 Mb/s alerts. What steady bulk delivery is available before overhead differences?', ['7 Mb/s', '8 Mb/s', '1 Mb/s'], 0, 'Subtract the 1 Mb/s alert service from 8 Mb/s total.'],
      ['failure-point', 'diagnosing-a-path', 'The client verifies the edge identity and receives HTTP 503. What remains unresolved from client evidence alone?', ['Which verified edge replied to the client', 'Which HTTP status the client received', 'Whether the backend processed the request'], 2, 'The edge can generate the response without a successful backend transaction.'],
      ['repeated', 'distributed-delivery', 'Which recovery result confirms an exactly-one stored effect for a reading whose receipt was lost?', ['A new reading ID per attempt', 'One stored record and matching receipt for the original ID', 'An earlier transport acknowledgement'], 1, 'A stable ID ties retries to the observed single stored effect.'],
    ]),
  task: `Prepare a one-page deployment diagram and a reproducible review record for Northbank. There are 23 field interfaces including the gateway. The existing field segment is 192.0.2.64/26 and the station uses 192.0.2.77. The collector service is 198.51.100.40, the dashboard is 198.51.100.42 and 2001:db8:12::/48 is available for IPv6 documentation. For IPv4 reserve aligned non-overlapping networks within 192.0.2.0/24. Treat 192.0.2.64/26 as the backplane reservation for the field instruments and place operations outside it. For IPv6 assign two /64s inside the /48. Use the synthetic addresses only in the diagram or an isolated model.

- Compare **path A**, one 8 Mb/s uplink, with **path B**, that same uplink plus a 2 Mb/s independent alert-only fallback. Under a storm, field alerts offer 1 Mb/s and bulk telemetry 10 Mb/s for 2 s. During this burst, assume the primary is healthy and both classes use it on either design. The fallback is in standby. Start with an empty 4 Mb queue and report queued and discarded amounts. Evaluate loss of the primary in the separate failover case below. Assume the stated rates count all link work.
- Document the required transactions. Sensors may write to the collector. Operations may read the dashboard. Direct operations-to-collector traffic is denied. Label the point where service identity is checked and show both the forward and return path.
- Use the synthetic 503 trace in **Diagnose from staged evidence** and the topology lab to record the last confirmed stage, a remaining hypothesis and one follow-up observation keyed by the request ID. Change one lab setting to test a successful baseline.
- Choose a design for a target of 2 s from uplink failure to the first verified fallback alert. A fallback link’s capacity alone gives no evidence about detection or switch time. State the measurements needed, include an ordinary-load case and show what happens to archived records and duplicated retries. For the separate failover case, compare the alert demand with the 2 Mb/s fallback and explain why it does not restore bulk service.`,
  criteria: [
    'Allocates aligned, non-overlapping IPv4 and IPv6 prefixes, identifies next hops and explains the usable address count.',
    'Draws the required allowed and denied crossings, the return path, the verified identity boundary and one shared failure domain.',
    'Reports the 8 Mb/s bottleneck, 4 Mb backlog and 2 Mb dropped after the defined 2 s burst. States the assumed service rule and what lower-priority traffic sees.',
    'Separates name, transport, identity and application evidence in the synthetic trace and proposes one discriminating follow-up observation.',
    'Defines a baseline and failure test with timed application receipts and checks one durable record per ID after recovery.',
  ],
};
