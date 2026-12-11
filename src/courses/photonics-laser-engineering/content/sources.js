const mit = 'https://www.ocw.mit.edu/courses/6-974-fundamentals-of-photonics-quantum-electronics-spring-2006';
const mitNotes = mit + '/bf3bdeb971819ddc9c68719d28bb2745_classnotes.pdf';
const optics = 'https://ocw.mit.edu/courses/2-71-optics-spring-2014/pages/calendar/';

export const source = {
  syllabus: { label: 'Kärtner, MIT 6.974 Fundamentals of Photonics (2006), lecture inventory', url: mit + '/pages/lecture-notes/' },
  waves: { label: 'Kärtner, MIT 6.974, chapter 2, classical waves, resonators and guides', url: mit + '/resources/chapter2/' },
  coherence: { label: 'Kärtner, MIT 6.974, §2.3.1, interference and coherence', url: mitNotes + '#page=67' },
  passiveResonator: { label: 'Kärtner, MIT 6.974, §2.3.7, passive Fabry–Pérot transmission and finesse', url: mitNotes + '#page=82' },
  lasers: { label: 'Kärtner, MIT 6.974, chapter 7, optical amplifiers and lasers', url: mit + '/resources/chapter7/' },
  optics: { label: 'Fang, MIT 2.71 Optics (2014), ray and wave optics sequence', url: optics },
  communications: { label: 'UCF CREOL OSE 6474, Fundamentals of Optical Fiber Communications, topics 1–9', url: 'https://creol.ucf.edu/academics/courses/course-schedule/details/?courseid=186' },
  gaussian: { label: 'Day and Stubenrauch, NBS Technical Note 1001 (1978), §3.1, Gaussian radius and divergence', url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1001.pdf#page=14' },
  constants: { label: 'NIST, 2022 CODATA recommended constants, Table XXXII, exact c, h and elementary charge', url: 'https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf#page=44' },
  fibre: { label: 'ITU-T Recommendation G.652 (2024), §§1, 6.5 and tables 1–2, single-mode fibre and cable cutoff', url: 'https://www.itu.int/epublications/publication/itu-t-g-652-2024-08-characteristics-of-a-single-mode-optical-fibre-and-cable' },
  photodiodes: { label: 'Hamamatsu, Si Photodiodes, §2, sensitivity, response and noise', url: 'https://www.hamamatsu.com/content/dam/hamamatsu-photonics/sites/documents/99_SALES_LIBRARY/ssd/si_pd_kspd9001e.pdf' },
  safety: { label: 'OSHA, Laser Hazards, hazard recognition and product classes', url: 'https://www.osha.gov/laser-hazards/hazards' },
  iecProduct: { label: 'International Electrotechnical Commission, IEC 60825-1 (2014), product classification', url: 'https://webstore.iec.ch/en/publication/3587' },
  iecFibre: { label: 'International Electrotechnical Commission, IEC 60825-2 (2021), optical fibre system hazard assessment', url: 'https://webstore.iec.ch/en/publication/29858' },
  ansiSafety: { label: 'ANSI Z136.1-2022, American National Standard for Safe Use of Lasers, public scope', url: 'https://webstore.ansi.org/standards/lia/ansiz1362022' },
  hazardTerms: { label: 'OSHA, archived Guidelines for Laser Safety and Hazard Assessment, terminology', url: 'https://www.osha.gov/enforcement/directives/std-01-05-001' },
  absorbance: { label: 'Harvey, Instrumental Analysis, §13.2, Beer’s law and its limits', url: 'https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Instrumental_Analysis_%28LibreTexts%29/13%3A_Introduction_to_Ultraviolet_Visible_Absorption_Spectrometry/13.02%3A_Beer%27s_Law' },
  nistLength: { label: 'Beers and Penzes, The NIST Length Scale Interferometer (1999), §§2.4.1 and 3.6.3.2', url: 'https://nvlpubs.nist.gov/nistpubs/jres/104/3/html/j43bee.htm' },
  fringes: { label: 'Lawall, NIST (2001), How Accurately Can Your Interferometer Interpolate Fringes?', url: 'https://www.nist.gov/publications/how-accurately-can-your-interferometer-interpolate-fringes-0' },
  imaging: { label: 'Florida State University, Molecular Expressions Microscopy Primer, resolution criteria', url: 'https://micro.magnet.fsu.edu/primer/digitalimaging/deconvolution/deconresolution.html' },
  lidar: { label: 'U.S. Geological Survey, What is LiDAR?, pulse time of flight', url: 'https://dmsdata.cr.usgs.gov/lidar-monitoring/what-is-lidar' },
  rings: { label: 'Beausoleil, Large-scale integrated photonics for high-performance interconnects (2011), Fig. 10 and text following Eq. 8', url: 'https://people.engr.tamu.edu/spalermo/ecen689_oi/large_scale_integrated_photonics_beausoleil_emtech_2011.pdf#page=16' },
  nonlinear: { label: 'Jacob S. Levy, Integrated Nonlinear Optics in Silicon Nitride Waveguides and Resonators, Cornell (2011), §8.2.1', url: 'https://ecommons.cornell.edu/bitstream/1813/30764/1/jsl77.pdf#page=119' },
};
