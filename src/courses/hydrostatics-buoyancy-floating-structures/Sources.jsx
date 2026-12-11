import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { buoyancy, curvedPressure, density, flooding, gauges, geometry, intactCode, loading, offshore, pascal, pressure, stability, submerged } from './content/sources.js';

const links = entries => entries.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');

const documents = [
  ['Coverage and source guide', [
    '## Coverage map',
    '',
    '| Stage | References |',
    '| --- | --- |',
    '| Water at rest | OpenStax §§14.1–14.4, MIT 2.016 Reading 2 and TRU ARET 3400 §3.4 |',
    '| Equilibrium and stability | USNA EN400 chs. 2–4 and ch. 10 §10.4 |',
    '| Platforms and engineering limits | Musial et al. §3.1 and IMO 2008 Intact Stability Code |',
  ].join('\n')],
  ['Pressure and buoyancy', links([density, gauges, pascal, buoyancy, pressure, curvedPressure])],
  ['Geometry, stability and water entry', links([geometry, intactCode, loading, stability, flooding, submerged])],
  ['Floating renewable energy and stability criteria', links([offshore, intactCode])],
  ['Model and measurement provenance', [
    'The pontoon, survey hull, flat panel and scientific instrument are original synthetic examples. Their dimensions, masses and comparison observations are teaching inputs. The labs fix gravity at 9.81 m/s² and use nominal water densities.',
    'The pontoon lab solves vertical force balance at each imposed heel in a sealed box. Weight and buoyancy moments can still differ. Its comparison uses signed righting arms and separate deck contact markers. The free-surface estimate applies near upright in the loading lab.',
    'The station lab compares sums with a closed-form volume for its quadratic shape. The instrument lab uses two uniform layers while holding the instrument vertical. Real observations must carry their own load, datum and uncertainty records.',
    'Use these sources to check hydrostatic reasoning. A qualified marine engineer needs vessel-specific geometry, operating and damage cases, applicable rules and independent evidence for an approval decision.',
  ].join('\n\n')],
];

export default function Sources() {
  return <SourceDocuments heading="Hydrostatics sources" description="Curriculum references and provenance for the synthetic models." documents={documents} />;
}
