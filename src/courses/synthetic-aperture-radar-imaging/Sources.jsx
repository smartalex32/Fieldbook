import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/synthetic-aperture-radar-imaging-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Synthetic Aperture Radar sources"
    description="Source passages, Sentinel-1 product records and the curriculum coverage map."
    documents={[
      ['Sources and coverage', plan.slice(plan.indexOf('## Sources'), plan.indexOf('## Outline'))],
      ['Model assumptions and symbols', plan.slice(plan.indexOf('## Labs'), plan.indexOf('## Future candidates'))],
    ]}
  />;
}
