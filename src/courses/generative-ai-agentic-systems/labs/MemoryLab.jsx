import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Select } from './controls.jsx';
import { inferenceMemory } from './models.js';

const mib = bytes => (bytes / 2 ** 20).toLocaleString('en', { maximumFractionDigits: 1 }) + ' MiB';

export default function MemoryLab() {
  const [tokens, setTokens] = useState(4096);
  const [sequences, setSequences] = useState(1);
  const [bits, setBits] = useState('4');
  const { weightBytes, kvBytes, totalBytes, perTokenBytes } = inferenceMemory(tokens, sequences, Number(bits));
  return <>
    <div className="lab-controls">
      <Slider name="Live tokens per sequence" min={0} max={8192} step={512} value={tokens} onChange={setTokens} />
      <Slider name="Simultaneous sequences" min={1} max={8} value={sequences} onChange={setSequences} />
      <Select name="Weight precision" value={bits} onChange={setBits} options={ [['4', '4 bits'], ['8', '8 bits'], ['16', '16 bits']]} />
    </div>
    <Metrics items={[
      ['Ideal weight storage', mib(weightBytes)], ['Key/value cache', mib(kvBytes)],
      ['Modelled subtotal', mib(totalBytes)], ['Cache per token', perTokenBytes / 1024 + ' KiB'],
    ]} />
    <p>Four billion weights, 24 layers, 8 key/value heads, 128 scalars per head and 2 bytes per cached scalar. Excludes shared prefixes, block rounding and runtime overhead.</p>
  </>;
}
