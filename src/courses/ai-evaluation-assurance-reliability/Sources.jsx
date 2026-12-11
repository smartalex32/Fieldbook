import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/ai-evaluation-assurance-reliability-course-plan.md?raw';
import packet from './content/station-packet.md?raw';

const curriculumSources = plan.split('## Assessment and review')[0]
  .replace(/^# [^\n]+\n\n/, '')
  .replace(/\[Batch 18 preflight\]\([^)]+\)/, 'Batch 18 preflight');

export default function Sources() {
  return <SourceDocuments
    heading="AI Evaluation, Assurance & Reliability sources"
    description="Inspect the syllabus anchors, coverage map and synthetic records used in the course."
    documents={[
      ['Curriculum, references and numerical witnesses', curriculumSources],
      ['Station evidence packet', packet],
    ]}
    richMarkdown
  />;
}
