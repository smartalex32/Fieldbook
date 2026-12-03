const references = {
  feedback: ['Åström and Murray, Feedback Systems, 2nd ed. draft v3.0h', 'https://www.cds.caltech.edu/~murray/books/AM05/pdf/fbs-public_25Sep16.pdf'],
  robotics: ['Lynch and Park, Modern Robotics, May 2017 author preprint', 'https://hades.mech.northwestern.edu/images/b/b2/MR-2up.pdf'],
  pursuit: ['Coulter, Implementation of the Pure Pursuit Path Tracking Algorithm, CMU-RI-TR-92-01', 'https://publications.ri.cmu.edu/storage/publications/pub_files/pub3/coulter_r_craig_1992_1/coulter_r_craig_1992_1.pdf'],
  inertial: ['Woodman, An introduction to inertial navigation, UCAM-CL-TR-696', 'https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-696.pdf'],
  gnss: ['ESA Navipedia, GNSS Basic Observables', 'https://gssc.esa.int/navipedia/index.php/GNSS_Basic_Observables'],
  positioning: ['ESA Navipedia, An intuitive approach to the GNSS positioning', 'https://gssc.esa.int/navipedia/index.php/An_intuitive_approach_to_the_GNSS_positioning'],
  spacecraft: ['NASA Small Spacecraft Technology State of the Art, §5 Guidance, Navigation, and Control', 'https://www.nasa.gov/smallsat-institute/sst-soa/guidance-navigation-and-control/'],
  lqr: ['Tedrake, Underactuated Robotics, Ch. 8 Linear Quadratic Regulators', 'https://underactuated.mit.edu/lqr.html'],
  mpc: ['Tedrake, Underactuated Robotics, Ch. 10 Trajectory Optimization', 'https://underactuated.mit.edu/trajopt.html'],
  verification: ['NASA-STD-7009B, Standard for Models and Simulations', 'https://standards.nasa.gov/standard/nasa/nasa-std-7009'],
};

export function cite(key, section) {
  const [label, url] = references[key];
  return { label: label + ', ' + section, url };
}
