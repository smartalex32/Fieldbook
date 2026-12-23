// Address arithmetic uses safe integers up to 2^32, avoiding signed bitwise operators.
export const exampleHosts = ['192.0.2.77', '192.0.2.127', '198.51.100.40'];

function ipv4Number(address) {
  const octets = address.split('.');
  if (octets.length !== 4 || octets.some(octet => !/^(0|[1-9][0-9]{0,2})$/.test(octet) || Number(octet) > 255)) {
    throw new RangeError('Expected a dotted-decimal IPv4 address.');
  }
  return octets.reduce((value, octet) => value * 256 + Number(octet), 0);
}

function dottedDecimal(value) {
  return [256 ** 3, 256 ** 2, 256, 1].map(place => Math.floor(value / place) % 256).join('.');
}

export function ipv4Prefix(address, prefixLength) {
  if (!Number.isInteger(prefixLength) || prefixLength < 0 || prefixLength > 32) {
    throw new RangeError('IPv4 prefix length must be an integer from 0 to 32.');
  }
  const addressCount = 2 ** (32 - prefixLength);
  const first = Math.floor(ipv4Number(address) / addressCount) * addressCount;
  return {
    addressCount,
    first: dottedDecimal(first),
    last: dottedDecimal(first + addressCount - 1),
    mask: dottedDecimal(2 ** 32 - addressCount),
    interiorCount: Math.max(0, addressCount - 2),
  };
}

// Installed routes only. Route selection among equal prefixes belongs to the control plane.
export const stationRoutes = [
  { prefix: '0.0.0.0', length: 0, via: 'Default gateway' },
  { prefix: '192.0.2.0', length: 24, via: 'Field aggregate' },
  { prefix: '192.0.2.64', length: 26, via: 'Field link' },
  { prefix: '198.51.100.0', length: 24, via: 'Collector link' },
];

export function longestMatch(address, routes = stationRoutes) {
  return routes.reduce((best, route) => {
    const candidate = ipv4Prefix(address, route.length).first;
    const network = ipv4Prefix(route.prefix, route.length).first;
    return candidate === network && (!best || route.length > best.length) ? route : best;
  }, null);
}

const sensor = '02:00:00:00:00:77';
const ingress = '02:00:00:00:00:65';
const egress = '02:00:00:00:01:01';
const collector = '02:00:00:00:01:40';

export const packetPath = [
  { device: 'Sensor', event: 'Wrap the reading for the first link. The next hop is the router’s field interface.', sourceMac: sensor, destinationMac: ingress, ttl: 64 },
  { device: 'Switch', event: 'Forward the frame using the local destination. The link addresses and hop budget stay the same.', sourceMac: sensor, destinationMac: ingress, ttl: 64 },
  { device: 'Router', event: 'Select the collector link, reduce Time to Live and build a new outgoing frame.', sourceMac: egress, destinationMac: collector, ttl: 63 },
  { device: 'Collector', event: 'Receive the last frame and pass the payload up the stack. This is the incoming header before decapsulation.', sourceMac: egress, destinationMac: collector, ttl: 63 },
].map(step => ({ ...step, sourceIp: '192.0.2.77', destinationIp: '198.51.100.40' }));

const tcpStart = ['Collector is listening', 'CLOSED', 'LISTEN'];
const tcpSyn = ['Client sends SYN, seq 100', 'SYN-SENT', 'LISTEN'];
const tcpSynAck = ['Collector receives SYN and sends SYN + ACK, seq 700, ack 101', 'SYN-SENT', 'SYN-RECEIVED'];
const tcpFinalAck = ['Client receives SYN + ACK and sends ACK 701', 'ESTABLISHED', 'SYN-RECEIVED'];
const tcpEstablished = ['Collector receives ACK 701', 'ESTABLISHED', 'ESTABLISHED'];
const tcpHandshake = [tcpStart, tcpSyn, tcpSynAck, tcpFinalAck, tcpEstablished];

export const tcpScenarios = {
  handshake: {
    label: 'Normal handshake',
    steps: [...tcpHandshake, ['Collector receives four bytes from seq 101 and replies ACK 105', 'ESTABLISHED', 'ESTABLISHED']],
  },
  retransmit: {
    label: 'Lost initial SYN',
    steps: [tcpStart, tcpSyn,
      ['SYN is lost. Client waits and retransmits SYN, seq 100', 'SYN-SENT', 'LISTEN'],
      tcpSynAck, tcpFinalAck, tcpEstablished],
  },
  close: {
    label: 'Orderly close',
    steps: [['Both sides are connected', 'ESTABLISHED', 'ESTABLISHED'],
      ['Client sends FIN, seq 101', 'FIN-WAIT-1', 'ESTABLISHED'],
      ['Collector receives FIN and sends ACK 102', 'FIN-WAIT-1', 'CLOSE-WAIT'],
      ['Client receives ACK 102', 'FIN-WAIT-2', 'CLOSE-WAIT'],
      ['Collector finishes and sends FIN, seq 701', 'FIN-WAIT-2', 'LAST-ACK'],
      ['Client receives FIN and sends ACK 702', 'TIME-WAIT', 'LAST-ACK'],
      ['Collector receives ACK 702', 'TIME-WAIT', 'CLOSED'],
      ['Client wait expires', 'CLOSED', 'CLOSED']],
  },
};

const dhcpRequest = [
  ['Client starts with no lease', 'INIT', 'None'],
  ['Client broadcasts Discover; starts collecting offers', 'SELECTING', 'None'],
  ['Server offers 192.0.2.77; client selects that server', 'SELECTING', 'Tentative offer'],
  ['Client broadcasts Request for the chosen offer', 'REQUESTING', 'None yet'],
];

export const dhcpScenarios = {
  acquire: {
    label: 'Acquire a lease',
    steps: [...dhcpRequest, ['Client receives Acknowledge and accepts the configuration after address checks', 'BOUND', '192.0.2.77/26']],
  },
  missing: {
    label: 'Missing acknowledgement',
    steps: [...dhcpRequest,
      ['Wait elapses; client can retry its Request', 'REQUESTING', 'None yet'],
      ['No acknowledgement arrives within retry policy; client restarts discovery', 'INIT', 'None']],
  },
  renew: {
    label: 'Renewal',
    steps: [
      ['Existing lease is valid', 'BOUND', '192.0.2.77/26'],
      ['Renewal time arrives; client sends Request to its server', 'RENEWING', '192.0.2.77/26'],
      ['Server acknowledges; client extends the lease', 'BOUND', '192.0.2.77/26'],
    ],
  },
};

// Messages drawn on the ladder, aligned with each scenario's steps. Null means nothing was sent.
const up = (label, extra) => ({ from: 0, to: 1, label, ...extra });
const down = (label, extra) => ({ from: 1, to: 0, label, ...extra });
const broadcast = { broadcast: true };

export const tcpMessages = {
  handshake: [null, up('SYN 100'), down('SYN 700, ACK 101'), up('ACK 701'), null, [up('4 bytes from 101'), down('ACK 105')]],
  retransmit: [null, up('SYN 100', { lost: true }), up('SYN 100 again'), down('SYN 700, ACK 101'), up('ACK 701'), null],
  close: [null, up('FIN 101'), down('ACK 102'), null, down('FIN 701'), up('ACK 702'), null, null],
};

export const dhcpMessages = {
  acquire: [null, up('Discover', broadcast), down('Offer 192.0.2.77'), up('Request', broadcast), down('Acknowledge')],
  missing: [null, up('Discover', broadcast), down('Offer 192.0.2.77'), up('Request', broadcast), up('Request again', broadcast), null],
  renew: [null, up('Request to renew'), down('Acknowledge')],
};

export const switchHosts = { S: { port: 1, name: 'Sensor' }, G: { port: 2, name: 'Gateway' }, D: { port: 3, name: 'Display' }, C: { port: 4, name: 'Camera' } };

/** One frame through a learning switch: returns the new table and the ports that receive a copy. */
export function switchFrame(table, from, to) {
  const ingress = switchHosts[from].port;
  const known = table[to];
  const ports = Object.values(switchHosts).map(host => host.port);
  const outputs = known === undefined ? ports.filter(port => port !== ingress) : known === ingress ? [] : [known];
  return { table: { ...table, [from]: ingress }, outputs, flooded: known === undefined, learned: table[from] === undefined };
}

// Six equal packets leave 10 ms apart on a 25 ms one-way path. A lost packet is sent again
// and arrives one 50 ms round trip later than it would have. Alerts are packets 3 and 6.
export const transportPackets = [1, 2, 3, 4, 5, 6].map(id => ({ id, kind: id % 3 === 0 ? 'alert' : 'bulk', sentAt: (id - 1) * 10 }));

export function deliverPackets(transport, lostId) {
  const arrivals = transportPackets.map(packet => ({
    ...packet, lost: packet.id === lostId,
    arrivesAt: packet.id !== lostId ? packet.sentAt + 25 : transport === 'udp' ? null : packet.sentAt + 75,
  }));
  return arrivals.map(packet => {
    const earlier = arrivals.filter(other => other.id <= packet.id && (transport === 'tcp' || other.kind === packet.kind));
    const readableAt = transport === 'udp' ? packet.arrivesAt : Math.max(...earlier.map(other => other.arrivesAt));
    return { ...packet, readableAt };
  });
}

/** Two 43-byte newline-terminated records cut into equal reads. */
export const recordBytes = 43;
export function frameReads(chunk) {
  const total = recordBytes * 2;
  return Array.from({ length: Math.ceil(total / chunk) }, (_, index) => {
    const from = index * chunk;
    const to = Math.min(total, from + chunk);
    const complete = Math.floor(to / recordBytes);
    return { from, to, newRecords: complete - Math.floor(from / recordBytes), complete, held: to - complete * recordBytes };
  });
}

/** A submission with one retry. `lost` is none, request or receipt. */
export function retryTrace(lost, stableId) {
  if (lost === 'none') return { messages: [up('store NB-358'), down('receipt')], rows: 1, attempts: 1 };
  const storedFirst = lost === 'receipt' ? 1 : 0;
  const repeat = storedFirst === 1 && stableId;
  return {
    messages: [
      up('store NB-358', { lost: lost === 'request' }),
      ...(lost === 'receipt' ? [down('receipt', { lost: true })] : []),
      up(stableId ? 'retry NB-358' : 'store NB-359'),
      down(repeat ? 'same receipt' : 'receipt'),
    ],
    rows: repeat ? 1 : storedFirst + 1, attempts: 2,
  };
}

export const topologyFaults = {
  healthy: 'Healthy',
  name: 'Missing name record',
  route: 'Missing route',
  listener: 'Collector bound to loopback',
  backend: 'Backend unavailable',
};

export function topologyTrace(client, destination, fault, operatorEvidence = true) {
  const collector = destination === 'collector';
  const permitted = collector ? client === 'sensor' : client === 'operations';
  const destinationIp = collector ? '198.51.100.40' : '198.51.100.42';
  const gates = [
    { label: 'Name resolution', pass: fault !== 'name', evidence: fault === 'name' ? 'Synthetic resolver replies NXDOMAIN.' : 'Resolver returns ' + destinationIp + '.' },
    { label: 'Routing', pass: fault !== 'route', evidence: fault === 'route' ? 'Gateway log shows no matching route.' : 'Gateway selects the service network.', client: fault === 'route' ? 'The client sees a failed connection attempt.' : 'The client has a next hop configured.' },
    { label: 'Firewall policy', pass: permitted, evidence: permitted ? 'Policy permits this client and service.' : 'Firewall log denies this crossing.', client: permitted ? 'The client can continue observing the path.' : 'No transport connection completes.' },
    { label: 'Listener and TLS edge', pass: !(collector && fault === 'listener'), evidence: collector && fault === 'listener' ? 'Collector listener is confined to its own loopback.' : 'Client connects and verifies the edge identity.', client: collector && fault === 'listener' ? 'The client receives a connection refusal.' : 'Client connects and verifies the edge identity.' },
    { label: 'HTTP response', pass: true, evidence: fault === 'backend' ? 'The edge returned HTTP 503 for request NB-358.' : 'The edge returned the expected status.' },
    { label: 'Service operation', pass: fault !== 'backend', evidence: fault === 'backend' ? 'Backend health reports zero ready targets for NB-358.' : 'The fixture records the expected service result.', client: fault === 'backend' ? 'Successful processing is unconfirmed.' : 'The client receives the expected application result.' },
  ];
  const firstFailure = gates.findIndex(gate => !gate.pass);
  return gates.map(({ label, pass, evidence, client: observation }, index) => firstFailure >= 0 && index > firstFailure
    ? { label, status: 'Unobserved', evidence: 'Earlier stage stopped the transaction.' }
    : { label, status: pass ? 'Confirmed' : 'Stopped', evidence: operatorEvidence ? evidence : observation ?? evidence });
}

// Aggregate fluid model. Rates are Mb/s, queue and dropped amounts Mb, each step 1 s.
// Service is applied before clipping remaining work to the buffer limit. The shared
// model splits service proportionally to waiting work, and clips excess proportionally.
export const queueWindow = 8;

export function queueTrace({ bulkRate, alertRate, capacity, buffer, priority }) {
  let bulkQueued = 0;
  let alertQueued = 0;
  let totalDropped = 0;
  return Array.from({ length: queueWindow + 1 }, (_, second) => {
    const bulkWork = second === 0 ? 0 : bulkQueued + bulkRate;
    const alertWork = second === 0 ? 0 : alertQueued + alertRate;
    const totalWork = bulkWork + alertWork;
    const service = Math.min(totalWork, capacity);
    const alertServed = priority
      ? Math.min(alertWork, service)
      : totalWork > 0 ? service * (alertWork / totalWork) : 0;
    const bulkServed = service - alertServed;
    const remaining = totalWork - service;
    const queued = Math.min(remaining, buffer);
    const retained = remaining > 0 ? queued / remaining : 0;

    alertQueued = (alertWork - alertServed) * retained;
    bulkQueued = queued - alertQueued;
    const dropped = remaining - queued;
    totalDropped += dropped;

    return { second, queued, alertQueued, bulkQueued, dropped, totalDropped, alertServed, bulkServed };
  });
}
