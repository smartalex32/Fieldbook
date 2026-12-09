import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookPlus, Flag, Lightbulb, LogIn, X } from 'lucide-react';
import { feedbackLimits } from '../../shared/contracts/feedback.ts';
import { AccountDialog, Banner } from './account/feedback.jsx';
import { accountError, signInHref } from './account/session.js';
import './feedback-launcher.css';

const feedbackOptions = [
  {
    kind: 'course-request',
    title: 'Request a course',
    menuHint: 'Propose a new engineering course or discipline',
    summaryLabel: 'Proposed course title',
    detailsHint: 'What would you like to learn in this course?',
    Icon: BookPlus,
  },
  {
    kind: 'course-topic',
    title: 'Suggest a lesson or topic',
    menuHint: 'Add coverage to an existing course',
    summaryLabel: 'Proposed lesson or topic',
    detailsHint: 'What should this lesson or topic cover?',
    Icon: Lightbulb,
  },
  {
    kind: 'lesson-error',
    title: 'Report an error',
    menuHint: 'Flag a mistake in a lesson, equation, or lab',
    summaryLabel: 'Error summary',
    detailsHint: 'Where is the error, and what should it say or do?',
    Icon: Flag,
  },
];

const feedbackCopy = Object.fromEntries(feedbackOptions.map(option => [option.kind, option]));

const confirmation = {
  created: 'Your feedback was submitted.',
  commented: 'Your feedback was added to an existing issue.',
  duplicate: 'This feedback is already on an existing issue.',
};

function CourseOptions({ catalog }) {
  if (catalog.domains.length > 1) {
    return catalog.domains.map(domain => (
      <optgroup key={domain.id} label={domain.title}>
        {domain.courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
      </optgroup>
    ));
  }
  return catalog.courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>);
}

function LessonOptions({ course }) {
  if (!course) return null;
  if (course.curriculum?.length) {
    return course.curriculum.flatMap(group => group.units.map(unit => (
      <optgroup key={group.id + '/' + unit.id} label={group.title + ' · ' + unit.title}>
        {unit.lessons.map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
      </optgroup>
    )));
  }
  return course.lessons.map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>);
}

function FeedbackDialog({ api, accountId, catalog, kind, defaultCourseId, defaultLessonId, close }) {
  const { title, summaryLabel, detailsHint } = feedbackCopy[kind];
  const needsCourse = kind === 'course-topic' || kind === 'lesson-error';
  const needsLesson = kind === 'lesson-error';
  const id = useId();
  const courseFieldId = id + '-course';
  const lessonFieldId = id + '-lesson';
  const summaryId = id + '-summary';
  const commentId = id + '-comment';
  const initialCourseId = defaultCourseId && catalog.coursesById.has(defaultCourseId) ? defaultCourseId : '';
  const initialLessonId = initialCourseId && defaultLessonId && catalog.coursesById.get(initialCourseId)?.lessonsById.has(defaultLessonId)
    ? defaultLessonId : '';
  const [courseId, setCourseId] = useState(initialCourseId);
  const [lessonId, setLessonId] = useState(initialLessonId);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const selectedCourse = courseId ? catalog.coursesById.get(courseId) : null;
  const hasCourses = catalog.courses.length > 0;
  const unavailableTarget = needsCourse && !hasCourses;

  function onCourseChange(event) {
    const nextCourseId = event.target.value;
    setCourseId(nextCourseId);
    setLessonId(nextCourseId === initialCourseId ? initialLessonId : '');
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    if (needsCourse && !selectedCourse) {
      setError('Choose a course.');
      return;
    }
    if (needsLesson && !selectedCourse?.lessonsById.has(lessonId)) {
      setError('Choose a lesson.');
      return;
    }
    const form = new FormData(event.currentTarget);
    const summary = String(form.get('summary') ?? '').trim();
    const comment = String(form.get('comment') ?? '').trim();
    if (!summary || !comment) {
      setError('Enter a title and some details.');
      return;
    }
    const body = kind === 'course-request' ? { kind, summary, comment }
      : kind === 'course-topic' ? { kind, courseId: selectedCourse.id, summary, comment }
        : { kind, courseId: selectedCourse.id, lessonId, summary, comment };
    setError('');
    setPending(true);
    try {
      setResult(await api.request('/api/me/feedback', {
        method: 'POST', body, accountId,
      }));
    } catch (failure) {
      setError(accountError(failure, failure.status
        ? failure.message : 'Couldn’t send your feedback. Check your connection and try again.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <AccountDialog title={title} description="Your feedback will be posted to the Fieldbook repository on GitHub. Leave out personal information."
      busy={pending} onCancel={close}>
      {result ? <>
        <Banner tone="success">
          <span role="status">{confirmation[result.status]}</span>{' '}
          <a href={result.url} target="_blank" rel="noreferrer">View issue #{result.number} <ArrowUpRight size={14} aria-hidden="true" /></a>
        </Banner>
        <div className="dialog-actions"><button type="button" className="button button-primary" onClick={close} autoFocus>Done</button></div>
      </> : (
        <form className="form-stack feedback-form" onSubmit={submit}>
          {needsCourse && (
            <div className="field">
              <label htmlFor={courseFieldId}>Course</label>
              <select className="select" id={courseFieldId} name="courseId" required
                value={courseId} onChange={onCourseChange} disabled={pending || !hasCourses}>
                <option value="">{hasCourses ? 'Choose a course…' : 'No courses available'}</option>
                <CourseOptions catalog={catalog} />
              </select>
            </div>
          )}
          {needsLesson && (
            <div className="field">
              <label htmlFor={lessonFieldId}>Lesson</label>
              <select className="select" id={lessonFieldId} name="lessonId" required
                value={lessonId} onChange={event => setLessonId(event.target.value)}
                disabled={pending || !selectedCourse?.lessons.length}>
                <option value="">{selectedCourse ? 'Choose a lesson…' : 'Choose a course first'}</option>
                <LessonOptions course={selectedCourse} />
              </select>
            </div>
          )}
          <div className="field">
            <label htmlFor={summaryId}>{summaryLabel}</label>
            <input className="text-input" id={summaryId} name="summary" required maxLength={feedbackLimits.summary} readOnly={pending} />
          </div>
          <div className="field">
            <label htmlFor={commentId}>Details</label>
            <p className="field-hint" id={commentId + '-hint'}>{detailsHint}</p>
            <textarea className="textarea" id={commentId} name="comment" aria-describedby={commentId + '-hint'}
              rows={4} required maxLength={feedbackLimits.comment} readOnly={pending} />
          </div>
          {error && <Banner tone="error">{error}</Banner>}
          <div className="dialog-actions">
            <button type="button" className="button" onClick={close} disabled={pending}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={pending || unavailableTarget} aria-busy={pending}>
              {pending ? 'Submitting…' : 'Submit feedback'}
            </button>
          </div>
        </form>
      )}
    </AccountDialog>
  );
}

export default function FeedbackLauncher({ platform, catalog, route, hash, inert = false }) {
  const { accountId, api, configuration, sessionReady, sessionUnavailable } = platform;
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeKind, setActiveKind] = useState(null);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const openFocusRef = useRef('first');
  const restoreFocusRef = useRef(false);
  const id = useId();
  const menuId = id + '-menu';

  const enabled = Boolean(configuration?.feedbackEnabled);
  const signedIn = Boolean(accountId);
  const canSignIn = !signedIn && sessionReady && !sessionUnavailable && Boolean(configuration?.providers?.length);
  const visible = enabled && (signedIn || canSignIn);

  useEffect(() => {
    setMenuOpen(false);
  }, [hash, inert]);

  useEffect(() => {
    if (!signedIn) setActiveKind(null);
  }, [signedIn]);

  useLayoutEffect(() => {
    if (!menuOpen || !menuRef.current) return;
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]:not(:disabled)')];
    const target = openFocusRef.current === 'last' ? items.at(-1) : items[0];
    openFocusRef.current = 'first';
    target?.focus();
  }, [menuOpen]);

  useLayoutEffect(() => {
    if (activeKind || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    triggerRef.current?.focus({ preventScroll: true });
  }, [activeKind]);

  useEffect(() => {
    if (!menuOpen) return;
    function outside(event) {
      if (!wrapRef.current?.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [menuOpen]);

  if (!visible) return null;

  function returnFocusToTrigger() {
    setMenuOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  function onTriggerKey(event) {
    if (event.key === 'Escape' && menuOpen) {
      event.preventDefault();
      setMenuOpen(false);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openFocusRef.current = event.key === 'ArrowUp' ? 'last' : 'first';
      if (menuOpen) {
        const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') ?? [])];
        (event.key === 'ArrowUp' ? items.at(-1) : items[0])?.focus();
      } else {
        setMenuOpen(true);
      }
    }
  }

  function onMenuKey(event) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault();
      returnFocusToTrigger();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') ?? [])];
    if (!items.length) return;
    const current = items.indexOf(document.activeElement);
    const offset = event.key === 'ArrowUp' ? -1 : 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
      : (current + offset + items.length) % items.length;
    items[next]?.focus();
  }

  function selectKind(kind) {
    setMenuOpen(false);
    setActiveKind(kind);
  }

  function closeDialog() {
    restoreFocusRef.current = true;
    setActiveKind(null);
  }

  const contextLabel = route?.lesson ? route.course.title + ' · ' + route.lesson.title
    : route?.course ? route.course.title
      : 'Posted to GitHub Issues';

  return (
    <div className="feedback-launcher" ref={wrapRef} data-open={menuOpen ? 'true' : undefined} inert={inert}>
      <button type="button" ref={triggerRef} className="feedback-launcher-trigger"
        title="Feedback"
        aria-haspopup="menu" aria-controls={menuOpen ? menuId : undefined} aria-expanded={menuOpen}
        onClick={() => {
          openFocusRef.current = 'first';
          setMenuOpen(value => !value);
        }}
        onKeyDown={onTriggerKey}>
        <span className="feedback-launcher-mark" aria-hidden="true">
          {menuOpen ? <X size={20} strokeWidth={2.4} /> : '?'}
        </span>
        <span className="feedback-launcher-label">Feedback</span>
      </button>
      {menuOpen && (
        <div className="feedback-menu">
          <div className="feedback-menu-header">
            <span className="feedback-menu-kicker"><span aria-hidden="true" /> Feedback</span>
            {signedIn && <span className="feedback-menu-context">{contextLabel}</span>}
          </div>
          {signedIn ? (
            <div role="menu" id={menuId} aria-label="Feedback options" ref={menuRef} onKeyDown={onMenuKey}>
              <ul className="feedback-menu-list" role="none">
                {feedbackOptions.map(({ kind, title, menuHint, Icon }) => {
                  const titleId = id + '-' + kind + '-title';
                  const hintId = id + '-' + kind + '-hint';
                  return (
                    <li key={kind} role="none">
                      <button type="button" className="menu-item feedback-menu-item" role="menuitem" tabIndex={-1}
                        aria-labelledby={titleId} aria-describedby={hintId}
                        onClick={() => selectKind(kind)}>
                        <span className="feedback-menu-icon" aria-hidden="true"><Icon size={15} /></span>
                        <span className="feedback-menu-copy">
                          <span className="feedback-menu-title" id={titleId}>{title}</span>
                          <span className="feedback-menu-hint" id={hintId}>{menuHint}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div role="menu" id={menuId} aria-label="Feedback options" ref={menuRef} onKeyDown={onMenuKey}>
              <p className="feedback-menu-guest-note">Sign in to request a course, suggest a lesson or topic, or report an error.</p>
              <ul className="feedback-menu-list" role="none">
                <li role="none">
                  <a className="menu-item feedback-menu-signin" role="menuitem" tabIndex={-1}
                    href={signInHref(hash)} onClick={() => setMenuOpen(false)}>
                    <LogIn size={16} aria-hidden="true" />Sign in
                  </a>
                </li>
              </ul>
            </div>
          )}
        </div>
      )}
      {signedIn && activeKind && (
        <FeedbackDialog
          key={activeKind}
          api={api}
          accountId={accountId}
          catalog={catalog}
          kind={activeKind}
          defaultCourseId={route?.course?.id ?? ''}
          defaultLessonId={route?.lesson?.id ?? ''}
          close={closeDialog}
        />
      )}
    </div>
  );
}
