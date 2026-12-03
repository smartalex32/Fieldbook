import React, { useId } from 'react';
import { ArrowRight } from 'lucide-react';
import { courseHref } from '../catalog.js';
import { completedLessons, CourseProgress, SidebarBrand } from './navigation.jsx';

function CourseEntry({ course, completed, onSelect, showSummary = false }) {
  const id = useId();
  return (
    <a
      href={courseHref(course)}
      className={showSummary ? 'course-entry' : 'course-entry course-entry-compact'}
      aria-labelledby={id}
      onClick={onSelect}
    >
      <span className="course-entry-heading">
        <span id={id}>{course.title}</span>{showSummary && <ArrowRight size={16} aria-hidden="true" />}
      </span>
      {showSummary && <p>{course.summary}</p>}
      <CourseProgress course={course} completed={completed} context={showSummary ? undefined : 'compact'} />
    </a>
  );
}

export default function Catalog({ courses, progress, sidebar = false, onSelect }) {
  const entries = courses.map(course => (
    <li key={course.id}>
      <CourseEntry
        course={course}
        completed={completedLessons(progress, course.id)}
        showSummary={!sidebar}
        onSelect={onSelect}
      />
    </li>
  ));
  return sidebar ? (
    <aside className="sidebar" id="course-sidebar">
      <SidebarBrand onSelect={onSelect} />
      <div className="sidebar-top"><h2>Courses</h2></div>
      <nav className="sidebar-scroll" aria-label="Courses">
        {entries.length ? <ul className="course-list">{entries}</ul> : <p className="no-results">No courses are available.</p>}
      </nav>
    </aside>
  ) : (
    <>
      <header className="page-heading">
        <h1>Courses</h1>
        <p>Explore illustrated lessons with interactive labs and practice.</p>
      </header>
      {entries.length
        ? <ul className="course-list catalog-grid">{entries}</ul>
        : <p role="status">No courses are available.</p>}
    </>
  );
}
