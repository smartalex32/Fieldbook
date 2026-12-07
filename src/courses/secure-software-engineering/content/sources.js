const asvs = 'https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/';
const ssdf = 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf';

export const ASVS = {
  scope: ['Using the ASVS', '0x03-What-is-the-ASVS.md'],
  encoding: ['V1 Encoding and Sanitization', '0x10-V1-Encoding-and-Sanitization.md'],
  validation: ['V2 Validation and Business Logic', '0x11-V2-Validation-and-Business-Logic.md'],
  browser: ['V3 Web Frontend Security', '0x12-V3-Web-Frontend-Security.md'],
  api: ['V4 API and Web Service', '0x13-V4-API-and-Web-Service.md'],
  files: ['V5 File Handling', '0x14-V5-File-Handling.md'],
  authentication: ['V6 Authentication', '0x15-V6-Authentication.md'],
  sessions: ['V7 Session Management', '0x16-V7-Session-Management.md'],
  authorisation: ['V8 Authorization', '0x17-V8-Authorization.md'],
  tokens: ['V9 Self-contained Tokens', '0x18-V9-Self-contained-Tokens.md'],
  delegation: ['V10 OAuth and OIDC', '0x19-V10-OAuth-and-OIDC.md'],
  crypto: ['V11 Cryptography', '0x20-V11-Cryptography.md'],
  transport: ['V12 Secure Communication', '0x21-V12-Secure-Communication.md'],
  configuration: ['V13 Configuration', '0x22-V13-Configuration.md'],
  data: ['V14 Data Protection', '0x23-V14-Data-Protection.md'],
  design: ['V15 Secure Coding and Architecture', '0x24-V15-Secure-Coding-and-Architecture.md'],
  logging: ['V16 Security Logging and Error Handling', '0x25-V16-Security-Logging-and-Error-Handling.md'],
};

export function asvsSource(chapter) {
  const [label, file] = ASVS[chapter];
  return { label: 'OWASP ASVS 5.0.0, ' + label, url: asvs + file };
}

export function ssdfSource(practices) {
  return { label: 'NIST SP 800-218, SSDF 1.1, ' + practices, url: ssdf };
}

export const primary = {
  principles: { label: 'Saltzer and Schroeder, The Protection of Information in Computer Systems, §I.A.3', url: 'https://www.cs.virginia.edu/~evans/cs551/saltzer/' },
  dfd: { label: 'Microsoft Learn, Create a Threat Model Using Data-Flow Diagram Elements', url: 'https://learn.microsoft.com/en-us/training/modules/tm-create-a-threat-model-using-foundational-data-flow-diagram-elements/' },
  stride: { label: 'Microsoft Learn, STRIDE threat modelling', url: 'https://learn.microsoft.com/en-us/security/benchmark/azure/mcsb-v2-devops-security#ds-11-implement-stride-based-threat-modeling' },
  tree: { label: 'Schneier, Attack Trees, AND/OR nodes', url: 'https://www.schneier.com/academic/archives/1999/12/attack_trees.html' },
  zeroTrust: { label: 'NIST SP 800-207, Zero Trust Architecture, §2', url: 'https://csrc.nist.gov/pubs/sp/800/207/final' },
  jdbc: { label: 'Oracle Java SE 25, PreparedStatement', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.sql/java/sql/PreparedStatement.html' },
  math: { label: 'Oracle Java SE 25, Math.multiplyExact', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Math.html' },
  react: { label: 'React DOM, HTML and text rendering', url: 'https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html' },
  authenticators: { label: 'NIST SP 800-63B-4, Authentication and Authenticator Management, §§2, 3.1.1 and 5', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
  attributes: { label: 'NIST SP 800-162, Attribute Based Access Control, §2', url: 'https://csrc.nist.gov/pubs/sp/800/162/upd2/final' },
  oauth: { label: 'IETF RFC 9700, OAuth 2.0 Security Best Current Practice, §2', url: 'https://www.rfc-editor.org/rfc/rfc9700.html#section-2' },
  oidc: { label: 'OpenID Connect Core 1.0 errata set 2, §§2–3', url: 'https://openid.net/specs/openid-connect-core-1_0.html' },
  jwt: { label: 'IETF RFC 8725, JSON Web Token Best Current Practices, §3', url: 'https://www.rfc-editor.org/rfc/rfc8725.html#section-3' },
  containers: { label: 'NIST SP 800-190, Application Container Security Guide, §§4–5', url: 'https://doi.org/10.6028/NIST.SP.800-190' },
  provenance: { label: 'SLSA v1.2 Build Track, verifying artifacts', url: 'https://slsa.dev/spec/v1.2/verifying-artifacts' },
  inventory: { label: 'CISA/NSA/ODNI, Managing Open Source Software and Software Bill of Materials', url: 'https://www.cisa.gov/sites/default/files/2024-08/ESF_SECURING_THE_SOFTWARE_SUPPLY_CHAIN%20RECOMMENDED%20PRACTICES%20FOR%20MANAGING%20OPEN%20SOURCE%20SOFTWARE%20AND%20SOFTWARE%20BILL%20OF%20MATERIALS_508.pdf' },
  inventoryElements: { label: 'CISA, NSA and partners, 2026 Minimum Elements for a Software Bill of Materials', url: 'https://www.cyber.gov.au/publication/2026-minimum-elements-for-a-software-bill-of-materials-sbom' },
  fuzz: { label: 'LLVM, libFuzzer introduction', url: 'https://llvm.org/docs/LibFuzzer.html#introduction' },
  cwe: { label: 'MITRE, About Common Weakness Enumeration', url: 'https://cwe.mitre.org/about/index.html' },
  cve: { label: 'CVE Program, terminology for CVE Records', url: 'https://www.cve.org/Resources/Media/Archives/OldWebsite/about/terminology.html' },
  cvss: { label: 'FIRST, CVSS v4.0 Specification, §2 metric groups', url: 'https://www.first.org/cvss/v4.0/specification-document' },
  kev: { label: 'CISA, Known Exploited Vulnerabilities Catalog', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' },
  disclosure: { label: 'CERT/CC, Guide to Coordinated Vulnerability Disclosure', url: 'https://certcc.github.io/CERT-Guide-to-CVD/' },
};
