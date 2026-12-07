import React from 'react';
import { ChartSpline, CodeXml, Layers, Radar, ShieldCheck, Sigma, Workflow, Zap } from 'lucide-react';
import FieldbookMark from '../components/FieldbookMark.jsx';

const domainIcons = {
  mathematics: Sigma,
  sensors: Radar,
  modeling: ChartSpline,
  software: CodeXml,
  infrastructure: ShieldCheck,
  professional: Workflow,
  energy: Zap,
};

export function completedLessons(progress, courseId) {
  return Object.hasOwn(progress, courseId) ? progress[courseId] : [];
}

export function DomainIcon({ domain, size = 18 }) {
  const Icon = domainIcons[domain.id] ?? Layers;
  return <Icon size={size} aria-hidden="true" />;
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
    <a className="brand" href="#" onClick={onSelect}>
      <FieldbookMark />
      <span>Fieldbook</span>
      <span className="brand-domain" aria-hidden="true">fieldbooks.dev</span>
    </a>
  );
}
