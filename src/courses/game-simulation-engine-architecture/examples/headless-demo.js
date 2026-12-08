import assert from 'node:assert/strict';
import { advanceColony, createColony, enqueueVisit, loadColony, replayColony, saveColony, stepColony } from './colony.js';
import { measureColony } from './benchmark.js';

const seed = 7;
const command = { type: 'visit', tick: 1, sequence: 0, agent: 0, cell: 25 };
const inputLog = [{ queuedAt: 0, command }];
const start = enqueueVisit(createColony(seed), command);
const saved = saveColony(start);
const first = stepColony(start);
const end = advanceColony(first.state, 5).state;
const changed = stepColony(enqueueVisit(createColony(seed), { ...command, cell: 23 }));
const total = state => state.terrain.reduce((sum, tile) => sum + tile.stock, 0)
  + state.agents.reduce((sum, agent) => sum + agent.cargo, 0) + state.stored;

assert.equal(first.state.agents[0].cell, 25);
assert.equal(changed.state.agents[0].cell, 23);
assert.equal(total(start), total(end));
assert.equal(saveColony(end), saveColony(advanceColony(loadColony(saved), 6).state));
assert.equal(saveColony(end), saveColony(replayColony(seed, inputLog, 6)));
assert.throws(() => loadColony(saved.replace('"version":1', '"version":90')), /version/);

console.log('Seed', seed, 'tick', end.tick, 'resource total', total(end), 'first events', first.events);
console.log('Replay and save continuation agree. Alternate input first differs at tick 1.');
console.log('Measured headless tick costs in ms', measureColony(seed));
