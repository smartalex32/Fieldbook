import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { sources, standard } from './content/sources.js';

function bibliography(entries) {
  return entries.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');
}

const documents = [
  ['How to use the sources', [
    '## Coverage map',
    '',
    '| Stage | Evidence to consult |',
    '| --- | --- |',
    '| Sun and heliosphere | NASA solar structure and NOAA observations and scale definitions |',
    '| Geospace | IGRF geometry, ECSS plasma and geomagnetic context, Shue and Burton fits |',
    '| Exposure | NRLMSIS density, ESA ionosphere, NASA materials and electronics, ESA and NASA debris |',
    '| Qualification | Environment specifications, NASA environmental verification and source test reports |',
  ].join('\n')],
  ['Standards and evidence', bibliography([standard('clauses 4–11 and Annexes A–J'), sources.test, sources.charging])],
  ['Solar observations and forecasts', bibliography([sources.sun, sources.chain, sources.cycle, sources.f107, sources.xray, sources.scales, sources.wind, sources.cme, sources.sep, sources.storm, sources.g5, sources.enlil, sources.vigil, sources.riley])],
  ['Magnetic field, plasma and radiation', bibliography([sources.igrf, sources.coefficients, sources.shue, sources.burton, sources.belts, sources.beltSlot, sources.gcr, sources.radiation])],
  ['Atmosphere, materials and debris', bibliography([sources.drag, sources.fang, sources.density, sources.pymsis, sources.tec, sources.ao, sources.thermal, sources.outgassing, sources.debris, sources.master, sources.ordem])],
  ['Teaching model provenance', [
    'Kittiwake, the driver scenarios, dose-depth curves and heavy-ion spectra are synthetic. The radiation lab shows sensitivity and a design-factor comparison. It requires flight-specific spectra, transport and part tests before a qualification decision.',
    'The frozen atmosphere uses NRLMSIS 2.1 on a 5° latitude by 15° longitude grid for 20 March 2026 at 12:00 UTC. Each synthetic activity pair sets the daily and background F10.7 equal and repeats geomagnetic ap. The lab interpolates the logarithm of the area-weighted means. The density factors are sensitivity cases, with no assigned probability.',
    'The magnetopause lab distinguishes the centred dipole and ECSS pressure-only calculations from the empirical Shue fit. The Burton storm lab uses synthetic wind and a linear ring-current decay approximation. NOAA G, S and R references remain separate from those estimates.',
    'The particle lab uses a magnetic-only uniform field or ideal centred dipole. The arrival and lifetime ensembles sample teaching assumptions with fixed pseudorandom seeds. Their percentiles describe those runs.',
  ].join('\n\n')],
];

export default function Sources() {
  return <SourceDocuments heading="Space environment sources" description="Public observations, scientific models and environmental verification references." documents={documents} />;
}
