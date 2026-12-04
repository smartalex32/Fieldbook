import React, { useId, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { normalizeSearch } from '../catalog.js';

function lessonCount(course) {
  const count = course.lessons.length;
  return count + (count === 1 ? ' lesson' : ' lessons');
}

export function CoursePicker({ catalog, courseIds, onAdd, searchRef, disabled, limit = 40 }) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const resultsId = useId();
  const terms = normalizeSearch(query).split(' ');
  const results = catalog.courses.filter(course => {
    const text = normalizeSearch([course.title, course.id, course.summary].join(' '));
    return (!domain || catalog.domainOf(course)?.id === domain) && terms.every(term => text.includes(term));
  });

  return (
    <aside aria-label="Add courses">
      <div className="picker" role="search" aria-label="Find courses">
        <h2 className="panel-title">Add courses from the catalog</h2>
        <label className="search-box">
          <Search size={16} aria-hidden="true" /><span className="visually-hidden">Search courses</span>
          <input type="search" ref={searchRef} value={query} onChange={event => setQuery(event.target.value)}
            placeholder={'Search ' + catalog.courses.length + ' courses'} aria-controls={resultsId} />
        </label>
        <div className="picker-filters" role="group" aria-label="Filter by domain">
          <button type="button" className="filter-chip" aria-pressed={!domain} onClick={() => setDomain('')}>All</button>
          {catalog.domains.map(item => (
            <button type="button" key={item.id} className="filter-chip" aria-pressed={domain === item.id}
              onClick={() => setDomain(item.id)}>{item.label ?? item.title}</button>
          ))}
        </div>
        <p className="field-hint" role="status">
          {results.length ? results.length + (results.length === 1 ? ' course found' : ' courses found') : 'No matching courses'}
        </p>
        {courseIds.length >= limit && <p className="field-hint">Choose up to {limit} courses.</p>}
        <ul className="picker-results" id={resultsId}>
          {results.map(course => {
            const added = courseIds.includes(course.id);
            return (
              <li className="picker-result" key={course.id}>
                <span><strong>{course.title}</strong><small>
                  {[course.id, course.overview?.difficulty, lessonCount(course)].filter(Boolean).join(' · ')}
                </small></span>
                <button type="button" className="button" disabled={disabled || added || courseIds.length >= limit}
                  aria-label={added ? course.title + ' added' : 'Add ' + course.title}
                  onClick={() => { searchRef?.current?.focus({ preventScroll: true }); onAdd(course.id); }}>
                  {added ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                  {added ? 'Added' : 'Add'}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
