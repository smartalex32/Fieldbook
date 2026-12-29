import React, { useState } from 'react';
import { CaseLab, Slider } from './CaseLab.jsx';
import { Deliveries } from '../figures/Mission.jsx';
import { deliveryBatch } from './cases.js';

export function Timely({ initialLate }) {
  const [late, set] = useState(initialLate);
  const batch = deliveryBatch(late);
  return (
    <CaseLab
      title="On time"
      reading={batch.percentage + '%'}
      label={batch.timely + ' of ten maps delivered by the deadline'}
      height={274}
      controls={<Slider name="Late maps" min={0} max={10} value={late} onChange={set} />}
      note={`Decision for this batch. ${batch.timely} of 10 meet the six-hour deadline. That ${batch.timely >= 9 ? 'meets' : 'misses'} the 90% target. Each map takes either five or ten hours.`}
    >
      {width => <Deliveries width={width} batch={batch} />}
    </CaseLab>
  );
}
