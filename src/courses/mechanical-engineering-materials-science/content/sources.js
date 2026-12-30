// Source entries shared by lessons and the Sources view. Each entry has a label and an https URL.
export function openstax(section, topic, slug) {
  return {
    label: `OpenStax · University Physics, vol. 1, §${section} · ${topic}`,
    url: `https://openstax.org/books/university-physics-volume-1/pages/${slug}`,
  };
}

export const statics = openstax('12.1', 'Conditions for static equilibrium', '12-1-conditions-for-static-equilibrium');
export const staticExamples = openstax('12.2', 'Examples of static equilibrium', '12-2-examples-of-static-equilibrium');
export const oscillations = openstax('15', 'Oscillations', '15-introduction');
export const stressStrain = openstax('12.3', 'Stress, strain and elastic modulus', '12-3-stress-strain-and-elastic-modulus');
export const plasticity = openstax('12.4', 'Elasticity and plasticity', '12-4-elasticity-and-plasticity');

export const mit2001 = {
  label: 'MIT OpenCourseWare · 2.001 Mechanics & Materials I, Fall 2006, syllabus and lecture calendar',
  url: 'https://ocw.mit.edu/courses/2-001-mechanics-materials-i-fall-2006/pages/syllabus/',
};
export const mit2001Readings = {
  label: 'MIT OpenCourseWare · 2.001 Mechanics & Materials I, readings from Hibbeler, Mechanics of Materials, 6th ed.',
  url: 'https://ocw.mit.edu/courses/2-001-mechanics-materials-i-fall-2006/pages/readings/',
};
export const mit3032 = {
  label: 'MIT OpenCourseWare · 3.032 Mechanical Behavior of Materials, Fall 2007, calendar',
  url: 'https://ocw.mit.edu/courses/3-032-mechanical-behavior-of-materials-fall-2007/pages/calendar/',
};
export const mit3032Syllabus = {
  label: 'MIT OpenCourseWare · 3.032 Mechanical Behavior of Materials, Fall 2007, syllabus',
  url: 'https://ocw.mit.edu/courses/3-032-mechanical-behavior-of-materials-fall-2007/pages/syllabus/',
};
export const mit311 = {
  label: 'MIT OpenCourseWare · 3.11 Mechanics of Materials, Fall 1999, modules on beams, stress analysis, fracture and composites',
  url: 'https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/pages/modules/',
};
export const roylance = {
  label: 'David Roylance · Mechanics of Materials, MIT 3.11 course textbook (PDF)',
  url: 'https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/resources/3_11_f_99_coursetextbook_pdf/',
};
export const tensileChapter = {
  label: 'David Roylance · MIT 3.11, Stress–Strain Curves, pp. 2–5, offset yield, necking and true stress',
  url: 'https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/d4ea545640f151bb66e6d8bc0ba55ed4_MIT3_11F99_ss.pdf#page=2',
};
export const pressureVessels = {
  label: 'David Roylance · MIT 3.11, Pressure Vessels, pp. 2–5, cylindrical shells and end restraints',
  url: 'https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/082fcd712adffa589a670f9f8dfdd49a_MIT3_11F99_pv.pdf#page=2',
};
export const fatigueChapter = {
  label: 'David Roylance · MIT 3.11, Fatigue, pp. 3–7, S–N curves, Goodman, Miner and crack growth',
  url: 'https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/f678e01017186c53d45845ad93c07938_MIT3_11F99_fatigue.pdf#page=3',
};
export const finiteElementAssembly = {
  label: 'Klaus-Jürgen Bathe · MIT 2.092, lecture 3, Analysis of Solids/Structures and Fluids, pp. 1–3, stiffness assembly and reactions',
  url: 'https://ocw.mit.edu/courses/2-092-finite-element-analysis-of-solids-and-fluids-i-fall-2009/d44c7a907a0577610667821c3f6f98fb_MIT2_092F09_lec03.pdf',
};
export const gridConvergence = {
  label: 'David E. Thompson · NASA/TM-2005-213453, p. 17, Richardson extrapolation and observed convergence order',
  url: 'https://ntrs.nasa.gov/api/citations/20050199072/downloads/20050199072.pdf#page=21',
};
export const mit3091 = {
  label: 'MIT OpenCourseWare · 3.091SC Introduction to Solid-State Chemistry, Fall 2010, syllabus',
  url: 'https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/pages/syllabus/',
};
export const structuralSteel = {
  label: 'SSAB · A36 plate (ASTM A36 minimum yield 36 ksi, tensile 58–80 ksi)',
  url: 'https://www.ssab.com/en-us/brands-and-products/commercial-steel/structural-steel/astm-a36',
};
export const thermalExpansion = {
  label: 'HyperPhysics · Thermal expansion coefficients at 20 °C',
  url: 'https://hyperphysics.gsu.edu/hbase/Tables/thexp.html',
};
export const titanium = {
  label: 'TIMET · TIMETAL 6-4 datasheet, annealed bar',
  url: 'https://www.timet.com/documents/datasheets/alpha-and-beta-alloys/timetal-6-4.pdf',
};
export const alumina = {
  label: 'CoorsTek · Ceramic sensor components, typical properties of AD-995',
  url: 'https://www.coorstek.com/media/4218/ceramic-sensor-components.pdf#page=2',
};
export const astmE8 = {
  label: 'ASTM International · E8/E8M-24 Standard Test Methods for Tension Testing of Metallic Materials',
  url: 'https://store.astm.org/e0008_e0008m-24.html',
};
export const astmE399 = {
  label: 'ASTM International · E399 Linear-Elastic Plane-Strain Fracture Toughness of Metallic Materials',
  url: 'https://store.astm.org/standards/e399',
};
export const astmE466 = {
  label: 'ASTM International · E466-21 Conducting Force Controlled Constant Amplitude Axial Fatigue Tests of Metallic Materials',
  url: 'https://store.astm.org/e0466-21.html',
};
export const astmE647 = {
  label: 'ASTM International · E647 Measurement of Fatigue Crack Growth Rates, public scope',
  url: 'https://store.astm.org/e0647-24.html',
};
export const fatigueNotes = {
  label: 'Stanford University · ME111 lecture 26, fatigue, endurance limit and the Goodman line',
  url: 'https://web.stanford.edu/class/me111/handouts/lecture_26.pdf',
};
export const phaseDiagrams = {
  label: 'University of Washington · MSE 170 lecture 17, eutectic systems and the lever rule',
  url: 'https://courses.washington.edu/mse170/lecture_notes/zhangF08/Lecture17-MR2008.pdf',
};
export const ironCarbon = {
  label: 'University of Washington · MSE 170 lecture 18, iron–carbon diagram, eutectoid and pearlite',
  url: 'https://courses.washington.edu/mse170/lecture_notes/rolandiF08/Lecture18-MR2008.pdf',
};
export const crystalData = {
  label: 'University of Kiel · Introduction to Materials Science, 4.2.2 Being iron',
  url: 'https://www.tf.uni-kiel.de/matwis/amat/iss/kap_4/backbone/r4_2_2.html',
};
export const ashbySelection = {
  label: 'Ansys Education Resources · Material selection lecture unit (performance indices)',
  url: 'https://ansys.com/content/dam/web/academic/education-resources/2025r1/material-selection-lecture-unit-pptselen25.pdf',
};
export const ashbyIndexLines = {
  label: 'Ansys Granta Selector · Charts of multiple index lines, stiffness-limited tie, beam and panel',
  url: 'https://ansyshelp.ansys.com/public/Views/Secured/Granta/v251/en/Selector/sel_edu/multiple_index_lines.html',
};
export const ashbyData = {
  label: 'Ansys Education Resources · Mike Ashby, Material property data for engineering materials, 5th ed.',
  url: 'https://Ansys.com/content/dam/amp/2021/august/webpage-requests/education-resources-dam-upload-batch-2/material-property-data-for-eng-materials-BOKENGEN21.pdf',
};
export const asce7 = {
  label: 'American Society of Civil Engineers · ASCE/SEI 7 Minimum Design Loads and Associated Criteria',
  url: 'https://www.asce.org/publications-and-news/asce-7',
};
export const eurocodes = {
  label: 'BSI · BS EN 1990:2002+A1:2005, Eurocode. Basis of structural design',
  url: 'https://knowledge.bsigroup.com/products/eurocode-basis-of-structural-design',
};
export const corrosionCost = {
  label: 'AMPP · IMPACT Study, International Measures of Prevention, Application, and Economics of Corrosion Technologies',
  url: 'https://www.ampp-impact.org/',
};
export const vv10 = {
  label: 'ASME · V&V 10-2019, Standard for Verification and Validation in Computational Solid Mechanics, public overview',
  url: 'https://www.asme.org/codes-standards/find-codes-standards/standard-for-verification-and-validation-in-computational-solid-mechanics/2019',
};
export const bucklingLecture = {
  label: 'MIT OpenCourseWare · 16.001 Unified Engineering, Fall 2021, lectures 33–35 Buckling of beams',
  url: 'https://ocw.mit.edu/courses/16-001-unified-engineering-materials-and-structures-fall-2021/mit16_001_f21_lec33lec34lec35.pdf',
};
export const effectiveLength = {
  label: 'University of Michigan · ARCH 324 lecture unit 2, column buckling and effective-length factors',
  url: 'https://deepblue.lib.umich.edu/bitstream/handle/2027.42/64938/lectures-1/arch324-w09-lecture-unit2.pdf',
};
export const corrosionMarine = {
  label: 'MIT OpenCourseWare · 2.017J Design of Electromechanical Robotic Systems, Fall 2009, lecture notes on corrosion',
  url: 'https://ocw.mit.edu/courses/2-017j-design-of-electromechanical-robotic-systems-fall-2009/resources/mit2_017jf09_corrosion',
};
export const corrosionForms = {
  label: 'MIT OpenCourseWare · 22.39 Integration of Reactor Design, Operations and Safety, Fall 2006, lecture 22 on corrosion',
  url: 'https://ocw.mit.edu/courses/22-39-integration-of-reactor-design-operations-and-safety-fall-2006/resources/lec22_rb',
};

export const polymerTable = {
  label: 'Portland State University · Glass transition and melting temperatures',
  url: 'https://web.cecs.pdx.edu/~wernc/ME240F20/files/ME240%20Lecture%202%208ed.pdf#page=42',
};
export const solderDiagram = {
  label: 'Bucknell University · Transition temperatures, lead–tin phase diagram',
  url: 'https://www.departments.bucknell.edu/chem_eng/engr240/lab%20handouts/lab%20A%20-%20transition%20temperatures.pdf#page=2',
};
export const steelDiagram = {
  label: 'Florida International University · Phase diagrams, iron and cementite',
  url: 'https://web.eng.fiu.edu/wangc/EGN3365-9.pdf#page=52',
};
export const growthThreshold = {
  label: 'Nippon Steel · Fatigue of railway axles, measured thresholds at zero stress ratio',
  url: 'https://www.nipponsteel.com/en/tech/report/nssmc/pdf/105-10.pdf#page=5',
};

export const kaiserTube = {
  label: 'Kaiser Aluminum · Tube and Pipe Alloy 6061, typical mechanical properties',
  url: 'https://online.kaiseraluminum.com/depot/PublicProductInformation/Document/1071/Kaiser_Aluminum_6061_Pipe_Tube.pdf#page=1',
};
export const galvanicSeries = {
  label: 'NASA Kennedy Space Center · Forms of corrosion, galvanic series and dissimilar metals',
  url: 'https://public.ksc.nasa.gov/corrosion/forms-of-corrosion/',
};
