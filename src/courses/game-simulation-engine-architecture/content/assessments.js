const item = (id, lessonId, prompt, choices, correct, explanation) =>
  ({ id, lessonId, prompt, choices, correct, explanation });

const review = (id, title, questions) => ({ id, title, questions });

export const timingReadiness = review('engine-time-readiness', 'Check the two clocks', [
  item('advance', 'ticks-and-frames', 'With a 10 ms step and an empty balance, the callback receives 13 ms. What is the simulation advance?',
    ['13 ms', '10 ms', '0 ms'], 1, 'Run one full step and retain 3 ms. The frame elapsed time is 13 ms.'),
  item('stall', 'ticks-and-frames', 'What can differ when the display stops drawing for a moment?',
    ['The simulation can still advance if its clock keeps running.', 'The draw rate becomes the tick rate automatically.', 'The world cannot accept commands.'],
    0, 'Simulation updates and presentation have independent jobs. The engine’s own time and input policies decide whether the world advances.'),
]);

export const checks = {
  clocks: review('engine-time-review', 'Check ticks and ordered inputs', [
    item('residual', 'clock-accumulator', 'An empty accumulator gets 35 ms. With a 10 ms step and two-tick cap, the engine discards excess whole ticks. What carries forward?',
      ['0 ms', '5 ms', '15 ms'], 1, 'It runs 20 ms, drops one 10 ms tick and keeps 5 ms. Keeping the whole 15 ms would be a different policy.'),
    item('render', 'ticks-and-frames', 'A 120 Hz display draws a 60 tick/s simulation. What happens during a steady second?',
      ['The display can draw more often than state changes.', 'Each frame must advance a tick.', 'Each draw step must advance 16.7 ms of state.'],
      0, 'A display opportunity is independent of tick demand. Some frames draw without a new tick.'),
    item('order', 'commands-and-events', 'Two visits to one worker have the same tick but sequence numbers 3 and 1. Which runs first under ascending order?',
      ['Neither', '3', '1'], 2, 'The tick ties. Sequence 1 runs before sequence 3, regardless of arrival order.'),
  ]),
  worlds: review('engine-world-review', 'Check storage and world ownership', [
    item('match', 'objects-and-components', 'A movement system requires Position and Velocity. Which entity matches?',
      ['A depot with Position and Stock', 'A worker with Position, Velocity and Cargo', 'A camera with Position alone'],
      1, 'The query requires both components and permits extras such as Cargo.'),
    item('insert', 'archetypes-and-queries', 'How should a job add a component that changes a worker’s archetype during a live traversal?',
      ['Store the worker’s row forever.', 'Write the component at the row without a store update.', 'Stage the addition and apply it after traversal.'],
      2, 'Structural changes can move rows. Stage the change behind a stable query boundary.'),
    item('serialise', 'scenes-assets-and-plugins', 'The app will load a worker’s lantern after restarting. What belongs in the save?',
      ['A stable asset identifier and the lantern state', 'The current device’s handle and GPU buffer address', 'The render callback and its session references'],
      0, 'The runtime resolves a stable asset reference and recreates resources for this session.'),
  ]),
  motion: review('engine-motion-review', 'Check integration and contact', [
    item('integration', 'motion-in-ticks', 'At 2 m/s², what is the semi-implicit position after two 0.5 s steps from rest?',
      ['0.5 m', '1.5 m', '2.0 m'], 1, 'The new speeds are 1 and 2 m/s. Multiplying each by 0.5 s and adding gives 1.5 m.'),
    item('sweep', 'collision-pipeline', 'A point advances from 0 m to 3 m through the slab at 2–2.5 m. Which detects impact?',
      ['Checking the endpoints', 'Checking only the final velocity', 'Sweeping the motion interval'],
      2, 'The segment crosses the slab even though the start and end samples are outside.'),
    item('sync', 'contact-and-control', 'A resolved cart is moving away from an immovable wall. What should draw the cart?',
      ['A copy of the committed physics pose, with optional render interpolation', 'A second authoritative position independent of physics', 'A fixed uncorrected input pose'],
      0, 'Intents go into physics. Presentation reads the resolved pose and can interpolate its drawing independently.'),
  ]),
  presentation: review('engine-presentation-review', 'Check drawing order and pose ownership', [
    item('projection', 'world-views', 'The camera scale is 20 px/m with screen y increasing downwards. What is the screen change for 1 m up?',
      ['+20 px on y', '−20 px on y', '+20 px on x'], 1, 'The display’s vertical direction is opposite the world’s upward axis.'),
    item('passes', 'passes-and-visibility', 'A particle pass samples scene depth. What must the graph express?',
      ['The particle pass writes the input depth first.', 'The depth resource is only read on the CPU.', 'The depth writer precedes the particle read.'],
      2, 'Declare the resource dependency so the input is ready and has the correct lifetime and state.'),
    item('pose', 'poses-and-particles', 'A foot adjustment is cosmetic. Which component may change after solving it?',
      ['The visual joint pose', 'The shared collider position', 'The recorded command tick'],
      0, 'Cosmetic inverse kinematics can adjust the mesh while committed motion still belongs to the simulation.'),
  ]),
  terrain: review('engine-agent-review', 'Check connected terrain and agent decisions', [
    item('generation', 'terrain-from-rules', 'All generated tiles obey their adjacency rules. What checks whether the depot can reach a reed bed?',
      ['Count all water cells.', 'Run a reachability search on legal moves.', 'Run another local pass without inspecting routes.'],
      1, 'An island can satisfy every local rule. Reachability requires a graph search from a starting point.'),
    item('hex', 'hex-routes', 'From axial (3,3) to (5,2), what is the open-grid lower bound?',
      ['1 step', '3 steps', '2 steps'], 2, 'The three axial/cube differences are 2, −1 and −1. Half the sum of absolute differences is 2.'),
    item('branch', 'choose-agent-actions', 'A worker has no visit order and stands on a reed bed with stock and empty cargo. Which Reedbank branch succeeds first?',
      ['Harvest bundle', 'Move one cell', 'Deposit bundle'], 0, 'Deposit fails its cargo condition. Harvest passes and stops the selector before movement.'),
  ]),
  interfaces: review('engine-interfaces-review', 'Check input, saved state and corrections', [
    item('pick', 'input-and-picking', 'A panel owns a gesture that crosses the world view. What does the world receive?',
      ['A move on entry', 'No world command for that gesture', 'A command at every point along the drag'],
      1, 'The panel retains ownership until release or cancellation. A gesture that starts there is interface input.'),
    item('pending', 'snapshots-and-saves', 'At tick 4 a snapshot saves one unconsumed tick 5 visit. What must a loader preserve?',
      ['Only worker positions', 'Only the new draw position', 'The queued visit and its assignment'],
      2, 'Continuing from tick 4 must run the same command on tick 5.'),
    item('buffer', 'replicas-and-latency', 'Snapshots through tick 6 have arrived. The target draw tick is 7. What is missing?',
      ['The later endpoint for interpolation', 'The earlier endpoint for interpolation', 'The command sequence of tick 0'],
      0, 'The drawing target is ahead of the available samples. Hold or extrapolate according to the defined policy.'),
    item('history', 'prediction-and-rollback', 'A stop at tick 3 arrives at tick 9 with a six-tick restore window. Can the client replay from after tick 2?',
      ['Yes, because 9 − 3 is six.', 'No, it needs history seven ticks back.', 'Yes, because a current predicted position is enough.'],
      1, 'The checkpoint precedes the changed tick. At tick 9 the checkpoint after tick 2 is seven ticks old.'),
  ]),
  performance: review('engine-performance-review', 'Check work models and resource budgets', [
    item('stages', 'measure-a-frame', 'For 6 ms of CPU work and 10 ms of GPU work, what is the ideal pipeline period?',
      ['16 ms', '10 ms', '6 ms'], 1, 'Different frames can overlap in the ideal pipeline. The slower stage determines the period. Serial work for one frame is 16 ms.'),
    item('locality', 'queries-jobs-and-locality', 'Eight spatial buckets are allocated. All 128 bodies occupy the same bucket. How many unordered internal pairs are possible?',
      ['960', '128', '8,128'], 2, 'The cluster preserves the all-pairs case, 128 × 127 / 2.'),
    item('residency', 'memory-and-streaming', 'A 16 MiB baseline and eight 6 MiB chunks use 64 MiB. What is peak if a ninth chunk arrives before eviction, with no scratch?',
      ['70 MiB', '64 MiB', '54 MiB'], 0, 'The new chunk overlaps with the previous resident set and adds 6 MiB.'),
  ]),
  delivery: review('engine-delivery-review', 'Check portability and replay evidence', [
    item('invariant', 'headless-evidence', 'Which evidence can expose transient stock duplication that corrects itself later?',
      ['Compare the starting and ending stock totals', 'Assert conservation after each committed tick', 'Compare the save size at regular intervals'],
      1, 'Check the invariant while stepping so the transient violation cannot disappear before comparison.'),
    item('fallback', 'portable-engine-boundaries', 'What makes a simplified phone renderer compatible with the replay?',
      ['It advances physics only when a simplified draw finishes.', 'It drops commands when frames fall behind schedule.', 'It preserves command order and the authoritative rules.'],
      2, 'Presentation capability can vary while the command/state contract stays consistent.'),
    item('interpret', 'ship-the-colony', 'What does a median of 0.3 ms/tick from the colony benchmark establish?',
      ['This headless sample meets the 1 ms/tick mean target.', 'All simulated ticks and their draws finished in 0.3 ms.', 'This device can present a new frame every 0.3 ms.'],
      0, 'The metric covers finite warmed headless tick work on this device, excluding presentation.'),
  ]),
};

export const capstone = {
  id: 'reedbank-engine-review',
  title: 'Reedbank engine review',
  description: 'Build a reproducible evidence record for a small wetland colony. The scored questions check the reasoning used in that record.',
  task: `Use Reedbank’s colony lab or the downloadable modules on the Sources page.

1. Start with seed 7. At tick 0 queue Worker 0 to tile 25 for tick 1, then capture a save. Advance one tick and record the first tile and event IDs. Advance five more times with the one-tick control and record the resource total.
2. Restore the pending save and repeat. Compare the canonical final state with a replay from the seed and log. From a fresh colony change the destination to tile 23 and record the first differing tick. Change the save version to an unsupported number and check that restoration leaves the world available.
3. At 35 ms compare the timing lab’s normal case and a two-tick cap. Explain the state used to draw and where the discarded time went.
4. In the network lab observe tick 12 with delays 5 and 6. Compare recovery path, authoritative state, cancelled moves and stop effects. Switch Repeated effects to Play on every delivery and check what changes.
5. Measure the 240-tick run on your device. Record seed, runtime and median of three mean tick durations. Compare against the 1 ms illustrative budget and state what the separate 6 ms CPU and 10 ms GPU synthetic case estimates.`,
  criteria: [
    'Specify the seed, tick interval, ordered command and first differing committed state.',
    'Identify the simulation-owned values and the presentation-only position. Report 5 ms residual in both timing cases and 10 ms discarded in the capped case.',
    'Report a matching replay and pending-save continuation, rejected unsupported version and conserved bundle count.',
    'Show convergence in both network cases, cancellation of six and seven speculative moves, and one stop effect with suppression versus two without it. Explain why the six-tick window changes the recovery path.',
    'Report the measurement scope and runtime, and distinguish the 16 ms serial estimate and 10 ms ideal period from the headless measurement.',
  ],
  questions: [
    item('draw', 'clock-accumulator', 'At 1 m/s with an empty accumulator, 35 ms, a 10 ms tick and a two-tick cap, which pose is drawn?',
      ['0.020 m', '0.015 m', '0.035 m'], 1, 'Current is 0.020 m, previous 0.010 m and residual 5 ms gives a halfway draw pose.'),
    item('intent', 'commands-and-events', 'Where does Worker 0’s visit target first belong?',
      ['In the command queue with tick and sequence', 'In a write to the render mesh only', 'In a replacement for the replay log'],
      0, 'A request is recorded until the tick accepts and applies it.'),
    item('rollback', 'prediction-and-rollback', 'What confirms recovery in the 5-tick delay fixture?',
      ['The snapshot bracket exists and the render buffer stays fixed.', 'The client predicts motion and every replayed effect plays again.', 'The state matches authority and the stop effect plays once.'],
      2, 'Convergence at a matching tick and effect counts give distinct evidence about state and presentation.'),
    item('save', 'headless-evidence', 'A save loads and draws correctly but a pending move vanishes. Which check reveals this?',
      ['Step through the pending move and compare committed states.', 'Check the displayed position as soon as the save loads.', 'Compare the timing of the first frame after restoration.'],
      0, 'Stepping through the pending tick exposes lost inputs even when the initial projection looks right.'),
    item('scope', 'ship-the-colony', 'A headless run passes the mean tick budget. Which claim can you make?',
      ['The same scene meets its render budget across devices.', 'The measured workload met its headless mean target.', 'Every individual tick stayed within the 1 ms budget.'],
      1, 'The measurement excludes rendering and a run-level mean says little about the slowest individual tick.'),
  ],
};
