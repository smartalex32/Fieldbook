import { lazy } from 'react';
import { withUnitIntroductions } from '../unit-introductions.js';
import introductions from './content/introductions.js';
import { requirements, flowBoundaries, threatDesign } from './content/design.js';
import { inputContracts, browserBoundaries, filesEgress } from './content/inputs.js';
import { safeParsing, atomicState, privateData } from './content/processing.js';
import { peopleSessions, objectAuthorisation, delegationIdentity } from './content/identity.js';
import { runtime, supplyChain, releaseEvidence } from './content/delivery.js';
import { verification, triage, response } from './content/operations.js';
import {
  capstone, deliveryReview, designReview, identityReview, inputReview, operationsReview, processingReview,
} from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'secure-software-engineering',
  title: 'Secure Software Engineering',
  summary: 'Protect a monitoring app used by several organisations. Follow the defensive decisions from identifying risks through testing, release and incident response.',
  overview: {
    discipline: 'infrastructure',
    difficulty: 'Applied',
    minutes: 344,
    audience: 'STEM practitioners and software developers who design, review or maintain connected applications.',
    objectives: [
      'Trace application trust boundaries and write security requirements with observable outcomes.',
      'Apply preventive validation, rendering, storage and state-transition contracts.',
      'Distinguish authentication, delegation and tenant-scoped object authorisation.',
      'Join release evidence to the exact artifact, environment and control it covers.',
      'Triage a software finding and document remediation, disclosure and verification.',
    ],
    prerequisites: [
      { label: 'Read small functions, an HTTP request and response, and a simple database query.', note: 'Examples provide the policy, inputs and expected results. Lesson links offer optional preparation in related Fieldbook courses.' },
    ],
  },
  curriculum: withUnitIntroductions([
    {
      id: 'design',
      title: 'Design',
      description: 'Define what the monitoring system needs to protect and where to check it.',
      units: [
        { id: 'protection-requirements', title: 'Protection requirements', lessons: [requirements, flowBoundaries, threatDesign], assessment: designReview },
      ],
    },
    {
      id: 'implementation',
      title: 'Implementation',
      description: 'Enforce contracts on data, processing and permissions as Cedar Watch gains write access and exports.',
      units: [
        { id: 'input-and-browser', title: 'Inputs and browser boundaries', lessons: [inputContracts, browserBoundaries, filesEgress], assessment: inputReview },
        { id: 'processing-and-data', title: 'Processing and data', lessons: [safeParsing, atomicState, privateData], assessment: processingReview },
        { id: 'identity-and-access', title: 'Identity and access', lessons: [peopleSessions, objectAuthorisation, delegationIdentity], assessment: identityReview },
      ],
    },
    {
      id: 'operations',
      title: 'Operations',
      description: 'Decide whether to release the artifact, then maintain and verify it through change.',
      units: [
        { id: 'delivery-and-release', title: 'Delivery and release', lessons: [runtime, supplyChain, releaseEvidence], assessment: deliveryReview },
        { id: 'verification-and-response', title: 'Verification and response', lessons: [verification, triage, response], assessment: operationsReview },
      ],
    },
  ], introductions),
  labs: {
    'flow-boundaries': { title: 'Follow Cedar Watch data flows', Component: lazy(() => import('./labs/FlowLab.jsx')) },
    'reading-validation': {
      title: 'Check a sample batch',
      Component: lazy(() => import('./labs/RequestLabs.jsx').then(module => ({ default: module.ValidationLab }))),
    },
    'acknowledgement-state': {
      title: 'Compare two acknowledgement decisions',
      Component: lazy(() => import('./labs/RequestLabs.jsx').then(module => ({ default: module.AcknowledgementLab }))),
    },
    'access-matrix': {
      title: 'Inspect the station access matrix',
      Component: lazy(() => import('./labs/RequestLabs.jsx').then(module => ({ default: module.AccessLab }))),
    },
    'release-review': { title: 'Review a candidate evidence packet', Component: lazy(() => import('./labs/ReleaseLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
