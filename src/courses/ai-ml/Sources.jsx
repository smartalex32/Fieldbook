import React from 'react';
import SourceDocuments from '../../components/SourceDocuments.jsx';
import glossary from './content/glossary.js';
import references, { glossaryIntroductions } from './content/reference.js';
import review from '../../../docs/ai-ml-course-review.md?raw';

const glossaryMarkdown = [
  '| Primary term | Aliases | Definition | Introduced in |',
  '| :--- | :--- | :--- | :--- |',
  ...glossary.map(([[name, ...aliases], definition]) => {
    const lesson = glossaryIntroductions[name];
    const linkedLesson = lesson ? '[' + lesson + '](#course/ai-ml/' + lesson + ')' : '—';
    const markdown = definition
      .replace(/\\\((.+?)\\\)/g, (_, formula) => '$' + formula + '$')
      .replace(/(?<!\\)\|/g, '\\|');
    return '| ' + name + ' | ' + (aliases.join(', ') || '—') + ' | ' + markdown + ' | ' + linkedLesson + ' |';
  }),
].join('\n');

const documents = references.map(([title, text]) => title === 'Mathematical notation'
  ? ['Glossary and notation', glossaryMarkdown + '\n\n## Mathematical notation\n\n' + text]
  : [title, text]);
documents.push(['Curriculum review and additions', review]);

export default function Sources() {
  return (
    <SourceDocuments
      heading="AI and machine learning sources"
      description="Explore the course scope, notation, bibliography, and media inventory."
      documents={documents}
      richMarkdown
    />
  );
}
