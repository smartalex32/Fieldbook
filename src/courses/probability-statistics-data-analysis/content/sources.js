export const openIntro = (section, pages) => ({
  label: 'Diez, Çetinkaya-Rundel & Barr, OpenIntro Statistics, 4th ed. · ' + section + ' (pp. ' + pages + ')',
  url: 'https://www.openintro.org/go/?id=os4_tablet',
});

export const nist = (section, path) => ({
  label: 'NIST/SEMATECH e-Handbook · ' + section,
  url: 'https://www.itl.nist.gov/div898/handbook/' + path,
});

export const harvard = (lectures) => ({
  label: 'Blitzstein, Harvard Stat 110 · ' + lectures,
  url: 'https://projects.iq.harvard.edu/sites/projects.iq.harvard.edu/files/stat110/files/stat110harvarditunesusyllabus.pdf#page=1',
});

export const measurement = {
  label: 'Taylor & Kuyatt, NIST Technical Note 1297 · §§3–6 and Appendix A',
  url: 'https://doi.org/10.6028/NIST.TN.1297',
};

export const asa = {
  label: 'Wasserstein & Lazar · The ASA Statement on p-Values, principles 1–6 (pp. 131–132)',
  url: 'https://doi.org/10.1080/00031305.2016.1154108',
};
