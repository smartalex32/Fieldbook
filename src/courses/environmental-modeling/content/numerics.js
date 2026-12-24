import { connectivity, conservation, evaluation, groundwater, gap, kth, landsat } from './sources.js';

export default [
  {
    id: 'model-choices',
    title: 'How much detail should a model keep?',
    summary: 'Decide which states, places and behaviours matter before making a model more complex.',
    intro: true,
    minutes: 5,
    prerequisites: ['advection-diffusion-decay', 'habitat-and-conservation'],
    intuition: 'A tube map leaves out the real distances because you only need the order of the stops. A walker needs a different map of the same city. A model is also a map drawn for one purpose.',
    conceptFigures: {
      'Let the decision tell you which detail matters': 'levels-of-detail',
      'Ask what you could check in the field': 'question-backwards',
    },
    concepts: [
      { title: 'Let the decision tell you which detail matters', text: 'An outlet storage total may be enough to compare two retention measures. To see which pool becomes cut off when a road floods, you need the locations and connections between pools. To investigate where individual animals travel, a model may follow individuals. Each choice retains some information and omits other detail.' },
      { title: 'Ask what you could check in the field', text: 'A complicated model needs measurements at the level it claims to describe. Start from the quantity a decision needs and work back to a state, meaning the values carried forward from one instant to the next. The next lessons compare time steps, spatial cells, feedback and movement rules against the questions each can answer.' },
    ],
    questions: [],
    sources: [evaluation, groundwater, connectivity],
  },
  {
    id: 'grids-and-coordinates-bridge',
    title: 'Read coordinates and cells on a map',
    summary: 'Refresh coordinate references, cell areas and identity before overlaying environmental layers.',
    intro: true,
    minutes: 7,
    prerequisites: ['model-choices', 'observations-and-scales'],
    figureAfter: 'Share the same support before overlaying',
    intuition: 'Two people who tile the same floor with different tiles cannot compare tile number twelve. They need the same tile size and the same starting corner. Map grids need the same care.',
    conceptFigures: {
      'A grid needs a geographic reference': 'degrees-not-metres',
    },
    concepts: [
      { title: 'A grid needs a geographic reference', text: 'A **geographic information system** (GIS) stores spatial data and the facts that belong to each place. A **coordinate reference system** (CRS) says what the position numbers mean.\n\nLongitude and latitude are angles. A **projected** system puts a part of the Earth on a flat plane, often with positions in metres. Use a suitable projection before you work out an area or a distance. Record the projection and the origin of the grid, so that others can find the same cells.' },
      { title: 'Share the same support before overlaying', text: 'Two maps can cover the same wetland but divide it into different-sized squares. Align the squares, or allow for their different areas, before you compare their values.\n\nA **raster** is a grid of values, and each cell stands for a patch of land. **Vector** data describe shapes, such as a road line or the outline of a wetland. Two rasters match only if their direction, origin, cell size, extent and projection match.\n\nA **mask** records which cells are missing or left out. A zero is an observation, for example open water with no plants. A masked cell may be unknown.' },
    ],
    questions: [],
    sources: [landsat, gap],
  },
  {
    id: 'time-stepping-and-grids',
    title: 'Time stepping and conservative grids in Python',
    summary: 'Implement a simple ordinary differential equation and check equal and opposite cell transfers.',
    outcome: 'Use a smaller time step and an analytic result to detect numerical error without tuning physical parameters.',
    minutes: 18,
    prerequisites: ['model-choices', 'grids-and-coordinates-bridge', 'advection-diffusion-decay'],
    lab: 'step-size',
    labPrompt: 'Step through the run with a 2 h step and compare the two losses. Halve the step twice. Then set the loss rate to 1.0 with a 2 h step and see the program report less than nothing.',
    labModelNote: 'Only the step and the loss rate change. The exact answer is always the same smooth curve for a given rate.',
    intuition: 'Imagine that you walk with your eyes shut and open them every few steps to correct your direction. If you look rarely, you drift from the path. A program that uses one rate for a whole time step drifts in the same way, and shorter steps keep it closer.',
    conceptFigures: {
      'Advance a storage state with its current rate': 'euler-steps',
      'Distribute a flux across cells': 'two-arrays',
      'Check time and space separately': 'false-spread',
    },
    concepts: [
      { title: 'Advance a storage state with its current rate', text: String.raw`An **ordinary differential equation** (ODE) gives the rate at which a quantity changes, here with time. A closed mixed cell loses mass at the rate $-kM$, where $k$ is in inverse hours and $M$ is in kg.

An **explicit Euler step** reads this rate at the start of the step and uses it for the whole step. Shorter steps should bring the result closer to the exact solution.

A step with $k\Delta t>1$, where $\Delta t$ is in hours, removes more than is there and gives a negative mass. The exact solution always stays positive.` },
      { title: 'Distribute a flux across cells', text: 'A **finite-volume** update keeps an account for each cell. It adds what enters through the faces and subtracts what leaves. Every transfer between two cells is a loss in one account and a gain in the other.\n\nFor flow in one direction, take the amount from the old mass on the sending side. Collect all the changes in a second array and apply them together at the end of the step. If you change the cells one after another, mass that has just arrived can move on again in the same step.' },
      { title: 'Check time and space separately', text: 'Keep the physical inputs fixed. First shorten the time step on the same grid. Then refine the grid as well, and shorten the step with it so that the calculation stays stable.\n\nCompare the mass balance and also a result that matters, such as the peak or the arrival time. A method that loses no mass can still blur a peak.\n\nChange the physics or fit a parameter only when the numerical error is small enough for the decision.' },
    ],
    examples: [{ title: 'Run one mixed-cell reference calculation', text: `The code uses 100 kg and a loss rate of 0.2 per hour for one hour. All values are synthetic.

~~~python
from math import exp, isclose

def euler_loss(mass_kg, rate_per_hour, hours, steps):
    dt_hours = hours / steps
    for _ in range(steps):
        mass_kg -= rate_per_hour * mass_kg * dt_hours
    return mass_kg

exact = 100 * exp(-0.2)
coarse = euler_loss(100, 0.2, 1, 1)
fine = euler_loss(100, 0.2, 1, 10)
assert isclose(coarse, 80.0)
assert abs(fine - exact) < abs(coarse - exact)
print(round(coarse, 2), round(fine, 2), round(exact, 2))
~~~

Euler gives 80.00 and 81.71 kg. The analytic reference is 81.87 kg. The finer result approaches the reference while retaining the same physical loss coefficient.` }],
    questions: [{ prompt: 'Three cells initially contain 1, 0.5 and 0 kg. The first sends 0.2 kg to the second, the second sends 0.1 kg to the third, and the third sends nothing out. What does the new ledger contain?', answer: 'Update all cells together to 0.8, 0.6 and 0.1 kg. Their sum remains 1.5 kg. The middle cell gains one transfer and loses the other.' }],
    sources: [groundwater, evaluation, kth],
  },
  {
    id: 'feedback-agents-and-cell-rules',
    title: 'Feedback, agents and cellular rules',
    summary: 'Match a model representation to the role of individuals, neighbours and accumulated feedback.',
    outcome: 'Explain when identical aggregate conditions can yield different outcomes under different local rules.',
    minutes: 15,
    prerequisites: ['time-stepping-and-grids', 'species-interactions'],
    lab: 'spread',
    labPrompt: 'Step once and compare the two fields. Both started with nine cells. Add the dry strip and see where the plant stops. Then update the cells one by one and see how far the plant gets in a single step.',
    labModelNote: 'Chance, seasons and seeds carried by wind or birds are left out.',
    intuition: 'You can describe a traffic jam by the number of cars on the road, by the choices of each driver, or by which stretches are full. All three are fair descriptions. The best one depends on your question.',
    conceptFigures: {
      'Use aggregate stocks to represent feedback': 'two-loops',
      'Use individuals when local histories matter': 'two-walkers',
      'Use a lattice when neighbour rules are the focus': 'neighbour-spread',
    },
    concepts: [
      { title: 'Use aggregate stocks to represent feedback', text: '**System dynamics** links stocks and flows into feedback loops.\n\nMore plants in a channel slow the water. Slower water can help more plants to take hold. This loop is **reinforcing**, because each change leads to more of the same. If water that stays deep for too long harms the plants, that is a **balancing** loop, because it holds the change back.\n\nAdd delays and other processes when the question needs them.' },
      { title: 'Use individuals when local histories matter', text: 'An **agent-based model** gives each individual its own state and its own rules. A simulated frog might move between neighbouring cells and remember the pool where it bred. The movement rules are assumptions, so write them down.\n\nThe rules often include chance. A **random seed** fixes one sequence of chances. Runs with different seeds show how much the result varies under the same rules.' },
      { title: 'Use a lattice when neighbour rules are the focus', text: 'A **cellular automaton** gives every cell of a grid a state and one rule. The rule looks at the cell and its neighbours. For example, an empty cell is taken only if it is wet and a neighbour is already taken.\n\nIn a **synchronous** update all the cells look at the old grid and change together. An agent is different, because it can move about and carry its own history while the grid stays fixed.' },
    ],
    examples: [{ title: 'An introduced plant reaches a ditch', text: 'Start with one occupied cell on a line of five. If every wet adjacent cell becomes occupied at the next step, and all five cells are wet, one central seed yields three occupied cells after one synchronous step and five after two. A left-to-right in-place scan can spread further within one step. Document which timing a step is meant to represent before comparing runs.' }],
    questions: [{ prompt: 'Two surveys each mark 20% of the cells occupied. One has a compact patch and the other scattered cells. Which model choice would preserve the difference when estimating new adjacent occupation?', answer: 'A grid with explicit neighbour rules preserves the starting arrangement. A single stock of total occupied area will predict the same change for both patterns if its only state is total occupation.' }],
    sources: [evaluation, conservation],
  },
  {
    id: 'gis-and-connectivity',
    title: 'GIS overlay and least-cost habitat routes',
    summary: 'Use a projected raster to measure habitat area and test how a barrier changes a patch network.',
    outcome: 'Compute area with a valid-coverage denominator and interpret a least-cost path under changing assumptions.',
    minutes: 18,
    prerequisites: ['grids-and-coordinates-bridge', 'habitat-and-conservation', 'feedback-agents-and-cell-rules'],
    lab: 'connectivity',
    labPrompt: 'Raise the road cost from 1 to 12 and find the point where the route changes. Then plant the strip and see which road costs would still win.',
    labModelNote: 'The costs are teaching values. They have not been measured for any species.',
    intuition: 'On foot you may take a longer path to avoid a dangerous road. Each part of the way has a cost that is more than its length. A frog’s route can be modelled in the same way.',
    conceptFigures: {
      'Align coverage and cell area': 'averaged-codes',
      'Represent habitat as a weighted network': 'cost-of-a-path',
      'Compare predicted and observed movement': 'tracks-and-route',
    },
    concepts: [
      { title: 'Align coverage and cell area', text: 'Bring all the layers into one suitable coordinate reference system, check that the grids line up, and combine the masks before you work out a fraction.\n\nLand cover is stored as class codes. Never average the codes, because the mean of two classes is a different class. Use the nearest cell or a stated rule such as the most common class.\n\nThe edge of a study area cuts through cells. Counting the share of each edge cell that lies inside is more accurate than counting whole cells.' },
      { title: 'Represent habitat as a weighted network', text: 'In the route model, each habitat patch is a point and each possible crossing connects two points. The points are called **nodes** and the connections are called **edges**.\n\nEach edge has a **cost**, which says how hard the crossing is under the assumed conditions. A **least-cost route** has the smallest sum of edge costs. A route with more edges can still be cheaper than a road crossing.\n\nA network with several routes of similar cost keeps working when one is closed. **Circuit-based models** look at all the possible routes together instead of only the best one.' },
      { title: 'Compare predicted and observed movement', text: 'Choices about cost, grid resolution and seasonal barriers affect the route. Test alternative costs and any proposed crossing against independent evidence such as repeat observations on both sides. A route cost describes a model’s ease of movement and supports comparison within its stated scale.' },
    ],
    examples: [{ title: 'A four-cell synthetic GIS calculation', text: `Each projected cell occupies 100 m × 100 m. All four are within the study polygon and one is masked. The habitat code is 1.

~~~python
land_cover = [[1, 0], [1, None]]
cell_area_m2 = 100 * 100
valid = [code for row in land_cover for code in row if code is not None]
habitat_area_m2 = sum(code == 1 for code in valid) * cell_area_m2
observed_fraction = habitat_area_m2 / (len(valid) * cell_area_m2)
print(habitat_area_m2, round(observed_fraction, 3))
~~~

Habitat covers 20,000 m², two-thirds of the observed area. Report also that one-quarter of the full polygon is unobserved.` }],
    questions: [{ prompt: 'Before a connector is built, a direct crossing costs 8 and a detour costs 3 + 2 + 2. Which route does the graph prefer?', answer: 'The detour costs 7, below the crossing\'s cost of 8.' }, { prompt: 'After a restoration, a connector route costs 2 + 2, the detour costs 7, and the direct crossing costs 8. Which route does the graph prefer?', answer: 'The connector route is cheapest at 4 under the study\'s assumed resistance values.' }],
    sources: [connectivity, gap, landsat],
  },
];
