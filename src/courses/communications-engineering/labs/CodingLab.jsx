import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { burstTrial } from './coding-model.js';

export default function CodingLab({ initialBurstLength = 1 }) {
  const [startBit, setStartBit] = useState(1);
  const [burstLength, setBurstLength] = useState(initialBurstLength);
  const [interleaved, setInterleaved] = useState(false);
  const { results, transmitted, received } = burstTrial({ startBit, burstLength, interleaved });

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="First flipped bit" min={1} max={14} value={startBit} format={value => 'Bit ' + value} onChange={setStartBit} />
      <Slider name="Burst length" min={0} max={6} value={burstLength} format={value => value + ' bit'} onChange={setBurstLength} />
      <label className="lab-toggle">
        <input type="checkbox" checked={interleaved} onChange={event => setInterleaved(event.target.checked)} />
        Interleave the two codewords
      </label>
    </div>
    <div aria-live="polite">
      <Metrics items={[
        ['Sent bits', transmitted.join('')], ['Received bits', received.join('')],
        ['Flipped channel bits', transmitted.filter((bit, index) => bit !== received[index]).length + ' / ' + transmitted.length],
        ['Word A syndrome', String(results[0].syndrome)], ['Word B syndrome', String(results[1].syndrome)],
        ['Word A recovered payload', results[0].payload.join('')], ['Word B recovered payload', results[1].payload.join('')],
        ['Wrong payload bits', results.reduce((sum, result) => sum + result.payloadErrors, 0) + ' / 8'],
      ]} />
    </div>
    <p className="lab-caption">Payloads 1011 and 0101 are encoded with even-parity Hamming(7,4). The burst flips consecutive transmitted positions and stops at the frame boundary. The decoder applies the single-error rule. The lab can report true payload errors because it knows the sent bits.</p>
  </div>;
}
