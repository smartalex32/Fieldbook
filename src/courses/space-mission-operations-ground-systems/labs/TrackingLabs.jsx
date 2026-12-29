import React, { useState } from 'react';
import { CaseLab, Slider, Segmented } from './CaseLab.jsx';
import { Calibration } from '../figures/Tracking.jsx';
import { temperature } from './cases.js';

export function CalibrationLab({ initialCount }) {
  const [count, set] = useState(initialCount);
  const [valid, mark] = useState(true);
  const value = temperature(count, valid);
  const reading = valid ? value.toFixed(2) + ' °C' : 'Unknown';
  return (
    <CaseLab
      title="Reading"
      reading={reading}
      label={`Count ${count} · ${reading}`}
      height={245}
      controls={
        <>
          <Slider name="Count" min={0} max={4095} value={count} onChange={set} />
          <Segmented
            label="Quality"
            value={valid}
            options={[
              [true, 'Valid'],
              [false, 'Invalid'],
            ]}
            onChange={mark}
          />
        </>
      }
      note={
        valid
          ? 'The dot marks the observation using this sensor’s calibration. Each step adds 0.02 °C.'
          : 'The ring marks the raw count. The conversion line still describes the sensor, but the reading failed its check.'
      }
    >
      {width => <Calibration width={width} count={count} valid={valid} />}
    </CaseLab>
  );
}
