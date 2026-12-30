import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import { sources } from './content/sources.js';

const bibliography = entries => entries.map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n');
const documents = [
  ['Curriculum anchors', bibliography([sources.fluids, sources.calendar, sources.numerics, sources.methods])],
  ['Derivations and equations', bibliography([
    sources.flowLines, sources.circulation, sources.finiteVolume, sources.finiteElement, sources.shapeFunctions,
    sources.pressureCorrection, sources.solutionControls, sources.advectionStability, sources.haalandEquation,
  ])],
  ['Public benchmarks and provenance', [
    '| Evidence | Quantity and origin |',
    '| --- | --- |',
    '| Analytical reference | Hagen–Poiseuille pressure loss and profile for developed laminar pipe flow. The station and public benchmark use different lengths and speeds. |',
    '| Published numerical calculation | SimScale Table 4 lists pressure drop on three OpenFOAM-based meshes. The 32 Pa comparator is calculated separately from the nominal water inputs. |',
    '| Computed and analytical skin friction | NPARC Flat Plate Study #1 compares WIND output in cf.d with the Blasius reference in cf.blasius. Both files include the plate end at 1 ft. |',
    '| Published numerical calculation | The SU2 NACA 0012 case uses a 897 × 257 mesh and chord-based Reynolds number 6 million. The reported comparison also uses computed values from NASA’s CFL3D. |',
    '| Digitized experiment | Gregory and O’Reilly upper-surface tunnel pressure at Reynolds number 2.88 million, digitized from a photocopy. Match the angle and pressure definition, and record the Reynolds mismatch and unavailable point uncertainty. |',
    '',
    bibliography([sources.pipe, sources.entry, sources.haaland, sources.wallRange, sources.wallResolution, sources.plate, sources.plateStudy, sources.plateComputed, sources.plateReference,
      sources.tmr, sources.su2, sources.su2Config, sources.su2Study, sources.airfoil, sources.tunnelFile]),
  ].join('\n')],
  ['Verification, validation and coupled cases', bibliography([
    sources.verification, sources.grid, sources.validation, sources.asme, sources.mach, sources.isentropic, sources.tracer, sources.flap, sources.implicit,
  ])],
  ['Course figures and browser models', [
    'The course schematics were drawn for Fieldbook. The trace, pipe and cylinder labs evaluate exact idealised formulas with synthetic inputs. The wall-layer lab integrates the Blasius similarity equation. Station and flume cases are teaching scenarios.',
    'The three discretizations use a manufactured sine profile for a one-dimensional steady diffusion balance. Upwind and centred advection use a synthetic top-hat pulse and periodic boundaries. Neither calculation represents a measured environmental flow.',
    'The Python exercise recomputes an analytical pipe comparator and errors from published values. The browser does not run OpenFOAM or SU2.',
  ].join('\n\n')],
];

export default function Sources() {
  return <SourceDocuments heading="Fluid dynamics and CFD sources" description="Curriculum anchors, benchmark conditions and the origin of each model or observation." documents={documents} />;
}
