import { concept, exercise, practice, reading } from './lesson.js';
import { bevy, ggpo, gltf, gregory, headlessGodot, memorial, renderGraph, renderersGodot, stopwatch } from './sources.js';

export const performance = [
  reading({
    id: 'find-the-slow-stage', title: 'Where did the frame time go?', minutes: 6,
    summary: 'Find which stage is late before simplifying a simulation or its drawing.',
    outcome: 'Describe two separate timing tracks in a frame and recognise a long frame.',
    prerequisites: ['passes-and-visibility'],
    intuition: 'In a small bakery one person kneads and another bakes. If the oven is the slow part, a faster kneader does not bring more bread to the counter. Before you make anything faster, find out who is waiting for whom.',
    figureAfter: 'Find the timeline that missed',
    conceptFigures: {
      'Count long frames as well as the average': ['one-long-frame'],
    },
    concepts: [
      concept('Find the timeline that missed', 'Two processors work on a picture. The **central processing unit** (CPU) moves the workers and prepares the drawing. The **graphics processing unit** (GPU) draws. While the CPU already works on the next picture, the GPU may still be drawing the last one.\n\nEach of them can be the slow one. If drawing takes longest, a faster update of the workers does not give more pictures.'),
      concept('Count long frames as well as the average', 'A screen with 60 Hz can show a new picture about every 16.7 ms. One long picture in a smooth minute is easy to notice, but it hardly changes the average.\n\nTo find the cause, measure a few pictures with the same scene and the same settings. Keep apart what you measured on a device and what you only estimated.'),
    ],
    sources: [gregory('§§2.3, 8.5, 10.8'), renderGraph],
  }),
  practice({
    id: 'measure-a-frame', title: 'Read CPU and GPU timings', minutes: 21,
    summary: 'Interpret stage costs and choose measurements that can support a performance claim.',
    outcome: 'Distinguish serial latency, overlapping throughput and a measured tick cost.',
    prerequisites: ['find-the-slow-stage'],
    intuition: 'A laundry has a washing machine and a dryer. One load needs an hour in the first and then an hour and a half in the second. How long does one load take? And how often is a load ready if both machines are always busy? These are two different questions with two different answers.',
    figureAfter: 'Separate throughput from latency',
    conceptFigures: {
      'Collect stage and tail evidence': ['submit-is-not-done', 'four-samples'],
    },
    lab: 'budgets',
    labPrompt: 'Raise the drawing load while the update load stays the same. When does the graphics chip (GPU) become the slower stage? Compare the longest picture with the average and count the missed deadlines.',
    concepts: [
      concept('Separate throughput from latency', '**Latency** is the time that one thing takes from start to end. **Throughput** is how many things are finished in a given time.\n\nA picture that needs 6 ms on the CPU and then 10 ms on the GPU takes 6 ms + 10 ms = 16 ms. But the two processors can work on different pictures at the same time. In the best case a new picture is ready every 10 ms, the time of the slower stage. Real frames can take longer, because one part may have to wait for another or for the screen.'),
      concept('Collect stage and tail evidence', 'To time a piece of work on the CPU, read a clock before and after it. Use a clock that never runs backwards.\n\nFor the GPU this does not work. The CPU only hands the work over, and the drawing happens later. Use GPU timestamps or a GPU profiler instead.\n\nWrite down the middle value, called the **median**, and also the slowest values and the number of missed deadlines. Let the program warm up first. Then use the same scene and the same input each time, so a second run can be compared with the first.'),
      concept('Choose a metric that matches the claim', 'The budget lab works with invented times for eight pictures. It shows how the parts play together, not how fast your device is.\n\nThe colony lab does measure your device. It runs a fixed number of ticks without drawing and reports the time per tick. This covers the rules of the world and the memory they use. It says nothing about the time between two pictures, the delay after a key press or the cost of a shader. Each of these needs its own measurement.'),
    ],
    examples: [{ title: 'Read one slow sample alongside steady samples', text: 'At 60 Hz there are about 16.67 ms for each picture. Four pictures take 12, 12, 12 and 24 ms. The average is 15 ms, and yet the last picture is late.\n\nNote the times of all stages for this one picture and what happened in it. A median of 0.3 ms for a tick without drawing cannot explain where the 24 ms went.' }],
    questions: [
      exercise('A CPU stage takes 9 ms and GPU execution takes 7 ms. How much serial stage work is required per frame?', 'The sequential total is 9 + 7 = 16 ms per frame.'),
      exercise('A 9 ms CPU stage and 7 ms GPU stage can overlap ideally across successive frames. What steady-state frame period does that model predict?', 'The slower stage sets the ideal period at 9 ms. This assumes separate work for successive frames and ignores contention and presentation delays.'),
      exercise('Two measurements use different draw resolutions. Can you attribute a faster frame to a change in entity–component–system (ECS) storage?', 'Keep resolution and other settings fixed or isolate the ECS scope. These measurements alone mix the layout change with altered pixel work.'),
    ],
    sources: [gregory('§§2.3, 10.1, 10.8'), renderGraph, stopwatch],
  }),
  practice({
    id: 'queries-jobs-and-locality', title: 'Schedule work around data', minutes: 22,
    summary: 'Reduce hot-loop work and preserve dependency order when using parallel jobs.',
    outcome: 'Propose a layout, spatial filter and job schedule with a measurable prediction.',
    prerequisites: ['measure-a-frame', 'archetypes-and-queries'],
    intuition: 'If you need ten things from the cellar, you go once with a list and not ten times. If two people go, they should not both take the last jar. A fast game program follows the same advice: fetch together what is used together, and share work only with clear rules.',
    figureAfter: 'Use an index that suits the distribution',
    conceptFigures: {
      'Move fewer bytes through a hot loop': ['pool-slots'],
      'Express dependencies and commit deterministically': ['job-lanes', 'merge-order'],
    },
    lab: 'buckets',
    labPrompt: 'The workers are spread out. Compare the pairs left by the grid with all pairs. Then raise the crowding to 100%. What is left of the advantage? Then try smaller squares. How many pairs do they still save?',
    concepts: [
      concept('Move fewer bytes through a hot loop', 'A **hot loop** is a piece of code that runs very often. It is faster if the data it needs lies close together in memory. This is called **locality**. A loop that moves workers needs positions and velocities, not the picture of a coat.\n\nAn **object pool** keeps finished objects and uses their places again. This saves the work of asking for memory and cleaning it up, but the places stay occupied. When a place is used again, clear the old contents and raise its generation number. How much this helps differs between C++, C# and JavaScript, so measure it.'),
      concept('Use an index that suits the distribution', 'To find workers that are near each other, you could compare every pair. A **uniform grid** divides the map into equal squares and lists who is in each. Then compare a worker only with others in the same square and in the squares beside it.\n\nIf all workers crowd into one square, the grid saves nothing. A tree that divides full areas again copes better with crowds, but it must be updated when things move. Count the pairs that are left, the fullest square and the time for updating.'),
      concept('Express dependencies and commit deterministically', 'A **job** is a piece of work that can run on another processor core. Jobs that only read can share the same data. Two jobs that write to the same place need an order, or each gets its own area. Collect the changes of all jobs and apply them in a fixed order. Then a replay gives the same result.\n\nStarting a job costs time, so very small jobs are not worth it. In a browser, a Worker also has to send its data back and forth. C# Entities is a system that knows which job reads and writes which component. Some processors can also do the same sum on several numbers at once (SIMD, single instruction, multiple data). This works well on tightly packed numbers.'),
    ],
    examples: [{ title: 'Budget candidate pairs before benchmarking', text: 'With 128 workers there are 128 × 127 / 2 = 8,128 pairs. Put them into eight groups of 16 that never meet. Then only 8 × 16 × 15 / 2 = 960 pairs are left inside the groups.\n\nThis count leaves out pairs in neighbouring squares and the work for the grid itself. If all workers move into one square, there are 8,128 pairs again.' }],
    questions: [
      exercise('Why can splitting 100 entities into 100 jobs reduce performance?', 'Starting a job and waiting for it also takes time. With only one entity in each job, this can take longer than the work itself. Give each job a larger group of entities, and measure with the number of workers that your game really has.'),
      exercise('Two workers running in separate jobs both spend the last bundle. How can the engine preserve stock?', 'Collect both requests first. Then let one place decide, always in the order of the worker numbers. Take the bundle from the patch and give it to the worker in the same step.'),
    ],
    sources: [gregory('§§3.3–3.5, 4.3–4.11, 6.2, 16.7'), bevy, memorial('ECS memory pooling')],
  }),
  practice({
    id: 'memory-and-streaming', title: 'Stream within a memory budget', minutes: 19,
    summary: 'Account for transient peaks and preserve a consistent world when chunks enter or leave.',
    outcome: 'Specify a load, publish and eviction policy from a measured residency budget.',
    prerequisites: ['queries-jobs-and-locality'],
    intuition: 'On a small kitchen table you cannot spread out the whole cookbook shelf. You take the book you need, and before the next one comes you put one back. If you fetch the new one first, the table must for a moment have room for both. A game with a large world has the same problem with its memory.',
    figureAfter: 'Account for resident and temporary data',
    conceptFigures: {
      'Stream behind an explicit boundary': ['load-ahead'],
      'Evict and recover deliberately': ['fence-evict'],
    },
    lab: 'streaming',
    labPrompt: 'Eight chunks are in memory, 64 MiB in total. Step until the next one is loaded. Compare dropping the old chunk first with swapping it later. Which order goes over the line? Then set 2 chunks ahead and 5 s for each chunk, and play the run. Where does a hole appear? The worker crosses a chunk in 4 s, so loading that takes longer falls behind.',
    concepts: [
      concept('Account for resident and temporary data', 'What stays in memory so the engine can use it is **resident**. This includes the parts of the map around the player, pictures, sounds and the state of the world. Memory is counted in **MiB** (mebibytes). One MiB is $2^{20}$ bytes, a little more than a million.\n\nAdd what is needed for a short time only. While a part is unpacked or copied to the GPU, it can exist twice. The highest point counts, not the usual level. If possible, count the memory of the CPU and of the GPU separately.'),
      concept('Stream behind an explicit boundary', '**Streaming** means loading and dropping parts of the world while the game runs. The map is divided into **chunks**. Ask for a chunk before the player gets there. While it is missing, show something simple or keep the player out.\n\nCheck a finished chunk and make it part of the world between two ticks, never in the middle of one. Loading times differ from run to run, but they must not change who gets which bundle.'),
      concept('Evict and recover deliberately', 'To **evict** something means to drop it from memory. Start with what has not been used for the longest time. Keep everything that is still in use.\n\nThe GPU may still be drawing with a picture after the CPU has finished with it. A **fence** is a signal from the GPU that its work is done. Wait for it before you use the memory again. If memory gets short, reduce details of the picture first and never the rules of the world. Test fast movement across a border, a failed load and a return to a dropped area.'),
    ],
    examples: [{ title: 'Budget the loading peak', text: 'The basic data take 16 MiB, and eight chunks take 6 MiB each. Together this is 64 MiB. If a ninth chunk is loaded before an old one is dropped, 70 MiB are needed for a moment, even without extra space for unpacking.\n\nWith a limit of 64 MiB, drop an old chunk first, make chunks smaller or choose another rule. Whatever you choose, write it down.' }],
    questions: [
      exercise('Six resident chunks cost 6 MiB each with a 16 MiB baseline. Can you stage two more chunks with 4 MiB of scratch under a 64 MiB cap?', 'No. The peak is 16 + 6 × 6 + 2 × 6 + 4 = 68 MiB. If you load only one more chunk, the peak is 62 MiB, and that fits.'),
      exercise('Can a late visual texture request change which worker gets stock first?', 'It should not. Who gets stock must follow only from the state of the world and the orders. Draw a simple stand-in until the real picture has been loaded. If loaded data matter for the rules, let them count from a fixed tick that is written down.'),
    ],
    sources: [gregory('§§6.2, 7.2, 10.9, 16.3–16.4'), renderGraph, gltf],
  }),
];

export const delivery = [
  reading({
    id: 'what-would-prove-it-works', title: 'What would prove the colony works?', minutes: 6,
    summary: 'Choose records that show the worker rules hold even when the screen and device change.',
    outcome: 'Describe evidence you could hand to someone checking a colony result.',
    prerequisites: ['memory-and-streaming', 'prediction-and-rollback'],
    intuition: 'A shop counts its till every evening. The money at the start plus the money that came in must equal the money in the till. The count does not show every mistake, but if it is wrong, something certainly happened. A game world has sums that must always be right, too.',
    figureAfter: 'Check a fact that should always hold',
    conceptFigures: {
      'Recreate a run from its ingredients': ['first-difference'],
    },
    concepts: [
      concept('Recreate a run from its ingredients', 'Two caretakers see different stocks. Ask three things: with which world did they begin, which orders did they give, and at which tick did the two runs first differ?\n\nA film of the screen shows that something is wrong. A short list of orders is more useful, because another person can run it again and look inside.'),
      concept('Check a fact that should always hold', 'In Reedbank every bundle is first on a reed patch, then on a worker and at last in the depot. None is lost and none appears from nothing. So the three numbers always have the same sum.\n\nThis is true on every device and with every way of drawing. If the sum is wrong after a tick, the mistake lies in the rules of this tick.'),
    ],
    sources: [gregory('§§10.1–10.2, 10.5, 16.8'), memorial('Final Game Project')],
  }),
  practice({
    id: 'headless-evidence', title: 'Reproduce a failure without a renderer', minutes: 21,
    summary: 'Build headless fixtures that detect the first divergent tick and explain a resource invariant.',
    outcome: 'Design a release check that detects lost or duplicated state and reruns without drawing.',
    prerequisites: ['what-would-prove-it-works', 'snapshots-and-saves'],
    intuition: 'A mechanic does not need to drive a car through the city to test its engine. It can run on a stand in the workshop, where every test begins in the same way. A game world can be tested like this as well, without a picture, sound or a player.',
    figureAfter: 'Find the first disagreement',
    conceptFigures: {
      'Find the first disagreement': ['extra-bundle'],
    },
    lab: 'colony',
    labPrompt: 'Advance six ticks and capture a save. Queue a visit, advance and verify the replay. Then restore the save, give another order and verify again. Do both branches pass?',
    concepts: [
      concept('Run the same tick headlessly', 'A **headless** run updates the world without drawing it. Give it a start state and a list of orders. Run the ticks exactly as the game does and check the world after each one.\n\nThis works only if the rules never ask for the screen, the keyboard or the clock on the wall. They get everything as numbers. Godot, for example, has a headless mode for this.'),
      concept('Find the first disagreement', 'An **invariant** is something that must be true at every tick. In Reedbank it is the number of bundles on patches, on workers and in the depot together.\n\nIf two runs differ at the end, look for the first tick at which they differ. **Bisecting** makes this quick. Check the middle, then the middle of the half that contains the fault, and so on. This works if the fault stays visible once it has happened. So compare the whole state, not one number. If a fault can cancel itself, check every tick instead. At the tick you find, compare what each rule wrote and in which order. Also compare with a small case that you worked out by hand. Two programs can agree and both be wrong.'),
      concept('Exercise save and replay at awkward points', 'Test the moments at which things go wrong easily. Save while an order is waiting. Give two orders in one tick, or the same order twice. Load a save with an unknown version. Send a worker to a place it cannot reach. Let the stock run out.\n\nSettings that only concern the picture must not change any state. Also replay with a changed order and check that the result differs. A test that can never fail proves nothing. Keep the test files together with the version of the format.'),
    ],
    examples: [{ title: 'Locate a conservation bug', text: 'A run starts with 12 bundles. After tick 7 there are five on patches, two on workers and six in the depot. This makes 13, so one is too many.\n\nCheck tick 6, and then the events of tick 7 in their order. A rule that adds a bundle to the depot and forgets to take it from the worker would explain it. After the repair, test the sum and also the exact numbers in each place.' }],
    questions: [
      exercise('A replay only checks final stock. Could it miss a bug?', 'Yes. Different worker paths or a temporary double harvest that later cancels can give the same final stock. Compare states and events at earlier ticks too, and check the total number of bundles at every tick.'),
      exercise('A headless replay passes on one runtime version. What does the result establish?', 'It shows that this test run passes on this one version. For other devices and versions you know nothing yet. Run the same orders there and compare the states of the world.'),
    ],
    sources: [headlessGodot, gregory('§§2.3–2.5, 10.1–10.2, 10.5, 16.8'), ggpo],
  }),
  practice({
    id: 'portable-engine-boundaries', title: 'Move an engine across platforms', minutes: 19,
    summary: 'Choose adapters, capabilities and version contracts for several runtime environments.',
    outcome: 'Plan an engine boundary that can start, degrade and stop on different targets.',
    prerequisites: ['headless-evidence'],
    intuition: 'A travel plug lets the same shaver work in many countries. The shaver does not change; only the small part between it and the wall does. A game that should run on a phone, a desktop computer and a test machine needs such small parts as well.',
    figureAfter: 'Keep platform adapters narrow',
    conceptFigures: {
      'Build a matrix with behaviour checks': ['order-of-adding'],
    },
    lab: 'startup',
    labPrompt: 'Start the engine on the desktop and step through the parts. Then let the drawing fail and compare the desktop with the test without a screen. Where may the engine go on, and in which order does it stop?',
    concepts: [
      concept('Keep platform adapters narrow', 'An **adapter** is the small part between the rules and one kind of machine. In a browser it asks for pictures and stores saves in the way browsers do. On a desktop it uses the system’s own clock and file window. Both pass on the same commands and the same data.\n\nAgree on units and formats at this border. Keep things that belong to one machine out of the rules. And note what may be replaced by something simpler and what the game cannot do without.'),
      concept('Specify extension and asset compatibility', 'A plugin needs a written agreement. It says which data it may read and write, which version of the data it knows and which of its functions the engine calls for start, update and stop. In TypeScript an interface can describe this.\n\nCompiled C++ parts must also agree on how functions are called, how data lies in memory and who frees it. In C#, packages can demand fixed versions. In Godot 4.6 the ways of drawing do not all offer the same effects. So check which one was really chosen on each device.'),
      concept('Build a matrix with behaviour checks', 'Make a table of devices and tests. On each device check the rules without a screen, normal play, weak graphics, an interrupted download, all input devices and a clean stop. Measure real times for the pictures, and compare the numbers the rules produce.\n\nPrograms, tools, assets and saved games belong together, so give them versions that match. If a level of difficulty changes the rules, store it with the seed. Reedbank has only one set of rules.'),
    ],
    examples: [{ title: 'Deploy one colony three ways', text: 'A test machine runs a colony from a seed without drawing. A phone uses a simpler picture and touch. A desktop computer uses the full picture.\n\nReplay the same list of visits on all three and compare the states. They must be equal. Then measure the drawing on the phone and on the desktop, each on its own.' }],
    questions: [
      exercise('A device has no compute shader support. What governs whether it may still run?', 'It depends on what the graphics chip works out there. If it is only something to look at, use a simpler picture. If the rules of the world need it, use another way that was tested to give the same result, or say clearly that the device cannot run the game.'),
      exercise('Why can a plugin with a compatible application programming interface (API) still invalidate a replay?', 'Its functions can keep their names and still do something else inside, for example update in another order or round differently. Write down the exact version of the plugin and test it with a stored replay.'),
    ],
    sources: [headlessGodot, renderersGodot, gltf, gregory('§§2.1–2.2, 6.1, 7.2, 16.9')],
  }),
  practice({
    id: 'ship-the-colony', title: 'Review the Reedbank colony', minutes: 22,
    summary: 'Trace an engine run from a seeded world and queued intent to evidence a reviewer can repeat.',
    outcome: 'Produce a trace, a save/replay check and a carefully scoped performance comparison.',
    prerequisites: ['portable-engine-boundaries', 'choose-agent-actions'],
    intuition: 'Before a new bridge opens, it is not enough that every beam was tested. Lorries are driven across it, someone measures how far it bends, and a report says exactly what was tested and what was not. This last lesson does the same for the colony.',
    figureAfter: 'Join the subsystem contracts',
    conceptFigures: {
      'Give performance a scope and boundary': ['mean-and-slowest'],
    },
    lab: 'colony',
    labPrompt: 'Use seed 7 and queue an order. Advance, capture a save, go on and verify the replay. Then measure 240 ticks and write down the value, your device and what was not measured.',
    concepts: [
      concept('Join the subsystem contracts', 'Reedbank joins all parts of the course. A seed creates a small marsh of six-sided tiles. In each tick of 100 ms, the engine reads the orders in sequence, lets each worker choose in the order of their IDs and reports events with fixed names.\n\nWorkers walk from tile to tile and carry bundles to the depot. The picture only reads the state. The same rules can run in Node, without a screen and without a clock.'),
      concept('Build replayable and checkable evidence', 'Start with seed 7. Order worker 0 to tile 25 at tick 1 and run six ticks. A replay from the beginning must give exactly the same saved text, letter by letter.\n\nSave once while the order is still waiting. After loading, the run must end in the same state. Then use tile 23 instead and find the first tick at which the worker is somewhere else. Check that an unknown version is refused and that no bundle is lost.'),
      concept('Give performance a scope and boundary', 'The test in the lab runs 240 ticks of a new colony. It warms up once, runs three times and reports the median of the three averages. As an exercise, take 1 ms per tick as the goal. Report the value, the seed and the program that ran it.\n\nSuch an average says nothing about the slowest single tick, and nothing about drawing. The estimate with 6 ms on the CPU and 10 ms on the GPU is a separate matter.'),
    ],
    examples: [{ title: 'Write the outcome as a reproducible record', text: 'Write down the seed, the exact order, the first tile that changed, the ID of the accepted visit and the number of bundles. Say whether the final states match and what the changed order did.\n\nAdd the test with the late stop at tick 3, with delays of 5 and 6 ticks and one stop effect in each case. Write the measured time in its own section. Another person can then run the same work and add their own result.' }],
    questions: [
      exercise('A headless run averages 0.4 ms per tick. Does it meet the illustrative 1 ms headless budget?', 'Yes, the mean is below 1 ms for the measured run.'),
      exercise('A synthetic frame budget estimates a 17 ms GPU stage. Does it fit a 60 Hz frame period?', 'No. A 60 Hz period is about 16.67 ms. Check the estimate with device measurements before making a release decision.'),
      exercise('A spectator turns off the world projection. What should its engine comparison report?', 'With the same seed and the same orders, the state after every tick and the list of events must be equal. The picture and the time for drawing it do not belong in this comparison.'),
    ],
    sources: [gregory('§§8.2, 10.8, 15.3, 16.8'), memorial('Final Game Project'), stopwatch],
  }),
];
