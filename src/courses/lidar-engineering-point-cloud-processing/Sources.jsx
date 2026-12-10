import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/lidar-engineering-point-cloud-processing-course-plan.md?raw';

const section = (start, end) => plan.slice(plan.indexOf('## ' + start), plan.indexOf('## ' + end)).trim().replace(/\\\((.+?)\\\)/g, (_, formula) => '$' + formula + '$');
const coverage = section('Coverage map', 'Outline');

export default function Sources() {
  return <SourceDocuments heading="Sources for LiDAR Engineering & Point Cloud Processing"
    richMarkdown description="References, inspection status and lesson coverage. Wren Hollow and all lab and capstone observations are synthetic."
    documents={[
      ['Source inspection and bibliography', section('Sources', 'Coverage map')],
      ['Curriculum coverage', coverage],
      ['Technical verification', section('Verification register', 'Review record')],
    ]} />;
}
