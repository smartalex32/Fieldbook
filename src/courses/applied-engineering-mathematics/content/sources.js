const precalculusUrl = 'https://openstax.org/books/precalculus-2e/pages/';
const calculusUrl = 'https://openstax.org/books/calculus-volume-';
const mit = 'https://ocw.mit.edu/courses/';

export const precalculus = (section, page) => ({
  label: 'OpenStax, Precalculus 2e, ' + section,
  url: precalculusUrl + page,
});

export const calculus = (volume, section, page) => ({
  label: 'OpenStax, Calculus Volume ' + volume + ', ' + section,
  url: calculusUrl + volume + '/pages/' + page,
});

export const linearAlgebra = (lectures, page) => ({
  label: 'MIT OpenCourseWare, 18.06SC Linear Algebra, ' + lectures,
  url: mit + '18-06sc-linear-algebra-fall-2011/pages/' + page + '/',
});

export const differentialEquations = lectures => ({
  label: 'MIT OpenCourseWare, 18.03 Differential Equations, ' + lectures,
  url: mit + '18-03-differential-equations-spring-2010/pages/lecture-notes/',
});

export const si = {
  label: 'BIPM, SI Brochure, 9th ed., §§2.3, 3–5',
  url: 'https://www.bipm.org/en/publications/si-brochure',
};

export const decibels = {
  label: 'NIST SP 811, §8.7 Logarithmic quantities and units',
  url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-8',
};

export const storage = {
  label: 'US EPA, SWMM Hydraulics Reference Manual Addendum, §3.2 Functional Storage Shapes, p. 9',
  url: 'https://www.epa.gov/system/files/documents/2022-02/swmm5-reference-manual-ii-addendum-20220210mas2wr-1.pdf#page=10',
};

export const orifices = {
  label: 'US EPA, SWMM Hydraulics Reference Manual, §6.2 Orifices, eq. 6-3',
  url: 'https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100S9AS.txt',
};
