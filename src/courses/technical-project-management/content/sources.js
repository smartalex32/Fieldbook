const gaoSchedule = 'https://www.gao.gov/assets/gao-16-89g.pdf';
const gaoCost = 'https://www.gao.gov/assets/gao-20-195g.pdf';
const nasaSchedule = 'https://ntrs.nasa.gov/api/citations/20110012668/downloads/20110012668.pdf';

export const scheduleSource = (section, page) => ({
  label: 'GAO Schedule Assessment Guide · ' + section,
  url: gaoSchedule + '#page=' + (page + 14),
});
export const costSource = (section, page) => ({
  label: 'GAO Cost Estimating and Assessment Guide · ' + section,
  url: gaoCost + '#page=' + (page + 12),
});
export const nasaSource = (section, page) => ({
  label: 'NASA Schedule Management Handbook · ' + section,
  url: nasaSchedule + '#page=' + (page + 11),
});
export const technicalPlanning = {
  label: 'NASA Systems Engineering Handbook · §6.1 Technical Planning',
  url: 'https://www.nasa.gov/reference/6-1-technical-planning/',
};
export const pertSource = {
  label: 'Hendrickson and Au · Project Management for Construction §11.2',
  url: 'https://www.cmu.edu/cee/projects/PMbook/11_Advanced_Scheduling_Techniques.html',
};
export const compressionSource = {
  label: 'Hendrickson and Au · Project Management for Construction §11.4',
  url: 'https://www.cmu.edu/cee/projects/PMbook/11_Advanced_Scheduling_Techniques.html',
};
export const scrumSource = {
  label: 'The Scrum Guide · Scrum Theory, Scrum Events and Scrum Artifacts',
  url: 'https://scrumguides.org/scrum-guide.html',
};
