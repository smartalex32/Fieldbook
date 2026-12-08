import { concept, exercise, practice, reading } from './lesson.js';
import { goap, graph, gregory, hex, memorial, navigation, tree, wfc } from './sources.js';

export const terrain = [
  reading({
    id: 'how-a-world-grows', title: 'How a colony map grows', minutes: 6,
    summary: 'Follow a habitat from a generated map to workers choosing where to go.',
    outcome: 'Explain why a plausible map also has to pass a gameplay check.',
    prerequisites: ['commands-and-events'],
    concepts: [
      concept('Draw a world with a few rules', 'The Reedbank caretaker needs shallow water, patches of reeds and paths to the depot. Generate the terrain using rules so a small description can produce many maps. For an incident report the same starting value can recreate the same layout.'),
      concept('Check what a worker can reach', 'An inviting patch across a channel may have no walkable route. A map rule that makes attractive banks has a different job from a route search. A worker also needs to choose an intention, such as returning with its bundle instead of visiting another patch. This unit follows those three jobs separately.'),
    ],
    sources: [gregory('§§5.7, 15.1–15.4, 17.2'), memorial('artificial intelligence and event triggers'), graph],
  }),
  practice({
    id: 'terrain-from-rules', title: 'Generate terrain from a seed', minutes: 22,
    summary: 'Build terrain from correlated samples or local rules and verify a global requirement.',
    outcome: 'Choose a generation rule and test reachability independently.',
    prerequisites: ['how-a-world-grows'], lab: 'generation',
    labPrompt: 'Use seed 14 and change smoothing from one pass to three. Compare the water count (9 to 7) and land reachable from the depot (40 to 42). Try seed 23 to see a case where the extra passes make no change.',
    concepts: [
      concept('Build correlated values from a seed', 'Value noise starts with a regular grid of points. The seed and a point’s coordinates determine the value stored there, so the same seed and coordinates give the same result. Interpolating neighbouring values makes nearby terrain similar. To add details, combine samples at several spatial scales with explicit weights. Thresholding the resulting height can make water or dry land. Version the generator and handle chunk boundaries by sampling shared world coordinates.'),
      concept('Apply a local rule in passes', 'A **cellular automaton** updates each tile from its own state and neighbouring states. Reedbank uses a bounded majority pass to smooth water and land, keeping the old state on a tie. The depot and starter beds stay dry and appear that way in the map read on every pass. Each other output reads the prior map. Updating in place makes a newly computed tile affect the next one in the same pass and changes the effective rule.'),
      concept('Propagate allowed neighbours', 'Wave Function Collapse (WFC) fills a map using rules about which edges can touch. For example, it can require the open end of a boardwalk to meet another boardwalk segment or dry land. Keep possible tile choices per cell, choose a constrained cell and assign a tile, then propagate removals to neighbours. If a cell has zero choices, the partial map is contradictory. A generator can retry with a limit or backtrack, and report when it fails. Matching local edges does not guarantee connectivity across the map.'),
      concept('Test a global invariant', 'Run a reachability search from the depot and check that at least one walkable harvest patch can be reached. Use a repair or a bounded retry if the map fails. Keep positive, disconnected and edge-seed fixtures. Reedbank explicitly installs two reachable starter beds. Other beds may be isolated.'),
    ],
    examples: [{ title: 'Propagate a small contradiction', text: 'A boardwalk may connect only to dry land at its east edge. A cell already assigned boardwalk has an east neighbour forced to water by the shoreline rule. Removing water leaves no possible tile. Record a contradiction and use the repair policy. A second valid tiled map could still place all reed patches on a different island.' }],
    questions: [
      exercise('A tile has six neighbours and three are water. What does the Reedbank smoothing rule do?', 'It keeps the tile’s previous classification on an exact tie, using the previous pass’s six neighbour values.'),
      exercise('Two adjacent chunks disagree on their shared edge for the same seed. What would you check first?', 'Verify both chunks sample the same world coordinates and generator version at the edge, and provide the same neighbour context to any smoothing pass. Local chunk coordinates can differ, and a chunk may omit halo tiles, the neighbouring samples just beyond its boundary.'),
    ],
    sources: [gregory('§5.7, random number generation'), wfc, graph],
  }),
  reading({
    id: 'maps-as-graphs', title: 'Turn a map into connections', minutes: 8,
    summary: 'Describe what can be reached using stops, allowed moves and their prices.',
    outcome: 'Read a path and its costs as a sequence of graph connections.',
    prerequisites: ['terrain-from-rules'],
    concepts: [
      concept('Name stops and connections', 'A graph records stops called nodes and allowed connections called edges. A walkable tile can be a node and a legal step can be an edge. A one-way plank can create an edge with no reverse. An edge’s cost expresses what using it consumes, such as time or energy.'),
      concept('Keep track of the border of exploration', 'The frontier contains places you have discovered and still need to inspect. A queue that takes the oldest entry first explores in layers when every edge costs the same. Remember each entry’s predecessor so you can reconstruct the route. If the frontier runs out before you find the destination, report no route.'),
    ],
    sources: [graph, memorial('steering and path-finding')],
  }),
  practice({
    id: 'hex-routes', title: 'Route across a hex map', minutes: 22,
    summary: 'Trace six connected directions and choose the search policy for uniform or weighted terrain.',
    outcome: 'Calculate axial distance and explain why a reachable route can be longer.',
    prerequisites: ['maps-as-graphs'], illustration: true, figureAfter: 'Use two coordinates for six directions', lab: 'route',
    labPrompt: 'Keep the goal at 26 and enable the blocked strip. Compare path length and visited cells with the open map, then try a goal on the strip.',
    concepts: [
      concept('Use two coordinates for six directions', 'Axial coordinates $(q,r)$ count two oblique grid axes in cells. One step adds a pair from $(1,0)$, $(1,-1)$, $(0,-1)$, $(-1,0)$, $(-1,1)$ and $(0,1)$. Treat the third coordinate as $-q-r$. Call the differences in the two coordinates $a$ and $b$, both in cells. Open-grid distance is $(|a|+|b|+|a+b|)/2$ steps. Obstacles and map boundaries can lengthen or block a route.'),
      concept('Find a path at the right cost', 'Breadth-first search (BFS) explores uniform-cost steps in increasing number of moves. Dijkstra’s algorithm uses a priority queue by accumulated cost for nonnegative weights. A* adds an estimate of the remaining cost, called a heuristic, to that priority. Hex distance times the minimum step cost is a lower bound for the six-neighbour graph when every edge moves one cell. Without that bound the first result may cost more than the optimum.'),
      concept('Separate route, following and avoidance', 'A navigation mesh represents connected walkable polygons. Route search chooses a way to the destination. Path following turns that route into short movement requests, such as heading toward the next waypoint. Local avoidance changes motion around other agents. Replan under policy when a door closes or progress stalls. With uniform grid steps and stable neighbour order, Reedbank’s breadth-first search selects a deterministic shortest route among ties.'),
    ],
    examples: [{ title: 'Estimate a route before searching', text: 'From (3, 3) to (5, 2), differences are (2, −1). The third difference is −1, and (2 + 1 + 1)/2 = 2 steps. With a minimum cost of 1.5 s per step, A* can use 3 s as a lower bound. Blocking both shortest step orders requires a detour if a route remains.' }],
    questions: [
      exercise('A 2-edge route costs 5 s per edge and a 3-edge route costs 2 s per edge. Which should a time-minimising search select?', 'The 3-edge route costs 6 s, compared with 10 s for the 2-edge route. Breadth-first search by edge count would prefer the slower route.'),
      exercise('A scout route legally crosses a door, but a cart cannot fit. What should change?', 'Use an agent-specific navigation representation or filter that respects clearance. Avoidance can steer around temporary obstacles but cannot make the cart fit through a permanently narrow door.'),
    ],
    sources: [hex, graph, navigation, memorial('steering and path-finding')],
  }),
  practice({
    id: 'choose-agent-actions', title: 'Choose and carry out an action', minutes: 22,
    summary: 'Compare mode switching, ordered trees, utility scoring and goal-based planning.',
    outcome: 'Trace one complete decision tree evaluation and choose a policy for a more complex agent.',
    prerequisites: ['hex-routes'], lab: 'colony',
    labPrompt: 'Advance one tick and read Worker 0’s selector trace. Step again to observe a harvest, then queue a visit and check which condition changes first.',
    concepts: [
      concept('Follow one explicit mode', 'A finite-state machine (FSM) holds a current mode and rules for transitions. A worker can switch from Search to Return when it has a bundle and from Return to Search once it deposits it. Draw the transitions and define priorities for multiple conditions. A large cross-product of modes can make state changes difficult to audit.'),
      concept('Run a tree in a declared order', 'A behaviour tree organises conditions and actions. A selector tries children in order and stops at the first success or running child. A sequence tries children in order and stops at the first failure or running child. A condition returns success or failure. A multi-tick action can return running and needs a policy for when the tree reevaluates or interrupts it. Reedbank makes one small action per tick and records which conditions were evaluated.'),
      concept('Score or plan when the choice grows', 'Utility AI scores possible actions on a common scale. For example, a worker with a nearly full load might score returning to the depot higher than gathering more. To avoid repeated switches when scores are close, require a new action to win by a margin (hysteresis) or give the current action time to finish. Goal-oriented action planning (GOAP) searches for a sequence whose action preconditions and effects satisfy a goal. A delivery plan can obtain a bundle, cross a bridge and deposit it. If the bridge closes, the planner needs a new state and a bounded search.'),
      concept('Schedule thinking and movement', 'Agents perceive state, choose an action, then execute through movement and resource rules. Keep expensive decisions on a budget such as every fourth tick with a stable phase per agent. Revalidate the selected action when applying it if another worker can claim the same stock. Low-level steering can continue every tick while higher-level planning runs less often.'),
    ],
    examples: [{ title: 'Trace a selector at a reed patch', text: 'Worker 0 has no visit order, no bundle and is standing on a patch with stock. Complete visit fails its destination check. Deposit bundle passes No visit order and fails Carrying a bundle. Harvest bundle passes No visit order, Cargo slot empty and Patch has stock. It succeeds. The selector skips movement, and the next worker sees the updated stock.' }],
    questions: [
      exercise('A utility score alternates between return at 0.61 and harvest at 0.60 as estimates vary. How do you reduce switching?', 'Require a margin for a switch or commit for a bounded time unless the action becomes invalid. Use explicit ties and log scores so the reason remains auditable.'),
      exercise('What difference matters between a behaviour-tree sequence and a GOAP plan after the map changes?', 'The sequence is authored in a fixed order and evaluates its children by its execution policy. A planner can search a different sequence if conditions or action costs changed, subject to its work budget.'),
    ],
    sources: [tree, goap, gregory('§§12.10, 16.6, 17.2'), memorial('NPC behaviour')],
  }),
];
