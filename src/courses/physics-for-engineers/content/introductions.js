export default {
  'forces-and-balances': {
    title: 'What changes a moving object?',
    summary: 'Follow a push, a lift and a cart impact to see three ways to describe a change in motion.',
    preparation: 'Bring the distinction between velocity and acceleration from Measurement and motion. Refresh vector components before drawing angled forces.',
    concepts: [
      ['Draw a boundary around the object', 'Where do you push a loaded trolley? First decide what moves with it. Include the wheels inside the boundary. The ground pushes up on them while gravity pulls the trolley down. In these examples each kilogram weighs 9.8 newtons (N). A free-body diagram marks the forces that other objects exert on the cart. The combined force determines how the cart’s velocity changes. A supported cart can have several large forces even while it sits still.'],
      ['Choose what to track', 'During a lift, track how the force acts across a height to describe the energy transferred. During a brief impact, track how the force acts across time to describe the change in momentum. Momentum depends on how much mass is moving, how fast it moves and in which direction.'],
    ],
  },
  'rotation-and-vibration': {
    title: 'From pushing to turning and vibrating',
    summary: 'Look at where a force acts and how a displaced part responds over time.',
    preparation: 'Use the force and energy ideas from Forces and balances. Angles and their rates of change become useful in the rotation and oscillator lessons.',
    concepts: [
      ['Where a load acts matters', 'Why put a handle far from a hinge? Pull near a hatch hinge and it barely turns. Pull with the same force at the handle and the hatch can turn more easily. Torque describes this turning effect. Moving mass farther from the axis also makes a body harder to spin up under the same torque.'],
      ['A mount can store and lose energy', 'A flexible mount pushes back when a pump moves from its resting position. A push can start a back-and-forth motion. Damping takes mechanical energy out of each swing. Repeated pushes timed with that motion can sustain a large response. The unit compares these effects in a simple model.'],
    ],
  },
  fluids: {
    title: 'How water pushes and flows',
    summary: 'Follow water from a quiet tank into a station intake to see what pressure and flow describe.',
    preparation: 'Bring force, area and energy from the mechanics units. The later flow lessons use ratios to compare the main effects at different scales.',
    concepts: [
      ['Water pushes on surfaces', 'Why does the bottom of a bag of water bulge? Measure depth straight down from the surface. A submerged panel is pushed by the water in contact with it. Pressure describes the local push per unit area. In still water pressure rises with depth, which makes the bottom of a floating body experience a greater push than the top.'],
      ['Moving water carries material and energy', 'To measure a flow, time how long it takes to fill a bucket of known volume. In a full pipe carrying a steady flow of water, every cross-section passes the same amount per second if there are no leaks or branches. The velocity changes when the area changes. Friction between moving layers and the shape of the path influence how much pressure the pump must supply.'],
    ],
  },
  thermodynamics: {
    title: 'Follow energy into and out of a system',
    summary: 'Use a sealed container and a cooler to distinguish a physical state from an energy transfer.',
    preparation: 'Bring the idea of work from the mechanics unit. Use absolute temperature when the gas and heat-engine lessons compare temperatures in a ratio.',
    concepts: [
      ['Decide what belongs inside', 'What crosses the walls of a closed flask? Draw a boundary around its contents before counting what enters. Temperature, pressure and volume describe its current state. The container can gain energy through its wall, or perform work if its wall moves. Heat and work name two ways energy crosses that boundary.'],
      ['The same energy can have different uses', 'A heat engine turns some of the heat entering it into work and releases the rest. Warm air can heat a colder instrument on its own. A refrigerator moves energy in the reverse direction while consuming work. Counting the energy tells us how much is available. We also need to know which way heat can flow on its own.'],
    ],
  },
  'heat-transfer': {
    title: 'Where does the heat go?',
    summary: 'Trace the paths that carry heat from a warm instrument to its surroundings.',
    preparation: 'Use the system boundary and energy balance from Thermodynamics. A graph of an exponential approach helps with the later temperature-over-time calculation.',
    concepts: [
      ['Find the paths between temperatures', 'Why does a metal lid feel warm before its handle? A heat path is a route from a warmer place to a cooler one. Heat travels through the enclosure wall, from its surface into moving air and by radiation to surrounding surfaces. Conduction carries heat through the wall. Convection transfers it between the wall and air. Radiation carries it as electromagnetic waves. A thermal resistance relates the temperature difference along a path to the rate of heat transfer in an appropriate model.'],
      ['A temperature can take time to settle', 'The difference between the enclosure temperature and the room temperature is the temperature rise. The enclosure can store internal energy as it warms. A short test can finish before the temperature reaches the value it would eventually approach under steady conditions. The unit first follows heat paths and then adds storage to explain the warm-up.'],
    ],
  },
  'wave-physics': {
    title: 'How a disturbance travels',
    summary: 'Follow a pulse across water and a sound down a duct before comparing frequency and phase.',
    preparation: 'Recall the repeating motion in Rotation and vibration. Review sinusoids or graph shifts before adding waves at different phases. After studying electromagnetic waves, continue to [charge, field and voltage](#course/electrical-engineering-fundamentals/charge-field-voltage) for the electrical engineering treatment.',
    concepts: [
      ['A change moves across the medium', 'Does a cork travel with a passing ripple? Follow one cork, then follow the high point of the ripple. A float can rise and fall as a wave passes while remaining near the same place. The disturbance moves across the surface while the local water moves around its resting position. Frequency describes how often the motion repeats and wavelength describes the spacing between repeats.'],
      ['Two disturbances can meet', 'Two small waves can add at the same location. Their relative phase describes how the peaks and dips line up. In a duct, a sound wave and its reflection can create places where the pressure hardly varies. Air can move most at these pressure nodes. The unit takes that reasoning into sound and light.'],
    ],
  },
  'engineering-evidence': {
    title: 'What would support a design claim?',
    summary: 'Separate a balance calculation, a simulation check and a physical measurement.',
    preparation: 'Bring at least one balance from the mechanics or transport units. Before the simulation exercise, review [error and convergence](#course/numerical-methods/error-and-convergence) and try the [time-step experiment](#course/modeling-simulation/step-size) if those ideas are new.',
    concepts: [
      ['Account for what crosses the boundary', 'Can you check a tank meter with a bucket? Count everything entering and leaving during the same time. For example, a drain rated at 1.5 litres per second (L/s) should deliver 15 L in 10 s. A station tank gains water when inflow exceeds outflow. That accounting can apply to many tank designs. A separate relationship predicts how much flow a particular opening allows. The balance and that relationship use different evidence.'],
      ['Compare against an independent observation', 'A simulation can settle on nearly the same value when you make its time steps smaller and still miss the rig reading. Check the calculation first, then compare the prediction with measured data and its uncertainty. Use the resulting range when the design sits near a limit.'],
    ],
  },
};
