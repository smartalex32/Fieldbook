import React, { useState } from 'react';
import { CaseLab, Slider, Segmented } from './CaseLab.jsx';
import { Guards, Age } from '../figures/Readiness.jsx';
import { guardCheck } from './cases.js';
export function GuardLab({ initialAge }) {
  const [minutes, set] = useState(initialAge);
  const [known, mark] = useState(true);
  const [plan, approve] = useState(true);
  const [station, confirm] = useState(true);
  const age = known ? minutes : null;
  const { eligible, ready } = guardCheck(plan, station, age);
  const count = ready.filter(Boolean).length;
  return (
    <CaseLab
      title="Uplink"
      reading={eligible ? 'Eligible' : 'Hold'}
      height={341}
      label={`${count} of 3 checks passed · reception continues`}
      controls={
        <>
          <Segmented
            label="Sample age"
            value={known}
            options={[
              [true, 'Known'],
              [false, 'Unknown'],
            ]}
            onChange={mark}
          />
          {known && <Slider name="Age (min)" min={0} max={10} value={minutes} onChange={set} />}
          <Segmented
            label="Plan"
            value={plan}
            options={[
              [true, 'Approved'],
              [false, 'Missing'],
            ]}
            onChange={approve}
          />
          <Segmented
            label="Station"
            value={station}
            options={[
              [true, 'Ready'],
              [false, 'Unavailable'],
            ]}
            onChange={confirm}
          />
        </>
      }
      note={`${count} of 3 checks passed. ${!known ? 'The sample time is missing.' : minutes > 2 ? 'Age exceeds the limit by ' + (minutes - 2) + ' min.' : 'Age meets the two-minute rule.'}`}
    >
      {width => (
        <>
          <Guards width={width} age={age} plan={plan} station={station} />
          <g transform="translate(0 128)">
            <Age width={width} age={age} />
          </g>
        </>
      )}
    </CaseLab>
  );
}
