const nasaDesign = 'https://www.nasa.gov/reference/4-0-system-design-processes/';
const nasaRealization = 'https://www.nasa.gov/reference/5-0-product-realization/';
const nasaManagement = 'https://www.nasa.gov/reference/6-0-crosscutting-technical-management/';
const nasaAppendix = 'https://www.nasa.gov/reference/system-engineering-handbook-appendix/';
const syllabus = 'https://hub.ireb.org/media/pages/resources/cpre-foundation-level-syllabus/9c084b1cfd-1787039954/cpre_foundationlevel_syllabus_en_v.3.3.0.pdf';

export const source = {
  iso: { label: 'REQ-01 · ISO/IEC/IEEE 29148:2018, public abstract and preview contents', url: 'https://www.iso.org/standard/72089.html' },
  incose: { label: 'REQ-02 · INCOSE Guide to Writing Requirements v4 Summary Sheet, pp. 1–4, 7', url: 'https://www.incose.org/docs/default-source/working-groups/requirements-wg/guidetowritingrequirements/incose_rwg_gtwr_v4_summary_sheet.pdf?sfvrsn=73644bc7_2' },
  nasa: (section, url = nasaDesign) => ({ label: 'REQ-03 · NASA Systems Engineering Handbook, rev. 2, ' + section, url }),
  realization: nasaRealization,
  management: nasaManagement,
  appendix: nasaAppendix,
  wiegers: { label: 'REQ-04 · Wiegers and Beatty, Software Requirements, 3rd ed., publisher contents', url: 'https://www.microsoftpressstore.com/store/software-requirements-9780735679627' },
  ears: { label: 'REQ-05 · Mavin, Easy Approach to Requirements Syntax, The EARS Patterns', url: 'https://alistairmavin.com/ears/' },
  sysml: { label: 'REQ-06 · OMG SysML 2.0 Part 1, formal/2026-03-02, §§7.21, 7.24, 9.6', url: 'https://www.omg.org/spec/SysML/2.0/Language/PDF' },
  api: { label: 'REQ-06 · OMG Systems Modeling API and Services 1.0, About and Normative Documents', url: 'https://www.omg.org/spec/SystemsModelingAPI/1.0/About-SystemsModelingAPI' },
  needs: { label: 'REQ-07 · SEBoK, Stakeholder Needs Definition', url: 'https://sebokwiki.org/wiki/Stakeholder_Needs_Definition' },
  system: { label: 'REQ-07 · SEBoK, System Requirements Definition', url: 'https://sebokwiki.org/wiki/System_Requirements_Definition' },
  managing: { label: 'REQ-07 · SEBoK, Requirements Management', url: 'https://sebokwiki.org/wiki/Requirements_Management' },
  ireb: section => ({ label: 'REQ-08 · IREB CPRE Foundation Level syllabus v3.3.0, ' + section, url: syllabus }),
  handbook: section => ({ label: 'REQ-08 · IREB Foundation Level Handbook v1.2, ' + section, url: 'https://cockpit.ireb.org/media/pages/downloads/cpre-foundation-level-handbook/943ee4272d-1730296596/cpre_foundationlevel_handbook_en_v1.2.pdf' }),
  scenario: { label: 'REQ-09 · CMU SEI, Deriving Architectural Tactics, §2.1, p. 5', url: 'https://insights.sei.cmu.edu/documents/704/2003_005_001_14213.pdf' },
  moscow: { label: 'REQ-10 · Agile Business Consortium, What is MoSCoW Prioritization?', url: 'https://www.agilebusiness.org/resource/what-is-moscow-prioritization/' },
  wsjf: { label: 'REQ-11 · Scaled Agile, Weighted Shortest Job First, definition', url: 'https://framework.scaledagile.com/wsjf/' },
  gherkin: { label: 'REQ-12 · Cucumber, Gherkin Reference, Given, When, Then', url: 'https://cucumber.io/docs/gherkin/reference/' },
  scrum: { label: 'REQ-13 · Scrum Guide, November 2020, Scrum Artifacts and Definition of Done', url: 'https://scrumguides.org/scrum-guide.html' },
  gitlab: { label: 'REQ-14 · GitLab Docs, Requirements management, test reports and tier', url: 'https://docs.gitlab.com/user/project/requirements/' },
  reports: { label: 'REQ-14 · GitLab Docs, Unit test reports, JUnit and job status', url: 'https://docs.gitlab.com/ci/testing/unit_test_reports/' },
  node: { label: 'REQ-15 · Node.js v24, Test reporters', url: 'https://nodejs.org/docs/latest-v24.x/api/test.html#test-reporters' },
  sysml1: { label: 'REQ-16 · OMG SysML 1.7, normative specification, ch. 16', url: 'https://www.omg.org/spec/SysML/1.7/About-SysML' },
};
