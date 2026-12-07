export function universityPhysics(volume, chapter, topic, page = chapter + '-introduction') {
  return {
    label: `OpenStax · University Physics, vol. ${volume}, ch. ${chapter} · ${topic}`,
    url: `https://openstax.org/books/university-physics-volume-${volume}/pages/${page}`,
  };
}

export const si = {
  label: 'BIPM · The International System of Units, 9th edition',
  url: 'https://www.bipm.org/en/publications/si-brochure',
};

export const gum = {
  label: 'JCGM 100:2008 · Guide to the Expression of Uncertainty in Measurement, §§4–5',
  url: 'https://www.bipm.org/en/doi/10.59161/jcgm100-2008e',
};

export const fluidDynamics = {
  label: 'MIT OpenCourseWare · 2.06 Fluid Dynamics, lecture calendar',
  url: 'https://ocw.mit.edu/courses/2-06-fluid-dynamics-spring-2013/pages/calendar/',
};

export const heatTransfer = {
  label: 'MIT OpenCourseWare · 2.051 Introduction to Heat Transfer, lectures 1–3 and 7–11',
  url: 'https://ocw.mit.edu/courses/2-051-introduction-to-heat-transfer-fall-2015/pages/calendar/',
};

export const cfd = {
  label: 'NASA Glenn · Tutorial on CFD Verification and Validation',
  url: 'https://www.grc.nasa.gov/www/wind/valid/tutorial/tutorial.html',
};

export function feynman(volume, chapter, topic) {
  return {
    label: `Feynman, Leighton and Sands · The Feynman Lectures on Physics, vol. ${volume}, ch. ${chapter} · ${topic}`,
    url: `https://www.feynmanlectures.caltech.edu/${volume}_${String(chapter).padStart(2, '0')}.html`,
  };
}

export const gasFlow = {
  label: 'NASA Glenn · Density Effects',
  url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/density-effects/',
};

export const choking = {
  label: 'NASA Glenn · Mass Flow Rate Equations',
  url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/mass-flow-rate-equations/',
};
