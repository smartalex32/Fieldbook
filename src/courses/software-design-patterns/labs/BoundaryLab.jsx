import React, { useId, useState } from 'react';
import { boundaryCases, boundaryPatterns, classifyBoundary } from './boundary-model.js';

export default function BoundaryLab() {
  const choiceGroup = useId();
  const [caseId, setCaseId] = useState(boundaryCases[0].id);
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(null);
  const scenario = boundaryCases.find(({ id }) => id === caseId);

  return (
    <>
      <p>Each case asks you to solve one problem. Real wrappers can do several jobs.</p>
      <label>Requirement{' '}
        <select value={caseId} onChange={(event) => {
          setCaseId(event.target.value);
          setChoice('');
          setChecked(null);
        }}>
          {boundaryCases.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <p>{scenario.need}</p>
      <fieldset>
        <legend>Which pattern fits?</legend>
        {Object.entries(boundaryPatterns).map(([pattern, definition]) => (
          <div key={pattern}>
            <label>
              <input type="radio" name={choiceGroup} value={pattern} checked={choice === pattern} onChange={() => {
                setChoice(pattern);
                setChecked(null);
              }} /> <strong>{pattern}</strong> · {definition}
            </label>
          </div>
        ))}
      </fieldset>
      <button className="button" type="button" disabled={!choice} onClick={() => setChecked(classifyBoundary(caseId, choice))}>Check wrapper</button>
      <div aria-live="polite">
        {checked && (
          <>
            <p><strong>{checked.correct ? 'Correct.' : 'Look at what the wrapper needs to do.'} {checked.pattern}.</strong> {checked.reason}</p>
            <ol aria-label="Wrapper call flow">
              {checked.trace.map(step => <li key={step}>{step}</li>)}
            </ol>
          </>
        )}
      </div>
    </>
  );
}
