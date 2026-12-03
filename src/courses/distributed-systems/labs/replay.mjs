import { capacityHistory, clockHistory, exchangeHistory, replicaHistory } from './models.js';

// Compare caller evidence with the model's durable state after a fault.
for (const fault of ['healthy', 'request', 'reply']) {
  const { atMs, holds, caller } = exchangeHistory(fault, 100).at(-1);
  console.log(fault, { atMs, holds, caller });
}

// Inspect the read before and after explicit repair.
for (const requireQuorum of [false, true]) {
  const stages = replicaHistory(true, requireQuorum);
  console.log('Isolated C', { requireQuorum, readVersion: stages[3].readVersion, repairedVersion: stages.at(-1).readVersion });
}

console.table(clockHistory().map(({ label, scalar, vector }) => ({ label, scalar, vector: vector.join(', ') })));

for (const backpressure of [false, true]) {
  const outage = capacityHistory({ workerFault: true, backpressure });
  console.log(backpressure ? 'Outage with backpressure' : 'Outage with rejections');
  console.table(outage.slice(1));
}
