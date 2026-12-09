import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { decodeReferences, exactRepresentations, sampleSignals, signalTransform, symbolSequences } from './representations.js';
import './compression-labs.css';

const primary = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';

export function ExactCodingLab() {
  const [name, setName] = useState('Long runs');
  const sequence = symbolSequences[name];
  const result = exactRepresentations(sequence);
  return <div className="compression-lab">
    <label className="lab-control">Input sequence
      <select value={name} onChange={event => setName(event.target.value)}>
        {Object.keys(symbolSequences).map(key => <option key={key}>{key}</option>)}
      </select>
    </label>
    <p><strong>Input</strong> <code>{sequence}</code></p>
    <Metrics items={[
      ['Raw', `${result.rawBits} bits`], ['Run pairs', `${result.runBits} bits`],
      ['Prefix payload', `${result.prefixBits.length} bits`], ['Back-reference payload', `${result.referenceBits} bits`],
    ]} />
    <details>
      <summary>Read the encoded messages</summary>
      <p><strong>Run pairs</strong> <code>{result.runs.map(({ symbol, count }) => `${symbol}×${count}`).join(' ')}</code></p>
      <p><strong>Prefix bits</strong> <code>{result.prefixBits}</code></p>
      <p><strong>Literals and copies (distance, length)</strong> <code>{result.tokens.map(token => token.literal ?? `(${token.distance}, ${token.length})`).join(' ')}</code></p>
      <p><strong>Decoded back-references</strong> <code>{decodeReferences(result.tokens)}</code></p>
    </details>
    <p>Run pairs use 16 bits. Prefix counts assume the shared codebook A=0, B=10, C=110, D=111. Each dictionary token uses a one-bit flag and eight payload bits for a literal or two four-bit fields. Model descriptions, lengths and byte padding are excluded.</p>
  </div>;
}

const positions = [0, 1, 2, 3, 4, 5, 6, 7];

export function TransformLab() {
  const [signal, setSignal] = useState('Edge');
  const [kind, setKind] = useState('Cosine transform');
  const [retained, setRetained] = useState(2);
  const input = sampleSignals[signal];
  const result = signalTransform(input, kind, retained);
  const alternatives = ['Cosine transform', 'Haar wavelet'].map(transform =>
    positions.map(index => 100 * signalTransform(input, transform, index + 1).energyShare),
  );
  return <div className="compression-lab">
    <div className="compression-controls">
      <label className="lab-control">Synthetic signal
        <select value={signal} onChange={event => setSignal(event.target.value)}>
          {Object.keys(sampleSignals).map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="lab-control">Transform for reconstruction
        <select value={kind} onChange={event => setKind(event.target.value)}>
          <option>Cosine transform</option><option>Haar wavelet</option>
        </select>
      </label>
      <Slider name="Retained coefficients" min={1} max={8} value={retained} onChange={setRetained} />
    </div>
    <Metrics items={[
      ['Energy retained', `${(result.energyShare * 100).toFixed(2)}%`],
      ['Root mean square error', `${result.rmse.toFixed(3)} levels`],
    ]} />
    <Legend items={[['Cosine (solid)', primary], ['Haar (dashed)', secondary]]} />
    <Axes responsive label="Energy retained at each coefficient count for cosine and Haar transforms"
      xLabel="Retained coefficients" yLabel="Energy (%)" xDomain={[1, 8]} yDomain={[0, 100]}
      xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 25, 50, 75, 100]}>
      {(x, y, top, bottom) => <>
        <line x1={x(retained)} x2={x(retained)} y1={top} y2={bottom} stroke="var(--muted)" strokeDasharray="2 4" />
        {alternatives.map((values, i) => <polyline key={i} fill="none" stroke={i ? secondary : primary}
          strokeDasharray={i ? '6 4' : undefined} strokeWidth="2"
          points={values.map((value, index) => `${x(index + 1)},${y(value)}`).join(' ')} />)}
      </>}
    </Axes>
    <details>
      <summary>Inspect coefficients and samples</summary>
      <div className="compression-table">
        <table><caption>Selected transform and its inverse</caption>
          <thead><tr><th scope="col">Index</th><th scope="col">Input</th><th scope="col">Coefficient</th><th scope="col">Decoded</th></tr></thead>
          <tbody>{positions.map(i => <tr key={i}><th scope="row">{i}</th><td>{input[i]}</td>
            <td>{result.coefficients[i].toFixed(2)}</td><td>{result.reconstructed[i].toFixed(2)}</td></tr>)}</tbody>
        </table>
        <table><caption>Energy retained (%)</caption>
          <thead><tr><th scope="col">Count</th><th scope="col">Cosine</th><th scope="col">Haar</th></tr></thead>
          <tbody>{positions.map(i => <tr key={i}><th scope="row">{i + 1}</th><td>{alternatives[0][i].toFixed(2)}</td>
            <td>{alternatives[1][i].toFixed(2)}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
    <p>Every input has eight samples. Cosine coefficients are ordered low to high frequency and Haar coefficients coarse to fine. Discarded coefficients are set to zero. This experiment measures compaction and reconstruction before any byte coding.</p>
  </div>;
}
