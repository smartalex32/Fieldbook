import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { Activity, ArrowDownRight, ArrowRight, BookOpen, ChevronDown, ClipboardCheck, X } from 'lucide-react';
import { assessmentHref, courseHref, courseOverviewHref, domainHref } from '../../catalog.js';
import { resumeLesson } from '../../learning.js';
import { completedLessons, DomainIcon } from '../navigation.jsx';

const pageSize = 6;
const quantity = (count, unit) => count + ' ' + unit + (count === 1 ? '' : 's');

function AssessmentEntry({ course, assessment, children }) {
  return assessment && <li className="landing-syllabus-assessment">
    <a href={assessmentHref(course, assessment)}><ClipboardCheck size={14} aria-hidden="true" />{children}: {assessment.title}</a>
  </li>;
}

function Syllabus({ entry, completed, record, opener, onClose }) {
  const dialog = useRef(null);
  const title = useRef(null);
  const id = useId();
  const { course } = entry;
  const next = course && resumeLesson(course, completed, record?.lastLesson);
  const started = Boolean(record?.lastLesson || completed.length);

  useLayoutEffect(() => {
    const panel = dialog.current;
    panel.showModal();
    title.current.focus({ preventScroll: true });
    return () => {
      panel.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [opener]);

  return (
    <dialog className="landing-syllabus" ref={dialog} aria-labelledby={id}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <header>
        <div>
          <p className="landing-eyebrow">{entry.code} · {entry.domain.label}{!course && ' · ' + entry.status}</p>
          <h2 tabIndex={-1} ref={title} id={id}>{entry.title}</h2>
        </div>
        <button className="landing-icon-button" type="button" aria-label="Close syllabus" onClick={onClose}>
          <X size={22} aria-hidden="true" />
        </button>
      </header>
      <div className="landing-syllabus-body">
        <p>{entry.summary}</p>
        {course ? <div className="landing-syllabus-groups">
          {course.curriculum.map((group, index) => (
            <details key={group.id} open={index === 0 || group.id === next.group.id}>
              <summary><span>{group.title}</span><ChevronDown size={16} aria-hidden="true" /></summary>
              {group.units.map(unit => (
                <div className="landing-syllabus-unit" key={unit.id}>
                  <h3>{unit.title}</h3>
                  <ol>
                    {unit.lessons.map(lesson => (
                      <li key={lesson.id}>
                        <a href={courseHref(course, lesson)}>
                          <span>{lesson.title}</span>
                          {lesson.lab && <small>Lab</small>}
                          {lesson.knowledgeCheck && <small>Checkpoint</small>}
                        </a>
                      </li>
                    ))}
                    <AssessmentEntry course={course} assessment={unit.assessment}>Unit assessment</AssessmentEntry>
                  </ol>
                </div>
              ))}
            </details>
          ))}
          {course.capstone && <ul className="landing-syllabus-capstone">
            <AssessmentEntry course={course} assessment={course.capstone}>Capstone</AssessmentEntry>
          </ul>}
        </div> : <p>The syllabus will be available when this monograph is published.</p>}
      </div>
      {course && <footer>
        <a className="landing-button landing-button-secondary" href={courseOverviewHref(course)}>Course overview</a>
        <a className="landing-button landing-button-primary" href={courseHref(course, next)}>
          {started ? 'Resume reading' : 'Start lesson 1'} <ArrowRight size={16} aria-hidden="true" />
        </a>
      </footer>}
    </dialog>
  );
}

function CatalogCard({ entry, onSelect, buttonRef }) {
  const id = useId();
  const { domain, course } = entry;
  const units = course?.curriculum.reduce((total, group) => total + group.units.length, 0);
  return (
    <article className="landing-monograph">
      <div className="landing-monograph-meta">
        <span>{entry.code}</span>
        <span className="landing-availability" data-available={Boolean(course)}>{entry.status}</span>
      </div>
      <h3 id={id}>{entry.title}</h3>
      <p>{entry.summary}</p>
      <div className="landing-monograph-footer">
        <span className="landing-discipline"><DomainIcon domain={domain} size={14} />{domain.label}</span>
        {course && <ul className="landing-monograph-counts" aria-label="Course size">
          <li>{quantity(units, 'unit')}</li>
          <li>{quantity(course.lessons.length, 'lesson')}</li>
          <li><Activity size={13} aria-hidden="true" />{quantity(Object.keys(course.labs ?? {}).length, 'lab')}</li>
        </ul>}
        <button type="button" ref={buttonRef} aria-haspopup="dialog" aria-describedby={id}
          onClick={onSelect}>{course ? 'Preview syllabus' : 'View planned scope'} <ArrowDownRight size={16} aria-hidden="true" /></button>
      </div>
    </article>
  );
}

export default function LandingCatalog({ catalog, upcoming, progress, records }) {
  const [filter, setFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [selected, setSelected] = useState(null);
  const opener = useRef(null);
  const nextCard = useRef(null);
  const focusIndex = useRef(null);
  const { courses, coursesById, domainOf, domains } = catalog;
  const domainMap = new Map(domains.map(domain => [domain.id, domain]));
  const entries = [
    ...courses.map(course => ({
      id: course.id, course, title: course.title, summary: course.summary, domain: domainOf(course), status: 'Available',
    })),
    ...upcoming.filter(plan => !coursesById.has(plan.id) && domainMap.has(plan.discipline))
      .map(plan => ({ ...plan, domain: domainMap.get(plan.discipline) })),
  ].map((entry, index) => ({ ...entry, code: 'FB-' + String(index + 1).padStart(2, '0') }));
  const matches = filter === 'all' ? entries : entries.filter(entry => entry.domain.id === filter);
  const visible = matches.slice(0, visibleCount);

  useLayoutEffect(() => {
    if (focusIndex.current === null) return;
    nextCard.current?.focus();
    focusIndex.current = null;
  }, [visibleCount]);

  function selectFilter(id) {
    setFilter(id);
    setVisibleCount(pageSize);
  }

  return (
    <section className="landing-catalog" id="curriculum" tabIndex={-1} aria-labelledby="landing-catalog-heading">
      <header className="landing-section-heading">
        <div>
          <p className="landing-eyebrow"><span /> Curriculum</p>
          <h2 id="landing-catalog-heading">Monograph catalog</h2>
          <p>Choose a discipline, preview the syllabus, and start with the lesson you need.</p>
        </div>
        <a className="landing-text-link" href={filter === 'all' ? '#courses' : domainHref(domainMap.get(filter))}>
          {filter === 'all' ? 'Browse by domain' : 'Open domain overview'} <ArrowRight size={16} aria-hidden="true" />
        </a>
      </header>
      {entries.length > 0 && <div className="landing-filters" role="group" aria-label="Filter by discipline">
        {[{ id: 'all', label: 'All disciplines' }, ...domains].map(({ id, label }) => (
          <button type="button" key={id} aria-pressed={filter === id} onClick={() => selectFilter(id)}>{label}</button>
        ))}
      </div>}
      {!matches.length ? <p role="status">No courses are available.</p> : <>
        <p className="landing-results" role="status">Showing {visible.length} of {matches.length} monographs</p>
        <div className="landing-monographs">
          {visible.map((entry, index) => (
            <CatalogCard entry={entry} key={entry.id} onSelect={event => {
              opener.current = event.currentTarget;
              setSelected(entry);
            }} buttonRef={index === focusIndex.current ? nextCard : undefined} />
          ))}
        </div>
        {visible.length < matches.length && <div className="landing-catalog-more">
          <button className="landing-button landing-button-secondary" type="button" onClick={() => {
            focusIndex.current = visibleCount;
            setVisibleCount(visibleCount + pageSize);
          }}>Show more monographs <ChevronDown size={17} aria-hidden="true" /></button>
        </div>}
      </>}
      {selected && <Syllabus key={selected.id} entry={selected} completed={completedLessons(progress, selected.id)}
        record={records[selected.id]} opener={opener.current} onClose={() => setSelected(null)} />}
    </section>
  );
}
