import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { properties, modular, fields, history, randomness, ciphers, modes, hashes, macs } from './content/foundations.js';
import { aead, derivation, publicKey, agreement, signatures, certificates, tls } from './content/applied.js';
import { keyManagement, envelopes, assurance, quantum } from './content/advanced.js';
import { contractsReview, symmetricReview, compositionReview, identityReview, operationsReview, transitionReview, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'applied-cryptography',
  title: 'Applied Cryptography',
  summary: 'Understand the mathematics and engineering contracts behind authenticated messages, trusted channels and long-lived key protection.',
  overview: {
    discipline: 'infrastructure',
    difficulty: 'Foundations',
    minutes: 405,
    audience: 'STEM practitioners and software engineers designing or reviewing trustworthy systems.',
    objectives: [
      'Compute modular residues, inverses and toy shared values and explain their production limits.',
      'Choose encryption, authentication, signatures and key derivation for a named protection goal.',
      'Validate the distinctions among a working cryptographic operation, trusted identity and fresh application state.',
      'Trace TLS and envelope protection across endpoints and demonstrate defensive rejection cases.',
      'Defend a key lifecycle and post-quantum migration plan against recovery and interoperability needs.',
    ],
    prerequisites: [
      { label: 'Use elementary algebra and follow a few lines of JavaScript. The opening lesson shows how a byte appears in binary and hexadecimal and gives the output to read without a runtime. Computer Networking is optional preparation for the protocol unit.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Connect protection goals and number theory to symmetric primitives.',
      units: [
        { id: 'security-contracts', title: 'Security contracts and arithmetic', lessons: [properties, modular, fields, history, randomness], assessment: contractsReview },
        { id: 'symmetric-primitives', title: 'Symmetric ciphers and integrity', lessons: [ciphers, modes, hashes, macs], assessment: symmetricReview },
      ],
    },
    {
      id: 'applied',
      title: 'Applied',
      description: 'Compose maintained primitives and authenticate a channel.',
      units: [
        { id: 'safe-composition', title: 'Safe composition and key roles', lessons: [aead, derivation, publicKey], assessment: compositionReview },
        { id: 'identity-and-channels', title: 'Identity, agreement and channels', lessons: [agreement, signatures, certificates, tls], assessment: identityReview },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Operate and replace cryptography through deployment and recovery.',
      units: [
        { id: 'key-operations', title: 'Key operations and data boundaries', lessons: [keyManagement, envelopes], assessment: operationsReview },
        { id: 'assurance-and-transition', title: 'Assurance and transition', lessons: [assurance, quantum], assessment: transitionReview },
      ],
    },
  ],
  labs: {
    'modular-arithmetic': { title: 'Residues, inverses and powers', Component: lazy(() => import('./labs/ModularLab.jsx')) },
    'caesar-shift': { title: 'Historical Caesar shift', Component: lazy(() => import('./labs/CaesarLab.jsx')) },
    'hash-digest': { title: 'SHA-256 and byte boundaries', Component: lazy(() => import('./labs/HashLab.jsx')) },
    'authenticated-message': { title: 'Authenticate a station message', Component: lazy(() => import('./labs/MessageLab.jsx')) },
    'toy-key-agreement': { title: 'Toy Diffie–Hellman', Component: lazy(() => import('./labs/AgreementLab.jsx')) },
    'certificate-checks': { title: 'Synthetic certificate checks', Component: lazy(() => import('./labs/CertificateLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
