import React, { useState } from 'react';
import { CaseLab, Slider } from './CaseLab.jsx';
import { Strip } from '../figures/Fleet.jsx';
import { riverSurvey } from './cases.js';
export function RiverLab({ initialMinutes }) {
  const [minutes, set] = useState(initialMinutes);
  const { data, covered, reading } = riverSurvey(minutes);
  return (
    <CaseLab
      title="River strip"
      reading={reading}
      height={336}
      label={`${minutes} min · ${data} Gbit · ${covered} of 4 priority minutes`}
      controls={<Slider name="Recording time (min)" min={1} max={6} value={minutes} onChange={set} />}
      note={`${covered} of 4 priority minutes recorded. ${data > 24 ? data - 24 + ' Gbit over the allowance.' : data === 24 ? 'No capacity left.' : 24 - data + ' Gbit spare.'} ${minutes < 6 ? 'Hatching marks omitted ground.' : 'The whole strip is recorded.'}`}
    >
      {width => <Strip width={width} minutes={minutes} />}
    </CaseLab>
  );
}
