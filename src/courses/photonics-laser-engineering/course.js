import { lazy } from 'react';
import { describingLight } from './content/light.js';
import { passiveBench } from './content/bench.js';
import { lightSources } from './content/emission.js';
import { guidedTransport } from './content/transport.js';
import { detection } from './content/detection.js';
import { metrology } from './content/metrology.js';
import { integration } from './content/integration.js';
import { capstone, unitReview } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, reviewId) => ({
  id, title, lessons, assessment: unitReview(reviewId, title),
});

export default {
  id: 'photonics-laser-engineering',
  title: 'Photonics & Laser Engineering',
  summary: 'Learn how light is generated, shaped, guided and measured in scientific instruments and fibre links.',
  overview: {
    discipline: 'electromagnetics-photonics',
    difficulty: 'Applied',
    minutes: 568,
    audience: 'STEM practitioners learning optics for the first time or returning to it. The course starts with wave intuition and advances to model-based decisions for an enclosed scientific bench and a fibre data link.',
    objectives: [
      'Use wave and photon models to explain interference, polarization and detector readings.',
      'Predict diffraction, Gaussian beam size and the resonance spacing of an ideal cavity.',
      'Explain optical gain, laser operation, modulation and the controls of an enclosed instrument.',
      'Check fibre mode availability, power and timing against the limits of a communication link.',
      'Compare interferometer estimates with calibrated evidence and trace light through a photonic circuit.',
    ],
    prerequisites: [
      { label: 'Required preparation', note: 'Read a graph, rearrange a formula, use scientific notation, convert SI prefixes, and evaluate a sine and a logarithm with a calculator. The course refreshes phase and decibels before using them. All experiments run in the browser.' },
      { label: 'Optional refresher · Interference and modes', courseId: 'physics-for-engineers', lessonId: 'interference-and-modes', note: 'Refresh wave superposition before comparing the two paths.' },
      { label: 'Optional refresher · Complex numbers', courseId: 'applied-engineering-mathematics', lessonId: 'complex-numbers', note: 'Refresh the arrow representation of magnitude and angle.' },
      { label: 'Optional refresher · Optical diffraction', courseId: 'electro-optical-infrared-engineering', lessonId: 'optical-diffraction', note: 'Review what sets resolution for a circular aperture.' },
      { label: 'Optional refresher · Standing waves', courseId: 'rf-electromagnetic-engineering', lessonId: 'standing-waves', note: 'Review how reflection creates repeating patterns before studying cavities.' },
      { label: 'Optional refresher · From sensor to reading', courseId: 'electrical-engineering-fundamentals', lessonId: 'from-sensor-to-reading', note: 'Refresh the electrical measurement chain before studying detectors.' },
    ],
  },
  curriculum: [
    {
      id: 'light-and-passive-optics',
      title: 'Light and passive optics',
      description: 'Use wave and photon descriptions, then follow a beam through an optical bench.',
      units: [
        unit('describing-light', 'Describing light', describingLight, 'light-review'),
        unit('passive-optical-bench', 'The passive optical bench', passiveBench, 'bench-review'),
      ],
    },
    {
      id: 'sources-and-guided-transport',
      title: 'Sources and guided transport',
      description: 'Explain how light starts, builds up and carries a signal down a guide.',
      units: [
        unit('light-from-a-source', 'Light from a source', lightSources, 'sources-review'),
        unit('light-in-a-link', 'Light in a link', guidedTransport, 'transport-review'),
      ],
    },
    {
      id: 'measurement-and-integration',
      title: 'Measurement and integration',
      description: 'Turn light into evidence and bring together a bench, data link and chip.',
      units: [
        unit('detecting-light', 'Detecting light', detection, 'detection-review'),
        unit('optical-measurements', 'Optical measurements', metrology, 'metrology-review'),
        unit('photonics-on-a-chip', 'Photonics on a chip', integration, 'integration-review'),
      ],
    },
  ],
  capstone,
  glossary,
  reference,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    interference: { title: 'Change a two-path fringe', Component: lazy(() => import('./labs/InterferenceLab.jsx')) },
    gaussian: { title: 'Inspect a Gaussian beam', Component: lazy(() => import('./labs/GaussianLab.jsx')) },
    resonator: { title: 'Scan a passive resonator', Component: lazy(() => import('./labs/ResonatorLab.jsx')) },
    'fibre-modes': { title: 'Find the fibre mode cutoff', Component: lazy(() => import('./labs/FibreLab.jsx')) },
    'link-budget': { title: 'Check a fibre link budget', Component: lazy(() => import('./labs/LinkBudgetLab.jsx')) },
    detector: { title: 'Compare detector signal and noise', Component: lazy(() => import('./labs/DetectorLab.jsx')) },
    interferometer: { title: 'Measure a moving mirror', Component: lazy(() => import('./labs/InterferometerLab.jsx')) },
  },
};
