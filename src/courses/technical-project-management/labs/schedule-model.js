import { activities } from '../content/case.js';

// The fixed Birch network uses integer working-day boundaries, finish-to-start links and no lag.
// A later release of C in the capacity exercise changes its earliest allowed start.
function forwardPass(fixtureDays, fixtureDelay = 0) {
  const byId = new Map();
  for (const activity of activities) {
    const predecessors = activity.after.map(id => byId.get(id));
    const days = activity.id === 'C' ? fixtureDays : activity.days;
    const logicStart = Math.max(0, ...predecessors.map(row => row.earlyFinish));
    const earlyStart = logicStart + (activity.id === 'C' ? fixtureDelay : 0);
    byId.set(activity.id, { ...activity, days, earlyStart, earlyFinish: earlyStart + days, successors: [] });
    for (const predecessor of predecessors) predecessor.successors.push(activity.id);
  }

  return byId;
}

export function birchSchedule({ fixtureDays = 3 } = {}) {
  const byId = forwardPass(fixtureDays);
  const rows = [...byId.values()];
  const terminal = rows.at(-1);
  const finish = terminal.earlyFinish;
  for (const row of rows.toReversed()) {
    const successors = row.successors.map(id => byId.get(id));
    row.lateFinish = Math.min(finish, ...successors.map(next => next.lateStart));
    row.lateStart = row.lateFinish - row.days;
    row.totalFloat = row.lateStart - row.earlyStart;
    row.freeFloat = Math.min(finish, ...successors.map(next => next.earlyStart)) - row.earlyFinish;
  }

  // Follow every predecessor that provides the latest arrival at a join.
  function drivingPaths(row) {
    const drivers = row.after.map(id => byId.get(id)).filter(parent => parent.earlyFinish === row.earlyStart);
    if (!drivers.length) return [[row.id]];
    return drivers.flatMap(parent => drivingPaths(parent).map(path => [...path, row.id]));
  }

  return { finish, rows, paths: drivingPaths(terminal) };
}

// One shared role, identical 4 h/day bookings for B and C and fixed activity durations.
// This evaluates a chosen move. A conflicting candidate has no feasible finish under that move.
export function benchCapacity({ available = 8, fixtureDelay = 0 } = {}) {
  const rows = [...forwardPass(3, fixtureDelay).values()];
  const candidate = { rows, finish: rows.at(-1).earlyFinish };
  const benchRows = candidate.rows.filter(row => row.benchHours);
  const demand = Array.from({ length: candidate.finish }, (_, day) => {
    const active = benchRows.filter(row => row.earlyStart <= day && day < row.earlyFinish);
    const hours = active.reduce((sum, row) => sum + row.benchHours, 0);
    return { day, activities: active.map(row => row.id), hours, available, excess: Math.max(0, hours - available) };
  });
  const conflictDays = demand.filter(row => row.excess > 0).length;

  return {
    candidate,
    demand,
    conflictDays,
    feasibleFinish: conflictDays ? null : candidate.finish,
  };
}
