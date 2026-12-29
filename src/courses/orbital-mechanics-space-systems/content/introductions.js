import { sources } from './sources.js';

const spaceFlight = {
  label: 'NASA, Basics of Space Flight · Gravity and Mechanics',
  url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter3-3/',
};

export const freeFall = {
  id: 'why-a-satellite-stays-up',
  title: 'How can a satellite keep falling?',
  summary: 'Follow a freely moving object as gravity bends its path around Earth.',
  outcome: 'Explain how sideways motion and an inward pull can produce an orbit.',
  minutes: 4, intro: true, questions: [], illustration: true,
  intuition: 'Throw a ball sideways and it hits the ground. What if it travelled so far while falling that the ground curved away beneath it?',
  figureAfter: 'Sideways motion carries the satellite past the ground',
  conceptFigures: { 'An arrow can change while its length stays the same': 'turn-arrows' },
  concepts: [
    { title: 'Gravity reaches above the atmosphere', text: 'Earth pulls a dropped ball towards its centre. That pull, gravity, reaches all the way to the Moon. The Moon also falls around Earth. Any object that travels around another body under gravity is a satellite. Its path is an orbit.' },
    { title: 'Sideways motion carries the satellite past the ground', text: 'Imagine releasing a spacecraft high enough for air resistance to be tiny. Without gravity it would go straight on. That straight line along its initial direction is the tangent. Gravity pulls the craft below the tangent. With the right sideways speed, it falls just far enough to stay the same distance from Earth’s centre. It can circle Earth with its engine off.\n\nAt 7000 kilometres (km) from the centre, a craft on a circular orbit travels about 75 km in ten seconds. It ends up about 407 metres (m) below the tangent. The drawing exaggerates this small drop so you can see it.' },
    { title: 'An arrow can change while its length stays the same', text: 'Speed tells us how fast the spacecraft moves. Here it covers about 7.55 kilometres each second (km/s). Velocity tells us both speed and direction. Draw an arrow along the tangent. Its length shows speed and its tip points the way the craft is moving.\n\nAfter a quarter of a circle the arrow has turned through 90 degrees (90°). It still has the same length. Acceleration means the rate at which velocity changes. The change in direction alone tells us the craft is accelerating.' },
  ],
  sources: [spaceFlight, sources.parameters],
};

export const geometry = {
  id: 'describing-an-orbit',
  title: 'What information describes an orbit?',
  summary: 'Separate the shape of a path, its tilt in space and a satellite’s place along it.',
  outcome: 'Explain why drawing an ellipse leaves the satellite’s position undetermined.',
  minutes: 3, intro: true, prerequisites: ['conic-trajectories'], questions: [], illustration: true,
  intuition: 'Tilt a paper hoop over a globe. If you put it down, what would someone else need to know to put it back exactly?',
  figureAfter: 'An ellipse can be lifted off the page',
  mainFigure: 'hinged-card',
  conceptFigures: { 'The moving dot needs a date': 'date-dot' },
  concepts: [
    { title: 'An ellipse can be lifted off the page', text: 'The equator is the circle halfway between Earth’s poles. Imagine a flat sheet through that circle. This is our reference plane, the surface we measure tilt from.\n\nDraw an ellipse on a second sheet and hinge it to the first along a line through Earth’s centre. Lift it through 55°. From your seat the oval may look narrower. Looking straight at the lifted sheet, you would see the same ellipse you drew.' },
    { title: 'There is a reference for each angle', text: 'The tilted orbit crosses the equator’s plane twice each circuit. Pick the crossing where the satellite travels northwards. This gives you a starting direction in the tilted sheet. Measure from there to the point closest to Earth. On a circle every point is equally close, so you can start at the crossing itself.' },
    { title: 'The moving dot needs a date', text: 'Trace the path with your finger. Mark where the satellite is now and write down the time. On a circle of radius 7000 kilometres (km), a lap takes about 5828.5 seconds (s). Just 1457 seconds later the same satellite is a quarter of a lap further on.\n\nOrbital elements are numbers giving the size, shape and orientation of the orbit and the satellite’s place on it. Record the date and time those numbers describe. That instant is the epoch.' },
  ],
  sources: [sources.esa, sources.timeOfFlight, sources.parameters],
};

export const orbitalClock = {
  id: 'why-orbital-angle-is-not-a-clock',
  title: 'Why does the angle advance unevenly?',
  summary: 'Relate time on an elliptical orbit to the area swept out from Earth.',
  outcome: 'Distinguish the angle seen from Earth from an angle that advances uniformly in time.',
  minutes: 3, intro: true, prerequisites: ['state-conversions'], questions: [], illustration: true,
  intuition: 'A clock ticks evenly. Why does a satellite hurry through one end of an oval orbit and linger at the other?',
  figureAfter: 'Equal times sweep equal areas',
  mainFigure: 'sweep-clock',
  conceptFigures: { 'A circle connects the clock to the ellipse': 'auxiliary-circle' },
  concepts: [
    { title: 'Equal times sweep equal areas', text: 'Draw a line from Earth’s centre to a satellite. As the satellite moves, the line covers a patch of the orbit plane. This is what we mean by sweeping out an area. In a two-body orbit equal times sweep out equal areas.\n\nTake two intervals, each one eighth of a lap in time. Each patch covers one eighth of the area inside the ellipse. If a and b are its half-width and half-height, each area is πab ÷ 8, where π is about 3.14. Near Earth the line is shorter, so it has to swing through a bigger angle. Our example uses an eccentricity of 0.25.' },
    { title: 'A clock hand supplies a different angle', text: 'An imaginary clock hand can turn at a steady rate and make one revolution in the orbital period. Its angle measured from the time of closest approach is called the mean anomaly. The actual angle seen from the attracting body is the true anomaly. They agree throughout a circular orbit when measured from the same starting direction.' },
    { title: 'A circle connects the clock to the ellipse', text: 'Draw a helper circle around the ellipse. It touches the two ends of the long axis. In our example the long axis is 20,000 km across. The circle has a radius of 10,000 km and Earth sits a quarter of that radius from its centre.\n\nDraw a line from the satellite to the nearer side of the circle, perpendicular to the long axis. The angle around the centre of the circle from the nearest end of the orbit to this point is the eccentric anomaly. Kepler’s equation links this angle to the clock.' },
  ],
  sources: [sources.gravity, sources.timeOfFlight],
};

export const observingEarth = {
  id: 'orbit-above-a-turning-earth',
  title: 'An orbit above a turning Earth',
  summary: 'Distinguish the path through space, its trace on Earth and the view from a station.',
  outcome: 'Explain why another circuit of an orbit can pass over different ground.',
  minutes: 3, intro: true, prerequisites: ['orbital-time-of-flight'], questions: [], illustration: true,
  intuition: 'Spin a globe under a fixed hoop. When a bead on the hoop comes round again, will it pass above the same town?',
  figureAfter: 'Two views of one motion',
  mainFigure: 'spin-shift',
  conceptFigures: { 'A station has a local sky': 'sky-line' },
  concepts: [
    { title: 'Two views of one motion', text: 'A ground track joins the places directly below the craft. Picture marking each of those places on a turning globe.\n\nOn a circular path 7000 km from Earth’s centre, one circuit takes about 5828.5 seconds. The globe turns 24.35° east during that time. Look down at the next northward crossing of the equator. A different place has come into view.' },
    { title: 'Coordinates depend on what stays still', text: 'An Earth-fixed frame uses axes that turn with the globe. The coordinates of a stationary ground antenna stay nearly constant in it. An inertial frame keeps its axes aligned with distant directions to a useful approximation. Comparing positions between the two frames requires the angle through which Earth has turned at the observation time.' },
    { title: 'A station has a local sky', text: 'Stand at the antenna and look along a level line. This is the local horizon. The angle up from it is called elevation. A nearby roof may block the lowest 10° of the sky. The interval when the satellite rises above this limit and stays in view is a pass. The antenna needs that local view as well as a map of the track.' },
  ],
  sources: [sources.esa, sources.iers],
};

export const predictingMotion = {
  id: 'what-an-orbit-prediction-contains',
  title: 'What goes into an orbit prediction?',
  summary: 'Distinguish the physics that changes a path from the arithmetic that follows it.',
  outcome: 'Identify what changes when a force or the length of a calculation step changes.',
  minutes: 3, intro: true, prerequisites: ['orbital-time-of-flight'], questions: [], illustration: true,
  intuition: 'Two weather apps disagree about where a storm will be tomorrow. Did they use different physics, or did one calculate in shorter steps?',
  figureAfter: 'A prediction starts from an instant',
  mainFigure: 'start-date',
  conceptFigures: { 'A time step changes the calculation': 'step-count' },
  concepts: [
    { title: 'A prediction starts from an instant', text: 'A state gives starting position and velocity together at one instant. At 7.5 km/s, a one-second mistake in that starting time can put the craft about 7.5 km away from the position you expect.\n\nTo propagate an orbit is to follow the state to another time. For a spherical Earth acting alone we can use a formula. That gives us a path to check other calculations against.' },
    { title: 'An extra force changes the physical story', text: 'Earth bulges at the equator, so its pull differs slightly from that of a sphere. Even thin air can push on a low satellite moving through it. A perturbation is a departure from the reference motion due to effects like these. A small change during one circuit can accumulate over many circuits.' },
    { title: 'A time step changes the calculation', text: 'A computer can follow the craft a short time at a time. Each interval is a time step. To predict 120 seconds ahead, try two steps of 60 seconds. Then try four of 30 seconds with the same forces. Shorter steps can reduce calculation error. A force left out at the start stays missing however short the steps become.' },
  ],
  sources: [sources.rk, sources.j2, sources.weather],
};

export const orbitChoices = {
  id: 'what-choosing-an-orbit-means',
  title: 'What does it mean to choose an orbit?',
  summary: 'Connect a spacecraft’s sideways speed to the path it coasts along and the places it can see.',
  outcome: 'Distinguish a transition between orbits from the observing pattern of the resulting orbit.',
  minutes: 3, intro: true, prerequisites: ['ground-tracks-and-visibility'], questions: [], illustration: true,
  intuition: 'A small push on a swing changes how far it reaches on the other side. A short push along an orbit can have its biggest effect on height half a lap later.',
  figureAfter: 'Each coasting path begins with a velocity',
  mainFigure: 'velocity-kick',
  conceptFigures: { 'The effect can appear across the orbit': 'far-end' },
  concepts: [
    { title: 'Each coasting path begins with a velocity', text: 'A coast is the part of the trip with the engine off. The position and velocity at the start of the coast determine the path under gravity. A short firing of the engine is called a burn.\n\nTake a spacecraft on a circle 7000 km from Earth’s centre. Increase its speed along the tangent from 7.546 to 8.004 km/s. If we treat the burn as instantaneous, the speed changes while the position stays the same.' },
    { title: 'The effect can appear across the orbit', text: 'The burn point becomes the nearest point of the new ellipse. Gravity slows the craft as it climbs. By the time it reaches the far end it is 9000 km from Earth’s centre. Leave the engine off and it will fall back towards the original height.' },
    { title: 'The path sets a rhythm on the ground', text: 'Altitude affects the time taken for one circuit. Tilt limits which latitudes the ground track reaches. Earth’s rotation carries other longitudes beneath the orbit between passes. Together these features help explain why a science instrument can see some regions frequently and others rarely.' },
  ],
  sources: [sources.transfer, sources.esa],
};

export const spacecraftServices = {
  id: 'spacecraft-between-ground-contacts',
  title: 'What happens between ground contacts?',
  summary: 'Follow energy, measurements and information through a satellite during one orbit.',
  outcome: 'Describe why a spacecraft needs onboard services and a dated prediction of contact.',
  minutes: 3, intro: true, prerequisites: ['orbit-regimes'], questions: [], illustration: true,
  intuition: 'Take a photograph where there is no phone signal. Where does the picture wait until you can send it?',
  figureAfter: 'The instrument rides on a spacecraft',
  mainFigure: 'store-image',
  conceptFigures: { 'Sunlight and radio contact have different schedules': 'sun-contact' },
  concepts: [
    { title: 'The instrument rides on a spacecraft', text: 'The payload does the work the satellite was sent to do. A camera is one example. The bus is the equipment that keeps the instrument running. It supplies electricity, keeps temperatures in range, points the camera and stores the picture while the station is out of view.' },
    { title: 'Sunlight and radio contact have different schedules', text: 'A satellite can pass into Earth’s shadow, an eclipse. A battery supplies power until sunlight returns. Contact depends on the view from a station, so it follows a different timetable.\n\nImagine a 96-minute orbit with the last 32 minutes in darkness. A station can be in view for six of those minutes. Data recorded in sunlight can reach the ground during the eclipse.' },
    { title: 'The ground also keeps a description of the orbit', text: 'A published orbit record describes motion near a particular date. Its numbers have meaning under a particular prediction model. Pairing the record with the matching model gives an estimated path from which a station can anticipate the next pass.' },
  ],
  sources: [sources.spacecraft, sources.gp],
};

export const observingAnOrbit = {
  id: 'how-we-know-an-orbit',
  title: 'How do we know which orbit a satellite follows?',
  summary: 'Connect what a station measures with the family of orbits that could have produced it.',
  outcome: 'Explain why several observations and an independent check serve different purposes.',
  minutes: 3, intro: true, prerequisites: ['ground-tracks-and-visibility', 'propagation-methods'], questions: [], illustration: true,
  intuition: 'A friend says they are a kilometre away. Can you tell which direction to walk?',
  figureAfter: 'A measurement leaves possibilities open',
  mainFigure: 'range-ring',
  conceptFigures: { 'Evidence has a time horizon': 'held-arc' },
  concepts: [
    { title: 'A measurement leaves possibilities open', text: 'Range means straight-line distance. A single distance leaves many possible directions. On a flat map the two places furthest apart on a circle of radius 1 km are 2 km apart. In space, all points on a sphere around the station have the same range. We still need evidence of direction and speed.' },
    { title: 'A trial orbit makes predictions', text: 'Pick a possible starting position and velocity. Follow that trial orbit to the time of each measurement. Subtract the predicted range from the measured one. The difference is a residual. Orbit determination adjusts the starting state to bring the predictions closer to the measurements, allowing for how well each was measured.' },
    { title: 'Evidence has a time horizon', text: 'Several paths might fit three early readings closely and then separate. Reserve a fourth reading from later in the flight. Predict it before using it. Comparing the forecast with that reading tests how well the path held up over that time.' },
  ],
  sources: [sources.estimation, sources.covariance],
};
