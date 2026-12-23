// Two cores each add 1 to one shared counter. One instruction runs at a time and is visible to both cores at once.

export const startValue = 42;

export const methods = {
  plain: { title: 'Load, add, store', ops: ['lw', 'addi', 'sw'] },
  atomic: { title: 'One atomic add', ops: ['amoadd'] },
  retry: { title: 'Reserve and retry', ops: ['lr', 'addi', 'sc'] },
};

/** Interleaves the cores, which take turns once both are running. Core 1 starts after core 0 has run `delay` + 1 instructions. */
export function race({ method, delay = 0 }) {
  const { ops } = methods[method];
  const cores = [{ next: 0, at: 0 }, { next: 0, at: 1 + 2 * delay }].map(core => ({ ...core, x1: null, reserved: false }));
  let counter = startValue;
  const steps = [];
  while (cores.some(({ next }) => next < ops.length)) {
    const waiting = cores.filter(({ next }) => next < ops.length);
    const core = waiting.reduce((first, other) => other.at < first.at ? other : first);
    const index = cores.indexOf(core);
    const other = cores[1 - index];
    const op = ops[core.next];
    let failed = false;
    if (op === 'lw' || op === 'lr') { core.x1 = counter; core.reserved = op === 'lr'; }
    if (op === 'addi') core.x1 += 1;
    if (op === 'sc' && !core.reserved) failed = true;
    if (op === 'sw' || (op === 'sc' && !failed)) { counter = core.x1; other.reserved = false; }
    if (op === 'amoadd') { core.x1 = counter; counter += 1; }
    core.next = failed ? 0 : core.next + 1;
    core.at += 2;
    steps.push({ core: index, op, x1: core.x1, counter, failed });
  }
  return { steps, counter, lost: startValue + 2 - counter };
}
