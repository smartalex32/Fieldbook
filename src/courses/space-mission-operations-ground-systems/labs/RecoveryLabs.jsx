import React, { useState } from 'react';
import { CaseLab, Slider, Segmented } from './CaseLab.jsx';
import { Charge, Checks } from '../figures/Recovery.jsx';
import { recoveryHold } from './cases.js';
export function RecoveryLab({ initialCharge }) {
  const [charge, set] = useState(initialCharge);
  const [passes, change] = useState(2);
  const [approved, approve] = useState(true);
  const reason = recoveryHold(charge, passes, approved);
  return (
    <CaseLab
      title="Restart check"
      reading={reason ? 'Hold' : 'Eligible'}
      height={270}
      label={`${charge}% charge · ${passes} good passes · ${approved ? 'approved' : 'approval missing'}`}
      controls={
        <>
          <Slider name="Charge (%)" min={70} max={90} value={charge} onChange={set} />
          <Slider name="Consecutive passes in range" min={0} max={2} value={passes} onChange={change} />
          <Segmented
            label="Approval"
            value={approved}
            options={[
              [true, 'Granted'],
              [false, 'Missing'],
            ]}
            onChange={approve}
          />
        </>
      }
      note={
        reason ? 'Still needed · ' + reason.join(', ') + '.' : 'All three conditions hold for a limited check.'
      }
    >
      {width => (
        <>
          <Charge width={width} value={charge} />
          <g transform="translate(0 140)">
            <Checks width={width} passes={passes} approved={approved} />
          </g>
        </>
      )}
    </CaseLab>
  );
}
