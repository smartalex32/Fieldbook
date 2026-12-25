import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import bibliography from './content/bibliography.md?raw';
import readingGuide from './content/reading-guide.md?raw';

const models = `The pattern, array and opening labs use ideal currents or fields, with array elements that do not affect each other. The horn lab uses the small-angle path rule, and the dish lab uses the gain, roughness and aiming rules from its lesson. The small-antenna limit is for one lossless mode. The patch and resonator labs each use a single resonance.

The waveguide labs assume air and perfectly conducting walls. The matching, filter and two-port labs use lossless parts, apart from the resistive pad, and the port references stated beside each lab. The echo lab uses a lossless line filled with air. The calibration lab uses synthetic standards. The noise lab assumes matched stages. The wave simulation uses a lossless material that fills half of a one-dimensional Yee grid.

The link budgets, devices, readings and teaching telescope are synthetic. The individual labs identify what their models include and how to compare their outputs. See the [radio-telescope front-end review](#course/antenna-microwave-engineering/assessment/radio-telescope-front-end-review).`;

export default function Sources() {
  return <SourceDocuments
    heading="Antenna & Microwave Engineering sources"
    description="Course scope, reference readings and assumptions behind the lab models."
    documents={[
      ['Scope and curriculum coverage', readingGuide],
      ['Bibliography', bibliography],
      ['Lab model assumptions', models],
    ]}
  />;
}
