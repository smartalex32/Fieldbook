import React, { useState } from 'react';
import { c, Chance, ChipToggle, Choice, ControlGroup, Drawing, LabData, Mark, Note, percent, PlotStage, ProjectLab, Slider, tone } from './parts.jsx';
import { equalLoss, inspectionTree, leafLedger } from './decision-model.js';

const hours = value => value.toFixed(1) + ' labour h';
const instructions = [
  'Read the end of each path. The hours already include preparation, inspection and any failure.',
  'At each last circle, average the two endings using the chance of failure.',
  'Where the load is already known, keep the setup with the lower average.',
  'Average over ordinary and high load. Now all three starting actions can be compared.',
  'At the first square, take the action with the lowest average. A tie leaves more than one.',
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

/** The three starting actions one under the other. Values appear from right to left as the rollback proceeds. */
function DrawnTree({ tree, phase }) {
  const rowHeight = 38;
  const tops = [34, 34 + 26 + 2 * rowHeight, 34 + 2 * (26 + 2 * rowHeight)];
  return <Drawing height={470} maxWidth={620} label={tree.children.map(({ label, node }) => `${label}: ${phase >= 3 ? hours(node.value) : 'not worked out yet'}`).join('. ') + '.'}>{width => {
    const narrow = width < 340;
    const [root, first, second, last] = narrow ? [14, 44, 132, 150] : [16, 52, 52 + (width - 52) * 0.44, 52 + (width - 52) * 0.55];
    const ending = (node, y, name, on) => {
      const [ok, failed] = node.children;
      const text = phase >= 1 ? node.value.toFixed(1) + ' h' : `${ok.node.value}${narrow ? '/' : ' or '}${failed.node.value} h`;
      return <g><Mark x={last + 14} y={y - 3} anchor="start" weight={on ? 700 : 550} color={on ? c.ink : c.muted}>{`${name}${narrow && name ? '' : 'fails '}${Number((failed.probability * 100).toFixed(1))}%`}</Mark><Mark x={last + 14} y={y + 14} anchor="start" mono color={on ? c.ink : c.muted}>{text}</Mark></g>;
    };
    const line = (d, on) => <path d={d} fill="none" stroke={on ? tone.change : c.axis} strokeWidth={on ? 3.6 : 1.6} />;
    return <>
      <Note x={8} y={16} anchor="start">time runs from left to right</Note>
      {tree.children.map(({ label, node }, index) => {
        const best = phase >= 4 && equalLoss(node.value, tree.value);
        const inspect = index === 2;
        const step = inspect ? 2 : 1;
        const middle = tops[index] + 26 + rowHeight * step - 4;
        return <g key={label}>
          {line(`M${root} ${tops[1] + 26 + rowHeight - 4}V${middle}H${first}`, best)}
          <Mark x={first - 10} y={tops[index] + 10} anchor="start" weight={700} color={best ? tone.change : c.ink}>{label.toLowerCase()}</Mark>{phase >= 3 && <Mark x={width - 8} y={tops[index] + 10} anchor="end" weight={700} mono color={best ? tone.change : c.ink}>{node.value.toFixed(1) + ' h'}</Mark>}
          {node.children.map(({ label: load, probability, node: child }, branch) => {
            const y = tops[index] + 26 + rowHeight * (branch * step + step / 2) - 4;
            const setups = inspect ? child.children : null;
            return <g key={load}>{line(`M${first} ${middle}L${first + 18} ${y}H${second}`, false)}<Mark x={first + 22} y={y - 6} anchor="start">{load.split(' ')[0].toLowerCase()}{!(narrow && inspect) && ` ${Math.round(probability * 100)}%`}</Mark>{narrow && inspect && <Mark x={first + 19} y={y + 17} anchor="start">{`${Math.round(probability * 100)}%`}</Mark>}
              {setups ? <>{phase >= 2 && <Mark x={second - (narrow ? 2 : 11)} y={y + (narrow ? 21 : 18)} anchor="end" mono color={tone.change}>{child.value.toFixed(1)}</Mark>}{setups.map(({ label: setup, node: outcome }, row) => { const rowY = y + (row - 0.5) * rowHeight; const kept = phase >= 2 && equalLoss(outcome.value, child.value); return <g key={setup}>{line(`M${second} ${y}L${last} ${rowY}`, kept)}<Chance x={last} y={rowY} r={6} strong={phase >= 1} />{ending(outcome, rowY, setup === 'Standard' ? 'std ' : 'reinf ', phase < 2 || kept)}</g>; })}<Choice x={second} y={y} r={8} strong={phase >= 2} /></>
                : <>{line(`M${second} ${y}H${last}`, false)}<Chance x={last} y={y} r={6} strong={phase >= 1} />{ending(child, y, '', true)}</>}</g>;
          })}<Chance x={first} y={middle} r={8} strong={phase >= 3} />
        </g>;
      })}<Choice x={root} y={tops[1] + 26 + rowHeight - 4} r={10} strong={phase >= 4} /></>;
  }}</Drawing>;
}

export default function DecisionLab() {
  const [highLoad, setHighLoad] = useState(30);
  const [independent, setIndependent] = useState(false);
  const [phase, setPhase] = useState(0);
  const tree = inspectionTree(highLoad / 100, independent);
  const alternatives = tree.children;
  const best = alternatives.filter(({ node }) => equalLoss(node.value, tree.value)).map(({ label }) => label);
  const immediate = Math.min(...alternatives.slice(0, 2).map(({ node }) => node.value));
  const inspection = alternatives[2].node.value;
  const worth = immediate - (inspection - 8);
  const done = phase === instructions.length - 1;
  const pending = 'Not worked out yet';

  return <ProjectLab
    result={!done ? 'Keep stepping back to the first square. The best starting action is not known yet.'
      : `${best.join(' and ')} ${best.length > 1 ? 'tie for' : 'has'} the lowest average. Knowing the load is worth ${hours(Math.max(0, worth))}, and looking costs 8.`}
    items={[['Best starting action', done ? best.join(' / ') : pending], ...alternatives.map(({ label, node }) => [label, phase >= 3 ? hours(node.value) : pending])]}
    caption="Standard preparation costs 0 labour hours, reinforcement 18, inspection 8 and a failure another 100. The inspection shows the load without error and before a setup is chosen. In the drawing, std is the standard setup and reinf the reinforced one, each with its chance of failure. All values are invented.">
    <PlotStage formula="Squares are choices, circles are chance" status={`step ${phase + 1} of 5`}><DrawnTree tree={tree} phase={phase} /></PlotStage>
    <p role="status" className="risk-step"><strong>Step {phase + 1} of {instructions.length}.</strong> {instructions[phase]}</p>
    <div className="risk-step-controls">
      <button className="button" type="button" aria-disabled={phase === 0}
        onClick={() => setPhase(current => Math.max(0, current - 1))}>Previous rollback step</button>
      <button className="button" type="button" aria-disabled={done}
        onClick={() => setPhase(current => Math.min(instructions.length - 1, current + 1))}>Next rollback step</button>
    </div>
    <ControlGroup title="Change the chances">
      <Slider name="High-load probability" value={highLoad} min={0} max={100} step={1} onChange={setHighLoad} format={value => value + '%'} />
      <ChipToggle label="Use load–failure independence" checked={independent} onChange={setIndependent} />
    </ControlGroup>
    <p className="lab-caption">{independent
      ? 'Independence baseline: each setup fails equally often at either load, so knowing the load changes nothing.'
      : 'Standard setup fails on 10% of ordinary and 60% of high-load shifts. Reinforced setup fails on 5% and 10%.'}</p>
    <details className="lab-data-disclosure">
      <summary>Read the decision tree</summary>
      <TreeNode node={tree} phase={phase} />
    </details>
    <LabData label="Inspect terminal paths" columns={['Full path', 'Chance factors', 'Path probability', 'Terminal loss', 'Within-action policy']}
      rows={leafLedger(tree).map(({ path, factors, probability, loss, onPolicy }) => [
        path, factors.map(factor => percent(factor, 1)).join(' × '), percent(probability, 2), hours(loss),
        probability === 0 ? 'Unreachable' : phase < 2 ? 'Pending rollback' : onPolicy ? 'Included' : 'Other setup',
      ])} />
  </ProjectLab>;
}
