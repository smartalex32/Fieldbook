import React, { useEffect, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Action, Select } from './Controls.jsx';
import { cacheTrace } from './models.js';
import './hpc-labs.css';

export default function CacheLab() {
  const [traversal, setTraversal] = useState('row');
  const [lines, setLines] = useState(4);
  const [mapping, setMapping] = useState('lru');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const trace = cacheTrace(traversal, lines, mapping);
  const current = trace[step - 1];
  const visited = new Set(trace.slice(0, step).map(access => access.address));
  const slots = current?.slots ?? Array(lines).fill(null);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (step === 63) setPlaying(false);
    }, 170);
    return () => clearTimeout(timer);
  }, [playing, step]);

  function seek(value) {
    setPlaying(false);
    setStep(value);
  }

  return <div className="hpc-lab">
    <p>Read a cold, aligned 8 × 8 row-major array. Each line holds four elements. Demand accesses have no prefetches or write traffic.</p>
    <div className="lab-controls">
      <Select name="Traversal" value={traversal} onChange={value => { setTraversal(value); seek(0); }}
        options={[[ 'row', 'Row-major' ], [ 'column', 'Column-major' ], [ 'tile', 'Tiled 4 × 4' ]]} />
      <Select name="Cache mapping" value={mapping} onChange={value => { setMapping(value); seek(0); }}
        options={[[ 'lru', 'Fully associative · least recently used' ], [ 'direct', 'Direct-mapped' ]]} />
    </div>
    <Slider name="Cache capacity (lines)" value={lines} min={1} max={8} onChange={value => { setLines(value); seek(0); }} />
    <Slider name="Accesses completed" value={step} min={0} max={64} onChange={seek} />
    <div className="hpc-actions">
      <Action onClick={() => {
        if (playing) setPlaying(false);
        else { if (step === 64) setStep(0); setPlaying(true); }
      }}>{playing ? 'Pause trace' : 'Play trace'}</Action>
      <Action disabled={step >= 64} onClick={() => seek(step + 1)}>Next access</Action>
      <Action onClick={() => seek(64)}>Jump to end</Action>
    </div>
    <div role="img" aria-label="Access grid. A dot marks visited cells, and a crosshair marks the current cell."
      className="hpc-matrix">
      {Array.from({ length: 64 }, (_, address) =>
        <span key={address} className={address === current?.address ? 'hpc-active' : undefined}>
          {address === current?.address ? '+' : visited.has(address) ? '•' : '·'}
        </span>)}
    </div>
    <p>{current ? 'Current cell (' + Math.floor(current.address / 8) + ', ' + current.address % 8 +
      ') · Line ' + current.line + ' · ' + (current.hit ? 'Hit' : 'Miss') +
      (current.evicted !== null ? ' · Evicted line ' + current.evicted : '') : 'Cold cache · No accesses yet'}</p>
    <p>Line by slot [{slots.map(line => line ?? 'empty').join(', ')}]</p>
    <Metrics items={[
      ['Hits', current?.hits ?? 0], ['Misses', current?.misses ?? 0],
      ['Hit rate', step ? (100 * current.hits / step).toFixed(1) + '%' : '—'],
    ]} />
  </div>;
}
