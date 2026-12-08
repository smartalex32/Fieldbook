import { timingReadiness } from './assessments.js';
import { concept, exercise, practice, reading } from './lesson.js';
import { bevy, gltf, godotTime, gregory, memorial, time, unity } from './sources.js';

export const clocks = [
  reading({
    id: 'why-a-world-needs-a-clock', title: 'Why a world needs a clock', minutes: 6,
    summary: 'Follow a caretaker’s order from a button press to a worker moving across a wetland.',
    outcome: 'Identify the jobs that change a colony and the jobs that show it.',
    illustration: true, figureAfter: 'Change the world, then show a view',
    concepts: [
      concept('Keep a record that survives the picture', 'At Reedbank, a worker carries one bundle of reeds to a depot. The count on the screen tells the caretaker what is stored. The **simulation state** is the record the rules read and change, including each worker’s tile, what it carries and what remains on each patch. The rule that deposits a bundle is part of the simulation.'),
      concept('Change the world, then show a view', 'A **tick** is one update to the world. A **frame** is one new picture. A frame can show a worker halfway to its next tile while the simulation still records it on the earlier tile. This temporary drawing information is **render state**. A display can stop drawing for a moment without turning the pause into an extra harvest.'),
      concept('Make room for different engines', 'An engine provides reusable jobs such as updating a world, handling input and drawing. A slow orchard planner may update a few times a second and display many frames between updates. A fast action game may need closer contact checks and a shorter response budget. Both can use the same separation. The world rules decide where a worker is. The display decides how to draw it.'),
    ],
    sources: [gregory('§§1.2–1.7, 8.1–8.3'), memorial('engine layout and loop')],
  }),
  practice({
    id: 'ticks-and-frames', title: 'Ticks and frames', minutes: 16,
    summary: 'Compare elapsed clock time, a fixed simulation step and the deadlines for drawing.',
    outcome: 'Choose a time policy for a simulation that receives irregular frames.',
    prerequisites: ['why-a-world-needs-a-clock'], lab: 'timing', knowledgeCheck: timingReadiness,
    labPrompt: 'Set frame duration to 35 ms and tick limit to 5. Compare the result at 13 ms and identify which part carries forward.',
    concepts: [
      concept('Read the clock once per frame', 'If display callbacks arrive at 0, 13 and 48 ms, their elapsed intervals are 13 ms and 35 ms. A variable-step update advances the world by the measured interval. At a constant 1 m/s, 13 ms moves a worker 13 mm and the next 35 ms moves it 35 mm. Splitting the same total time into different steps can change what happens when rules depend on what the world looks like at each step. For example, a single long step can put a worker beyond a gate before the rules check for contact.'),
      concept('Give fixed updates one interval', 'A fixed tick spends the same simulated duration each time. A 10 ms step updates the world 100 times per simulated second. The screen may refresh at 60 Hz, about once every 16.7 ms. One callback can require zero, one or several ticks. An offline run can step the same state from a script without waiting for a clock.'),
      concept('Distinguish rate from pacing', 'Frame pacing describes the spacing of visible frames. Alternating intervals of 5 ms and 25 ms produce the same mean interval as steady 15 ms frames, but movement is shown at uneven times. With vertical sync, a finished frame waits for the screen’s next refresh. It must be ready by a deadline to make that refresh. Missing that deadline can add another interval before presentation. Track intervals and long frames as well as the mean.'),
    ],
    examples: [{ title: 'Count the steps over two callbacks', text: 'With a 10 ms fixed step, the first 13 ms buys one tick and leaves 3 ms. The next 35 ms combines with that 3 ms to buy three ticks and leave 8 ms. The simulation has advanced 40 ms across two frames and has 8 ms still available.' }],
    questions: [
      exercise('A 60 Hz display and 10 ms simulation both start with an empty time balance. Can every frame use one tick indefinitely?', 'One tick per frame spends about 600 ms of simulated time per real second. The balance would grow by about 400 ms per second. Some frames need two ticks.'),
      exercise('Compare two 20 ms frames with one 40 ms frame, starting each run from identical state. When can their fixed updates differ?', 'A work cap can drop ticks on the 40 ms frame. Different command assignment or external state sampled inside a tick can also change results. With the same four 10 ms ticks and commands, the presentation schedule can vary while the state agrees.'),
    ],
    sources: [time, godotTime, gregory('§§8.1–8.5')],
  }),
  practice({
    id: 'clock-accumulator', title: 'Carry time between frames', minutes: 20,
    summary: 'Use a bounded accumulator and choose when to show, blend or predict a position.',
    outcome: 'Account for elapsed time and calculate an interpolated draw position.',
    prerequisites: ['ticks-and-frames'], lab: 'timing',
    labPrompt: 'At 35 ms and normal speed, lower the tick work limit from 5 to 2. Compare the discarded time with the remainder. Set speed to paused and compare again.',
    labModelNote: 'The lab shows one frame starting with an empty accumulator. Its moving marker travels at a constant 1 m/s.',
    concepts: [
      concept('Spend accumulated time', 'An **accumulator** keeps elapsed time until there is enough to run a tick. Multiply elapsed time by the time scale before adding it to the balance. At half speed, 20 ms of clock time adds 10 ms of simulation time. Run whole ticks of duration $h$ and keep the leftover time $r$. Both times use the same unit. Setting the scale to zero stops new simulated time from entering. With a fixed step the equations inside it still see the same $h$.'),
      concept('Pick an overload policy', 'If the machine takes longer than one tick interval to execute each tick, extra catch-up work can cause even more backlog. Bound the work per frame and define what happens to the extra time. Reedbank’s timing experiment discards whole excess ticks and tracks the loss. A server that must preserve every tick can instead carry debt and degrade drawing, slow the session or stop with a diagnostic.'),
      concept('Blend two known samples', 'An interpolation draws between earlier and later tick samples with $\\alpha=r/h$, a unitless fraction. The draw position is $(1-\\alpha)x_0+\\alpha x_1$, where $x_0$ and $x_1$ are earlier and later positions in metres. This standard previous-to-current arrangement intentionally draws behind the newest simulated time. A teleport needs a presentation reset so it never blends across the jump.'),
      concept('Predict past the last sample', 'Extrapolation estimates where an object will be after its latest recorded position. If you know the velocity, you can draw it a little farther along that direction while waiting for the next update. Set a maximum time for that prediction. An unexpected stop then requires a visible correction. Keep either drawing policy outside contact and gameplay tests.'),
    ],
    examples: [{ title: 'Account for a slow frame', text: 'Start empty. At normal speed 35 ms buys three 10 ms ticks, with 5 ms left, so the blend fraction is 0.5. With a two-tick cap the policy spends 20 ms, drops 10 ms and still keeps 5 ms. At 1 m/s from the origin, the three-tick case has previous position 0.020 m, current position 0.030 m and draw position 0.025 m. Under the cap those positions are 0.010 m, 0.020 m and 0.015 m respectively. Retaining the whole backlog would leave 15 ms, which cannot be used as a blend fraction between the last two states.' }],
    applications: ['The adapter owns the time balance and passes only the fixed step to the world. Bounded work and a discarded-time counter stay visible to the caller.',
      `\`\`\`ts
// Each world snapshot is immutable. h, elapsed, remainder and discarded use ms.
function frame(elapsed: number, scale: number) {
  remainder += elapsed * scale
  const due = Math.floor(remainder / h)
  const run = Math.min(due, limit)
  for (let i = 0; i < run; i++) {
    previous = current
    current = step(current, h)
  }
  remainder -= due * h
  discarded += (due - run) * h
  return project(previous, current, remainder / h)
}
\`\`\``,
      'Initialise both snapshots from the same world. Keep projected values out of step. A replay driver calls that same step without a display clock or accumulator.',
    ].join('\n\n'),
    questions: [
      exercise('How much simulation time enters the accumulator for a 48 ms frame at half speed?', '24 ms. With no previous balance, two 10 ms ticks run and 4 ms carries forward, assuming at least two ticks fit the work cap.'),
      exercise('A fully paused viewport needs to respond to menu navigation. Which clock should the menu use?', 'The menu can respond to presentation time or input events while the simulation accumulator receives zero time. Changing menu focus leaves the world state unchanged.'),
    ],
    sources: [time, godotTime],
  }),
  practice({
    id: 'commands-and-events', title: 'Order commands and events', minutes: 16,
    summary: 'Assign intent to a tick and publish the outcomes that tick actually produced.',
    outcome: 'Trace a deterministic order for competing commands and cosmetic effects.',
    prerequisites: ['clock-accumulator'],
    concepts: [
      concept('Queue intent for the next appropriate tick', 'A **command** asks the rules to act. Pressing a key creates a request such as “worker 0, visit tile 25 at tick 4”. A command queue stores requests until their target tick. Validate the ID, bounds and required resource before applying a change. Sort by a declared policy, such as tick then sequence.'),
      concept('Emit outcomes once state is resolved', 'An **event** records something that happened, for example a worker deposited a bundle. After the tick, the display can update the depot count, the audio system can play a sound and telemetry can log the delivery. Attach a stable identity to effects so a display can avoid playing the same sound twice when a tick is re-run. Reedbank keys outcomes by tick, kind, worker and cell. Command acceptance also includes the command sequence. Inserting a command does not renumber an unrelated harvest. UI feedback can report a rejected command without changing simulation resources.'),
      concept('Control hidden inputs', 'A **seed** is a starting value for reproducible pseudo-random generation. The same generator, seed, input order and numerical rules give a reproducible result. A seed alone cannot fix input order, a random draw consumed by a visual effect or iteration changed by thread scheduling. Separate procedural and cosmetic randomness or save the authoritative generator state.'),
    ],
    examples: [{ title: 'Resolve two visits in the same tick', text: 'Enqueue sequence 7 for tile 23 and sequence 4 for tile 25, both for worker 0 at tick 4. The queue applies 4, then 7, with the latest applied visit setting the current goal. Both requests can produce acceptance records. The worker then takes at most one step toward tile 23.' }],
    questions: [
      exercise('Two workers reach a patch with one bundle left. What makes a headless test repeatable?', 'Choose a stable claim order, such as ascending worker ID, and decrement stock before the next claim. The losing worker then sees zero stock. Replay with identical initial state and assert the winner as well as the resource balance.'),
      exercise('Where should a splash’s random particle angle be drawn?', 'The effects system can use its own source of randomness. Drawing that angle from the simulation’s random stream would couple future authoritative outcomes to whether the splash was displayed.'),
    ],
    sources: [gregory('§§5.7, 8.2, 16.6, 16.8, 16.10'), memorial('input, replay and event triggers')],
  }),
];

export const worlds = [
  reading({
    id: 'what-belongs-in-a-world', title: 'What belongs in the world?', minutes: 6,
    summary: 'Decide which facts follow a worker between frames, saves and a second view.',
    outcome: 'Separate shared world facts from device and presentation data.',
    prerequisites: ['commands-and-events'],
    concepts: [
      concept('Follow an identity as its details change', 'A worker moves and its cargo changes, but the caretaker still needs to select the same worker. Give it an identifier (ID), a name in the data that stays stable while the worker exists. A texture can appear on many workers and can be swapped without replacing their identities.'),
      concept('Ask who can change each fact', 'The colony owns the stock count. The view owns the camera zoom. A file stores data that should survive a restart. Knowing who can change each value helps when a menu, map and second screen all show the same world.'),
      concept('Name how the session changes mode', 'A game-wide mode describes what the application is doing. Before entering the colony it can be loading. After the world is ready it can be running. Asking for a pause moves it to a paused mode while the existing world stays available. Leaving the world releases its resources. Write which transitions are allowed and who requests them.'),
    ],
    sources: [gregory('§§15.1–15.3, 16.2, 16.5'), memorial('engine layout and ECS')],
  }),
  practice({
    id: 'objects-and-components', title: 'Objects, components and systems', minutes: 17,
    summary: 'Choose a representation based on ownership, iteration and how workers acquire new abilities.',
    outcome: 'Compare an object model with a component query for the same gameplay rule.',
    prerequisites: ['what-belongs-in-a-world'], lab: 'storage',
    labPrompt: 'Keep 128 entities and 25% matches. Switch from object records to archetype columns. Compare entities selected against entries visited.',
    concepts: [
      concept('Start with records or objects', 'Object-oriented programming (OOP) can put a worker’s data and actions together in one object. A Worker object might store its position and cargo and provide a move method. In composition, the worker combines reusable parts. It can gain a container for cargo by adding a part, without needing a new subclass for every type of worker that carries cargo. That representation is useful when a few objects have distinct responsibilities and direct ownership is easy to follow.'),
      concept('Separate identity, data and rules', 'In an entity-component-system (ECS), an entity is an ID, a component is data associated with that ID, and a system acts on a set of components. A movement system might read Velocity and write Position for entities with both. A depot with Position and Stock need not have Velocity. A query selects the entities satisfying the component requirement.'),
      concept('Design around the common access pattern', 'Data-oriented design starts with which values must be visited together and how often. An array of structures stores each worker’s position and cargo together. A structure of arrays stores all positions in one array and all cargo counts in another. If a frequently run loop reads only positions, a position array can keep the cargo data out of the memory blocks it loads. This layout alone says nothing about stable ordering or whether values are owned by an ECS.'),
    ],
    examples: [{ title: 'Specify one hot movement rule', text: 'In TypeScript, define a Position type with x and y in metres and a Velocity type with vx and vy in m/s. Object code can call move on each active Worker. Component code selects IDs with both Position and Velocity, then applies the same rule. In C#, Unity Entities can represent each as an IComponentData struct. In C++, contiguous vectors of scalars can model columns, with capacity and lifetimes owned by the store.' }],
    questions: [
      exercise('A depot gains Position and Stock. Which rule begins processing it if the movement query requires Position and Velocity?', 'The movement query still excludes it because it has no Velocity. A stock rule can select it via Stock and optionally Position.'),
      exercise('Why would you keep a simple array of Worker objects in a 3-worker prototype?', 'Ownership and behaviour remain easy to inspect at that scale. Keep the update and view separate, measure the actual traversal or allocation cost, and consider changing layout when the workload warrants it.'),
    ],
    sources: [gregory('§§3.3, 16.2, 16.5'), memorial('data-oriented design and ECS'), bevy, unity],
  }),
  practice({
    id: 'archetypes-and-queries', title: 'Store and query components', minutes: 21,
    summary: 'Trace membership checks and structural changes in archetype and sparse-set stores.',
    outcome: 'Choose a storage strategy based on query frequency and membership changes.',
    prerequisites: ['objects-and-components'], illustration: true, figureAfter: 'Compare two storage strategies', lab: 'storage',
    labPrompt: 'Choose sparse membership and compare its indexed lookups with the matching columns. Reduce the match fraction to zero and check what each model visits.',
    concepts: [
      concept('Group matching component signatures', 'An **archetype** describes an exact component type combination. A query for Position and Velocity matches both the exact pair and a group with those types plus Cargo. The storage may keep columns in bounded chunks, batches of rows with that combination. Adding Cargo can move an entity between groups. Code that remembers row numbers across this change can target the wrong entity.'),
      concept('Compare two storage strategies', 'A **sparse set** keeps the active IDs and their values packed together, with no gaps between them. A separate index tells you where to look. For example, sparse[11] = 2 means to check slot 2 for entity 11. Check that a slot is in range and that its dense ID matches the requested one. Removal can swap the last dense entry into the freed slot and repair its sparse index. A query can scan a small required set and look up the same IDs in other sets. Repeated lookups may cross memory regions.'),
      concept('Stage membership changes', 'During traversal, stage additions, removals and component-type changes into a command buffer. Commit at a named boundary so an iterator or job sees a stable view. Stable entity IDs can include a generation number that changes when a slot is recycled, so delayed handles cannot name the new occupant.'),
    ],
    examples: [{ title: 'Repair a sparse index after removal', text: 'Cargo’s dense ID column holds 4, 7 and 11. Removing 7 at slot 1 moves 11 from slot 2 to slot 1. Repair sparse[11] to 1 and clear sparse[7], then reduce the dense length to 2. Iteration order changed. A replay that consumes cargo by sorted entity ID must still impose that order.' }],
    questions: [
      exercise('An archetype already has Position, Velocity and Cargo on 100 workers. What changes if you write one existing Cargo value?', 'Only that value changes. Adding or removing the Cargo component type changes the signature and can move a row.'),
      exercise('A sparse set uses a slot from an old ID. What validation prevents it returning the swapped entity?', 'Check that the slot is within the dense range and that the dense ID, including its generation where supported, matches the requested ID.'),
    ],
    sources: [unity, bevy, memorial('ECS classes, structure and memory management')],
  }),
  practice({
    id: 'scenes-assets-and-plugins', title: 'Connect scenes, assets and plugins', minutes: 18,
    summary: 'Define the boundaries between parented views, reusable data and optional subsystems.',
    outcome: 'Specify a resource lifetime and plugin contract that can be tested headlessly.',
    prerequisites: ['archetypes-and-queries'],
    concepts: [
      concept('Follow the parent transform', 'A **scene graph** relates spatial objects by parenting. A worker and lantern form two nodes. The world coordinate frame defines its origin and positive directions. With aligned axes, the worker is 3 m right and 2 m up from the world origin. The lantern is 0.1 m right and 0.4 m up from the worker’s local origin. A transform maps coordinates between frames. In this translation-only example, adding offsets puts the lantern at (3.1, 2.4) m in the world. If the worker turns, first rotate the lantern offset with the worker. An entity store can keep authoritative worker positions while a scene graph represents the camera, lights and attached lanterns.'),
      concept('Cook authoring data for runtime use', 'The asset pipeline turns files used by creators into files the engine can load. For example, it can import a lantern model, check that the texture it depends on is present and build the packaged data the game reads. A manifest maps stable asset identifiers to versioned files. A level tool can write a prefab, a reusable template of components and defaults. Serialisation encodes data for a file or transfer. Save stable handles or values with a schema version, then resolve runtime resources on load.'),
      concept('Make plugin ownership visible', 'A plugin is an optional module registered through a known interface. In TypeScript, a plugin can declare what it reads, writes and needs, with start and dispose functions that own its resources. Register in dependency order, undo earlier starts after a failure, and stop in reverse order. Keep renderer and audio plugins optional in a headless run. Persist the data needed to reconstruct, excluding open handles and functions.'),
    ],
    examples: [{ title: 'Import one lantern', text: 'The worker stands at (3, 2) m and the lantern is offset by (0.1, 0.4) m. With aligned axes, the composed position is (3.1, 2.4) m. The same glTF asset can serve every worker. The runtime scene stores the asset handle and its transform, while save data needs the worker state and asset identity if the lantern varies by worker.' }],
    questions: [
      exercise('A mesh importer changes its output format. Which versions should an asset cache consider?', 'Include both source and importer/configuration versions, as well as output format where applicable. A source that stayed the same can need a rebuild after the importer changes.'),
      exercise('The rendering plugin cannot start. What do you test about the simulation plugin?', 'If the run requires rendering, verify that startup unwinds already-started plugins and releases their resources. For a headless run, verify that the simulation starts with no renderer dependency.'),
    ],
    sources: [gregory('§§1.7, 6.1–6.5, 7.1–7.2, 15.3–15.4'), gltf],
  }),
];
