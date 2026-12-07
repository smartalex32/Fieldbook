import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/physics-for-engineers-course-plan.md?raw';
import { cfd, choking, fluidDynamics, gasFlow, gum, heatTransfer, si } from './content/sources.js';

const curricula = `Inspected 7 December 2026.

- Samuel J. Ling, Jeff Sanny and William Moebs. *University Physics*. OpenStax, 2016. [Volume 1](https://openstax.org/books/university-physics-volume-1/pages/1-introduction) for mechanics, fluids and waves, [Volume 2](https://openstax.org/books/university-physics-volume-2/pages/1-introduction) for thermodynamics and electromagnetism, and [Volume 3](https://openstax.org/books/university-physics-volume-3/pages/1-introduction) for optics and modern physics.
- Richard P. Feynman, Robert B. Leighton and Matthew Sands. *The Feynman Lectures on Physics*, New Millennium Edition. Caltech. [Volume I](https://www.feynmanlectures.caltech.edu/I_toc.html) for mechanics, waves and thermal physics, [Volume II](https://www.feynmanlectures.caltech.edu/II_toc.html) for fields and fluid motion, and [Volume III](https://www.feynmanlectures.caltech.edu/III_toc.html) for quantum mechanics and materials.
- Kate Scholberg and Peter Dourmashkin. [MIT 8.01X Physics I: Classical Mechanics with an Experimental Focus](https://www.ocw.mit.edu/courses/8-01x-physics-i-classical-mechanics-with-an-experimental-focus-fall-2002/pages/syllabus/), Fall 2002. The lecture and experiment calendar informs the measurement and mechanics sequence.`;

const supplements = `Inspected 7 December 2026.

- [${si.label}](${si.url}) for units and SI defining constants.
- [${gum.label}](${gum.url}) for standard uncertainty and its propagation.
- [${fluidDynamics.label}](${fluidDynamics.url}) for control volumes, viscous flow and similarity.
- [${heatTransfer.label}](${heatTransfer.url}) for thermal resistance, the Biot number and exchanger analysis.
- [${gasFlow.label}](${gasFlow.url}) and [${choking.label}](${choking.url}) for the effects of density variation and sonic flow.
- [${cfd.label}](${cfd.url}) for convergence, consistency and experimental comparison.`;

const models = `Cedar Research Station, its design limits, lab controls and all supplied field readings are synthetic. The curves are computed from the equations described with each lab. Use the [equation sheet](#course/physics-for-engineers/reference) to review assumptions and units, and the [design project](#course/physics-for-engineers/assessment/cedar-station-physics-project) to compare model results with an illustrative measurement budget.`;

export default function Sources() {
  return <SourceDocuments
    heading="Physics for Engineers sources"
    description="Core curricula, engineering supplements and provenance for the Cedar Research Station exercises."
    documents={[
      ['Core physics curricula', curricula],
      ['Engineering and measurement references', supplements],
      ['Synthetic data and teaching models', models],
      ['Curriculum and verification map', coursePlan],
    ]}
  />;
}
