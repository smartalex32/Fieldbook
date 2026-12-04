import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import course from './course.js';
import { sourceDocuments } from './content/sources.js';

const coverage = course.curriculum.map(group =>
  '## ' + group.title + '\n\n' + group.units.map(unit =>
    '- **' + unit.title + '** · ' + unit.lessons.map(lesson =>
      '[' + lesson.title + '](#course/gfx/' + lesson.id + ')').join(' · ')).join('\n')).join('\n\n');

export default function Sources() {
  return <SourceDocuments heading="Computer graphics sources"
    description="Standards, tagged software documentation and references for the course."
    documents={[[ 'Curriculum and topic coverage', '# Coverage map\n\n' + coverage ], ...sourceDocuments]} />;
}
