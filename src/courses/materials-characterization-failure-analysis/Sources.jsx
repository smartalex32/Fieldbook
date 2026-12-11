import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/materials-characterization-failure-analysis-course-plan.md?raw';
import { sources } from './content/sources.js';

const list = entries => entries.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');
const start = plan.indexOf('## Coverage and lesson sequence');
const end = plan.indexOf('## Models, provenance and independent witnesses');
const coverage = plan.slice(start, end).replace(/^## Coverage and lesson sequence\n+/, '').trim();

const documents = [
  ['Curriculum anchors', list([sources.iitm, sources.iitg, sources.mit, sources.mechanics, sources.fracture])],
  ['Measurement and failure evidence', list([sources.uncertainty, sources.pointCount, sources.nist, sources.npl, sources.eds,
    sources.backscatter, sources.thermogravimetry, sources.impact, sources.hardness, sources.planeStrain, sources.fatigueLife,
    sources.crackGrowth, sources.censoring, sources.nde, sources.damage, sources.ultrasound, sources.radiography,
    sources.detection, sources.corrosion, sources.surfaces]) + '\n\n' +
    'The public standards references describe the scope of each method. The laminate, inspection records and retention gate are synthetic learning examples.'],
  ['Measured tensile data', list([sources.tensileData]) + '\n\n' +
    'Three unaltered rows around the highest recorded engineering stress come from specimen T3 of the NIST v1.0.0 study. ' +
    'Use the [source CSV](https://data.nist.gov/od/ds/mds2-2760/SpecimenT3_stress_strain.csv), ' +
    '[protocol README](https://data.nist.gov/od/ds/mds2-2760/README_AMBench_2022_Tensile_data.txt), ' +
    '[summary, Table 3](https://data.nist.gov/od/ds/mds2-2760/SUMMARY_AMBench_2022_Tensile_data.pdf#page=4) and ' +
    '[NIST Open License](https://www.nist.gov/open/license). The 688-record file contains time in seconds, engineering strain in m/m and engineering stress in MPa.\n\n' +
    'Companion publication for the specimen geometry and method\n\n' + list([sources.tensilePaper])],
  ['Lesson coverage', '## Coverage map\n\n' + coverage],
  ['Synthetic data and figures',
    'All browser lab values and all figures are original Fieldbook teaching material. ' +
    'Figures use illustrative geometry unless a synthetic scale is explicitly given. ' +
    'Diffraction uses fixed assigned reference centres, a flat baseline, Gaussian width, adjustable offset and zero random noise. ' +
    'The other traces use fixed sample records, and the evidence dossier uses synthetic observations and explicit missing records. ' +
    'Apparent features do not establish a service mechanism or a qualification result without complementary evidence.'],
];

export default function Sources() {
  return <SourceDocuments heading="Materials characterization and failure analysis sources"
    description="Curriculum anchors, method references, experimental data and model provenance." documents={documents} />;
}
