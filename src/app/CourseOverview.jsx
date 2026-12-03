import React, { Suspense } from 'react';
import { assessmentHref, courseHref, courseOverviewHref } from '../catalog.js';
import { disciplines, resumeLesson, studyTime } from '../learning.js';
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

export default function CourseOverview({ course, coursesById, completed, record }) {
  const { overview, Readiness } = course;
  const resume = resumeLesson(course, completed, record?.lastLesson);
  const started = record?.lastLesson || completed.length;
  const finished = completed.length === course.lessons.length;

  return (
    <>
      <header className="page-heading">
        {overview && <p>{disciplines[overview.discipline]}</p>}
        <h1>{course.title}</h1>
        <p>{course.summary}</p>
      </header>
      <div className="course-actions">
        <a className="button button-primary" href={courseHref(course, resume)}>
          {finished ? 'Review lessons' : started ? 'Resume learning' : 'Start course'}
        </a>
        <a className="button" href="#curriculum" onClick={event => {
          event.preventDefault();
          const target = document.getElementById('curriculum');
          target.focus();
          target.scrollIntoView();
        }}>Browse curriculum</a>
        {(course.glossary?.length > 0 || course.reference) &&
          <a className="button" href={courseHref(course) + '/reference'}>Course reference</a>}
      </div>
      <section className="course-panel">
        <CourseProgress course={course} completed={completed} />
        {overview && (
          <>
            <dl className="course-facts">
              <div><dt>Difficulty</dt><dd>{overview.difficulty}</dd></div>
              <div><dt>Estimated study time</dt><dd>{studyTime(overview.minutes)}</dd></div>
              <div><dt>Audience</dt><dd>{overview.audience}</dd></div>
            </dl>
            <h2>What you’ll learn</h2>
            <ul>{overview.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
            <h2>Recommended preparation</h2>
            {overview.prerequisites?.length ? (
              <ul>{overview.prerequisites.map(({ label, courseId, lessonId }) => {
                const target = coursesById.get(courseId);
                const href = target && (lessonId ? courseHref(target, target.lessonsById.get(lessonId)) : courseOverviewHref(target));
                return <li key={label}>{href ? <a href={href}>{label}</a> : label}</li>;
              })}</ul>
            ) : <p>You can begin with the first lesson.</p>}
          </>
        )}
      </section>
      {Readiness && <Suspense fallback={<p role="status">Loading readiness…</p>}><Readiness completed={completed} /></Suspense>}
      <section id="curriculum" className="content-section" tabIndex={-1}>
        <h2>Curriculum</h2>
        {course.curriculum.map(group => (
          <details open={group === course.curriculum[0] || group.id === resume.group.id} key={group.id} className="course-group">
            <summary>{group.title}</summary>
            {group.description && <p>{group.description}</p>}
            {group.units.map(unit => (
              <div key={unit.id}>
                <h3>{unit.title}</h3>
                <ol>{unit.lessons.map(lesson => (
                  <li key={lesson.id}>
                    <a href={courseHref(course, lesson)}>{lesson.title}</a>
                    {completed.includes(lesson.id) && <small>Completed</small>}
                  </li>
                ))}</ol>
                {unit.assessment && <AssessmentLink course={course} assessment={unit.assessment} scores={record?.scores} />}
              </div>
            ))}
          </details>
        ))}
      </section>
      {course.capstone && <section className="content-section">
        <h2>Course capstone</h2>
        <AssessmentLink course={course} assessment={course.capstone} scores={record?.scores} />
      </section>}
    </>
  );
}
