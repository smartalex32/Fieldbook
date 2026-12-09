import React, { useId } from 'react';
import { ArrowRight, CircleCheck } from 'lucide-react';
import { courseOverviewHref, domainHref } from '../catalog.js';
import { studyTime } from '../learning.js';
import FieldbookMark from '../components/FieldbookMark.jsx';
import { completedLessons, CourseProgress, DomainIcon, SidebarBrand } from './navigation.jsx';
import ResumeCourses from './ResumeCourses.jsx';

const count = (value, noun) => value + ' ' + noun + (value === 1 ? '' : 's');
const lessonCount = courses => courses.reduce((total, course) => total + course.lessons.length, 0);
const courseCounts = ({ courses, planned }) =>
  `${courses.length} registered · ${planned.length} planned · ${courses.length + planned.length} total`;

function CourseCard({ course, completed, record, headingLevel: Heading = 'h2' }) {
  const id = useId();
  const started = completed.length > 0 || record?.lastLesson;
  const finished = completed.length === course.lessons.length;
  const { overview } = course;
  return (
    <a className="course-card" href={courseOverviewHref(course)} aria-labelledby={id}>
      {overview && <span className="course-card-meta">
        <span className="tag">{overview.difficulty}</span>
        <span>{studyTime(overview.minutes)}</span>
      </span>}
      <Heading className="course-card-title" id={id}>{course.title}</Heading>
      <p>{course.summary}</p>
      <span className="course-card-footer">
        {finished ? <span className="status" data-state="complete"><CircleCheck size={14} aria-hidden="true" /> Completed</span>
          : started ? <CourseProgress course={course} completed={completed} context="compact" />
            : <span className="course-card-status">{count(course.lessons.length, 'lesson')}</span>}
        <span className="course-card-cta">{finished ? 'Review' : started ? 'Continue' : 'View course'}<ArrowRight size={15} aria-hidden="true" /></span>
      </span>
    </a>
  );
}

export function DomainIndex({ domains, courses, progress, records, children, snapshot }) {
  return (
    <>
      <header className="home-hero">
        <div className="home-hero-kicker">
          <FieldbookMark className="home-mark" />
          <p className="eyebrow browse-eyebrow"><span aria-hidden="true" /> Fieldbook curriculum</p>
        </div>
        <h1>Learn engineering by working the problem</h1>
        <p>Illustrated lessons, interactive labs and practice, organized by domain.</p>
        <dl className="home-stats">
          <div><dt>Domains</dt><dd>{domains.length}</dd></div>
          <div><dt>Registered courses</dt><dd>{courses.length}</dd></div>
          <div><dt>Planned courses</dt><dd>{domains.reduce((total, domain) => total + domain.planned.length, 0)}</dd></div>
          <div><dt>Lessons</dt><dd>{lessonCount(courses)}</dd></div>
        </dl>
      </header>
      <ResumeCourses {...{ courses, progress, records, snapshot }} />
      <section className="content-section" aria-labelledby="domains-heading">
        <h2 id="domains-heading">Domains</h2>
        {domains.length ? (
          <ul className="domain-grid">{domains.map(domain => (
            <li key={domain.id}>
              <a className="domain-card" href={domainHref(domain)} aria-labelledby={'domain-' + domain.id}>
                <span className="domain-card-icon"><DomainIcon domain={domain} size={18} /></span>
                <h3 id={'domain-' + domain.id}>{domain.title}</h3>
                <p>{domain.summary}</p>
                <ul className="domain-card-courses" aria-label="Courses">
                  {domain.courses.map(course => <li key={course.id}>{course.title}</li>)}
                  {domain.planned.map(course => (
                    <li key={course.id}>{course.title} <span className="domain-course-status">· {course.status}</span></li>
                  ))}
                </ul>
                <span className="domain-card-footer">
                  {courseCounts(domain)}
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}</ul>
        ) : <p role="status">No courses are available.</p>}
      </section>
      {children}
    </>
  );
}

export function DomainPage({ domain, progress, records }) {
  const minutes = domain.courses.reduce((total, course) => total + (course.overview?.minutes ?? 0), 0);
  return (
    <>
      <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
        <a href="#courses">Domains</a><span aria-hidden="true">/</span>{domain.label}
      </nav>
      <header className="page-heading domain-heading">
        <span className="domain-heading-icon"><DomainIcon domain={domain} size={22} /></span>
        <div>
          <h1>{domain.title}</h1>
          <p>{domain.summary}</p>
        </div>
      </header>
      <p className="domain-summary">
        {courseCounts(domain)}
        {domain.courses.length > 0 && ' · ' + count(lessonCount(domain.courses), 'lesson')}
        {minutes > 0 && ' · ' + studyTime(minutes) + ' of study'}
      </p>
      <ul className="course-grid">
        {domain.courses.map(course => (
          <li key={course.id}>
            <CourseCard course={course} completed={completedLessons(progress, course.id)} record={records[course.id]} />
          </li>
        ))}
        {domain.planned.map(course => (
          <li key={course.id}>
            <article className="planned-course-card">
              <span className="course-card-meta"><span className="tag">{course.status}</span></span>
              <h2 className="course-card-title">{course.title}</h2>
              <p>{course.summary}</p>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}

export function DomainSidebar({ domains, activeDomain, progress, onSelect, primaryNav, footer }) {
  return (
    <aside className="sidebar" id="course-sidebar">
      <SidebarBrand onSelect={onSelect} />
      {primaryNav}
      <nav className="sidebar-scroll domain-nav" aria-labelledby="domain-nav-label">
        <h2 className="sidebar-label" id="domain-nav-label">Domains</h2>
        {domains.length ? <ul className="domain-list">{domains.map(domain => {
          const active = domain.id === activeDomain?.id;
          return (
            <li key={domain.id}>
              <a className="domain-link" href={domainHref(domain)} aria-current={active ? 'page' : undefined} onClick={onSelect}>
                <DomainIcon domain={domain} size={16} />
                <span>{domain.label}</span>
                <small>{domain.courses.length + domain.planned.length}
                  <span className="visually-hidden"> total {domain.courses.length + domain.planned.length === 1 ? 'course' : 'courses'}</span>
                </small>
              </a>
              {active && domain.courses.length > 0 && <ul className="domain-courses" aria-label={domain.label + ' registered courses'}>
                {domain.courses.map(course => (
                  <li key={course.id}>
                    <a className="course-link" href={courseOverviewHref(course)} onClick={onSelect}
                      aria-labelledby={'side-course-' + course.id}>
                      <span id={'side-course-' + course.id}>{course.title}</span>
                      <CourseProgress course={course} completed={completedLessons(progress, course.id)} context="compact" />
                    </a>
                  </li>
                ))}
              </ul>}
            </li>
          );
        })}</ul> : <p className="no-results">No courses are available.</p>}
      </nav>
      {footer}
    </aside>
  );
}
