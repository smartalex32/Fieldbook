import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Layer } from '../figures/applications.jsx';
import { Timetable } from '../figures/groups.jsx';
import { connection, messages } from './cases.js';
import { Experiment } from './DecisionLabs.jsx';

export function TransferLab() {
  const [transfer, setTransfer] = useState(4);
  const { ready, boards, spare } = connection(transfer);
  return (
    <Experiment
      title="Bus to train"
      status={boards ? 'Can board' : 'Missed train'}
      height={260}
      controls={<Slider name="Time to change platforms (min)" value={transfer} min={0} max={10} onChange={setTransfer} />}
      items={[
        ['Ready at minute', ready],
        [spare >= 0 ? 'Minutes to spare' : 'Minutes late', Math.abs(spare)],
      ]}
      finding={
        'You reach the platform at minute ' +
        ready +
        (spare === 0 ? ', exactly as the train leaves. You can board.' : boards ? ', before departure.' : ', after departure.')
      }
      note="Both times use the same clock. The bus arrives at minute 12. The train leaves at 18. Waiting is allowed, and arrival at 18 counts."
    >
      <Timetable transfer={transfer} />
    </Experiment>
  );
}

export function MessageLab() {
  const [end, setEnd] = useState(4);
  const { output } = messages(end);
  return (
    <Experiment
      title="One layer"
      status="A to B, C to B"
      height={306}
      controls={<Slider name="Reading at C" value={end} min={0} max={8} onChange={setEnd} />}
      items={[
        ['B after scaling', output[1].toFixed(3)],
        ['Plain mean at B', ((end + 2) / 3).toFixed(3)],
      ]}
      finding={'B receives ' + output[1].toFixed(3) + ' in total. The bars show the three outputs. Changing C leaves A at 1 because C is two links away.'}
      note="Arrows show incoming messages to B. Each relay also includes itself once. Divide each reading by the square root of the product of both input counts. Add the results and replace any negative sum by zero. No weights are trained."
    >
      <Layer end={end} compare />
    </Experiment>
  );
}
