import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookMarked, Clock, Compass, Info, WifiOff } from 'lucide-react';
import { continueLearning, courseProgressById, pathProgress } from '../../../shared/learning/progress.ts';
import { recommend } from '../../../shared/learning/recommend.ts';
import { CourseProgress } from '../../app/navigation.jsx';
import { assessmentHref, courseHref, courseOverviewHref } from '../../catalog.js';
import { dateLabel, learningSnapshot, pathHref, practiceFallback, recommendationIndex, savedPathsHref, signInHref, starterCourses } from './model.js';
import { useInterests, usePublishedPaths, useResource, useSavedPaths } from './resources.js';
import { Banner, Breadcrumb, CourseStatus, EmptyState, Heading, Loading, LoadError, PathStrip, Reasons } from './ui.jsx';

const dashboardHref = '#learning';
const historyHref = '#learning/assessments';
const historySize = 25;
const previewSize = 5;

function usePracticeHistory({ api, view, accountId, retry }, limit, { courseId = '', before = '' } = {}) {
  const params = new URLSearchParams({ limit });
  if (courseId) params.set('courseId', courseId);
  if (before) params.set('before', before);
  const resource = useResource(api, accountId ? '/api/me/assessment-attempts?' + params : null, {
    accountId, revision: view.snapshot?.etag, refreshSession: retry,
  });
  const local = practiceFallback(view, accountId).filter(row => !courseId || row.courseId === courseId);
  return { ...resource, local };
}

function AssessmentCell({ row, catalog }) {
  const course = catalog.coursesById.get(row.courseId);
  const assessment = course?.assessments.get(row.assessmentId);
  const href = assessment?.scope === 'Knowledge check'
    ? courseHref(course, assessment.owner)
    : assessment && assessmentHref(course, assessment);
  const revision = assessment?.revision ?? 1;
  const version = assessment && (row.revision < revision ? 'earlier version of this assessment'
    : row.revision > revision ? 'different version of this assessment' : '');

  return <td>
    {href ? <a href={href}>{assessment.title}</a> : (assessment?.title ?? 'Unavailable assessment')}
    <small>{course?.title ?? row.courseId}{version && ' · ' + version}</small>
  </td>;
}

function PracticeTable({ rows, catalog }) {
  return <div className="table-wrap">
    <table className="data-table stack">
      <caption className="visually-hidden">Self-checked practice results</caption>
      <thead><tr><th scope="col">Assessment</th><th scope="col">Result</th><th scope="col">Date</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>
        <AssessmentCell row={row} catalog={catalog} />
        <td className="num" data-label="Result">{row.correct} / {row.total}</td>
        <td data-label="Date">{row.submittedAt
          ? <time dateTime={row.submittedAt}>{dateLabel(row.submittedAt)}</time>
          : <span aria-label="Date unavailable">—</span>}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

function PracticeResults({ rows, catalog, resource }) {
  return <>
    {resource.error && <LoadError resource={resource} title={rows.length
      ? 'Couldn’t refresh your practice history' : 'Couldn’t load your practice history'} />}
    {resource.loading && !rows.length && <Loading label="Loading practice history" />}
    {rows.length > 0
      ? <PracticeTable rows={rows} catalog={catalog} />
      : !resource.loading && !resource.error && <p className="overview-audience">No practice attempts here yet.</p>}
  </>;
}

function PracticeDescription({ guest }) {
  return <p className="overview-audience"><PracticeDescriptionText guest={guest} /></p>;
}

function PracticeHistoryPage({ platform, catalog }) {
  const [courseId, setCourseId] = useState(() => {
    const requested = new URLSearchParams(window.location.hash.split('?')[1]).get('course');
    return catalog.coursesById.has(requested) ? requested : '';
  });
  const [cursors, setCursors] = useState(['']);
  const pageIndex = cursors.length - 1;
  const resource = usePracticeHistory(platform, historySize, { courseId, before: cursors[pageIndex] });

  function changeCourse(id) {
    setCourseId(id);
    setCursors(['']);
  }

  const rows = platform.accountId
    ? resource.data?.attempts ?? (pageIndex === 0 ? resource.local.slice(0, historySize) : [])
    : resource.local.slice(pageIndex * historySize, (pageIndex + 1) * historySize);
  const next = platform.accountId
    ? resource.data?.next
    : (pageIndex + 1) * historySize < resource.local.length ? String(pageIndex + 1) : undefined;
  const activeCourse = catalog.coursesById.get(courseId);

  return <>
    <Breadcrumb href={dashboardHref} label="My learning">Practice history</Breadcrumb>
    <Heading title="Practice history"><PracticeDescriptionText guest={!platform.accountId} /></Heading>
    <div className="path-toolbar">
      <div className="picker-filters" role="group" aria-label="Practice course filter">
        <button type="button" className="filter-chip" aria-pressed={!courseId} onClick={() => changeCourse('')}>All courses</button>
        {activeCourse && <button type="button" className="filter-chip" aria-pressed="true"
          onClick={() => changeCourse('')}>{activeCourse.title}</button>}
      </div>
      <details className="history-course-filter">
        <summary className="button">Filter by course</summary>
        <div className="picker-filters" role="group" aria-label="Choose a course">
          {catalog.courses.map(course => <button type="button" key={course.id} className="filter-chip"
            aria-pressed={course.id === courseId} onClick={event => {
              changeCourse(course.id);
              const details = event.currentTarget.closest('details');
              details.open = false;
              details.querySelector('summary')?.focus();
            }}>{course.title}</button>)}
        </div>
      </details>
    </div>
    <PracticeResults rows={rows} catalog={catalog} resource={resource} />
    {(pageIndex > 0 || next) && <nav className="button-row spaced" aria-label="Practice history pagination">
      <button type="button" className="button" disabled={pageIndex === 0} onClick={() => setCursors(cursors.slice(0, -1))}>
        <ArrowLeft size={14} aria-hidden="true" />Previous
      </button>
      <span role="status">Page {pageIndex + 1}</span>
      <button type="button" className="button" disabled={!next} onClick={() => setCursors([...cursors, next])}>
        Next<ArrowRight size={14} aria-hidden="true" />
      </button>
    </nav>}
  </>;
}

function PracticeDescriptionText({ guest }) {
  return guest
    ? 'Self-checked practice results. This browser keeps the latest result for each assessment.'
    : 'Self-checked practice results. Results show how many questions you answered correctly.';
}

function InterestsBanner() {
  return <Banner icon={Compass} title="Get suggestions that fit you"
    actions={<a className="button" href="#account">Set interests</a>}>
    Choose the domains that interest you and your starting level.
  </Banner>;
}

function LearningSource({ platform }) {
  const { accountId, accountStore, configuration, fault, guestView, view } = platform;
  if (!accountId) {
    const signIn = Boolean(configuration?.providers.length);
    return <Banner icon={Info} title="Saved in this browser only"
      actions={signIn && <a className="button" href={signInHref(dashboardHref)}>Sign in to sync</a>}>
      Your progress and practice results are stored on this device.
    </Banner>;
  }

  const guestLessons = Object.values(guestView.progress).reduce((sum, ids) => sum + ids.length, 0);
  const guestPractice = practiceFallback(guestView).length;
  const guestVisits = Object.values(guestView.records).some(record => record.lastLesson);
  const syncError = view.sync === 'attention' || view.sync === 'offline';
  return <>
    {(fault || syncError) && <Banner icon={WifiOff} tone={view.sync === 'offline' ? 'warning' : 'error'}
      title={view.sync === 'offline' ? 'You’re offline' : 'Couldn’t sync your learning records'}
      actions={<button className="button" type="button" onClick={() => void (accountStore?.flush() ?? platform.retry?.())}>Retry</button>}>
      {view.notice || (view.snapshot?.etag
        ? 'Your latest available records are shown below.'
        : 'Reconnect to load learning records from your account.')}
    </Banner>}
    {(guestLessons > 0 || guestPractice > 0 || guestVisits) && <Banner title="This browser has guest progress"
      actions={platform.reviewImport
        ? <button type="button" className="button" onClick={platform.reviewImport}>Review import…</button>
        : <a className="button" href="#account">Review import…</a>}>
      {guestLessons} completed {guestLessons === 1 ? 'lesson' : 'lessons'} and {guestPractice} saved practice {guestPractice === 1 ? 'result' : 'results'}.
    </Banner>}
  </>;
}

function CourseRecommendations({ items, catalog, starter = false }) {
  if (starter) return <ul className="path-grid spaced">
    {items.map(({ id, reasons }) => {
      const course = catalog.coursesById.get(id);
      return <li key={id}><div className="recommend-card">
        {course.overview?.difficulty && <span className="tag rec-tag">{course.overview.difficulty}</span>}
        <h3><a href={courseOverviewHref(course)}>{course.title}</a></h3>
        <Reasons reasons={reasons} catalog={catalog} />
      </div></li>;
    })}
  </ul>;

  return items.map(({ id, reasons }) => {
    const course = catalog.coursesById.get(id);
    return <div className="mini-rec" key={id}>
      <a href={courseOverviewHref(course)}><strong>{course.title}</strong></a>
      <Reasons reasons={reasons} catalog={catalog} />
    </div>;
  });
}

function relativeTime(timestamp) {
  if (!timestamp) return '';
  const elapsed = Math.max(0, Date.now() - timestamp);
  if (elapsed < 60_000) return 'just now';
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  if (elapsed < 3_600_000) return formatter.format(-Math.floor(elapsed / 60_000), 'minute');
  if (elapsed < 86_400_000) return formatter.format(-Math.floor(elapsed / 3_600_000), 'hour');
  if (elapsed < 604_800_000) return formatter.format(-Math.floor(elapsed / 86_400_000), 'day');
  return dateLabel(timestamp);
}

function ResumeHero({ item, catalog, view }) {
  const course = catalog.coursesById.get(item.courseId);
  const lesson = course.lessonsById.get(item.resumeLessonId);
  const time = relativeTime(item.activityTime);
  return <section aria-labelledby="resume-course">
    <div className="resume-hero">
      <div>
        <p className="eyebrow">Continue where you left off{time && ' · ' + time}</p>
        <h2 id="resume-course">{course.title}</h2>
        <p>Next: <b>{lesson.title}</b></p>
        <CourseProgress course={course} completed={view.progress[course.id] ?? []} context="compact" />
      </div>
      <a className="button button-primary" href={courseHref(course, lesson)}>Resume lesson<ArrowRight size={16} aria-hidden="true" /></a>
    </div>
  </section>;
}

function CompletedCourses({ courses, catalog }) {
  return <section className="content-section" aria-labelledby="completed-courses">
    <div className="section-header"><h2 id="completed-courses">Completed courses</h2></div>
    {courses.length ? <ul className="resume-list">{courses.map(({ courseId, date, lessonCount, status }) => {
      const course = catalog.coursesById.get(courseId);
      return <li key={courseId}><a className="resume-entry" href={courseOverviewHref(course)}>
        <span><strong>{course.title}</strong><small>{date && 'Completed ' + dateLabel(date) + ' · '}{lessonCount} lessons</small></span>
        <CourseStatus status={status} />
      </a></li>;
    })}</ul> : <p className="overview-audience">No completed courses yet.</p>}
  </section>;
}

function LearningRail({ catalog, paths, pathResource, saved, progress, recommendations, recent, interests, accountId }) {
  const pathsById = new Map(paths.map(path => [path.id, path]));
  const bookmarks = (saved.data?.pathIds ?? []).flatMap(id => pathsById.get(id) ?? []).slice(0, 3);
  return <aside aria-label="Paths and suggestions">
    <section className="surface-panel" aria-labelledby="saved-paths">
      <h2 className="panel-title" id="saved-paths">Saved paths</h2>
      {(saved.loading || (accountId && pathResource.loading)) && <Loading label="Loading saved paths" />}
      {saved.error && <LoadError resource={saved} title="Couldn’t load saved paths" />}
      {accountId && pathResource.error && <LoadError resource={pathResource} title="Couldn’t load learning paths" />}
      {bookmarks.map(path => {
        const state = pathProgress(path, progress);
        const next = catalog.coursesById.get(state.nextCourseId);
        return <a className="mini-path" key={path.id} href={pathHref(path.slug)}>
          <strong>{path.name}</strong><PathStrip courses={state.courses} />
          <small>{state.completedCount} of {state.availableCount} courses completed{next && ' · next: ' + next.title}</small>
        </a>;
      })}
      {!!accountId && saved.data && pathResource.data && !bookmarks.length && <p className="field-hint">No saved paths yet.</p>}
      {!accountId && <p className="field-hint">Save paths to your account to find them here.</p>}
      <a className="section-link" href={bookmarks.length ? savedPathsHref : '#paths'}>
        {bookmarks.length ? 'View saved paths' : 'Browse paths'}<ArrowRight size={14} aria-hidden="true" />
      </a>
    </section>
    <section className="surface-panel" aria-labelledby="suggested-courses">
      <h2 className="panel-title" id="suggested-courses">Suggested next</h2>
      {interests.error && <LoadError resource={interests} title="Couldn’t load your learning interests" />}
      {interests.loading && !recommendations.length && <Loading label="Finding suggested courses" />}
      <CourseRecommendations items={recommendations} catalog={catalog} />
      <a className="section-link" href="#account">Adjust interests<ArrowRight size={14} aria-hidden="true" /></a>
    </section>
    <section className="surface-panel" aria-labelledby="recent-courses">
      <h2 className="panel-title" id="recent-courses">{accountId ? 'Recently opened' : 'Opened courses'}</h2>
      {recent.length ? <ul className="overview-links toc-links">
        {recent.map(({ course, lesson }) => <li key={course.id}>
          <a href={courseHref(course, lesson)}><Clock size={15} aria-hidden="true" />{course.title}</a>
        </li>)}
      </ul> : <p className="field-hint">Open a lesson to see it here.</p>}
    </section>
  </aside>;
}

function Dashboard({ platform, catalog }) {
  const { accountId, view } = platform;
  const practice = usePracticeHistory(platform, previewSize);
  const published = usePublishedPaths(platform);
  const saved = useSavedPaths(platform);
  const interests = useInterests(platform);
  const index = recommendationIndex(catalog);
  const snapshot = learningSnapshot(view);
  const progress = courseProgressById(index, snapshot);
  const inProgress = continueLearning(index, snapshot);
  const completed = [...progress.values()].filter(item => item.status === 'completed').map(item => {
    const timestamps = snapshot.courses[item.courseId].completed.map(lesson => Date.parse(lesson.at));
    return { ...item, date: timestamps.every(Boolean) ? Math.max(...timestamps) : 0 };
  }).sort((a, b) => b.date - a.date);
  const recent = catalog.courses.flatMap(course => {
    const state = snapshot.courses[course.id];
    const lesson = course.lessonsById.get(state?.lastLessonId);
    return lesson ? [{ course, lesson, time: Date.parse(state.lastActivityAt) || 0 }] : [];
  }).sort((a, b) => b.time - a.time).slice(0, 5);

  const paths = published.data?.paths ?? [];
  const ranked = recommend({
    index, snapshot, preferences: interests.data, paths, savedPathIds: saved.data?.pathIds ?? [],
  }).courses.filter(item => item.reasons.length).slice(0, 2);
  const recommendations = ranked.length ? ranked : starterCourses(index, paths, progress);
  const attempts = practice.data?.attempts ?? practice.local;
  const visibleAttempts = attempts.slice(0, previewSize);
  const attemptTotal = accountId
    ? practice.data
      ? practice.data.next ? '≥' + (practice.data.attempts.length + 1) : practice.data.attempts.length
      : attempts.length ? '≥' + attempts.length : '—'
    : attempts.length;
  const historyLink = practice.data?.next || !practice.data && accountId
    ? 'All attempts' : 'All ' + attemptTotal + ' attempts';
  const loading = view.sync === 'loading';
  const waiting = accountId && (practice.loading || saved.loading);
  const progressUnavailable = accountId && !view.snapshot?.etag && ['offline', 'attention'].includes(view.sync);
  const empty = !progressUnavailable && !waiting && !practice.error && !saved.error && !inProgress.length
    && !completed.length && !attempts.length && !(saved.data?.pathIds.length);

  return <>
    <Heading title="My learning">{accountId ? 'Your progress on this account. Only you can see it.' : 'Your progress and practice results.'}</Heading>
    <LearningSource platform={platform} />
    {loading || waiting && !inProgress.length && !completed.length && !attempts.length && !saved.data?.pathIds.length
      ? <Loading label="Loading your learning records" />
      : empty
        ? <>
          <EmptyState icon={BookMarked} title="Nothing here yet" actions={<>
            <a className="button button-primary" href="#courses">Browse the catalog</a>
            <a className="button" href="#paths">Explore learning paths</a>
          </>}>
            Open any course and mark lessons complete as you go. Your progress, practice results and saved paths will collect here.
          </EmptyState>
          <section className="content-section" aria-labelledby="start-learning">
            <h2 id="start-learning">Where to start</h2>
            <InterestsBanner />
            {interests.error && <LoadError resource={interests} title="Couldn’t load your learning interests" />}
            <CourseRecommendations items={recommendations} catalog={catalog} starter />
          </section>
        </>
        : <>
          {inProgress.length > 0 && <ResumeHero item={inProgress[0]} catalog={catalog} view={view} />}
          <dl className="stats-strip spaced" aria-label="Your totals">
            <div><dt>Lessons completed</dt><dd>{progressUnavailable ? '—'
              : [...progress.values()].reduce((sum, item) => sum + item.completedCount, 0)}</dd></div>
            <div><dt>Courses completed</dt><dd>{progressUnavailable ? '—' : completed.length}</dd></div>
            <div><dt>Courses in progress</dt><dd>{progressUnavailable ? '—' : inProgress.length}</dd></div>
            <div><dt>{accountId ? 'Practice attempts' : 'Saved practice results'}</dt><dd>{attemptTotal}</dd></div>
          </dl>
          <div className="page-layout">
            <div>
              <section className="content-section" aria-labelledby="current-courses">
                <div className="section-header"><h2 id="current-courses">In progress</h2></div>
                {inProgress.length ? <ul className="resume-list">{inProgress.map(item => {
                  const course = catalog.coursesById.get(item.courseId);
                  const lesson = course.lessonsById.get(item.resumeLessonId);
                  const time = relativeTime(item.activityTime);
                  return <li key={course.id}><a className="resume-entry" href={courseHref(course, lesson)}>
                    <span><strong>{course.title}</strong><small>{lesson.title}{time && ' · ' + time}</small></span>
                    <CourseProgress course={course} completed={view.progress[course.id] ?? []} context="compact" />
                  </a></li>;
                })}</ul> : <p className="overview-audience">{progressUnavailable ? 'Course progress is unavailable.' : 'No courses in progress yet.'}</p>}
              </section>
              <section className="content-section" id="assessments" aria-labelledby="latest-practice">
                <div className="section-header">
                  <h2 id="latest-practice">Practice history</h2>
                  {(attempts.length > 0 || accountId) && <a className="section-link" href={historyHref}>
                    {historyLink}<ArrowRight size={14} aria-hidden="true" />
                  </a>}
                </div>
                <PracticeDescription guest={!accountId} />
                <PracticeResults rows={visibleAttempts} catalog={catalog} resource={practice} />
              </section>
              <CompletedCourses courses={completed} catalog={catalog} />
            </div>
            <LearningRail catalog={catalog} paths={paths} pathResource={published} saved={saved}
              progress={progress} recommendations={recommendations} recent={recent} interests={interests} accountId={accountId} />
          </div>
        </>}
  </>;
}

export function LearningPage({ platform, catalog, historyOnly }) {
  const key = JSON.stringify([platform.accountId]);
  return historyOnly
    ? <PracticeHistoryPage key={key} platform={platform} catalog={catalog} />
    : <Dashboard key={key} platform={platform} catalog={catalog} />;
}
