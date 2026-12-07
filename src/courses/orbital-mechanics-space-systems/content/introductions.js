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
  figureAfter: 'Sideways motion carries the satellite past the ground',
  concepts: [
    { title: 'Gravity reaches above the atmosphere', text: 'A satellite is an object moving around another body under gravity. The Moon is a natural satellite of Earth. An artificial satellite can coast with its engine off. At each instant Earth pulls it towards the centre, just as Earth pulls a dropped stone.' },
    { title: 'Sideways motion carries the satellite past the ground', text: 'At a given instant the satellite has a direction of travel. Without gravity it would continue along a straight line in that direction. As time passes, gravity bends its path inward. With sufficient sideways speed and a path clear of the surface and appreciable air resistance, it can keep falling around Earth.' },
    { title: 'An arrow can change while its length stays the same', text: 'Velocity describes both speed and direction. An arrow drawn along the path shows the direction, and its length can represent the speed. On a circular orbit the speed stays steady while the arrow keeps turning. Acceleration is the rate at which velocity changes, so the satellite accelerates even on that circle.' },
  ],
  sources: [spaceFlight],
};

export const geometry = {
  id: 'describing-an-orbit',
  title: 'What information describes an orbit?',
  summary: 'Separate the shape of a path, its tilt in space and a satellite’s place along it.',
  outcome: 'Explain why drawing an ellipse leaves the satellite’s position undetermined.',
  minutes: 3, intro: true, prerequisites: ['conic-trajectories'], questions: [], illustration: false,
  concepts: [
    { title: 'An ellipse can be lifted off the page', text: 'A closed two-body orbit lies in a flat plane. An ellipse drawn on a transparent sheet has a size and a stretch. Tilting or turning the sheet changes where that path lies in space while preserving both its size and its stretch.' },
    { title: 'There is a reference for each angle', text: 'For an Earth orbit, the equator supplies a reference plane. The tilted orbit crosses this plane twice on a circuit. The crossing where the satellite moves north gives a landmark for describing the orientation. Within the tilted plane, the nearest point to Earth supplies a second landmark unless the orbit is circular.' },
    { title: 'The moving dot needs a date', text: 'Many satellites could occupy the same path at different places. A set of orbital elements uses distances, a measure of stretch and angles to specify the path and one satellite’s place at a particular instant. This instant is called the epoch.' },
  ],
  sources: [sources.esa, sources.timeOfFlight],
};

export const orbitalClock = {
  id: 'why-orbital-angle-is-not-a-clock',
  title: 'Why does the angle advance unevenly?',
  summary: 'Relate time on an elliptical orbit to the area swept out from Earth.',
  outcome: 'Distinguish the angle seen from Earth from an angle that advances uniformly in time.',
  minutes: 3, intro: true, prerequisites: ['state-conversions'], questions: [], illustration: false,
  concepts: [
    { title: 'Equal times sweep equal areas', text: 'Picture a line joining Earth’s centre to the satellite. As the satellite moves, the line sweeps out a narrow fan. In the two-body model it sweeps equal areas in equal times. Close to Earth the line is shorter, so it must swing through a larger angle in the same time.' },
    { title: 'A clock hand supplies a different angle', text: 'An imaginary clock hand can turn at a steady rate and make one revolution in the orbital period. Its angle measured from the time of closest approach is called the mean anomaly. The actual angle seen from the attracting body is the true anomaly. They agree throughout a circular orbit when measured from the same starting direction.' },
    { title: 'A circle connects the clock to the ellipse', text: 'A circle drawn around the ellipse touches its two ends along the long axis. Projecting the satellite onto that circle along a line perpendicular to the long axis defines a third angle at the circle’s centre, the eccentric anomaly. Kepler’s equation relates this angle to the clock hand. The geometry then locates the satellite.' },
  ],
  sources: [sources.gravity, sources.timeOfFlight],
};

export const observingEarth = {
  id: 'orbit-above-a-turning-earth',
  title: 'An orbit above a turning Earth',
  summary: 'Distinguish the path through space, its trace on Earth and the view from a station.',
  outcome: 'Explain why another circuit of an orbit can pass over different ground.',
  minutes: 3, intro: true, prerequisites: ['orbital-time-of-flight'], questions: [], illustration: false,
  concepts: [
    { title: 'Two views of one motion', text: 'Imagine a transparent globe turning inside a fixed hoop that represents a circular orbit. A bead travels around the hoop. Mark the globe directly below the bead at successive instants. This trail on the surface is the ground track. By the time the bead completes a lap, the globe has turned under it.' },
    { title: 'Coordinates depend on what stays still', text: 'An Earth-fixed frame uses axes that turn with the globe. The coordinates of a stationary ground antenna stay nearly constant in it. An inertial frame keeps its axes aligned with distant directions to a useful approximation. Comparing positions between the two frames requires the angle through which Earth has turned at the observation time.' },
    { title: 'A station has a local sky', text: 'At the station, up points away from the surface and the horizon divides the local sky from the ground. A pass is the interval during which the satellite is visible above a chosen elevation angle. The ground track and the view from the antenna describe different aspects of the same orbit.' },
  ],
  sources: [sources.esa, sources.iers],
};

export const predictingMotion = {
  id: 'what-an-orbit-prediction-contains',
  title: 'What goes into an orbit prediction?',
  summary: 'Distinguish the physics that changes a path from the arithmetic that follows it.',
  outcome: 'Identify what changes when a force or the length of a calculation step changes.',
  minutes: 3, intro: true, prerequisites: ['orbital-time-of-flight'], questions: [], illustration: false,
  concepts: [
    { title: 'A prediction starts from an instant', text: 'To propagate an orbit means to start with a position and velocity at a known time and follow their evolution to another time. For an ideal spherical Earth acting alone, a formula gives a complete orbit. Its smooth curve provides a reference against which more complicated predictions can be compared.' },
    { title: 'An extra force changes the physical story', text: 'Earth bulges at the equator, so its pull differs slightly from that of a sphere. Even thin air can push on a low satellite moving through it. A perturbation is a departure from the reference motion due to effects like these. A small change during one circuit can accumulate over many circuits.' },
    { title: 'A time step changes the calculation', text: 'A computer can advance a state through short intervals, estimating how velocity and position change within each one. Each interval is a time step. Shorter steps can reduce the error in following a chosen force model. Any force omitted from that model remains absent at every step.' },
  ],
  sources: [sources.rk, sources.j2, sources.weather],
};

export const orbitChoices = {
  id: 'what-choosing-an-orbit-means',
  title: 'What does it mean to choose an orbit?',
  summary: 'Connect a spacecraft’s sideways speed to the path it coasts along and the places it can see.',
  outcome: 'Distinguish a transition between orbits from the observing pattern of the resulting orbit.',
  minutes: 3, intro: true, prerequisites: ['ground-tracks-and-visibility'], questions: [], illustration: false,
  concepts: [
    { title: 'Each coasting path begins with a velocity', text: 'With the engine off, a spacecraft follows the path set by its present position, velocity and gravity. A period of thrust changes its velocity. When thrust ends, the spacecraft coasts along the path associated with its new state. The old and new paths meet at the burn point in the idealisation of a very short burn.' },
    { title: 'The effect can appear across the orbit', text: 'A small forward push on an initially circular orbit increases speed immediately. In the ideal two-body picture, the burn location becomes the closest point on the new ellipse. The spacecraft reaches a higher altitude later, as it coasts around the ellipse.' },
    { title: 'The path sets a rhythm on the ground', text: 'Altitude affects the time taken for one circuit. Tilt limits which latitudes the ground track reaches. Earth’s rotation carries other longitudes beneath the orbit between passes. Together these features help explain why a science instrument can see some regions frequently and others rarely.' },
  ],
  sources: [sources.transfer, sources.esa],
};

export const spacecraftServices = {
  id: 'spacecraft-between-ground-contacts',
  title: 'What happens between ground contacts?',
  summary: 'Follow energy, measurements and information through a satellite during one orbit.',
  outcome: 'Describe why a spacecraft needs onboard services and a dated prediction of contact.',
  minutes: 3, intro: true, prerequisites: ['orbit-regimes'], questions: [], illustration: false,
  concepts: [
    { title: 'The instrument rides on a spacecraft', text: 'The payload is the part carried to do the mission’s work, such as a camera or a temperature sensor. The supporting spacecraft, often called the bus, supplies electricity, keeps temperatures in range, points the instrument and stores the measurements. These services continue as the ground turns out of view.' },
    { title: 'Sunlight and radio contact have different schedules', text: 'Earth can shade a spacecraft during part of an orbit. A battery can supply electricity in that interval. A radio link has its own interval when the spacecraft and station can communicate. Data collected outside contact can wait in memory, so the times of collection and delivery may differ.' },
    { title: 'The ground also keeps a description of the orbit', text: 'A published orbit record describes motion near a particular date. Its numbers have meaning under a particular prediction model. Pairing the record with the matching model gives an estimated path from which a station can anticipate the next pass.' },
  ],
  sources: [sources.spacecraft, sources.gp],
};

export const observingAnOrbit = {
  id: 'how-we-know-an-orbit',
  title: 'How do we know which orbit a satellite follows?',
  summary: 'Connect what a station measures with the family of orbits that could have produced it.',
  outcome: 'Explain why several observations and an independent check serve different purposes.',
  minutes: 3, intro: true, prerequisites: ['ground-tracks-and-visibility', 'propagation-methods'], questions: [], illustration: false,
  concepts: [
    { title: 'A measurement leaves possibilities open', text: 'A station can measure range, the distance to the spacecraft. At one instant every point on a sphere around the station has the same range. A range alone leaves the direction and velocity uncertain. Measurements over time and from different viewpoints can narrow the possibilities.' },
    { title: 'A trial orbit makes predictions', text: 'A candidate position and velocity imply a path and therefore a predicted range for each recorded observation. The observed value minus the predicted value is a residual. Orbit determination uses these differences and a model of measurement quality to estimate which starting state fits the observations.' },
    { title: 'Evidence has a time horizon', text: 'Several trial orbits may agree closely during a short observation interval and then separate later. The spread allowed by the observations matters when forecasting a pass. Measurements held aside from the fit give a separate check on how well the forecast describes what happened.' },
  ],
  sources: [sources.estimation, sources.covariance],
};
