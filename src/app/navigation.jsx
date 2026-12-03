import React from 'react';
import fieldbookIcon from '../assets/fieldbook.svg';

export function completedLessons(progress, courseId) {
  return Object.hasOwn(progress, courseId) ? progress[courseId] : [];
}

export function CourseProgress({ course, completed, context }) {
  const count = completed.length;
  const counter = <strong>{count} / {course.lessons.length}</strong>;
  const bar = <progress aria-label={course.title + ' progress'} value={count} max={course.lessons.length} />;
  if (context === 'compact') return <span className="compact-progress">{bar}{counter}</span>;

  return (
    <>
      <div className="course-progress-label">
        <span>{context === 'course' ? 'Course progress' : 'Lessons completed'}</span>
        {counter}
      </div>
      {bar}
    </>
  );
}

export function SidebarBrand({ onSelect }) {
  return (
    <a className="brand" href="#courses" onClick={onSelect}>
      <img className="brand-icon" src={fieldbookIcon} alt="" width="34" height="34" />
      <span>Fieldbook</span>
    </a>
  );
}
