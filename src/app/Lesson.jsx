import React, { Suspense, useEffect, useId, useRef, useState } from 'react';
import { Activity, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, CircleHelp, Layers3 } from 'lucide-react';
import { assessmentHref, courseHref, courseOverviewHref } from '../catalog.js';
import { LessonText, LessonTextProvider } from '../components/lesson/LessonText.jsx';
import { passedUnitAssessment, studyTime } from '../learning.js';
import { AssessmentForm } from './Assessment.jsx';
import LabCard from './LabCard.jsx';
import LessonProse from '../components/lesson/LessonProse.jsx';

function PracticeQuestion({ prompt, answer, markdown }) {
  const [revealed, setRevealed] = useState(false);
  const promptId = useId();
  const answerId = useId();
  return (
    <div className="practice-question">
      <div className="practice-heading">
        <CircleHelp size={19} aria-hidden="true" />
        <span id={promptId}><LessonText>{prompt}</LessonText></span>
        <button type="button" className="reveal" aria-expanded={revealed}
          aria-controls={answerId} aria-describedby={promptId} onClick={() => setRevealed(value => !value)}>
          <span>{revealed ? 'Hide answer' : 'Reveal answer'}</span><ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <div id={answerId} className="practice-answer" hidden={!revealed}>
        <LessonProse text={answer} markdown={markdown} />
      </div>
    </div>
  );
}

export default function Lesson({
  course, lesson, initialSection, completed, setLessonComplete, theme, scores, onScore, canSave = true, feedbackAction,
}) {
  const { lessons } = course;
  const Illustration = lesson.illustration === false ? null : course.Illustration;
  const lab = lesson.lab && course.labs && Object.hasOwn(course.labs, lesson.lab)
    ? course.labs[lesson.lab]
    : undefined;
  const figure = Illustration && <Suspense fallback={null}><Illustration lesson={lesson} /></Suspense>;
  const hasIllustrations = Boolean((Illustration && !lesson.figureAfter) || lab);
  const allIndex = lessons.findIndex(item => item.id === lesson.id);
  const previous = lessons[allIndex - 1];
  const next = lessons[allIndex + 1];
  const unitEnd = lesson.position === lesson.unit.lessons.length;
  const unitAssessment = unitEnd ? lesson.unit.assessment : undefined;
  const assessmentPassed = unitAssessment && passedUnitAssessment(unitAssessment, scores?.[unitAssessment.id]);
  const [section, setSection] = useState(initialSection ?? 'concepts');
  const tabs = useRef(null);
  const requestedSection = useRef(null);
  const sections = [
    { id: 'concepts', name: 'Concepts', icon: Layers3 },
    ...(hasIllustrations ? [{ id: 'illustrations', name: 'Illustrations', icon: Activity }] : []),
    ...(lesson.questions.length ? [{ id: 'practice', name: 'Practice', icon: CircleHelp }] : []),
    ...(lesson.knowledgeCheck ? [{ id: 'knowledge-check', name: 'Knowledge check', icon: Check }] : []),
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
    <LessonTextProvider glossary={course.glossary} lesson={lesson}>
      <div className="lesson-breadcrumb"><BookOpen size={15} /> <a href={courseOverviewHref(course)}>{course.title}</a>
        <span aria-hidden="true">/</span> {lesson.group.title}
        <span aria-hidden="true">/</span> {lesson.unit.title}
        <span aria-hidden="true">/</span> Lesson {lesson.position} of {lesson.unit.lessons.length}
      </div>
      <header className="page-heading">
        <h1><LessonText>{lesson.title}</LessonText></h1>
        <p><LessonText>{lesson.summary}</LessonText></p>
        {lesson.outcome && (
          <div className="lesson-outcome">
            <strong>Learning outcome</strong>
            <LessonProse text={lesson.outcome} markdown={lesson.markdown} />
          </div>
        )}
        {lesson.minutes && <p className="lesson-duration">{studyTime(lesson.minutes)}</p>}
        {lesson.prerequisites?.length > 0 && (
          <p className="lesson-preparation">Recommended first: {lesson.prerequisites.map((id, index) => {
            const prerequisite = course.lessonsById.get(id);
            return <React.Fragment key={id}>{index > 0 && ', '}<a href={courseHref(course, prerequisite)}>{prerequisite.title}</a></React.Fragment>;
          })}</p>
        )}
        {lesson.relevance && <LessonProse text={lesson.relevance} markdown={lesson.markdown} />}
        {feedbackAction}
      </header>
      <nav className="lesson-tabs" aria-label="Lesson sections" ref={tabs}>
        {sections.map(({ id, name, icon: Icon }) => (
          <button type="button" className={section === id ? 'current' : ''} aria-current={section === id ? 'location' : undefined} key={id}
                  onClick={() => scrollToSection(id)}><Icon size={16} />{name}</button>
        ))}
      </nav>
      <section id="concepts" tabIndex={-1} className="content-section section-anchor">
        <h2>Concepts &amp; definitions</h2>
        {lesson.intuition && <div className="lesson-intuition"><LessonProse text={lesson.intuition} markdown={lesson.markdown} /></div>}
        <div className={lesson.markdown ? 'concept-list concept-list-reading' : 'concept-list'}>
          {lesson.concepts.map(concept => (
            <article key={concept.title}>
              <h3><LessonText>{concept.title}</LessonText></h3>
              <LessonProse text={concept.text} markdown={lesson.markdown} />
              {concept.derivation && <details className="lesson-disclosure">
                <summary>Derivation</summary><LessonProse text={concept.derivation} markdown={lesson.markdown} />
              </details>}
              {concept.details && <details className="lesson-disclosure">
                <summary>Technical details</summary><LessonProse text={concept.details} markdown={lesson.markdown} />
              </details>}
              {lesson.figureAfter === concept.title && figure}
            </article>
          ))}
        </div>
      </section>
      {lesson.examples?.length > 0 && <section className="content-section">
        <h2>Worked examples</h2>
        {lesson.examples.map(({ title, context, comparison, text }) => <article key={title}>
          <h3><LessonText>{title}</LessonText></h3>
          {context && <LessonProse text={context} markdown={lesson.markdown} />}
          {comparison?.length > 0 && <div className="worked-comparison">
            {comparison.map(passage => <section key={passage.title}>
              <h4><LessonText>{passage.title}</LessonText></h4>
              <LessonProse text={passage.text} markdown={lesson.markdown} />
            </section>)}
          </div>}
          {text && <LessonProse text={text} markdown={lesson.markdown} />}
        </article>)}
      </section>}
      {hasIllustrations && <section id="illustrations" tabIndex={-1} className="content-section section-anchor">
        <h2>Illustrations</h2>
        <div className="illustration-list">
          {!lesson.figureAfter && figure}
          {lab && <LabCard lab={lab} theme={theme} prompt={lesson.labPrompt} options={lesson.labOptions}
            modelNote={lesson.labModelNote} />}
        </div>
      </section>}
      {lesson.applications && <section className="content-section">
        <h2>Engineering applications</h2>
        <LessonProse text={lesson.applications} markdown={lesson.markdown} />
      </section>}
      {lesson.questions.length > 0 && <section id="practice" tabIndex={-1} className="content-section section-anchor">
        <h2>Practice</h2>
        {lesson.questions.map(question => <PracticeQuestion key={question.prompt} {...question} markdown={lesson.markdown} />)}
      </section>}
      {lesson.knowledgeCheck && <section id="knowledge-check" tabIndex={-1} className="content-section section-anchor">
        <h2>{lesson.knowledgeCheck.title}</h2>
        <AssessmentForm course={course} assessment={lesson.knowledgeCheck} score={scores?.[lesson.knowledgeCheck.id]}
          onScore={onScore} canSave={canSave} />
      </section>}
      {lesson.takeaways && <section className="content-section">
        <h2>Takeaways</h2>
        <LessonProse text={lesson.takeaways} markdown={lesson.markdown} />
      </section>}
      {lesson.related?.length > 0 && <section className="lesson-references">
        <h2>Related lessons</h2>
        <ul>{lesson.related.map(id => {
          const related = course.lessonsById.get(id);
          return <li key={id}><a href={courseHref(course, related)}>{related.title}</a></li>;
        })}</ul>
      </section>}
      {Boolean(lesson.sources?.length) && <section className="lesson-references" aria-label="Lesson references">
        <h2>References</h2>
        <ul>{lesson.sources.map(({ label, url }) => <li key={label}>{url ? <a href={url}>{label} <ArrowUpRight size={13} /></a> : label}</li>)}</ul>
      </section>}
      {assessmentPassed && (
        <p className="assessment-link"><a href={assessmentHref(course, unitAssessment)}>Review unit assessment</a></p>
      )}
      {!next && course.capstone && (
        <p className="assessment-link"><a href={assessmentHref(course, course.capstone)}>Open the course capstone</a></p>
      )}
      <footer className="lesson-navigation">
        {previous ? <a className="button" href={courseHref(course, previous)}><ArrowLeft size={16} />Previous</a> : <span />}
        <button type="button" className="button complete-button" aria-pressed={completed} disabled={!canSave}
          onClick={() => setLessonComplete(lesson.id, !completed)}>
          <Check size={17} />{completed ? 'Completed' : 'Mark complete'}
        </button>
        {unitAssessment && !assessmentPassed
          ? <a className="button button-primary" href={assessmentHref(course, unitAssessment)}
              onClick={() => setLessonComplete(lesson.id, true)}>Take unit assessment <ArrowRight size={16} /></a>
          : next && <a className="button button-primary" href={courseHref(course, next)}
              onClick={() => setLessonComplete(lesson.id, true)}>
              {assessmentPassed ? 'Move to next unit' : 'Next lesson'} <ArrowRight size={16} />
            </a>}
      </footer>
    </LessonTextProvider>
  );
}
