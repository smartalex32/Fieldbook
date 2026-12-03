import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';

const documents = [
  ['Statistics and data', `- David M. Diez, Mine Çetinkaya-Rundel and Christopher D. Barr. *OpenIntro Statistics*, 4th ed. (2019). Chapters 1–2 cover data and descriptive summaries, 3–4 probability models, 5–7 inference and 8–9 regression. [Read the textbook](https://www.openintro.org/go/?id=os4_tablet)
- Ronald L. Wasserstein and Nicole A. Lazar. “The ASA Statement on p-Values: Context, Process, and Purpose.” *The American Statistician* 70(2), 129–133 (2016). The six principles guide interpretation of test results. [Read the statement](https://doi.org/10.1080/00031305.2016.1154108)`],
  ['Probability', `- Joseph K. Blitzstein. *Statistics 110: Probability*, Harvard University (Fall 2011). Lectures 1–14 cover counting, Bayes and basic distributions. Lectures 16, 21, 24 and 29 develop exponential waiting, covariance, Poisson processes and limit results. [Read the syllabus](https://projects.iq.harvard.edu/files/stat110/files/stat110harvarditunesusyllabus.pdf) · [Browse the lectures and textbook](https://stat110.hsites.harvard.edu/)`],
  ['Engineering measurement and experiments', `- NIST and SEMATECH. *e-Handbook of Statistical Methods* (2003, updated 2012). Chapters 1 and 2 cover exploratory data analysis and measurement. Chapters 4, 5 and 7 cover process models, experimental design and comparisons. [Read the handbook](https://www.itl.nist.gov/div898/handbook/toolaids/pff/index.htm)
- Barry N. Taylor and Chris E. Kuyatt. *Guidelines for Evaluating and Expressing the Uncertainty of NIST Measurement Results*, 1994 ed., NIST Technical Note 1297. Sections 3–6 and Appendix A cover standard and expanded uncertainties and propagation. [Read the technical note](https://doi.org/10.6028/NIST.TN.1297)`],
];

export default function Sources() {
  return <SourceDocuments heading="Probability, statistics and data analysis sources"
    description="The references behind the probability models, data analysis and engineering examples. Course exercises and datasets are original and fictional."
    documents={documents} />;
}
