// A flood-season batch with two known delivery times, measured from capture.
export function deliveryBatch(late) {
  const hours = Array.from({ length: 10 }, (_, i) => (i < 10 - late ? 5 : 10));
  const timely = hours.filter(h => h <= 6).length;
  return { hours, timely, percentage: (100 * timely) / hours.length };
}
