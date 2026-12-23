// Snooping, write-back, invalidate-based MESI coherence for three cores sharing a bus.
// States: M modified, E exclusive, S shared, I invalid. Units: cache lines and bus transactions.
// Assumptions: one level of private caches, no store buffers, no directory, unlimited cache capacity,
// each operation completes before the next starts.

export const coreCount = 3;
const states = ['I', 'S', 'E', 'M'];

/** An operation: core index, kind 'read' or 'write', line index (the cache line touched). */
const op = (core, kind, line = 0, word = 0) => ({ core, kind, line, word });

export const scenarios = {
  sharing: {
    title: 'Read sharing, then one write',
    ops: [op(0, 'read'), op(1, 'read'), op(2, 'read'), op(0, 'write'), op(1, 'read')],
  },
  pingpong: {
    title: 'Two cores write different words in turn',
    // Layout decides whether the words sit in one line or in two lines.
    ops: [op(0, 'write', 0, 0), op(1, 'write', 0, 1), op(0, 'write', 0, 0), op(1, 'write', 0, 1), op(0, 'write', 0, 0), op(1, 'write', 0, 1)],
  },
  handoff: {
    title: 'Producer writes, consumer reads, repeat',
    ops: [op(0, 'write'), op(1, 'read'), op(0, 'write'), op(1, 'read')],
  },
  private: {
    title: 'Each core reads and writes its own line',
    ops: [op(0, 'read', 0), op(0, 'write', 0), op(1, 'read', 1), op(1, 'write', 1), op(2, 'read', 2), op(2, 'write', 2)],
  },
};

/** `layout` 'same' puts word 0 and word 1 of the ping-pong scenario in one line. 'padded' moves word 1 to line 1. */
export function applyLayout(ops, layout) {
  return ops.map((operation) => (layout === 'padded' && operation.word === 1 ? { ...operation, line: operation.line + 1 } : operation));
}

export function run(ops, cores = coreCount) {
  const lineCount = Math.max(1, ...ops.map(({ line }) => line + 1));
  let state = Array.from({ length: lineCount }, () => Array(cores).fill('I'));
  const steps = [];
  const totals = { busReads: 0, busReadExclusive: 0, upgrades: 0, invalidations: 0, writebacks: 0, memoryReads: 0, hits: 0, misses: 0 };
  for (const [index, { core, kind, line }] of ops.entries()) {
    const copy = state.map((row) => row.slice());
    const mine = copy[line][core];
    const others = copy[line].map((value, c) => ({ value, c })).filter(({ c }) => c !== core);
    let bus = 'none';
    let note = '';
    if (kind === 'read') {
      if (mine !== 'I') { totals.hits += 1; note = 'Read hit. No bus traffic.'; }
      else {
        totals.misses += 1; totals.busReads += 1; bus = 'BusRd';
        const owner = others.find(({ value }) => value === 'M');
        const sharers = others.filter(({ value }) => value !== 'I');
        if (owner) { totals.writebacks += 1; copy[line][owner.c] = 'S'; copy[line][core] = 'S'; note = `Core ${owner.c} writes its modified line back and shares it.`; }
        else if (sharers.length) { sharers.forEach(({ c }) => { copy[line][c] = 'S'; }); copy[line][core] = 'S'; note = 'Another cache supplies or shares the line.'; totals.memoryReads += 0; }
        else { copy[line][core] = 'E'; totals.memoryReads += 1; note = 'No other copy, so this core gets an exclusive line.'; }
      }
    } else if (mine === 'M') { totals.hits += 1; note = 'Write hit on a modified line. No bus traffic.'; }
    else if (mine === 'E') { totals.hits += 1; copy[line][core] = 'M'; note = 'Silent upgrade from E to M. No bus traffic.'; }
    else if (mine === 'S') {
      totals.hits += 1; totals.upgrades += 1; bus = 'BusUpgr';
      const victims = others.filter(({ value }) => value !== 'I');
      victims.forEach(({ c }) => { copy[line][c] = 'I'; });
      totals.invalidations += victims.length;
      copy[line][core] = 'M';
      note = `Invalidate ${victims.length} other ${victims.length === 1 ? 'copy' : 'copies'}.`;
    } else {
      totals.misses += 1; totals.busReadExclusive += 1; bus = 'BusRdX';
      const owner = others.find(({ value }) => value === 'M');
      if (owner) totals.writebacks += 1;
      const victims = others.filter(({ value }) => value !== 'I');
      victims.forEach(({ c }) => { copy[line][c] = 'I'; });
      totals.invalidations += victims.length;
      if (!owner && victims.length === 0) totals.memoryReads += 1;
      copy[line][core] = 'M';
      note = victims.length ? `Fetch the line and invalidate ${victims.length} other ${victims.length === 1 ? 'copy' : 'copies'}.` : 'Fetch the line for writing.';
    }
    state = copy;
    steps.push({ step: index + 1, core, kind, line, bus, note, states: copy.map((row) => row.slice()), invariant: invariantHolds(copy) });
  }
  const busTransactions = totals.busReads + totals.busReadExclusive + totals.upgrades;
  return { steps, totals: { ...totals, busTransactions }, cores };
}

/** At most one writer, and an M or E copy means every other copy is invalid. */
export function invariantHolds(lines) {
  return lines.every((row) => {
    const exclusive = row.filter((value) => value === 'M' || value === 'E').length;
    const valid = row.filter((value) => value !== 'I').length;
    return exclusive === 0 || (exclusive === 1 && valid === 1);
  });
}

export { states };

/** The two words each core and memory hold after every step. Each write adds 1 to its word. */
export function wordTrace(ops, { steps, cores }) {
  const lineCount = steps[0]?.states.length ?? 0;
  let memory = Array.from({ length: lineCount }, () => [42, 7]);
  let copies = Array.from({ length: lineCount }, () => Array(cores).fill(null));
  let before = Array.from({ length: lineCount }, () => Array(cores).fill('I'));
  return steps.map(({ core, kind, line, states }, i) => {
    const owner = before[line].findIndex((state, c) => state === 'M' && c !== core);
    if (owner >= 0) memory = memory.with(line, copies[line][owner]);
    let words = copies[line][core] ?? memory[line];
    const word = ops[i].word;
    if (kind === 'write') words = words.with(word, words[word] + 1);
    copies = copies.map((row, l) => row.map((copy, c) => states[l][c] === 'I' ? null : l === line && c === core ? words : copy));
    const cancelled = before[line].flatMap((state, c) => state !== 'I' && states[line][c] === 'I' ? [c] : []);
    before = states;
    return { copies, memory, cancelled, writeback: owner >= 0 ? owner : null };
  });
}
