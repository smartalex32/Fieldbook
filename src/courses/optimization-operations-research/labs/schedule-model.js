// Whole hours from opening. A and C are released at zero, and C follows A.
// The room assignment is recovered from active intervals of interchangeable rooms.
export const jobs = [
  { id: 'A', name: 'Set up', duration: 3 },
  { id: 'B', name: 'Inspect spare', duration: 2 },
  { id: 'C', name: 'Calibrate', duration: 2 },
];

function assignRooms(starts, roomCount) {
  const ends = Array(roomCount).fill(0);
  const ordered = jobs.map((job, index) => ({ ...job, start: starts[index] }))
    .sort((left, right) => left.start - right.start);
  const schedule = [];
  for (const job of ordered) {
    const room = ends.findIndex(end => end <= job.start);
    if (room === -1) return null;
    const end = job.start + job.duration;
    ends[room] = end;
    schedule.push({ ...job, end, room: room + 1 });
  }
  return schedule;
}

export function searchSchedule({ roomCount, releaseB, deadline, budget }) {
  const releases = [0, releaseB, 0];
  const latest = jobs.map(({ duration }) => deadline - duration);
  const candidateCount = latest.reduce((count, end, i) => count * Math.max(0, end - releases[i] + 1), 1);
  const [setup, inspection, calibration] = jobs.map(({ duration }) => duration);
  const workloadBound = Math.ceil((setup + inspection + calibration) / roomCount);
  const ruleBound = Math.max(workloadBound, setup + calibration, releaseB + inspection);
  if (deadline < ruleBound) {
    return { status: 'Infeasible by lower bound', ruleBound, candidateCount, checked: 0, best: null };
  }

  let checked = 0;
  let best = null;
  // Start from the latest candidates to expose suboptimal incumbents with a small budget.
  search: for (let a = latest[0]; a >= 0; a--) {
    for (let b = latest[1]; b >= releaseB; b--) {
      for (let c = latest[2]; c >= 0; c--) {
        if (checked === budget) break search;
        checked++;
        if (c < a + setup) continue;
        const finish = Math.max(b + inspection, c + calibration);
        if (best && finish >= best.finish) continue;
        const intervals = assignRooms([a, b, c], roomCount);
        if (intervals) best = { intervals, finish };
      }
    }
  }

  let status = best ? 'Feasible, budget reached' : 'Budget reached without a witness';
  if (checked === candidateCount) status = best ? 'Optimal by enumeration' : 'Infeasible by enumeration';
  else if (best?.finish === ruleBound) status = 'Optimal by lower bound';
  return { status, ruleBound, candidateCount, checked, best };
}
