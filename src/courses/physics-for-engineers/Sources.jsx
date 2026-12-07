import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/physics-for-engineers-course-plan.md?raw';
import { cfd, choking, fluidDynamics, gasFlow, gum, heatTransfer, si } from './content/sources.js';

const curricula = `Inspected 7 December 2026.

- Samuel J. Ling, Jeff Sanny and William Moebs. *University Physics*. OpenStax, 2016. [Volume 1](https://openstax.org/books/university-physics-volume-1/pages/1-introduction) for mechanics, fluids and waves, [Volume 2](https://openstax.org/books/university-physics-volume-2/pages/1-introduction) for thermodynamics and electromagnetism, and [Volume 3](https://openstax.org/books/university-physics-volume-3/pages/1-introduction) for optics and modern physics.
- Richard P. Feynman, Robert B. Leighton and Matthew Sands. *The Feynman Lectures on Physics*, New Millennium Edition. Caltech. [Volume I](https://www.feynmanlectures.caltech.edu/I_toc.html) for mechanics, waves and thermal physics, [Volume II](https://www.feynmanlectures.caltech.edu/II_toc.html) for fields and fluid motion, and [Volume III](https://www.feynmanlectures.caltech.edu/III_toc.html) for quantum mechanics and materials.
- Kate Scholberg and Peter Dourmashkin. [MIT 8.01X Physics I: Classical Mechanics with an Experimental Focus](https://ocw.mit.edu/courses/8-01x-physics-i-classical-mechanics-with-an-experimental-focus-fall-2002/pages/syllabus/), Fall 2002. The lecture and experiment calendar informs the measurement and mechanics sequence.`;

const supplements = `Inspected 7 December 2026.

- [${si.label}](${si.url}) for units and SI defining constants.
- [${gum.label}](${gum.url}) for standard uncertainty and its propagation.
- [${fluidDynamics.label}](${fluidDynamics.url}) for control volumes, viscous flow and similarity.
- [${heatTransfer.label}](${heatTransfer.url}) for thermal resistance, the Biot number and exchanger analysis.
- [${gasFlow.label}](${gasFlow.url}) and [${choking.label}](${choking.url}) for the effects of density variation and sonic flow.
- [${cfd.label}](${cfd.url}) for convergence, consistency and experimental comparison.`;

const models = `Cedar Research Station, its design limits, lab controls and all supplied field readings are synthetic. The curves are computed from the equations described with each lab. Use the [equation sheet](#course/physics-for-engineers/reference) to review assumptions and units, and the [design project](#course/physics-for-engineers/assessment/cedar-station-physics-project) to compare model results with an illustrative measurement budget.`;

const furtherStudy = `- Work through the [second-order response model](#course/applied-engineering-mathematics/second-order-response) to analyse damping and natural frequency.
- Compare [Euler stability](#course/numerical-methods/stiffness-and-stability) and the [time-step experiment](#course/modeling-simulation/step-size) when checking the cooling solution.
- Continue to [charge, field and voltage](#course/electrical-engineering-fundamentals/charge-field-voltage) for the electrical engineering treatment.
- Follow [rays and focus](#course/electro-optical-infrared-engineering/rays-and-focus) and [optical diffraction](#course/electro-optical-infrared-engineering/optical-diffraction) into instrument optics.`;

export default function Sources() {
  return <SourceDocuments
    heading="Physics for Engineers sources"
    description="Core curricula, engineering supplements and provenance for the Cedar Research Station exercises."
    documents={[
      ['Core physics curricula', curricula],
      ['Engineering and measurement references', supplements],
      ['Synthetic data and teaching models', models],
      ['Further study', furtherStudy],
      ['Curriculum and verification map', coursePlan],
    ]}
  />;
}
