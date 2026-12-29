import React, { useState } from 'react';
import { Margin } from '../figures/avionics.jsx';
import { linkMargin } from './experiments.js';
import { Slider, format } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function BitRate() {
  const [rate, set] = useState(100);
  const margin = linkMargin(rate);
  return (
    <Experiment
      title="Radio link margin"
      height={254}
      status={margin.toFixed(2) + ' dB'}
      controls={<Slider name="Bit rate" min={25} max={200} step={1} value={rate} onChange={set} format={format('Mbit/s')} />}
      scope="The receiver needs 4 dB. The dashed line marks zero spare margin."
      assumptions="The radio, path and receiver stay fixed. The carrier power relative to noise per hertz is 85.86 dB-Hz."
      metrics={[
        ['Bit energy relative to noise', (margin + 4).toFixed(2) + ' dB'],
        ['Requirement', margin >= 0 ? 'Met' : 'Below 4 dB'],
      ]}
      headers={['Rate (Mbit/s)', 'Margin (dB)']}
      rows={Array.from(new Set([25, 50, 100, rate, 200]))
        .sort((a, b) => a - b)
        .map(t => [t, linkMargin(t).toFixed(2)])}
    >
      <Margin graph rate={rate} />
    </Experiment>
  );
}
