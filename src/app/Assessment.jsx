import React, { useId, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { courseHref, courseOverviewHref } from '../catalog.js';
import { passedUnitAssessment, scoreAssessment } from '../learning.js';
import { EquationScope, LessonText, LessonTextProvider } from '../components/lesson/LessonText.jsx';
import LessonProse from '../components/lesson/LessonProse.jsx';

export function AssessmentForm({ course, assessment, score, onScore, canSave = true, continuation }) {
  const prefix = useId();
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const result = useRef(null);
  const firstChoice = useRef(null);
  const { questions } = assessment;
  const complete = Object.keys(answers).length === questions.length;
  const correctCount = submitted ? scoreAssessment(questions, answers) : null;

  function submit(event) {
    event.preventDefault();
    if (!complete || submitted || !canSave) return;
    setSubmitted(true);
    onScore?.(assessment, { correct: scoreAssessment(questions, answers), total: questions.length }, answers);
    requestAnimationFrame(() => result.current?.focus());
  }

  function restart() {
    setAnswers({});
    setSubmitted(false);
    requestAnimationFrame(() => firstChoice.current?.focus());
  }

  return (
    <form className="assessment-form" onSubmit={submit}>
      {!submitted && score && <p>Latest result: {score.correct} of {score.total} correct.</p>}
      {questions.map(({ id, prompt, choices, correct, explanation, lessonId }) => (
        <EquationScope lesson={course?.lessonsById.get(lessonId)} key={id}>
          <div className="assessment-card">
            <fieldset>
              <legend><LessonText>{prompt}</LessonText></legend>
              {choices.map((choice, index) => {
                const labelId = prefix + id + '-' + index;
                return (
                  <div className="assessment-choice" key={choice} onClick={event => {
                    const radio = event.currentTarget.querySelector('input');
                    if (event.target === radio || radio.disabled) return;
                    radio.focus({ preventScroll: true });
                    radio.click();
                  }}>
                    <input type="radio" name={prefix + id} aria-labelledby={labelId}
                      checked={answers[id] === index} disabled={submitted}
                      ref={id === questions[0].id && index === 0 ? firstChoice : undefined}
                      onChange={() => setAnswers(previous => ({ ...previous, [id]: index }))} />
                    <span id={labelId}><LessonText>{choice}</LessonText></span>
                  </div>
                );
              })}
              {submitted && (
                <div className="assessment-feedback">
                  <strong>{answers[id] === correct ? 'Correct' : 'Best answer'} </strong>
                  {answers[id] !== correct && <LessonText>{choices[correct]}</LessonText>}
                  <LessonProse text={explanation} />
                  {lessonId && <a href={courseHref(course, course.lessonsById.get(lessonId))}>Review {course.lessonsById.get(lessonId).title}</a>}
                </div>
              )}
            </fieldset>
          </div>
        </EquationScope>
      ))}
      <p className="assessment-status" role="status" tabIndex={-1} ref={result}>
        {submitted && <strong>{correctCount} of {questions.length} correct.</strong>}
        {submitted && continuation && (correctCount === questions.length
          ? ' Unit assessment passed.'
          : ' Review the missed answers and try again to continue.')}
      </p>
      {submitted
        ? <button className="button" type="button" onClick={restart}>Try again</button>
        : <button className="button button-primary" disabled={!complete || !canSave} type="submit">Check answers</button>}
      {continuation?.passed && <div className="assessment-continuation">
        <a className="button button-primary" href={continuation.href} onClick={continuation.onClick}>
          {continuation.label} <ArrowRight size={16} />
        </a>
      </div>}
    </form>
  );
}

export default function Assessment({ course, assessment, score, onScore, canSave, setLessonComplete }) {
  const unit = assessment.scope === 'Unit assessment' ? assessment.owner : undefined;
  const lastLessonId = unit?.lessons.at(-1).id;
  const next = unit && course.lessons[course.lessons.findIndex(lesson => lesson.id === lastLessonId) + 1];
  const continuation = unit && {
    passed: passedUnitAssessment(assessment, score),
    href: next ? courseHref(course, next) : courseOverviewHref(course),
    label: next ? 'Move to next unit' : 'Return to course overview',
    onClick: () => setLessonComplete(lastLessonId, true),
  };
  return (
    <LessonTextProvider glossary={course.glossary}>
      <header className="page-heading">
        <a className="page-kicker" href={courseOverviewHref(course)}>{course.title} overview</a>
        <p className="page-kicker">{assessment.scope}{assessment.scope === 'Unit assessment' && ' · ' + assessment.owner.title}</p>
        <h1>{assessment.title}</h1>
        {assessment.description && <LessonProse text={assessment.description} />}
        {unit && <p>Answer every question correctly to {next ? 'move to the next unit' : 'pass this unit assessment'}.</p>}
      </header>
      {assessment.task && (
        <section className="content-section">
          <h2>Project</h2>
          <LessonProse text={assessment.task} markdown />
          <h3>Evidence to include</h3>
          <ul>{assessment.criteria.map(criterion => <li key={criterion}><LessonText>{criterion}</LessonText></li>)}</ul>
          <h3>Check your decisions</h3>
          <p>The score covers the questions below. Use the criteria to review your project.</p>
        </section>
      )}
      <AssessmentForm course={course} assessment={assessment} score={score} onScore={onScore} canSave={canSave}
        continuation={continuation} />
    </LessonTextProvider>
  );
}
