import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/engineering-process-cmmi-course-plan.md?raw';

const [, inventory, coverage] = plan.split(/^## (?:Sources|Coverage map|Outline)$/m);

export default function Sources() {
  return <SourceDocuments
    heading="Engineering Process & CMMI sources"
    description="Public terminology, independent engineering guidance, and the sections used to plan the course. Tarn’s examples and figures are original."
    documents={[
      ['Source inventory', inventory],
      ['Curriculum coverage', coverage],
    ]}
  />;
}
