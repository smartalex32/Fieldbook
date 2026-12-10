import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/synthetic-aperture-radar-imaging-course-plan.md?raw';

const section = (start, end) => plan.slice(plan.indexOf('## ' + start), plan.indexOf('## ' + end))
  .trim().replace(/\\\((.+?)\\\)/g, (_, formula) => '$' + formula + '$');

export default function Sources() {
  return <SourceDocuments
    heading="Synthetic Aperture Radar sources"
    description="Source passages, Sentinel-1 product records and the curriculum coverage map."
    richMarkdown
    documents={[
      ['Sources and coverage', section('Sources', 'Outline')],
      ['Model assumptions and symbols', section('Labs', 'Future candidates')],
    ]}
  />;
}
