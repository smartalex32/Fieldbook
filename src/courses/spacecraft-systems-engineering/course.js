import { lazy } from 'react';
import { assessments, capstone } from './content/assessments.js';
import { attitudeControl } from './content/attitude.js';
import { avionics } from './content/avionics.js';
import { dependability } from './content/dependability.js';
import { integration } from './content/integration.js';
import { architecture, budgets } from './content/mission.js';
import equationNotation from './content/notation.js';
import { electricalPower } from './content/power.js';
import { propulsion } from './content/propulsion.js';
import { glossary, reference } from './content/reference.js';
import { structures } from './content/structures.js';
import { thermalControl } from './content/thermal.js';
import { coupledDesign, smallSatellites } from './content/trades.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: assessments[id] };
}

const curriculum = [
  {
    id: 'mission-and-budgets',
    title: 'Mission architecture and resource budgets',
    description: 'Turn a science goal into a spacecraft architecture and budget its resources.',
    units: [
      unit('mission-architecture', 'From science goal to spacecraft', architecture),
      unit('resource-budgets', 'Mass, volume, power and data budgets', budgets),
    ],
  },
  {
    id: 'structure-and-launch',
    title: 'Structure, launch and materials',
    description: 'Carry launch loads and maintain the geometry that science needs.',
    units: [unit('structures-and-launch', 'Structures and the launch environment', structures)],
  },
  {
    id: 'power-and-thermal',
    title: 'Power and thermal control',
    description: 'Collect, store and distribute energy while keeping hardware in its temperature limits.',
    units: [
      unit('electrical-power', 'Electrical power', electricalPower),
      unit('thermal-control', 'Thermal control', thermalControl),
    ],
  },
  {
    id: 'pointing-avionics-data',
    title: 'Pointing, avionics and data',
    description: 'Point the instrument, run the spacecraft and return useful data.',
    units: [
      unit('attitude-control', 'Attitude determination and control', attitudeControl),
      unit('avionics-and-data', 'Avionics, software and communications', avionics),
    ],
  },
  {
    id: 'propulsion-integration-dependability',
    title: 'Propulsion, integration and dependability',
    description: 'Compare propulsion options and gather evidence for integration, testing and mission life.',
    units: [
      unit('propulsion-fundamentals', 'Propulsion fundamentals', propulsion),
      unit('integration-and-testing', 'Payload integration and testing', integration),
      unit('dependability', 'Dependability and lifecycle', dependability),
    ],
  },
  {
    id: 'small-satellites-and-trades',
    title: 'Small satellites and coupled design',
    description: 'Apply the budgets to compact platforms and defend a coupled concept.',
    units: [
      unit('small-satellites', 'Small-satellite architectures', smallSatellites),
      unit('coupled-design', 'Coupled subsystem design', coupledDesign),
    ],
  },
];

const units = curriculum.flatMap(group => group.units);
const minutes = units.flatMap(unit => unit.lessons).reduce((total, lesson) => total + lesson.minutes, units.length * 6 + 90);

export default {
  id: 'spacecraft-systems-engineering',
  title: 'Spacecraft Systems Engineering',
  summary: 'Design a small scientific spacecraft by balancing mass, power, heat, pointing and data from its first requirement to its design review.',
  overview: {
    discipline: 'space-systems',
    difficulty: 'Applied',
    minutes,
    audience: 'STEM practitioners, including software and electrical engineers, who want to reason about spacecraft subsystems and what happens when they share resources.',
    prerequisites: [
      { label: 'Start with algebra, SI units, scientific notation, logs, line graphs, sine and cosine, and the concepts of force, energy and power.' },
      { label: 'Trade studies', courseId: 'systems-engineering', lessonId: 'trade-studies', note: 'Optional preparation for evaluating alternatives against spacecraft-wide constraints.' },
      { label: 'Current, resistance and power', courseId: 'electrical-engineering-fundamentals', lessonId: 'current-resistance-power', note: 'Refresh watts, volts and amps before sizing electrical power.' },
      { label: 'Structural loads and safety', courseId: 'mechanical-engineering-materials-science', lessonId: 'structural-loads-and-safety', note: 'Review stress and factors of safety before the launch structure lessons.' },
      { label: 'Inside a feedback loop', courseId: 'guidance-navigation-control', lessonId: 'inside-a-feedback-loop', note: 'Review measurement and correction before single-axis pointing practice.' },
    ],
    objectives: [
      'Trace a science need to spacecraft requirements, modes and subsystem interfaces.',
      'Calculate and check mass, power, thermal, pointing and data estimates under stated assumptions.',
      'Compare launch, propulsion, integration and dependability choices using evidence matched to each requirement.',
      'Recommend a feasible Larkspur Concept design and document which assumptions or measurements could change the decision.',
    ],
  },
  curriculum,
  capstone,
  equationNotation,
  glossary,
  reference,
  labs: {
    'body-scale': { title: 'Scale every length together', Component: lazy(() => import('./labs/Scale.jsx')) },
    'persistent-low': { title: 'Count consecutive low readings', Component: lazy(() => import('./labs/Persistence.jsx')) },
    'bit-rate': { title: 'Trade bit rate for link margin', Component: lazy(() => import('./labs/BitRate.jsx')) },
    'gyro-bias': { title: 'Bridge a gap between star fixes', Component: lazy(() => import('./labs/Gyro.jsx')) },
    'plate-emission': { title: 'Halve the absolute temperature', Component: lazy(() => import('./labs/Emission.jsx')) },
    'panel-tilt': { title: 'Turn the panel away from the Sun', Component: lazy(() => import('./labs/Tilt.jsx')) },
    'rod-expansion': { title: 'Compare two expanding rods', Component: lazy(() => import('./labs/Expansion.jsx')) },
    'recorder-queue': { title: 'Move the ground contact', Component: lazy(() => import('./labs/Queue.jsx')) },
    'battery-offset': { title: 'Slide the battery past the centre mark', Component: lazy(() => import('./labs/Balance.jsx')) },
    'pointing-offset': { title: 'Where does the lake pixel land?', Component: lazy(() => import('./labs/Pointing.jsx')) },
    'mass-power-budget': { title: 'Balance Larkspur Concept’s mass and power budgets', Component: lazy(() => import('./labs/MassPower.jsx')) },
    'structure-frequency': { title: 'Size a launch-load tube', Component: lazy(() => import('./labs/Structure.jsx')) },
    'eclipse-geometry': { title: 'Find the eclipse from altitude and beta angle', Component: lazy(() => import('./labs/Eclipse.jsx')) },
    'energy-balance': { title: 'Follow the battery through three orbits', Component: lazy(() => import('./labs/Energy.jsx')) },
    'thermal-balance': { title: 'Balance absorbed and emitted heat', Component: lazy(() => import('./labs/ThermalBalance.jsx')) },
    'thermal-transient': { title: 'Watch a node cool through eclipse', Component: lazy(() => import('./labs/ThermalTransient.jsx')) },
    'attitude-slew': { title: 'Slew Larkspur Concept about one axis', Component: lazy(() => import('./labs/Slew.jsx')) },
    'disturbance-torques': { title: 'Compare disturbance torques', Component: lazy(() => import('./labs/Disturbance.jsx')) },
    'propellant-budget': { title: 'Turn a delta-v budget into propellant', Component: lazy(() => import('./labs/Propellant.jsx')) },
    redundancy: { title: 'Compare redundancy schemes', Component: lazy(() => import('./labs/Redundancy.jsx')) },
    'coupled-trade': { title: 'Close Larkspur Concept’s coupled design', Component: lazy(() => import('./labs/CoupledTrade.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
