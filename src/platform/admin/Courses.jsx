import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, GripVertical, Plus, Search, Trash2, TriangleAlert } from 'lucide-react';
import { normalizeSearch } from '../../catalog.js';
import { FieldError } from './components.jsx';

function reordered(ids, from, to) {
  const next = [...ids];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

function lessonCount(course) {
  return course.lessons.length + (course.lessons.length === 1 ? ' lesson' : ' lessons');
}

export function CourseOrder({ coursesById, courseIds, onChange, searchRef, error, unavailable, disabled }) {
  const headingId = useId();
  const helpId = useId();
  const errorId = useId();
  const list = useRef(null);
  const handleFocus = useRef(null);
  const drag = useRef(null);
  const [grabbed, setGrabbed] = useState(null);
  const [drop, setDrop] = useState(null);
  const [announcement, setAnnouncement] = useState('');
  const total = courseIds.length;

  useLayoutEffect(() => {
    const target = handleFocus.current;
    if (!target) return;
    handleFocus.current = null;
    if (target === 'picker') {
      searchRef.current?.focus();
    } else {
      list.current?.children[target.index]?.querySelector('[data-control="' + target.control + '"]')?.focus();
    }
  }, [courseIds, searchRef]);

  function move(from, to, control) {
    if (to < 0 || to >= total || to === from) return;
    handleFocus.current = { index: to, control };
    onChange(reordered(courseIds, from, to));
    setAnnouncement('Moved to position ' + (to + 1) + ' of ' + total + '.');
  }

  function toggleGrab(id, title, index) {
    if (grabbed?.id === id) {
      setGrabbed(null);
      setAnnouncement('Dropped at position ' + (index + 1) + ' of ' + total + '.');
    } else {
      setGrabbed({ id, index });
      setAnnouncement(title + ' picked up. Position ' + (index + 1) + ' of ' + total + '.');
    }
  }

  function handleKey(event, id, index) {
    if (grabbed?.id !== id) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(index, index + (event.key === 'ArrowUp' ? -1 : 1), 'handle');
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      move(index, grabbed.index, 'handle');
      setGrabbed(null);
      setAnnouncement('Reordering canceled. Position ' + (grabbed.index + 1) + ' of ' + total + '.');
    }
  }

  function startDrag(event, index) {
    if (!event.isPrimary || event.button !== 0) return;
    setGrabbed(null);
    drag.current = { pointer: event.pointerId, from: index };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragTarget(event) {
    const row = document.elementFromPoint(event.clientX, event.clientY)?.closest('.order-item');
    return row?.parentElement === list.current ? Number(row.dataset.position) : null;
  }

  function finishDrag(event) {
    if (drag.current?.pointer !== event.pointerId) return;
    const to = dragTarget(event);
    if (to !== null) move(drag.current.from, to, 'handle');
    cancelDrag();
  }

  function cancelDrag() {
    drag.current = null;
    setDrop(null);
  }

  function remove(index, title) {
    const remaining = courseIds.filter((_, position) => position !== index);
    const nextIndex = Math.min(index, remaining.length - 1);
    handleFocus.current = remaining.length
      ? { index: nextIndex, control: coursesById.has(remaining[nextIndex]) ? 'handle' : 'remove' }
      : 'picker';
    // Small screens hide the drag handle, so use the next row's remove action.
    if (remaining.length && window.matchMedia('(max-width: 800px)').matches) handleFocus.current.control = 'remove';
    onChange(remaining);
    setGrabbed(null);
    setAnnouncement('Removed ' + title + '.');
  }

  const problem = error || (unavailable && 'Remove the unavailable courses before publishing.');
  return (
    <section className="surface-panel" aria-labelledby={headingId}>
      <div className="section-header">
        <h2 className="panel-title" id={headingId}>Courses in this path · {total}</h2>
        {total > 1 && <span className="field-hint admin-order-hint">Drag, or use the arrow buttons</span>}
      </div>
      {!total && <p className="panel-text">Add courses from the catalog to set the order for this path.</p>}
      <ol ref={list} className="order-list" role="list" aria-labelledby={headingId}
        aria-describedby={helpId + (problem ? ' ' + errorId : '')}>
        {courseIds.map((id, index) => {
          const course = coursesById.get(id);
          const title = course?.title ?? 'unavailable course ' + id;
          return (
            <li key={id} className="order-item" data-position={index} data-dropzone={drop === index || undefined}
              data-invalid={!course || undefined} data-grabbed={grabbed?.id === id || undefined}>
              {course
                ? <button type="button" className="icon-button drag-handle" data-control="handle" disabled={disabled}
                    aria-pressed={grabbed?.id === id} aria-describedby={helpId}
                    aria-label={'Reorder ' + title + ', position ' + (index + 1) + ' of ' + total}
                    onClick={event => { if (event.detail === 0) toggleGrab(id, title, index); }}
                    onKeyDown={event => handleKey(event, id, index)}
                    onPointerDown={event => startDrag(event, index)}
                    onPointerMove={event => {
                      if (drag.current?.pointer !== event.pointerId) return;
                      const to = dragTarget(event);
                      setDrop(to === drag.current.from ? null : to);
                    }}
                    onPointerUp={finishDrag} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}>
                    <GripVertical size={16} aria-hidden="true" />
                  </button>
                : <span className="icon-button drag-handle" aria-hidden="true"><TriangleAlert size={16} /></span>}
              <span className="order-index" aria-hidden="true">{index + 1}</span>
              <span><strong>{course?.title ?? 'Unavailable course'}</strong>
                <small>{id} · {course ? lessonCount(course) : 'missing from the catalog'}</small></span>
              <span className="order-actions">
                {course && (
                  <>
                    <button type="button" className="icon-button" data-control="up" disabled={disabled}
                      aria-disabled={index === 0 || undefined} tabIndex={index === 0 ? -1 : undefined}
                      aria-label={'Move ' + title + ' up'} onClick={() => move(index, index - 1, 'up')}>
                      <ArrowUp size={16} aria-hidden="true" />
                    </button>
                    <button type="button" className="icon-button" data-control="down" disabled={disabled}
                      aria-disabled={index === total - 1 || undefined} tabIndex={index === total - 1 ? -1 : undefined}
                      aria-label={'Move ' + title + ' down'} onClick={() => move(index, index + 1, 'down')}>
                      <ArrowDown size={16} aria-hidden="true" />
                    </button>
                  </>
                )}
                <button type="button" className={course ? 'icon-button' : 'button button-danger'} data-control="remove"
                  disabled={disabled} aria-label={'Remove ' + title} onClick={() => remove(index, title)}>
                  <Trash2 size={16} aria-hidden="true" />{!course && 'Remove'}
                </button>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="visually-hidden" id={helpId}>Press Space or Enter to pick up a course, use the arrows to move it,
        press Space or Enter to drop it, or press Escape to cancel.</p>
      <p className="visually-hidden" role="status" aria-live="assertive" aria-atomic="true">{announcement}</p>
      <FieldError id={errorId}>{problem}</FieldError>
    </section>
  );
}

export function CoursePicker({ catalog, courseIds, onAdd, searchRef, disabled }) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const resultsId = useId();
  const terms = normalizeSearch(query).split(' ');
  const results = catalog.courses.filter(course => {
    const text = normalizeSearch(course.title + ' ' + course.id);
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
        {courseIds.length >= 40 && <p className="field-hint">A path can have up to 40 courses.</p>}
        <ul className="picker-results" id={resultsId}>
          {results.map(course => {
            const added = courseIds.includes(course.id);
            return (
              <li className="picker-result" key={course.id}>
                <span><strong>{course.title}</strong><small>
                  {[course.id, course.overview?.difficulty, lessonCount(course)].filter(Boolean).join(' · ')}
                </small></span>
                <button type="button" className="button" disabled={disabled || added || courseIds.length >= 40}
                  aria-label={added ? course.title + ' is in this path' : 'Add ' + course.title}
                  onClick={() => { searchRef.current?.focus({ preventScroll: true }); onAdd(course.id); }}>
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
