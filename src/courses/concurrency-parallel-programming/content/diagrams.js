export const diagrams = {
  'conc-concurrency-vs-parallelism': {
    title: 'A waiting thread becomes eligible before it runs',
    caption: 'After I/O completes, A queues for a turn on the core. Its process and stack survive both the block and the eventual dispatch.',
    nodes: [
      [30, 38, 'A runs'], [210, 38, 'A waits for I/O'], [390, 38, 'B runs'],
      [210, 132, 'A is runnable'], [390, 132, 'A resumes'],
    ],
    arrows: [[0, 1, 'blocks'], [1, 2, 'CPU free'], [1, 3, 'I/O ready'], [3, 4, 'dispatch']],
  },
  'conc-threads-virtual-coroutines': {
    title: 'Many waiting connections can share a carrier',
    caption: 'Two Java virtual threads take turns on a carrier. When North unmounts during a supported wait, South can run. CPU work still needs a hardware execution slot.',
    nodes: [
      [75, 35, 'North virtual thread'], [345, 35, 'South virtual thread'],
      [210, 105, 'Carrier OS thread'], [210, 175, 'CPU core'],
    ],
    arrows: [[0, 2, 'mount'], [1, 2, 'mount'], [2, 3, 'dispatch']],
  },
  'conc-mutual-exclusion-primitives': {
    title: 'One guard for both station fields',
    caption: 'The writer and reader acquire the same monitor. A snapshot copies both fields inside that boundary, so downstream display can use the immutable pair after release.',
    nodes: [
      [30, 35, 'Accept sample'], [30, 145, 'Read snapshot'],
      [210, 90, 'Sum + count'], [390, 90, 'Immutable pair'],
    ],
    arrows: [[0, 2, 'lock'], [1, 2, 'lock'], [2, 3, 'copy']],
  },
  'conc-condition-variables-monitors': {
    title: 'A wakeup leads back to the predicate',
    caption: 'Waiting releases the monitor. The thread reacquires it before wait returns. Recheck the queue and its closure under the monitor because a wakeup does not reserve an item.',
    nodes: [
      [30, 30, 'Wait set'], [210, 30, 'Wake'], [390, 30, 'Reacquire'],
      [390, 115, 'Check predicate'], [210, 115, 'Wait again'],
      [210, 186, 'Return closed'], [390, 186, 'Take item'],
    ],
    arrows: [[0, 1, 'notification'], [1, 2, 'before return'], [2, 3, 'held'],
      [3, 4, 'open + empty'], [4, 0], [3, 5, 'closed + empty'], [3, 6, 'has item']],
  },
  'conc-message-passing-backpressure': {
    title: 'A bounded queue limits admitted archive work',
    caption: 'Only accepted observations enter the queue. A full queue sends a signal upstream. The writer reports outcomes for admitted work and the ingress records rejections separately.',
    nodes: [
      [30, 55, 'Station ingress'], [210, 55, 'Bounded queue'], [390, 55, 'Archive writer'],
      [210, 155, 'Full signal'],
    ],
    arrows: [[0, 1, 'offer'], [1, 2, 'take'], [1, 3, 'full'], [3, 0, 'feedback']],
  },
  'conc-structured-concurrency': {
    title: 'A task scope owns both station fetches',
    caption: 'The scope forks both fetches. If North fails, the scope requests cancellation of South. South runs its cleanup and terminates before the scope exits.',
    nodes: [
      [210, 20, 'Fork both'], [30, 90, 'North fails'], [390, 90, 'South fetch'],
      [30, 178, 'Scope cancels'], [390, 178, 'South cleans up'], [210, 178, 'Scope exits'],
    ],
    arrows: [[0, 1], [0, 2], [1, 3], [3, 2, 'request'], [2, 4, 'stop'],
      [4, 5]],
  },
  'conc-parallel-decomposition-patterns': {
    title: 'The merge depends on both tile filters',
    caption: 'The two filters can overlap. The complete graph spends 16 ms of work and has a longest dependency path of 10 ms.',
    nodes: [
      [30, 90, 'Read · 2 ms'], [210, 35, 'Tile A · 6 ms'],
      [210, 145, 'Tile B · 6 ms'], [390, 90, 'Merge · 2 ms'],
    ],
    arrows: [[0, 1], [0, 2], [1, 3], [2, 3]],
  },
  'conc-work-stealing-thread-pools': {
    title: 'A queued child needs an available worker',
    caption: 'Both workers are occupied by parents waiting for their queued children. The children cannot start until a worker is available. Continuations can free the workers between dependency steps.',
    nodes: [
      [30, 35, 'Worker 1: parent A'], [390, 35, 'Worker 2: parent B'],
      [30, 145, 'Child A queued'], [390, 145, 'Child B queued'],
    ],
    arrows: [[0, 2, 'waiting'], [1, 3, 'waiting']],
  },
  'conc-memory-models-happens-before': {
    title: 'One-shot publication across threads',
    caption: 'The writer stores ordinary payload fields before its release store. When the reader acquires that publication, the synchronization edge makes the payload write happen before the payload read.',
    nodes: [
      [30, 35, 'Write payload'], [390, 35, 'Store ready: release'],
      [390, 145, 'Load true: acquire'], [30, 145, 'Read payload'],
    ],
    arrows: [[0, 1, 'sequenced before'], [1, 2, 'synchronizes'], [2, 3, 'sequenced before']],
  },
  'conc-lock-free-atomics-aba': {
    title: 'A pointer can repeat after a structural change',
    caption: 'The observer remembers address A. A peer removes A, then puts the same address at the head. Comparing only the address cannot detect that the history changed.',
    nodes: [[30, 80, 'Head = A'], [210, 80, 'Head = B'], [390, 80, 'Head = A']],
    arrows: [[0, 1, 'remove A'], [1, 2, 'reuse A']],
  },
  'conc-simd-vectorization': {
    title: 'Layout decides what a contiguous load contains',
    caption: 'In the record layout, adjacent temperature values have intervening time fields. A temperature array puts them into adjacent positions that a vector load can read together.',
    lanes: [
      ['Records', ['T₀', 't₀', 'T₁', 't₁', 'T₂', 't₂', 'T₃', 't₃']],
      ['Temp. array', ['T₀', 'T₁', 'T₂', 'T₃']],
      ['Time array', ['t₀', 't₁', 't₂', 't₃']],
    ],
  },
  'conc-gpu-simt-architecture': {
    title: 'Divergence masks lanes within a group',
    caption: 'The eight illustrated lanes are a subset of a group. The interior path and boundary path enable different lanes. Consecutive interior indices also help group their memory requests.',
    lanes: [
      ['Lane index', ['0', '1', '2', '3', '4', '5', '6', '7']],
      ['Interior path', ['—', '✓', '✓', '✓', '✓', '✓', '✓', '—']],
      ['Boundary path', ['✓', '—', '—', '—', '—', '—', '—', '✓']],
    ],
  },
};
