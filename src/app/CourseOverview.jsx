import React, { Suspense, useId, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Library, ListTree, RotateCcw, Route } from 'lucide-react';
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

function ResetCourse({ course, accountId, reset }) {
  const dialog = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function confirm() {
    setBusy(true);
    setError(false);
    try {
      await reset({ scope: 'course', courseId: course.id });
      dialog.current?.close();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button type="button" className="overview-link-button" onClick={() => {
      setError(false);
      dialog.current?.showModal();
    }}><RotateCcw size={16} aria-hidden="true" />Reset course progress…</button>
    <dialog className="dialog" role="alertdialog" ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={event => { if (busy) event.preventDefault(); }}>
      <h2 id={titleId}>Reset progress for {course.title}?</h2>
      <p id={descriptionId}>This clears lesson completion and your resume location {accountId ? 'across your account' : 'in this browser'}. Your practice results stay available.</p>
      {error && <p role="alert">Progress couldn’t be reset. Try again.</p>}
      <div className="dialog-actions">
        <button type="button" className="button" autoFocus disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        <button type="button" className="button button-danger-solid" disabled={busy} onClick={confirm}>
          {busy ? 'Resetting…' : 'Reset course progress'}
        </button>
      </div>
    </dialog>
  </>;
}

export default function CourseOverview({
  course, domain, coursesById, completed, record, accountId, reset, paths = [], snapshot, feedbackAction,
}) {
  const { overview, Readiness } = course;
  const resume = resumeLesson(course, completed, record?.lastLesson);
  const started = Boolean(record?.lastLesson || completed.length);
  const finished = completed.length === course.lessons.length;
  const units = course.curriculum.reduce((total, group) => total + group.units.length, 0);
  const hasReference = course.glossary?.length > 0 || course.reference;
  const scores = Object.entries(record?.scores ?? {});
  const attemptDates = snapshot?.latest ?? {};
  const latest = scores.reduce((recent, item) => !recent || (attemptDates[item[0]]?.submittedAt ?? '') >= (attemptDates[recent[0]]?.submittedAt ?? '') ? item : recent, null);
  const completedAt = finished && snapshot?.completed.reduce((latest, item) => item.at > latest ? item.at : latest, '');

  return (
    <>
      <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
        {domain ? <a href={domainHref(domain)}>{domain.label}</a> : <a href="#courses">Domains</a>}
        <span aria-hidden="true">/</span>Course overview
      </nav>
      <header className="page-heading overview-heading">
        <h1>{course.title}</h1>
        <p>{course.summary}</p>
        {feedbackAction}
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
          {completedAt && <p className="panel-text">Completed on {new Date(completedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>}
          {course.assessments.size > 0 && <div className="panel-block">
            <h2 className="panel-title">Practice results</h2>
            <p className="panel-text">{latest
              ? <>{scores.length} of {course.assessments.size} assessments attempted · latest <strong>{latest[1].correct} / {latest[1].total}</strong> on {course.assessments.get(latest[0])?.title}</>
              : 'No practice attempts yet'}</p>
            <a className="section-link" href={'#learning/assessments?course=' + course.id}>
              Attempt history <ArrowRight size={14} aria-hidden="true" />
            </a>
          </div>}
          {paths.length > 0 && <div className="panel-block">
            <h2 className="panel-title">In learning paths</h2>
            <ul className="panel-paths">{paths.slice(0, 3).map(path => (
              <li key={path.id}><a href={'#path/' + path.slug}>
                <Route size={16} aria-hidden="true" />
                <span>{path.name}<small>Step {path.courseIds.indexOf(course.id) + 1} of {path.courseIds.length}</small></span>
              </a></li>
            ))}</ul>
            {paths.length > 3 && <a className="section-link" href={'#paths?course=' + course.id}>+{paths.length - 3} more</a>}
          </div>}
          <ul className="overview-links">
            <li><a href="#curriculum" onClick={showCurriculum}><ListTree size={16} aria-hidden="true" />Browse curriculum</a></li>
            {hasReference && <li><a href={courseHref(course) + '/reference'}><BookOpen size={16} aria-hidden="true" />Course reference</a></li>}
            {course.Sources && <li><a href={courseHref(course) + '/sources'}><Library size={16} aria-hidden="true" />Sources</a></li>}
            {reset && started && <li><ResetCourse course={course} accountId={accountId} reset={reset} /></li>}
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
                <ul className="preparation-list">{overview.prerequisites.map(({ label, courseId, lessonId, comingSoon, note }) => {
                  const target = coursesById.get(courseId);
                  const href = target && (lessonId ? courseHref(target, target.lessonsById.get(lessonId)) : courseOverviewHref(target));
                  return <li key={label}>
                    {href ? <a href={href}>{label}</a> : label}
                    {comingSoon && <> · <strong>Coming soon</strong></>}
                    {note && <p className="preparation-note">{note}</p>}
                  </li>;
                })}</ul>
              ) : <p>No preparation needed. You can begin with the first lesson.</p>}
              {overview.prerequisites?.some(item => item.comingSoon || item.note) && (
                <p className="preparation-note">You can start the course or open any lesson at any time.</p>
              )}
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
                    <span className="curriculum-title">{group.title}</span>
                    <span className="curriculum-count">{done} / {lessons.length}</span>
                  </summary>
                  <div className="curriculum-body">
                    {group.description && <p>{group.description}</p>}
                    {group.units.map(unit => (
                      <div className="curriculum-unit" key={unit.id}>
                        <h3>{unit.title}</h3>
                        <ol>{unit.lessons.map(lesson => {
                          const isDone = completed.includes(lesson.id);
                          return (
                            <li key={lesson.id}>
                              <a href={courseHref(course, lesson)} aria-current={lesson.id === resume.id && !finished ? 'step' : undefined}>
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
