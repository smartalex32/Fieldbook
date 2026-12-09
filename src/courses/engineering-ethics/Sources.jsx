import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/engineering-ethics-course-plan.md?raw';

const [, inventory, coverage] = plan.split(/^## (?:Sources|Coverage map|Outline)$/m);
const lessonLinks = coverage.replace(/`([a-z]+(?:-[a-z]+)+)`/g, '[$1](#course/engineering-ethics/$1)');

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Trace the professional principles and jurisdiction examples to public sources. All course cases, evidence and decisions are fictional."
      documents={[
        ['Verified source inventory', inventory],
        ['Curriculum coverage map', lessonLinks],
      ]}
    />
  );
}
