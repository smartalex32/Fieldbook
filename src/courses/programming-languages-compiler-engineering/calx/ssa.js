// Static single assignment construction and destruction for Calx IR.
// Dominators use the iterative algorithm of Cooper, Harvey and Kennedy. Phi placement and
// renaming follow Cytron et al., restricted to names live across blocks ("semi-pruned" SSA).

import { mapUses, predecessors, successors, uses } from './ir.js';

export function reversePostorder(fn) {
  const byLabel = new Map(fn.blocks.map((block) => [block.label, block]));
  const seen = new Set();
  const order = [];
  const visit = (label) => {
    seen.add(label);
    for (const next of successors(byLabel.get(label))) if (!seen.has(next)) visit(next);
    order.push(label);
  };
  visit(fn.blocks[0].label);
  return order.reverse();
}

export function dominators(fn) {
  const order = reversePostorder(fn);
  const index = new Map(order.map((label, position) => [label, position]));
  const preds = predecessors(fn);
  const entry = order[0];
  const idom = new Map([[entry, entry]]);
  const intersect = (a, b) => {
    let left = a;
    let right = b;
    while (left !== right) {
      while (index.get(left) > index.get(right)) left = idom.get(left);
      while (index.get(right) > index.get(left)) right = idom.get(right);
    }
    return left;
  };
  let changed = true;
  let rounds = 0;
  while (changed && rounds < 100) {
    changed = false;
    rounds += 1;
    for (const label of order.slice(1)) {
      const processed = preds.get(label).filter((pred) => idom.has(pred));
      let candidate = processed[0];
      for (const pred of processed.slice(1)) candidate = intersect(pred, candidate);
      if (idom.get(label) !== candidate) { idom.set(label, candidate); changed = true; }
    }
  }
  const frontier = new Map(order.map((label) => [label, new Set()]));
  for (const label of order) {
    const incoming = preds.get(label);
    if (incoming.length < 2) continue;
    for (const pred of incoming) {
      let runner = pred;
      while (runner !== idom.get(label)) {
        frontier.get(runner).add(label);
        runner = idom.get(runner);
      }
    }
  }
  const children = new Map(order.map((label) => [label, []]));
  for (const label of order.slice(1)) children.get(idom.get(label)).push(label);
  // Visit children in block order so SSA version numbers follow the source order.
  const blockIndex = new Map(fn.blocks.map(({ label }, position) => [label, position]));
  for (const list of children.values()) list.sort((a, b) => blockIndex.get(a) - blockIndex.get(b));
  const dominates = (a, b) => {
    let current = b;
    for (;;) {
      if (current === a) return true;
      if (current === entry) return false;
      current = idom.get(current);
    }
  };
  return { order, idom, frontier, children, preds, entry, dominates };
}

const definedBy = (instr) => (instr.dst === undefined ? null : instr.dst);

export function toSSA(fn) {
  const info = dominators(fn);
  const byLabel = new Map(fn.blocks.map((block) => [block.label, block]));

  // Find names used before definition in some block ("global" names) and where each is defined.
  const globals = new Set();
  const definitionSites = new Map();
  const definitionCount = new Map();
  const types = new Map(fn.params.map((name, index) => [name, fn.paramTypes[index]]));
  const noteDefinition = (name, label) => {
    if (!definitionSites.has(name)) definitionSites.set(name, new Set());
    definitionSites.get(name).add(label);
    definitionCount.set(name, (definitionCount.get(name) ?? 0) + 1);
  };
  fn.params.forEach((param) => noteDefinition(param, info.entry));
  for (const block of fn.blocks) {
    const killed = new Set();
    for (const instr of [...block.instrs, block.term]) {
      for (const operand of uses(instr)) {
        if (typeof operand === 'string' && operand !== 'undef' && !killed.has(operand)) globals.add(operand);
      }
      const dst = definedBy(instr);
      if (dst) {
        killed.add(dst);
        noteDefinition(dst, block.label);
        types.set(dst, instr.type);
      }
    }
  }

  // Insert phi nodes at the iterated dominance frontier of each global name's definitions.
  const placed = [];
  for (const name of globals) {
    const sites = definitionSites.get(name) ?? new Set();
    const worklist = [...sites];
    const hasPhi = new Set();
    while (worklist.length) {
      const label = worklist.pop();
      for (const target of info.frontier.get(label) ?? []) {
        if (hasPhi.has(target)) continue;
        hasPhi.add(target);
        byLabel.get(target).instrs.unshift({ op: 'phi', dst: name, type: types.get(name), args: info.preds.get(target).map((from) => ({ from, value: name })) });
        placed.push({ name, block: target });
        if (!sites.has(target)) { sites.add(target); worklist.push(target); }
      }
    }
  }

  // Rename: walk the dominator tree, giving each definition a fresh version.
  const reserved = new Set(definitionSites.keys());
  const keepsName = new Set([...definitionCount].filter(([name, count]) => count === 1 && !placed.some((phi) => phi.name === name)).map(([name]) => name));
  const counters = new Map();
  const stacks = new Map();
  const versionName = (base) => {
    if (keepsName.has(base)) return base;
    let next = (counters.get(base) ?? 0) + 1;
    let candidate;
    for (;;) {
      candidate = /\d$/.test(base) ? `${base}_${next}` : `${base}${next}`;
      if (!reserved.has(candidate)) break;
      next += 1;
    }
    counters.set(base, next);
    reserved.add(candidate);
    return candidate;
  };
  const top = (name) => {
    const stack = stacks.get(name);
    return stack && stack.length ? stack[stack.length - 1] : 'undef';
  };
  const push = (name, version) => {
    if (!stacks.has(name)) stacks.set(name, []);
    stacks.get(name).push(version);
  };
  // Parameters keep their source names as the version that enters the function.
  fn.params.forEach((param) => { push(param, param); reserved.add(param); });

  const rename = (label) => {
    const block = byLabel.get(label);
    const pushed = [];
    for (const instr of block.instrs) {
      if (instr.op !== 'phi') mapUses(instr, (operand) => (typeof operand === 'string' && operand !== 'undef' ? top(operand) : operand));
      if (instr.dst !== undefined) {
        const base = instr.dst;
        const version = versionName(base);
        instr.dst = version;
        push(base, version);
        pushed.push(base);
      }
    }
    if (block.term) mapUses(block.term, (operand) => (typeof operand === 'string' && operand !== 'undef' ? top(operand) : operand));
    for (const next of successors(block)) {
      for (const phi of byLabel.get(next).instrs) {
        if (phi.op !== 'phi') break;
        const arg = phi.args.find(({ from }) => from === label);
        if (arg && typeof arg.value === 'string' && !arg.renamed) { arg.value = top(arg.value); arg.renamed = true; }
      }
    }
    for (const child of info.children.get(label)) rename(child);
    pushed.forEach((base) => stacks.get(base).pop());
  };
  rename(info.entry);
  for (const block of fn.blocks) {
    for (const instr of block.instrs) {
      if (instr.op === 'phi') instr.args.forEach((arg) => { delete arg.renamed; });
    }
  }
  fn.ssa = true;
  return { placed, info };
}

export function moduleToSSA(module) {
  return module.functions.map((fn) => ({ name: fn.name, ...toSSA(fn) }));
}

// Replace each phi with copies. Each predecessor writes a fresh temporary just before its
// terminator, and the phi's block copies that temporary at its start. Using one temporary per
// phi avoids the "swap" and "lost copy" problems without splitting critical edges.
export function fromSSA(fn) {
  const byLabel = new Map(fn.blocks.map((block) => [block.label, block]));
  const reserved = new Set();
  for (const block of fn.blocks) for (const instr of block.instrs) if (instr.dst) reserved.add(instr.dst);
  fn.params.forEach((param) => reserved.add(param));
  let copies = 0;
  for (const block of fn.blocks) {
    const phis = block.instrs.filter(({ op }) => op === 'phi');
    if (!phis.length) continue;
    const entryCopies = [];
    for (const phi of phis) {
      let temporary = `${phi.dst}_in`;
      while (reserved.has(temporary)) temporary += '_';
      reserved.add(temporary);
      for (const { from, value } of phi.args) {
        byLabel.get(from).instrs.push({ op: 'copy', dst: temporary, src: value === 'undef' ? 0 : value });
        copies += 1;
      }
      entryCopies.push({ op: 'copy', dst: phi.dst, src: temporary });
      copies += 1;
    }
    block.instrs = [...entryCopies, ...block.instrs.filter(({ op }) => op !== 'phi')];
  }
  fn.ssa = false;
  return copies;
}

// Natural loops: a back edge B -> H where H dominates B. The body is every block that can reach
// B without passing through H.
export function naturalLoops(fn, info = dominators(fn)) {
  const loops = [];
  for (const block of fn.blocks) {
    for (const next of successors(block)) {
      if (!info.dominates(next, block.label)) continue;
      const body = new Set([next, block.label]);
      const stack = [block.label];
      while (stack.length) {
        const label = stack.pop();
        if (label === next) continue;
        for (const pred of info.preds.get(label)) {
          if (!body.has(pred)) { body.add(pred); stack.push(pred); }
        }
      }
      loops.push({ header: next, latch: block.label, body });
    }
  }
  return loops;
}

// Merge the two sides of a copy when their lifetimes never overlap, then delete the copy.
// This undoes most of the copies that leaving SSA introduces. Interference is computed from
// liveness: a definition interferes with every other name live just after it, except that a
// copy's destination does not interfere with its own source.
export function coalesceCopies(fn, liveness) {
  const params = new Set(fn.params);
  let merged = 0;
  for (let round = 0; round < 50; round += 1) {
    const { liveOut } = liveness(fn);
    const interference = new Map();
    const link = (a, b) => {
      if (a === b) return;
      if (!interference.has(a)) interference.set(a, new Set());
      if (!interference.has(b)) interference.set(b, new Set());
      interference.get(a).add(b);
      interference.get(b).add(a);
    };
    for (const block of fn.blocks) {
      const live = new Set(liveOut.get(block.label));
      for (const instr of [block.term, ...[...block.instrs].reverse()]) {
        if (instr.dst !== undefined) {
          live.delete(instr.dst);
          for (const other of live) {
            if (!(instr.op === 'copy' && instr.src === other)) link(instr.dst, other);
          }
        }
        for (const operand of uses(instr)) if (typeof operand === 'string' && operand !== 'undef') live.add(operand);
      }
      // Parameters are all defined together on entry.
      if (block === fn.blocks[0]) for (const param of params) for (const other of live) link(param, other);
    }
    let candidate = null;
    for (const block of fn.blocks) {
      for (const instr of block.instrs) {
        if (instr.op !== 'copy' || typeof instr.src !== 'string' || instr.src === 'undef' || instr.src === instr.dst) continue;
        if (params.has(instr.src) && params.has(instr.dst)) continue;
        if (interference.get(instr.dst)?.has(instr.src)) continue;
        candidate = instr;
        break;
      }
      if (candidate) break;
    }
    if (!candidate) break;
    // Keep a parameter's name, otherwise keep the shorter, more readable name.
    const { src, dst } = candidate;
    const keep = params.has(src) ? src : params.has(dst) ? dst : [src, dst].sort((a, b) => a.length - b.length || a.localeCompare(b))[0];
    const drop = keep === src ? dst : src;
    const rename = (operand) => (operand === drop ? keep : operand);
    for (const block of fn.blocks) {
      for (const instr of [...block.instrs, block.term]) {
        mapUses(instr, rename);
        if (instr.dst === drop) instr.dst = keep;
      }
      block.instrs = block.instrs.filter((instr) => !(instr.op === 'copy' && instr.dst === instr.src));
    }
    merged += 1;
  }
  return merged;
}
