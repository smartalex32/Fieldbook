import { lazy } from 'react';
import { contracts, operations, patterns } from './content/architecture.js';
import { capstone } from './content/capstone.js';
import { delivery, flow, ordering } from './content/delivery.js';
import { brokers, devices, web } from './content/protocols.js';
import { eq, glossary, reference } from './content/reference.js';
import { channels, interactions } from './content/routing.js';

const files = {
  routing: () => import('./labs/RoutingLabs.jsx'), delivery: () => import('./labs/DeliveryLabs.jsx'), flow: () => import('./labs/FlowLabs.jsx'),
  protocols: () => import('./labs/ProtocolLabs.jsx'), architecture: () => import('./labs/ArchitectureLabs.jsx'),
};
const lab = (title, file, name) => ({ title, Component: lazy(() => files[file]().then(module => ({ default: module[name] }))) });
const labs = {
  fanout: lab('Publish to several receivers', 'routing', 'FanoutLab'),
  routing: lab('Trace topic deliveries', 'routing', 'RoutingLab'),
  delivery: lab('Step through a failed delivery', 'delivery', 'DeliveryLab'),
  poison: lab('Remove a message that never succeeds', 'delivery', 'PoisonLab'),
  versions: lab('Let versions arrive out of order', 'delivery', 'VersionLab'),
  partitions: lab('Assign partitions to a consumer group', 'routing', 'PartitionLab'),
  replay: lab('Repair part of a log', 'flow', 'ReplayLab'),
  backpressure: lab('Compare backpressure and replay policies', 'flow', 'BackpressureLab'),
  batching: lab('Choose a batch size', 'flow', 'BatchLab'),
  recovery: lab('Recover from a coastal outage', 'flow', 'RecoveryLab'),
  retransmission: lab('Reach a sleeping sonde', 'protocols', 'RetransmissionLab'),
  resume: lab('Resume a live update stream', 'protocols', 'ResumeLab'),
  selection: lab('Compare protocols for one hop', 'protocols', 'SelectionLab'),
  schema: lab('Test a schema change', 'architecture', 'SchemaLab'),
  outbox: lab('Crash between two writes', 'delivery', 'OutboxLab'),
  projection: lab('Rebuild state and read a late view', 'architecture', 'ProjectionLab'),
  window: lab('Close a window on live data', 'architecture', 'WindowLab'),
};

export default {
  id: 'messaging-protocols-event-driven-architecture',
  title: 'Messaging Protocols & Event-Driven Architecture',
  summary: 'Design how readings, commands and events reach the right receiver, survive failure and produce reliable effects.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Applied',
    minutes: 870,
    audience: 'Software developers and STEM professionals who connect devices, services, simulations and dashboards.',
    objectives: [
      'Trace a publication from a field device through application routing to each intended consumer.',
      'State what an acknowledgement proves and make repeat attempts safe for a specific effect.',
      'Calculate how much work to buffer and how long replay takes when a link returns.',
      'Select and defend protocols for constrained devices, local processing, the browser and partner services.',
      'Evolve schemas, recover derived state and operate the design with explicit security and recovery evidence.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Read a short Java or TypeScript function, trace one Hypertext Transfer Protocol (HTTP) request and timeout, and calculate with rates in messages per second. The rate lessons work through conversions before using them.' },
      { label: 'Optional refreshers', note: 'The lessons link to transport layering, distributed failure and clocks, event-time processing, and observability where they first matter.' },
      { label: 'Optional tools for the code examples', note: 'The browser labs run in Fieldbook. For the local exercises, use Java 21 and a Node.js runtime with TypeScript type stripping, or follow the worked traces without running code.' },
    ],
  },
  curriculum: [
    { id: 'messages-and-routing', title: 'Messages and routing', description: 'Describe what a message carries, what it asks for and where it goes.', units: [interactions, channels] },
    { id: 'delivery-under-failure', title: 'Delivery under failure', description: 'Keep consumers correct during retries, reordering, overload and outages.', units: [delivery, ordering, flow] },
    { id: 'protocols-and-middleware', title: 'Protocols and middleware', description: 'Compare tools using routing, storage, ordering, resource and security requirements.', units: [devices, brokers, web] },
    { id: 'event-driven-architecture', title: 'Event-driven architecture', description: 'Design contracts, state and workflows on top of messaging, and operate the result.', units: [contracts, patterns, operations] },
  ],
  glossary, reference, equationNotation: eq, capstone, labs,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
