import { concept, exercise, practice, reading } from './lesson.js';
import { goap, graph, gregory, hex, memorial, navigation, tree, wfc } from './sources.js';

export const terrain = [
  reading({
    id: 'how-a-world-grows', title: 'How a colony map grows', minutes: 6,
    summary: 'Follow a habitat from a generated map to workers choosing where to go.',
    outcome: 'Explain why a plausible map also has to pass a gameplay check.',
    prerequisites: ['commands-and-events'],
    intuition: 'A knitting pattern is a short text, but anyone who follows it gets the same large pullover. A game can store a landscape in the same way. It keeps a few rules and a starting number instead of every single tile.',
    figureAfter: 'Draw a world with a few rules',
    conceptFigures: {
      'Check what a worker can reach': ['cut-off-bed'],
    },
    concepts: [
      concept('Draw a world with a few rules', 'The caretaker needs a marsh with shallow water, reeds and dry ways to the depot. Instead of drawing every map by hand, the program makes it from rules and a starting number, the **seed**.\n\nAnother number gives another map. The same number with the same rules gives the same map again. This helps when someone reports a problem, because the number is enough to see the same place.'),
      concept('Check what a worker can reach', 'A reed bed behind a channel may look inviting, and yet no worker can walk there. A rule that makes pretty shores does not know anything about ways.\n\nSo there are three separate jobs. One makes the map. One finds ways across it. One decides what a worker wants to do next, for example bring a bundle home before looking for more reeds. The next lessons take them one at a time.'),
    ],
    sources: [gregory('§§5.7, 15.1–15.4, 17.2'), memorial('artificial intelligence and event triggers'), graph],
  }),
  practice({
    id: 'terrain-from-rules', title: 'Generate terrain from a seed', minutes: 22,
    summary: 'Build terrain from correlated samples or local rules and verify a global requirement.',
    outcome: 'Choose a generation rule and test reachability independently.',
    prerequisites: ['how-a-world-grows'],
    intuition: 'Shake a box of black and white marbles and pour them out. The colours lie in a wild mix. Now let every marble take the colour that most of its neighbours have. After one or two rounds you see patches, as if someone had drawn lakes and land. A game can make terrain just like this.',
    figureAfter: 'Apply a local rule in passes',
    conceptFigures: {
      'Build correlated values from a seed': ['lattice-heights'],
      'Apply a local rule in passes': ['six-votes'],
      'Propagate allowed neighbours': ['edge-pieces'],
      'Test a global invariant': ['reach-fill'],
    },
    lab: 'generation',
    labPrompt: 'Use seed 14 and go from one pass to three. The water falls from 9 tiles to 7, and the land within reach of the depot grows from 40 to 42 tiles. Which tiles changed? Then try seed 23, where more passes change nothing.',
    concepts: [
      concept('Build correlated values from a seed', 'In a real landscape, neighbouring places have similar heights. **Value noise** imitates this. Put a random value on every third or tenth tile, worked out from the seed and the position of the tile. Then fill the tiles in between with values that lead smoothly from one to the next.\n\nFor more detail, add a second and a third layer with closer points and smaller values. Everything below a chosen height becomes water.\n\nIf a map is built in parts, use positions in the whole world and not in the part. Otherwise the edges do not match. Also store the version of the rules together with the seed.'),
      concept('Apply a local rule in passes', 'A **cellular automaton** gives every tile a new state that depends on its own state and on its neighbours. Reedbank asks the six neighbours. If more than half are water, the tile becomes water. If fewer than half are water, it becomes land. On a tie it stays as it was. The depot and the two first reed beds always stay dry.\n\nOne round over all tiles is a **pass**. Every tile must read the map from before the pass. If you overwrite tiles while you go, later tiles see a mixture of old and new, and the result depends on the direction in which you walk through the map.'),
      concept('Propagate allowed neighbours', '**Wave Function Collapse** (WFC) fills a map with pieces that must fit together. The open end of a boardwalk, for example, needs another boardwalk or dry land beside it.\n\nAt first every tile may still be any piece. Choose a tile with few possible pieces and fix one. Then remove from its neighbours what no longer fits, and go on from there. If a tile has no piece left, the map has a contradiction. The program can go back or start again, but only a limited number of times. Even a map in which all edges fit can have places that nobody can reach.'),
      concept('Test a global invariant', 'Some demands concern the whole map. At least one reed bed must be within reach of the depot, for example. No rule about neighbours can promise this. Check it with a search that starts at the depot and spreads over all dry tiles.\n\nIf the map fails, repair it or make a new one, with a limit on the number of tries. Reedbank places two reed beds beside the depot, so these two can always be reached. Other beds may be cut off.'),
    ],
    examples: [{ title: 'Propagate a small contradiction', text: 'A boardwalk may only have dry land at its east end. Beside it, the rule for the shore demands water. The tile has two demands, and no piece meets both. The list of possible pieces is empty. This is a contradiction, so the program goes back or starts again.\n\nAnother map may fit everywhere and still place all reed beds on an island. Fitting edges and reachable beds are two different checks.' }],
    questions: [
      exercise('A tile has six neighbours and three are water. What does the Reedbank smoothing rule do?', 'Three of six is a tie, so the tile stays what it was. The rule looks at the neighbours as they were before this pass.'),
      exercise('Two neighbouring parts of a map are made separately from the same seed, and they do not fit at their shared edge. What would you check first?', 'Check that both parts use the same version of the program and count tiles in the same way across the whole map. Then look at the smoothing. A tile at the edge asks its neighbours, and some of them lie in the other part. Both parts need these tiles too, or they come to different results.'),
    ],
    sources: [gregory('§5.7, random number generation'), wfc, graph],
  }),
  reading({
    id: 'maps-as-graphs', title: 'Turn a map into connections', minutes: 8,
    summary: 'Describe what can be reached using stops, allowed moves and their prices.',
    outcome: 'Read a path and its costs as a sequence of graph connections.',
    prerequisites: ['terrain-from-rules'],
    intuition: 'A plan of an underground railway does not show streets or real distances. It shows stations and lines between them, and that is all you need to find your way. A game also turns its map into stations and lines before it looks for a way.',
    figureAfter: 'Name stops and connections',
    conceptFigures: {
      'Keep track of the border of exploration': ['frontier-rings'],
    },
    concepts: [
      concept('Name stops and connections', 'A **graph** consists of stops, called **nodes**, and connections, called **edges**. On a tile map, each dry tile is a node and each allowed step is an edge. A plank that can only be used in one direction is an edge without a way back.\n\nAn edge can have a **cost**. This is what you pay for using it, for example time or energy. Mud costs more seconds than a path.'),
      concept('Keep track of the border of exploration', 'To search a graph, keep a list of stops that you have found but not yet looked at. This list is the **frontier**. Take the oldest stop from it, look at its neighbours and add those that are new.\n\nIf every step costs the same, the search spreads in rings. For every stop, note where you came from. When you reach the goal, follow these notes backwards and you have the way. If the frontier is empty before you find the goal, there is no way.'),
    ],
    sources: [graph, memorial('steering and path-finding')],
  }),
  practice({
    id: 'hex-routes', title: 'Route across a hex map', minutes: 22,
    summary: 'Trace six connected directions and choose the search policy for uniform or weighted terrain.',
    outcome: 'Calculate axial distance and explain why a reachable route can be longer.',
    prerequisites: ['maps-as-graphs'],
    intuition: 'On a chessboard a king can step in eight directions, and the diagonal steps are longer than the others. On a honeycomb there are six directions, and all steps have the same length. That is one reason why many games use tiles with six sides.',
    figureAfter: 'Use two coordinates for six directions',
    conceptFigures: {
      'Find a path at the right cost': ['cheap-route', 'search-effort'],
      'Separate route, following and avoidance': ['route-and-avoid'],
    },
    lab: 'route',
    labPrompt: 'Keep the goal at (5, 3) and compare the two searches on the open map. Then block the strip. How much longer does the way become, and how many more tiles does each search look at? Last, try a goal on the strip.',
    concepts: [
      concept('Use two coordinates for six directions', 'A tile on a hex map gets two numbers, $q$ and $r$, called **axial coordinates**. Each of the six steps adds one of these pairs: $(1,0)$, $(1,-1)$, $(0,-1)$, $(-1,0)$, $(-1,1)$ or $(0,1)$.\n\nTo find the distance between two tiles, take the difference $a$ of the $q$ values and the difference $b$ of the $r$ values, both in tiles. On an open map the distance is $(|a|+|b|+|a+b|)/2$ steps. The bars mean: ignore a minus sign. Water and the edge of the map can make the real way longer or block it.'),
      concept('Find a path at the right cost', String.raw`**Breadth-first search** (BFS) is the search in rings from the last lesson. It finds the way with the fewest steps. If steps have different costs, use **Dijkstra’s algorithm**. It always continues from the stop that is cheapest to reach so far. Costs must not be negative.

**A\*** (say “A star”) also adds a guess of the cost that is still to come, called a **heuristic**. So it looks towards the goal first. On this map, the open distance times the lowest cost of one step is a safe guess, because it is never too high. With a guess that is too high, the first way found may not be the cheapest.`),
      concept('Separate route, following and avoidance', 'In a world without tiles, a **navigation mesh** takes their place. It is a net of flat areas on which one can walk. Finding the way across it is the first job.\n\nThe second job is **path following**. It turns the way into small movements towards the next point. The third is **local avoidance**: step aside for someone who is in the way. Plan a new route only when it is needed, for example when a door closes or a worker is stuck.\n\nReedbank uses breadth-first search and always asks the neighbours in the same order. If two ways are equally short, every run picks the same one.'),
    ],
    examples: [{ title: 'Estimate a route before searching', text: 'Go from (3, 3) to (5, 2). The differences are 2 and −1, and their sum is 1. So the distance is (2 + 1 + 1)/2 = 2 steps.\n\nIf the cheapest step takes 1.5 s, the way takes at least 3 s. A* can use this number as its guess. There are two ways with two steps. If both are blocked, the worker needs a detour, if there is a way at all.' }],
    questions: [
      exercise('A 2-edge route costs 5 s per edge and a 3-edge route costs 2 s per edge. Which should a time-minimising search select?', 'The route with three edges, because it takes 6 s and the other takes 10 s. A search that only counts edges would choose the slower one.'),
      exercise('A scout route legally crosses a door, but a cart cannot fit. What should change?', 'The search for the cart must leave out ways that are too narrow for it, so a cart needs its own map of ways or its own rule for doors. Stepping aside helps only with things that move away again. It does not make a door wider.'),
    ],
    sources: [hex, graph, navigation, memorial('steering and path-finding')],
  }),
  practice({
    id: 'choose-agent-actions', title: 'Choose and carry out an action', minutes: 22,
    summary: 'Compare mode switching, ordered trees, utility scoring and goal-based planning.',
    outcome: 'Trace one complete decision tree evaluation and choose a policy for a more complex agent.',
    prerequisites: ['hex-routes'],
    intuition: 'In the morning you may follow a fixed list: if it rains, take an umbrella; otherwise, if it is cold, take a coat; otherwise just go. You take the first line that fits. A worker in a game can choose its next action in the same way.',
    figureAfter: 'Run a tree in a declared order',
    conceptFigures: {
      'Follow one explicit mode': ['two-modes'],
      'Score or plan when the choice grows': ['score-margin'],
      'Schedule thinking and movement': ['thinking-turns'],
    },
    lab: 'colony',
    labPrompt: 'Advance one tick and read the list of checks for worker 0. Advance again and watch a harvest. Then queue a visit and advance once more. Which check has a different result now?',
    concepts: [
      concept('Follow one explicit mode', 'A **finite-state machine** (FSM) is always in exactly one mode. Rules say when it changes. A worker in the mode Search goes to Return when it has a bundle. After storing the bundle, it goes back to Search.\n\nDraw the modes and the arrows between them, and decide which rule wins if two apply. With many modes the number of arrows grows fast and the picture is hard to check.'),
      concept('Run a tree in a declared order', 'A **behaviour tree** orders checks and actions. A **sequence** goes through its parts and stops at the first one that fails. A **selector** tries its parts and stops at the first one that succeeds. So a selector means “or else” and a sequence means “and then”.\n\nAn action that needs several ticks can report that it is still **running**. Then you need a rule for when the tree may interrupt it. In Reedbank each worker does one small action in each tick and notes which checks were made.'),
      concept('Score or plan when the choice grows', '**Utility AI** gives every possible action a score on one common scale and takes the highest. If two scores are close, the worker might change its mind in every tick. So a new action must win by a margin, or the current one may continue for a fixed time.\n\n**Goal-oriented action planning** (GOAP) searches for a list of actions that leads to a goal. Every action has conditions and effects. To deliver reeds: get a bundle, cross the bridge, store it. If the bridge closes, the planner looks for another list. Limit the time this may take.'),
      concept('Schedule thinking and movement', 'A worker looks at the world, chooses an action and carries it out by the rules for movement and stock. Choosing can be expensive. Let each worker think only every fourth tick, for example, and give each its own turn. Walking goes on in every tick.\n\nCheck a decision again just before it is carried out. Another worker may have taken the last bundle in the meantime.'),
    ],
    examples: [{ title: 'Trace a selector at a reed patch', text: 'Worker 0 has no order for a visit, carries nothing and stands on a patch with reeds. The selector starts at the top. “Complete visit” fails at its check for a goal. “Deposit bundle” passes the check “No visit order” and fails at “Carrying a bundle”.\n\n“Harvest bundle” passes “No visit order”, “Cargo slot empty” and “Patch has stock”, and succeeds. The selector stops here and does not try to move. The next worker already sees the lower stock.' }],
    questions: [
      exercise('A utility score alternates between return at 0.61 and harvest at 0.60 as estimates vary. How do you reduce switching?', 'Change only if the other score is better by a clear margin, or stay with a choice for a fixed time while it is still possible. Decide what happens when two scores are equal. Write the scores down, so that you can see later why the worker changed its mind.'),
      exercise('What difference matters between a behaviour-tree sequence and a GOAP plan after the map changes?', 'The steps of a sequence were put in order by a person, and this order stays the same. A GOAP planner searches for the steps itself. After the map has changed it can find other steps, if it has enough time to search.'),
    ],
    sources: [tree, goap, gregory('§§12.10, 16.6, 17.2'), memorial('NPC behaviour')],
  }),
];
