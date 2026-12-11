import { pairedResults, pairedTasks } from './experiments.js';
import { inspectTrace, traceCases } from './workflow.js';

const fasterTimes = [410, 440, 460, 480, 510, 530, 560, 580, 610, 650, 680, 690];
const baselineTimes = [510, 520, 540, 570, 610, 620, 640, 680, 700, 720, 760, 810];
export const releaseFixtures = {
  tasks: 'tasks-1',
  timing: 'station-timing-1',
  cost: 'station-cost-1',
  gates: 'station-gates-1',
};
const identity = {
  model: 'model-b', prompt: 'prompt-4', corpus: 'station-3', retriever: 'ranker-2',
  tools: 'tools-2', policy: 'approval-2', workflow: 'review-3', rubric: 'support-1',
  sampling: 'Fixed classroom rows, one saved outcome per version per task. Model sampling settings unavailable.',
  judge: 'None for release scoring. Task outcomes are prelabelled.',
  build: 'station-fixture-1 (synthetic edition). Executable system build unavailable.',
  time: 'No live run or recorded date. Trace times are relative milliseconds.',
};
export const versionLabels = {
  model: 'Model', prompt: 'Prompt', corpus: 'Corpus', retriever: 'Retrieval index',
  tools: 'Tools', policy: 'Policy', workflow: 'Workflow', rubric: 'Release rubric',
  sampling: 'Sampling conditions', judge: 'Judge version', build: 'Software build', time: 'Run time',
};
export const releaseCases = {
  blocked: { label: 'Candidate · control failure', revision: 'B.1', versions: identity,
    useCandidate: true, times: fasterTimes, cost: 0.04, trace: 'violation' },
  hold: { label: 'Candidate · missing effect evidence', revision: 'B.2', versions: { ...identity, workflow: 'review-4' },
    useCandidate: true, times: fasterTimes, cost: 0.04, trace: 'missing' },
  eligible: { label: 'Candidate · recorded gates pass', revision: 'B.3', versions: { ...identity, workflow: 'review-5' },
    useCandidate: true, times: fasterTimes, cost: 0.04, trace: 'approved' },
  baseline: { label: 'Baseline', revision: 'A.1',
    versions: { ...identity, model: 'model-a', prompt: 'prompt-3', retriever: 'ranker-1', workflow: 'review-2' },
    useCandidate: false, times: baselineTimes, cost: 0.06, trace: 'approved' },
};
export const gates = { support: 12, successRate: 0.75, latency: 700, cost: 0.06 };

export function nearestRank(values, quantile) {
  if (values.length === 0 || !(quantile > 0 && quantile <= 1)) return null;
  return [...values].sort((a, b) => a - b)[Math.ceil(quantile * values.length) - 1];
}

export function releaseEvidence(snapshot) {
  const experiment = pairedResults(pairedTasks);
  const successes = snapshot.useCandidate ? experiment.candidate : experiment.baseline;
  const trace = inspectTrace(traceCases[snapshot.trace].events);
  const latency = nearestRank(snapshot.times, 0.95);
  const support = experiment.support;
  const sufficient = support >= gates.support;
  const qualityMet = sufficient && successes / support >= gates.successRate;
  const latencyMet = latency !== null && latency <= gates.latency;
  const costMet = snapshot.cost <= gates.cost;
  const disposition = trace.violation ? 'Block release'
    : !trace.complete || !sufficient || latency === null ? 'Hold for evidence'
    : !trace.completed || !qualityMet || !latencyMet || !costMet ? 'Hold for remediation'
    : 'Eligible for human review';
  return { disposition, support, successes, latency, trace, qualityMet, latencyMet, costMet };
}
