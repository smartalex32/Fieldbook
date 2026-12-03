import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { accessMemory, effectiveAccessTime, initialMemory, parseAddress } from './memoryModel.js';
import './labs.css';

const hex = (value, width = 1) => value.toString(16).toUpperCase().padStart(width, '0');
const flag = value => value ? 'Yes' : 'No';

export default function MemoryLab({ forked = false }) {
  const [memory, setMemory] = useState(() => initialMemory(forked));
  const [address, setAddress] = useState(forked ? '3ABC' : '1024');
  const [hitPercent, setHitPercent] = useState(95);
  const [levels, setLevels] = useState(1);
  const last = memory.last;
  const run = write => setMemory(previous => accessMemory(previous, parseAddress(address), write));

  return (
    <div className="os-lab">
      <label className="os-toggle">
        <input type="checkbox" checked={memory.forked} onChange={event => setMemory(initialMemory(event.target.checked))} />
        Start a fresh fork copy-on-write scenario
      </label>
      <label className="os-field">Virtual address (hex)
        <input value={address} onChange={event => setAddress(event.target.value)} placeholder="0000–FFFF" spellCheck={false} />
      </label>
      <div className="os-actions">
        <button className="button" type="button" onClick={() => run(false)}>Read</button>
        <button className="button" type="button" onClick={() => run(true)}>Write</button>
      </div>
      <p role="status">{last?.error ?? (last
        ? `Page 0x${hex(last.vpn)} | offset 0x${hex(last.offset, 3)} → physical 0x${hex(last.physical, 4)}. TLB lookup ${last.hit ? 'hit' : 'miss'}. Fault: ${last.fault}.`
        : 'The top hex digit selects a page. The last three digits give the offset in its 4 KiB frame.')}</p>
      <Metrics items={[
        ['TLB hits / translations', `${memory.hits} / ${memory.accesses}`],
        ['Cached pages, most recent first', memory.tlb.length ? memory.tlb.map(page => '0x' + hex(page)).join(', ') : 'Empty'],
      ]} />
      <table className="os-table">
        <caption>{memory.forked ? 'Child page table and parent frames' : 'Page table and mapped frames'}</caption>
        <thead><tr><th scope="col">Page</th><th scope="col">Frame</th><th scope="col">Valid</th><th scope="col">Dirty</th><th scope="col">CoW</th>{memory.forked && <th scope="col">Parent</th>}</tr></thead>
        <tbody>{memory.pages.map(({ frame, dirty, cow, kind }, page) => (
          <tr key={page}>
            <th scope="row">{page}</th>
            <td>{frame ?? kind}</td>
            <td>{flag(frame !== null)}</td>
            <td>{flag(dirty)}</td>
            <td>{flag(cow)}</td>
            {memory.forked && <td>{memory.parent[page] ?? '—'}</td>}
          </tr>
        ))}</tbody>
      </table>
      <h3>Estimated access time without faults</h3>
      <Slider name="Assumed TLB hit rate (%)" value={hitPercent} min={0} max={100} onChange={setHitPercent} />
      <Slider name="Walk depth (levels)" value={levels} min={1} max={5} onChange={setLevels} />
      <Metrics items={[[ 'Serial effective access time', `${effectiveAccessTime(hitPercent / 100, levels).toFixed(1)} ns` ]]} />
      <p>The estimate assumes 1 ns for the lookup and 100 ns per memory access. It uses the chosen hit rate, independent of the trace above. The simulated table has one level, and each of four translation lookaside buffer (TLB) entries can hold any page. A cached translation can still trigger a copy-on-write protection fault.</p>
    </div>
  );
}
