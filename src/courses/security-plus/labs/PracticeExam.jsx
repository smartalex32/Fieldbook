import React, { useEffect, useId, useRef, useState } from 'react';
import { useLearnerSession } from '../../../learning-store/LearnerSession.jsx';
import { mockQuestions } from '../content/mock-exam.js';
import { assembleForm, scoreForm } from './exam-model.js';
import { DomainMap, ProgressMap } from './ExamMap.jsx';
import { saveExamReadiness } from './readiness.js';
import './study.css';

const form = assembleForm(mockQuestions);
const durationMs = form.length * 60_000;

function formatRemaining(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return Math.floor(totalSeconds / 60) + ':' + String(totalSeconds % 60).padStart(2, '0');
}

function ExamResults({ answers, expired, timed, onRetry }) {
  const browser = useLearnerSession();
  const { byDomain, correct, unanswered } = scoreForm(form, answers);
  const [missedOnly, setMissedOnly] = useState(true);
  const heading = useRef(null);

  useEffect(() => {
    heading.current?.focus();
    saveExamReadiness(browser, scoreForm(form, answers), timed);
  }, [answers, browser, timed]);

  const review = missedOnly ? form.filter(item => answers[item.id] !== item.correct) : form;
  return (
    <div className="security-study">
      <h3 tabIndex={-1} ref={heading}>Practice result</h3>
      {expired && <p>Your time ended and the form was scored.</p>}
      <p role="status"><strong>{correct} of {form.length} correct</strong> · {unanswered} unanswered.</p>
      <DomainMap form={form} answers={answers} />
      <dl className="security-evidence" aria-label="Result by domain">
        {byDomain.map(({ title, number, score, total }) => (
          <div key={number}>
            <dt>{title}</dt>
            <dd><progress aria-label={title} value={score} max={total} /> <span>{score} / {total}</span></dd>
          </div>
        ))}
      </dl>
      <p>This is a raw practice score. Use the domain results and explanations to plan review.</p>
      <div className="security-actions">
        <label><input type="checkbox" checked={missedOnly} onChange={event => setMissedOnly(event.target.checked)} /> Show missed only</label>
        <button type="button" className="button" onClick={onRetry}>Start another attempt</button>
      </div>
      {review.length === 0 && <p>All questions were answered correctly. You can review their explanations by clearing the filter.</p>}
      {review.map(({ id, prompt, choices, correct, objective, explanation }) => (
        <details className="security-review" key={id}>
          <summary>Objective {objective} · {prompt}</summary>
          <p>Your answer: {Object.hasOwn(answers, id) ? choices[answers[id]] : 'Unanswered'}</p>
          <p><strong>Best answer:</strong> {choices[correct]}</p>
          <p>{explanation}</p>
          <a href={'#course/security-plus/objective-' + objective.replace('.', '-')}>Review objective {objective}</a>
        </details>
      ))}
    </div>
  );
}

function ExamSession({ timed, onRetry }) {
  const answerGroup = useId();
  const [answers, setAnswers] = useState({});
  const [position, setPosition] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [result, setResult] = useState(null);
  const [deadline] = useState(() => timed ? Date.now() + durationMs : null);
  const [remaining, setRemaining] = useState(durationMs);
  const questionAnchor = useRef(null);

  useEffect(() => {
    if (deadline === null || result) return;
    const timer = window.setInterval(() => {
      const difference = deadline - Date.now();
      setRemaining(Math.max(0, difference));
      if (difference <= 0) setResult('expired');
    }, 250);
    return () => window.clearInterval(timer);
  }, [deadline, result]);

  useEffect(() => { questionAnchor.current?.focus(); }, [position, reviewing]);

  if (result) return <ExamResults answers={answers} expired={result === 'expired'} timed={timed} onRetry={onRetry} />;

  const answered = Object.keys(answers).length;
  const { id, prompt, choices } = form[position];
  return (
    <div className="security-study">
      <p tabIndex={-1} ref={questionAnchor}>
        <strong>{reviewing ? 'Review and submit' : 'Question ' + (position + 1) + ' of ' + form.length}</strong>
        {' · '}{answered} answered{timed && <> · <span role="timer">{formatRemaining(remaining)} remaining</span></>}
      </p>

      {reviewing ? (
        <>
          <p>Select any item to continue it. Submitting counts unanswered items as missed.</p>
          <div className="security-exam-grid" aria-label="Review questions">
            {form.map((question, index) => (
              <button type="button" className="button" key={question.id}
                aria-label={'Question ' + (index + 1) + (Object.hasOwn(answers, question.id) ? ', answered' : ', unanswered')}
                onClick={() => { setPosition(index); setReviewing(false); }}>
                {index + 1}{Object.hasOwn(answers, question.id) ? ' ✓' : ''}
              </button>
            ))}
          </div>
          <div className="security-actions">
            <button type="button" className="button" onClick={() => setReviewing(false)}>Back to questions</button>
            <button type="button" className="button button-primary" onClick={() => setResult('submitted')}>Submit practice exam</button>
          </div>
        </>
      ) : (
        <>
          <fieldset className="security-options">
            <legend>{prompt}</legend>
            {choices.map((choice, index) => (
              <label key={choice}>
                <input type="radio" name={answerGroup} checked={answers[id] === index}
                  onChange={() => setAnswers(previous => ({ ...previous, [id]: index }))} />
                <span>{choice}</span>
              </label>
            ))}
          </fieldset>
          <div className="security-actions">
            <button type="button" className="button" disabled={position === 0}
              onClick={() => setPosition(index => index - 1)}>Previous question</button>
            {position < form.length - 1 &&
              <button type="button" className="button" onClick={() => setPosition(index => index + 1)}>Next question</button>}
            <button type="button" className="button button-primary" onClick={() => setReviewing(true)}>Review answers</button>
          </div>
        </>
      )}
      <ProgressMap form={form} answers={answers} position={position} />
    </div>
  );
}

export default function PracticeExam() {
  const [mode, setMode] = useState(null);
  if (mode) return <ExamSession timed={mode === 'timed'} onRetry={() => setMode(null)} />;

  return (
    <div className="security-study">
      <p>{form.length} original questions across all five domains. Review explanations after submitting.</p>
      <DomainMap form={form} />
      <p>Timed practice gives {form.length} minutes. Stay on this lesson until you finish to keep your current attempt.</p>
      <div className="security-actions">
        <button type="button" className="button button-primary" onClick={() => setMode('timed')}>Start timed</button>
        <button type="button" className="button" onClick={() => setMode('untimed')}>Start untimed</button>
      </div>
    </div>
  );
}
