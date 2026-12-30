import { illustrated } from './content/placements.js';
import equationNotation from './content/equation-notation.js';
import { lazy } from 'react';
import { withUnitIntroductions } from '../unit-introductions.js';
import introductions from './content/introductions.js';
import { hostAndSite, dataInfrastructure } from './content/foundations.js';
import { serviceAndTraffic, deployAndScale } from './content/cloud.js';
import { reliableOperation, locationAndEconomics, architectureStudy } from './content/operations.js';
import { assessments, capstone } from './content/assessments.js';
import { glossary, reference } from './content/reference.js';

function unit(id, title, lessons) {
  return { id, title, lessons, assessment: assessments[id] };
}

function lab(name) {
  return lazy(() => import('./labs/Labs.jsx').then(module => ({ default: module[name] })));
}

export default {
  id: 'infrastructure-cloud-architecture',
  title: 'Infrastructure & Cloud Architecture',
  summary: 'Follow an application from physical machines to the cloud. Compare designs by capacity, recovery time, where data lives and cost.',
  overview: {
    discipline: 'cloud-devops',
    difficulty: 'Applied',
    minutes: 388,
    audience: 'STEM professionals and engineers planning the infrastructure for a software or scientific workload.',
    objectives: [
      'Trace a workload through physical hosts, virtualisation, storage and cloud network boundaries.',
      'Choose deployment and placement models based on operational responsibilities and workload fit.',
      'Estimate capacity, backlog, recovery time, recoverable data age and total cost.',
      'Defend an owned, cloud or hybrid architecture against a common set of requirements and failure scenarios.',
    ],
    prerequisites: [
      { label: 'Start with rates, percentages and reading a simple system diagram. Optional refreshers appear at the relevant lessons.' },
    ],
  },
  equationNotation,
  curriculum: withUnitIntroductions([
    {
      id: 'foundations',
      title: 'Foundations',
      description: 'Follow compute and data through servers, facilities and storage systems.',
      units: [
        unit('host-and-site', 'Hosts and facilities', hostAndSite),
        unit('data-infrastructure', 'Data infrastructure', dataInfrastructure),
      ],
    },
    {
      id: 'cloud-and-deployment',
      title: 'Cloud and deployment',
      description: 'Choose service boundaries and place, route and scale a workload.',
      units: [
        unit('service-and-traffic', 'Cloud services and traffic', serviceAndTraffic),
        unit('deploy-and-scale', 'Deployment and scaling', deployAndScale),
      ],
    },
    {
      id: 'operational-architecture',
      title: 'Operational architecture',
      description: 'Compare deployment designs through failures, changing demand and location constraints.',
      units: [
        unit('reliable-operation', 'Reliable operation', reliableOperation),
        unit('location-and-economics', 'Location and economics', locationAndEconomics),
        unit('architecture-study', 'Architecture study', architectureStudy),
      ],
    },
  ], introductions).map(group => ({
    ...group,
    units: group.units.map(unit => ({
      ...unit,
      lessons: unit.lessons.map(lesson => illustrated(lesson.intro
        ? { ...lesson, intuition: introductions[unit.id].intuition }
        : lesson)),
    })),
  })),
  labs: {
    'tile-rate': { title: 'Find the tile limit', Component: lab('Tiles') },
    'guest-fit': { title: 'Fit guests on one host', Component: lab('GuestsLab') },
    'zone-work': { title: 'Which workers can take jobs?', Component: lab('ZonesLab') },
    'plan-review': { title: 'Inspect the proposed switch', Component: lab('PlanLab') },
    'surviving-load': { title: 'Size the surviving pools', Component: lab('PoolsLab') },
    'remote-race': { title: 'Race the remote worker', Component: lab('RaceLab') },
    'station-buffer': { title: 'Fill the local store', Component: lab('BufferLab') },
    'storm-choice': { title: 'Test the storm design', Component: lab('StormLab') },
    topology: { title: 'Trace an archive request', Component: lab('TopologyLab') },
    storage: { title: 'Compare storage bottlenecks', Component: lab('StorageLab') },
    capacity: { title: 'Plan elastic worker capacity', Component: lab('CapacityLab') },
    recovery: { title: 'Screen a site-loss plan', Component: lab('RecoveryLab') },
    cost: { title: 'Compare cost at matched scope', Component: lab('CostLab') },
  },
  Illustration: lazy(() => import('./Illustration.jsx')),
  Sources: lazy(() => import('./Sources.jsx')),
  glossary,
  reference,
  capstone,
};
