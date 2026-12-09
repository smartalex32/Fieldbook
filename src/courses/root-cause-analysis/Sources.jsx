import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/root-cause-analysis-course-plan.md?raw';

const from = heading => plan.indexOf('\n## ' + heading);

export default function Sources() {
  return <SourceDocuments heading="Root Cause Analysis sources"
    description="Independent investigation guidance, fault-tree logic and the verification witnesses used in the cases."
    documents={[
      ['Sources and coverage', plan.slice(from('Verified sources'), from('Outline'))],
      ['Synthetic case witnesses', plan.slice(from('Models and graphical explanations'), from('Capstone and review'))],
    ]} />;
}
