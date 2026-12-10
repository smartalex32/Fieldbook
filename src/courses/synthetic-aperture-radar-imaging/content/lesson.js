export const concept = (title, text) => ({ title, text });
export const worked = (title, text) => ({ title, text });
export const practice = (prompt, answer) => ({ prompt, answer });
export const scored = (id, lessonId, prompt, choices, correct, explanation) => ({
  id, lessonId, prompt, choices, correct, explanation,
});

export const s = {
  mission: { label: 'ESA SentiWiki · Sentinel-1 Mission, orbit and acquisition modes', url: 'https://sentiwiki.copernicus.eu/web/s1-mission' },
  products: { label: 'ESA SentiWiki · Sentinel-1 Products, naming and Level-1 product tables', url: 'https://sentiwiki.copernicus.eu/web/s1-products' },
  specification: { label: 'ESA · Sentinel-1 Product Specification, §§6.3.2–6.3.3, calibration and noise vectors', url: 'https://sentiwiki.copernicus.eu/__attachments/1673968/S1-RS-MDA-52-7441-Sentinel-1-Product-Specification-2025-3.16.3.pdf#page=196' },
  nisarHandbook: { label: 'NASA · NISAR Science Users’ Handbook, Table 4-3, nominal orbit and frequency', url: 'https://assets.science.nasa.gov/content/dam/science/missions/nisar/nisar-jpl/pdf/NISAR_FINAL_9-6-19.pdf#page=23' },
  processor: { label: 'ESA SentiWiki · Sentinel-1 Processing, Level-1 algorithms', url: 'https://sentiwiki.copernicus.eu/web/s1-processing' },
  legal: { label: 'European Commission · Copernicus Sentinel data legal notice, pp. 1–2', url: 'https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice' },
  ems: { label: 'Copernicus Emergency Management Service · EMSR664, Flood in Italy', url: 'https://mapping.emergency.copernicus.eu/activations/EMSR664/' },
  bulletin: { label: 'Copernicus EMS · Bulletin 167, response and acquisition timeline', url: 'https://mapping.emergency.copernicus.eu/news/information-bulletin-167-the-copernicus-emergency-management-service-activities-following-the-latest-floods-in-emilia-romagna/' },
  asf: { label: 'Alaska Satellite Facility · Search API, Sentinel-1A track 117, frame 143', url: 'https://api.daac.asf.alaska.edu/services/search/param?platform=SENTINEL-1&processingLevel=GRD_HD&beamMode=IW&relativeOrbit=117&intersectsWith=POINT(12.0%2044.4)&start=2023-04-20T00:00:00Z&end=2023-06-10T00:00:00Z&output=geojson' },
  rtc: { label: 'ASF HyP3 · Sentinel-1 RTC Product Guide, power scale, masks and water mapping', url: 'https://hyp3-docs.asf.alaska.edu/guides/rtc_product_guide/' },
  insar: { label: 'ASF HyP3 · Sentinel-1 InSAR Product Guide, product components and limitations', url: 'https://hyp3-docs.asf.alaska.edu/guides/insar_product_guide/' },
  nasa: { label: 'NASA Earthdata · What is Synthetic Aperture Radar? Bands, geometry and scattering', url: 'https://www.earthdata.nasa.gov/learn/earth-observation-data-basics/sar' },
  nisar: { label: 'NASA Science · NISAR, Get to know SAR', url: 'https://science.nasa.gov/mission/nisar/get-to-know-sar/' },
  handbook: { label: 'NASA SERVIR · The SAR Handbook, Meyer, Ch. 2, pp. 21–43, and forest methods, Chs. 3–5', url: 'https://doi.org/10.25966/nr2c-s697' },
  usgs: { label: 'USGS Volcano Hazards Program · InSAR, South Sister deformation example', url: 'https://www.usgs.gov/programs/VHP/insar-satellite-based-technique-captures-overall-deformation-picture' },
  egms: { label: 'Copernicus Land Monitoring Service · European Ground Motion Service explorer', url: 'https://egms.land.copernicus.eu/' },
};

const sections = {
  formation: ['II', '7–17'],
  polarimetry: ['III', '17–26'],
  phase: ['IV', '26–36'],
  advanced: ['V–VI', '36–41'],
};
export function tutorial(topic) {
  const [section, pages] = sections[topic];
  return {
    label: `Moreira et al. (2013), A Tutorial on Synthetic Aperture Radar, §${section}, pp. ${pages}`,
    url: 'https://elib.dlr.de/82313/1/SAR-Tutorial-March-2013.pdf',
  };
}

export const reading = content => ({
  intro: true, markdown: true, minutes: 6, questions: [], illustration: true, ...content,
});

export function lesson({ example, ...content }) {
  return {
    markdown: true, minutes: content.lab ? 20 : 15, illustration: false,
    examples: [example], ...content,
  };
}
