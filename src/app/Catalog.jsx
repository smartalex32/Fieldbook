import React, { useId } from 'react';
import { ArrowRight, CircleCheck, Route } from 'lucide-react';
import { courseHref, courseOverviewHref, domainHref } from '../catalog.js';
import { resumeLesson, studyTime } from '../learning.js';
import fieldbookIcon from '../assets/fieldbook.svg';
import { completedLessons, CourseProgress, DomainIcon, SidebarBrand } from './navigation.jsx';

const count = (value, noun) => value + ' ' + noun + (value === 1 ? '' : 's');
const lessonCount = courses => courses.reduce((total, course) => total + course.lessons.length, 0);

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

export function Home({ domains, courses, progress, records, paths = [], snapshot }) {
  const activity = course => Date.parse(snapshot?.courses[course.id]?.lastActivityAt ?? '') || 0;
  const inProgress = courses.filter(course => {
    const done = completedLessons(progress, course.id).length;
    return done < course.lessons.length && (done || records[course.id]?.lastLesson);
  }).sort((a, b) => activity(b) - activity(a)).slice(0, 3);
  return (
    <>
      <header className="home-hero">
        <img className="home-mark" src={fieldbookIcon} alt="" width="48" height="48" />
        <h1>Learn engineering by working the problem</h1>
        <p>Illustrated lessons, interactive labs and practice, organized by domain.</p>
        <dl className="home-stats">
          <div><dt>Domains</dt><dd>{domains.length}</dd></div>
          <div><dt>Courses</dt><dd>{courses.length}</dd></div>
          <div><dt>Lessons</dt><dd>{lessonCount(courses)}</dd></div>
        </dl>
      </header>
      {inProgress.length > 0 && (
        <section className="content-section" aria-labelledby="continue-heading">
          <div className="section-header">
            <h2 id="continue-heading">Continue learning</h2>
            <a className="section-link" href="#learning">All in My learning <ArrowRight size={14} aria-hidden="true" /></a>
          </div>
          <ul className="resume-list">{inProgress.map(course => {
            const completed = completedLessons(progress, course.id);
            const next = resumeLesson(course, completed, records[course.id]?.lastLesson);
            return (
              <li key={course.id}>
                <a className="resume-entry" href={courseHref(course, next)}>
                  <span><strong>{course.title}</strong><small>{next.title}</small></span>
                  <CourseProgress course={course} completed={completed} context="compact" />
                </a>
              </li>
            );
          })}</ul>
        </section>
      )}
      <section className="content-section" aria-labelledby="domains-heading">
        <h2 id="domains-heading">Domains</h2>
        {domains.length ? (
          <ul className="domain-grid">{domains.map(domain => (
            <li key={domain.id}>
              <a className="domain-card" href={domainHref(domain)} aria-labelledby={'domain-' + domain.id}>
                <span className="domain-card-icon"><DomainIcon domain={domain} size={20} /></span>
                <h3 id={'domain-' + domain.id}>{domain.title}</h3>
                <p>{domain.summary}</p>
                <ul className="domain-card-courses" aria-label="Courses">
                  {domain.courses.map(course => <li key={course.id}>{course.title}</li>)}
                </ul>
                <span className="domain-card-footer">
                  {count(domain.courses.length, 'course')} · {count(lessonCount(domain.courses), 'lesson')}
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}</ul>
        ) : <p role="status">No courses are available.</p>}
      </section>
      {paths.length > 0 && <section className="content-section" aria-labelledby="home-paths-heading">
        <div className="section-header">
          <h2 id="home-paths-heading">Learning paths</h2>
          <a className="section-link" href="#paths">Browse all {paths.length} paths <ArrowRight size={14} aria-hidden="true" /></a>
        </div>
        <ul className="path-grid">{paths.slice(0, 2).map(path => (
          <li key={path.id} className="path-card">
            <Route size={18} aria-hidden="true" />
            <h3><a href={'#path/' + path.slug}>{path.name}</a></h3>
            <p>{path.description}</p>
            <span className="path-meta">{count(path.courseIds.length, 'course')}</span>
          </li>
        ))}</ul>
      </section>}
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
        {count(domain.courses.length, 'course')} · {count(lessonCount(domain.courses), 'lesson')}
        {minutes > 0 && ' · ' + studyTime(minutes) + ' of study'}
      </p>
      <ul className="course-grid">{domain.courses.map(course => (
        <li key={course.id}>
          <CourseCard course={course} completed={completedLessons(progress, course.id)} record={records[course.id]} />
        </li>
      ))}</ul>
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
                <small>{domain.courses.length}<span className="visually-hidden"> {domain.courses.length === 1 ? 'course' : 'courses'}</span></small>
              </a>
              {active && <ul className="domain-courses" aria-label={domain.label + ' courses'}>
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
