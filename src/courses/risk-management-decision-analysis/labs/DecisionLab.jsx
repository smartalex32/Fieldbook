import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { equalLoss, inspectionTree, leafLedger } from './decision-model.js';
import { LabData, percent } from './LabData.jsx';

const hours = value => value.toFixed(1) + ' labour h';
const instructions = [
  'Read the terminal losses. Fixed preparation, inspection and any failure loss are already included.',
  'At each failure chance node, average the terminal losses using the displayed branch probabilities.',
  'After the inspection report, mark the lower expected loss for each load.',
  'Average over load. Compare each immediate setup and the inspection policy on the same basis.',
  'At the first decision, choose the smallest expected labour loss. A tie leaves more than one best starting action.',
];

function TreeNode({ node, phase }) {
  if (node.kind === 'Terminal') return <span>Terminal · {hours(node.value)}</span>;
  return <>
    <span className="risk-node-label">{node.kind} · {node.label}
      {phase >= node.phase && <strong> · {hours(node.value)}</strong>}
    </span>
    <ul className="risk-tree-branches" role="list">
      {node.children.map(({ label, probability, node: child }) => {
        const compared = node.kind === 'Decision' && phase >= node.phase;
        const preferred = compared && equalLoss(child.value, node.value);
        return <li key={label}>
          <span className="risk-tree-edge" data-rejected={compared && !preferred}>
            {label}{probability !== undefined && ' · ' + percent(probability, 1)}
            {compared && (preferred ? ' · lowest loss' : ' · higher loss')}
          </span>
          <TreeNode node={child} phase={phase} />
        </li>;
      })}
    </ul>
  </>;
}

export default function DecisionLab() {
  const [highLoad, setHighLoad] = useState(30);
  const [independent, setIndependent] = useState(false);
  const [phase, setPhase] = useState(0);
  const tree = inspectionTree(highLoad / 100, independent);
  const baseline = independent ? tree : inspectionTree(highLoad / 100, true);
  const alternatives = tree.children;
  const best = alternatives.filter(({ node }) => equalLoss(node.value, tree.value)).map(({ label }) => label);
  const leaves = leafLedger(tree);

  return <div className="extra-lab risk-lab">
    <p>One shift. Standard preparation costs 0 labour h, reinforcement 18 labour h, inspection 8 labour h and failure another 100 labour h. The inspection reveals load before a setup is chosen.</p>
    <div className="risk-controls">
      <Slider name="High-load probability" value={highLoad} min={0} max={100} step={1} onChange={setHighLoad} format={v => v + '%'} />
      <label className="risk-checkbox">
        <input type="checkbox" checked={independent} onChange={event => setIndependent(event.target.checked)} />
        Use load–failure independence
      </label>
    </div>
    <p className="lab-caption">{independent
      ? 'Independence baseline. Each setup keeps its overall failure probability, with the same probability at either load.'
      : 'Conditional model. Standard failure chance is 10% at ordinary load and 60% at high load. Reinforced failure chance is 5% and 10% respectively.'}</p>
    <div className="risk-step-controls">
      <button className="button" type="button" aria-disabled={phase === 0}
        onClick={() => setPhase(current => Math.max(0, current - 1))}>Previous rollback step</button>
      <button className="button" type="button" aria-disabled={phase === instructions.length - 1}
        onClick={() => setPhase(current => Math.min(instructions.length - 1, current + 1))}>Next rollback step</button>
    </div>
    <p role="status"><strong>Step {phase + 1} of {instructions.length}.</strong> {instructions[phase]}</p>
    {phase === 4 && <Metrics items={[
      ['Best starting action', best.join(' / ')],
      ...alternatives.map(({ label, node }) => [label, hours(node.value)]),
      ['Inspect with independence', hours(baseline.children[2].node.value)],
    ]} />}
    <details className="lab-data-disclosure" open>
      <summary>Read the decision tree</summary>
      <TreeNode node={tree} phase={phase} />
    </details>
    <LabData label="Inspect terminal paths" columns={['Full path', 'Chance factors', 'Path probability', 'Terminal loss', 'Within-action policy']}
      rows={leaves.map(({ path, factors, probability, loss, onPolicy }) => [
        path, factors.map(factor => percent(factor, 1)).join(' × '), percent(probability, 2), hours(loss),
        probability === 0 ? 'Unreachable' : phase < 2 ? 'Pending rollback' : onPolicy ? 'Included' : 'Other setup',
      ])} />
    <p className="lab-caption">Check the conditional model at 30% high load. The inspection policy adds 8 h to 0.70 × 10 h + 0.30 × 28 h, giving 23.4 labour h. Path probabilities add to 100% within each starting action when following one policy.</p>
  </div>;
}
