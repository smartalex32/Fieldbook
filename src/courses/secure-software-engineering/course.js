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

// Unit introductions open with an everyday picture and carry their own drawings.
function withPictures(curriculum) {
  return curriculum.map(group => ({
    ...group,
    units: group.units.map(unit => {
      const [first, ...rest] = unit.lessons;
      const { intuition, conceptFigures } = introductions[unit.id];
      return { ...unit, lessons: [{ ...first, intuition, illustration: true, conceptFigures }, ...rest] };
    }),
  }));
}

const designLabs = () => import('./labs/DesignLabs.jsx');
const dataLabs = () => import('./labs/DataLabs.jsx');
const accessLabs = () => import('./labs/AccessLabs.jsx');
const releaseLabs = () => import('./labs/ReleaseLabs.jsx');
function lab(title, load, name) {
  return { title, Component: lazy(async () => ({ default: (await load())[name] })) };
}

const labs = {
  'requirement-check': lab('Test an allowed and a denied read', designLabs, 'RequirementLab'),
  'flow-boundaries': lab('Follow Cedar Watch data flows', designLabs, 'FlowLab'),
  'attack-tree-review': lab('Close the paths of an attack tree', designLabs, 'AttackTreeLab'),
  'reading-validation': lab('Check a sample batch', dataLabs, 'ValidationLab'),
  'request-intent': lab('Tell a real click from a false one', dataLabs, 'RequestIntentLab'),
  'outgoing-request': lab('Stop a request to the wrong place', dataLabs, 'OutgoingLab'),
  'check-then-convert': lab('Check a count before or after converting it', dataLabs, 'CheckConvertLab'),
  'acknowledgement-state': lab('Compare two acknowledgement decisions', dataLabs, 'AcknowledgementLab'),
  'log-fields': lab('Choose the fields of a log event', dataLabs, 'LogFieldsLab'),
  'session-clock': lab('End a session in time', accessLabs, 'SessionLab'),
  'access-matrix': lab('Inspect the station access matrix', accessLabs, 'AccessLab'),
  'token-desk': lab('Present a token to the readings API', accessLabs, 'TokenLab'),
  'service-reach': lab('Limit what a taken-over worker can reach', releaseLabs, 'ReachLab'),
  'digest-join': lab('Match records to a build', releaseLabs, 'DigestLab'),
  'release-review': lab('Review a candidate evidence packet', releaseLabs, 'ReleaseLab'),
  'validator-map': lab('Try every count and size', releaseLabs, 'ValidatorLab'),
  'finding-order': lab('Decide which finding comes first', releaseLabs, 'FindingLab'),
  'denial-rate': lab('Compare refusals with attempts', releaseLabs, 'DenialLab'),
};

export default {
  id: 'secure-software-engineering',
  title: 'Secure Software Engineering',
  summary: 'Protect a monitoring app used by several organisations. Follow the defensive decisions from identifying risks through testing, release and incident response.',
  overview: {
    discipline: 'cybersecurity',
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
  curriculum: withPictures(withUnitIntroductions([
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
  ], introductions)),
  labs,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
