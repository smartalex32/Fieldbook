import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/algorithms-data-structures-course-plan.md?raw';

export default function Sources() {
  return <SourceDocuments
    heading="Algorithms & Data Structures sources"
    description="Read the source inventory, prerequisite map and verification plan."
    documents={[[ 'Course plan and source cross-check', plan ]]}
  />;
}
