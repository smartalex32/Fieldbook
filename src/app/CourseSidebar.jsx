import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, FileText, Search, X } from 'lucide-react';
import { courseHref, courseOverviewHref, domainHref, normalizeSearch } from '../catalog.js';
import { CourseProgress, SidebarBrand } from './navigation.jsx';

function LinkToLesson({ course, lesson, active, completed, onSelect, linkRef }) {
  return (
    <a className={['lesson-link', active && 'selected'].filter(Boolean).join(' ')}
       ref={linkRef} aria-current={active ? 'page' : undefined} href={courseHref(course, lesson)} onClick={onSelect}>
      <span className="lesson-marker" aria-hidden="true">
        {completed ? <Check size={12} /> : <span />}
      </span>
      <span>{lesson.title}</span>
    </a>
  );
}

export default function CourseSidebar({ route, domain, activeLesson, completed, onSelect, menu }) {
  const [query, setQuery] = useState('');
  const { course } = route;
  const current = route.lesson ?? activeLesson ?? course.lessons[0];
  const [opened, setOpened] = useState(() => new Set([current.group.id, current.unit.id]));
  const term = normalizeSearch(query);
  const terms = term.split(' ');
  const input = useRef(null);
  const activeLink = useRef(null);
  const matchesQuery = lesson => !term || terms.every(word => course.lessonsById.get(lesson.id).searchText.includes(word));

  useEffect(() => {
    setOpened(previous => new Set(previous).add(current.group.id).add(current.unit.id));
  }, [current.group.id, current.unit.id]);
  useEffect(() => {
    const active = activeLink.current;
    const scroll = active?.closest(menu ? '.sidebar' : '.sidebar-scroll');
    if (!scroll?.clientHeight) return;
    const target = active.getBoundingClientRect();
    const viewport = scroll.getBoundingClientRect();
    const topInset = menu ? 64 : 0;
    if (target.top < viewport.top + topInset || target.bottom > viewport.bottom) {
      scroll.scrollTop += target.top - viewport.top - topInset - 8;
    }
  }, [current.id, opened, menu]);

  function toggle(id) {
    setOpened(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectLesson() {
    setQuery('');
    onSelect();
  }

  return (
    <aside className="sidebar" id="course-sidebar">
      <SidebarBrand onSelect={onSelect} />
      <div className="sidebar-top course-sidebar-header">
        <a className="course-back" href={domain ? domainHref(domain) : '#courses'} onClick={onSelect}>
          <ArrowLeft size={15} aria-hidden="true" />{domain?.label ?? 'All domains'}
        </a>
        <h2>
          <a className="course-title-link" href={courseOverviewHref(course)}
            aria-current={route.page === 'overview' ? 'page' : undefined} onClick={onSelect}>{course.title}</a>
        </h2>
        <div className="search-box">
          <Search size={16} aria-hidden="true" />
          <input ref={input} aria-label="Search curriculum" type="search" placeholder="Find a concept…" value={query}
                 autoCorrect="off" autoCapitalize="none" enterKeyHint="search"
                 onChange={event => setQuery(event.target.value)} />
          {query && (
            <button type="button" className="clear-search" aria-label="Clear search" onClick={() => {
              setQuery('');
              input.current?.focus();
            }}><X size={16} aria-hidden="true" /></button>
          )}
        </div>
      </div>
      <nav className="sidebar-scroll" aria-label="Course units">
        {course.curriculum.map(group => {
          const units = group.units.map(unit => ({ ...unit, matches: unit.lessons.filter(matchesQuery) }))
            .filter(unit => unit.matches.length);
          if (!units.length) return null;
          const expanded = Boolean(term || opened.has(group.id));
          return (
            <section className="side-group" key={group.id}>
              <button type="button" aria-expanded={expanded} aria-controls={'group-' + group.id}
                      className="group-button" disabled={Boolean(term)} onClick={() => toggle(group.id)}>
                <span>{group.title}</span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <div className="unit-list" id={'group-' + group.id} hidden={!expanded}>
                {units.map(unit => {
                  const unitExpanded = Boolean(term || opened.has(unit.id));
                  return (
                    <div className="side-unit" key={unit.id}>
                      <button type="button" className="unit-button" aria-controls={'unit-' + unit.id}
                              aria-expanded={unitExpanded} disabled={Boolean(term)} onClick={() => toggle(unit.id)}>
                        <span>{unit.title}</span><ChevronDown size={14} aria-hidden="true" />
                      </button>
                      <div className="unit-lessons" id={'unit-' + unit.id} hidden={!unitExpanded}>
                        {unit.matches.map(lesson => (
                          <LinkToLesson course={course} lesson={lesson} key={lesson.id} active={route.lesson?.id === lesson.id}
                                        linkRef={route.lesson?.id === lesson.id ? activeLink : undefined}
                                        completed={completed.includes(lesson.id)} onSelect={selectLesson} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        {term && !course.lessons.some(matchesQuery) && <p className="no-results" role="status">No matching concepts.</p>}
      </nav>
      <div className="sidebar-footer">
        {(course.glossary?.length > 0 || course.reference) && <a className="sidebar-sources"
          href={courseHref(course) + '/reference'} aria-current={route.page === 'reference' ? 'page' : undefined}
          onClick={onSelect}><FileText size={17} />Course reference</a>}
        {course.Sources && (
          <a className="sidebar-sources" href={courseHref(course) + '/sources'}
             aria-current={route.page === 'sources' ? 'page' : undefined} onClick={onSelect}>
            <FileText size={17} />Sources
          </a>
        )}
        <div className="sidebar-progress">
          <CourseProgress course={course} completed={completed} context="course" />
        </div>
      </div>
    </aside>
  );
}
