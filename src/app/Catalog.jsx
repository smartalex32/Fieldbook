import React, { useId } from 'react';
import { ArrowRight } from 'lucide-react';
import { courseHref, courseOverviewHref } from '../catalog.js';
import { disciplines } from '../learning.js';
import { completedLessons, CourseProgress, SidebarBrand } from './navigation.jsx';

function CourseEntry({ course, completed, onSelect, showSummary = false }) {
  const id = useId();
  return (
    <a
      href={course.overview ? courseOverviewHref(course) : courseHref(course)}
      className={showSummary ? 'course-entry' : 'course-entry course-entry-compact'}
      aria-labelledby={id}
      onClick={onSelect}
    >
      <span className="course-entry-heading">
        <span id={id}>{course.title}</span>{showSummary && <ArrowRight size={16} aria-hidden="true" />}
      </span>
      {showSummary && <>
        <p>{course.summary}</p>
        {course.overview && <p className="course-difficulty">{course.overview.difficulty}</p>}
      </>}
      <CourseProgress course={course} completed={completed} context={showSummary ? undefined : 'compact'} />
    </a>
  );
}

export default function Catalog({ courses, progress, learningPaths = [], sidebar = false, onSelect }) {
  const entry = course => (
    <li key={course.id}>
      <CourseEntry
        course={course}
        completed={completedLessons(progress, course.id)}
        showSummary={!sidebar}
        onSelect={onSelect}
      />
    </li>
  );
  const groups = Object.entries(disciplines).map(([id, title]) =>
    [title, courses.filter(course => course.overview?.discipline === id)]).filter(([, items]) => items.length);
  const uncategorized = courses.filter(course => !course.overview);
  return sidebar ? (
    <aside className="sidebar" id="course-sidebar">
      <SidebarBrand onSelect={onSelect} />
      <div className="sidebar-top"><h2>Courses</h2></div>
      <nav className="sidebar-scroll" aria-label="Courses">
        {courses.length ? <ul className="course-list">{courses.map(entry)}</ul> : <p className="no-results">No courses are available.</p>}
      </nav>
    </aside>
  ) : (
    <>
      <header className="page-heading">
        <h1>Courses</h1>
        <p>Explore illustrated lessons with interactive labs and practice.</p>
      </header>
      {learningPaths.length > 0 && <section className="course-paths">
        <h2>Learning paths</h2>
        <div className="path-grid">{learningPaths.map(path => (
          <details className="course-group" key={path.id}>
            <summary>{path.title}</summary>
            <p>{path.description}</p>
            <ol>{path.courses.map(course =>
              <li key={course.id}><a href={courseOverviewHref(course)}>{course.title}</a></li>)}</ol>
          </details>
        ))}</div>
      </section>}
      {uncategorized.length > 0 && <ul className="course-list catalog-grid">{uncategorized.map(entry)}</ul>}
      {groups.map(([title, items]) => (
        <section className="catalog-discipline" key={title}>
          <h2>{title}</h2>
          <ul className="course-list catalog-grid">{items.map(entry)}</ul>
        </section>
      ))}
      {courses.length === 0 && <p role="status">No courses are available.</p>}
    </>
  );
}
