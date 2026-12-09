import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import bibliography from './content/bibliography.md?raw';
import readingGuide from './content/reading-guide.md?raw';

const models = `The pattern and aperture labs use ideal currents or aperture fields, with uncoupled array elements. The waveguide lab assumes air and perfectly conducting walls. Network and matching examples use the real port references printed in the lab. The calibration model illustrates systematic errors with synthetic standards. The wave simulation uses a lossless dielectric half-space and a one-dimensional Yee grid.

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
