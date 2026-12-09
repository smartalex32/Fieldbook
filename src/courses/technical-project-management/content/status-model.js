import { activities, daySixRecords, statusDay } from './case.js';
import { birchSchedule } from '../labs/schedule-model.js';

// Use a 0/100 credit rule at the day-6 boundary and matched actual costs.
// The alternate forecast buys one day on E for €2k with a second station and operator.
export function birchStatus({ expediteQualification = false } = {}) {
  const baseline = birchSchedule();
  const budget = baseline.rows.reduce((sum, row) => sum + row.budget, 0);
  const planned = baseline.rows.filter(row => row.earlyFinish <= statusDay)
    .reduce((sum, row) => sum + row.budget, 0);
  const forecast = new Map();
  let earned = 0;
  let actual = 0;
  let toComplete = 0;
  for (const activity of activities) {
    const record = daySixRecords[activity.id];
    const expedite = expediteQualification && activity.id === 'E';
    if (record.actualFinish !== null) earned += activity.budget;
    actual += record.actualCost;
    toComplete += record.remainingCost + (expedite ? 2 : 0);

    const start = record.actualStart ?? Math.max(statusDay, ...activity.after.map(id => forecast.get(id).finish));
    const remainingDays = record.remainingDays - (expedite ? 1 : 0);
    const finish = record.actualFinish ?? Math.max(start, statusDay) + remainingDays;
    forecast.set(activity.id, { start, finish });
  }

  return {
    budget,
    planned,
    earned,
    actual,
    scheduleVariance: earned - planned,
    costVariance: earned - actual,
    scheduleIndex: earned / planned,
    costIndex: earned / actual,
    toComplete,
    costAtCompletion: actual + toComplete,
    persistentCostIndexForecast: budget / (earned / actual),
    finish: forecast.get('G').finish,
    forecast,
  };
}
