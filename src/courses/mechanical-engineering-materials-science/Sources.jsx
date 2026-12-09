import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/mechanical-engineering-materials-science-course-plan.md?raw';
import course from './course.js';

const sourceLinks = [...new Map(course.curriculum.flatMap(group =>
  group.units.flatMap(unit => unit.lessons.flatMap(lesson =>
    lesson.sources.map(source => [source.url, source.label]),
  )),
))].map(([url, label]) => `- [${label}](${url})`).join('\n');

function planSection(start, end) {
  return plan.slice(plan.indexOf('## ' + start), plan.indexOf('## ' + end));
}

export default function Sources() {
  return <SourceDocuments
    heading="Mechanical Engineering & Materials Science sources"
    description="The reference curricula, lesson citations and assumptions behind the synthetic figures and labs."
    documents={[
      ['Verified curricula and coverage', planSection('Verified sources', 'Outline')],
      ['Lesson references', sourceLinks],
      ['Labs and model limits', planSection('Labs and model contracts', 'Design record')],
    ]}
  />;
}
