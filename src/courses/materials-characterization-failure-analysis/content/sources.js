const source = (label, url) => ({ label, url });

export const sources = {
  iitm: source('S. Sankaran, IIT Madras/NPTEL · Material Characterization, weeks 1–12', 'https://onlinecourses-archive.nptel.ac.in/noc19_mm08/preview'),
  iitg: source('IIT Guwahati · Chemical Engineering course structure, CL 513 and CL 514', 'https://www.iitg.ac.in/acad/CourseStructure/clpst.html'),
  mit: source('MIT 3.014 · Materials Laboratory, sections on crystal structures, thermodynamic properties and materials vibrations', 'https://ocw.mit.edu/courses/3-014-materials-laboratory-fall-2006/pages/labs/'),
  mechanics: source('MIT 3.032 · Mechanical Behavior of Materials, stress and strain, plasticity, creep, fracture and fatigue', 'https://ocw.mit.edu/courses/3-032-mechanical-behavior-of-materials-fall-2007/pages/lecture-notes/'),
  fracture: source('D. Roylance, MIT 3.11 · Tensile response, yield and fracture modules', 'https://ocw.mit.edu/courses/3-11-mechanics-of-materials-fall-1999/pages/modules/'),
  tensileData: source('Habib, Weaver, Mates and Levine, NIST (2022) · AM Bench IN625 tensile data v1.0.0, specimen T3', 'https://doi.org/10.18434/mds2-2760'),
  impact: source('NIST Technical Note 2158 · Charpy transition curves, §3', 'https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.2158.pdf#page=10'),
  hardness: source('NIST SRM 2831 · Vickers indentation hardness, certificate page 1', 'https://tsapps.nist.gov/srmext/certificates/2831.pdf'),
  uncertainty: source('JCGM 100:2008 · Guide to the Expression of Uncertainty in Measurement, §§5.1–5.2', 'https://doi.org/10.59161/JCGM100-2008E'),
  nist: source('D. R. Black et al., NIST · Certification of Standard Reference Material 660c', 'https://www.nist.gov/publications/certification-standard-reference-material-660c-powder-diffraction'),
  npl: source('NPL and National Graphene Institute · Characterisation of the Structure of Graphene, Good Practice Guide 145', 'https://eprintspublications.npl.co.uk/8654/1/mgpg145.pdf'),
  eds: source('JEOL · Energy dispersive X-ray spectroscopy, sampled volume and peak identification', 'https://www.jeol.com/words/semterms/20121024.013500.php'),
  backscatter: source('JEOL · Backscattered electron, composition and channeling contrast', 'https://www.jeol.com/words/emterms/20121023.083257.php'),
  nde: source('P. A. Howell, NASA Langley · NDE Methods and Capabilities Handbook, composite defects and inspection limits', 'https://ntrs.nasa.gov/citations/20205002325'),
  damage: source('NASA Langley · Nondestructive Damage Characterization, ultrasound, CT and compression after impact', 'https://ddtrb.larc.nasa.gov/damage-characterization/'),
  detection: source('NASA-STD-5009C · Scope of nondestructive evaluation for fracture-critical metallic components', 'https://standards.nasa.gov/node/249'),
  ultrasound: source('ISO 16810:2024 · Ultrasonic testing general principles and scope', 'https://www.iso.org/standard/86362.html'),
  radiography: source('ASNT · Radiographic testing, basic principles and limitations', 'https://www.asnt.org/what-is-nondestructive-testing/methods/radiographic-testing'),
  corrosion: source('NASA Kennedy Space Center · Forms of Corrosion, galvanic attack and pitting', 'https://public.ksc.nasa.gov/corrosion/forms-of-corrosion/'),
  surfaces: source('NASA CR-2166 · Abstract, fracture surface evidence and obscured origins', 'https://ntrs.nasa.gov/api/citations/19730006841/downloads/19730006841.pdf#page=2'),
};
