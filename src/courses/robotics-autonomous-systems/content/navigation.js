import { clearRoute } from './introductions.js';
import { lesson } from './lesson.js';
import { sources } from './sources.js';

export const navigation = [
  clearRoute,
  lesson({
    id: 'slam', title: 'Simultaneous localization and mapping',
    summary: 'Build a map and estimate the robot’s path together. Check the evidence that the robot has returned to a place it visited before.',
    outcome: 'Read a small pose graph and explain the effect and risk of adding a loop-closure edge.',
    prerequisites: ['what-makes-a-route-passable', 'occupancy-mapping', 'localization'],
    intuition: 'You sketch a map while walking round an unfamiliar block. When you reach your own front door again, your sketch shows it in the wrong place. Now you know that the sketch has bent somewhere, and you can correct the whole walk.',
    conceptFigures: {
      'Joint estimation connects the unknowns': 'known-unknown',
      'Audit association and map consistency': ['loop-adjust', 'false-closure'],
    },
    lab: 'loop-closure',
    labPrompt: 'Look at the gap the drift leaves at the start corner. Tie the last pose to the start and compare the two errors below. Then tie the far corner instead, as if the robot had mistaken it for the start.',
    labModelNote: 'The drift is a small turn at every step. The lab trusts each match completely and shares the leftover error equally between the steps. Real software gives more of the correction to the measurements it trusts least, and it can reject a bad match.',
    concepts: [
      ['Joint estimation connects the unknowns', 'A robot needs a map to find its position, and it needs its position to draw a map. Simultaneous localization and mapping (SLAM) estimates robot poses and environmental structure when neither is fully known.\n\nPose estimates tell the system where to place observations. Previously observed structure can in turn constrain a new pose. Pure occupancy mapping with known poses and localization against a fixed map each hold one side of that problem fixed.'],
      ['Read the pose graph', 'A **pose graph** is a set of dots joined by lines. Each dot is a pose the robot had. Each line, or edge, is a measurement of how two poses relate. Odometry connects consecutive poses.\n\nScan matching can estimate a relative transform from overlap in sensed geometry. Loop closure adds an edge between separated visits when there is evidence they see the same place.\n\nAn optimiser adjusts poses while trying to satisfy the measured relationships, and gives precise measurements more weight. What is left over after fitting is called a **residual**. A reference pose or equivalent prior fixes the otherwise arbitrary global origin and orientation.'],
      ['Audit association and map consistency', 'A repeated line of rows can make different locations look alike. A false loop closure means treating two different places as one. That can pull walls or landmarks out of place on the map.\n\nCompare possible matches against independent geometry and check the differences between observations and their predictions after the fit. Different error sources and correlations can make a low residual misleading.\n\nRebuild or reproject affected map observations when changing their source poses. Keep the continuous local odometry separate from corrected global localization.'],
    ],
    figureAfter: 'Read the pose graph',
    example: ['A loop with an accumulated gap', 'A toy 1-D loop contains signed increments +4.10, +3.00 and −6.80 m. Their sum is +0.30 m, so a trusted zero-return constraint finds a closure residual. If all three increments have equal independent error variance and the closure is exact, the minimum sum of squared adjustments subtracts 0.10 m from each signed increment, giving +4.00, +2.90 and −6.90 m. A real survey uses finite closure uncertainty and rotations.'],
    practice: ['Two distant boardwalk segments contain identical signs. What additional evidence would help accept a proposed closure?', 'Compare independent geometry of the surrounding scene, such as the order and distances of nearby junctions or a unique surveyed marker. Check that the relative transform and pose-graph residuals are plausible and keep ambiguous candidates separate until resolved.'],
    check: ['What does a loop-closure edge represent?', ['A constraint relating poses from revisits to the same place', 'A reset of the underlying wheel ticks', 'A new actuator target for each earlier pose'], 0, 'The estimated relationship adds information to the graph; optimisation can adjust the historical trajectory without changing the original measurements.'],
    sources: [sources.mobile, sources.locomotion, sources.rep105],
  }),
  lesson({
    id: 'configuration-space', title: 'Configuration space and clearance',
    summary: 'Plan a path for the whole robot and see what a map made of cells can miss about clearance.',
    outcome: 'Translate footprint overlap into an obstacle test for a candidate centre or arm configuration.',
    prerequisites: ['degrees-of-freedom', 'occupancy-mapping'],
    intuition: 'A rover’s centreline fits between two planters on a map. Its wheels or arm can still hit a planter if the planner checks only that line.',
    conceptFigures: {
      'Make each configuration describe the whole robot': 'arm-configuration-space',
      'Inflate for a simple base footprint': ['inflate-disc', 'gate-clearance'],
      'Check edges as well as states': 'swept-edge',
    },
    lab: 'survey-route', labOptions: { view: 'clearance' },
    labPrompt: 'At a margin of 0 cells the grid finds the 8-move route. Set the rover radius to 0.26 m and compare the two pictures. Then set the margin to 1 cell. Which picture tells you whether a rover of 0.20 m fits?',
    labModelNote: 'The grid margin grows the barrier by whole cells, sideways and up and down. Neither picture checks height, turning or stopping.',
    concepts: [
      ['Make each configuration describe the whole robot', 'Configuration space (C-space) is a map of robot settings instead of places. Each point in it is one complete arrangement of the robot.\n\nFor a planar base with an orientation-dependent footprint use x, y and heading. For a fixed-base two-joint arm use the two angles. A C-space obstacle is a set of configurations in which some geometry of the robot intersects an obstacle or violates a geometric limit. One workspace obstacle can eliminate many arm configurations.'],
      ['Inflate for a simple base footprint', 'Instead of moving a round robot past walls, you can shrink it to a dot and make every wall thicker by the robot’s radius. The answer is the same and the check is easier. For a disc-shaped robot moving by translation, a centre point is blocked if its distance to the occupied set is at most the robot radius. Distance is zero inside the occupied set, including deep within a solid obstacle. This is obstacle inflation by the footprint.\n\nA rectangular robot can fit in one heading and collide in another, so a single conservative disc may discard usable space. An additional margin can represent modelling or localization tolerance when its meaning is stated.'],
      ['Check edges as well as states', 'Two clear configurations can be joined by a colliding segment. Check the swept geometry or sample intermediate states finely enough for the geometry and use a conservative collision method where needed.\n\nA coarse grid can hide a narrow passage or falsely declare clearance. Treat unknown space according to explicit mission policy. The grid in the lab counts its margin in whole cells, moving sideways and up or down (Manhattan distance), around the barrier and the edge of the map.'],
    ],
    example: ['A clear cell can still be too narrow', `Interpret each listed barrier cell as a solid 0.50 m square. The open direct gate at (6, 2) sits between barrier cells (6, 1) and (6, 3). The opening is 0.50 m wide, so its centre is just 0.25 m from the occupied set. A disc of radius 0.26 m overlaps the barriers even on the centreline.

At zero margin the graph checks cell centres as points and returns the 8-move route through the gate. One cell of Manhattan inflation blocks that gate and fills the two-cell detour opening as well, so the graph reports no route. The detour opening is 1.00 m wide in the square-wall interpretation. The integer margin is too coarse to represent intermediate clearances, so that graph result alone cannot rule out a continuous detour. With the gate closed at zero margin, the lab still shows the 14-move point route.`],
    practice: ['An arm tip passes above a tray without contact, but its elbow sweeps through the tray. Is this trajectory in free C-space?', 'No. The configuration includes both links and the tool. Collision of any checked body part invalidates the corresponding configurations.'],
    extraPractice: [
      ['A disc of radius 0.20 m is centred in a gate with 0.25 m half-width. What is the nominal side clearance?', 'The available clearance is 0.25 − 0.20 = 0.05 m on each side.'],
      ['A disc of radius 0.20 m is centred in a gate with 0.25 m half-width. Can the disc pass with an additional 0.06 m physical allowance?', 'The inflated radius is 0.26 m, overlapping the occupied cells by 0.01 m per side. The zero-margin graph would still show a path.'],
    ],
    check: ['Why must a planner check motion between two clear arm configurations?', ['Sensor noise changes encoder units', 'Intermediate geometry can intersect obstacles', 'The two endpoints imply zero joint movement'], 1, 'Endpoint validity is a state property. The swept link geometry determines edge validity.'],
    sources: [sources.configuration, sources.inverse],
  }),
  lesson({
    id: 'graph-search', title: 'Dijkstra and A* route search',
    summary: 'Find a least-cost route in a defined grid and interpret the result under the graph assumptions.',
    outcome: 'Explain the priorities used by Dijkstra and A* and choose an admissible heuristic for four-neighbour motion.',
    prerequisites: ['configuration-space'],
    intuition: 'You are finding the shortest way through a hedge maze drawn on squared paper. One method explores every square one step away, then two steps, and so on. A quicker one tries squares nearer to the exit first.',
    conceptFigures: {
      'Define the graph and cost first': 'grid-as-graph',
      'Use accumulated cost and a lower bound': ['first-frontier', 'search-spread'],
      'Match the heuristic to the moves': 'diagonal-heuristic',
    },
    lab: 'survey-route', labOptions: { view: 'search' },
    labPrompt: 'Step through the first cells with A* and then with Dijkstra. Compare which way the green area grows. Close the gate, play each search to the end and compare the route costs.',
    labModelNote: 'The rover moves up, down, left or right, and each move costs 1. When two cells look equally good, the lab always picks in the same order. Other routes can be just as short.',
    concepts: [
      ['Define the graph and cost first', 'A grid search treats traversable cells as graph vertices and allowed moves as edges. Four-neighbour moves share a cell side. Give each edge a nonnegative cost, such as distance or expected energy, and state which property the planner minimises. A route that optimises the graph cost can still violate a physical constraint omitted from the graph.'],
      ['Use accumulated cost and a lower bound', String.raw`Dijkstra’s method always continues from the cheapest place reached so far. A* adds a guess of the distance still to go, so it prefers places that head towards the goal. Dijkstra searches by $g(n)$, the lowest discovered cost from start to vertex $n$.

When a new route reaches the next vertex at lower cost, replace its recorded cost and predecessor. This step is called relaxation. A* orders by $f(n)=g(n)+h(n)$, with $h$ a same-unit estimate of remaining cost.

This guess is called a **heuristic**. An **admissible** heuristic never overestimates optimal remaining cost. A **consistent** heuristic additionally obeys $h(n)\le c(n,n')+h(n')$ for each edge of cost $c$, with $h(\mathrm{goal})=0$.

With consistency, the goal can be accepted when removed from the frontier, the set of candidates awaiting expansion. Dijkstra is the zero-heuristic case.`],
      ['Match the heuristic to the moves', 'For a four-neighbour grid with unit-cost edges, Manhattan distance counts the minimum required horizontal plus vertical moves when no obstacles are present. Obstacles cannot lower that count. For diagonal or weighted moves, revisit the lower bound and units.\n\nIf a finite complete graph search exhausts the reachable frontier, there is no route in that graph.'],
    ],
    example: ['Trace the first frontier in the open-gate grid', `Start at (2, 2), with goal (10, 2). The first expansion reveals four neighbours. Costs below count 0.50 m moves.

| Candidate | g | h | g + h |
| --- | --- | --- | --- |
| (3, 2), east | 1 | 7 | 8 |
| (2, 1), north | 1 | 9 | 10 |
| (1, 2), west | 1 | 9 | 10 |
| (2, 3), south | 1 | 9 | 10 |

A* expands the east cell next. Its east neighbour (4, 2) enters with g = 2, h = 6 and priority 8, ahead of the other three first-step candidates. Dijkstra initially sees a four-way tie at cost 1 and expands all those cost-1 cells before any cost-2 cell.`],
    practice: ['A map allows a unit-cost diagonal from (0, 0) to (1, 1). Is unscaled Manhattan distance admissible?', 'No. Manhattan distance is 2, but the allowed diagonal costs 1. A zero heuristic remains admissible, or choose a lower bound that accounts for diagonals.'],
    extraPractice: [
      ['A search discovers (3, 1) via (3, 2) at cost 2. If it later reaches (3, 1) via (2, 1) at the same cost, does that improve the entry?', 'No. A move via either neighbour costs 1, so both candidate routes have cost 2. This lab updates only on a strictly lower cost.'],
    ],
    check: ['For the same nonnegative graph costs and consistent heuristic, how should A* and Dijkstra compare when both find an optimal route?', ['A* must return the same exact sequence of vertices', 'A* must have lower route cost', 'They return the same optimal cost, possibly with different routes'], 2, 'The ordering can change work and tie resolution. Both searches optimise the same graph cost under the stated conditions.'],
    sources: [sources.search, sources.mobile],
  }),
  lesson({
    id: 'sampling-planners', title: 'Sampling-based motion planning',
    summary: 'Compare a search tree that grows from the start with a reusable map of tested moves when there are too many joint combinations for a grid.',
    outcome: 'Choose a tree or roadmap for a planning scenario and interpret a finite sampling timeout.',
    prerequisites: ['graph-search', 'jacobians-and-singularities'],
    intuition: 'Ten settings for each of six joints give a million combinations. No planner wants to check them all. It can try random arrangements instead and join up the ones that work.',
    conceptFigures: {
      'Sample configurations and test edges': 'unchecked-edge',
      'Rapidly-exploring trees and probabilistic roadmaps': 'tree-and-roadmap',
      'Quantify the chance of sampling a small region': 'hit-chance',
    },
    lab: 'sampling-tree',
    labPrompt: 'The first 30 samples do not reach the goal. Raise the budget until a route appears. Then set the budget to 40 and try several random sequences with a 1.6 m gap. Repeat them with a 0.4 m gap.',
    labModelNote: 'The robot is a point on a 10 m by 6 m floor. Each step is at most 0.8 m and is checked every 0.05 m along its length.',
    concepts: [
      ['Sample configurations and test edges', 'Sample a joint or base configuration, reject it if it collides, and connect valid configurations using a local steering rule and edge collision checks. Measuring how close two arrangements are needs care. Metres and radians cannot simply be added, and a joint at 359° is only 2° away from 1°.\n\nA valid random point has not established a valid connection. Sampling with geometric interpolation also does not establish dynamic feasibility for a vehicle that cannot slide sideways.'],
      ['Rapidly-exploring trees and probabilistic roadmaps', 'A rapidly-exploring random tree (RRT) typically finds the existing node nearest a sample and attempts a bounded extension towards it. Branches explore different parts of free space.\n\nA probabilistic roadmap (PRM) samples many free configurations, joins neighbouring pairs by checked edges and searches the resulting graph at query time. Reusing a roadmap suits repeated queries in a fixed scene when all relevant edges remain valid.'],
      ['Quantify the chance of sampling a small region', String.raw`If one independent sample has probability $p$ of landing in a useful region, $n$ independent samples miss it with probability $(1-p)^n$. At $p=0.02$, 150 draws have a $1-0.98^{150}\approx 0.952$ probability of at least one hit. This calculation assumes a fixed sampling distribution and measures region coverage. A path can require several connecting edges, each subject to steering and collision checks.`],
      ['State the guarantee and the budget', 'Under conditions such as adequate sampling and a feasible path with suitable clearance, some algorithms are **probabilistically complete**. The chance of finding a route approaches certainty as the number of samples grows. Running out of samples therefore does not prove that no route exists.\n\nNarrow passages can be difficult to sample. Recheck collisions after smoothing or a scene change, log seeds and success distributions, and distinguish the baseline algorithms from optimal variants.'],
    ],
    example: ['Change the sampling strategy', 'A warehouse arm visits many shelf positions with the same fixtures. Build a roadmap and attach each requested start and goal using tested connectors. When a rack moves, invalidate or recheck edges against the changed scene. For an isolated move around a temporary obstruction, a single-query tree can avoid rebuilding a global roadmap.'],
    practice: ['Why would a smaller step for checking a sampled arm edge change the planner result?', 'A previously accepted edge may contain a collision between coarse samples. Finer checking may detect it, at more computation cost. Continuous or conservative checks give stronger evidence where discrete sampling is insufficient.'],
    extraPractice: [
      ['A useful connection region occupies 2% of a toy sampling domain. For 50 independent uniform samples, what is the chance of hitting that region at least once?', 'The chance all 50 miss is 0.98⁵⁰ ≈ 0.364. At least one hits with probability 1 − 0.364 ≈ 0.636. A hit still needs an accepted local connection to help build a route.'],
    ],
    check: ['A rapidly-exploring random tree reaches its sample budget without a result. What does this establish?', ['The shortest path is the straight line', 'This run found no path within its budget', 'The configuration space is disconnected'], 1, 'A sampled run covers only part of the space. Failure can be caused by the budget, local steering or an unfavourable sample sequence.'],
    sources: [sources.sampling, sources.inverse],
  }),
  lesson({
    id: 'trajectory-planning', title: 'From path to feasible trajectory',
    summary: 'Add timing, account for limits and distinguish a planned route from executable motion.',
    outcome: 'Compute a minimum cubic duration from speed and acceleration limits and explain a turn constraint.',
    prerequisites: ['graph-search', 'robot-dynamics'],
    intuition: 'A train line on a map shows where the train goes. The timetable shows when. A timetable that asks the train to brake instantly at each station cannot be followed, even though the line is fine.',
    conceptFigures: {
      'A path says where to go and a trajectory says when': 'corner-options',
      'Time a rest-to-rest segment': 'cubic-profile',
      'Verify against the robot and environment': 'check-the-motion',
    },
    lab: 'survey-route', labOptions: { view: 'timing' },
    labPrompt: 'For the 4.00 m run, 6 s is too fast. Add time until both curves are inside their limits and compare with the 10.0 s worked out in the example. Then close the gate and find the time the new longest run needs.',
    labModelNote: 'The grid treats the rover as a point. Turning on the spot and settling between runs take no time here, so a real trip takes longer.',
    concepts: [
      ['A path says where to go and a trajectory says when', String.raw`A path $p(s)$ describes configurations along a dimensionless parameter $s$. A trajectory assigns $s(t)$, where time $t$ is in seconds. This yields velocities and accelerations, which can be checked against actuator and motion limits.

A right-angle grid waypoint is a geometry change. A differential drive can stop, rotate, and then continue. A different base may need a continuously curved path with room to turn.`],
      ['Time a rest-to-rest segment', String.raw`For a straight run of length $D$ in metres and duration $T$ in seconds, set $u=t/T$ and use $s=3u^2-2u^3$. The speed magnitude peaks at $1.5D/T$ in m/s, and acceleration magnitude peaks at $6D/T^2$ in m/s². Both endpoint speeds are zero.

To stay within limits $v_{\max}$ and $a_{\max}$, choose $T\ge\max(1.5D/v_{\max},\sqrt{6D/a_{\max}})$. The cubic has nonzero endpoint acceleration and can introduce jerk, the rate of change of acceleration. A smoother profile or separate constraints may be required.`],
      ['Verify against the robot and environment', 'A planner can smooth a path or plan with dynamics directly so rate, acceleration and steering bounds constrain edges. Every modified path needs fresh collision checks.\n\nInclude corner turns, delays and shared-space stops in a claimed end-to-end time. A geometrically valid reference is only useful if the controller can stay within the tracking error considered by the planner.'],
    ],
    example: ['Time the direct 4.00 m route', 'The open gate at zero margin gives eight moves in one run, so D = 8 × 0.50 m = 4.00 m. The speed limit gives 1.5 × 4.00 / 0.60 = 10.0 s. The acceleration limit gives √(6 × 4.00 / 0.50) ≈ 6.93 s. Choose at least 10.0 s. At 10.0 s, peak speed is 0.60 m/s and peak acceleration magnitude is 0.24 m/s².'],
    practice: ['If duration is doubled on the same path segment, how do peak speed and acceleration change?', 'Peak speed halves because it scales as 1/T. Peak acceleration falls to one quarter because it scales as 1/T².'],
    check: ['What does a route through the grid establish before time scaling?', ['A geometric sequence of allowed cells', 'Torque-limited feasibility at the requested arrival time', 'An upper bound on rotation time at every corner'], 0, 'The route has geometry and discrete cost. Timing and steering require additional dynamics or kinematic assumptions.'],
    sources: [sources.timeScaling, sources.inverse],
  }),
  lesson({
    id: 'obstacle-avoidance', title: 'Local avoidance, replanning and stopping',
    summary: 'Decide how a robot should respond to a newly blocked path while preserving physical stopping room.',
    outcome: 'Separate global routing, short-horizon control and a protective stop, and calculate an illustrative stopping distance.',
    prerequisites: ['trajectory-planning', 'localization'],
    intuition: 'A child runs in front of your bicycle. You brake first and think about another way round afterwards. A robot needs that same order.',
    conceptFigures: {
      'Connect the whole route with the next few moves': 'global-local',
      'Track a path by steering toward a lookahead point': 'pure-pursuit',
      'Include delay and braking space': 'stopping-room',
      'Beware of indecision and unreliable observations': 'dither',
    },
    lab: 'stopping-room',
    labPrompt: 'The lab opens on the worked example, and the rover stops 0.05 m too late. Find two different ways to stop in time without moving the obstacle. Then set the speed to 0.40 m/s, then 0.80 m/s, and compare the two parts of the bar.',
    labModelNote: 'The ground is level, braking is constant and the obstacle does not move. A real rover also needs room for tracking error and for sensing the obstacle late.',
    concepts: [
      ['Connect the whole route with the next few moves', 'A global planner finds a route over the mapped region. A local controller follows the route and can use a short horizon of recent occupancy, velocity constraints and the measured state to compare safe candidate motions.\n\nA replanner changes the route when the previous one is blocked or stale. If fresh valid sensing and an acceptable path are unavailable, the supervisory response can inhibit travel or request a stop before a planner resolves the mission.'],
      ['Track a path by steering toward a lookahead point', String.raw`One common geometric tracker is **pure pursuit**. Pick a point on the route ahead of the robot and express it in current body coordinates. For a forward point $(x_\ell,y_\ell)$ in metres, with x forward and y left, the signed curvature is $\kappa=2y_\ell/(x_\ell^2+y_\ell^2)$ in inverse metres. Command yaw rate $\omega=v\kappa$ in rad/s for forward speed $v$ in m/s, within base limits.

For a target 1.0 m forward and 0.25 m left at 0.50 m/s, the rate is about +0.24 rad/s. A short lookahead can react sharply to noise, while a long lookahead can cut corners. Check clearance along the arc and hold if the required control violates limits.`],
      ['Include delay and braking space', String.raw`For a level straight-line illustration with constant initial speed $v$ in m/s during response delay $t_d$ in seconds and constant positive deceleration magnitude $a$ in m/s² afterwards, the stopping distance is
$$
d=v t_d+v^2/(2a).
$$
Here $d$ is in metres.

Use defensible age, braking and tracking margins for the actual robot and operating surface. Include relative motion for moving obstacles and uncertainty in detection. This simple model omits grade, changing traction and actuator transients.`],
      ['Beware of indecision and unreliable observations', 'A robot that only reacts can dither between left and right, or get stuck in a dead end shaped like a cup. Replanning on every scan can cause unnecessary switching.\n\nLimit how often it may change its mind, for example by keeping a choice until another is clearly better, which is called hysteresis. Say what must be seen before it moves again.\n\nKeep the protective stop path independent as required by the application risk analysis. A planning algorithm that outputs zero once does not itself provide a safety-rated stop.'],
    ],
    example: ['Allow room to stop', 'At v = 0.60 m/s with delay 0.25 s and braking magnitude 0.60 m/s², the illustrative distance is 0.15 + 0.30 = 0.45 m. A detection 0.40 m ahead already falls short under this model. Validate available clearance and the braking assumptions separately.'],
    practice: ['A moving pedestrian stops in front of the rover and the route planner returns no valid path. Which action has priority?', 'Inhibit forward motion through the local supervisory or protective response. Maintain a stopped condition and use an explicit recovery, such as a fresh clear observation and permitted resume. Route replanning is a separate job.'],
    check: ['At fixed braking deceleration, what happens to the braking term when linear speed doubles?', ['It stays fixed', 'It doubles', 'It quadruples'], 2, 'Braking distance scales with speed squared in this model. The delay term scales linearly.'],
    sources: [sources.locomotion, sources.tracking, sources.inverse, sources.isoTruck],
  }),
];
