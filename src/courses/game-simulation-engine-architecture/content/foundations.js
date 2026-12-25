import { timingReadiness } from './assessments.js';
import { concept, exercise, practice, reading } from './lesson.js';
import { bevy, gltf, godotTime, gregory, memorial, time, unity } from './sources.js';

export const clocks = [
  reading({
    id: 'why-a-world-needs-a-clock', title: 'Why a world needs a clock', minutes: 6,
    summary: 'Follow a caretaker’s order from a button press to a worker moving across a wetland.',
    outcome: 'Identify the jobs that change a colony and the jobs that show it.',
    intuition: 'In a board game, nothing moves until someone takes a turn. You can look away for a minute and the pieces stay where they are. In a computer game the world keeps moving by itself, so the program must decide when its next small turn happens. It must also decide separately when to show a new picture.',
    figureAfter: 'Change the world, then show a view',
    conceptFigures: {
      'Keep a record that survives the picture': ['state-record'],
      'Make room for different engines': ['two-paces'],
    },
    concepts: [
      concept('Keep a record that survives the picture', 'At Reedbank, a worker carries one bundle of reeds to a depot. The count on the screen tells the caretaker what is stored.\n\nThe **simulation state** is the record that the rules read and change. It holds each worker’s tile, what each worker carries and what is left on each patch of reeds. Storing a bundle changes this record. It happens even if the screen is off.'),
      concept('Change the world, then show a view', 'A **tick** is one update of the world. A **frame** is one new picture. The two do not have to happen at the same time.\n\nA picture can show a worker halfway to the next tile while the record still says the earlier tile. Such drawing information is called **render state**. A screen can stop for a moment without turning the pause into an extra harvest.'),
      concept('Make room for different engines', 'An engine is a set of reusable parts for games and simulations. It updates a world, handles input and draws. A slow orchard planner may update a few times a second and show many pictures in between. A fast action game needs more frequent contact checks and quicker answers.\n\nBoth can use the same split. The rules of the world decide where a worker is. The display decides how to draw it.'),
    ],
    sources: [gregory('§§1.2–1.7, 8.1–8.3'), memorial('engine layout and loop')],
  }),
  practice({
    id: 'ticks-and-frames', title: 'Ticks and frames', minutes: 16,
    summary: 'Compare elapsed clock time, a fixed simulation step and the deadlines for drawing.',
    outcome: 'Choose a time policy for a simulation that receives irregular frames.',
    prerequisites: ['why-a-world-needs-a-clock'], knowledgeCheck: timingReadiness,
    intuition: 'Think of a wall clock that ticks once a second and of a friend who glances at it now and then. The clock does not tick faster because someone looks more often. A game needs the same calm: equal ticks for the world, even when the screen asks for pictures at uneven times.',
    figureAfter: 'Read the clock once per frame',
    conceptFigures: {
      'Give fixed updates one interval': ['gate-missed', 'ticks-per-frame'],
      'Distinguish rate from pacing': ['uneven-pacing'],
    },
    lab: 'timing',
    labPrompt: 'Every picture here takes 35 ms. Step through a few pictures and watch the time that is left over. Then set the picture time to 13 ms. Why do some pictures now run two ticks?',
    concepts: [
      concept('Read the clock once per frame', 'Suppose the screen asks for pictures at 0, 13 and 48 ms. The waits are 13 ms and 35 ms. With a **variable step**, the world moves forward by exactly the time that passed. A worker who walks at 1 m/s moves 13 mm and then 35 mm.\n\nThis looks fair, but the size of the step can change the result. After one long step a worker may already stand behind a gate, before any rule has checked for contact.'),
      concept('Give fixed updates one interval', 'With a **fixed step**, every tick covers the same simulated time. Ticks of 10 ms update the world 100 times in each simulated second.\n\nThe screen may show 60 pictures a second. This rate is written 60 Hz (hertz, times per second), and one picture then lasts about 16.7 ms. So one picture may need no tick, one tick or several. A program without a screen can run the same ticks from a script, as fast as it likes.'),
      concept('Distinguish rate from pacing', '**Frame pacing** is how evenly the pictures are spaced. Waits of 5 ms and 25 ms in turn give the same average as steady waits of 15 ms, but the movement looks uneven.\n\nWith vertical sync, a finished picture waits until the screen is ready for the next one. A picture that is finished too late has to wait for another turn. So look at single waits and at the longest ones, not only at the average.'),
    ],
    examples: [{ title: 'Count the steps over two callbacks', text: 'With a 10 ms fixed step, the first 13 ms buys one tick and leaves 3 ms. The next 35 ms combines with that 3 ms to buy three ticks and leave 8 ms. The simulation has advanced 40 ms across two frames and has 8 ms still available.' }],
    questions: [
      exercise('A 60 Hz display and 10 ms simulation both start with an empty time balance. Can every frame use one tick indefinitely?', 'One tick per frame spends about 600 ms of simulated time per real second. The balance would grow by about 400 ms per second. Some frames need two ticks.'),
      exercise('Compare two 20 ms frames with one 40 ms frame, starting each run from identical state. When can their fixed updates differ?', 'Both runs have time for four ticks of 10 ms. They differ if a limit drops ticks in the long frame, if an order falls into another tick, or if a rule reads something from outside, such as the wall clock. With the same four ticks and the same orders the worlds are equal, although the pictures come at other times.'),
    ],
    sources: [time, godotTime, gregory('§§8.1–8.5')],
  }),
  practice({
    id: 'clock-accumulator', title: 'Carry time between frames', minutes: 20,
    summary: 'Use a bounded accumulator and choose when to show, blend or predict a position.',
    outcome: 'Account for elapsed time and calculate an interpolated draw position.',
    prerequisites: ['ticks-and-frames'],
    intuition: 'If you save coins in a jar and buy a ticket whenever there is enough money, some coins are usually left. They count towards the next ticket. A game does the same with time. It saves the milliseconds that pass, buys whole ticks and keeps the rest.',
    figureAfter: 'Spend accumulated time',
    conceptFigures: {
      'Pick an overload policy': ['overload-spiral'],
      'Blend two known samples': ['blend-samples'],
      'Predict past the last sample': ['predict-overshoot'],
    },
    lab: 'timing',
    labPrompt: 'With pictures of 35 ms at normal speed, lower the limit from 5 ticks to 2. Compare the dropped time with the time that is left over. Then set the speed to paused and step again.',
    concepts: [
      concept('Spend accumulated time', 'An **accumulator** is a balance of time. Elapsed time goes in. Whenever the balance holds enough for a tick, one tick runs and its duration is taken out. The duration of a tick is called $h$ and the time that is left over is called $r$. Both use the same unit.\n\nMultiply the elapsed time by a speed factor before adding it. At half speed, 20 ms on the wall clock add 10 ms of simulated time. At speed zero nothing goes in and the world is paused. The rules inside a tick always see the same $h$.'),
      concept('Pick an overload policy', 'Sometimes a tick takes longer to compute than the time it simulates. Then catching up creates even more work. Limit the number of ticks for each picture, and decide what happens to the rest of the time.\n\nReedbank’s timing lab drops whole extra ticks and counts what was lost, so the world runs slower for a moment. A server that must not lose a tick can keep the debt instead, and then slow the session or stop with a clear message.'),
      concept('Blend two known samples', String.raw`The last two ticks give two known positions. **Interpolation** draws a place between them. The fraction is $\alpha=r/h$, which has no unit. The drawn position is $(1-\alpha)x_0+\alpha x_1$. Here $x_0$ is the earlier and $x_1$ the later position in metres.

The picture is therefore always a little behind the newest tick. If a worker is moved to a far place in one jump, the picture must jump too. Blending would draw the worker flying across the map.`),
      concept('Predict past the last sample', '**Extrapolation** guesses where something will be after its last known position. If the velocity is known, you can draw the worker a little farther along while you wait for the next update.\n\nSet a limit on how far ahead the guess may go. If the worker stops without warning, the picture has to be corrected in view of the player. Whatever you draw, contact checks and game rules must use the recorded positions.'),
    ],
    examples: [{ title: 'Account for a slow frame', text: 'Start with an empty balance. At normal speed, 35 ms buy three ticks of 10 ms. 5 ms are left, so the blend fraction is 0.5. The marker moves at 1 m/s from the origin. Its previous position is 0.020 m, its current position is 0.030 m and it is drawn at 0.025 m.\n\nWith a limit of two ticks, 20 ms are spent, 10 ms are dropped and 5 ms are still kept. The positions are then 0.010 m, 0.020 m and 0.015 m. If the 10 ms were kept instead, the balance would be 15 ms. That is more than one tick, so it could not be used as a fraction between the last two states.' }],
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
      exercise('A fully paused viewport needs to respond to menu navigation. Which clock should the menu use?', 'The clock of the screen. The menu still reacts to keys and is drawn in every new picture, while no time goes into the balance of the world. Moving through a menu changes nothing in the world.'),
    ],
    sources: [time, godotTime],
  }),
  practice({
    id: 'commands-and-events', title: 'Order commands and events', minutes: 16,
    summary: 'Assign intent to a tick and publish the outcomes that tick actually produced.',
    outcome: 'Trace a deterministic order for competing commands and cosmetic effects.',
    prerequisites: ['clock-accumulator'],
    intuition: 'In a café, orders are written on numbered slips. The cook works through the slips by number, no matter who shouted loudest. When a meal is ready, a bell rings, and waiter and guest each react in their own way. A game keeps the same two things apart: requests that wait for their turn, and reports of what has happened.',
    figureAfter: 'Queue intent for the next appropriate tick',
    conceptFigures: {
      'Emit outcomes once state is resolved': ['event-fans-out'],
      'Control hidden inputs': ['separate-dice'],
    },
    lab: 'queue',
    labPrompt: 'Step to tick 2, where two orders wait for worker 0. See which one counts. Then change the rule from order number to time of arrival, start again and compare. Which rule gives the same result on two computers?',
    concepts: [
      concept('Queue intent for the next appropriate tick', 'A **command** asks the rules to do something. A key press creates a request such as “worker 0, go to tile 25 at tick 4”. The request waits in a queue until its tick.\n\nBefore it is applied, check that the worker exists, the tile is on the map and the needed bundles are there. Apply the commands of one tick in a fixed order, for example by their **sequence number**. Then the result does not depend on which message arrived first.'),
      concept('Emit outcomes once state is resolved', 'An **event** reports something that did happen, for example that a worker stored a bundle. After the tick, the display can update the counter, a sound can play and a log can write a line. If a command was refused, the display can say so and the state stays as it was.\n\nGive every event a stable name. If a tick is run again later, the display can then see that this sound was already played. Reedbank builds the name from tick, kind, worker and tile, and for commands also from the sequence number. An extra command therefore does not rename an unrelated harvest.'),
      concept('Control hidden inputs', 'A **seed** is a start value for numbers that look random but can be repeated. The same generator, seed, order of inputs and number rules give the same result.\n\nA seed alone is not enough. If a splash on the screen takes a number from the same list as the harvest, the harvest changes. Give visual effects their own list. If a save is made in the middle of a run, store the state of the generator too.'),
    ],
    examples: [{ title: 'Resolve two visits in the same tick', text: 'Enqueue sequence 7 for tile 23 and sequence 4 for tile 25, both for worker 0 at tick 4. The queue applies 4, then 7, with the latest applied visit setting the current goal. Both requests can produce acceptance records. The worker then takes at most one step toward tile 23.' }],
    questions: [
      exercise('Two workers reach a patch with one bundle left. What makes a headless test repeatable?', 'Always ask the workers in the same order, for example by their number. Take the bundle away before the next worker is asked, so the second one finds nothing. Run the test twice from the same start. Check who got the bundle and that the total is right.'),
      exercise('Where should a splash’s random particle angle be drawn?', 'From a list of random numbers that belongs to the effects. If the splash used the world’s own list, the next harvest would change whenever a splash is shown.'),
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
    intuition: 'A library keeps one card for each book. The book may move to another shelf or get a new cover, but the card number stays. A sticky note on your own desk is not part of the catalogue. A game world also needs to know what is part of the shared record and what is only yours.',
    figureAfter: 'Follow an identity as its details change',
    conceptFigures: {
      'Ask who can change each fact': ['two-views-one-world'],
      'Name how the session changes mode': ['session-modes'],
    },
    concepts: [
      concept('Follow an identity as its details change', 'A worker moves and carries different things, and the caretaker still wants to select the same worker. So each worker gets an **identifier** (ID). This is a number or name in the data that stays the same as long as the worker exists.\n\nThe picture of a coat is different. Many workers can wear the same one, and it can be swapped without making a new worker.'),
      concept('Ask who can change each fact', 'The colony owns the number of stored bundles. Each view owns its own zoom. A file keeps what must survive a restart.\n\nFor every value, ask who is allowed to change it. This is the key question when a menu, a map and a second screen all show the same world.'),
      concept('Name how the session changes mode', 'The whole program is always in one mode. It may be loading, running or paused. When loading is finished, it can run. A pause keeps the world as it is. Leaving the world frees its memory.\n\nWrite down which changes of mode are allowed and who may ask for them. Then a click on “resume” cannot start a world that is not loaded.'),
    ],
    sources: [gregory('§§15.1–15.3, 16.2, 16.5'), memorial('engine layout and ECS')],
  }),
  practice({
    id: 'objects-and-components', title: 'Objects, components and systems', minutes: 17,
    summary: 'Choose a representation based on ownership, iteration and how workers acquire new abilities.',
    outcome: 'Compare an object model with a component query for the same gameplay rule.',
    prerequisites: ['what-belongs-in-a-world'],
    intuition: 'A toy brick set does not contain one finished piece for every possible car, house or crane. It contains small parts that you combine. A game can describe its workers, carts and depots in the same way: from small parts such as a position, a velocity or a container.',
    figureAfter: 'Separate identity, data and rules',
    conceptFigures: {
      'Start with records or objects': ['shared-parts'],
      'Design around the common access pattern': ['memory-layouts'],
    },
    lab: 'storage',
    labPrompt: 'There are 128 entities and a quarter of them can move. Compare how many are looked at with object records and with grouped columns. Then raise the share to 100%. What happens to the difference?',
    concepts: [
      concept('Start with records or objects', 'In **object-oriented programming** (OOP), one object holds a worker’s data and the actions that belong to it. A Worker object can store its position and cargo and offer an action called move.\n\nWith **composition**, an object is put together from reusable parts. A worker that carries things gets a container part. You do not need a new kind of worker for every combination. This is easy to follow when there are only a few objects with clear jobs.'),
      concept('Separate identity, data and rules', 'An **entity–component–system** (ECS) splits things differently. An **entity** is only an ID. A **component** is one piece of data that belongs to an ID, such as a position. A **system** is a rule that works on all entities with certain components.\n\nA movement system may read Velocity and write Position. It takes every entity that has both. A depot with Position and Stock has no Velocity, so the system skips it. The request for matching entities is called a **query**.'),
      concept('Design around the common access pattern', '**Data-oriented design** starts with a question. Which values are needed together, and how often? One layout stores a full record for each worker, with position and cargo side by side. Another stores one list with all positions and a second list with all cargo.\n\nThe processor loads memory in blocks. If a frequent loop reads only positions, a list of positions brings no unwanted cargo along. The layout alone does not say in which order things are processed or who owns the values.'),
    ],
    examples: [{ title: 'Specify one hot movement rule', text: 'In TypeScript, define a Position type with x and y in metres and a Velocity type with vx and vy in m/s. Object code can call move on each active Worker. Component code selects IDs with both Position and Velocity, then applies the same rule. In C#, Unity Entities can represent each as an IComponentData struct. In C++, contiguous vectors of scalars can model columns, with capacity and lifetimes owned by the store.' }],
    questions: [
      exercise('A depot gains Position and Stock. Which rule begins processing it if the movement query requires Position and Velocity?', 'Not the movement rule, because the depot has no Velocity. A rule that looks for Stock would find it.'),
      exercise('Why would you keep a simple array of Worker objects in a 3-worker prototype?', 'With three workers everything is easy to see and quick enough. Keep the rules and the picture apart from the start. Measure later, and change the way the data are stored only if there is much more to do.'),
    ],
    sources: [gregory('§§3.3, 16.2, 16.5'), memorial('data-oriented design and ECS'), bevy, unity],
  }),
  practice({
    id: 'archetypes-and-queries', title: 'Store and query components', minutes: 21,
    summary: 'Trace membership checks and structural changes in archetype and sparse-set stores.',
    outcome: 'Choose a storage strategy based on query frequency and membership changes.',
    prerequisites: ['objects-and-components'],
    intuition: 'You can sort tools by type into labelled drawers. Finding all screwdrivers is then quick, but a tool that gets a new use has to move to another drawer. Or you leave the tools where they are and keep a list of screwdrivers. The two common ways to store components work like this.',
    figureAfter: 'Compare two storage strategies',
    conceptFigures: {
      'Group matching component signatures': ['archetype-move'],
      'Compare two storage strategies': ['swap-removal'],
      'Stage membership changes': ['stale-handle'],
    },
    lab: 'storage', labOptions: { initialLayout: 'sparse' },
    labPrompt: 'Compare the look-ups of the sparse lists with the grouped columns. Then reduce the share of moving entities to 0%. Which layout still looks at every entity?',
    concepts: [
      concept('Group matching component signatures', 'An **archetype** is one exact combination of component types. All entities with the same combination are stored together, usually in batches called chunks. A query for Position and Velocity visits every group that has both, also a group that has Cargo as well.\n\nIf a worker gets Cargo for the first time, its row moves to another group. A row number that some code remembered may now belong to a different worker.'),
      concept('Compare two storage strategies', 'A **sparse set** keeps one short list for each component, without gaps. An index tells where each entity is. For example, sparse[11] = 2 means that entity 11 is in slot 2. Always check that the slot exists and that it holds the ID you asked for.\n\nWhen an entry is removed, the last entry moves into the gap and its index is corrected. To find entities with two components, go through the shorter list and look up each ID in the other one. Many such look-ups can jump around in memory.'),
      concept('Stage membership changes', 'Do not add or remove components while a loop is walking through the same lists. Write the changes into a **command buffer** and apply them at one agreed moment. Every loop then sees lists that do not change under it.\n\nWhen a place is used again, an old note could point at the new owner. Give each ID a second number, the generation, which grows each time the place is used again. A note with the old number is then refused.'),
    ],
    examples: [{ title: 'Repair a sparse index after removal', text: 'Cargo’s dense ID column holds 4, 7 and 11. Removing 7 at slot 1 moves 11 from slot 2 to slot 1. Repair sparse[11] to 1 and clear sparse[7], then reduce the dense length to 2. Iteration order changed. A replay that consumes cargo by sorted entity ID must still impose that order.' }],
    questions: [
      exercise('An archetype already has Position, Velocity and Cargo on 100 workers. What changes if you write one existing Cargo value?', 'Only this one value. The worker stays in its group, because it still has the same parts. Its row moves only if a part is added or taken away.'),
      exercise('A sparse set uses a slot from an old ID. What validation prevents it returning the swapped entity?', 'Check that the slot is still inside the short list and that the ID stored there is the one you asked for. If each ID also has a generation number, compare that too.'),
    ],
    sources: [unity, bevy, memorial('ECS classes, structure and memory management')],
  }),
  practice({
    id: 'scenes-assets-and-plugins', title: 'Connect scenes, assets and plugins', minutes: 18,
    summary: 'Define the boundaries between parented views, reusable data and optional subsystems.',
    outcome: 'Specify a resource lifetime and plugin contract that can be tested headlessly.',
    prerequisites: ['archetypes-and-queries'],
    intuition: 'When a passenger on a train walks two steps forward, nobody gives the position on the map of the country. “Two steps from the seat” is enough, and the train carries seat and passenger along. Game scenes use such chains all the time: a lantern hangs on a worker and the worker stands in the world.',
    figureAfter: 'Follow the parent transform',
    conceptFigures: {
      'Follow the parent transform': ['lantern-turn'],
      'Cook authoring data for runtime use': ['cook-asset'],
      'Make plugin ownership visible': ['start-and-undo'],
    },
    lab: 'scene',
    labPrompt: 'Step until the worker has turned. The lantern’s own offset stays the same, but its place in the world changes. Then switch off “Turn the offset too” and see what goes wrong.',
    concepts: [
      concept('Follow the parent transform', 'A **scene graph** connects things to a parent. The worker is the parent and the lantern is the child. A **transform** says how to get from the child’s own coordinates to those of its parent.\n\nThe worker is 3 m to the right and 2 m up from the origin of the world. The lantern is 0.1 m to the right and 0.4 m up from the worker. If nothing is turned, add the offsets. The lantern is at (3.1, 2.4) m.\n\nIf the worker turns, turn the offset first and then add it. The entity store can keep the true positions of the workers, while a scene graph holds the camera, the lights and the lanterns for drawing.'),
      concept('Cook authoring data for runtime use', 'People who make a game work with files that are easy to edit. The game needs files that are quick to load. The **asset pipeline** turns one into the other. It reads a lantern model, checks that its picture exists and packs both.\n\nA **manifest** is a list that connects stable names with file versions. A **prefab** is a template with ready components and default values. **Serialisation** turns data into a form that can be stored or sent. In a save, store the name of the lantern model and a version number, not its address in memory.'),
      concept('Make plugin ownership visible', 'A **plugin** is an optional part with a known interface. It states what it reads, what it writes and what it needs. It also has one function to start and one to clean up.\n\nStart plugins in the order in which they depend on each other. If one fails, stop the earlier ones. Always stop in reverse order. A run without a screen should work without the plugins for drawing and sound. Save only data from which they can be built again, not open files or functions.'),
    ],
    examples: [{ title: 'Import one lantern', text: 'The worker stands at (3, 2) m and the lantern is offset by (0.1, 0.4) m. With aligned axes, the composed position is (3.1, 2.4) m. The same lantern file (for example in the glTF format for 3-D models) can serve every worker. The scene stores which file is used and where the lantern hangs. A save needs the state of the worker, and the name of the lantern only if workers can have different ones.' }],
    questions: [
      exercise('A tool that imports 3-D shapes (meshes) changes its output format. Which versions should an asset cache consider?', 'The version of the original file, the version of the tool with its settings, and the version of the output format. Even if the original file is unchanged, it must be packed again after the tool has changed.'),
      exercise('The rendering plugin cannot start. What do you test about the simulation plugin?', 'If the run needs a picture, test that all plugins that already started are stopped again and give back what they use. For a run without a screen, test that the simulation starts although there is no drawing at all.'),
    ],
    sources: [gregory('§§1.7, 6.1–6.5, 7.1–7.2, 15.3–15.4'), gltf],
  }),
];
