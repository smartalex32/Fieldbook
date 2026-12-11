import { lazy } from 'react';
import { orientation, solarActivity, solarWind } from './content/sun.js';
import { plasma, magnetosphere, storms } from './content/geospace.js';
import { atmosphere, radiation, materials, debris } from './content/exposure.js';
import { forecasting, qualification } from './content/decisions.js';
import { capstone, unitReview } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, reviewId) => ({ id, title, lessons, assessment: unitReview(reviewId, title) });

export default {
  id: 'space-environment-space-weather',
  title: 'Space Environment & Space Weather',
  summary: 'Trace solar activity and the near-Earth environment to drag, radiation, charging and material exposure for a civilian science mission.',
  overview: {
    discipline: 'space-systems',
    difficulty: 'Applied',
    minutes: 882,
    audience: 'STEM practitioners who can rearrange equations, use logs and SI units, resolve vectors and read orbit altitude and inclination. The course refreshes the physics when it first matters.',
    objectives: [
      'Distinguish observations, model estimates, teaching inputs and engineering decisions.',
      'Calculate pressure balance, charged-particle motion and first-order environmental exposures under stated assumptions.',
      'Interpret solar and geomagnetic observations, forecast timing and model uncertainty.',
      'Compare two science orbits and state the evidence needed for environmental qualification.',
    ],
    prerequisites: [
      { label: 'Orbital Mechanics & Space Systems', courseId: 'orbital-mechanics-space-systems', lessonId: 'space-environment', note: 'Optional refresher. Review orbital regimes and environmental effects before the drag and orbit trade lessons.' },
      { label: 'Physics for Engineers', courseId: 'physics-for-engineers', lessonId: 'angular-momentum-and-gravity', note: 'Optional refresher. Review circular motion and orbital reasoning before the geospace lessons.' },
      { label: 'RF & Electromagnetic Engineering', courseId: 'rf-electromagnetic-engineering', lessonId: 'electric-and-magnetic-fields', note: 'Optional refresher. Review the Lorentz force before charged-particle motion.' },
      { label: 'Mechanical Engineering & Materials Science', courseId: 'mechanical-engineering-materials-science', lessonId: 'structural-loads-and-safety', note: 'Optional refresher. Review loads and margins before environmental specification.' },
    ],
  },
  curriculum: [
    {
      id: 'sun-and-heliosphere', title: 'The Sun and the heliosphere',
      description: 'Follow energy and matter from the Sun to near-Earth space.',
      units: [
        unit('environment-orientation', 'Space environment orientation', orientation, 'orientation-review'),
        unit('solar-activity', 'Solar structure and activity', solarActivity, 'solar-activity-review'),
        unit('solar-wind-and-eruptions', 'Solar wind, eruptions and energetic particles', solarWind, 'solar-wind-review'),
      ],
    },
    {
      id: 'geospace', title: 'Plasma, particles and geospace',
      description: 'Explain how charged particles move and how Earth’s field organises them.',
      units: [
        unit('plasma-and-particle-motion', 'Space plasma and charged-particle motion', plasma, 'particle-motion-review'),
        unit('magnetosphere', 'Earth’s magnetosphere', magnetosphere, 'magnetosphere-review'),
        unit('storms-and-radiation-belts', 'Geomagnetic storms and radiation belts', storms, 'storms-review'),
      ],
    },
    {
      id: 'exposure-and-effects', title: 'Atmosphere, radiation and materials effects',
      description: 'Turn environment conditions into spacecraft exposure.',
      units: [
        unit('upper-atmosphere', 'Thermosphere, ionosphere and drag', atmosphere, 'upper-atmosphere-review'),
        unit('radiation-effects', 'Radiation effects on electronics', radiation, 'radiation-effects-review'),
        unit('surface-and-materials', 'Charging, vacuum and materials', materials, 'materials-review'),
        unit('meteoroids-and-debris', 'Meteoroids and orbital debris', debris, 'debris-review'),
      ],
    },
    {
      id: 'forecasting-and-qualification', title: 'Forecasting, uncertainty and qualification',
      description: 'Use observations and models to specify and verify a design.',
      units: [
        unit('forecasting-and-uncertainty', 'Space weather forecasting and uncertainty', forecasting, 'forecasting-review'),
        unit('environmental-qualification', 'Environment specification and qualification', qualification, 'qualification-review'),
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    magnetosphere: { title: 'Compress the magnetosphere', Component: lazy(() => import('./labs/MagnetosphereLab.jsx')) },
    'particle-motion': { title: 'Trace a charged particle', Component: lazy(() => import('./labs/ParticleMotionLab.jsx')) },
    'drag-decay': { title: 'Predict density and orbital decay', Component: lazy(() => import('./labs/DragDecayLab.jsx')) },
    exposure: { title: 'Estimate exposure and margins', Component: lazy(() => import('./labs/ExposureLab.jsx')) },
    uncertainty: { title: 'Propagate environmental uncertainty', Component: lazy(() => import('./labs/UncertaintyLab.jsx')) },
  },
};
