import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/digital-image-signal-compression-course-plan.md?raw';

const sourceStart = plan.indexOf('## Verified sources');
const outlineStart = plan.indexOf('## Outline');

export default function Sources() {
  return <SourceDocuments
    heading="Digital Image & Signal Compression sources"
    description="Curriculum references, technical specifications and provenance for the synthetic fixtures."
    documents={[
      ['Sources and curriculum coverage', plan.slice(sourceStart, outlineStart)],
      ['Model boundaries', plan.slice(plan.indexOf('## Labs and model contracts'), plan.indexOf('## Design record'))],
    ]}
  />;
}
