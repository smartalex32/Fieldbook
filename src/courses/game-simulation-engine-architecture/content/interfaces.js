import { concept, exercise, practice, reading } from './lesson.js';
import { authority, ggpo, gregory, lockstep, memorial, pointer, snapshots } from './sources.js';

export const interfaces = [
  reading({
    id: 'two-copies-of-a-world', title: 'What happens when copies disagree?', minutes: 6,
    summary: 'Follow a local button press and a delayed report from another copy of the colony.',
    outcome: 'Explain why a second copy can draw a different position for a moment.',
    prerequisites: ['commands-and-events'],
    concepts: [
      concept('Ask who decides what happened', 'Two caretakers can give different orders to one worker. An authoritative copy is the one allowed to settle the outcome. The second copy shows an approximation and receives later reports. Each report needs a tick number so it can be placed beside the local history.'),
      concept('Distinguish waiting from correcting', 'If a report takes time, a local display can wait or make a temporary guess. Waiting feels delayed. A guess can respond at once, with a later correction if it was wrong. Before choosing, make a timeline from input, through the world update, to the report and displayed result.'),
    ],
    sources: [authority, snapshots, lockstep],
  }),
  practice({
    id: 'input-and-picking', title: 'Turn input into an intention', minutes: 19,
    summary: 'Map devices and gestures to world commands while keeping interface ownership explicit.',
    outcome: 'Route a screen action to a validated tile command and provide an equivalent keyboard path.',
    prerequisites: ['two-copies-of-a-world', 'world-views'], lab: 'colony',
    labPrompt: 'Use the Ordered tile menu to queue a visit for Worker 0. Compare the queue before advancing with the world and event after one tick.',
    concepts: [
      concept('Turn raw devices into actions', 'A keyboard key, gamepad axis and touch tap can all express an action such as confirm. Keep press and release transitions, sampled axis values and tick assignment explicit. Use a dead zone near a stick’s centre. Store normalised commands for replay rather than device events tied to screen coordinates. Provide rebindable controls where useful and an accessible action equivalent for gestures.'),
      concept('Decide whether the interface owns the gesture', 'The menu gets priority when it owns focus or a pointer starts on a control. A drag and a tap can start alike. Set movement and timing thresholds and use the same gesture owner until release or cancellation. Pointer capture can keep a drag with its original target. Set touch-action only where the surface owns the gesture so ordinary page scrolling remains available.'),
      concept('Pick in world space', 'Picking means finding which part of the world a screen position points to. A tap on a worker’s icon, for example, can select that worker. For an overhead camera, invert the viewport projection. In 3-D, unproject a screen point at near and far depths to construct a ray, a line with a start and a direction. Use a ray query to find the nearest eligible intersection. A segment query bounds its length and can test visibility between two world points. Filter camera-only overlays before forming a world command.'),
    ],
    examples: [{ title: 'Pick a Reedbank position', text: 'Use the overhead camera centred at (10, 8) m and (320, 180) px with scale 20 px/m. Pixel (360, 200) maps to (12, 7) m, since +20 px down is −1 m up. Resolve the point against the grid, validate the resulting tile and queue its ID. The lab provides a native select to express the same tile command without a pointer.' }],
    questions: [
      exercise('A finger drags over the world while it is scrolling a menu that started the gesture. Should the map receive a move?', 'Keep the gesture with the menu until release or cancellation. It has already claimed the pointer. Only a world-owned interaction should be interpreted as a world command.'),
      exercise('A ray hits a decorative lantern before a selectable worker. How can picking still find the worker?', 'Filter by selection eligibility or continue to the nearest eligible hit. Keep rendering order and world hit testing from becoming accidental command rules.'),
    ],
    sources: [pointer, gregory('§§9.1–9.6, 11.4'), memorial('camera, user interface and ray casting')],
  }),
  practice({
    id: 'snapshots-and-saves', title: 'Save and replay a world', minutes: 21,
    summary: 'Choose state for external storage, then reproduce a run from its ordered inputs.',
    outcome: 'Specify the state and input records necessary for a reproducible continuation.',
    prerequisites: ['input-and-picking'], lab: 'colony',
    labPrompt: 'Queue a visit and capture a save before advancing. Advance six ticks, restore the save and step forward again. Then verify the full replay.',
    concepts: [
      concept('Use a snapshot for a defined purpose', 'A snapshot is a record of selected state at one tick. A render snapshot might hold positions. A save must include enough to continue the simulation, such as world and rules versions, authoritative entities, inventory, pending commands and random generator state if future updates use it. File system writes in a real save pipeline can stage a complete file before replacing the prior save, and preserve the last good version if writing fails.'),
      concept('Read data into a valid world', 'Store a schema version, a number that says which save format the file uses. Before replacing the current world, check that fields are allowed, values are in range, IDs refer to existing objects and world rules such as stock conservation still hold. Reject an unsupported version with a clear error or migrate it explicitly and test continuing from an older fixture. In the Reedbank save reader, integer stock across patches, cargo and the depot must sum to the generated original amount.'),
      concept('Record the inputs needed to replay', 'Replay runs the same update rule from a known initial snapshot or seed. Store the submitted inputs with their assigned ticks and tie-break order. A checkpoint accelerates long replays but does not replace input records after it. Compare canonical state, an encoding with a declared order and stable representation, at named ticks. For large traces, use digests, compact checks of saved or replayed state then compare the first differing field after a mismatch.'),
    ],
    examples: [{ title: 'Save before a pending command runs', text: 'At tick 4 queue a visit for tick 5 and save at tick 4. If the save drops pending commands, loading it can keep the displayed position and still change the next move. Reedbank writes the queue into the save. Its separate replay log retains submission tick 4 as well as application tick 5.' }],
    questions: [
      exercise('An older file lacks a generator version and its seed now produces a different wetland. What should a loader do?', 'Reject the ambiguity or migrate using the original known generator or stored map. Never silently generate a different map under the same historical seed.'),
      exercise('Two pictures look the same after loading, but the next harvest differs. Which record might be missing?', 'Check pending inputs, agent modes or cargo, resource quantities, ordering and any random stream state. A render snapshot only captured enough to draw the picture.'),
    ],
    sources: [gregory('§§7.1–7.2, 16.3–16.5, 16.8'), memorial('saving and loading game states'), lockstep],
  }),
  practice({
    id: 'replicas-and-latency', title: 'Replicate a world under delay', minutes: 22,
    summary: 'Buffer authoritative snapshots and reason about delay, order and bandwidth.',
    outcome: 'Identify an interpolation bracket and a recovery policy when data is missing.',
    prerequisites: ['two-copies-of-a-world', 'snapshots-and-saves'], lab: 'network',
    labPrompt: 'At observation tick 8 and delay 2 ticks, compare a buffer of 3 ticks with a buffer of 1. Identify which setting has both interpolation samples.',
    concepts: [
      concept('Keep an authoritative copy', 'In a client/server engine the server can own resources and accepted outcomes. A client sends commands and receives replicated state. Replication is the distribution of state or changes to other machines. Include identity and tick in each snapshot, validate inputs at the server, and send only state relevant to the receiving player when possible. Each remote view displays a local reconstruction.'),
      concept('Keep a bracket around the view time', 'Network latency is transfer delay. Jitter describes variation in delays. A snapshot interpolation buffer stores recent reports and deliberately draws at a target older than estimated server time. If snapshots bracket that target, interpolate their state for rendering. A bigger buffer tolerates more variation but shows an older world. If the target advances past the newest sample, hold the last pose, extrapolate for a bounded time or report a degraded view.'),
      concept('Treat arrival order and game order separately', 'A slower packet can arrive after a newer one. Insert by simulation tick if still useful, discard duplicates and discard very old samples outside the window. A delta snapshot depends on a known baseline. Use an acknowledgement or periodic complete snapshot so a missing baseline does not prevent reconstruction. Measure latency, loss, buffer underruns and visible correction together.'),
    ],
    examples: [{ title: 'Bracket the displayed tick', text: 'At estimated server tick 8, suppose ticks 0, 2, 4 and 6 are known. A buffer of 3 ticks places the target at 5, halfway between 4 and 6. A buffer of 1 tick places it at 7, past the newest update. When a tick is 100 ms, the bigger buffer adds 200 ms of display age here.' }],
    questions: [
      exercise('A duplicate snapshot for tick 6 arrives after tick 8. What should the view do?', 'If tick 6 is already stored, discard the duplicate. Keep tick 8 as the latest. An older sample can fill a useful gap only if it is still in the buffered range.'),
      exercise('Why can a nearby worker need more replicated detail than a far-away reed bed?', 'Relevance and time to see a change differ. Send the detail needed to reconstruct important motion, while preserving authority over all stock. Compare bandwidth and incorrect or delayed observations for each policy.'),
    ],
    sources: [authority, snapshots, memorial('Basic Networking')],
  }),
  practice({
    id: 'prediction-and-rollback', title: 'Respond before agreement', minutes: 22,
    summary: 'Choose what to predict and prove that correction restores the confirmed state.',
    outcome: 'Trace rewind, resimulation and effect deduplication inside a bounded history.',
    prerequisites: ['replicas-and-latency'], illustration: true, figureAfter: 'Restore a known point and repeat the work',
    lab: 'network', labPrompt: 'At observation tick 12, use delay 5 ticks, then 6. Compare the restore decision, replayed ticks and number of stop effects.',
    concepts: [
      concept('Predict local interaction, reconcile outcomes', 'Client-side prediction lets a player see an immediate response while the server’s decision is on its way. For example, the display can move a worker when you press a key and treat that position as provisional. When an authoritative snapshot arrives, reconciliation compares it with the prediction at the same tick, then replays relevant unacknowledged local inputs from the confirmed state. Small visual corrections can blend over time while simulation uses the corrected state. Remote actors may still use delayed interpolation.'),
      concept('Restore a known point and repeat the work', 'Deterministic lockstep exchanges inputs for each tick and can wait for them before advancing. Rollback speculates about missing inputs, restores a saved state preceding a divergence, and simulates the affected ticks again with corrected inputs. It needs reproducible rules, a retained history and enough work budget to catch up. Define the out-of-history path, such as requesting a complete state.'),
      concept('Compare states and audit side effects', 'Check that the recomputed state matches authority at the same tick. Repeated presentation effects need stable IDs, confirmation or cancellation. A deduplication ledger can play an already confirmed event only once, including when the confirmation itself arrives twice. Record history misses, resimulation ticks and correction distance. Motion often feels locally responsive even while messages still take time.'),
    ],
    examples: [{ title: 'Late stop with and without a restore point', text: 'A point moves one cell each tick. The stop takes effect at the start of tick 3. Use the same one-way delay for command delivery and snapshot transit in this example. Authority stays at cell 2. With delay 5 the local timeline predicts through tick 8 and has a 6-tick restore window, so tick 2 is still available. Replay ticks 3 through 8, finish at 2, cancel six speculative moves and count one stop effect with deduplication enabled. Delay 6 means arrival at tick 9, beyond the window for tick 2. Restore the complete authoritative tick 9 state in the lab’s fallback. Verify both cases at tick 12.' }],
    questions: [
      exercise('With no missed messages, can machines still drift under lockstep?', 'Yes. They must also start from the same state and use deterministic update ordering and numerical behaviour. Differences in math libraries, solver order or hidden random reads can cause drift.'),
      exercise('A correction arrives at tick 7 and restores the state just after tick 2. How many ticks does the replay execute?', 'It replays ticks 3, 4, 5, 6 and 7, for five ticks.'),
      exercise('After a tick-7 correction and replay, what comparison checks motion-state recovery?', 'Compare the resulting position and motion state with the authoritative state at the same tick.'),
      exercise('After a correction and replay crosses an earlier stop event, what observable result checks for duplicate effects?', 'The stop effect should fire exactly once across the original execution and replay.'),
    ],
    sources: [authority, lockstep, ggpo, snapshots],
  }),
];
