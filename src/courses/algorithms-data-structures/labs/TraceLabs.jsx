import React, { useId, useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Picker, StateRow, Stepper } from './LabParts.jsx';
import { collisionOperations, traceCollisions } from './collisions.js';
import { orderFixtures, traceOrder } from './ordering.js';
import { treeCoordinates, treeFixtures, traceTrees } from './trees.js';

export function OrderLab({ initialAlgorithm = 'binary' }) {
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [order, setOrder] = useState('mixed');
  const [target, setTarget] = useState('3');
  const [index, setIndex] = useState(0);
  const steps = traceOrder(orderFixtures[order], algorithm, Number(target));
  const current = steps[index];
  return (
    <div className="algorithm-lab">
      <div className="algorithm-controls">
        <Picker label="Algorithm" value={algorithm} onChange={(value) => { setAlgorithm(value); setIndex(0); }}
          choices={[[ 'binary', 'Lower bound'], ['insertion', 'Insertion sort'], ['selection', 'Selection sort'], ['merge', 'Merge sort']]} />
        <Picker label="Input order" value={order} onChange={(value) => { setOrder(value); setIndex(0); }}
          choices={[[ 'mixed', 'Mixed with ties'], ['sorted', 'Sorted'], ['reverse', 'Reverse sorted'], ['instability', 'Three-record tie']]} />
        {algorithm === 'binary' && <Picker label="Search target" value={target} onChange={(value) => { setTarget(value); setIndex(0); }}
          choices={['0', '1', '3', '5', '6'].map((value) => [value, value])} />}
      </div>
      <Stepper index={index} onChange={setIndex} steps={steps} />
      <p aria-live="polite">{current.message}</p>
      <StateRow label="Array at current step" cells={current.records.map(({ key, tag }) => `${key}${tag}`)} marked={current.active} />
      <Metrics items={[[ 'Comparisons', current.comparisons], [algorithm === 'binary' ? 'Boundary index' : 'Writes', algorithm === 'binary' ? current.boundary ?? 'Pending' : current.writes]]} />
      <p>Letters identify original records. Compare their order when numbers are equal.</p>
    </div>
  );
}

export function CollisionLab() {
  const [strategy, setStrategy] = useState('linear');
  const [capacity, setCapacity] = useState('5');
  const [pattern, setPattern] = useState('collision');
  const [index, setIndex] = useState(0);
  const steps = traceCollisions(strategy, Number(capacity), collisionOperations(pattern, Number(capacity)));
  const current = steps[index];
  return (
    <div className="algorithm-lab">
      <div className="algorithm-controls">
        <Picker label="Collision strategy" value={strategy} onChange={(value) => { setStrategy(value); setIndex(0); }}
          choices={[[ 'linear', 'Linear probing'], ['chaining', 'Separate chaining']]} />
        <Picker label="Table capacity" value={capacity} onChange={(value) => { setCapacity(value); setIndex(0); }}
          choices={['3', '5', '7'].map((value) => [value, value])} />
        <Picker label="Key pattern" value={pattern} onChange={(value) => { setPattern(value); setIndex(0); }}
          choices={[[ 'collision', 'Colliding keys'], ['spread', 'Spread keys']]} />
      </div>
      <Stepper index={index} onChange={setIndex} steps={steps} />
      <p aria-live="polite">{current.message} {current.visited.length ? `Visited slots ${current.visited.join(' → ')}.` : ''}</p>
      <StateRow label="Hash table slots" marked={current.visited} cells={current.slots.map((slot) => (
        Array.isArray(slot) ? slot.join(', ') || 'Empty' : slot ?? 'Empty'
      ))} />
      <p>Each key starts at its remainder modulo capacity. A deleted marker remains part of a probe path.</p>
    </div>
  );
}

export function TreeLab() {
  const [strategy, setStrategy] = useState('avl');
  const [fixture, setFixture] = useState('deletion');
  const [deleted, setDeleted] = useState('40');
  const [index, setIndex] = useState(0);
  const keys = treeFixtures[fixture];
  const steps = traceTrees(keys, strategy, deleted === 'none' ? null : Number(deleted));
  const current = steps[index];
  const nodes = treeCoordinates(current.root);
  const id = useId();
  const height = 55 + Math.max(0, ...nodes.map(({ depth }) => depth)) * 30;
  return (
    <div className="algorithm-lab">
      <div className="algorithm-controls">
        <Picker label="Tree strategy" value={strategy} onChange={(value) => { setStrategy(value); setIndex(0); }}
          choices={[[ 'avl', 'AVL'], ['bst', 'Binary search tree']]} />
        <Picker label="Insertion order" value={fixture} onChange={(value) => {
          setFixture(value);
          setDeleted(value === 'deletion' ? '40' : 'none');
          setIndex(0);
        }} choices={[[ 'deletion', 'Deletion rotation'], ['ascending', 'Ascending keys'], ['inside', 'Inside turn']]} />
        <Picker label="Delete key" value={deleted} onChange={(value) => {
          setDeleted(value);
          setIndex(value === 'none' ? keys.length : keys.length + 1);
        }} choices={[[ 'none', 'No deletion'], ...keys.map((key) => [String(key), String(key)])]} />
      </div>
      <Stepper index={index} onChange={setIndex} steps={steps} />
      <p aria-live="polite">{current.message}</p>
      <svg className="algorithm-diagram" viewBox={`0 0 360 ${height}`} role="img" aria-labelledby={id}>
        <title id={id}>Current search tree</title>
        {nodes.map(({ key, parent, x, y }) => {
          const from = nodes.find((node) => node.key === parent);
          return from && <line key={key} x1={from.x} y1={from.y} x2={x} y2={y} className="algorithm-edge" />;
        })}
        {nodes.map(({ key, x, y }) => (
          <g key={key}>
            <circle cx={x} cy={y} r="13" className="algorithm-node" />
            <text x={x} y={y + 4} textAnchor="middle">{key}</text>
          </g>
        ))}
      </svg>
      <p>{nodes.length
        ? `In order: ${nodes.map(({ key }) => key).join(', ')}. Height in occupied levels: ${current.root.height}.`
        : 'The tree is empty.'}</p>
      {nodes.length > 0 && <ul className="algorithm-tree-text" aria-label="Tree links">
        {nodes.map(({ key, parent }) => <li key={key}>{key}: {parent === null ? 'root' : `child of ${parent}`}</li>)}
      </ul>}
    </div>
  );
}
