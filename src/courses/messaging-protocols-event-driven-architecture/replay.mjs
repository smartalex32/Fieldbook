import { deliveryTrace, recoveryPlan } from './labs/models.js';

const delivery = ['qos1', 'dedup'].map(contract => ({ contract, ...deliveryTrace(contract, 'frame').metrics }));
const recovery = [1000, 150].map(linkKbps => {
  const { storedBytes, lost, lostAfterReconnect, spare, drainSeconds } = recoveryPlan({ linkKbps });
  return { linkKbps, storedBytes, lost, lostAfterReconnect, spareMessagesPerSecond: spare,
    drainSeconds: drainSeconds !== null ? Number(drainSeconds.toFixed(1)) : 'Does not catch up' };
});
console.log(JSON.stringify({ delivery, recovery }, null, 2));
