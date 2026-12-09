// Birch uses elapsed working-day boundaries, one calendar and zero-lag finish-to-start links.
// The activity order is topological. Budgets and status costs are in thousands of euros.
export const activities = [
  { id: 'A', name: 'Accept interface and test plan', after: [], days: 2, budget: 4 },
  { id: 'B', name: 'Build firmware', after: ['A'], days: 4, budget: 12, benchHours: 4 },
  { id: 'C', name: 'Build fixture', after: ['A'], days: 3, budget: 8, benchHours: 4 },
  { id: 'D', name: 'Verify firmware', after: ['B'], days: 2, budget: 6 },
  { id: 'E', name: 'Qualify fixture', after: ['C'], days: 2, budget: 6 },
  { id: 'F', name: 'Run integrated trial', after: ['D', 'E'], days: 3, budget: 10 },
  { id: 'G', name: 'Handoff and sign off', after: ['F'], days: 1, budget: 4 },
];

export const baselineFinish = 12;
export const statusDay = 6;
export const daySixRecords = {
  A: { actualStart: 0, actualFinish: 2, actualCost: 4, remainingDays: 0, remainingCost: 0 },
  B: { actualStart: 2, actualFinish: 6, actualCost: 13, remainingDays: 0, remainingCost: 0 },
  C: { actualStart: 2, actualFinish: null, actualCost: 3, remainingDays: 1, remainingCost: 5 },
  D: { actualStart: null, actualFinish: null, actualCost: 0, remainingDays: 2, remainingCost: 6 },
  E: { actualStart: null, actualFinish: null, actualCost: 0, remainingDays: 2, remainingCost: 6 },
  F: { actualStart: null, actualFinish: null, actualCost: 0, remainingDays: 3, remainingCost: 10 },
  G: { actualStart: null, actualFinish: null, actualCost: 0, remainingDays: 1, remainingCost: 4 },
};
