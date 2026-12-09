// Lesson references. Section citations name the chapter or section a lesson relies on.
export const pozar = section => ({
  label: 'David M. Pozar · Microwave Engineering, 4th ed. (Wiley, 2012), ' + section,
  url: 'https://www.wiley.com/en-us/Microwave%20Engineering%2C%204th%20Edition-p-9781118213636',
});

export const balanis = section => ({
  label: 'Constantine A. Balanis · Antenna Theory: Analysis and Design, 4th ed. (Wiley, 2016), ' + section,
  url: 'https://www.wiley.com/en-us/antenna-theory-analysis-and-design-4th-edition-p-9781119178996',
});

export const orfanidis = section => ({
  label: 'Sophocles J. Orfanidis · Electromagnetic Waves and Antennas, Rutgers University (open text), ' + section,
  url: 'https://eceweb1.rutgers.edu/~orfanidi/ewa/ewa-2up.pdf',
});

export const ellingson = section => ({
  label: 'Steven W. Ellingson · Electromagnetics, Vol. 2 (Virginia Tech Publishing, 2020), ' + section,
  url: 'https://doi.org/10.21061/electromagnetics-vol-2',
});

export const mit = lectures => ({
  label: 'David H. Staelin · Electromagnetics and Applications, MIT OpenCourseWare 6.013 (2009), ' + lectures,
  url: 'https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/MIT6_013S09_chap10.pdf',
});

export const ieee145 = {
  label: 'IEEE Std 145-2025 · IEEE Standard for Definitions of Terms for Antennas (superseding 145-2013), terms for pattern, directivity, gain and polarisation',
  url: 'https://standards.ieee.org/ieee/145/7742/',
};

export const ieee149 = section => ({
  label: 'IEEE Std 149-2021 · IEEE Recommended Practice for Antenna Measurements, ' + section,
  url: 'https://standards.ieee.org/ieee/149/6667/',
});

export const keysightErrors = {
  label: 'Keysight · Applying Error Correction to Vector Network Analyzer Measurements, Application Note 5965-7709E, one-port calibration and effects of adapters',
  url: 'https://www.keysight.com/th/en/assets/7018-06761/application-notes/5965-7709.pdf',
};

export const keysightVna = {
  label: 'Keysight · Understanding the Fundamental Principles of Vector Network Analysis, Application Note 5965-7707E, reflectometer and S-parameter measurement',
  url: 'https://www.keysight.com/zz/en/assets/7018-06841/application-notes/5965-7707.pdf',
};

export const constants = {
  label: 'BIPM · The International System of Units, defining constants (speed of light, Boltzmann constant)',
  url: 'https://www.bipm.org/en/measurement-units/si-defining-constants',
};

export const vacuumImpedance = {
  label: 'NIST · CODATA value, characteristic impedance of vacuum Z₀ = 376.730 313 412(59) Ω',
  url: 'https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf#page=45',
};

export const freeSpace = {
  label: 'ITU-R P.525-5 (11/2024) · Calculation of free-space attenuation, Annex §2.3',
  url: 'https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.525-5-202411-I%21%21PDF-E.pdf',
};

export const ismBands = {
  label: 'ITU Radio Regulations, footnote 5.150, and ITU-R SM.1896-2 · Frequency ranges for ISM applications, 2 400–2 500 MHz',
  url: 'https://www.itu.int/dms_pubrec/itu-r/rec/sm/R-REC-SM.1896-2-202608-I%21%21PDF-E.pdf',
};

export const hydrogenLine = {
  label: 'L. Essen, R. W. Donaldson, M. J. Bangham & E. G. Hope · Frequency of the hydrogen maser, Nature 229, 110–111 (1971)',
  url: 'https://doi.org/10.1038/229110a0',
};

export const waveguideTable = {
  label: 'RF Essentials · Rectangular waveguide dimensions and recommended bands (WR-90, WR-62, WR-42), vendor table of the EIA/IEC series',
  url: 'https://rfessentials.com/resources/waveguide-dimensions/',
};

export const chu = {
  label: 'L. J. Chu · Physical limitations of omni-directional antennas, Journal of Applied Physics 19, 1163–1175 (1948)',
  url: 'https://doi.org/10.1063/1.1715038',
};

export const mclean = {
  label: 'James S. McLean · A re-examination of the fundamental limits on the radiation Q of electrically small antennas, IEEE Trans. Antennas and Propagation 44(5), 672–676 (1996)',
  url: 'https://doi.org/10.1109/8.496253',
};

export const yaghjian = {
  label: 'A. D. Yaghjian & S. R. Best · Impedance, bandwidth, and Q of antennas, IEEE Trans. Antennas and Propagation 53(4), 1298–1324 (2005)',
  url: 'https://doi.org/10.1109/TAP.2005.844443',
};

export const ruze = {
  label: 'John Ruze · Antenna tolerance theory — a review, Proceedings of the IEEE 54(4), 633–640 (1966)',
  url: 'https://doi.org/10.1109/PROC.1966.4784',
};

export const hammerstad = {
  label: 'E. Hammerstad & O. Jensen · Accurate models for microstrip computer-aided design, IEEE MTT-S International Microwave Symposium Digest (1980)',
  url: 'https://doi.org/10.1109/MWSYM.1980.1124303',
};

export const dolph = {
  label: 'C. L. Dolph · A current distribution for broadside arrays which optimizes the relationship between beam width and side-lobe level, Proceedings of the IRE 34(6), 335–348 (1946)',
  url: 'https://doi.org/10.1109/JRPROC.1946.225956',
};

export const wilkinson = {
  label: 'Ernest J. Wilkinson · An N-way hybrid power divider, IRE Trans. Microwave Theory and Techniques 8(1), 116–118 (1960)',
  url: 'https://doi.org/10.1109/TMTT.1960.1124668',
};

export const yee = {
  label: 'Kane S. Yee · Numerical solution of initial boundary value problems involving Maxwell’s equations in isotropic media, IEEE Trans. Antennas and Propagation 14(3), 302–307 (1966)',
  url: 'https://doi.org/10.1109/TAP.1966.1138693',
};

export const mur = {
  label: 'Gerrit Mur · Absorbing boundary conditions for the finite-difference approximation of the time-domain electromagnetic-field equations, IEEE Trans. Electromagnetic Compatibility 23(4), 377–382 (1981)',
  url: 'https://doi.org/10.1109/TEMC.1981.303970',
};

export const connectors = {
  label: 'IEEE Std 287.1-2021 · IEEE Standard for Precision Coaxial Connectors, Part 1, general requirements and specifications',
  url: 'https://standards.ieee.org/ieee/287.1/7729/',
};


export const taflove = {
  label: 'Allen Taflove & Susan C. Hagness · Computational Electrodynamics: The Finite-Difference Time-Domain Method, 3rd ed. (Artech House, 2005), Ch. 3–4, grid equations, stability and dispersion, and Ch. 6, absorbing boundaries',
  url: 'https://uk.artechhouse.com/Computational-Electrodynamics-Third-Edition-P1916.aspx',
};

export const kildal = {
  label: 'Per-Simon Kildal · Foundations of Antenna Engineering, §§4.4.3–4.4.5, pp. 144–145 (Huygens source), using the directivity integral of §2.4.3',
  url: 'https://www.kildal.se/wp-content/uploads/2017/03/Kildal-FoAE-1703-color-Cover.pdf#page=168',
};

export const hornGeometry = {
  label: 'Sophocles J. Orfanidis · Electromagnetic Waves and Antennas, §21.2, eqs. (21.2.1)–(21.2.9), aperture dimensions and phase error',
  url: 'https://eceweb1.rutgers.edu/~orfanidi/ewa/ch21.pdf#page=4',
};

export const terminatedTwoPort = {
  label: 'Michael Steer · Fundamentals of Microwave and RF Design, §7.3.3, input reflection of a terminated two-port',
  url: 'https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Fundamentals_of_Microwave_and_RF_Design_(Steer)/07:_Microwave_Network_Analysis/7.03:_Scattering_Parameters',
};

export const keysightTimeDomain = {
  label: 'Keysight VNA Help · Time Domain, Measurement Response Resolution and Measurement Range and Alias Responses',
  url: 'https://helpfiles.keysight.com/csg/NA520xA/Time/TimeDomain.htm',
};

export const passivity = {
  label: 'Bjørn Gustavsen · Fast passivity enforcement for S-parameter models, IEEE Trans. Advanced Packaging 33(1) (2010), §II, p. 258',
  url: 'https://www.sintef.no/globalassets/project/power-systems/publications/fast-passivity-enforcement-for-s-parameter-models-by-perturbation-of-residue-matrix-eigenvaluesjp13.pdf#page=2',
};

export const validationUncertainty = {
  label: 'NIST IR 8298 · A Summary of Industrial Verification, Validation, and Uncertainty Quantification Procedures, p. 14, comparison error and validation uncertainty',
  url: 'https://nvlpubs.nist.gov/nistpubs/ir/2020/NIST.IR.8298.pdf#page=21',
};

export const planeWavePolarisation = {
  label: 'Uday Khankhoje · EE6323 Wireless System Design, IIT Madras, Plane waves, polarisation and propagation',
  url: 'https://www.ee.iitm.ac.in/uday/notes/wsd/waves.html',
};
