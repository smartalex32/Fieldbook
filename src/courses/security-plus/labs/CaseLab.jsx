import React, { useId, useState } from 'react';
import { cases } from '../content/cases.js';
import './study.css';

export default function CaseLab({ caseId }) {
  const { context, observations, decisions } = cases[caseId];
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const inputGroup = useId();
  const ready = decisions.every((_, index) => Object.hasOwn(answers, index));
  const correct = decisions.filter((decision, index) => answers[index] === decision.correct).length;

  return (
    <div className="security-study">
      <p>{context}</p>
      <dl className="security-evidence" aria-label="Scenario evidence">
        {observations.map(([signal, observation]) => (
          <div key={signal}><dt>{signal}</dt><dd>{observation}</dd></div>
        ))}
      </dl>
      {decisions.map(({ prompt, choices, correct, explanation }, index) => (
        <fieldset className="security-options" key={prompt} disabled={checked}>
          <legend>{prompt}</legend>
          {choices.map((choice, option) => (
            <label key={choice}>
              <input type="radio" name={inputGroup + '-' + index} checked={answers[index] === option}
                onChange={() => setAnswers(previous => ({ ...previous, [index]: option }))} />
              <span>{choice}</span>
            </label>
          ))}
          {checked && (
            <p className="security-feedback">
              <strong>{answers[index] === correct ? 'Correct. ' : 'Best decision: ' + choices[correct] + '. '}</strong>
              {explanation}
            </p>
          )}
        </fieldset>
      ))}
      <div className="security-actions">
        {checked ? (
          <>
            <p role="status">{correct} of {decisions.length} decisions correct.</p>
            <button className="button" type="button" onClick={() => setChecked(false)}>Revise decisions</button>
          </>
        ) : (
          <button className="button button-primary" type="button" disabled={!ready} onClick={() => setChecked(true)}>
            Check decisions
          </button>
        )}
      </div>
    </div>
  );
}
