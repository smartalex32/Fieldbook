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

// Unit introductions open with an everyday picture and carry their own drawings.
function withPictures(curriculum) {
  return curriculum.map(group => ({
    ...group,
    units: group.units.map(unit => {
      const [first, ...rest] = unit.lessons;
      const { intuition, figureAfter, conceptFigures } = introductions[unit.id];
      return { ...unit, lessons: [{ ...first, intuition, illustration: true, figureAfter, conceptFigures }, ...rest] };
    }),
  }));
}

const acquisitionLabs = () => import('./labs/AcquisitionLabs.jsx');
const operatorLabs = () => import('./labs/OperatorLabs.jsx');
const geometryLabs = () => import('./labs/GeometryLabs.jsx');
const learningLabs = () => import('./labs/LearningLabs.jsx');
function lab(title, load, name) {
  return { title, Component: lazy(async () => ({ default: (await load())[name] })) };
}

const labs = {
  'sampling-grid': lab('Read stripes with a pixel grid', acquisitionLabs, 'SamplingGridLab'),
  'mix-light': lab('Mix two pixels as light and as codes', acquisitionLabs, 'MixLightLab'),
  histogram: lab('Stretch a display histogram', acquisitionLabs, 'HistogramLab'),
  noise: lab('Compare Gaussian noise and impulses', acquisitionLabs, 'NoiseLab'),
  'block-coding': lab('Round the waves in each block', acquisitionLabs, 'BlockCodingLab'),
  kernels: lab('Inspect a spatial filter', operatorLabs, 'KernelLab'),
  'edges-and-morphology': lab('Find an edge or clean a mask', operatorLabs, 'EdgeMorphLab'),
  'stripe-spectrum': lab('Turn stripes and watch their spectrum', operatorLabs, 'StripeSpectrumLab'),
  deblur: lab('Undo a blur without amplifying noise', operatorLabs, 'DeblurLab'),
  segmentation: lab('Segment two targets under uneven lighting', operatorLabs, 'SegmentationLab'),
  camera: lab('Project a camera-frame point', geometryLabs, 'CameraLab'),
  warp: lab('Shift, turn and tilt a picture', geometryLabs, 'WarpLab'),
  matching: lab('Test descriptor and geometric consistency', geometryLabs, 'MatchingLab'),
  stereo: lab('Convert disparity to depth', geometryLabs, 'StereoLab'),
  flow: lab('Solve local motion constraints', geometryLabs, 'FlowLab'),
  'ray-crossing': lab('Plan where the viewing rays cross', geometryLabs, 'RayCrossingLab'),
  'small-network': lab('Follow a picture through a small network', learningLabs, 'SmallNetworkLab'),
  evaluation: lab('Evaluate ranked detections', learningLabs, 'EvaluationLab'),
  patches: lab('Cut a picture into patches', learningLabs, 'PatchLab'),
  'frame-queue': lab('Queue frames or keep them fresh', learningLabs, 'FrameQueueLab'),
  'basin-replay': lab('Replay the six basin scenes', learningLabs, 'BasinReplayLab'),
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
  curriculum: withPictures(withUnitIntroductions([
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
  ], introductions)),
  labs, glossary, reference, capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
};
