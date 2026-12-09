import { debtItemIds, debtItems, debtWindows, protectedHours } from '../content/case.js';

export function compareDebt(window, selected) {
  const { totalHours, uses } = debtWindows[window];
  const allowance = totalHours - protectedHours;
  const rows = debtItemIds.map(id => ({
    id,
    uses: uses[id],
    avoided: uses[id] * debtItems[id].avoidedPerUse,
  }));

  let cost = 0;
  let avoided = 0;
  for (const row of rows) {
    if (selected.includes(row.id)) {
      cost += debtItems[row.id].cost;
      avoided += row.avoided;
    }
  }
  return { totalHours, allowance, rows, cost, avoided, remaining: allowance - cost };
}
