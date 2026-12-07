import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/secure-software-engineering-course-plan.md?raw';

const coverage = plan.split('\n## Implementation verification\n', 1)[0].replace(/^# [^\n]*\n\n/, '');

export default function Sources() {
  return (
    <SourceDocuments
      heading="Secure Software Engineering sources"
      description="Trace requirements to their standards, review the lab policies and identify what needs deployed evidence."
      documents={[['Coverage and verification register', coverage]]}
    />
  );
}
