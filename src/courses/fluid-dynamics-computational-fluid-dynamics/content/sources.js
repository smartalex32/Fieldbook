export const sources = {
  fluids: { label: 'MIT 2.06 Fluid Dynamics · Course description', url: 'https://ocw.mit.edu/courses/2-06-fluid-dynamics-spring-2013/' },
  calendar: { label: 'MIT 2.06 Fluid Dynamics · Calendar, lectures 1 and 5–12', url: 'https://ocw.mit.edu/courses/2-06-fluid-dynamics-spring-2013/pages/calendar/' },
  numerics: { label: 'Technical University of Denmark · Computational Fluid Dynamics, objectives and content', url: 'https://lifelonglearning.dtu.dk/en/civil-and-mechanical-engineering/single-course/computational-fluid-dynamics/' },
  methods: { label: 'University of Trieste · CFD and Computational Methods, slides 7–9', url: 'https://moodle2.units.it/pluginfile.php/755496/mod_resource/content/10/Present_TCFD_handout.pdf#page=4' },
  mach: { label: 'NASA Glenn · Role of the Mach Number', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/role-of-the-mach-number/' },
  plate: { label: 'NASA Glenn NPARC archive · Laminar Flat Plate, comparison data', url: 'https://www.grc.nasa.gov/www/wind/valid/fplam/fplam.html' },
  pipe: { label: 'SimScale · Laminar Pipe Flow, setup and Table 4', url: 'https://www.simscale.com/docs/validation-cases/hagen-poiseuille-flow/' },
  su2: { label: 'SU2 · Turbulent NACA 0012, resources and run instructions', url: 'https://su2code.github.io/tutorials/Inc_Turbulent_NACA0012/' },
  su2Study: { label: 'Economon et al. · AIAA 2018-3111, section IV.D and figure 4', url: 'https://su2code.github.io/documents/AIAA-2018-3111.pdf#page=17' },
  airfoil: { label: 'Turbulence Model Benchmarking Working Group · 2D NACA 0012 validation and experimental data', url: 'https://tmbwg.github.io/turbmodels/naca0012_val.html' },
  tunnelFile: { label: 'Gregory and O’Reilly · Digitized upper-surface pressure data, R&M 3726', url: 'https://tmbwg.github.io/turbmodels/NACA0012_validation/CP_Gregory_expdata.dat' },
  verification: { label: 'NASA Glenn NPARC · Verification Assessment', url: 'https://www.grc.nasa.gov/www/wind/valid/tutorial/verassess.html' },
  grid: { label: 'NASA Glenn NPARC · Examining Spatial (Grid) Convergence', url: 'https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html' },
  validation: { label: 'NASA Glenn NPARC · Validation Assessment', url: 'https://www.grc.nasa.gov/www/wind/valid/tutorial/valassess.html' },
  tracer: { label: 'Kilpatrick and Wilson, US Geological Survey · Measurement of Time of Travel in Streams by Dye Tracing', url: 'https://pubs.usgs.gov/publication/twri03A9' },
  flap: { label: 'preCICE · Perpendicular flap tutorial, setup and coupling', url: 'https://precice.org/tutorials-perpendicular-flap' },
  implicit: { label: 'preCICE · Step 6, Implicit coupling', url: 'https://precice.org/couple-your-code-implicit-coupling' },
};

export const routes = {
  physics: '#course/physics-for-engineers/pressure-and-buoyancy',
  rates: '#course/applied-engineering-mathematics/rates-and-derivatives',
  meshes: '#course/computational-geometry/mesh-generation-and-simplification',
  error: '#course/numerical-methods/error-and-convergence',
  verification: '#course/verification-validation-accreditation/numerical-verification',
  scaling: '#course/hpc/hpc-strong-weak-scaling',
};
