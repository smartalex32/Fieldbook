import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { caesarShift } from './models.js';

const plaintext = 'SENSOR';

export default function CaesarLab() {
  const [shift, setShift] = useState(3);
  const ciphertext = caesarShift(plaintext, shift);

  return <>
    <div className="lab-controls">
      <Slider name="Shift" min={0} max={25} value={shift} onChange={setShift} />
    </div>
    <Metrics items={[
      ['Plaintext', plaintext],
      ['Shifted text', ciphertext],
      ['Recovered text', caesarShift(ciphertext, -shift)],
      ['Z maps to', caesarShift('Z', shift)],
    ]} />
    <p>Look for repeated letters. Both occurrences of S still map to the same letter after every shift.</p>
  </>;
}
