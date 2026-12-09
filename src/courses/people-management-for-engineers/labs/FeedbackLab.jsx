import React, { useState } from 'react';
import '../../../components/lab/plot-kit.css';
import { handoffs } from '../content/alder.js';
import { feedbackCase } from './feedback-model.js';
import './case-controls.css';

export default function FeedbackLab() {
  const [opening, setOpening] = useState('assumption');
  const [alternateFound, setAlternateFound] = useState(false);
  const result = feedbackCase(opening, alternateFound);

  return <div className="extra-lab alder-lab">
    <p>In this fictional one-on-one, Mira can agree work support. Inez owns technical acceptance. {handoffs.expectation}</p>
    <div className="lab-controls alder-controls">
      <label className="lab-control">
        <span>Conversation opening</span>
        <select value={opening} onChange={event => setOpening(event.target.value)}>
          <option value="assumption">Assumption</option>
          <option value="observation">Observation</option>
        </select>
      </label>
      <label className="lab-control">
        <span>Available record</span>
        <select value={alternateFound ? 'alternate' : 'initial'} onChange={event => setAlternateFound(event.target.value === 'alternate')}>
          <option value="initial">Day 5 handoff</option>
          <option value="alternate">Day 6 update</option>
        </select>
      </label>
    </div>
    <div className="alder-result" role="status" aria-label="Feedback result">
      <p><strong>Observed evidence.</strong> {result.evidence}</p>
      <p><strong>Opening.</strong> {result.opening}</p>
      <p><strong>Check the wording.</strong> {result.wordingCheck}</p>
      <p><strong>Next action.</strong> {result.nextStep}</p>
      <p><strong>When to revisit.</strong> {result.revisit}</p>
    </div>
    <p className="lab-caption">Each result compares supplied statements and work records. The case describes evidence and next steps. It supplies no prediction of how a colleague will react.</p>
  </div>;
}
