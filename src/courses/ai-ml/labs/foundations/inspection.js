// One later shift with eight machines, listed by vibration. Scores are read at 08:00 and failures are known at 09:00.
export const machines = [
  { id: 'M1', vibration: 9, model: 0.82, repairCode: true, failed: true },
  { id: 'M2', vibration: 7.5, model: 0.35, repairCode: false, failed: false },
  { id: 'M3', vibration: 6.5, model: 0.52, repairCode: false, failed: false },
  { id: 'M4', vibration: 5, model: 0.74, repairCode: true, failed: true },
  { id: 'M5', vibration: 4, model: 0.2, repairCode: false, failed: false },
  { id: 'M6', vibration: 3.5, model: 0.45, repairCode: true, failed: true },
  { id: 'M7', vibration: 3, model: 0.12, repairCode: false, failed: false },
  { id: 'M8', vibration: 2, model: 0.08, repairCode: false, failed: false },
];

export const rankings = {
  vibration: machine => machine.vibration,
  model: machine => machine.model,
  leak: machine => Number(machine.repairCode),
};

/** Inspects the highest `slots` scores and counts what the later outcomes show. */
export function inspect(ranking, slots) {
  const order = machines.toSorted((a, b) => rankings[ranking](b) - rankings[ranking](a));
  const faults = machines.filter(machine => machine.failed).length;
  const caught = order.slice(0, slots).filter(machine => machine.failed).length;
  return { order, faults, caught, wasted: slots - caught, missed: faults - caught };
}
