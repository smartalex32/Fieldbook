import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { toyAgreement } from './models.js';

export default function AgreementLab() {
  const [alice, setAlice] = useState(6);
  const [bob, setBob] = useState(15);
  const result = toyAgreement(alice, bob);

  return <>
    <p>Public toy parameters are p = 23 and g = 5.</p>
    <div className="lab-controls">
      <Slider name="Alice’s exponent" min={1} max={21} value={alice} onChange={setAlice} />
      <Slider name="Bob’s exponent" min={1} max={21} value={bob} onChange={setBob} />
    </div>
    <Metrics items={[
      ['Alice’s public value', result.alicePublic],
      ['Bob’s public value', result.bobPublic],
      ['Alice’s shared residue', result.aliceShared],
      ['Bob’s shared residue', result.bobShared],
    ]} />
    <p>Alice raises Bob’s public value to her exponent. Bob raises Alice’s public value to his exponent. Each calculation takes the residue modulo 23.</p>
  </>;
}
