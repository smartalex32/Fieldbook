import { alarmEvents, alarmQueue, contrastRatio, freshness, pilot, studySummary } from '../labs/models.js';

// Run from the repository root: node src/courses/human-computer-interaction/examples/evaluate-handoff.mjs
const report = {
  exercise: 'OpenSky synthetic evidence',
  stationStatuses: [120, 121, null].map(age => ({ ageSeconds: age, status: freshness(age) })),
  contrast: { lightTextOnDark: contrastRatio('#f5f5f5', '#222222'), normalTextMinimum: 4.5 },
  alarmReplay: { eventCount: alarmEvents.length, actionableConditions: alarmQueue(alarmEvents).length },
  pilotA: studySummary(pilot.a, 45),
  pilotB: studySummary(pilot.b, 45),
};
console.log(JSON.stringify(report, null, 2));
