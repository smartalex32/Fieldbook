import React, { useState } from 'react';
import { Segmented } from '../../../components/lab/LabBench.jsx';
import { Mask } from '../figures/receiving.jsx';
import { visibility } from './observations.js';
import Experiment from './Experiment.jsx';
import { signed, Slider } from './views.jsx';

export default function MaskLab({ bearing, elevation }) {
  const [direction, setDirection] = useState(bearing);
  const [angle, setAngle] = useState(elevation);
  const { cutoff, margin, visible } = visibility(direction, angle);
  return (
    <Experiment
      title="Elevation minus cutoff"
      status={signed(margin) + '°'}
      height={264}
      description={'The solid ray is at ' + angle + '°. The dashed cutoff is ' + cutoff + '°.'}
      controls={
        <>
          <Segmented
            label="Bearing"
            options={[
              [90, 'East'],
              [270, 'West'],
            ]}
            value={direction}
            onChange={setDirection}
          />
          <Slider name="Elevation" value={angle} onChange={setAngle} min={0} max={90} format={(v) => v + '°'} />
        </>
      }
      result={
        margin === 0
          ? 'The ray meets the cutoff exactly, so the receiver keeps the reading.'
          : visible
            ? 'The ray clears the dashed limit.'
            : 'The ray falls below the dashed limit.'
      }
      items={[
        ['Cutoff', cutoff + '°'],
        ['Margin', signed(margin) + '°'],
        ['Reading', visible ? 'Keep' : 'Reject'],
      ]}
    >
      <Mask bearing={direction} elevation={angle} />
    </Experiment>
  );
}
