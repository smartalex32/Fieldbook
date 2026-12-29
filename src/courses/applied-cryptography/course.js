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
  summary: 'Learn how software checks who sent a message, protects data in transit and keeps cryptographic keys safe over time.',
  overview: {
    discipline: 'cybersecurity',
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
    'acceptance-gate': { title: 'What gets into the record?', Component: lazy(() => import('./labs/FoundationLabs.jsx').then(module => ({ default: module.AcceptanceLab }))) },
    'modular-arithmetic': { title: 'Residues, inverses and powers', Component: lazy(() => import('./labs/FoundationLabs.jsx').then(module => ({ default: module.ModularLab }))) },
    'multiply-map': { title: 'Can a multiplication be undone?', Component: lazy(() => import('./labs/FoundationLabs.jsx').then(module => ({ default: module.MultiplyLab }))) },
    'caesar-shift': { title: 'Historical Caesar shift', Component: lazy(() => import('./labs/FoundationLabs.jsx').then(module => ({ default: module.CaesarLab }))) },
    'guess-the-value': { title: 'Guess the secret value', Component: lazy(() => import('./labs/FoundationLabs.jsx').then(module => ({ default: module.GuessLab }))) },
    'message-layout': { title: 'Fit a message into blocks', Component: lazy(() => import('./labs/FoundationLabs.jsx').then(module => ({ default: module.LayoutLab }))) },
    'mode-patterns': { title: 'What a mode lets through', Component: lazy(() => import('./labs/PrimitiveLabs.jsx').then(module => ({ default: module.ModesLab }))) },
    'hash-digest': { title: 'SHA-256 and byte boundaries', Component: lazy(() => import('./labs/PrimitiveLabs.jsx').then(module => ({ default: module.HashLab }))) },
    'tag-check': { title: 'Check a tag at the other end', Component: lazy(() => import('./labs/PrimitiveLabs.jsx').then(module => ({ default: module.TagLab }))) },
    'authenticated-message': { title: 'Authenticate a station message', Component: lazy(() => import('./labs/PrimitiveLabs.jsx').then(module => ({ default: module.MessageLab }))) },
    'password-budget': { title: 'Make password checks costly', Component: lazy(() => import('./labs/KeyLabs.jsx').then(module => ({ default: module.PasswordLab }))) },
    'toy-curve-walk': { title: 'Walk along a toy curve', Component: lazy(() => import('./labs/KeyLabs.jsx').then(module => ({ default: module.CurveLab }))) },
    'toy-key-agreement': { title: 'Toy Diffie–Hellman', Component: lazy(() => import('./labs/KeyLabs.jsx').then(module => ({ default: module.AgreementLab }))) },
    'signature-decision': { title: 'Signature first, then the number', Component: lazy(() => import('./labs/KeyLabs.jsx').then(module => ({ default: module.SignatureLab }))) },
    'certificate-checks': { title: 'Synthetic certificate checks', Component: lazy(() => import('./labs/ChannelLabs.jsx').then(module => ({ default: module.CertificateLab }))) },
    'handshake-steps': { title: 'Step through a TLS handshake', Component: lazy(() => import('./labs/ChannelLabs.jsx').then(module => ({ default: module.HandshakeLab }))) },
    'key-rotation': { title: 'Retire an old key safely', Component: lazy(() => import('./labs/LifecycleLabs.jsx').then(module => ({ default: module.RotationLab }))) },
    'rewrap-cost': { title: 'What a new key costs', Component: lazy(() => import('./labs/LifecycleLabs.jsx').then(module => ({ default: module.RewrapLab }))) },
    'counter-restore': { title: 'Restore a writer from a snapshot', Component: lazy(() => import('./labs/LifecycleLabs.jsx').then(module => ({ default: module.CounterLab }))) },
    'migration-window': { title: 'How long is old traffic exposed?', Component: lazy(() => import('./labs/LifecycleLabs.jsx').then(module => ({ default: module.MigrationLab }))) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
