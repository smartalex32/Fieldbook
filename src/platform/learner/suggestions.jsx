import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, CircleAlert, CircleCheck, CircleX, Clock, Plus, Search, Send, X } from 'lucide-react';
import { suggestionWrite } from '../../../shared/contracts/paths.ts';
import { dateLabel, matchesSearch, signInHref } from './model.js';
import { useResource } from './resources.js';
import { Banner, Breadcrumb, Heading, Loading, LoadError, Status } from './ui.jsx';

const suggestionHref = '#paths/suggest';
const initial = { name: '', objective: '', courseIds: [], note: '' };
const limits = { name: 80, objective: 600, courses: 12, note: 600 };
const labels = {
  name: 'Proposed name', objective: 'Learning objective', courseIds: 'Courses', note: 'Optional note',
};
const statuses = {
  open: [undefined, Clock, 'Received'],
  converted: ['complete', CircleCheck, 'Used for a path'],
  dismissed: [undefined, CircleX, 'Closed'],
};

function CoursePicker({ catalog, added, onAdd, input }) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState('');
  const results = catalog.courses.filter(course => (!domain || catalog.domainOf(course).id === domain)
    && matchesSearch(query, course.title, course.id, course.summary));
  return <aside aria-label="Add courses">
    <div className="picker" role="search" aria-label="Find courses">
      <h2 className="panel-title">Add courses</h2>
      <label className="search-box"><Search size={16} aria-hidden="true" />
        <span className="visually-hidden">Search courses</span>
        <input ref={input} type="search" value={query} placeholder="Search courses"
          onChange={event => setQuery(event.target.value)} aria-controls="suggestion-picker-results" />
      </label>
      <label className="field">
        <span className="visually-hidden">Filter by domain</span>
        <select className="select" value={domain} onChange={event => setDomain(event.target.value)}>
          <option value="">All domains</option>
          {catalog.domains.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <p className="field-hint" role="status">{results.length} {results.length === 1 ? 'course' : 'courses'} found.</p>
      <ul className="picker-results" id="suggestion-picker-results">{results.map(course => {
        const isAdded = added.includes(course.id);
        const full = added.length >= limits.courses;
        const Icon = isAdded ? Check : Plus;
        return <li className="picker-result" key={course.id}>
          <span><strong>{course.title}</strong>
            <small>{catalog.domainOf(course).label} · {course.lessons.length} lessons</small></span>
          <button type="button" className="button" disabled={isAdded || full}
            aria-label={isAdded ? course.title + ' added' : 'Add ' + course.title}
            onClick={() => onAdd(course)}>
            <Icon size={14} aria-hidden="true" />{isAdded ? 'Added' : 'Add'}
          </button>
        </li>;
      })}</ul>
    </div>
  </aside>;
}

function MySuggestions({ resource }) {
  return <section className="content-section" aria-labelledby="my-suggestions">
    <h2 id="my-suggestions">Your suggestions</h2>
    {resource.loading && <Loading label="Loading your suggestions" />}
    {resource.error && <LoadError resource={resource} title="Couldn’t load your suggestions" />}
    {resource.data && (resource.data.suggestions.length
      ? <ul className="resume-list">{resource.data.suggestions.map(suggestion => {
        const [state, icon, label] = statuses[suggestion.status] ?? statuses.open;
        return <li key={suggestion.id}><div className="resume-entry">
          <span><strong>{suggestion.name}</strong>
            <small>Sent {dateLabel(suggestion.createdAt)} · {suggestion.courseIds.length} courses</small></span>
          <Status state={state} icon={icon}>{label}</Status>
        </div></li>;
      })}</ul>
      : <p className="overview-audience">You haven’t sent any suggestions yet.</p>)}
  </section>;
}

function fieldDescription(field, errors, hint) {
  return {
    'aria-invalid': errors[field] ? 'true' : undefined,
    'aria-describedby': [hint, errors[field] && 'suggestion-' + field + '-error'].filter(Boolean).join(' ') || undefined,
  };
}

function FieldError({ field, errors }) {
  return errors[field] && <p className="field-error" id={'suggestion-' + field + '-error'}>{errors[field]}</p>;
}

function validate(draft) {
  const errors = {};
  const { name, objective, courseIds, note } = draft;
  if (!name.trim() || name.length > limits.name || name.includes('\0')) errors.name = 'Enter a name of up to 80 characters.';
  if (!objective.trim() || objective.length > limits.objective || objective.includes('\0')) {
    errors.objective = 'Enter a learning objective of up to 600 characters.';
  }
  if (note.length > limits.note || note.includes('\0')) errors.note = 'Enter a note of up to 600 characters.';
  if (courseIds.length < 2 || courseIds.length > limits.courses || new Set(courseIds).size !== courseIds.length) {
    errors.courseIds = 'Choose 2–12 different courses.';
  }
  return errors;
}

function SuggestionForm({ platform, catalog }) {
  const { api, accountId } = platform;
  const resource = useResource(api, '/api/me/path-suggestions', { accountId, refreshSession: platform.retry });
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [focus, setFocus] = useState(null);
  const summary = useRef(null);
  const pickerInput = useRef(null);
  const courseList = useRef(null);

  useLayoutEffect(() => {
    if (Object.keys(errors).length) summary.current?.focus();
  }, [errors]);

  useLayoutEffect(() => {
    if (!focus) return;
    if (focus.id) {
      const row = courseList.current?.querySelector('[data-course="' + focus.id + '"]');
      const action = row?.querySelector('[data-action="' + focus.action + '"]:enabled') ?? row?.querySelector('button:enabled');
      action?.focus();
    } else pickerInput.current?.focus();
  }, [focus]);

  function edit(field, value) {
    setDraft(current => ({ ...current, [field]: value }));
  }

  function add(course) {
    if (draft.courseIds.length >= limits.courses || draft.courseIds.includes(course.id)) return;
    edit('courseIds', [...draft.courseIds, course.id]);
    setAnnouncement('Added ' + course.title + ' at position ' + (draft.courseIds.length + 1) + '.');
    pickerInput.current?.focus();
  }

  function move(course, index, offset) {
    const courseIds = [...draft.courseIds];
    courseIds.splice(index, 1);
    courseIds.splice(index + offset, 0, course.id);
    edit('courseIds', courseIds);
    setAnnouncement(course.title + ' moved to position ' + (index + offset + 1) + ' of ' + courseIds.length + '.');
    setFocus({ id: course.id, action: offset < 0 ? 'up' : 'down' });
  }

  function remove(course, index) {
    const courseIds = draft.courseIds.filter(id => id !== course.id);
    edit('courseIds', courseIds);
    setAnnouncement('Removed ' + course.title + '.');
    setFocus({ id: courseIds[index] ?? courseIds.at(-1), action: 'remove' });
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setSent(false);
    setFeedback('');
    const issues = validate(draft);
    setErrors(issues);
    if (Object.keys(issues).length) return;

    // The API stores one description. Append the optional note after the objective.
    const description = [draft.objective.trim(), draft.note.trim()].filter(Boolean).join('\n\n');
    const input = suggestionWrite.parse({ name: draft.name, description, courseIds: draft.courseIds });
    setPending(true);
    try {
      await api.request('/api/me/path-suggestions', { method: 'POST', body: input, accountId });
      setDraft(initial);
      setSent(true);
      resource.retry();
    } catch (error) {
      const field = Array.isArray(error.details) ? error.details[0]?.path?.[0] : undefined;
      if (['unknown_course', 'duplicate_course', 'empty_path'].includes(error.code) || field === 'courseIds') {
        setErrors({ courseIds: error.message });
      } else if (field === 'name' || field === 'description') {
        setErrors({ [field === 'description' ? 'objective' : field]: error.message });
      } else {
        if (error.status === 401 || error.code === 'account_changed') platform.retry?.();
        setFeedback(error.status === 429 ? error.message : navigator.onLine
          ? 'Couldn’t send your suggestion. Try again.'
          : 'You’re offline. Reconnect to send your suggestion.');
      }
    } finally {
      setPending(false);
    }
  }

  return <>
    {sent && <Banner title="Thanks, your suggestion was sent." tone="success" icon={CircleCheck}>
      You can see its status under “Your suggestions” below.
    </Banner>}
    {Object.keys(errors).length > 0 && <div className="banner spaced-below" data-tone="error"
      role="alert" tabIndex={-1} ref={summary}>
      <CircleAlert size={18} aria-hidden="true" />
      <div><strong>Check your suggestion</strong><ul>{Object.entries(errors).map(([field, error]) =>
        <li key={field}>{labels[field]}. {error}</li>)}</ul></div>
    </div>}
    <form className="editor-layout suggestion-form" onSubmit={submit} noValidate aria-labelledby="suggestion-form-title">
      <div className="form-stack">
        <h2 id="suggestion-form-title" className="visually-hidden">Suggestion</h2>
        <div className="field">
          <label htmlFor="suggestion-name">Proposed name</label>
          <input className="text-input" id="suggestion-name" required maxLength={limits.name}
            value={draft.name} onChange={event => edit('name', event.target.value)} {...fieldDescription('name', errors)} />
          <FieldError field="name" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="suggestion-objective">What should someone be able to do after this path?</label>
          <textarea className="textarea" id="suggestion-objective" required maxLength={limits.objective}
            value={draft.objective} onChange={event => edit('objective', event.target.value)}
            {...fieldDescription('objective', errors, 'suggestion-objective-hint')} />
          <p className="field-hint" id="suggestion-objective-hint">
            Up to {limits.objective} characters. <span className="num">{draft.objective.length} / {limits.objective}</span>
          </p>
          <FieldError field="objective" errors={errors} />
        </div>
        <div className="field" role="group" aria-labelledby="suggestion-course-order"
          {...fieldDescription('courseIds', errors, 'suggestion-course-hint')}>
          <span className="field-label" id="suggestion-course-order">Courses, in the order you’d recommend</span>
          <ol className="order-list" ref={courseList}>{draft.courseIds.map((id, index) => {
            const course = catalog.coursesById.get(id);
            return <li className="order-item" data-course={id} key={id}>
              <span className="order-index" aria-hidden="true">{index + 1}</span>
              <span><strong>{course.title}</strong><small>{course.id}</small></span>
              <div className="order-actions">
                <button type="button" className="icon-button" data-action="up" aria-label={'Move ' + course.title + ' up'}
                  disabled={index === 0} onClick={() => move(course, index, -1)}><ArrowUp size={16} aria-hidden="true" /></button>
                <button type="button" className="icon-button" data-action="down" aria-label={'Move ' + course.title + ' down'}
                  disabled={index === draft.courseIds.length - 1} onClick={() => move(course, index, 1)}><ArrowDown size={16} aria-hidden="true" /></button>
                <button type="button" className="icon-button" data-action="remove" aria-label={'Remove ' + course.title}
                  onClick={() => remove(course, index)}><X size={16} aria-hidden="true" /></button>
              </div>
            </li>;
          })}</ol>
          <p className="field-hint" id="suggestion-course-hint">Add 2–12 courses from the list.</p>
          <FieldError field="courseIds" errors={errors} />
          <div className="visually-hidden" role="status">{announcement}</div>
        </div>
      </div>
      <CoursePicker catalog={catalog} added={draft.courseIds} input={pickerInput} onAdd={add} />
      <div className="form-stack">
        <div className="field">
          <label htmlFor="suggestion-note">Anything else? <span className="field-hint">(optional)</span></label>
          <textarea className="textarea" id="suggestion-note" rows={3} maxLength={limits.note} value={draft.note}
            onChange={event => edit('note', event.target.value)} {...fieldDescription('note', errors)} />
          <FieldError field="note" errors={errors} />
        </div>
        {feedback && <Banner title={feedback} tone="error" icon={CircleAlert} />}
        <div className="button-row">
          <button type="submit" className="button button-primary" disabled={pending} aria-busy={pending}>
            <Send size={16} aria-hidden="true" />{pending ? 'Sending…' : 'Send suggestion'}
          </button>
          <a className="button button-quiet" href="#paths">Cancel</a>
        </div>
      </div>
    </form>
    <MySuggestions resource={resource} />
  </>;
}

export function SuggestPathPage({ platform, catalog }) {
  const { accountId, configuration, sessionReady } = platform;
  const signIn = Boolean(configuration?.providers.length);

  useEffect(() => {
    if (!accountId && signIn && sessionReady) window.location.replace(signInHref(suggestionHref));
  }, [accountId, signIn, sessionReady]);

  return <>
    <Breadcrumb href="#paths" label="Learning paths">Suggest a path</Breadcrumb>
    <Heading title="Suggest a learning path">
      Propose an order of existing courses for a goal. Administrators read suggestions and may turn them into published paths.
    </Heading>
    {accountId ? <SuggestionForm key={accountId} platform={platform} catalog={catalog} />
      : <Banner title="An account is needed to suggest a path"
        actions={<a className="button" href={signIn ? signInHref(suggestionHref) : '#paths'}>{signIn ? 'Sign in' : 'Browse paths'}</a>} />}
  </>;
}
