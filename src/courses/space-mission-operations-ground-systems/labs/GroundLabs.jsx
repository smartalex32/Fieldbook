import React, { useState } from 'react';
import { CaseLab, Slider } from './CaseLab.jsx';
import { BufferPlot } from '../figures/Ground.jsx';
import { bufferedMbit } from './cases.js';

export function BufferLab({ initialFailure }) {
  const [failure, set] = useState(initialFailure);
  const held = bufferedMbit(9, failure);
  return (
    <CaseLab
      title="Estimate"
      reading={held + ' Mbit'}
      label={'Storage grows for ' + (9 - failure) + ' minutes'}
      height={240}
      controls={<Slider name="Failure minute" min={0} max={9} value={failure} onChange={set} />}
      note={`The open ring marks the outage. The station stores ${9 - failure} minutes at 1 Mbit/s. Storage is unlimited here and the network stays down until the pass ends.`}
    >
      {width => <BufferPlot width={width} failure={failure} />}
    </CaseLab>
  );
}
