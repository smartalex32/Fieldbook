import React, { useId } from 'react';
import { revealFocusedTable } from '../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../components/scroll-horizontal.js';
import { elapsedLabel, expectedIds } from './content/parkline.js';
import './parkline.css';

export default function EvidenceLedger({ runs }) {
  const hint = useId();
  const caption = useId();
  return <div className="parkline-ledger">
    <p id={hint}>When the table scrolls sideways, use Left and Right to scroll it or Home and End to reach either edge.</p>
    <div className="parkline-table-scroll" tabIndex={0} role="region" aria-label="Parkline observation ledger"
      aria-describedby={hint} onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <p className="parkline-ledger-caption" id={caption}>Dashboard acknowledgement after recorded restoration</p>
      <table aria-labelledby={caption}>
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
