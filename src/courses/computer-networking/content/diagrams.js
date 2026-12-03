export const diagrams = {
  'network-paths': {
    title: 'One reading, four forwarding roles',
    caption: 'The sensor and collector are the endpoints. The middle devices forward at different scopes. The switch joins local links and the router joins networks.',
    flow: ['Sensor', 'Field switch', 'Router', 'Collector'],
    links: ['field', 'field', 'service'],
  },
  layering: {
    title: 'An application reading inside its envelopes',
    caption: 'Outer boundaries apply to successively smaller delivery scopes. The Ethernet frame is rebuilt for the router’s outgoing link.',
    nested: ['Link frame', 'Internet packet', 'Transport unit', 'Reading'],
  },
  'ethernet-switching': {
    title: 'What the switch learns and where it sends',
    caption: 'An initially empty switch learns the sender on its ingress port. With three eligible ports, the first frame goes to both other ports. The reply uses the learned sensor port.',
    rows: [
      ['Frame observed', 'Learned source', 'Forwarded to'],
      ['Sensor → gateway', 'Sensor · port 1', 'Ports 2 and 3'],
      ['Gateway → sensor', 'Gateway · port 2', 'Port 1'],
    ],
  },
  'routing-and-neighbours': {
    title: 'A local choice for a remote destination',
    caption: 'The packet names the collector throughout. The choice of gateway comes from the forwarding table. The router’s outgoing frame has a different source and destination MAC pair.',
    rows: [
      ['Node', 'Internet target', 'Local frame target'],
      ['Sensor', '198.51.100.40', 'Gateway’s field MAC'],
      ['Router', '198.51.100.40', 'Collector’s MAC'],
    ],
  },
  'delivery-scope': {
    title: 'Three destination scopes on one link',
    caption: 'In this simplified local network, receivers A, B and C share the link. C receives the unicast. Everyone is in scope for broadcast. A and C are the group members in the multicast case.',
    rows: [
      ['Scope', 'Destination', 'Recipients'],
      ['Unicast', 'C', 'C'],
      ['Broadcast', 'Local broadcast', 'A, B, C'],
      ['Multicast', 'Group M', 'A, C'],
    ],
  },
  'transport-choices': {
    title: 'What the receiver can read',
    caption: 'UDP delivers whole datagrams when they arrive. TCP exposes one ordered byte stream. With QUIC, each stream has its own order, so stream B can progress while stream A is missing data.',
    rows: [
      ['Transport', 'Delivery unit', 'Ordering scope'],
      ['UDP', 'Datagram', 'Application-managed'],
      ['TCP', 'Bytes', 'One stream'],
      ['QUIC', 'Stream bytes', 'Per stream'],
    ],
  },
  'nat-and-endpoints': {
    title: 'Two source tuples for the same flow',
    caption: 'The collector stays at 198.51.100.40:443 in this example. The gateway reserves an outside port, then uses its mapping to deliver a reply back to the sensor.',
    rows: [
      ['Boundary', 'Address', 'Port'],
      ['Inside source', '192.0.2.77', '51432'],
      ['Outside source', '203.0.113.9', '62001'],
    ],
  },
  'http-and-tls': {
    title: 'Four observations in an HTTPS transaction',
    caption: 'These stages show a new connection using HTTPS over TCP. The name answer, reachable transport, verified identity and application response support different conclusions.',
    flow: ['DNS', 'TCP', 'TLS', 'HTTP'],
    links: ['address', 'connect', 'verify'],
  },
  'latency-and-capacity': {
    title: 'Four contributions to a forwarding delay',
    caption: 'Illustrative order at one forwarding hop. Queueing and processing depend on device state. Serialization depends on packet length and rate, and propagation on distance and signal speed.',
    flow: ['Process', 'Wait', 'Serialize', 'Propagate'],
    links: ['device', 'queue', 'wire'],
  },
  'segments-and-policy': {
    title: 'Allow two service crossings',
    caption: 'The field and operations segments are distinct. The firewall permits the sensor to reach the collector and operations to reach the dashboard. It denies the other two pairings in this teaching policy.',
    rows: [
      ['Client', 'Collector', 'Dashboard'],
      ['Field sensor', 'Allow', 'Deny'],
      ['Operations client', 'Deny', 'Allow'],
    ],
  },
  'virtual-networks': {
    title: 'Two ways to reach a container listener',
    caption: 'A peer on the bridge uses the collector’s service name and container port. A host client can use an intentionally published host address and port. Both paths need a listener reachable at the destination interface.',
    rows: [
      ['Client', 'Address used', 'Delivery path'],
      ['Peer container', 'Collector name', 'Bridge'],
      ['Host client', 'Published port', 'Host mapping'],
    ],
  },
  'distributed-delivery': {
    title: 'Store the reading before acknowledging it',
    caption: 'The original receipt is lost after the write. The retry carries the same record ID. The collector finds that ID and returns the stored outcome.',
    flow: ['Submit', 'Commit', 'Retry', 'Receipt'],
    links: ['NB-358', 'reply lost', 'same ID'],
  },
  'network-design-review': {
    title: 'Two designs during a wired uplink failure',
    caption: 'Path A loses both services if its only uplink fails. Path B can retain alerts on the independent fallback and hold archival records for replay. Panel requirements still include measured detection and recovery time.',
    rows: [
      ['Design', 'Alerts', 'Bulk archive'],
      ['One uplink', 'Interrupted', 'Interrupted'],
      ['Alert fallback', 'Alternate link', 'Queue for replay'],
    ],
  },
};
