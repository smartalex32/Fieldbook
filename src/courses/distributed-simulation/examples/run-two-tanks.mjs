import { assessTwoTanks, runTwoTanks, tankStepsSeconds } from './two-tanks.mjs';

const step = Number(process.argv[2] ?? 1);
if (!tankStepsSeconds.includes(step) || process.argv.length > 3) {
  console.error('Usage: node run-two-tanks.mjs [' + tankStepsSeconds.join('|') + ']');
  process.exitCode = 1;
} else {
  const trace = runTwoTanks(step);
  console.log('simulation_s,depth_a_m,depth_b_m,gap_m,exact_gap_m,gap_error_m,volume_drift_m3,held_flow_m3_s');
  for (const row of trace) console.log(Object.values(row).map(value => value ?? '').join(','));
  console.error(JSON.stringify({ stepSeconds: step, ...assessTwoTanks(trace) }));
}
