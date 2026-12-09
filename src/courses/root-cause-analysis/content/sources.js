export const doe = section => ({
  label: 'U.S. Department of Energy RCA Guidance · ' + section,
  url: 'https://www.energy.gov/ehss/articles/doe-ne-std-1004-92',
});

export const asq = (title, page = 'root-cause-analysis/tools') => ({
  label: 'ASQ · ' + title,
  url: 'https://asq.org/quality-resources/' + page,
});

export const sre = {
  label: 'Google SRE · Postmortem Culture: Learning from Failure',
  url: 'https://sre.google/sre-book/postmortem-culture/',
};

export const nasa = {
  label: 'NASA Fault Tree Handbook with Aerospace Applications · Logic and qualitative analysis',
  url: 'https://s3vi.ndc.nasa.gov/ssri-kb/static/resources/Fault%20Tree%20Handbook_NASA.pdf',
};
