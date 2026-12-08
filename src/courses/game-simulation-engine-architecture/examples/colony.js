import { depot, findRoute, generateTerrain, isWalkable } from './hex-world.js';

export const tickMilliseconds = 100;
export const maxTick = 10_000;
export const maxCommandLead = 128;
export const maxCommandsPerTick = 8;
// Accommodates all 1,024 pending commands with maximum-length integer fields.
export const maxSaveCharacters = 96 * 1024;
const saveVersion = 1;
const agentCount = 3;

export function createColony(seed) {
  return {
    seed, tick: 0, stored: 0, terrain: generateTerrain(seed), commands: [],
    agents: Array.from({ length: agentCount }, (_, id) => ({ id, cell: depot, cargo: 0, goal: null })),
  };
}

function isCommand(state, command) {
  return command?.type === 'visit'
    && Number.isInteger(command.tick) && command.tick > state.tick
    && command.tick <= Math.min(maxTick, state.tick + maxCommandLead)
    && Number.isSafeInteger(command.sequence) && command.sequence >= 0
    && Number.isInteger(command.agent) && command.agent >= 0 && command.agent < agentCount
    && isWalkable(state.terrain, command.cell);
}

// Commands target a future tick. Sequence is unique within that tick.
export function enqueueVisit(state, command) {
  const sameTick = state.commands.filter(item => item.tick === command?.tick);
  if (!isCommand(state, command) || sameTick.length >= maxCommandsPerTick
    || sameTick.some(item => item.sequence === command.sequence)) {
    throw new RangeError('Use a walkable goal and a unique sequence for a valid future tick with room in its queue.');
  }
  const { tick, sequence, agent, cell } = command;
  const commands = [...state.commands, { type: 'visit', tick, sequence, agent, cell }]
    .sort((left, right) => left.tick - right.tick || left.sequence - right.sequence);
  return { ...state, commands };
}

// A selector runs named sequences from top to bottom. A sequence stops at its first
// failed condition. These synchronous leaves report success or failure in one tick.
function stepWorker(agent, terrain, events) {
  const { id, cell, goal, cargo } = agent;
  const branches = [
    { name: 'Complete visit', checks: [['At ordered destination', () => goal === cell]],
      act: () => {
        events.push({ kind: 'arrived', agent: id, cell });
        return { ...agent, goal: null };
      } },
    { name: 'Deposit bundle', checks: [['No visit order', () => goal === null],
      ['Carrying a bundle', () => cargo > 0], ['At depot', () => cell === depot]],
    act: () => {
      events.push({ kind: 'deposited', agent: id, cell });
      return { ...agent, cargo: 0 };
    } },
    { name: 'Harvest bundle', checks: [['No visit order', () => goal === null],
      ['Cargo slot empty', () => cargo === 0], ['Patch has stock', () => terrain[cell].stock > 0]],
    act: () => {
      terrain[cell] = { ...terrain[cell], stock: terrain[cell].stock - 1 };
      events.push({ kind: 'harvested', agent: id, cell });
      return { ...agent, cargo: 1 };
    } },
  ];

  let path;
  const move = {
    name: 'Move one cell',
    checks: [['Route has a next cell', () => {
      ({ path } = findRoute(terrain, cell, next => {
        if (goal !== null) return next === goal;
        return cargo ? next === depot : terrain[next].stock > 0;
      }));
      return path.length > 1;
    }]],
    act: () => ({ ...agent, cell: path[1] }),
  };
  const recover = {
    name: 'Clear unreachable order',
    checks: [['Visit order remains', () => goal !== null]],
    act: () => {
      events.push({ kind: 'unreachable', agent: id, cell: goal });
      return { ...agent, goal: null };
    },
  };
  const trace = [];
  for (const { name, checks, act } of [...branches, move, recover]) {
    const outcomes = [];
    const passed = checks.every(([label, check]) => {
      const result = check();
      outcomes.push({ label, passed: result });
      return result;
    });
    trace.push({ name, passed, outcomes });
    if (passed) return { agent: act(), trace };
  }
  trace.push({ name: 'Wait', passed: true, outcomes: [] });
  return { agent, trace };
}

// A pure 100 ms tick. Agent ID is the deterministic tie-break for competing harvests.
// Share unchanged tile records. No clock, display or external random source is read here.
export function stepColony(state) {
  if (state.tick >= maxTick) throw new RangeError('This colony has reached its tick limit.');
  const tick = state.tick + 1;
  const terrain = [...state.terrain];
  const events = [];
  const goals = new Map();
  for (const command of state.commands) {
    if (command.tick !== tick) break;
    goals.set(command.agent, command.cell);
    events.push({ kind: 'accepted visit', agent: command.agent, cell: command.cell, sequence: command.sequence });
  }
  const decisions = state.agents.map(agent => {
    const next = goals.has(agent.id) ? { ...agent, goal: goals.get(agent.id) } : agent;
    return stepWorker(next, terrain, events);
  });
  const agents = decisions.map(decision => decision.agent);
  const deposits = events.filter(event => event.kind === 'deposited').length;
  return {
    state: { ...state, tick, terrain, agents, stored: state.stored + deposits,
      commands: state.commands.filter(command => command.tick > tick) },
    events: events.map(event => ({ ...event, tick,
      id: [tick, event.kind === 'accepted visit' ? 'visit' : event.kind, event.agent, event.cell, event.sequence]
        .filter(part => part !== undefined).join(':'),
    })),
    decisions: decisions.map(decision => ({ worker: decision.agent.id, trace: decision.trace })),
  };
}

export function advanceColony(state, ticks) {
  if (!Number.isInteger(ticks) || ticks < 0 || state.tick + ticks > maxTick) {
    throw new RangeError('Advance by a whole number of ticks within the exercise limit.');
  }
  let events = [];
  let decisions = [];
  for (let index = 0; index < ticks; index += 1) {
    const result = stepColony(state);
    state = result.state;
    events = result.events;
    decisions = result.decisions;
  }
  return { state, events, decisions };
}

export function saveColony(state) {
  return JSON.stringify({ version: saveVersion, ...state });
}

export function loadColony(text) {
  if (typeof text !== 'string' || text.length > maxSaveCharacters) throw new RangeError('Invalid save size.');
  const data = JSON.parse(text);
  if (data?.version !== saveVersion) throw new RangeError('Unsupported colony save version.');
  const initial = createColony(data.seed);
  const { tick, stored, terrain, agents, commands } = data;
  if (!Number.isInteger(tick) || tick < 0 || tick > maxTick || !Number.isInteger(stored) || stored < 0
    || terrain?.length !== initial.terrain.length || agents?.length !== agentCount
    || !Array.isArray(terrain) || !Array.isArray(agents) || !Array.isArray(commands)) {
    throw new RangeError('Invalid colony save shape.');
  }
  const validTerrain = terrain.map((tile, cell) => {
    const original = initial.terrain[cell];
    if (tile?.kind !== original.kind || !Number.isInteger(tile.stock) || tile.stock < 0
      || tile.stock > original.stock) throw new RangeError('Invalid tile in colony save.');
    return { kind: tile.kind, stock: tile.stock };
  });
  const validAgents = agents.map((agent, id) => {
    if (agent?.id !== id || !isWalkable(validTerrain, agent.cell) || ![0, 1].includes(agent.cargo)
      || (agent.goal !== null && !isWalkable(validTerrain, agent.goal))) {
      throw new RangeError('Invalid worker in colony save.');
    }
    return { id, cell: agent.cell, cargo: agent.cargo, goal: agent.goal };
  });
  const originalStock = initial.terrain.reduce((total, tile) => total + tile.stock, 0);
  const remaining = validTerrain.reduce((total, tile) => total + tile.stock, 0);
  const carried = validAgents.reduce((total, agent) => total + agent.cargo, 0);
  if (remaining + carried + stored !== originalStock) throw new RangeError('Invalid saved resource balance.');
  const state = { seed: data.seed, tick, stored, terrain: validTerrain, commands: [], agents: validAgents };
  return commands.reduce(enqueueVisit, state);
}

// A log records when each input was queued as well as the tick that consumed it.
// Reconstruct from the same seed even when the final state still contains pending commands.
export function replayColony(seed, log, throughTick) {
  return replayFrom(createColony(seed), log, throughTick);
}

export function replayFrom(state, log, throughTick) {
  if (!Number.isInteger(throughTick) || throughTick < state.tick || throughTick > maxTick) {
    throw new RangeError('Use a valid replay ending tick.');
  }
  for (const { queuedAt, command } of log) {
    if (!Number.isInteger(queuedAt) || queuedAt < state.tick || queuedAt > throughTick) {
      throw new RangeError('Replay inputs must be in submission order within the replay window.');
    }
    state = advanceColony(state, queuedAt - state.tick).state;
    state = enqueueVisit(state, command);
  }
  return advanceColony(state, throughTick - state.tick).state;
}
