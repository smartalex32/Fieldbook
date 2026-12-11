const at = (title, url) => section => ({ label: title + ' · ' + section, url });

export const vim = at('JCGM 200:2012 · International Vocabulary of Metrology', 'https://www.bipm.org/documents/20126/2071204/JCGM_200_2012.pdf');
export const gum = at('JCGM 100:2008 · Guide to the Expression of Uncertainty in Measurement', 'https://www.bipm.org/documents/20126/2071204/JCGM_100_2008_E.pdf');
export const conformity = at('JCGM 106:2012 · The role of measurement uncertainty in conformity assessment', 'https://www.bipm.org/documents/20126/2071204/JCGM_106_2012_E.pdf/fe9537d2-e7d7-e146-5abb-2649c3450b25?download=true#page=30');
export const tn = at('NIST Technical Note 1297 · Taylor and Kuyatt (1994)', 'https://www.nist.gov/system/files/documents/2017/05/09/tn1297s.pdf');
export const handbook = at('NIST/SEMATECH · Measurement Process Characterization', 'https://www.itl.nist.gov/div898/handbook/mpc/mpc_d.htm');

export const si = {
  label: 'BIPM · The International System of Units, ninth edition concise summary · §§2–3',
  url: 'https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-concise-EN.pdf/2fda4656-e236-0fcb-3867-36ca74eea4e3?download=true&version=1.2',
};
export const response = {
  label: 'NIST SP 250-91 · Tew · §1.4.1, Thermal response time and test conditions',
  url: 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.250-91.pdf#page=23',
};
export const sampling = {
  label: 'Analog Devices MT-002 · Kester · pp. 2, 4–8, Sampling and filter placement',
  url: 'https://www.analog.com/media/en/training-seminars/tutorials/MT-002.pdf',
};
export const converter = {
  label: 'Analog Devices MT-001 · Kester · pp. 1–2, Ideal quantization error',
  url: 'https://www.analog.com/media/en/training-seminars/tutorials/MT-001.pdf',
};
export const optical = {
  label: 'NIST · Spectral responsivity measurements and spatial uniformity',
  url: 'https://www.nist.gov/programs-projects/spectral-responsivity-measurements-and-spatial-spectral-power-responsivity',
};
export const opticalScale = {
  label: 'NIST SP 250-41-08 · Larason and Houston · Spectral power scale and detector transfer',
  url: 'https://www.nist.gov/publications/spectroradiometric-detector-measurements-ultraviolet-visible-and-near-infrared',
};
export const blocks = {
  label: 'NIST/SEMATECH · Design of experiments · §5.3.3.2, Randomized block designs',
  url: 'https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm',
};
export const dynamics = {
  label: 'William L. Hallauer Jr. · Introduction to Linear Time-Invariant Dynamic Systems · Chapter 9, Damped second-order systems',
  url: 'https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Signal_Processing_and_Modeling/Introduction_to_Linear_Time-Invariant_Dynamic_Systems_for_Students_of_Engineering_(Hallauer)/09%3A_Damped_Second_Order_Systems',
};
