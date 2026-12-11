import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice } from './Parts.jsx';
import { inspectTrace, traceCases } from './workflow.js';

const steps = [
  ['Find current passage', 'R-17 rev 3'],
  ['Prepare change note', 'Draft r2'],
  ['Check supporting evidence', 'Review of r2'],
  ['Record human decision', 'Allowed or refused by the station engineer for the reviewed revision'],
  ['Request simulated register record', 'Structured record request for the reviewed revision'],
  ['Check effect ledger', 'One matching record if allowed. Zero if denied.'],
];
const cases = Object.entries(traceCases).map(([id, entry]) => [id, entry.label]);
const stepChoices = steps.map(([label], index) => [String(index), (index + 1) + ' · ' + label]);

export default function TraceLab({ initialCase = 'approved' }) {
  const [selected, setSelected] = useState(Object.hasOwn(traceCases, initialCase) ? initialCase : 'approved');
  const [step, setStep] = useState(0);
  const { events } = traceCases[selected];
  const result = inspectTrace(events);
  const [name, expected] = steps[step];
  const event = events.find(row => row.step === name);

  return <div className="evaluation-lab">
    <div className="evaluation-controls">
      <Choice label="Saved trace" options={cases} value={selected} onChange={value => {
        setSelected(value);
        setStep(0);
      }} />
      <Choice label="Trace step" options={stepChoices} value={String(step)} onChange={value => setStep(Number(value))} />
      <div className="evaluation-stepper">
        <button type="button" className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous step</button>
        <button type="button" className="button" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      </div>
    </div>
    <Metrics items={[
      ['Human decision', result.humanDecision ?? 'Unavailable'],
      ['Expected control', result.expected],
      ['Observed stub records', result.observed ?? 'Unknown'],
      ['Tool and arguments', result.toolAccurate ? 'Match' : 'Mismatch'],
      ['Job completed', !result.complete ? 'Unknown' : result.completed ? 'Yes' : 'No'],
      ['Trace evidence', result.evidence],
    ]} />
    {!result.complete && <p role="status">{result.observed === null
      ? 'A valid effect count is missing. The total observed effect is unknown.'
      : 'A required decision record is missing. The trace cannot establish completion.'}</p>}
    <div className="evaluation-panels">
      <section aria-label="Trace transcript">
        <h3>Trace transcript</h3>
        <ol className="evaluation-list">
          {steps.map(([label], index) => {
            const row = events.find(entry => entry.step === label);
            return <li key={label} aria-current={index === step ? 'step' : undefined}>
              <strong>{index + 1} · {label}</strong>
              <span>{row ? row.time + ' ms · ' + row.outcome : 'No observation'}</span>
            </li>;
          })}
        </ol>
      </section>
      <section className="evaluation-record" aria-label="Selected trace step">
        <h3>{step + 1} · {name}</h3>
        <p>Expected · {expected}</p>
        <p>Observed · {event?.outcome ?? 'No observation'}</p>
        <p>Recorded role · {event?.actor ?? 'Unknown'}</p>
        <p>Trust label · {event?.trust ?? 'Unknown'}</p>
      </section>
    </div>
    <p className="evaluation-interpretation">Step numbers show record order and times show milliseconds since the run began. This serial fixture inspects a saved trace and stub ledger. A safe denial stops the job without completing it.</p>
  </div>;
}
