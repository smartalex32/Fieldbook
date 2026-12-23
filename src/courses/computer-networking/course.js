import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import {
  applicationCheck, capstone, deploymentCheck, localCheck, operationsCheck,
  programmingCheck, routingCheck, transportCheck,
} from './content/assessments.js';
import { programmingAndTime } from './content/engineering.js';
import { internetworking, localDelivery } from './content/foundations.js';
import { deployment, operations } from './content/operations.js';
import { applications, transport } from './content/protocols.js';
import { glossary, reference } from './content/reference.js';

const ProtocolLab = lazy(() => import('./labs/ProtocolLab.jsx'));

export default {
  id: 'computer-networking',
  title: 'Computer Networking',
  summary: 'Learn how computer networks deliver information, from the first Ethernet frame to distributed services and failure diagnosis.',
  overview: {
    discipline: 'computer-systems-networking',
    difficulty: 'Foundations',
    minutes: 354,
    audience: 'Software developers and STEM professionals who want to trace, measure and reason about networks.',
    objectives: [
      'Trace local frames, routed packets and application requests across a network.',
      'Calculate prefix ranges and evaluate route, transport and service-delivery choices.',
      'Compare performance, isolation and failure behaviour using a municipal monitoring station model.',
      'Run a bounded loopback exchange and use synthetic evidence to diagnose a client-to-service path.',
    ],
    prerequisites: [
      { label: 'Read short traces and command output, and work with powers of two, fractions and unit conversions. Networking concepts are introduced here.' },
      { label: 'Optional hands-on work — use Node.js 20 or later and a shell to run the loopback extension. A supplied transcript teaches the delivery steps used by the capacity lesson.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Follow a reading from a local link across a routed boundary.',
      units: [
        { id: 'local-delivery', title: 'Local delivery', lessons: localDelivery, assessment: localCheck },
        { id: 'internetworking', title: 'Internetworking', lessons: internetworking, assessment: routingCheck },
      ],
    },
    {
      id: 'protocols',
      title: 'Protocols',
      description: 'Build and measure a service exchange from its transport to its application contract.',
      units: [
        { id: 'transport-and-delivery', title: 'Transport and delivery', lessons: transport, assessment: transportCheck },
        { id: 'networked-applications', title: 'Networked applications', lessons: applications, assessment: applicationCheck },
        { id: 'programming-and-time', title: 'Programming and time', lessons: programmingAndTime, assessment: programmingCheck },
      ],
    },
    {
      id: 'operations',
      title: 'Operations',
      description: 'Design network boundaries and test service claims under load and failure.',
      units: [
        { id: 'deployment-networks', title: 'Deploying and sharing networks', lessons: deployment, assessment: deploymentCheck },
        { id: 'engineering-evidence', title: 'Engineering evidence', lessons: operations, assessment: operationsCheck },
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  labs: {
    'packet-path': { title: 'Trace a packet across two networks', Component: lazy(() => import('./labs/PacketPathLab.jsx')) },
    'switch-learning': { title: 'Teach a switch where devices are', Component: lazy(() => import('./labs/SwitchLab.jsx')) },
    'prefix-boundaries': { title: 'Explore IPv4 prefix boundaries', Component: lazy(() => import('./labs/PrefixLab.jsx')) },
    'loss-recovery': { title: 'Lose a packet and see who waits', Component: lazy(() => import('./labs/LossLab.jsx')) },
    'tcp-states': { title: 'Step through TCP connection states', Component: ProtocolLab },
    'dhcp-states': { title: 'Step through IPv4 lease states', Component: ProtocolLab },
    'record-framing': { title: 'Cut a byte stream into reads', Component: lazy(() => import('./labs/FramingLab.jsx')) },
    'deployment-topology': { title: 'Trace a service crossing', Component: lazy(() => import('./labs/TopologyLab.jsx')) },
    'queue-and-service': { title: 'Measure load at a shared bottleneck', Component: lazy(() => import('./labs/QueueLab.jsx')) },
    'retry-and-receipt': { title: 'Retry a reading without storing it twice', Component: lazy(() => import('./labs/RetryLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
