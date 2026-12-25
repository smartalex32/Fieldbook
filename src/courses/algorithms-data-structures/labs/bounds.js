/**
 * Take-or-skip search over `items`, best first take. Each node keeps its value, room and an optimistic bound:
 * the value so far plus every remaining item, ignoring the room limit.
 */
export function traceBounds(items, capacity, useBound) {
  const nodes = [];
  const steps = [];
  let best = 0;
  let choice = '';
  const visit = (index, taken, room, value, parent, side) => {
    const id = nodes.length;
    const bound = value + items.slice(index).reduce((sum, item) => sum + item.value, 0);
    const node = { id, index, taken, room, value, bound, parent, side, state: 'open' };
    nodes.push(node);
    const label = taken || 'nothing';
    if (room < 0) {
      node.state = 'misfit';
      steps.push({ upTo: id, best, message: `${label} needs ${capacity - room} slots, more than ${capacity}. No later choice can fix that, so stop here.` });
      return;
    }
    if (index === items.length) {
      node.state = 'leaf';
      const better = value > best;
      if (better) { best = value; choice = taken; }
      steps.push({ upTo: id, best, message: `A complete choice: ${label} is worth ${value}. ${better ? 'It is the best so far.' : `It does not beat ${best}.`}` });
      return;
    }
    if (useBound && bound <= best) {
      node.state = 'pruned';
      steps.push({ upTo: id, best, message: `With ${label}, even taking everything left gives at most ${bound}. The best so far is ${best}, so leave this branch.` });
      return;
    }
    steps.push({ upTo: id, best, message: `With ${label}, ${room} ${room === 1 ? 'slot is' : 'slots are'} free and the value is ${value}. Decide on ${items[index].name} next.` });
    visit(index + 1, taken + items[index].name, room - items[index].cost, value + items[index].value, id, 'take');
    visit(index + 1, taken, room, value, id, 'skip');
  };
  visit(0, '', capacity, 0, null, null);
  return { nodes, steps, best, choice };
}
