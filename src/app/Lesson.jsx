import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Activity, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, CircleHelp, Layers3 } from 'lucide-react';
import { courseHref } from '../catalog.js';
import { LessonText, LessonTextProvider } from '../LessonText.jsx';
import LabCard from './LabCard.jsx';

const LessonMarkdown = lazy(() => import('../LessonMarkdown.jsx'));

function LessonProse({ text, markdown }) {
  if (!markdown) {
    return text.split(/\n\s*\n/).map((paragraph, index) => (
      <p key={index}><LessonText>{paragraph}</LessonText></p>
    ));
  }
  return (
    <Suspense fallback={null}>
      <LessonMarkdown text={text} />
    </Suspense>
  );
}

export default function Lesson({ course, lesson, initialSection, completed, toggleComplete, theme }) {
  const { lessons } = course;
  const Illustration = lesson.illustration === false ? null : course.Illustration;
  const lab = lesson.lab && course.labs && Object.hasOwn(course.labs, lesson.lab)
    ? course.labs[lesson.lab]
    : undefined;
  const hasIllustrations = Boolean(Illustration || lab);
  const allIndex = lessons.findIndex(item => item.id === lesson.id);
  const previous = lessons[allIndex - 1];
  const next = lessons[allIndex + 1];
  const [section, setSection] = useState(initialSection ?? 'concepts');
  const tabs = useRef(null);
  const requestedSection = useRef(null);
  const sections = [
    { id: 'concepts', name: 'Concepts', icon: Layers3 },
    ...(hasIllustrations ? [{ id: 'illustrations', name: 'Illustrations', icon: Activity }] : []),
    { id: 'practice', name: 'Practice', icon: CircleHelp },
  ];
  useEffect(() => {
    const navigation = tabs.current;
    const main = navigation.closest('main');
    const anchors = [...main.querySelectorAll('.section-anchor')];
    let frame = 0;

    function measureTabs() {
      main.style.setProperty('--lesson-tabs-height', navigation.offsetHeight + 'px');
    }

    function readSection() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const readingLine = navigation.getBoundingClientRect().bottom + 18;
        const visible = anchors.findLast(anchor => anchor.getBoundingClientRect().top <= readingLine);
        setSection(visible?.id ?? 'concepts');
      });
    }

    const observer = new ResizeObserver(() => {
      measureTabs();
      // A lazily loaded diagram or lab can grow above an explicit jump target.
      // Keep that target in view until the reader interacts again.
      requestedSection.current?.scrollIntoView({ behavior: 'instant' });
      readSection();
    });
    observer.observe(main);
    observer.observe(navigation);
    measureTabs();
    if (initialSection) {
      requestedSection.current = document.getElementById(initialSection);
      requestedSection.current?.scrollIntoView({ behavior: 'instant' });
    }
    readSection();
    window.addEventListener('scroll', readSection, { passive: true });
    const intentEvents = ['pointerdown', 'keydown', 'wheel'];
    function clearRequestedSection() {
      requestedSection.current = null;
    }
    for (const event of intentEvents) window.addEventListener(event, clearRequestedSection, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', readSection);
      for (const event of intentEvents) window.removeEventListener(event, clearRequestedSection, true);
      main.style.removeProperty('--lesson-tabs-height');
    };
  }, [initialSection]);
  function scrollToSection(id) {
    setSection(id);
    const target = document.getElementById(id);
    requestedSection.current = target;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return (
    <LessonTextProvider glossary={course.glossary}>
      <div className="lesson-breadcrumb"><BookOpen size={15} /> {course.title}
        <span aria-hidden="true">/</span> {lesson.group.title}
        <span aria-hidden="true">/</span> {lesson.unit.title}
        <span aria-hidden="true">/</span> Lesson {lesson.position} of {lesson.unit.lessons.length}
      </div>
      <header className="page-heading">
        <h1><LessonText>{lesson.title}</LessonText></h1>
        <p><LessonText>{lesson.summary}</LessonText></p>
        {lesson.markdown && lesson.outcome && (
          <div className="lesson-outcome">
            <strong>Learning outcome</strong>
            <LessonProse text={lesson.outcome} markdown />
          </div>
        )}
      </header>
      <nav className="lesson-tabs" aria-label="Lesson sections" ref={tabs}>
        {sections.map(({ id, name, icon: Icon }) => (
          <button type="button" className={section === id ? 'current' : ''} aria-current={section === id ? 'location' : undefined} key={id}
                  onClick={() => scrollToSection(id)}><Icon size={16} />{name}</button>
        ))}
      </nav>
      <section id="concepts" tabIndex={-1} className="content-section section-anchor">
        <h2>Concepts &amp; definitions</h2>
        <div className={lesson.markdown ? 'concept-list concept-list-reading' : 'concept-list'}>
          {lesson.concepts.map(concept => (
            <article key={concept.title}>
              <h3><LessonText>{concept.title}</LessonText></h3>
              <LessonProse text={concept.text} markdown={lesson.markdown} />
            </article>
          ))}
        </div>
      </section>
      {hasIllustrations && <section id="illustrations" tabIndex={-1} className="content-section section-anchor">
        <h2>Illustrations</h2>
        <div className="illustration-list">
          {Illustration && <Suspense fallback={null}><Illustration lesson={lesson} /></Suspense>}
          {lab && <LabCard lab={lab} theme={theme} prompt={lesson.labPrompt} options={lesson.labOptions} />}
        </div>
      </section>}
      <section id="practice" tabIndex={-1} className="content-section section-anchor">
        <h2>Practice</h2>
        {lesson.questions.map(question => (
          <details className="practice-question" key={question.prompt}>
            <summary>
              <CircleHelp size={19} /><span><LessonText>{question.prompt}</LessonText></span>
              <span className="reveal"><span className="show-answer">Reveal answer</span><span className="hide-answer">Hide answer</span><ChevronDown size={16} /></span>
            </summary>
            <LessonProse text={question.answer} markdown={lesson.markdown} />
          </details>
        ))}
      </section>
      {Boolean(lesson.sources?.length) && <section className="lesson-references" aria-label="Lesson references">
        <h2>References</h2>
        <ul>{lesson.sources.map(({ label, url }) => <li key={label}>{url ? <a href={url}>{label} <ArrowUpRight size={13} /></a> : label}</li>)}</ul>
      </section>}
      <footer className="lesson-navigation">
        {previous ? <a className="button" href={courseHref(course, previous)}><ArrowLeft size={16} />Previous</a> : <span />}
        <button type="button" className="button complete-button" aria-pressed={completed} onClick={toggleComplete}>
          <Check size={17} />{completed ? 'Completed' : 'Mark complete'}
        </button>
        {next && <a className="button button-primary" href={courseHref(course, next)}>Next lesson <ArrowRight size={16} /></a>}
      </footer>
    </LessonTextProvider>
  );
}
