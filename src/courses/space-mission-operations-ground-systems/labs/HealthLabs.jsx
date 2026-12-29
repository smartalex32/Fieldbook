import React, { useState } from 'react';
import { CaseLab, Slider, Segmented } from './CaseLab.jsx';
import { Wait, ModeLimits } from '../figures/Health.jsx';
import { modeCheck } from './cases.js';
export function ModeLab({ initialElapsed }) {
  const [safe, change] = useState(false);
  const [elapsed, set] = useState(initialElapsed);
  const { wait, limit, reading } = modeCheck(safe, elapsed);
  return (
    <CaseLab
      title="Settled check"
      reading={reading}
      height={262}
      label={`Minute ${elapsed} · 27 °C against ${limit} °C · ${reading}`}
      controls={
        <>
          <Segmented
            label="Mode"
            value={safe}
            options={[
              [false, 'Imaging'],
              [true, 'Safe'],
            ]}
            onChange={change}
          />
          <Slider name="Minutes since switch" min={0} max={15} value={elapsed} onChange={set} />
        </>
      }
      note={
        wait
          ? `Wait another ${wait} min before using the ${limit} °C limit.`
          : `The reading is ${Math.abs(27 - limit)} °C ${27 > limit ? 'above' : 'below'} the settled limit.`
      }
    >
      {width => (
        <>
          <Wait width={width} elapsed={elapsed} />
          <g transform="translate(0 150)">
            <ModeLimits safe={safe} width={width} />
          </g>
        </>
      )}
    </CaseLab>
  );
}
