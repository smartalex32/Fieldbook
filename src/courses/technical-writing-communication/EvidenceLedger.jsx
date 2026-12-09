import React, { useId } from 'react';
import { elapsedLabel, expectedIds } from './content/parkline.js';
import './parkline.css';

function scrollLedger(event) {
  const region = event.currentTarget;
  if (event.target !== region || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const limit = region.scrollWidth - region.clientWidth;
  if (limit <= 0) return;

  const step = region.clientWidth / 2;
  const positions = {
    ArrowLeft: region.scrollLeft - step,
    ArrowRight: region.scrollLeft + step,
    Home: 0,
    End: limit,
  };
  if (!Object.hasOwn(positions, event.key)) return;

  event.preventDefault();
  region.scrollLeft = positions[event.key];
}

export default function EvidenceLedger({ runs }) {
  const hint = useId();
  return <div className="parkline-ledger">
    <p id={hint}>When the table scrolls sideways, use Left and Right to scroll it or Home and End to reach either edge.</p>
    <div className="parkline-table-scroll" tabIndex={0} role="region" aria-label="Parkline observation ledger"
      aria-describedby={hint} onKeyDown={scrollLedger}>
      <table>
        <caption>Dashboard acknowledgement after recorded restoration</caption>
        <thead>
          <tr>
            <th scope="col">Run</th>
            <th scope="col">Load</th>
            {expectedIds.map(id => <th scope="col" key={id}>ID {id}</th>)}
          </tr>
        </thead>
        <tbody>
          {runs.map(run => <tr key={run.id}>
            <th scope="row">{run.id}<br />{run.label}</th>
            <td>{run.load}</td>
            {run.elapsed.map((value, index) => <td key={expectedIds[index]}>{elapsedLabel(value)}</td>)}
          </tr>)}
        </tbody>
      </table>
    </div>
  </div>;
}
