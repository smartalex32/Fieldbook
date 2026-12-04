const mit = 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/';
const boyd = 'https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf';

const orLectureFiles = {
  2: 'd244065e2dce13f23254035a14586d6c',
  3: '56f54ffad5796b9459b260c5138930c5',
  4: '6894404cdfa3a78ae351d8f458af5025',
  5: '32b25e3b5058d23335e27a34e948e5f5',
  6: '8fead641e2eee52dc7de15c68a9effab',
  9: '0e12054262ebd006b30149ea0ba1ccb8',
  10: '994cbaeb3ba44ca864de668cdf3c3dcc',
  11: 'aa983ed5875f13b3c8f4aa963a68e2b4',
  12: '1f26dafa0483e3283ff5a3774f7fc194',
  13: 'ef77e2d86d8419f73494d2970ab76acf',
  15: '74617247a52e2731836e2ec3ff783525',
  16: '687225c151d8cc8254dcb8b07e5f9ce2',
  17: 'ad6650acdf97013e60e559903d8d25fa',
  18: '4dd30003fe23dc89d27f55b500c15d15',
  19: 'b68f3b255275ffa42099958e373248b1',
};

export const orLecture = (lecture, pages, topic) => ({
  label: `Orlin and Nasrabadi, MIT 15.053 (2013), L${lecture}, slides ${pages} · ${topic}`,
  url: `${mit}${orLectureFiles[lecture]}_MIT15_053S13_lec${lecture}.pdf#page=${parseInt(pages, 10)}`,
});

export const convexBook = (section, pages, topic) => ({
  label: `Boyd and Vandenberghe, Convex Optimization (2004), §${section}, pp. ${pages} · ${topic}`,
  url: boyd + '#page=' + (parseInt(pages, 10) + 14),
});

export const scipyLP = {
  label: 'SciPy 1.15.3 · linprog methods, results and marginal conventions',
  url: 'https://docs.scipy.org/doc/scipy-1.15.3/reference/generated/scipy.optimize.linprog.html',
};
export const scipyMIP = {
  label: 'SciPy 1.15.3 · milp options, statuses and bounds',
  url: 'https://docs.scipy.org/doc/scipy-1.15.3/reference/generated/scipy.optimize.milp.html',
};
export const cpSat = {
  label: 'Google OR-Tools · CP-SAT domains and solver statuses',
  url: 'https://developers.google.com/optimization/cp/cp_solver',
};
export const jobShop = {
  label: 'Google OR-Tools · Job shop scheduling and makespan',
  url: 'https://developers.google.com/optimization/scheduling/job_shop',
};
export const simulationValidation = {
  label: 'Sargent, Verification and Validation of Simulation Models (2008), §§6–9',
  url: 'https://www.informs-sim.org/wsc08papers/018.pdf#page=5',
};
