import React from 'react';
import { ArrowRight } from 'lucide-react';
import { courseHref } from '../catalog.js';
import { resumeLesson } from '../learning.js';
import { completedLessons, CourseProgress } from './navigation.jsx';

export default function ResumeCourses({ courses, progress, records, snapshot }) {
  const activity = course => Date.parse(snapshot?.courses[course.id]?.lastActivityAt ?? '') || 0;
  const inProgress = courses.filter(course => {
    const done = completedLessons(progress, course.id).length;
    return done < course.lessons.length && (done || records[course.id]?.lastLesson);
  }).sort((a, b) => activity(b) - activity(a)).slice(0, 3);

  if (!inProgress.length) return null;
  return (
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
  );
}
