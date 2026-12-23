import { lazy } from 'react';
import { tiers, placement } from './content/foundations.js';
import { edgeData, edgeAi, fieldProtocols } from './content/processing.js';
import { offlineFirst, synchronization } from './content/disconnected.js';
import { trust, fleet, systems } from './content/operations.js';
import { capstone } from './content/capstone.js';
import { glossary, reference } from './content/reference.js';

const EdgeLab = lazy(() => import('./labs/EdgeLab.jsx'));

export default {
  id: 'edge-computing-iot-architecture',
  title: 'Edge Computing & IoT Architecture',
  summary: 'Design an environmental sensor network that acts locally, survives outages and recovers its data and devices safely.',
  overview: {
    discipline: 'computer-systems-networking',
    difficulty: 'Foundations',
    minutes: 858,
    audience: 'Software engineers and STEM practitioners who can read a labelled block diagram, do basic rate arithmetic and follow a short function.',
    objectives: [
      'Place work on field nodes, gateways and cloud services using deadlines and resource budgets.',
      'Reduce and interpret observations at the edge without losing scientific provenance.',
      'Retain and reconcile records across outages and explain which local functions still work.',
      'Operate a device fleet using secure enrolment, recoverable updates and health evidence.',
      'Defend a hybrid design against technical and cost requirements.',
    ],
    prerequisites: [
      { label: 'Required preparation · Read a labelled block diagram and follow a short function.' },
      { label: 'Optional preparation · Refresh microcontroller memory, link failure domains, consistency contracts and MQTT sessions as each comes up.' },
    ],
  },
  curriculum: [
    { id: 'foundations', title: 'Edge foundations', description: 'Choose where work runs and budget what it needs.', units: [tiers, placement] },
    { id: 'edge-processing', title: 'Processing at the edge', description: 'Filter, infer and choose protocols for the field.', units: [edgeData, edgeAi, fieldProtocols] },
    { id: 'disconnected-operation', title: 'Disconnected operation', description: 'Keep local work running and recover records after an outage.', units: [offlineFirst, synchronization] },
    { id: 'operating-edge-fleets', title: 'Operating edge fleets', description: 'Enrol, update and observe a fleet, then compare complete designs.', units: [trust, fleet, systems] },
  ],
  labs: {
    placement: { title: 'Compare workload placements', Component: EdgeLab },
    latency: { title: 'Compare local and remote latency', Component: EdgeLab },
    filtering: { title: 'Keep a flood peak visible', Component: EdgeLab },
    windows: { title: 'Catch a late reading', Component: EdgeLab },
    resources: { title: 'Budget node and gateway resources', Component: EdgeLab },
    threshold: { title: 'Choose an alert threshold', Component: EdgeLab },
    inference: { title: 'Fit a model to the gateway', Component: EdgeLab },
    exchange: { title: 'Send from a sleeping node', Component: EdgeLab },
    contacts: { title: 'Empty a store in short contacts', Component: EdgeLab },
    outage: { title: 'Retain data through a backhaul outage', Component: EdgeLab },
    clocks: { title: 'Set a clock over a slow link', Component: EdgeLab },
    reconciliation: { title: 'Reconcile two copies of N07', Component: EdgeLab },
    backfill: { title: 'Fill a gap in the archive', Component: EdgeLab },
    admission: { title: 'Decide who may report', Component: EdgeLab },
    ota: { title: 'Try a new firmware version safely', Component: EdgeLab },
    rollout: { title: 'Roll out a version in waves', Component: EdgeLab },
    health: { title: 'Find the silent part', Component: EdgeLab },
    costs: { title: 'Find the price that changes the choice', Component: EdgeLab },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
