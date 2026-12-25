import React, { useId, useState } from 'react';
import EvidenceLedger from '../EvidenceLedger.jsx';
import { PlotStage } from './LabParts.jsx';
import { RunPicture } from './EvidenceLabs.jsx';
import { deadline, expectedIds, observationEnd, timingBound } from '../content/parkline.js';
import { originalClaim, revisionCase } from './revision-model.js';

export default function RevisionLab() {
  const [evidence, setEvidence] = useState('normal');
  const [audience, setAudience] = useState('verifier');
  const [selected, setSelected] = useState('');
  const [checked, setChecked] = useState(false);
  const choiceGroup = useId();
  const review = revisionCase(evidence, audience);
  const choice = review.choices.find(item => item.id === selected);
  const isVerifier = audience === 'verifier';
  const readerTask = <p><strong>{isVerifier ? 'Verifier' : 'Sponsor'}’s decision.</strong> {isVerifier
    ? 'Decide which timing verdict the selected bench records support.'
    : 'Decide whether to authorise the next bench test or consider a field pilot.'}</p>;
  const original = <div className="parkline-passage">
    <h4>Original claim</h4>
    <p>{originalClaim}</p>
  </div>;

  function changeContext(setValue, value) {
    setValue(value);
    setSelected('');
    setChecked(false);
  }

  return <div className="parkline-lab">
    <p>The bench log times each of {expectedIds.length} expected IDs from gateway-recorded restoration to dashboard acknowledgement. Use the inclusive {deadline} s deadline, a stipulated ±{timingBound} s error bound and a {observationEnd} s observation window. The busy run adds five competing messages per second. These synthetic runs give no field reliability estimate.</p>
    <p>Choose an evidence set and a reader. Inspect the log, select a revision and check what it lets that reader decide.</p>
    <div className="parkline-pair parkline-context">
      <label>
        Evidence set
        <select value={evidence} onChange={event => changeContext(setEvidence, event.target.value)}>
          <option value="normal">Normal-load pair</option>
          <option value="busy">Add busy run</option>
        </select>
      </label>
      <label>
        Reader
        <select value={audience} onChange={event => changeContext(setAudience, event.target.value)}>
          <option value="verifier">Verifier</option>
          <option value="sponsor">Sponsor</option>
        </select>
      </label>
    </div>
    {readerTask}
    <PlotStage formula="The runs you may use"><RunPicture runs={review.runs} /></PlotStage>
    <EvidenceLedger runs={review.runs} />
    {original}
    <fieldset className="parkline-choices">
      <legend>Choose a revision for this reader</legend>
      {review.choices.map(item => <label key={item.id}>
        <input type="radio" name={choiceGroup} value={item.id} checked={selected === item.id}
          onChange={() => {
            setSelected(item.id);
            setChecked(false);
          }} />
        <span>{item.text}</span>
      </label>)}
    </fieldset>
    <button className="button" type="button" aria-disabled={!choice}
      onClick={() => { if (choice) setChecked(true); }}>Check revision</button>
    <div role="status" className="parkline-feedback">
      {checked && <>
        <div className="parkline-result">
          <h4>Timing result from the selected records</h4>
          <p>{review.result}</p>
        </div>
        <div className="parkline-comparison">
          {readerTask}
          <div className="parkline-pair">
            {original}
            <div className="parkline-passage">
              <h4>Your revision</h4>
              <p>{choice.text}</p>
              <p>{choice.feedback}</p>
            </div>
          </div>
          <div className="parkline-passage parkline-example">
            <h4>Example for this reader</h4>
            <p>{review.example}</p>
            <p>{review.action}</p>
          </div>
        </div>
      </>}
    </div>
  </div>;
}
