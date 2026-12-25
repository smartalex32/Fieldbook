import { lazy } from 'react';
import { radiation } from './content/radiation.js';
import { wirePatch } from './content/wire-patch.js';
import { arrays } from './content/arrays.js';
import { apertures } from './content/apertures.js';
import { guided } from './content/guided.js';
import { networks } from './content/networks.js';
import { components } from './content/components.js';
import { measurement } from './content/measurement.js';
import { simulation } from './content/simulation.js';
import { assessments, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';
import equationNotation from './content/equation-notation.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: assessments[id] };
}

const curriculum = [
  {
    id: 'radiation-and-antennas', title: 'Radiation and antennas',
    description: 'Connect fields to antenna patterns, polarisation and the radiators used in civil links and instruments.',
    units: [
      unit('radiation', 'Radiated fields and received power', radiation),
      unit('wire-and-patch', 'Wire and printed antennas', wirePatch),
      unit('arrays', 'Linear arrays', arrays),
      unit('apertures', 'Apertures, horns and reflectors', apertures),
    ],
  },
  {
    id: 'guided-waves-and-networks', title: 'Guided waves and networks',
    description: 'Follow waves through feed lines, waveguides, matches and microwave components.',
    units: [
      unit('guided-waves', 'Lines and waveguides', guided),
      unit('microwave-networks', 'Matching and microwave networks', networks),
      unit('components', 'Microwave components', components),
    ],
  },
  {
    id: 'engineering-evidence', title: 'Engineering evidence',
    description: 'Set reference planes, test measurement claims and validate a field model.',
    units: [
      unit('measurement', 'Microwave and antenna measurement', measurement),
      unit('simulation', 'Electromagnetic simulation', simulation),
    ],
  },
];

export default {
  id: 'antenna-microwave-engineering',
  title: 'Antenna & Microwave Engineering',
  summary: 'Learn how antennas radiate and receive, how microwave networks guide and shape signals, and how to verify both with measurements and models.',
  overview: {
    discipline: 'electromagnetics-photonics',
    difficulty: 'Applied',
    minutes: curriculum.flatMap(group => group.units).flatMap(unit => unit.lessons)
      .reduce((minutes, lesson) => minutes + lesson.minutes, 75),
    audience: 'STEM professionals working with civilian radio links, scientific receivers or educational electromagnetic measurements.',
    prerequisites: [
      { label: 'Start with algebra, trigonometry, graph reading and SI units. Review radio waves, phasors, power ratios and transmission lines as needed.' },
    ],
    objectives: [
      'Read an antenna pattern and account for gain, efficiency, pointing, matching and polarisation separately.',
      'Compare wire, patch, array, horn and reflector antennas and check the assumptions behind their patterns.',
      'Find a waveguide cutoff, match a microwave load and interpret a measured two-port response.',
      'Use calibration, range geometry and simulation convergence as evidence for a scientific receiving system.',
    ],
  },
  curriculum,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    pattern: { title: 'Radiation pattern and directivity', Component: lazy(() => import('./labs/RadiationPatternLab.jsx')) },
    polarisation: { title: 'Polarisation ellipse and mismatch', Component: lazy(() => import('./labs/PolarisationLab.jsx')) },
    aperture: { title: 'Aperture illumination and diffraction', Component: lazy(() => import('./labs/ApertureLab.jsx')) },
    waveguide: { title: 'Waveguide modes and cutoff', Component: lazy(() => import('./labs/WaveguideLab.jsx')) },
    matching: { title: 'Matching on the Smith chart', Component: lazy(() => import('./labs/MatchingLab.jsx')) },
    sparams: { title: 'S-parameter sweep', Component: lazy(() => import('./labs/SParameterLab.jsx')) },
    calibration: { title: 'One-port calibration', Component: lazy(() => import('./labs/CalibrationLab.jsx')) },
    fdtd: { title: 'One-dimensional wave simulation', Component: lazy(() => import('./labs/FdtdLab.jsx')) },
  },
  glossary, reference, equationNotation, capstone,
};
