import React, { Suspense } from 'react';
import { ArrowRight, BookOpen, Check, Library, ListTree } from 'lucide-react';
import { assessmentHref, courseHref, courseOverviewHref, domainHref } from '../catalog.js';
import { resumeLesson, studyTime } from '../learning.js';
import { CourseProgress } from './navigation.jsx';

function AssessmentLink({ course, assessment, scores }) {
  const score = scores?.[assessment.id];
  return (
    <p className="assessment-link">
      <a href={assessmentHref(course, assessment)}>{assessment.title}</a>
      {score && <span>Latest result: {score.correct} / {score.total}</span>}
    </p>
  );
}

function showCurriculum(event) {
  event.preventDefault();
  const target = document.getElementById('curriculum');
  target.focus();
  target.scrollIntoView();
}

export default function CourseOverview({ course, domain, coursesById, completed, record }) {
  const { overview, Readiness } = course;
  const resume = resumeLesson(course, completed, record?.lastLesson);
  const started = record?.lastLesson || completed.length;
  const finished = completed.length === course.lessons.length;
  const units = course.curriculum.reduce((total, group) => total + group.units.length, 0);
  const hasReference = course.glossary?.length > 0 || course.reference;
  let number = 0;

  return (
    <>
      <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
        {domain ? <a href={domainHref(domain)}>{domain.label}</a> : <a href="#courses">Domains</a>}
        <span aria-hidden="true">/</span>Course overview
      </nav>
      <header className="page-heading overview-heading">
        <h1>{course.title}</h1>
        <p>{course.summary}</p>
      </header>
      <dl className="overview-facts">
        {overview && <div><dt>Level</dt><dd>{overview.difficulty}</dd></div>}
        {overview && <div><dt>Estimated study time</dt><dd>{studyTime(overview.minutes)}</dd></div>}
        <div><dt>Lessons</dt><dd>{course.lessons.length} in {units} {units === 1 ? 'unit' : 'units'}</dd></div>
        {course.labs && <div><dt>Interactive labs</dt><dd>{Object.keys(course.labs).length}</dd></div>}
      </dl>
      <div className="overview-layout">
        <aside className="overview-panel" aria-label="Your progress">
          <CourseProgress course={course} completed={completed} />
          <a className="button button-primary" href={courseHref(course, resume)}>
            {finished ? 'Review lessons' : started ? 'Resume learning' : 'Start course'}<ArrowRight size={16} aria-hidden="true" />
          </a>
          <p className="overview-next">{finished ? 'All lessons completed.' : <><span>{started ? 'Up next' : 'First lesson'}</span>{resume.title}</>}</p>
          <ul className="overview-links">
            <li><a href="#curriculum" onClick={showCurriculum}><ListTree size={16} aria-hidden="true" />Browse curriculum</a></li>
            {hasReference && <li><a href={courseHref(course) + '/reference'}><BookOpen size={16} aria-hidden="true" />Course reference</a></li>}
            {course.Sources && <li><a href={courseHref(course) + '/sources'}><Library size={16} aria-hidden="true" />Sources</a></li>}
          </ul>
        </aside>
        <div className="overview-body">
          {overview && <>
            <section className="content-section" aria-labelledby="objectives-heading">
              <h2 id="objectives-heading">What you’ll learn</h2>
              <ul className="objective-list">{overview.objectives.map(objective => (
                <li key={objective}><Check size={15} aria-hidden="true" />{objective}</li>
              ))}</ul>
            </section>
            <section className="content-section" aria-labelledby="preparation-heading">
              <h2 id="preparation-heading">Before you start</h2>
              <p className="overview-audience"><strong>Audience.</strong> {overview.audience}</p>
              {overview.prerequisites?.length ? (
                <ul className="preparation-list">{overview.prerequisites.map(({ label, courseId, lessonId }) => {
                  const target = coursesById.get(courseId);
                  const href = target && (lessonId ? courseHref(target, target.lessonsById.get(lessonId)) : courseOverviewHref(target));
                  return <li key={label}>{href ? <a href={href}>{label}</a> : label}</li>;
                })}</ul>
              ) : <p>No preparation needed. You can begin with the first lesson.</p>}
            </section>
          </>}
          {Readiness && <Suspense fallback={<p role="status">Loading readiness…</p>}><Readiness completed={completed} /></Suspense>}
          <section id="curriculum" className="content-section" tabIndex={-1} aria-labelledby="curriculum-heading">
            <h2 id="curriculum-heading">Curriculum</h2>
            {course.curriculum.map((group, index) => {
              const lessons = group.units.flatMap(unit => unit.lessons);
              const done = lessons.filter(lesson => completed.includes(lesson.id)).length;
              return (
                <details open={index === 0 || group.id === resume.group.id} key={group.id} className="curriculum-group">
                  <summary>
                    <span className="curriculum-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="curriculum-title">{group.title}</span>
                    <span className="curriculum-count">{done} / {lessons.length}</span>
                  </summary>
                  <div className="curriculum-body">
                    {group.description && <p>{group.description}</p>}
                    {group.units.map(unit => (
                      <div className="curriculum-unit" key={unit.id}>
                        <h3>{unit.title}</h3>
                        <ol>{unit.lessons.map(lesson => {
                          number += 1;
                          const isDone = completed.includes(lesson.id);
                          return (
                            <li key={lesson.id} value={number}>
                              <a href={courseHref(course, lesson)} aria-current={lesson === resume && !finished ? 'step' : undefined}>
                                <span className="lesson-marker" aria-hidden="true">{isDone ? <Check size={12} /> : <span />}</span>
                                <span>{lesson.title}</span>
                                {isDone && <span className="visually-hidden"> (completed)</span>}
                              </a>
                            </li>
                          );
                        })}</ol>
                        {unit.assessment && <AssessmentLink course={course} assessment={unit.assessment} scores={record?.scores} />}
                      </div>
                    ))}
                  </div>
                </details>
              );
            })}
          </section>
          {course.capstone && <section className="content-section" aria-labelledby="capstone-heading">
            <h2 id="capstone-heading">Course capstone</h2>
            <AssessmentLink course={course} assessment={course.capstone} scores={record?.scores} />
          </section>}
        </div>
      </div>
    </>
  );
}
