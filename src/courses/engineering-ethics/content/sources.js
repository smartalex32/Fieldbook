const reference = (title, url) => section => ({ label: section ? title + ' · ' + section : title, url });

export const engineeringCouncil = reference(
  'Engineering Council and Royal Academy of Engineering, Statement of Ethical Principles (2026)',
  'https://www.engc.org.uk/resources-and-guidance/guidance-for-the-profession/ethical-principles',
);
export const nspe = reference(
  'National Society of Professional Engineers, Code of Ethics for Engineers (2019)',
  'https://www.nspe.org/sites/default/files/resources/pdfs/Ethics/CodeofEthics/NSPECodeofEthicsforEngineers.pdf',
);
export const ohio = reference(
  'Ohio Administrative Code, Code of Ethics for Engineers and Surveyors',
  'https://codes.ohio.gov/ohio-administrative-code/chapter-4733-35',
);
export const cisa = reference(
  'US Cybersecurity and Infrastructure Security Agency, Coordinated Vulnerability Disclosure Program guidance announcement (2026)',
  'https://content.govdelivery.com/accounts/USDHSCISA/bulletins/420a485',
);
export const gsa = reference(
  'US General Services Administration, Vulnerability Disclosure Policy',
  'https://www.gsa.gov/website-information/vulnerability-disclosure-policy?gsaredirect=vulnerability-disclosure-policy',
);
export const researchMisconduct = reference(
  'US Public Health Service Policies on Research Misconduct, 42 CFR Part 93',
  'https://www.ecfr.gov/current/title-42/chapter-I/subchapter-H/part-93',
);
export const belmont = reference(
  'National Commission for the Protection of Human Subjects of Biomedical and Behavioral Research, The Belmont Report',
  'https://www.hhs.gov/ohrp/regulations-and-policy/belmont-report/read-the-belmont-report/index.html',
);
export const commonRule = reference(
  'US Basic HHS Policy for Protection of Human Research Subjects, 45 CFR Part 46 Subpart A',
  'https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-A/part-46/subpart-A',
);
export const gdpr = reference(
  'European Union, Regulation (EU) 2016/679, General Data Protection Regulation',
  'https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/',
);
export const wipo = reference(
  'World Intellectual Property Organization, What Is Intellectual Property?',
  'https://www.wipo.int/en/web/about-ip',
);
export const epa = reference(
  'US Environmental Protection Agency, Sustainable Materials Management Basics',
  'https://www.epa.gov/smm/sustainable-materials-management-basics',
);
export const nist = reference(
  'National Institute of Standards and Technology, AI Risk Management Framework 1.0 (2023)',
  'https://doi.org/10.6028/NIST.AI.100-1',
);
