import React, { useState } from 'react';
import { reviewDraft, rewriteCases } from './models.js';
import './requirements-labs.css';

export default function RewriteLab({ initialCase = 'timing' }) {
  const [caseId, setCaseId] = useState(initialCase);
  const [draft, setDraft] = useState(rewriteCases[initialCase].draft);
  const [review, setReview] = useState(null);
  const exercise = rewriteCases[caseId];

  return (
    <div className="requirements-lab">
      <label className="field">
        Requirement case
        <select value={caseId} onChange={event => {
          const next = event.target.value;
          setCaseId(next);
          setDraft(rewriteCases[next].draft);
          setReview(null);
        }}>
          {Object.entries(rewriteCases).map(([id, { title }]) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>
      <p>{exercise.measure}</p>
      <label className="field">
        Draft requirement
        <textarea value={draft} onChange={event => {
          setDraft(event.target.value);
          setReview(null);
        }} />
      </label>
      <div>
        <button type="button" className="button" onClick={() => setReview(reviewDraft(draft, caseId))}>
          Check draft
        </button>
      </div>
      <div aria-live="polite">
        {review && (review.length
          ? <ul>{review.map(prompt => <li key={prompt}>{prompt}</li>)}</ul>
          : <p>No selected text patterns flagged. Review intent, feasibility and the planned evidence with the owner.</p>)}
      </div>
      <details key={caseId}>
        <summary>Compare a worked rewrite</summary>
        <p>{exercise.reference}</p>
        <p>{exercise.review}</p>
      </details>
      <p className="lab-caption">These prompts use a few OpenSky wording patterns. They can miss defects or flag valid text. Read the condition and result with the stakeholder and verification owner.</p>
    </div>
  );
}
