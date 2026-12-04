import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Check, CircleCheck, Eye, Link, Pencil, Route, Search, Send } from 'lucide-react';
import { slug as slugSchema } from '../../../shared/contracts/common.ts';
import { courseProgressById, pathProgress } from '../../../shared/learning/progress.ts';
import { recommend } from '../../../shared/learning/recommend.ts';
import { CourseProgress } from '../../app/navigation.jsx';
import { courseHref, courseOverviewHref } from '../../catalog.js';
import { difficultyLevels, studyTime } from '../../learning.js';
import { learningSnapshot, matchesSearch, pathHref, recommendationIndex, signInHref } from './model.js';
import { useInterests, usePublishedPaths, useResource, useSavedPaths } from './resources.js';
import { Banner, Breadcrumb, CourseStatus, EmptyState, Heading, Loading, LoadError, PathStrip, Reasons } from './ui.jsx';

const noPaths = [];
const listHref = '#paths';

function usePathBookmarks(platform) {
  const { api, accountId, configuration } = platform;
  const resource = useSavedPaths(platform);
  const [updating, setUpdating] = useState([]);
  const pending = useRef(new Set());
  const [feedback, setFeedback] = useState(null);
  const pathIds = resource.data?.pathIds ?? noPaths;

  async function toggle(path) {
    if (!accountId || resource.data === undefined || pending.current.has(path.id)) return;
    const saving = !pathIds.includes(path.id);
    pending.current.add(path.id);
    setUpdating([...pending.current]);
    setFeedback(null);
    try {
      await api.request('/api/me/saved-paths/' + encodeURIComponent(path.id), {
        method: saving ? 'PUT' : 'DELETE', accountId,
      });
      resource.update(({ pathIds: current }) => ({
        pathIds: saving ? [...new Set([...current, path.id])] : current.filter(id => id !== path.id),
      }));
      resource.retry();
      setFeedback({ message: saving ? 'Path saved.' : 'Path removed from your saved paths.' });
    } catch (error) {
      if (error.status === 401 || error.code === 'account_changed') platform.retry?.();
      setFeedback({ error: true, message: navigator.onLine
        ? 'Couldn’t update your saved paths. Try again.'
        : 'You’re offline. Reconnect to update saved paths.' });
    } finally {
      pending.current.delete(path.id);
      setUpdating([...pending.current]);
    }
  }

  return { accountId, configuration, pathIds, resource, feedback, updating, toggle };
}

function BookmarkFeedback({ bookmarks }) {
  return <>
    {bookmarks.resource.error && <LoadError resource={bookmarks.resource} title="Couldn’t load saved paths" />}
    <div className={bookmarks.feedback?.error ? 'field-error' : 'visually-hidden'}
      role={bookmarks.feedback?.error ? 'alert' : 'status'}>{bookmarks.feedback?.message}</div>
  </>;
}

function SaveButton({ path, bookmarks, returnTo }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const button = useRef(null);
  const firstAction = useRef(null);
  const saved = bookmarks.pathIds.includes(path.id);
  const canSignIn = Boolean(bookmarks.configuration?.providers.length);
  const Icon = saved ? BookmarkCheck : Bookmark;

  function dismiss() {
    setOpen(false);
    button.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    firstAction.current?.focus();
    function outside(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  return <div className="path-bookmark" ref={container} onKeyDown={event => {
    if (open && event.key === 'Escape') {
      event.stopPropagation();
      dismiss();
    }
  }} onBlur={event => {
    if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button type="button" className="save-toggle" ref={button}
      aria-pressed={saved} aria-expanded={bookmarks.accountId ? undefined : open}
      aria-label={'Save ' + path.name}
      disabled={Boolean(bookmarks.accountId && bookmarks.resource.data === undefined) || bookmarks.updating.includes(path.id)}
      onClick={() => bookmarks.accountId ? void bookmarks.toggle(path) : setOpen(!open)}>
      <Icon size={15} aria-hidden="true" />{saved ? 'Saved' : 'Save'}
    </button>
    {open && <div className="surface-panel path-bookmark-popover" role="group" aria-label="Save this learning path">
      <p>{canSignIn ? 'Sign in to save paths across devices.'
        : 'Saving paths requires an account. Sign-in is unavailable on this site.'}</p>
      <div className="button-row">
        {canSignIn && <a ref={firstAction} className="button button-primary" href={signInHref(returnTo)}>Sign in</a>}
        <button ref={!canSignIn ? firstAction : undefined}
          className="button" type="button" onClick={dismiss}>Not now</button>
      </div>
    </div>}
  </div>;
}

function PathCard({ path, catalog, state, reasons, bookmarks }) {
  const minutes = state.courses.reduce((total, { courseId }) =>
    total + (catalog.coursesById.get(courseId).overview?.minutes ?? 0), 0);
  const { completedCount, availableCount } = state;
  const started = state.courses.some(course => course.status !== 'not_started');
  let summary = availableCount ? 'Not started' : 'No available courses';
  if (started) {
    summary = completedCount === availableCount
      ? <>All <strong>{availableCount}</strong> courses completed</>
      : <><strong>{completedCount} of {availableCount}</strong> courses completed</>;
  }

  return <article className={'path-card' + (reasons ? ' recommended' : '')}>
    <div className="path-card-top">
      <h3><a href={pathHref(path.slug)}>{path.name}</a></h3>
      <SaveButton path={path} bookmarks={bookmarks} returnTo={pathHref(path.slug)} />
    </div>
    {reasons ? <Reasons reasons={reasons} catalog={catalog} /> : <p className="path-card-description">{path.description}</p>}
    <PathStrip courses={state.courses} />
    <div className="path-card-footer">
      <span>{summary}</span>
      <span className="path-meta">{availableCount} {availableCount === 1 ? 'course' : 'courses'}{minutes ? ' · ' + studyTime(minutes) : ''}</span>
    </div>
  </article>;
}

export function FeaturedPaths({ platform, catalog, paths }) {
  const bookmarks = usePathBookmarks(platform);
  const progress = courseProgressById(recommendationIndex(catalog), learningSnapshot(platform.view));
  return <section className="content-section" aria-labelledby="home-paths-heading">
    <div className="section-header">
      <h2 id="home-paths-heading">Learning paths</h2>
      <a className="section-link" href={listHref}>Browse all {paths.length} {paths.length === 1 ? 'path' : 'paths'}
        <ArrowRight size={14} aria-hidden="true" />
      </a>
    </div>
    <p className="overview-audience spaced-below">Follow an optional sequence of courses toward a goal. Your course progress counts wherever you study.</p>
    <BookmarkFeedback bookmarks={bookmarks} />
    <ul className="path-grid">{paths.slice(0, 2).map(path => <li key={path.id}>
      <PathCard path={path} catalog={catalog} state={pathProgress(path, progress)} bookmarks={bookmarks} />
    </li>)}</ul>
  </section>;
}

function PathsCatalog({ platform, catalog }) {
  const published = usePublishedPaths(platform);
  const interests = useInterests(platform);
  const bookmarks = usePathBookmarks(platform);
  const courseId = new URLSearchParams(window.location.hash.split('?')[1]).get('course');
  const paths = (published.data?.paths ?? noPaths).filter(path => !courseId || path.courseIds.includes(courseId));
  const initialFilter = () => new URLSearchParams(window.location.hash.split('?')[1]).has('saved') ? 'Saved' : 'All';
  const [filter, setFilter] = useState(initialFilter);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const changeFilter = () => setFilter(initialFilter());
    window.addEventListener('hashchange', changeFilter);
    return () => window.removeEventListener('hashchange', changeFilter);
  }, []);

  const index = recommendationIndex(catalog);
  const snapshot = learningSnapshot(platform.view);
  const progress = courseProgressById(index, snapshot);
  const options = paths.map(path => ({ path, state: pathProgress(path, progress) }));
  const byId = new Map(options.map(item => [item.path.id, item]));
  const suggested = recommend({
    index, snapshot, paths, preferences: interests.data, savedPathIds: bookmarks.pathIds,
  }).paths.filter(item => item.reasons.length).slice(0, 3);
  const filters = {
    All: options,
    Saved: options.filter(({ path }) => bookmarks.pathIds.includes(path.id)),
    Started: options.filter(({ state }) => state.courses.some(course => course.status !== 'not_started')),
  };
  const results = filters[filter].filter(({ path }) => matchesSearch(query, path.name, path.description,
    ...path.courseIds.map(id => catalog.coursesById.get(id)?.title)));
  const showSignIn = Boolean(platform.configuration?.providers.length);

  return <>
    <Heading title="Learning paths">
      Optional sequences of existing courses, curated around a goal. Every course stays open on its own, and progress you make anywhere counts here automatically.
    </Heading>
    <BookmarkFeedback bookmarks={bookmarks} />
    {interests.error && <LoadError resource={interests} title="Couldn’t load your learning interests" />}
    {suggested.length > 0 && <section className="content-section" aria-labelledby="suggested-paths">
      <div className="section-header">
        <h2 id="suggested-paths">Suggested for you</h2>
        <a className="section-link" href="#account">Adjust interests<ArrowRight size={14} aria-hidden="true" /></a>
      </div>
      <ul className="path-grid">{suggested.map(({ id, reasons }) =>
        <li key={id}><PathCard {...byId.get(id)} reasons={reasons} catalog={catalog} bookmarks={bookmarks} /></li>)}</ul>
    </section>}
    <section className="content-section" aria-labelledby="all-paths">
      <div className="section-header"><h2 id="all-paths">All paths</h2></div>
      {published.error && <LoadError resource={published} title="Couldn’t load learning paths" />}
      {published.loading ? <Loading label="Loading learning paths" /> : published.data && (
        <>
          {paths.length > 0 && <div className="path-toolbar">
            <label className="search-box path-search">
              <Search size={16} aria-hidden="true" /><span className="visually-hidden">Search paths</span>
              <input type="search" placeholder="Search paths or courses" value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            <div className="picker-filters" role="group" aria-label="Show paths">
              {Object.entries(filters).map(([label, items]) => <button type="button" className="filter-chip"
                key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
                {label}{(label !== 'Saved' || !platform.accountId || bookmarks.resource.data) ? ' ' + items.length : ''}
              </button>)}
            </div>
          </div>}
          {filter === 'Saved' && bookmarks.resource.loading
            ? <Loading label="Loading saved paths" />
            : results.length > 0
              ? <ul className="path-grid">{results.map(item =>
                <li key={item.path.id}><PathCard {...item} catalog={catalog} bookmarks={bookmarks} /></li>)}</ul>
              : !(filter === 'Saved' && bookmarks.resource.error) && <EmptyState icon={Route}
                title={!paths.length ? 'No learning paths yet' : filter === 'Saved' && !query ? 'No saved paths yet' : 'No paths match your filters'}>
                {!paths.length ? 'Published learning paths will appear here.' : filter === 'Saved' && !query
                  ? platform.accountId ? 'Use Save on a path to find it here later.' : 'Sign in to save paths across devices.'
                  : 'Try a different search or filter.'}
              </EmptyState>}
        </>
      )}
    </section>
    {(platform.accountId || showSignIn) && <section className="content-section" aria-label="Suggest a learning path">
      <Banner icon={Send} title="Know a sequence that should exist?"
        actions={<a className="button" href={platform.accountId ? '#paths/suggest' : signInHref('#paths/suggest')}>
          {platform.accountId ? 'Suggest a path' : 'Sign in to suggest a path'}
        </a>}>
        Suggest a path from existing courses. Administrators review suggestions and may publish a version of it.
      </Banner>
    </section>}
  </>;
}

export function PathsPage({ platform, catalog }) {
  return <PathsCatalog key={platform.accountId ?? 'guest'} platform={platform} catalog={catalog} />;
}

function PathStep({ course, state, sequence, index, next, completed }) {
  const { difficulty, minutes, prerequisites } = course.overview ?? {};
  const status = state.status === 'completed' ? 'complete' : state.status === 'in_progress' ? 'progress' : undefined;
  const lesson = course.lessonsById.get(state.resumeLessonId);
  const preparation = [...new Set((prerequisites ?? []).map(item =>
    sequence.findIndex(step => step.courseId === item.courseId) + 1))]
    .filter(step => step > 0 && step <= index).sort((a, b) => a - b);

  return <li className="path-step" data-state={status} data-next={next || undefined}>
    <span className="step-marker" aria-hidden="true">{status === 'complete' ? <Check size={16} /> : index + 1}</span>
    <article className="step-card" aria-labelledby={'path-step-' + course.id}>
      {next && <span className="next-label">Next recommended</span>}
      <div className="step-card-head">
        <h3 id={'path-step-' + course.id}><a href={courseOverviewHref(course)}>
          <span className="visually-hidden">Step {index + 1}: </span>{course.title}
        </a></h3>
        <CourseStatus status={state.status} />
      </div>
      <p>{course.summary}</p>
      <div className="step-card-foot">{status === 'progress' && lesson
        ? <>
          <CourseProgress context="compact" course={course} completed={completed} />
          <a className="section-link" href={courseHref(course, lesson)}>Resume: {lesson.title}<ArrowRight size={14} aria-hidden="true" /></a>
        </>
        : <span className="path-meta">{[difficulty, state.lessonCount + ' lessons', minutes && studyTime(minutes)].filter(Boolean).join(' · ')}</span>}
        {preparation.length > 0 && <span className="prereq-note">
          Builds on {preparation.length === 1 ? 'step ' : 'steps '}{preparation.join(', ')}
        </span>}
      </div>
    </article>
  </li>;
}

function PathDetailContent({ platform, catalog, path, preview }) {
  const archived = path.status === 'archived';
  const bookmarks = usePathBookmarks(preview || archived ? { ...platform, accountId: undefined } : platform);
  const [copyState, setCopyState] = useState('');
  const snapshot = learningSnapshot(platform.view);
  const state = pathProgress(path, courseProgressById(recommendationIndex(catalog), snapshot));
  const courses = state.courses.map(step => catalog.coursesById.get(step.courseId));
  const levels = difficultyLevels.filter(level => courses.some(course => course.overview?.difficulty === level));
  const nextIndex = state.courses.findIndex(step => step.courseId === state.nextCourseId);
  const nextCourse = courses[nextIndex];
  const nextState = state.courses[nextIndex];
  const continuing = nextState?.status === 'in_progress';
  const minutes = courses.reduce((sum, course) => sum + (course.overview?.minutes ?? 0), 0);
  const { completedCount, availableCount } = state;
  const facts = {
    Courses: availableCount,
    Lessons: state.courses.reduce((sum, step) => sum + step.lessonCount, 0),
    'Estimated study time': minutes ? studyTime(minutes) : '—',
    Level: levels.length > 1 ? levels[0] + ' → ' + levels.at(-1) : levels[0] ?? '—',
  };

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(pathHref(path.slug), window.location.href).href);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
  }

  return <>
    {preview && preview.banner !== false && <div className="preview-banner" role="region" aria-label="Preview">
      <span><Eye size={18} aria-hidden="true" />{path.status === 'published' ? 'Preview of a published path.' : 'Preview of a draft. Learners can’t see this path yet.'}</span>
      <div className="button-row">
        <a className="button" href={preview.editorHref ?? '#admin/paths/' + path.id}><Pencil size={14} aria-hidden="true" />Back to editor</a>
        {preview.onPublish && <button className="button button-primary" type="button" onClick={preview.onPublish}>Publish…</button>}
      </div>
    </div>}
    {archived && <Banner title="This path is no longer maintained." />}
    <Breadcrumb href={listHref} label="Learning paths">Path</Breadcrumb>
    <header className="page-heading overview-heading"><h1>{path.name}</h1><p>{path.description}</p></header>
    <dl className="overview-facts">{Object.entries(facts).map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>

    {availableCount > 0 ? <div className="overview-layout">
      <aside className="overview-panel" aria-label="Your progress on this path">
        <div className="course-progress-label"><span>Courses completed</span><strong>{completedCount} / {availableCount}</strong></div>
        <progress aria-label="Path progress" value={completedCount} max={availableCount} />
        {nextCourse
          ? <>
            <a className="button button-primary" href={courseOverviewHref(nextCourse)}>
              {continuing ? 'Continue ' : 'Start with '}{nextCourse.title}<ArrowRight size={16} aria-hidden="true" />
            </a>
            <p className="overview-next"><span>Next recommended</span>{nextCourse.title} · step {nextIndex + 1}
              {continuing && ', ' + nextState.completedCount + ' of ' + nextState.lessonCount + ' lessons done'}</p>
          </>
          : <>
            <a className="button button-primary" href="#path-sequence" onClick={event => {
              event.preventDefault();
              document.getElementById('path-sequence')?.focus();
            }}>Review path<ArrowRight size={16} aria-hidden="true" /></a>
            <p className="overview-next">All {availableCount} courses completed</p>
          </>}
        {!preview && <div className="button-row panel-actions">
          {!archived && <SaveButton path={path} bookmarks={bookmarks} returnTo={pathHref(path.slug)} />}
          <button type="button" className="save-toggle" onClick={copyLink}><Link size={15} aria-hidden="true" />Copy link</button>
        </div>}
        <p className="field-hint">Progress comes from your course records. Completing a course updates every path that includes it.</p>
        {!preview && !archived && <BookmarkFeedback bookmarks={bookmarks} />}
      </aside>
      <div className="overview-body">
        <section className="content-section" id="path-sequence" tabIndex={-1} aria-labelledby="sequence-heading">
          <h2 id="sequence-heading">Recommended sequence</h2>
          <ol className="path-sequence">{state.courses.map((step, index) =>
            <PathStep key={step.courseId} course={courses[index]} state={step} sequence={state.courses}
              index={index} next={index === nextIndex} completed={platform.view.progress[step.courseId] ?? []} />)}</ol>
        </section>
      </div>
    </div> : <EmptyState icon={Route} title="No available courses" />}
    <div className="toast-region" role="status">
      {copyState && <div className="toast" data-tone={copyState === 'error' ? 'error' : undefined}>
        {copyState === 'copied' ? <><CircleCheck size={18} aria-hidden="true" />Link copied</> : 'Couldn’t copy the link.'}
        <button type="button" className="button button-quiet" onClick={() => setCopyState('')}>Dismiss</button>
      </div>}
    </div>
  </>;
}

export function PathDetail(props) {
  return <PathDetailContent key={JSON.stringify([props.platform.accountId, props.path.id])} {...props} />;
}

export function PathPage({ platform, catalog, slug }) {
  const valid = slugSchema.safeParse(slug).success;
  const resource = useResource(platform.api, valid && platform.configuration ? '/api/paths/' + encodeURIComponent(slug) : null);
  const missing = !valid || platform.configuration === null || resource.error?.status === 404;
  const archived = resource.error?.code === 'path_archived';
  if (resource.data && !missing) return <>
    {resource.error && <LoadError resource={resource} title="Couldn’t refresh this learning path" />}
    <PathDetail platform={platform} catalog={catalog} path={resource.data} />
  </>;
  return <>
    <Breadcrumb href={listHref} label="Learning paths">Path</Breadcrumb>
    <Heading title={archived ? 'Archived learning path' : missing ? 'Path not found' : 'Learning path'} />
    {missing
      ? <EmptyState icon={Route} title="This path isn’t available"
        actions={<a className="button button-primary" href={listHref}>Browse paths</a>}>
        {archived ? 'This path was archived. You can still study every course in the catalog.'
          : 'The address may have changed or the path may have been removed.'}
      </EmptyState>
      : resource.error
        ? <LoadError resource={resource} title="Couldn’t load this learning path" />
        : <Loading label="Loading learning path" />}
  </>;
}
