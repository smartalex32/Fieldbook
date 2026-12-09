const davisUrl = 'https://advancedirrigation.ucdavis.edu/teaching/syllabus-ENG-106';
const georgiaUrl = 'https://syllabus.gatech.edu/sites/default/files/2026-11/ISyE%203025%20Spring%202027%20Syllabus.pdf';

export const davis = topics => ({ label: `UC Davis ENG 106 · ${topics}`, url: davisUrl });
export const georgia = topics => ({ label: `Georgia Tech ISyE 3025 · ${topics}`, url: georgiaUrl });
export const nist = chapters => ({ label: `NIST Handbook 135e2025 · ${chapters}`, url: 'https://doi.org/10.6028/NIST.HB.135e2025' });
export const nptel = weeks => ({ label: `IIT Roorkee NPTEL Engineering Economic Analysis · ${weeks}`, url: 'https://onlinecourses-archive.nptel.ac.in/noc18_me35/preview' });
