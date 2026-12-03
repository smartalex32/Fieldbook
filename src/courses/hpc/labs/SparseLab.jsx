import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Action, Select } from './Controls.jsx';
import { multiplyRow, sparseFormats, stencilMatrix } from './models.js';
import './hpc-labs.css';

const input = Array.from({ length: 8 }, (_, index) => index + 1);
const stencil = () => stencilMatrix(4, 2);
const empty = () => input.map(() => input.map(() => 0));

export default function SparseLab() {
  const [matrix, setMatrix] = useState(stencil);
  const [format, setFormat] = useState('csr');
  const [row, setRow] = useState(0);
  const [completed, setCompleted] = useState(0);
  const { entries, csr, csc, bytes } = sparseFormats(matrix);
  const { terms, total } = multiplyRow(csr, row, input);
  const current = terms[completed - 1];
  const arrays = {
    coo: [['row_idx', entries.map(entry => entry.i)], ['col_idx', entries.map(entry => entry.j)],
      ['values', entries.map(entry => entry.value)]],
    csr: [['row_ptr', csr.pointers], ['col_idx', csr.indices], ['values', csr.values]],
    csc: [['col_ptr', csc.pointers], ['row_idx', csc.indices], ['values', csc.values]],
  };

  function toggle(i, j) {
    setMatrix(previous => previous.map((values, y) => y === i
      ? values.map((value, x) => x === j ? (value === 0 ? 1 : 0) : value)
      : values));
    setCompleted(0);
  }

  return <div className="hpc-lab">
    <p>Rows and columns start at zero. Values use 8 B and indices use 4 B. Counts cover matrix payload. The input vector is [1, 2, 3, 4, 5, 6, 7, 8].</p>
    <div className="hpc-actions">
      <Action onClick={() => { setMatrix(stencil()); setCompleted(0); }}>Load five-point stencil</Action>
      <Action onClick={() => { setMatrix(empty()); setCompleted(0); }}>Clear matrix</Action>
    </div>
    <div className="hpc-matrix" role="group" aria-label="Editable coefficient matrix">
      {matrix.map((values, i) => values.map((value, j) => <button type="button" key={i + '-' + j}
        aria-label={'Row ' + i + ', column ' + j + ', value ' + value} aria-pressed={value !== 0}
        className={i === row && j === current?.column ? 'hpc-active' : i === row ? 'hpc-row' : undefined}
        onClick={() => toggle(i, j)}>{value}</button>))}
    </div>
    <Select name="Sparse storage format" value={format} onChange={setFormat}
      options={[[ 'coo', 'COO' ], [ 'csr', 'CSR' ], [ 'csc', 'CSC' ]]} />
    <Metrics items={[
      ['Nonzero entries', entries.length], ['Dense', bytes.dense + ' B'], ['COO', bytes.coo + ' B'],
      ['CSR', bytes.csr + ' B'], ['CSC', bytes.csc + ' B'],
    ]} />
    <dl className="hpc-index-arrays">
      {arrays[format].map(([name, values]) => <div key={name}>
        <dt>{name}</dt><dd>[{values.join(', ')}]</dd>
      </div>)}
    </dl>
    <Slider name="Product row (zero-based index)" value={row} min={0} max={7}
      onChange={value => { setRow(value); setCompleted(0); }} />
    <div className="hpc-actions">
      <Action onClick={() => setCompleted(0)} disabled={completed === 0}>Restart row</Action>
      <Action onClick={() => setCompleted(completed + 1)} disabled={completed >= terms.length}>Next term</Action>
    </div>
    <p aria-live="polite">{current
      ? 'Term ' + completed + ' of ' + terms.length + ' · Column ' + current.column +
        ' · ' + current.value + ' × ' + current.input + ' · Running sum ' + current.subtotal
      : terms.length ? 'Ready to trace ' + terms.length + ' stored terms.' : 'Empty row · Sum 0.'}</p>
    <p>Finished row sum <strong>{total}</strong></p>
  </div>;
}
