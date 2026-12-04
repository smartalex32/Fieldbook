import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/linux-operating-systems-course-plan.md?raw';
import course from './course.js';

const lessonSources = course.curriculum.flatMap(group => group.units.flatMap(unit => unit.lessons))
  .map(lesson => `### ${lesson.title}\n\n${lesson.sources.map(source => `- [${source.label}](${source.url})`).join('\n')}`)
  .join('\n\n');

export default function Sources() {
  return (
    <SourceDocuments heading="Course sources"
      description="Find the public reference for each lesson and the evidence behind the course design."
      documents={[[ 'References by lesson', lessonSources ], [ 'Course plan and coverage', plan ]]}
      richMarkdown
    />
  );
}
