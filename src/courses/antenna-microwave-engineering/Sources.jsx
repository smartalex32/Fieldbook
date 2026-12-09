import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/antenna-microwave-engineering-course-plan.md?raw';

const models = 'Antenna patterns, array factors, apertures, waveguide modes, S-parameter networks, matching solutions, one-port calibration and the one-dimensional finite-difference demonstration are bounded models with stated assumptions. Each has an independent closed-form or textbook check in the course tests. Link budgets, devices, measurements and the radio-telescope review are synthetic civil and scientific examples, not manufacturer data. See the [radio-telescope front-end review](#course/antenna-microwave-engineering/assessment/radio-telescope-front-end-review).';

export default function Sources() {
  return <SourceDocuments
    heading="Antenna & Microwave Engineering sources"
    description="Reference curricula, standards, constants and model provenance."
    documents={[
      ['Models and evidence', models],
      ['Source inventory and curriculum plan', coursePlan],
    ]}
  />;
}
