export const cohorts = {
  baseline: {
    label: 'Baseline',
    routine: { onTime: 9, eligible: 10 },
    elevated: { onTime: 10, eligible: 20 },
    rework: 3,
  },
  mix: {
    label: 'Work mix only',
    routine: { onTime: 18, eligible: 20 },
    elevated: { onTime: 5, eligible: 10 },
    rework: 3,
  },
  pilot: {
    label: 'Pilot',
    routine: { onTime: 19, eligible: 20 },
    elevated: { onTime: 7, eligible: 10 },
    rework: 4,
  },
};

export function rate(count, total) {
  return total > 0 ? count / total : null;
}

// Cohorts have complete observation windows. All eligible requests eventually ship
// and have seven days of follow-up, so rework uses the same denominator here.
export function summarizeCohort(cohort, reference = cohorts.baseline) {
  const routineRate = rate(cohort.routine.onTime, cohort.routine.eligible);
  const elevatedRate = rate(cohort.elevated.onTime, cohort.elevated.eligible);
  const total = cohort.routine.eligible + cohort.elevated.eligible;
  const onTime = cohort.routine.onTime + cohort.elevated.onTime;
  const referenceTotal = reference.routine.eligible + reference.elevated.eligible;
  const routineWeight = rate(reference.routine.eligible, referenceTotal);
  const elevatedWeight = rate(reference.elevated.eligible, referenceTotal);
  const lacksObservation = (routineWeight > 0 && routineRate === null)
    || (elevatedWeight > 0 && elevatedRate === null);
  const fixedMixRate = referenceTotal === 0 || lacksObservation
    ? null
    : routineWeight * (routineRate ?? 0) + elevatedWeight * (elevatedRate ?? 0);

  return {
    routineRate, elevatedRate, total, onTime, fixedMixRate,
    pooledRate: rate(onTime, total),
    reworkRate: rate(cohort.rework, total),
  };
}
