import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { withUnitIntroductions } from '../unit-introductions.js';
import introductions from './content/introductions.js';
import { acquisition, fidelity } from './content/acquisition.js';
import { checks, capstone } from './content/assessments.js';
import { assurance } from './content/assurance.js';
import { calibratedViews } from './content/geometry.js';
import { learnedVision } from './content/learning.js';
import { multipleViews } from './content/multiview.js';
import { operators } from './content/operators.js';
import { glossary, reference } from './content/reference.js';
import { regions } from './content/regions.js';

const imageLabs = () => import('./labs/ImageLabs.jsx');
const geometryLabs = () => import('./labs/GeometryLabs.jsx');
function lab(title, load, name) {
  return { title, Component: lazy(async () => ({ default: (await load())[name] })) };
}

const labs = {
  histogram: lab('Stretch a display histogram', imageLabs, 'HistogramLab'),
  noise: lab('Compare Gaussian noise and impulses', imageLabs, 'NoiseLab'),
  kernels: lab('Inspect a spatial filter', imageLabs, 'KernelLab'),
  'edges-and-morphology': lab('Compare edge evidence or mask topology', imageLabs, 'EdgeMorphLab'),
  segmentation: lab('Segment two targets under uneven lighting', imageLabs, 'SegmentationLab'),
  camera: lab('Project a camera-frame point', geometryLabs, 'CameraLab'),
  matching: lab('Test descriptor and geometric consistency', geometryLabs, 'MatchingLab'),
  stereo: lab('Convert disparity to depth', geometryLabs, 'StereoLab'),
  flow: lab('Solve local motion constraints', geometryLabs, 'FlowLab'),
  evaluation: { title: 'Evaluate ranked detections', Component: lazy(() => import('./labs/EvaluationLab.jsx')) },
};

export default {
  id: 'computer-vision-image-processing',
  equationNotation,
  title: 'Computer Vision & Image Processing',
  summary: 'Learn to measure features in images, estimate depth with calibrated cameras and test models that recognise objects.',
  overview: {
    discipline: 'signal-processing-sensing',
    difficulty: 'Foundations',
    minutes: 551,
    audience: 'STEM professionals who want to build or evaluate imaging and vision pipelines. Start with arrays, basic algebra and a camera. Later exercises use vectors, probability and Python.',
    objectives: [
      'Explain how sampling, noise, colour and encoding affect image measurements.',
      'Implement filtering, segmentation and registration with explicit coordinate and boundary conventions.',
      'Use calibrated projection, correspondence and motion to estimate geometry and diagnose ambiguity.',
      'Choose a learned output and evaluate its accuracy, robustness and timing on independent evidence.',
    ],
    prerequisites: [
      { label: 'Read an array and use basic algebra to start. Calibration uses vectors and matrices. The learned-vision lessons introduce probability and evaluation as needed.' },
    ],
  },
  curriculum: withUnitIntroductions([
    {
      id: 'foundations', title: 'Foundations',
      description: 'Trace how light becomes an image and predict where the recorded evidence degrades.',
      units: [
        { id: 'image-acquisition', title: 'Digital image acquisition', lessons: acquisition, assessment: checks.acquisition },
        { id: 'image-fidelity', title: 'Contrast, noise and compression', lessons: fidelity, assessment: checks.fidelity },
      ],
    },
    {
      id: 'applied', title: 'Applied',
      description: 'Filter and segment images, then align observations through calibrated camera geometry.',
      units: [
        { id: 'image-operators', title: 'Spatial and frequency operators', lessons: operators, assessment: checks.operators },
        { id: 'image-regions', title: 'Masks and regions', lessons: regions, assessment: checks.regions },
        { id: 'calibrated-views', title: 'Cameras and registration', lessons: calibratedViews, assessment: checks.geometry },
      ],
    },
    {
      id: 'advanced', title: 'Advanced',
      description: 'Recover motion and geometry, learn spatial labels, and establish evidence for operation.',
      units: [
        { id: 'multiple-views', title: 'Depth, motion and reconstruction', lessons: multipleViews, assessment: checks.multipleViews },
        { id: 'learning-from-images', title: 'Learned visual recognition', lessons: learnedVision, assessment: checks.learning },
        { id: 'vision-assurance', title: 'Evaluation and deployment', lessons: assurance, assessment: checks.assurance },
      ],
    },
  ], introductions),
  labs, glossary, reference, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
