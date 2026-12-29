import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { humanFactors, research } from './content/foundations.js';
import { delivery, interaction } from './content/interaction.js';
import { operations, visualisation } from './content/displays.js';
import { evaluation } from './content/evaluation.js';
import { capstone, reviews } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

const unit = (id, title, lessons, assessment) => ({ id, title, lessons, assessment });

export default {
  id: 'human-computer-interaction',
  title: 'UX Design & Human-Computer Interaction',
  summary: 'Research how people use software, then design and evaluate accessible interfaces for everyday work and scientific monitoring.',
  overview: {
    discipline: 'software-development',
    difficulty: 'Foundations',
    minutes: 495,
    audience: 'STEM professionals, software developers and technical leads building interfaces for engineering work.',
    prerequisites: [
      { label: 'Entry skills: follow a task through a web form, read labels on a simple chart, and compare small counts. The lessons teach the design and measurement methods as they arise.' },
      { label: 'Optional refresher: descriptive statistics and intervals. The forecast and evaluation lessons link to worked examples. A prototyping tool is optional.' },
    ],
    objectives: [
      'Use perception, attention, memory and motor behaviour to explain an interface trade-off.',
      'Trace stakeholder research and tasks to navigation, flows and observable acceptance criteria.',
      'Design, prototype and audit responsive interfaces with accessible components and recoverable states.',
      'Select representations for scientific data, uncertainty and alarms in real-time monitoring.',
      'Combine inspection, task metrics and verification into an evidence-based design decision.',
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations', title: 'Human factors and discovery',
      description: 'Understand the operator’s task and translate observations into an interface structure.',
      units: [
        unit('human-factors', 'Perception, cognition and human-centred design', humanFactors, reviews.humanFactors),
        unit('research-and-navigation', 'Research, navigation and visual hierarchy', research, reviews.research),
      ],
    },
    {
      id: 'applied', title: 'Interaction and implementation',
      description: 'Design responsive, recoverable interactions and deliver accessible components.',
      units: [
        unit('interaction-design', 'Interaction, forms and responsive layout', interaction, reviews.interaction),
        unit('accessible-delivery', 'Design systems, prototyping and accessibility', delivery, reviews.delivery),
      ],
    },
    {
      id: 'practice', title: 'Scientific displays and evaluation',
      description: 'Build interpretable monitoring views and evaluate them under realistic tasks.',
      units: [
        unit('scientific-displays', 'Dense data and scientific visualisation', visualisation, reviews.visualisation),
        unit('operator-workstations', 'Live monitoring and operator judgement', operations, reviews.operations),
        unit('evaluation-and-iteration', 'Evaluation, critique and iteration', evaluation, reviews.evaluation),
      ],
    },
  ],
  glossary,
  reference,
  capstone,
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  labs: {
    'visual-search': { title: 'Find the filled triangle', Component: lazy(() => import('./labs/HumanLabs.jsx').then(m => ({ default: m.SearchLab }))) },
    'refresh-times': { title: 'Refresh a silent station', Component: lazy(() => import('./labs/HumanLabs.jsx').then(m => ({ default: m.RefreshLab }))) },
    'issue-discovery': { title: 'Count the studies that miss an issue', Component: lazy(() => import('./labs/HumanLabs.jsx').then(m => ({ default: m.DiscoveryLab }))) },
    navigation: { title: 'Compare two navigation trees', Component: lazy(() => import('./labs/StructureLabs.jsx').then(m => ({ default: m.NavigationLab }))) },
    hierarchy: { title: 'Compare station card hierarchies', Component: lazy(() => import('./labs/StructureLabs.jsx').then(m => ({ default: m.HierarchyLab }))) },
    'target-acquisition': { title: 'Compare movement and choice models', Component: lazy(() => import('./labs/InteractionLabs.jsx').then(m => ({ default: m.TargetLab }))) },
    'form-recovery': { title: 'Recover from a validation error', Component: lazy(() => import('./labs/InteractionLabs.jsx').then(m => ({ default: m.FormLab }))) },
    'responsive-layout': { title: 'Compare fixed and reflowing layouts', Component: lazy(() => import('./labs/InteractionLabs.jsx').then(m => ({ default: m.ResponsiveLab }))) },
    'theme-tokens': { title: 'Change a role and see who follows', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(m => ({ default: m.TokenLab }))) },
    'prototype-path': { title: 'Click through two prototypes', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(m => ({ default: m.PrototypeLab }))) },
    accessibility: { title: 'Inspect contrast, focus and status', Component: lazy(() => import('./labs/DeliveryLabs.jsx').then(m => ({ default: m.AccessibilityLab }))) },
    'dashboard-density': { title: 'Compare station table density', Component: lazy(() => import('./labs/DataLabs.jsx').then(m => ({ default: m.DensityLab }))) },
    'encoding-read': { title: 'Read the same wind three ways', Component: lazy(() => import('./labs/DataLabs.jsx').then(m => ({ default: m.EncodingLab }))) },
    'colour-scale': { title: 'Look for edges that are not there', Component: lazy(() => import('./labs/DataLabs.jsx').then(m => ({ default: m.ColourLab }))) },
    uncertainty: { title: 'Count the chance of crossing a limit', Component: lazy(() => import('./labs/DataLabs.jsx').then(m => ({ default: m.UncertaintyLab }))) },
    'stream-clock': { title: 'Watch a feed fall silent', Component: lazy(() => import('./labs/MonitorLabs.jsx').then(m => ({ default: m.StreamLab }))) },
    'freeze-probe': { title: 'Freeze the screen and ask', Component: lazy(() => import('./labs/MonitorLabs.jsx').then(m => ({ default: m.ProbeLab }))) },
    'alarm-replay': { title: 'Inspect raw events and actionable alarms', Component: lazy(() => import('./labs/MonitorLabs.jsx').then(m => ({ default: m.AlarmLab }))) },
    evaluation: { title: 'Compare pilot evaluation results', Component: lazy(() => import('./labs/EvaluationLabs.jsx').then(m => ({ default: m.EvaluationLab }))) },
    'sticky-panel': { title: 'Find the hidden focus', Component: lazy(() => import('./labs/EvaluationLabs.jsx').then(m => ({ default: m.PanelLab }))) },
  },
};
