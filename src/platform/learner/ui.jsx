import React, { useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, CircleDashed, CircleDot, CloudOff, Info, Lightbulb } from 'lucide-react';

export function Heading({ title, children }) {
  return <header className="page-heading"><h1>{title}</h1>{children && <p>{children}</p>}</header>;
}

export function Breadcrumb({ href, label, children }) {
  return <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
    <a href={href}>{label}</a><span aria-hidden="true">/</span>{children}
  </nav>;
}

export function Banner({ title, children, actions, tone = 'neutral', icon: Icon = Info }) {
  return <div className="banner spaced-below" data-tone={tone}
    role={tone === 'error' ? 'alert' : tone === 'success' ? 'status' : undefined}>
    <Icon size={18} aria-hidden="true" />
    <div><strong>{title}</strong>{children && <p>{children}</p>}</div>
    {actions && <div className="button-row">{actions}</div>}
  </div>;
}

export function LoadError({ resource, title }) {
  const offline = typeof navigator !== 'undefined' && (!navigator.onLine || resource.error instanceof TypeError);
  return <Banner title={title} tone={offline ? 'warning' : 'error'} icon={offline ? CloudOff : CircleAlert}
    actions={<button className="button" type="button" onClick={resource.retry}>Retry</button>}>
    {offline ? 'Check your connection and try again.' : 'Try again in a moment.'}
  </Banner>;
}

export function Loading({ label }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(timeout);
  }, []);
  return <div aria-busy="true" className={visible ? 'spaced' : undefined}>
    <span className="visually-hidden" role="status">{label}</span>
    {visible && <span className="skeleton" aria-hidden="true" />}
  </div>;
}

export function EmptyState({ icon: Icon, title, children, actions }) {
  return <div className="empty-state">
    <Icon size={28} aria-hidden="true" /><h2>{title}</h2>
    {children && <p>{children}</p>}{actions && <div className="button-row">{actions}</div>}
  </div>;
}

export function Status({ state, icon: Icon, children }) {
  return <span className="status" data-state={state}><Icon size={15} aria-hidden="true" />{children}</span>;
}

const statuses = {
  completed: ['complete', CircleCheck, 'Completed'],
  in_progress: ['progress', CircleDot, 'In progress'],
  not_started: [undefined, CircleDashed, 'Not started'],
};

export function CourseStatus({ status }) {
  const [state, icon, label] = statuses[status];
  return <Status state={state} icon={icon}>{label}</Status>;
}

export function PathStrip({ courses }) {
  return <ol className="path-strip" aria-hidden="true">
    {courses.map(course => <li key={course.courseId} data-state={statuses[course.status][0]} />)}
  </ol>;
}

function reasonText({ code, params }, catalog) {
  const title = id => catalog.coursesById.get(id)?.title ?? id;
  switch (code) {
    case 'interest_match':
      return params.discipline
        ? 'Matches your interest in ' + (catalog.domains.find(domain => domain.id === params.discipline)?.label ?? params.discipline)
        : Number(params.matchingCount) + ' of its ' + params.availableCount + ' courses match your interests';
    case 'level_fit': return 'Fits your starting level (' + params.difficulty + ')';
    case 'builds_on': return 'Builds on ' + title(params.courseId) + ', which you completed';
    case 'prepares_for_goal': return 'Prepares you for ' + title(params.goalId);
    case 'partially_complete':
      return params.completedCount
        ? 'You’ve completed ' + params.completedCount + ' of its ' + params.availableCount + ' courses'
        : 'You’ve already started a course in this path';
    case 'starter':
      if (params.pathCount) return 'Starts ' + params.pathCount + (params.pathCount === 1 ? ' learning path' : ' learning paths');
      if (params.dependents) return 'No prerequisites. Recommended before ' + params.dependents
        + (params.dependents === 1 ? ' other course' : ' other courses');
      return 'No prerequisites';
  }
}

export function Reasons({ reasons, catalog }) {
  return <ul className="reason-list">
    {reasons.slice(0, 2).map(reason => {
      const text = reasonText(reason, catalog);
      return text && <li key={reason.code + text}><Lightbulb size={14} aria-hidden="true" />{text}</li>;
    })}
  </ul>;
}
