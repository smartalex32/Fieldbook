import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { blocks, conformity, converter, dynamics, gum, handbook, optical, opticalScale, response, sampling, si, tn, vim } from './content/sources.js';

const bibliography = entries => entries.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');

const documents = [
  ['How to use the sources', [
    '## Coverage map',
    '',
    '| Course stage | What the sources establish |',
    '| --- | --- |',
    '| Foundations | Measurement vocabulary, quantity definitions, units and what makes a result traceable |',
    '| Calibration and measurement studies | Reference comparison, model checks, repeatability, reproducibility, process stability and experimental design |',
    '| Data acquisition | Step-response conventions, ideal sampling and ideal quantization |',
    '| Uncertainty and evidence | Type A and B evaluations, covariance, propagation, reporting, guarded decisions and optical comparisons |',
    '',
    'The stream, bench and bath experiment use synthetic data. A calibration example states its working range. An uncertainty example states its model and any assumptions about independence and interval coverage.',
  ].join('\n')],
  ['Terms, standards and reference comparisons', bibliography([
    vim('§§2.1–2.25, 2.39–2.45, 2.52–2.53, 3–5, Measurement and instrument terms'), si,
    handbook('§§2.1–2.4, Reference checks, calibration and measurement studies'), blocks,
  ])],
  ['Sensor response, capture and optical evidence', bibliography([response, dynamics, sampling, converter, optical, opticalScale])],
  ['Uncertainty evidence and reporting', bibliography([
    gum('§§3.2, 4–8 and Annex G, Correction, evaluation, propagation and reporting'),
    conformity('§§8.3.2.1–8.3.2.3, Guarded acceptance'),
    tn('§§2–7 and Appendices A–B, Methods and NIST reporting guidance'),
    handbook('§§2.5–2.6, Budgets and worked cases'),
  ])],
];

export default function Sources() {
  return <SourceDocuments heading="Instrumentation sources"
    description="Primary measurement guidance and references for the course models." documents={documents} />;
}
