import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import coursePlan from '../../../docs/sensor-fusion-state-estimation-course-plan.md?raw';

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Trace the course scope, lesson sequence and model assumptions to university curricula, textbooks and engineering references."
      documents={[['Course plan and coverage map', coursePlan]]}
    />
  );
}
