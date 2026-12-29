export const treeFixtures = {
  ascending: [10, 20, 30, 40, 50, 60],
  inside: [30, 10, 20],
  deletion: [30, 20, 40, 10, 25],
};

function height(node) {
  return node?.height ?? 0;
}

function branch(key, left = null, right = null) {
  return { key, left, right, height: Math.max(height(left), height(right)) + 1 };
}

function balance(node) {
  return height(node.left) - height(node.right);
}

function rotateRight(root) {
  const pivot = root.left;
  return branch(pivot.key, pivot.left, branch(root.key, pivot.right, root.right));
}

function rotateLeft(root) {
  const pivot = root.right;
  return branch(pivot.key, branch(root.key, root.left, pivot.left), pivot.right);
}

/** Trees after each insertion and deletion. With `turns`, the unbalanced tree and the tree after each rotation are steps too. */
export function traceTrees(keys, strategy, deleteKey, turns = false) {
  const steps = [{ root: null, message: 'Start with an empty tree.' }];
  let root = null;
  let repairs = [];
  let frames = [];

  /** `whole` puts a repaired subtree back below its ancestors. */
  function repair(node, whole) {
    if (strategy !== 'avl' || Math.abs(balance(node)) < 2) return node;
    if (!frames.length) frames.push({ root: whole(node), message: `One side of ${node.key} is now two levels taller than the other.` });
    const turn = (side, at, next) => {
      repairs.push(`rotate ${side} at ${at}`);
      frames.push({ root: whole(next), message: `Rotate ${side} at ${at}.` });
      return next;
    };
    if (balance(node) > 1) {
      if (balance(node.left) < 0) {
        node = turn('left', node.left.key, branch(node.key, rotateLeft(node.left), node.right));
      }
      return turn('right', node.key, rotateRight(node));
    }
    if (balance(node.right) > 0) {
      node = turn('right', node.right.key, branch(node.key, node.left, rotateRight(node.right)));
    }
    return turn('left', node.key, rotateLeft(node));
  }

  const itself = tree => tree;
  const besideRight = (node, whole) => left => whole(branch(node.key, left, node.right));
  const besideLeft = (node, whole) => right => whole(branch(node.key, node.left, right));

  function insert(node, key, whole = itself) {
    if (node === null) return branch(key);
    if (key < node.key) return repair(branch(node.key, insert(node.left, key, besideRight(node, whole)), node.right), whole);
    if (key > node.key) return repair(branch(node.key, node.left, insert(node.right, key, besideLeft(node, whole))), whole);
    return node;
  }

  function remove(node, key, whole = itself) {
    if (node === null) return null;
    if (key < node.key) return repair(branch(node.key, remove(node.left, key, besideRight(node, whole)), node.right), whole);
    if (key > node.key) return repair(branch(node.key, node.left, remove(node.right, key, besideLeft(node, whole))), whole);
    if (!node.left || !node.right) return node.left ?? node.right;
    let next = node.right;
    while (next.left) next = next.left;
    repairs.push(`replace ${key} with its successor ${next.key}`);
    return repair(branch(next.key, node.left, remove(node.right, next.key, besideLeft({ ...node, key: next.key }, whole))), whole);
  }

  function capture(message) {
    if (turns && frames.length) {
      const replaced = repairs.find(text => text.startsWith('replace'));
      const opening = replaced ? `${message} Then ${replaced}.` : message;
      frames.forEach((frame, k) => steps.push({ root: frame.root, repairs: [], message: k ? frame.message : `${opening} ${frame.message}` }));
    } else steps.push({ root, repairs, message: repairs.length ? `${message} Then ${repairs.join(', ')}.` : message });
    [repairs, frames] = [[], []];
  }

  for (const key of keys) {
    root = insert(root, key);
    capture(`Insert ${key}.`);
  }
  if (deleteKey !== null && deleteKey !== undefined) {
    root = remove(root, deleteKey);
    capture(`Delete ${deleteKey} if present.`);
  }
  return steps;
}

export function treeCoordinates(root) {
  const nodes = [];
  function visit(node, parent, depth) {
    if (!node) return;
    visit(node.left, node.key, depth + 1);
    nodes.push({ key: node.key, parent, depth, height: node.height });
    visit(node.right, node.key, depth + 1);
  }
  visit(root, null, 0);
  return nodes.map((node, i) => ({ ...node, x: 34 + (i * 292) / Math.max(1, nodes.length - 1), y: 24 + node.depth * 30 }));
}
