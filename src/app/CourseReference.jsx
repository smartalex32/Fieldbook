import React, { useState } from 'react';
import { courseHref, courseOverviewHref, normalizeSearch } from '../catalog.js';
import { EquationScope, LessonTextProvider } from '../components/lesson/LessonText.jsx';
import LessonProse from '../components/lesson/LessonProse.jsx';

function ReferenceEntries({ course, title, entries }) {
  if (!entries?.length) return null;
  return (
    <section className="content-section">
      <h2>{title}</h2>
      <dl className="reference-list">
        {entries.map(({ title, text, lessonId }) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>
              <EquationScope lesson={course.lessonsById.get(lessonId)}>
                <LessonProse text={text} />
              </EquationScope>
              {lessonId && <a href={courseHref(course, course.lessonsById.get(lessonId))}>
                {course.lessonsById.get(lessonId).title}
              </a>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function CourseReference({ course }) {
  const [query, setQuery] = useState('');
  const searchTerms = normalizeSearch(query).split(' ');
  const glossary = course.glossary?.filter(([aliases, definition]) => {
    const text = normalizeSearch([...aliases, definition].join(' '));
    return searchTerms.every(term => text.includes(term));
  }).sort(([left], [right]) => left[0].localeCompare(right[0]));
  return (
    <LessonTextProvider notationGlossary={course.glossary}>
      <header className="page-heading">
        <a className="page-kicker" href={courseOverviewHref(course)}>{course.title} overview</a>
        <h1>Course reference</h1>
        {course.Sources && <a className="page-source-link" href={courseHref(course) + '/sources'}>Read course sources</a>}
      </header>
      <ReferenceEntries course={course} title="Reference sheet" entries={course.reference?.sheet} />
      <ReferenceEntries course={course} title="Equations" entries={course.reference?.equations} />
      {glossary && (
        <section className="content-section">
          <h2>Glossary</h2>
          <div className="search-box reference-search">
            <input type="search" placeholder="Search the glossary…" aria-label="Search the glossary" value={query}
              onChange={event => setQuery(event.target.value)} />
          </div>
          {glossary.length === 0 && <p role="status">No matching terms.</p>}
          <dl className="reference-list">{glossary.map(([[name, ...aliases], text]) => (
            <div key={[name, ...aliases, text].join('\n')}>
              <dt>{name}{aliases.length > 0 && <small>{aliases.join(', ')}</small>}</dt>
              <dd><LessonProse text={text} /></dd>
            </div>
          ))}</dl>
        </section>
      )}
    </LessonTextProvider>
  );
}
