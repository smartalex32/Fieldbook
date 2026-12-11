import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { source } from './content/sources.js';

const links = (...entries) => entries.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');

const documents = [
  ['Curriculum and scope', [
    '## Coverage map',
    'The MIT photonics inventory and UCF optical fibre communications outline give the course its two curriculum anchors.',
    '| Stage | Curriculum coverage |\n| --- | --- |\n| Light and passive optics | MIT 6.974 lectures 2–13 and MIT 2.71 ray and wave optics |\n| Sources and transport | MIT 6.974 lectures 20–26 and UCF OSE 6474 topics 1–9 |\n| Measurement and integration | NIST measurement evidence, MIT 6.974 guided optics and the component sources below |',
    links(source.syllabus, source.communications, source.optics),
  ].join('\n\n')],
  ['Light, propagation and sources', links(source.constants, source.waves, source.gaussian, source.lasers)],
  ['Guided light and detection', links(source.fibre, source.communications, source.photodiodes, source.absorbance)],
  ['Measurement and integration', links(source.nistLength, source.fringes, source.imaging, source.lidar, source.rings, source.nonlinear)],
  ['Laser safety', links(source.safety, source.iecProduct, source.iecFibre, source.hazardTerms)],
  ['Provenance of numbers', [
    'The two-path, Gaussian, passive cavity, fibre, detector and mirror labs use mathematical models and synthetic inputs. Fibre loss and dispersion in the link case are scenario values. G.652 cable cutoff is a measured specification defined for cabled fibre.',
    'The worked metrology lesson gives the measured change and reported uncertainty of NIST control bar 6495 and the same paper’s predicted change. The other examples and the capstone are synthetic.',
  ].join('\n\n')],
];

export default function Sources() {
  return <SourceDocuments heading="Photonics sources" description="Curriculum anchors, optical models, safety references and published measurement evidence." documents={documents} />;
}
