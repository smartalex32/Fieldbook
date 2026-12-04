const mr = (label, path) => ({
  label: `Lynch & Park, Modern Robotics · ${label}`,
  url: `https://modernrobotics.northwestern.edu/nu-gm-book-resource/${path}/`,
});
const mit = (label, file) => ({
  label: `Tedrake, MIT Robotic Manipulation · ${label}`,
  url: `https://manipulation.csail.mit.edu/${file}.html`,
});
const rep = (label, suffix) => ({
  label, url: `https://raw.githubusercontent.com/ros-infrastructure/rep/master/rep-${suffix}.rst`,
});
const jazzy = (label, path) => ({
  label: `ROS 2 Jazzy documentation · ${label}`,
  url: `https://raw.githubusercontent.com/ros2/ros2_documentation/jazzy/source/Concepts/${path}.rst`,
});
const iso = (label, number) => ({ label, url: `https://www.iso.org/standard/${number}.html` });

export const sources = {
  architecture: mit('Ch. 1 · Simulation and model-based design', 'intro'),
  hardware: mit('Ch. 2 · Arms, end effectors and sensors', 'robot'),
  mobility: mr('§2.2 · Degrees of freedom of a robot', '2-2-degrees-of-freedom-of-a-robot'),
  frames: mr('§3.3.1 · Homogeneous transformation matrices', '3-3-1-homogeneous-transformation-matrices'),
  forward: mit('Ch. 3 · Spatial algebra, forward and differential kinematics', 'pick'),
  dh: { label: 'UPC Robotics I · Robot modelling, standard Denavit–Hartenberg convention', url: 'https://sir.upc.edu/projects/kinematics_dynamics_control_theory/foundations/robotmodelling/robotmodelling.html' },
  inverse: mit('Ch. 6 · Inverse kinematics, trajectory optimisation and sampling', 'trajectories'),
  singularity: mr('§5.3 · Singularities', '5-3-singularities'),
  statics: mr('§5.2 · Statics of open chains', '5-2-statics-of-open-chains'),
  graspFriction: mr('§12.2.1 · Friction', '12-2-1-friction'),
  dynamics: mr('§8.1 · Lagrangian formulation of dynamics', 'chapter-8-1-lagrangian-formulation-of-dynamics-part-1-of-2'),
  control: mit('Ch. 8 · Manipulator control and contact', 'force'),
  tracking: { label: 'Coulter, Implementation of the Pure Pursuit Path Tracking Algorithm · §2, pp. 4–6', url: 'https://publications.ri.cmu.edu/storage/publications/pub_files/pub3/coulter_r_craig_1992_1/coulter_r_craig_1992_1.pdf' },
  locomotion: mit('Ch. 7 · Mobile manipulation and navigation', 'mobile'),
  odometry: mr('§13.4 · Odometry', '13-4-odometry'),
  perception: mit('Ch. 4 · Cameras, depth sensors and geometric pose estimation', 'pose'),
  segmentation: mit('Ch. 9 · Object detection and segmentation', 'segmentation'),
  mobile: { label: 'Stachniss et al., University of Bonn · Mobile Robotics Block', url: 'https://www.ipb.uni-bonn.de/online-training-robotics/index.html' },
  search: { label: 'LaValle, Planning Algorithms · §2.2, Discrete search', url: 'https://lavalle.pl/planning/ch2.pdf' },
  configuration: { label: 'LaValle, Planning Algorithms · §§4.2–4.3, Configuration space and obstacles', url: 'https://lavalle.pl/planning/ch4.pdf' },
  sampling: { label: 'LaValle, Planning Algorithms · §§5.3–5.6, Collision detection, trees and roadmaps', url: 'https://lavalle.pl/planning/ch5.pdf' },
  timeScaling: mr('§9.1–9.2 · Paths, trajectories and polynomial time scaling', '9-1-and-9-2-point-to-point-trajectories-part-1-of-2'),
  behaviour: mit('Ch. 5 · Programming the task level', 'clutter'),
  rep103: rep('REP 103 · Units and coordinate conventions', '0103'),
  rep105: rep('REP 105 · Coordinate frames for mobile platforms', '0105'),
  rep2000: rep('REP 2000 · Jazzy Jalisco target platforms', '2000'),
  nodes: jazzy('Nodes', 'Basic/About-Nodes'),
  topics: jazzy('Topics', 'Basic/About-Topics'),
  services: jazzy('Services', 'Basic/About-Services'),
  actions: jazzy('Actions', 'Basic/About-Actions'),
  qos: jazzy('Quality of Service settings', 'Intermediate/About-Quality-of-Service-Settings'),
  tf2: jazzy('Tf2', 'Intermediate/About-Tf2'),
  nav2: { label: 'Nav2 Jazzy · Navigation Servers', url: 'https://docs.nav2.org/jazzy/getting_started/navigation_concepts/navigation_servers/' },
  moveit: { label: 'MoveIt 2 · Concepts, Rolling documentation', url: 'https://moveit.picknik.ai/main/doc/concepts/concepts.html' },
  lifecycle: { label: 'Biggs & Foote, ROS 2 Design · Managed nodes', url: 'https://raw.githubusercontent.com/ros2/design/gh-pages/articles/node_lifecycle.md' },
  isoRobot: iso('ISO 10218-1:2025 · Public scope for industrial robots', 73933),
  isoCell: iso('ISO 10218-2:2025 · Public scope for industrial applications and cells', 73934),
  isoTruck: iso('ISO 3691-4:2023 · Public scope for driverless industrial trucks and systems', 83545),
  risk: { label: 'OSHA Technical Manual · Industrial robot systems, §§VII–VIII', url: 'https://www.osha.gov/otm/section-4-safety-hazards/chapter-4' },
  binomial: { label: 'NIST Dataplot · One-sided upper exact binomial limit', url: 'https://www.itl.nist.gov/div898/software/dataplot/refman2/auxillar/exacbino.htm' },
};
