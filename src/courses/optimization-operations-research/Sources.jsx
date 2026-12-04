import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/optimization-operations-research-course-plan.md?raw';

const bibliographyStart = plan.indexOf('## Sources');
const coverageStart = plan.indexOf('## Coverage map');
const reviewStart = plan.indexOf('### Handoff and review record');

const documents = [
  ['Curriculum coverage and technical register', plan.slice(coverageStart, reviewStart)],
  ['Source inventory', plan.slice(bibliographyStart, coverageStart)],
];

export default function Sources() {
  return <SourceDocuments heading="Optimization & Operations Research sources"
    description="See where the course teaches topics from MIT 15.053 and Boyd and Vandenberghe, with study references and solver versions."
    documents={documents} />;
}
