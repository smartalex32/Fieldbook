import React, { useState } from 'react';
import { color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { alertOutcomes } from './models.js';

const rate = value => value + '%';
const count = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });

export default function AlertLab() {
  const [prevalence, setPrevalence] = useState(2);
  const { trueAlerts, falseAlerts, posterior } = alertOutcomes(prevalence / 100, 0.9, 0.05);
  const faultShare = rate((posterior * 100).toFixed(1));
  const trueWidth = 320 * posterior;
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Fault prevalence (%)" value={prevalence} min={0} max={100} format={rate} onChange={setPrevalence} />
    </div>
    <Metrics items={[
      ['True alerts per 10,000', count.format(trueAlerts)],
      ['False alerts per 10,000', count.format(falseAlerts)],
      ['Fault probability given alert', faultShare],
    ]} />
    <svg viewBox="0 0 320 16" role="img" aria-label={faultShare + ' of expected alerts indicate a fault'} width="100%">
      <rect width={trueWidth} height="16" fill={color.lime} />
      <rect x={trueWidth} width={320 - trueWidth} height="16" fill={color.teal} />
    </svg>
    <Legend items={[['True alerts', color.lime], ['False alerts', color.teal]]} />
    <p className="lab-caption">A fault triggers an alert 90% of the time, and a healthy check triggers one 5% of the time. These probabilities stay fixed as prevalence changes. The counts are expected values over 10,000 checks divided into faulty and healthy states.</p>
  </div>;
}
