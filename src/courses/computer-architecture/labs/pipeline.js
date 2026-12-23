import { assemble, run } from './rv32.js';

// Five-stage in-order pipeline timing model: IF, ID, EX, MEM, WB.
// Assumptions (also shown in the lab):
//  - one instruction enters the pipeline per cycle when nothing blocks it;
//  - the register file writes in the first half of a cycle and reads in the second half;
//  - all stalls happen in ID, and later stages never stall (perfect memory, no cache misses);
//  - a store needs its data register in MEM, with an EX bypass if the producer leaves WB earlier;
//    other operands are needed in EX, except branch operands compared in ID in early-resolution mode;
//  - branch and jump targets are known at the cycle the instruction is fetched in the redirect, so a redirect
//    costs the cycles between fetch and resolution.
// Time is counted in clock cycles starting at cycle 1.

export const stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
export const resolutionModes = {
  mem: { label: 'In MEM', flush: 3 },
  id: { label: 'In ID', flush: 1 },
  btb: { label: 'Guess, check in EX', flush: 2 },
};

export const workloads = {
  independent: {
    title: 'Independent instructions',
    lines: ['addi x1, x0, 1', 'addi x2, x0, 2', 'addi x3, x0, 3', 'addi x4, x0, 4', 'addi x5, x0, 5'],
  },
  chain: {
    title: 'Each add needs the one before',
    lines: ['addi x1, x0, 1', 'add x2, x1, x1', 'add x3, x2, x1', 'add x4, x3, x2', 'add x5, x4, x3'],
  },
  loaduse: {
    title: 'A load, then its use',
    lines: ['addi x1, x0, 100', 'lw x2, 0(x1)', 'add x3, x2, x4', 'addi x5, x0, 7', 'add x6, x3, x5'],
  },
  loop: {
    title: 'A loop, branch taken twice',
    lines: ['addi x1, x0, 3', 'loop: addi x1, x1, -1', 'add x2, x2, x1', 'bne x1, x0, loop', 'addi x3, x0, 9'],
  },
};

const isLoad = (op) => op === 'lw';
const isControl = (decoded) => decoded.format === 'B' || decoded.op === 'jal' || decoded.op === 'jalr';
const writes = (decoded) => (decoded.format === 'S' || decoded.format === 'B' ? 0 : decoded.rd);

// `offset` counts cycles after the end of ID at which the consumer needs the operand: ID 0, EX 1, MEM 2.
function sources(decoded, resolution) {
  const { format: kind, rs1, rs2 } = decoded;
  if (kind === 'B') {
    const offset = resolution === 'id' ? 0 : 1;
    return [{ reg: rs1, offset }, { reg: rs2, offset }];
  }
  if (kind === 'R') return [{ reg: rs1, offset: 1 }, { reg: rs2, offset: 1 }];
  if (kind === 'S') return [{ reg: rs1, offset: 1 }, { reg: rs2, offset: 2 }];
  if (kind === 'I') return [{ reg: rs1, offset: 1 }];
  return [];
}

// Where fetch resumes after a control instruction, and how many fetched slots are squashed.
function redirectFor(decoded, taken, resolution, btb, key, row) {
  const jump = decoded.format !== 'B';
  if (resolution === 'btb') {
    const predicted = btb.has(key);
    if (taken) btb.add(key); else btb.delete(key);
    if (taken === predicted) return null;
    return jump ? { flush: 1, at: row.idEnd + 1 } : { flush: 2, at: row.idEnd + 2 };
  }
  if (!taken) return null;
  if (jump || resolution === 'id') return { flush: 1, at: row.idEnd + 1 };
  return { flush: 3, at: row.idEnd + 3 };
}

/**
 * Time a dynamic instruction trace.
 * @param {Array} trace records from rv32.run (each with decoded fields, text, pc and branchTaken)
 * @param {{forwarding: boolean, resolution: 'mem'|'id'|'btb'}} options
 * @returns rows with fetch, idStart, idEnd, ex, mem, wb cycles, plus totals and forwarding arcs
 */
export function simulate(trace, { forwarding = true, resolution = 'mem' } = {}) {
  const rows = [];
  const arcs = [];
  const lastWriter = new Map();
  const btb = new Set();
  let nextFetch = 1;
  let previousIdEnd = 0;
  for (const [index, entry] of trace.entries()) {
    const { decoded } = entry;
    const fetch = nextFetch;
    const idStart = Math.max(fetch + 1, previousIdEnd + 1);
    let idEnd = idStart;
    const needs = sources(decoded, resolution).filter(({ reg }) => reg !== 0 && lastWriter.has(reg));
    for (const { reg, offset } of needs) {
      const producer = lastWriter.get(reg);
      if (forwarding) {
        const available = isLoad(producer.decoded.op) ? producer.mem : producer.ex;
        idEnd = Math.max(idEnd, available + 1 - offset);
      } else {
        idEnd = Math.max(idEnd, producer.wb);
      }
    }
    const ex = idEnd + 1;
    const row = {
      index, decoded, text: entry.text, fetch, idStart, idEnd, ex, mem: ex + 1, wb: ex + 2,
      stalls: idEnd - idStart, wrongPath: 0, redirect: null,
    };
    if (forwarding) {
      for (const { reg, offset } of new Map(needs.map(need => [`${need.reg}:${need.offset}`, need])).values()) {
        const producer = lastWriter.get(reg);
        if (producer.wb > idEnd) {
          const load = isLoad(producer.decoded.op);
          // A store can latch its data in EX if its producer will be gone before MEM.
          const cycle = Math.min(idEnd + offset, producer.wb);
          arcs.push({
            from: producer.index, to: index, reg,
            producedStage: load ? 'MEM' : 'EX',
            producedCycle: load ? producer.mem : producer.ex,
            source: cycle === producer.wb ? 'MEM/WB' : 'EX/MEM',
            destination: stages[cycle - idEnd + 1],
            cycle,
          });
        }
      }
    }
    rows.push(row);
    const rd = writes(decoded);
    if (rd) lastWriter.set(rd, row);
    previousIdEnd = idEnd;
    // The next instruction cannot be fetched while this one still holds the fetch stage.
    nextFetch = Math.max(fetch + 1, idStart);
    if (isControl(decoded)) {
      const taken = decoded.format !== 'B' || entry.branchTaken;
      const redirect = redirectFor(decoded, taken, resolution, btb, entry.pc, row);
      if (redirect) {
        row.wrongPath = redirect.flush;
        row.redirect = redirect.at;
        nextFetch = Math.max(nextFetch, redirect.at);
      }
    }
  }
  const total = rows.length ? rows[rows.length - 1].wb : 0;
  const ideal = idealCycles(rows.length);
  return {
    rows, arcs, total,
    bubbles: total - ideal,
    cpi: rows.length ? total / rows.length : 0,
    // Speedup over a non-pipelined machine that spends one full pass of five stages on every instruction.
    speedup: total ? (rows.length * stages.length) / total : 0,
  };
}

/** Build the printable space–time grid, including squashed wrong-path rows after a redirect. */
export function grid({ rows, total }) {
  const cells = [];
  for (const row of rows) {
    const map = new Map();
    for (let cycle = row.fetch; cycle < row.idStart; cycle++) map.set(cycle, cycle === row.fetch ? 'IF' : 'HOLD');
    map.set(row.idStart, 'ID');
    for (let cycle = row.idStart + 1; cycle <= row.idEnd; cycle++) map.set(cycle, 'STALL');
    map.set(row.ex, 'EX'); map.set(row.mem, 'MEM'); map.set(row.wb, 'WB');
    cells.push({ label: row.text, map, kind: 'real', index: row.index });
    if (row.wrongPath) {
      for (let slot = 0; slot < row.wrongPath; slot++) {
        const start = row.redirect - row.wrongPath + slot;
        const phantom = new Map();
        for (let cycle = start; cycle < row.redirect; cycle++) {
          phantom.set(cycle, cycle === row.redirect - 1 ? 'FLUSH' : stages[cycle - start]);
        }
        cells.push({ label: 'wrong path', map: phantom, kind: 'flush', index: row.index });
      }
    }
  }
  return { cells, cycles: total };
}

/** Run a named workload end to end. */
export function runWorkload(id, options) {
  const program = assemble(workloads[id].lines);
  const { trace } = run(program, {}, 64);
  return simulate(trace, options);
}

/** The first `count` independent instructions, for the ideal case. */
export function runIndependent(count) {
  return simulate(run(assemble(Array.from({ length: count }, (_, i) => `addi x${i + 1}, x0, ${i + 1}`))).trace);
}

const stageOf = { IF: 0, HOLD: 0, ID: 1, STALL: 1, EX: 2, MEM: 3, WB: 4 };

/**
 * What each stage holds in one cycle. States are those of `grid`, plus FILLING before the first instruction arrives,
 * BUBBLE for an empty slot between instructions and DRAINED after the last one has passed.
 */
export function stageView(result, cycle) {
  const last = result.rows.at(-1);
  const passed = [last.idStart - 1, last.idEnd, last.ex, last.mem, last.wb];
  const { cells } = grid(result);
  return stages.map((stage, position) => {
    const cell = cells.find(({ map, kind }) => map.has(cycle)
      && (kind === 'flush' ? cycle - Math.min(...map.keys()) : stageOf[map.get(cycle)]) === position);
    if (cell) return { stage, state: cell.map.get(cycle), label: cell.label, index: cell.index, wrongPath: cell.kind === 'flush' };
    if (cycle <= position) return { stage, state: 'FILLING' };
    if (cycle > passed[position]) return { stage, state: 'DRAINED' };
    // While a branch waits in ID, fetch holds the fall-through instruction it has already read.
    return position === 0 ? { stage, state: 'HOLD', label: 'next in line', wrongPath: true } : { stage, state: 'BUBBLE' };
  });
}

/** Cycles for n instructions through k stages with no hazards. */
export const idealCycles = (n, k = stages.length) => (n === 0 ? 0 : n + k - 1);
