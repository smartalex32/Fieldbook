/** Circular queue as plain data: `slots`, the front index and the length. */
export const emptyRing = capacity => ({ slots: Array(capacity).fill(null), front: 0, length: 0, next: 1, message: 'The queue is empty.' });

export function addToRing(ring) {
  const capacity = ring.slots.length;
  if (ring.length === capacity) return { ...ring, message: `All ${capacity} slots are in use, so item ${ring.next} is turned away.` };
  const at = (ring.front + ring.length) % capacity;
  const slots = [...ring.slots];
  slots[at] = ring.next;
  return { slots, front: ring.front, length: ring.length + 1, next: ring.next + 1, message: `Item ${ring.next} goes in slot (${ring.front} + ${ring.length}) mod ${capacity} = ${at}.` };
}

export function removeFromRing(ring) {
  if (!ring.length) return { ...ring, message: 'There is nothing to remove.' };
  const slots = [...ring.slots];
  const item = slots[ring.front];
  slots[ring.front] = null;
  const front = (ring.front + 1) % slots.length;
  return { ...ring, slots, front, length: ring.length - 1, message: `Item ${item} leaves slot ${ring.front}. The front moves to slot ${front}. Nothing else moves.` };
}

/** Queue whose front is `front` and which already holds `length` items. */
export function ringFrom(capacity, front, length) {
  let ring = { ...emptyRing(capacity), front: front % capacity };
  for (let k = 0; k < Math.min(length, capacity); k++) ring = addToRing(ring);
  return { ...ring, message: `The front is slot ${ring.front} and ${ring.length} items are waiting.` };
}

/** Min-heap states while inserting `keys` one by one, then removing the smallest `removals` times. */
export function traceHeap(keys, removals) {
  const heap = [];
  const steps = [{ heap: [], active: [], removed: [], swaps: 0, message: 'Start with an empty heap.' }];
  const removed = [];
  let swaps = 0;
  const capture = (message, active = []) => steps.push({ heap: [...heap], active, removed: [...removed], swaps, message });
  const swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; swaps++; };
  for (const key of keys) {
    heap.push(key);
    let i = heap.length - 1;
    capture(`Put ${key} in the first free slot, ${i}.`, [i]);
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (heap[parent] <= heap[i]) break;
      swap(i, parent);
      capture(`${key} is smaller than its parent ${heap[i]}, so the two change places.`, [parent, i]);
      i = parent;
    }
  }
  for (let turn = 0; turn < removals && heap.length; turn++) {
    const smallest = heap[0];
    removed.push(smallest);
    const last = heap.pop();
    if (!heap.length) { capture(`Take ${smallest}. The heap is empty.`); break; }
    heap[0] = last;
    capture(`Take ${smallest} from the top. The last item, ${last}, moves to the top.`, [0]);
    for (let i = 0; ;) {
      const [l, r] = [2 * i + 1, 2 * i + 2];
      if (l >= heap.length) break;
      const child = r < heap.length && heap[r] < heap[l] ? r : l;
      if (heap[i] <= heap[child]) break;
      swap(i, child);
      capture(`${last} is larger than its smaller child ${heap[i]}, so the two change places.`, [child, i]);
      i = child;
    }
  }
  return steps;
}
