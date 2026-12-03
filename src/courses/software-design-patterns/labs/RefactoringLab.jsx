import React, { useState } from 'react';
import { runFreshnessStage } from '../examples/freshness.ts';
import freshnessSource from '../examples/freshness.ts?raw';

// Keep the displayed excerpts tied to the runnable example's stage markers.
const code = freshnessSource.split(/^\/\/ (?:Stage \d|Fixtures)\r?\n/m).slice(1, 5);
const stages = [
  { label: 'Inline branches', dependencies: 'Channel names, age limits and reference clock live in the entry point.' },
  { label: 'Extract age classification', dependencies: 'The helper owns the age rule. The entry point still knows channels, limits and the clock.' },
  { label: 'Select from a policy registry', dependencies: 'The registry owns keys and limits. The entry point selects a policy and reads the clock.' },
  { label: 'Inject clock and registry', dependencies: 'The composition root supplies both dependencies. The classifier references their contracts.' },
];

export default function RefactoringLab() {
  const [stage, setStage] = useState(0);
  const [advanced, setAdvanced] = useState(false);
  const advanceSeconds = stage === 3 && advanced ? 1 : 0;
  const results = runFreshnessStage(stage, advanceSeconds);
  const matches = results.filter(result => result.actual === result.expected).length;

  return (
    <>
      <p>Each stage runs the same eight cases. Expected results use the reference clock at 1000 seconds.</p>
      <label>Refactoring stage{' '}
        <select value={stage} onChange={event => {
          setStage(Number(event.target.value));
          setAdvanced(false);
        }}>
          {stages.map(({ label }, index) => <option key={label} value={index}>{index} · {label}</option>)}
        </select>
      </label>
      {stage === 3 && <p><label><input type="checkbox" checked={advanced} onChange={event => setAdvanced(event.target.checked)} /> Advance injected clock by 1 s</label></p>}
      <p>{stages[stage].dependencies}</p>
      <p aria-live="polite"><strong>{matches}/{results.length}</strong> outcomes match the original clock’s expectations.</p>
      <ul aria-label="Freshness fixture results">
        {results.map(({ channel, observedSecond, ageSeconds, expected, actual }) => (
          <li key={`${channel}-${observedSecond}`}>{channel}, age {ageSeconds} s · {actual} (expected {expected})</li>
        ))}
      </ul>
      {stage > 0 && (
        <details>
          <summary>Previous TypeScript stage</summary>
          <pre style={{ overflow: 'auto' }}><code>{code[stage - 1].trim()}</code></pre>
        </details>
      )}
      <details>
        <summary>Current TypeScript stage</summary>
        <pre style={{ overflow: 'auto' }}><code>{code[stage].trim()}</code></pre>
      </details>
    </>
  );
}
