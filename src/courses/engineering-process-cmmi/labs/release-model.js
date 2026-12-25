export const revisions = [42, 43, 44];

/** What each record allows the operator to say about the revision in the package. */
export function releaseCheck({ review, check, released }) {
  const [reviewed, checked] = [review === released, check === released];
  return { reviewed, checked, ready: reviewed && checked };
}
