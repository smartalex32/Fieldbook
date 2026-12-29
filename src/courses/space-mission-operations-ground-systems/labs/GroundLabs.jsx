import React, { useState } from 'react';
import { CaseLab, Slider } from './CaseLab.jsx';
import { BufferPlot } from '../figures/Ground.jsx';
import { bufferedMbit } from './cases.js';

export function BufferLab({ initialFailure }) {
  const [failure, set] = useState(initialFailure);
  const duration = 9 - failure + (failure === 8 ? ' minute' : ' minutes');
  const held = bufferedMbit(9, failure);
  return (
    <CaseLab
      title="Estimate"
      reading={held + ' Mbit'}
      label={'Storage grows for ' + duration}
      height={240}
      controls={<Slider name="Failure minute" min={0} max={9} value={failure} onChange={set} />}
      note={`The open ring marks the outage. The station stores ${duration} at 1 Mbit/s. Storage is unlimited here and the network stays down until the pass ends.`}
    >
      {width => <BufferPlot width={width} failure={failure} />}
    </CaseLab>
  );
}
