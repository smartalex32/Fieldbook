const mit = 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/';
const boyd = 'https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf';

export const orLecture = (lecture, topic) => ({
  label: `Orlin and Nasrabadi, MIT 15.053 (2013), lecture ${lecture} · ${topic}`,
  url: mit + 'pages/lecture-notes/',
});

export const convexBook = (section, topic, pdfPage) => ({
  label: `Boyd and Vandenberghe, Convex Optimization (2004), §${section} · ${topic}`,
  url: boyd + '#page=' + pdfPage,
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
export const decisionModels = {
  label: 'Freund, Rudin and Vielma, MIT 15.060 (2014) · Lectures 6 and 14',
  url: 'https://ocw.mit.edu/courses/15-060-data-models-and-decisions-fall-2014/pages/lecture-summaries/',
};
