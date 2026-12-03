import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import scoringGuide from '../../../docs/security-plus-coverage.md?raw';
import { curriculum } from './curriculum.js';

const domains = curriculum.slice(0, 5);
const objectiveIndex = domains.flatMap(({ title, description, units }) => [
  '## ' + title + ' · ' + description,
  ...units.flatMap(unit => unit.lessons.filter(lesson => lesson.objective).map(lesson =>
    '- [' + lesson.objective + ' · ' + lesson.title + '](#course/security-plus/' + lesson.id + ')'
  )),
]).join('\n\n');

const domainReferences = domains.flatMap(({ title, units }) => {
  const references = new Map();
  for (const lesson of units.flatMap(unit => unit.lessons)) {
    for (const reference of lesson.sources ?? []) {
      if (reference.url && !reference.url.includes('CompTIA_Security__SY0-801_Exam_Objectives')) {
        references.set(reference.url, reference.label.replaceAll('[', '(').replaceAll(']', ')'));
      }
    }
  }
  return [
    '## ' + title,
    ...[...references].map(([url, label]) => '- [' + label + '](' + url + ')'),
  ];
}).join('\n\n');

export default function Sources() {
  return (
    <SourceDocuments
      heading="Security+ sources and objectives"
      description="Find the official V8 blueprint, jump to any objective, and read the primary references used in each domain."
      documents={[
        ['Exam facts and study approach', scoringGuide],
        ['Objective-to-lesson index', objectiveIndex],
        ['Reference collection by domain', domainReferences],
      ]}
    />
  );
}
