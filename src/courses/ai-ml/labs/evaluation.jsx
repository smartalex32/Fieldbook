import React, { useState } from 'react';
import { passAtK, plugInPass } from './evaluation-model.js';
import { Lab, LinePlot, Metrics, Slider, color } from './advanced/shared.jsx';

const percent = value => (100 * value).toFixed(2) + '%';

function AttemptBudget() {
  const [candidates, setCandidates] = useState(8);
  const [successes, setSuccesses] = useState(2);
  const [budget, setBudget] = useState(2);
  const attempts = Array.from({ length: candidates }, (_, index) => index + 1);
  const estimate = passAtK(candidates, successes, budget);

  function resizeBatch(size) {
    setCandidates(size);
    setSuccesses(Math.min(successes, size));
    setBudget(Math.min(budget, size));
  }

  return (
    <Lab controls={
      <>
        <Slider name="Sampled candidates" value={candidates} min={2} max={50} onChange={resizeBatch} />
        <Slider name="Candidates that passed" value={successes} min={0} max={candidates} onChange={setSuccesses} />
        <Slider name="Attempt budget k" value={budget} min={1} max={candidates} onChange={setBudget} />
      </>
    } note="The subset estimator samples from the observed candidates without replacement. Its unbiased population interpretation assumes independent, identically distributed generations for a fixed prompt and test. Real evaluations repeat the calculation over a held-out set of tasks.">
      <LinePlot
        label="Estimated probability of at least one passing candidate by attempt budget"
        xLabel="Attempt budget k"
        yLabel="Probability of at least one pass"
        xDomain={[1, candidates]}
        yDomain={[0, 1]}
        xTicks={[...new Set([1, Math.ceil(candidates / 2), candidates])]}
        yTicks={[0, 0.25, 0.5, 0.75, 1]}
        point={[budget, estimate]}
        series={[
          { name: 'Subset estimator', points: attempts.map(k => [k, passAtK(candidates, successes, k)]) },
          { name: 'Plug-in estimate', tone: color.teal, dashed: true, points: attempts.map(k => [k, plugInPass(candidates, successes, k)]) },
        ]}
      />
      <Metrics items={[
        ['Observed success rate', percent(successes / candidates)],
        ['Subset estimator', percent(estimate)],
        ['Plug-in estimate', percent(plugInPass(candidates, successes, budget))],
      ]} />
    </Lab>
  );
}

export default { 'lab-pass-at-k': AttemptBudget };
