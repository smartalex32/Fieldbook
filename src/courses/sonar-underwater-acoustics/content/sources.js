const source = (label, url) => (url ? { label, url } : { label });

export const sources = {
  s44: (section) => source(`IHO · S-44 Standards for Hydrographic Surveys, Ed. 6.2.0 (2024), ${section}`, 'https://iho.int/uploads/user/pubs/standards/s-44/S-44_Edition_6.2.0_adopted.pdf'),
  s5a: (element) => source(`IHO · S-5A Standards of Competence for Category A Hydrographic Surveyors, Ed. 2.0.0 (2026), ${element}`, 'https://iho.int/uploads/user/pubs/standards/s-5/S-5A_Ed%202.0.0_FINAL.pdf'),
  hssd: (section) => source(`NOAA Office of Coast Survey · Hydrographic Survey Specifications and Deliverables 2026.0.03, ${section}`, 'https://nauticalcharts.noaa.gov/publications/documents/HSSD_2026-0-03.pdf'),
  fpm: (section) => source(`NOAA Office of Coast Survey · Field Procedures Manual (2020), ${section}`, 'https://nauticalcharts.noaa.gov/publications/docs/standards-and-requirements/fpm/field_procedures_manual_2020.pdf'),
  soundSpeed: source('NPL · Technical Guides, Speed of sound in sea water: underlying physics (Mackenzie 1981 and UNESCO equations)', 'https://resource.npl.co.uk/acoustics/techguides/soundseawater/underlying-phys.html'),
  absorption: source('NPL · Technical Guides, Underlying physics and mechanisms for the absorption of sound in seawater', 'https://resource.npl.co.uk/acoustics/techguides/seaabsorption/physics.html'),
  noiseGuide: source('NPL · Good Practice Guide for Underwater Noise Measurement (2014), §§2.2.2 and 6.2.3', 'https://eprintspublications.npl.co.uk/6121/1/mgpg133.pdf'),
  mackenzie: source('Mackenzie, K. V. · Nine-term equation for sound speed in the oceans, J. Acoust. Soc. Am. 70(3), 807–812 (1981)', 'https://doi.org/10.1121/1.386920'),
  ainslie: source('Ainslie, M. A. and McColm, J. G. · A simplified formula for viscous and chemical absorption in sea water, J. Acoust. Soc. Am. 103(3), 1671–1672 (1998)', 'https://doi.org/10.1121/1.421258'),
  francois: source('Francois, R. E. and Garrison, G. R. · Sound absorption based on ocean measurements, Part II, J. Acoust. Soc. Am. 72(6), 1879–1890 (1982)', 'https://doi.org/10.1121/1.388673'),
  iso18405: source('ISO 18405:2017 · Underwater acoustics — Terminology (public preview)', 'https://webstore.ansi.org/preview-pages/ISO/preview_ISO%2B18405-2017.pdf'),
  teos: source('IOC, SCOR and IAPSO · TEOS-10, the Thermodynamic Equation of Seawater 2010', 'https://www.teos-10.org/'),
  oceanExplorer: source('NOAA Ocean Exploration · Sonar', 'https://oceanexplorer.noaa.gov/technology/sonar/'),
  passiveMonitoring: source('NOAA Fisheries · Passive Acoustic Technologies Used at the Southeast Fisheries Science Center', 'https://www.fisheries.noaa.gov/southeast/science-data/passive-acoustic-technologies-used-southeast-fisheries-science-center'),
  fisheriesCalibration: source('ICES · Calibration of Acoustic Instruments, Cooperative Research Report 326 (2015), sphere calibration', 'https://swfsc-publications.fisheries.noaa.gov/publications/CR/2015/2015Demer2.pdf#page=37'),
  mit2011: (topic) => source(`MIT OpenCourseWare · 2.011 Introduction to Ocean Science and Engineering (Spring 2006), calendar: ${topic}`, 'https://ocw.mit.edu/courses/2-011-introduction-to-ocean-science-and-engineering-spring-2006/pages/calendar/'),
  mit2682: source('MIT OpenCourseWare · 2.682 Acoustical Oceanography (Spring 2012), syllabus', 'https://ocw.mit.edu/courses/2-682-acoustical-oceanography-spring-2012/pages/syllabus'),
  dosits: (page) => source(`University of Rhode Island · Discovery of Sound in the Sea (DOSITS), ${page}`, 'https://dosits.org/'),
  lurton: (chapter) => source(`Lurton, X. · An Introduction to Underwater Acoustics, 2nd ed., Springer (2010), ${chapter}`, 'https://doi.org/10.1007/978-3-642-13835-5'),
  munk: source('Munk, W. H. · Sound channel in an exponentially stratified ocean, with application to SOFAR, J. Acoust. Soc. Am. 55(2), 220–226 (1974)', 'https://doi.org/10.1121/1.1914492'),
};
