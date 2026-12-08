import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { dimensional, ingestion, platformStorage, records, workloads } from './content/foundations.js';
import { cdcLogs, columnar, delivery, eventTime, schema, transforms } from './content/applied.js';
import { distributed, features, lineage, orchestration, platforms, quality, reliability, scientific } from './content/advanced.js';
import { capstone, changeReview, contractsReview, modelingReview, operationReview, productsReview, sourcesReview, trustedReview } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

export default {
  id: 'data-engineering',
  title: 'Data Engineering',
  summary: 'Build reproducible pipelines that turn operational records into reliable analytical, scientific and machine learning data products.',
  overview: {
    discipline: 'modeling',
    difficulty: 'Foundations',
    minutes: 930,
    audience: 'STEM practitioners learning how to design, implement and operate trustworthy data pipelines.',
    objectives: [
      'Design ingestion and storage from a declared workload and observation grain.',
      'Validate and transform inputs with reproducible file, schema and publication contracts.',
      'Reason about event time, late arrivals, consumer progress and recovery.',
      'Publish an auditable release with reliability, access and downstream use defined.',
    ],
    prerequisites: [
      { label: 'Start with the sensor story. Applied SQL begins at Fact grain and dimensional models. Be ready to trace joins and grouped rows, read a named query (CTE) and follow a window function. Equivalent SQL experience is fine. Basic Python and file handling support the optional local runs.' },
    ],
  },
  equationNotation,
  curriculum: [
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Trace a sensor reading from capture to analytical use.',
      units: [
        { id: 'workloads-and-sources', title: 'Workloads and sources', lessons: [workloads, records, ingestion], assessment: sourcesReview },
        { id: 'analytical-models', title: 'Analytical stores and models', lessons: [platformStorage, dimensional], assessment: modelingReview },
      ],
    },
    {
      id: 'applied',
      title: 'Applied pipelines',
      description: 'Build repeatable transformations that tolerate schema changes, late readings and replay.',
      units: [
        { id: 'storage-contracts', title: 'Storage and transformation contracts', lessons: [transforms, columnar, schema], assessment: contractsReview },
        { id: 'change-and-time', title: 'Change and time', lessons: [cdcLogs, eventTime, delivery], assessment: changeReview },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced production practice',
      description: 'Recover bounded runs, publish trustworthy results and serve specialist consumers.',
      units: [
        { id: 'execution-and-operation', title: 'Execution and operation', lessons: [orchestration, distributed], assessment: operationReview },
        { id: 'trusted-releases', title: 'Trusted releases', lessons: [quality, lineage, reliability], assessment: trustedReview },
        { id: 'downstream-products', title: 'Downstream products and infrastructure', lessons: [features, scientific, platforms], assessment: productsReview },
      ],
    },
  ],
  labs: {
    'sensor-pipeline': { title: 'Sensor pipeline', Component: lazy(() => import('./labs/PipelineLab.jsx')) },
    'schema-readers': { title: 'Writer and reader compatibility', Component: lazy(() => import('./labs/SchemaLab.jsx')) },
    'event-timeline': { title: 'Event time and window closure', Component: lazy(() => import('./labs/TimelineLab.jsx')) },
    'delivery-replay': { title: 'Crash and replay', Component: lazy(() => import('./labs/ReplayLab.jsx')) },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
