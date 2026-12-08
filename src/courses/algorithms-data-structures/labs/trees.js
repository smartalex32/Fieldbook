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

export function traceTrees(keys, strategy, deleteKey) {
  const steps = [{ root: null, message: 'Start with an empty tree.' }];
  let root = null;
  let repairs = [];

  function repair(node) {
    if (strategy !== 'avl') return node;
    if (balance(node) > 1) {
      if (balance(node.left) < 0) {
        repairs.push(`rotate left at ${node.left.key}`);
        node = branch(node.key, rotateLeft(node.left), node.right);
      }
      repairs.push(`rotate right at ${node.key}`);
      return rotateRight(node);
    }
    if (balance(node) < -1) {
      if (balance(node.right) > 0) {
        repairs.push(`rotate right at ${node.right.key}`);
        node = branch(node.key, node.left, rotateRight(node.right));
      }
      repairs.push(`rotate left at ${node.key}`);
      return rotateLeft(node);
    }
    return node;
  }

  function insert(node, key) {
    if (node === null) return branch(key);
    if (key < node.key) return repair(branch(node.key, insert(node.left, key), node.right));
    if (key > node.key) return repair(branch(node.key, node.left, insert(node.right, key)));
    return node;
  }

  function remove(node, key) {
    if (node === null) return null;
    if (key < node.key) return repair(branch(node.key, remove(node.left, key), node.right));
    if (key > node.key) return repair(branch(node.key, node.left, remove(node.right, key)));
    if (!node.left || !node.right) return node.left ?? node.right;
    let next = node.right;
    while (next.left) next = next.left;
    repairs.push(`replace ${key} with its successor ${next.key}`);
    return repair(branch(next.key, node.left, remove(node.right, next.key)));
  }

  function capture(message) {
    steps.push({ root, repairs, message: repairs.length ? `${message} Then ${repairs.join(', ')}.` : message });
    repairs = [];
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
