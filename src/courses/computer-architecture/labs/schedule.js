// Dataflow scheduling model: in-order versus out-of-order issue on a short dynamic instruction stream.
// Units: cycles and instructions. Assumptions: perfect branch prediction, no structural limit except the issue width,
// a result is usable the cycle after it completes, commit is in order with the same width as issue.
// Without renaming, an instruction also waits on earlier readers and writers of its destination register name.

export const latencies = { alu: 1, mul: 3 };

const ins = (text, op, dest, sources, latency) => ({ text, op, dest, sources, latency });

export const programs = {
  independent: {
    title: 'Eight independent additions',
    make: () => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ins(`add r${n}, r0, r0`, 'alu', `r${n}`, ['r0'], 1)),
  },
  chain: {
    title: 'A chain of four dependent additions',
    make: () => [ins('add r1, r0, r0', 'alu', 'r1', ['r0'], 1), ins('add r2, r1, r0', 'alu', 'r2', ['r1', 'r0'], 1), ins('add r3, r2, r0', 'alu', 'r3', ['r2', 'r0'], 1), ins('add r4, r3, r0', 'alu', 'r4', ['r3', 'r0'], 1)],
  },
  hide: {
    title: 'Three independent loads, each with a use',
    make: (loadLatency) => [
      ins('lw r1, 0(r9)', 'load', 'r1', ['r9'], loadLatency),
      ins('add r2, r1, r0', 'alu', 'r2', ['r1', 'r0'], 1),
      ins('lw r3, 8(r9)', 'load', 'r3', ['r9'], loadLatency),
      ins('add r4, r3, r0', 'alu', 'r4', ['r3', 'r0'], 1),
      ins('lw r5, 16(r9)', 'load', 'r5', ['r9'], loadLatency),
      ins('add r6, r5, r0', 'alu', 'r6', ['r5', 'r0'], 1),
      ins('add r7, r2, r4', 'alu', 'r7', ['r2', 'r4'], 1),
    ],
  },
  reuse: {
    title: 'Two loads that reuse register r1',
    make: (loadLatency) => [
      ins('lw r1, 0(r9)', 'load', 'r1', ['r9'], loadLatency),
      ins('add r2, r1, r0', 'alu', 'r2', ['r1', 'r0'], 1),
      ins('lw r1, 8(r9)', 'load', 'r1', ['r9'], loadLatency),
      ins('add r3, r1, r0', 'alu', 'r3', ['r1', 'r0'], 1),
      ins('add r4, r2, r3', 'alu', 'r4', ['r2', 'r3'], 1),
    ],
  },
};

/**
 * Schedule a stream. Returns issue and complete cycles per instruction.
 * @param {{width:number, window:number, renaming:boolean, inOrder:boolean}} options
 */
export function schedule(stream, { width = 2, window = 8, renaming = true, inOrder = false } = {}) {
  const n = stream.length;
  const issued = new Array(n).fill(null);
  const completed = new Array(n).fill(null);
  const committed = new Array(n).fill(null);
  let oldest = 0;
  let cycle = 0;
  const writerBefore = (index, reg) => {
    for (let k = index - 1; k >= 0; k--) if (stream[k].dest === reg) return k;
    return -1;
  };
  while (oldest < n && cycle < 1000) {
    cycle += 1;
    let issuedNow = 0;
    for (let i = oldest; i < n && i < oldest + window && issuedNow < width; i++) {
      if (issued[i] !== null) continue;
      const blocked = () => {
        for (const source of stream[i].sources) {
          const w = writerBefore(i, source);
          if (w >= 0 && (completed[w] === null || completed[w] >= cycle)) return true;
        }
        if (!renaming) {
          for (let k = 0; k < i; k++) {
            if (stream[k].sources.includes(stream[i].dest) && issued[k] === null) return true; // write after read
            if (stream[k].dest === stream[i].dest && (completed[k] === null || completed[k] >= cycle)) return true; // write after write
          }
        }
        return false;
      };
      if (blocked()) { if (inOrder) break; continue; }
      issued[i] = cycle;
      completed[i] = cycle + stream[i].latency - 1;
      issuedNow += 1;
    }
    let retired = 0;
    while (oldest < n && retired < width && completed[oldest] !== null && completed[oldest] <= cycle) {
      committed[oldest] = cycle; oldest += 1; retired += 1;
    }
  }
  const lastCompletion = Math.max(...completed.filter((value) => value !== null), 0);
  return {
    issued, completed, committed, cycles: cycle,
    lastCompletion,
    ipc: cycle ? n / cycle : 0,
    order: issued.map((value, index) => ({ index, cycle: value })).sort((a, b) => a.cycle - b.cycle || a.index - b.index).map(({ index }) => index),
  };
}
