import { connectivity, conservation, evaluation, groundwater, gap, kth, landsat } from './sources.js';

export default [
  {
    id: 'model-choices',
    title: 'How much detail should a model keep?',
    summary: 'Decide which states, places and behaviours matter before making a model more complex.',
    intro: true,
    minutes: 5,
    prerequisites: ['advection-diffusion-decay', 'habitat-and-conservation'],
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
    illustration: true,
    minutes: 7,
    prerequisites: ['model-choices', 'observations-and-scales'],
    concepts: [
      { title: 'A grid needs a geographic reference', text: 'A geographic information system (GIS) handles spatial data and their attributes. A coordinate reference system (CRS) says what the numbers used for positions mean. Positions in longitude and latitude use angles. A projected system locally represents positions on a plane, often in metres. Use an appropriate projection before computing area or distance. Record the projection and the grid origin so cell locations can be recovered.' },
      { title: 'Share the same support before overlaying', text: 'Two maps can cover the same wetland but divide it into different-sized squares. Align the squares or account for the different areas before comparing their values.\n\nA raster is a set of values on an ordered grid. Each cell represents a patch of land. Vector data represent features such as a road line or wetland polygon. To compare cells in two rasters, check orientation, origin, pixel size, extent and projection. A mask records which cells are missing or excluded. A zero for open-water area still represents an observation, while a masked cell may be unknown.' },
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
    markdown: true,
    prerequisites: ['model-choices', 'grids-and-coordinates-bridge', 'advection-diffusion-decay'],
    concepts: [
      { title: 'Advance a storage state with its current rate', text: String.raw`An ordinary differential equation (ODE) gives the rate of change of a state with respect to one independent variable, here time. A closed mixed cell decays with rate $-kM$, where $k$ is in inverse hours and $M$ in kg. An explicit Euler step uses this rate at the start of the step. Reducing the step should bring the result closer to the analytic solution. A step with $k\Delta t>1$, where $\Delta t$ is in hours, can give a negative count of mass even though the exact solution stays positive.` },
      { title: 'Distribute a flux across cells', text: 'A finite-volume update keeps an account for each cell. Add transfers entering through its edges and subtract transfers leaving. Every transfer between two cells must appear as a loss in one account and a gain in the other. Advective outflow from one cell is inflow to the next. With nonnegative flow direction fixed in advance, an upwind update uses the old mass at the sending side. Use a second array for changes to keep all transfers based on the same time level. Updating in place can let newly received mass move again within a step.' },
      { title: 'Check time and space separately', text: 'Hold physical inputs fixed first. Refine the time step on a fixed grid, then refine the grid and time step together within the stability restriction. Compare mass closure as well as a metric like peak concentration or arrival time. A conservative method can still spread a peak artificially. Change the physical model or calibrate a parameter only after checking that the numerical error is acceptable for the decision.' },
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
    concepts: [
      { title: 'Use aggregate stocks to represent feedback', text: 'System dynamics connects stocks and flow rules into feedback loops. More channel vegetation can slow water, which may improve retention and give additional vegetation time to establish. The first effects reinforce one another. If persistent inundation eventually harms vegetation, it introduces a balancing feedback. Add delays and competing processes when the observation interval and question require them.' },
      { title: 'Use individuals when local histories matter', text: 'An agent-based model gives entities states and rules for responding to their environment. A simulated animal might move among neighbouring cells and remember a breeding pool. Track movement conditions as part of the assumptions. Different results across random seeds indicate variability under the specified rules.' },
      { title: 'Use a lattice when neighbour rules are the focus', text: 'A cellular automaton updates a grid by giving each cell a state and a rule based on its current state and nearby cells. A spread rule may change an empty cell only when occupied neighbours and wetness make establishment possible. A synchronous update uses the previous grid for all decisions. An agent, by contrast, can have a changing location and its own history while the grid is fixed.' },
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
    markdown: true,
    prerequisites: ['grids-and-coordinates-bridge', 'habitat-and-conservation', 'feedback-agents-and-cell-rules'],
    lab: 'connectivity',
    labPrompt: 'Leave restoration off and increase road cost from 1 to 12. Compare the selected route. Then turn restoration on and read the new total path cost.',
    labModelNote: 'Edge costs are dimensionless resistance scores for the assumed movement conditions. The map shows one selected minimum-cost route through the defined graph.',
    concepts: [
      { title: 'Align coverage and cell area', text: 'For a watershed overlay, convert layers to an appropriate common coordinate reference system, check the grid alignment, and combine masks before calculating a fraction. Use nearest-neighbour or a defined class aggregation rule for categorical land cover. Averaging class codes invents intermediate classes. For a polygon cutting through cells, a fractional area method avoids treating each boundary cell as entirely inside or outside.' },
      { title: 'Represent habitat as a weighted network', text: 'In the route model, each habitat patch is a point and each possible crossing connects two points. The graph calls these points nodes and the connections edges. An edge cost represents resistance to movement under assumed conditions. A least-cost route minimises the sum of edge costs. A route with more edges may be cheaper than a road crossing. A graph with several comparable routes can be more robust to closure than one with a single corridor. Circuit-based models can help represent alternative routes.' },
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
