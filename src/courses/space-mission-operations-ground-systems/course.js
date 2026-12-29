import { lazy } from 'react';
import { courseId } from './content/lesson.js';
import { operationsFoundations, groundSegment } from './content/foundations.js';
import { contacts, planning } from './content/planning.js';
import { trackingAndCommand, spaceStandards, timeAndProducts } from './content/data.js';
import { health, anomalies } from './content/health.js';
import { readiness, fleet } from './content/operations.js';
import { capstone } from './content/capstone.js';
import { equationNotation, glossary, reference } from './content/reference.js';

const orbitLabs = () => import('./labs/OrbitLabs.jsx');
const planningLabs = () => import('./labs/PlanningLabs.jsx');
const evidenceLabs = () => import('./labs/EvidenceLabs.jsx');

function lab(title, load, name) {
  return { title, Component: lazy(() => load().then(module => ({ default: module[name] }))) };
}

export default {
  id: courseId,
  title: 'Space Mission Operations & Ground Systems',
  summary: 'Learn how civilian spacecraft missions plan contacts, return science data, and keep the spacecraft healthy from first contact to close-out.',
  overview: {
    discipline: 'space-systems',
    difficulty: 'Applied',
    minutes: 925,
    audience: 'STEM professionals and software engineers new to ground operations. Begin with how a mission runs, then work through planning, telemetry evidence and recovery for a synthetic Earth observation satellite.',
    objectives: [
      'Trace a science request through the ground systems, authorised commands and product delivery.',
      'Predict contacts, estimate usable downlink and build a schedule that fits recorder and battery limits.',
      'Interpret packet headers, telemetry quality and clock correlation during operations.',
      'Use health and trend evidence to evaluate an anomaly and plan a staged return to service.',
      'Specify readiness evidence, fleet constraints and end-of-mission responsibilities.',
    ],
    prerequisites: [
      { label: 'Required preparation · Read a time-series plot, use sine and cosine, and rearrange a simple equation.', note: 'By contact planning, you should also be able to add and subtract losses in decibels. Worked refreshers cover bit fields, least-squares fits and link ledgers where they first matter.' },
      { label: 'Optional refresher · Ground tracks and visibility', courseId: 'orbital-mechanics-space-systems', lessonId: 'ground-tracks-and-visibility', note: 'Before predicting contacts, review how the horizon and station latitude affect a pass.' },
      { label: 'Optional refresher · Thermal noise and link budgets', courseId: 'communications-engineering', lessonId: 'thermal-noise-and-budget', note: 'Before estimating downlink volume, practise adding gains and losses in decibels.' },
      { label: 'Optional refresher · Measurable requirements', courseId: 'systems-engineering', lessonId: 'measurable-requirements', note: 'Use when turning stakeholder needs into operational checks.' },
      { label: 'Optional refresher · Transactional outbox and inbox', courseId: 'messaging-protocols-event-driven-architecture', lessonId: 'outbox-and-inbox', note: 'Use when tracing a retried science product delivery.' },
    ],
  },
  curriculum: [
    { id: 'missions-and-ground', title: 'Missions and the ground segment', description: 'Foundations of mission roles, lifecycle and ground infrastructure.', units: [operationsFoundations, groundSegment] },
    { id: 'contacts-and-planning', title: 'Contacts and planning', description: 'Applied forecasts, contact allocation and spacecraft resource checks.', units: [contacts, planning] },
    { id: 'commands-and-data', title: 'Commands, telemetry and data', description: 'Applied command verification, data standards and time correlation.', units: [trackingAndCommand, spaceStandards, timeAndProducts] },
    { id: 'health-and-recovery', title: 'Health, anomalies and recovery', description: 'Advanced interpretation of limits, trends, diagnostic evidence and recovery gates.', units: [health, anomalies] },
    { id: 'operations-at-scale', title: 'Operations at scale and end of mission', description: 'Advanced readiness, fleet and close-out decisions.', units: [readiness, fleet] },
  ],
  labs: {
    'river-duration': lab('Choose a strip length', () => import('./labs/FleetLabs.jsx'), 'RiverLab'),
    'uplink-guards': lab('Test the uplink conditions', () => import('./labs/ReadinessLabs.jsx'), 'GuardLab'),
    'recovery-hold': lab('Check a recovery decision', () => import('./labs/RecoveryLabs.jsx'), 'RecoveryLab'),
    'settled-mode': lab('Check a settled temperature', () => import('./labs/HealthLabs.jsx'), 'ModeLab'),
    'delivery-retry-lab': lab('Reconcile delivery attempts', () => import('./labs/ProductsLabs.jsx'), 'RetryLab'),
    'calibration': lab('Read a temperature sensor', () => import('./labs/TrackingLabs.jsx'), 'CalibrationLab'),
    'load-overlap': lab('Move a transmission', () => import('./labs/PlanningLabs.jsx'), 'LoadLab'),
    'station-buffer': lab('Store a pass during an outage', () => import('./labs/GroundLabs.jsx'), 'BufferLab'),
    'timely-maps': lab('Meet the delivery target', () => import('./labs/MissionLabs.jsx'), 'Timely'),
    'ground-track': lab('Explore ground tracks and footprints', orbitLabs, 'GroundTrackLab'),
    'contact-windows': lab('Predict contact windows', orbitLabs, 'ContactWindowsLab'),
    'pass-link': lab('Compare pass link budgets', orbitLabs, 'PassLinkLab'),
    schedule: lab('Allocate shared ground stations', planningLabs, 'ScheduleLab'),
    recorder: lab('Replay recorder fill and a missed pass', planningLabs, 'RecorderLab'),
    energy: lab('Check spacecraft energy through eclipse', planningLabs, 'EnergyLab'),
    'packet-decoder': lab('Read a space packet header', evidenceLabs, 'PacketLab'),
    'time-correlation': lab('Fit an onboard clock', evidenceLabs, 'ClockLab'),
    'telemetry-limits': lab('Inspect telemetry alarm persistence', evidenceLabs, 'LimitsLab'),
    'telemetry-trend': lab('Project a temperature trend', evidenceLabs, 'TrendLab'),
    'anomaly-diagnosis': lab('Diagnose a downlink anomaly', evidenceLabs, 'DiagnosisLab'),
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  capstone,
  reference,
  equationNotation,
  glossary,
};
