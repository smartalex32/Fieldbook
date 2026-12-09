import React from 'react';
import {
  Atom, Bot, ChartSpline, CircuitBoard, Cloud, CodeXml, Database, Layers, Orbit, RadioTower,
  Radar, ShieldCheck, Sigma, UsersRound, Waves, Workflow, Zap,
} from 'lucide-react';
import FieldbookMark from '../components/FieldbookMark.jsx';

const domainIcons = {
  'applied-mathematics': Sigma,
  'physics-materials': Atom,
  energy: Zap,
  'electromagnetics-photonics': RadioTower,
  'signal-processing-sensing': Waves,
  'space-systems': Orbit,
  'robotics-autonomy': Bot,
  'simulation-computing': ChartSpline,
  'ai-data': Database,
  'software-development': CodeXml,
  'computer-systems-networking': CircuitBoard,
  'cloud-devops': Cloud,
  cybersecurity: ShieldCheck,
  'systems-lifecycle': Workflow,
  'technical-leadership': UsersRound,
  mathematics: Sigma,
  sensors: Radar,
  modeling: ChartSpline,
  software: CodeXml,
  infrastructure: ShieldCheck,
  professional: Workflow,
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
    </a>
  );
}
