import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { modularTrace } from './models.js';

export default function ModularLab() {
  const [dividend, setDividend] = useState(7);
  const [modulus, setModulus] = useState(26);
  const [exponent, setExponent] = useState(5);
  const result = modularTrace(dividend, modulus, exponent);
  const [x, y] = result.coefficients;

  return <>
    <div className="lab-controls">
      <Slider name="Dividend" min={-12} max={32} value={dividend} onChange={setDividend} />
      <Slider name="Modulus" min={2} max={31} value={modulus} onChange={setModulus} />
      <Slider name="Exponent" min={0} max={12} value={exponent} onChange={setExponent} />
    </div>
    <Metrics items={[
      ['Canonical residue', result.residue],
      ['Greatest common divisor', result.gcd],
      ['Inverse', result.inverse ?? 'None'],
      ['Modular power', result.power],
    ]} />
    <p>Bézout identity: ({x} × {dividend}) + ({y} × {modulus}) = {result.gcd}.</p>
    {result.divisions.length ? <ol aria-label="Euclidean divisions">
      {result.divisions.map(({ a, b, quotient, remainder }) =>
        <li key={a}>{a} = {quotient} × {b} + {remainder}</li>)}
    </ol> : <p>The starting residue is zero, so the GCD is the modulus.</p>}
  </>;
}
