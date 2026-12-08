import { concept, exercise, practice, reading } from './lesson.js';
import { bevy, ggpo, gltf, gregory, headlessGodot, memorial, renderGraph, renderersGodot, stopwatch } from './sources.js';

export const performance = [
  reading({
    id: 'find-the-slow-stage', title: 'Where did the frame time go?', minutes: 6,
    summary: 'Find which stage is late before simplifying a simulation or its drawing.',
    outcome: 'Describe two separate timing tracks in a frame and recognise a long frame.',
    prerequisites: ['passes-and-visibility'],
    concepts: [
      concept('Find the timeline that missed', 'A central processing unit (CPU) can update workers and prepare drawing commands. A graphics processing unit (GPU) can draw a previous frame while the CPU prepares the next. Either can fall behind. A faster worker update may leave the visible frame rate unchanged when drawing is the limiting job.'),
      concept('Count long frames as well as the average', 'A 60 Hz display offers a new opportunity roughly every 16.7 ms. A single long frame can be distracting in an otherwise smooth minute. A small set of timing measurements with the same workload and settings helps identify the cause. Keep simulated estimates separate from observations of a device.'),
    ],
    sources: [gregory('§§2.3, 8.5, 10.8'), renderGraph],
  }),
  practice({
    id: 'measure-a-frame', title: 'Read CPU and GPU timings', minutes: 21,
    summary: 'Interpret stage costs and choose measurements that can support a performance claim.',
    outcome: 'Distinguish serial latency, overlapping throughput and a measured tick cost.',
    prerequisites: ['find-the-slow-stage'], lab: 'budgets',
    labPrompt: 'Move load from the CPU slider to the GPU slider and compare the longest synthetic sample and budget misses. Read the fixed 6 ms / 10 ms comparison.',
    concepts: [
      concept('Separate throughput from latency', 'Latency is the time for one item to travel from input to result. Throughput is how many results finish per unit time. A frame with successive central processing unit (CPU) and graphics processing unit (GPU) stages can take 6 ms + 10 ms = 16 ms even when CPU work on its successor overlaps the GPU. In an ideal steady pipeline the slower stage gives a 10 ms throughput period, before presentation waits, synchronisation, stalls and queue depth.'),
      concept('Collect stage and tail evidence', 'Use a clock that never runs backwards to measure sections of CPU work. Time one tick, a component query or preparing drawing commands by recording the clock at the beginning and end of that section. Use GPU timestamps or a GPU profiler for actual GPU completion. CPU time spent submitting work cannot tell you GPU execution time. Record median, high-percentile intervals and count of missed deadlines. Capture traces across warm runs, then use a fixed scene and input sequence to repeat a change.'),
      concept('Choose a metric that matches the claim', 'The budget lab generates hypothetical eight-frame costs. It compares stage and memory assumptions. The colony benchmark uses a device clock around a finite headless workload and reports a median of run-level mean milliseconds per tick. It includes simulation work and allocations in that runtime. Use a different capture for display pacing, input-to-display latency and shader cost.'),
    ],
    examples: [{ title: 'Read one slow sample alongside steady samples', text: 'At 60 Hz the budget is about 16.67 ms. Four samples at 12, 12, 12 and 24 ms average 15 ms, yet one sample exceeds the budget. Log the long sample with stage times and input context. A warmed median headless tick of 0.3 ms cannot explain where that 24 ms display frame went.' }],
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
    prerequisites: ['measure-a-frame', 'archetypes-and-queries'], lab: 'storage',
    labPrompt: 'Scale entity count from 128 to 512 at 25% matches. Compare visited records and sparse membership lookups. Predict which data each store would touch.',
    concepts: [
      concept('Move fewer bytes through a hot loop', 'Locality is the tendency to access nearby data or reuse recently accessed data. Packed numeric columns can help a movement loop when it reads position and velocity without inspecting art or dialogue fields. Object pools recycle slots to reduce allocation and collector pressure, with a cost in retained capacity. Clear references and increment generations when recycling handles. Native C++ and C# layouts and JavaScript typed arrays each need profiling in their actual runtime.'),
      concept('Use an index that suits the distribution', 'A uniform spatial grid maps positions to cell buckets. Query nearby buckets to reduce candidate work, and check boundary neighbours or swept extents. A dense cluster can put all objects in one bucket. A tree adapts better to some distributions but costs maintenance as objects move. Track candidate totals, peak bucket size and index update time.'),
      concept('Express dependencies and commit deterministically', 'A job is a schedulable piece of work. Read-only jobs can share a snapshot. Jobs that write overlapping components need an ordering or disjoint output regions. Store per-job changes and merge them in a stable order for replay. C# Entities provides a component-aware job ecosystem. A browser Worker has messaging and data transfer overhead, so reserve parallel work for suitably large tasks. Contiguous arithmetic can also benefit from single-instruction multiple-data (SIMD) execution when the compiler and platform support it.'),
    ],
    examples: [{ title: 'Budget candidate pairs before benchmarking', text: 'With 128 objects there are 128 × 127 / 2 = 8,128 unordered all-pairs tests. Eight noninteracting bins of 16 objects require 8 × 16 × 15 / 2 = 960 internal pairs. This synthetic count omits adjacent-bin checks and the index itself. If every object moves into one bin, the internal pair count returns to 8,128.' }],
    questions: [
      exercise('Why can splitting 100 entities into 100 jobs reduce performance?', 'Scheduling and synchronisation overhead may exceed the work per job, and the jobs may degrade locality. Compare chunks of work with the same correctness checks and actual target workload.'),
      exercise('Two workers running in separate jobs both spend the last bundle. How can the engine preserve stock?', 'Stage requests and resolve each patch’s claims in a designated owner or serial merge with stable tie-break order. Commit the resource and accepted cargo changes together.'),
    ],
    sources: [gregory('§§3.3–3.5, 4.3–4.11, 6.2, 16.7'), bevy, memorial('ECS memory pooling')],
  }),
  practice({
    id: 'memory-and-streaming', title: 'Stream within a memory budget', minutes: 19,
    summary: 'Account for transient peaks and preserve a consistent world when chunks enter or leave.',
    outcome: 'Specify a load, publish and eviction policy from a measured residency budget.',
    prerequisites: ['queries-jobs-and-locality'], lab: 'budgets',
    labPrompt: 'Raise resident chunks from 8 to 12 under the 64 MiB budget. Compare headroom while leaving CPU and GPU work controls unchanged.',
    concepts: [
      concept('Account for resident and temporary data', 'Resident data is what stays in memory so the engine can use it, such as the terrain chunks around the player. Count simulation buffers, render resources, cached assets and duplicates while uploading or decoding. A 6 MiB chunk uses 6 × 2²⁰ bytes in the example. A 6 MiB budget estimate that omits decoded staging can understate the loading peak. Track central processor (CPU) and graphics processor (GPU) memory separately where feasible.'),
      concept('Stream behind an explicit boundary', 'Streaming loads and evicts pieces of a world while it runs. Divide the map into chunks and request data ahead of the player, with a known placeholder or access restriction for chunks still loading. Validate dependencies, publish the chunk at a tick boundary and keep cross-chunk references resolvable. Read commands in a stable order. Asynchronous loading should not silently choose different authoritative results across runs.'),
      concept('Evict and recover deliberately', 'A cache can evict recently unused unpinned resources while preserving those used by live frames or simulation. Keep the resource alive until a fence, a signal from the graphics device, confirms that its work is complete. Bound request and decode queues. During pressure, reduce visual detail or delay optional assets before breaking an authoritative dependency. Test rapid movement across a boundary, failure, and returning to an evicted area.'),
    ],
    examples: [{ title: 'Budget the loading peak', text: 'Keep 16 MiB of baseline memory and eight chunks at 6 MiB each. Steady residency is 64 MiB. A ninth chunk held while replacing an old one reaches 70 MiB before any decode scratch. A 64 MiB cap needs eviction before adding the new committed chunk, smaller payloads or another explicit memory policy.' }],
    questions: [
      exercise('Six resident chunks cost 6 MiB each with a 16 MiB baseline. Can you stage two more chunks with 4 MiB of scratch under a 64 MiB cap?', 'No. The peak is 16 + 6 × 6 + 2 × 6 + 4 = 68 MiB. Staging one yields 62 MiB under these assumptions.'),
      exercise('Can a late visual texture request change which worker gets stock first?', 'Resource ownership should depend on deterministic simulation state and commands. Use a placeholder for the texture and commit gameplay-relevant data through a recorded simulation boundary.'),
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
    concepts: [
      concept('Recreate a run from its ingredients', 'If two caretakers see different stock, ask for their starting world, the orders they gave and the tick at which they first disagree. A recording of the screen can help locate a symptom. A small reproducible input record lets another person run and inspect it.'),
      concept('Check a fact that should always hold', 'In Reedbank, a bundle starts on a reed patch, then moves to a worker, then to storage. The total should stay the same. The equipment used to draw the world can change without changing that accounting rule.'),
    ],
    sources: [gregory('§§10.1–10.2, 10.5, 16.8'), memorial('Final Game Project')],
  }),
  practice({
    id: 'headless-evidence', title: 'Reproduce a failure without a renderer', minutes: 21,
    summary: 'Build headless fixtures that detect the first divergent tick and explain a resource invariant.',
    outcome: 'Design a release check that detects lost or duplicated state and reruns without drawing.',
    prerequisites: ['what-would-prove-it-works', 'snapshots-and-saves'], lab: 'colony',
    labPrompt: 'Run six ticks, capture a save, queue a visit and advance. Verify replay, restore the save and run a different command. Verify the new branch.',
    concepts: [
      concept('Run the same tick headlessly', 'A headless run updates the world without drawing it. You can find a stock-count error by running the same worker rules on a machine with no display. Pass a starting state and ordered commands, step exactly as the app does, capture outcomes, and run invariants after each tick. The core must accept the same numerical step and data contracts while display, input and clock adapters are absent. Godot’s headless mode is one engine example.'),
      concept('Find the first disagreement', 'An invariant is a property that should hold throughout the run. Reedbank checks patch stock plus carried stock plus stored bundles. Serialize state in a specified order, compare at checkpoints and bisect a reproducible divergence window. At the first mismatch, compare each system’s writes and event order. Use known basic results as well as implementation-to-implementation comparisons.'),
      concept('Exercise save and replay at awkward points', 'Test a pending command at save time, two commands in one tick, duplicate order, an unsupported save, unreachable targets and empty stocks. A render-only setting should leave all committed states equal. Replay a changed command too, so the test can fail when an input is absent. Maintain a versioned fixture alongside the format.'),
    ],
    examples: [{ title: 'Locate a conservation bug', text: 'Start with 12 bundles. After tick 7 inspect five on patches, two carried and six stored, totalling 13. Check tick 6, then the ordered events within tick 7. A deposit that increments stored without clearing cargo can explain the excess. Assert conservation and the exact destination state after the fix.' }],
    questions: [
      exercise('A replay only checks final stock. Could it miss a bug?', 'Yes. Different worker paths or a temporary double harvest that later cancels can give the same final stock. Compare state and events at earlier ticks as well as checking the invariant each tick.'),
      exercise('A headless replay passes on one runtime version. What does the result establish?', 'The fixture meets its checks under that runtime and version. Run the workload on other supported targets and compare authoritative data before making a portability claim.'),
    ],
    sources: [headlessGodot, gregory('§§2.3–2.5, 10.1–10.2, 10.5, 16.8'), ggpo],
  }),
  practice({
    id: 'portable-engine-boundaries', title: 'Move an engine across platforms', minutes: 19,
    summary: 'Choose adapters, capabilities and version contracts for several runtime environments.',
    outcome: 'Plan an engine boundary that can start, degrade and stop on different targets.',
    prerequisites: ['headless-evidence'],
    concepts: [
      concept('Keep platform adapters narrow', 'A web front end can use a browser animation callback and persistence adapter. A desktop front end may call a native clock and file picker. Both adapt the same commands and data model. Define units and formats at the boundaries, and avoid hiding platform mutable state in a simulation core. Separate safe fallbacks from capabilities the feature genuinely requires.'),
      concept('Specify extension and asset compatibility', 'A TypeScript interface can specify which data a plugin may read or write, which data format it understands and what functions the engine calls when it loads, updates or unloads the plugin. A native C++ binary boundary also needs consistent calling conventions, alignment and allocator ownership. C# packages can pin compatible component and system versions. Choose whether assets rebuild on change or require a migration. In Godot 4.6, renderer methods expose different features and fallbacks, so make platform tests check the path actually selected.'),
      concept('Build a matrix with behaviour checks', 'Version code, tools, assets and save/replay fixtures together where the formats depend on them. Difficulty can change resource yields or action costs, so record the exact difficulty configuration with the seed in an equivalent game engine. Reedbank has one fixed rule configuration. Check headless state, normal device flow, a low-capability renderer, interrupted asset load, device input and clean plugin shutdown. Review real target timings for the frame budget and numerical results from supported target runtimes.'),
    ],
    examples: [{ title: 'Deploy one colony three ways', text: 'A continuous integration (CI) process runs a seeded simulation with no renderer. A phone uses a simplified draw view and native touch/keyboard-compatible actions. A desktop uses a richer adapter. Replay the same visit log on the three paths and compare state, then measure graphics independently on the two hardware classes.' }],
    questions: [
      exercise('A device has no compute shader support. What governs whether it may still run?', 'Check whether the GPU work is cosmetic or part of the authoritative rules. Choose a tested equivalent or a reduced visual adapter for cosmetic work. For required simulation functionality, prove a fallback or report the missing capability.'),
      exercise('Why can a plugin with a compatible application programming interface (API) still invalidate a replay?', 'It can change update ordering, numerical rules or the data version while retaining its method signatures. Pin the behavioural version and run a replay fixture.'),
    ],
    sources: [headlessGodot, renderersGodot, gltf, gregory('§§2.1–2.2, 6.1, 7.2, 16.9')],
  }),
  practice({
    id: 'ship-the-colony', title: 'Review the Reedbank colony', minutes: 22,
    summary: 'Trace an engine run from a seeded world and queued intent to evidence a reviewer can repeat.',
    outcome: 'Produce a trace, a save/replay check and a carefully scoped performance comparison.',
    prerequisites: ['portable-engine-boundaries', 'choose-agent-actions'], lab: 'colony',
    labPrompt: 'Use seed 7 and queue an order. Step, save, continue and replay. Run the 240-tick benchmark and record the scope and device for the result.',
    concepts: [
      concept('Join the subsystem contracts', 'The Reedbank test fixture is a repeatable setup. It uses a seed to generate a small habitat of hexagonal tiles. Reuse the seed to start from the same habitat. Each 100 ms tick reads commands in order, runs the worker selector in ID order and emits stable events. Fixed graph moves carry bundles to the depot. The display projects the tile and worker state, while the same simulation functions can run in Node without React or a wall clock.'),
      concept('Build replayable and checkable evidence', 'Use seed 7, enqueue a visit for Worker 0 to tile 25 at tick 1, then run six ticks from the beginning. Compare a clean replay byte for byte with the save output. Capture a save with the command still pending and verify that continuing after loading reaches the same state. Repeat with tile 23 and observe the first changed worker position. Reject an unsupported version and prove stock is conserved.'),
      concept('Give performance a scope and boundary', 'The benchmark runs 240 ticks from a fresh colony per repetition, after one warm-up, then reports the median of three sample means for that device. Use 1 ms of mean headless tick cost as an illustrative exercise budget. Report a measured value and whether it is below that budget, with the runtime and seed. Compare the 6 ms central processing unit (CPU) and 10 ms graphics processing unit (GPU) estimates for serial and overlapping work separately. A headless mean does not establish a displayed frame rate or tail bound.'),
    ],
    examples: [{ title: 'Write the outcome as a reproducible record', text: 'Report the seed and exact queued command, the first changed tile, accepted event ID and resource totals. Report whether the canonical final states match and the result of the altered command. Add the rollback fixture from tick 3 with 5- and 6-tick delays and the count of one confirmed effect. Record a timed run separately so another device can repeat the workload with its own results.' }],
    questions: [
      exercise('A headless run averages 0.4 ms per tick. Does it meet the illustrative 1 ms headless budget?', 'Yes, the mean is below 1 ms for the measured run.'),
      exercise('A synthetic frame budget estimates a 17 ms GPU stage. Does it fit a 60 Hz frame period?', 'No. A 60 Hz period is about 16.67 ms. Check the estimate with device measurements before making a release decision.'),
      exercise('A spectator turns off the world projection. What should its engine comparison report?', 'Given the same seed and commands, authoritative state after each tick and the ordered events should agree. It can omit view-specific traces and rendering cost from the headless comparison.'),
    ],
    sources: [gregory('§§8.2, 10.8, 15.3, 16.8'), memorial('Final Game Project'), stopwatch],
  }),
];
