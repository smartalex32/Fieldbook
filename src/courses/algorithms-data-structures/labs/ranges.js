export const lowbit = i => i & -i;

/** First and last one-based entry that Fenwick slot `i` adds up. */
export const fenwickBlock = i => [i - lowbit(i) + 1, i];

export function buildFenwick(values) {
  const tree = Array(values.length + 1).fill(0);
  values.forEach((value, index) => { for (let i = index + 1; i <= values.length; i += lowbit(i)) tree[i] += value; });
  return tree;
}

/** Slots read for the sum of the first `count` entries. */
export function prefixPath(count) {
  const path = [];
  for (let i = count; i > 0; i -= lowbit(i)) path.push(i);
  return path;
}

/** Slots changed when one-based entry `entry` changes. */
export function updatePath(entry, size) {
  const path = [];
  for (let i = entry; i > 0 && i <= size; i += lowbit(i)) path.push(i);
  return path;
}

/** Balanced segment tree over `values`: nodes with half-open bounds, depth and sum. */
export function buildSegments(values) {
  const nodes = [];
  const build = (from, to, depth) => {
    const node = { from, to, depth, sum: values.slice(from, to).reduce((a, b) => a + b, 0) };
    nodes.push(node);
    if (to - from > 1) {
      const middle = from + Math.floor((to - from) / 2);
      build(from, middle, depth + 1);
      build(middle, to, depth + 1);
    }
    return node;
  };
  if (values.length) build(0, values.length, 0);
  return nodes;
}

/** Nodes a segment-tree query visits, and the ones it adds up, for the half-open range [from, to). */
export function querySegments(nodes, from, to) {
  const visited = [];
  const used = [];
  const find = (a, b) => nodes.find(node => node.from === a && node.to === b);
  const visit = node => {
    visited.push(node);
    if (to <= node.from || node.to <= from || from >= to) return;
    if (from <= node.from && node.to <= to) { used.push(node); return; }
    const middle = node.from + Math.floor((node.to - node.from) / 2);
    visit(find(node.from, middle));
    visit(find(middle, node.to));
  };
  if (nodes.length) visit(nodes[0]);
  return { visited, used, sum: used.reduce((total, node) => total + node.sum, 0) };
}
