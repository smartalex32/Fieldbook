import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { replayCache } from './models.js';

export default function CacheLab() {
  const [ttl, setTtl] = useState(10);
  const [invalidate, setInvalidate] = useState(false);
  const result = replayCache({ ttl, invalidate });

  return <>
    <div className="lab-controls">
      <Slider name="Time to live" min={0} max={10} value={ttl} format={value => `${value} ms`} onChange={setTtl} />
      <label className="lab-control">
        <span><input type="checkbox" checked={invalidate} onChange={event => setInvalidate(event.target.checked)} /> Invalidate on write</span>
      </label>
    </div>
    <Metrics items={[
      ['Hits', result.hits], ['Misses', result.misses],
      ['Stale reads', result.stale], ['Mean latency', `${result.mean.toFixed(2)} ms`],
    ]} />
    <div className="markdown">
      <table>
        <caption>Read sequence after a write at 3 ms</caption>
        <thead><tr><th scope="col">Read (ms)</th><th scope="col">Path</th><th scope="col">Revision</th><th scope="col">Freshness</th></tr></thead>
        <tbody>{result.reads.map(read => <tr key={read.at}>
          <td>{read.at}</td><td>{read.hit ? 'Hit' : 'Miss'}</td><td>{read.revision}</td><td>{read.isStale ? 'Stale' : 'Current'}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p>One key has four lookups and one origin update. Time to live controls expiry at the age boundary. Lookups are applied immediately in time order, and costs of 1 ms per hit and 8 ms per miss are model outputs. The replay excludes overlapping fetches and stampedes.</p>
  </>;
}
