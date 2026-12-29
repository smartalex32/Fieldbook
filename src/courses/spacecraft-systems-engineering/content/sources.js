// Lesson-level references. The course plan records access dates, inspected status and the
// facts each source supports. Books carry no URL unless a stable DOI exists.
const source = (label, url) => (url ? { label, url } : { label });
const soaBase = 'https://www.nasa.gov/smallsat-institute/sst-soa/';

export const sources = {
  msis: source('NRLMSIS 2.1 · global mean density estimates from the Space Environment course using pymsis', 'https://swxtrec.github.io/pymsis/'),
  atmosphere: source('ECSS · ECSS-E-ST-10-04C, Table G-4, JB-2006 atmospheric densities', 'https://www.spenvis.oma.be/ecss/e_st_10_04c/ecss_18_09_04.htm'),
  mit: (topic) => source(`MIT OpenCourseWare · 16.851 Satellite Engineering (Fall 2003), calendar: ${topic}`, 'https://ocw.mit.edu/courses/16-851-satellite-engineering-fall-2003/pages/calendar/'),
  soaIndex: source('NASA · State-of-the-Art of Small Spacecraft Technology (2026)', soaBase),
  soaPlatforms: (section) => source(`NASA · State-of-the-Art of Small Spacecraft Technology, 2.0 Complete Spacecraft Platforms, ${section}`, soaBase + 'platforms'),
  soaPower: (section) => source(`NASA · State-of-the-Art of Small Spacecraft Technology, 3.0 Power, ${section}`, soaBase + 'power/'),
  soaPropulsion: (section) => source(`NASA · State-of-the-Art of Small Spacecraft Technology, 4.0 In-Space Propulsion, ${section}`, soaBase + 'in-space_propulsion/'),
  soaGnc: (section) => source(`NASA · State-of-the-Art of Small Spacecraft Technology, 5.0 Guidance, Navigation, and Control, ${section}`, soaBase + 'guidance-navigation-and-control/'),
  soaStructures: (section) => source(`NASA · State-of-the-Art of Small Spacecraft Technology, 6.0 Structures, Materials, and Mechanisms, ${section}`, soaBase + 'structures-materials-and-mechanisms/'),
  soaThermal: (section) => source(`NASA · State-of-the-Art of Small Spacecraft Technology, 7.0 Thermal Control, ${section}`, soaBase + 'thermal-control/'),
  soaAvionics: (section) => source(`NASA · State-of-the-Art of Small Spacecraft Technology, 8.0 Small Spacecraft Avionics (archived), ${section}`, soaBase + 'small-spacecraft-avionics/'),
  soaCommunications: source('NASA · State-of-the-Art of Small Spacecraft Technology, §9.2.4 Communications Design Considerations', soaBase + 'soa-communications/'),
  linkEquation: source('NASA Technical Reports Server · Suitability of ANSI Standards for Quantifying Communication Satellite System Performance, appendix', 'https://ntrs.nasa.gov/citations/19890010985'),
  inertia: source('OpenStax · University Physics Volume 1, §10.5 Calculating Moments of Inertia', 'https://openstax.org/books/university-physics-volume-1/pages/10-5-calculating-moments-of-inertia'),
  gevs: (section) => source(`NASA GSFC · GSFC-STD-7000B General Environmental Verification Standard (2021), ${section}`, 'https://standards.nasa.gov/standard/GSFC/GSFC-STD-7000'),
  std5001: source('NASA · NASA-STD-5001B w/Change 3, Structural Design and Test Factors of Safety for Spaceflight Hardware (2022)', 'https://standards.nasa.gov/standard/NASA/NASA-STD-5001'),
  ecssTesting: source('ECSS · ECSS-E-ST-10-03C Rev.1 Testing (31 May 2022)', 'https://ecss.nl/standard/ecss-e-st-10-03c-rev-1-testing-31-may-2022/'),
  seh: (section) => source(`NASA · Systems Engineering Handbook, ${section}`, 'https://www.nasa.gov/reference/systems-engineering-handbook/'),
  cds: source('Cal Poly CubeSat Program · CubeSat Design Specification, Rev. 14.1 (February 2022)', 'https://www.cubesat.org/cubesatinfo'),
  sigma: source('NIST · CODATA value: Stefan–Boltzmann constant', 'https://physics.nist.gov/cgi-bin/cuu/Value?sigma'),
  boltzmann: source('NIST · 2022 CODATA recommended values, Boltzmann constant', 'https://physics.nist.gov/cuu/pdf/wallet_2022.pdf'),
  isp: source('NASA Glenn Research Center · Specific Impulse', 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/specific-impulse/'),
  earth: source('NASA NSSDCA · Earth Fact Sheet', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'),
  ccsds: source('CCSDS · 133.0-B-2 Space Packet Protocol, §4.1.3', 'https://ccsds.org/Pubs/133x0b2e2.pdf'),
  fccDisposal: source('US Federal Communications Commission · FCC 22-74, paragraph 18 and Appendix A', 'https://docs.fcc.gov/public/attachments/FCC-22-74A1_Rcd.pdf'),
  orbitalDebris: source('NASA · NASA-STD-8719.14C Process for Limiting Orbital Debris (2021), requirement 4.4-2', 'https://standards.nasa.gov/standard/NASA/NASA-STD-871914'),
  markley: (chapter) => source(`Markley, F. L. and Crassidis, J. L. · Fundamentals of Spacecraft Attitude Determination and Control, Springer (2014), ${chapter}`, 'https://doi.org/10.1007/978-1-4939-0802-8'),
  smad: (chapter) => source(`Wertz, J. R., Everett, D. F. and Puschell, J. J. (eds) · Space Mission Engineering: The New SMAD, Microcosm Press (2011), ${chapter}`),
  fss: (chapter) => source(`Fortescue, P., Swinerd, G. and Stark, J. (eds) · Spacecraft Systems Engineering, 4th ed., Wiley (2011), ${chapter}`),
  gilmore: (chapter) => source(`Gilmore, D. G. (ed.) · Spacecraft Thermal Control Handbook, Vol. I, 2nd ed., Aerospace Press (2002), ${chapter}`),
};
