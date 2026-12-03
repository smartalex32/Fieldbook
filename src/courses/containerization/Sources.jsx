import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import plan from '../../../docs/containerization-course-plan.md?raw';
import course from './course.js';

const references = new Map();
for (const group of course.curriculum) {
  for (const unit of group.units) {
    for (const lesson of unit.lessons) {
      for (const { label, url } of lesson.sources) {
        if (!references.has(url)) references.set(url, { label, lessons: [] });
        references.get(url).lessons.push(lesson.title);
      }
    }
  }
}

const reviewed = 'Technical references accessed 2026-12-02. Each entry names the lessons that use it.';
const bibliography = [...references].map(([url, { label, lessons }]) => (
  `- [${label}](${url}) · ${lessons.join('; ')}`
)).join('\n');

export default function Sources() {
  return (
    <SourceDocuments
      heading="Course sources"
      description="Find the standards, documentation and books behind the lessons."
      documents={[
        ['Course plan and coverage', plan],
        ['Technical references by lesson', reviewed + '\n\n' + bibliography],
      ]}
    />
  );
}
