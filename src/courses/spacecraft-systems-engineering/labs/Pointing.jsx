import React, { useState } from 'react';
import { StagePair } from '../../../components/lab/LabBench.jsx';
import { AimTriangle, LakeFootprint } from '../figures/lake.jsx';
import { Lab, PlotStage, Schematic, Slider } from './LabParts.jsx';
import { pointingOffset } from './mission.js';

export default function Pointing() {
  const [angle, setAngle] = useState(0.006);
  const offset = pointingOffset(angle);
  const shift = offset.metres.toFixed(1) + ' m';
  const pixels = offset.pixels.toFixed(2);
  const separation = offset.pixels === 0 ? 'The two centres coincide.'
    : offset.pixels < 1 ? 'The estimated square still overlaps the true one.'
      : 'The estimated square has moved clear of the true one.';
  return <Lab scope={separation}
    controls={<Slider name="Angle error" min={0} max={0.012} step={0.001} value={angle} onChange={setAngle}
      format={value => value.toFixed(3) + '°'} />}
    metrics={[['Map shift', shift], ['Shift in pixels', pixels], ['Pixel width', '60 m']]}
    assumptions="The true view stays vertical over flat ground. The angle is enlarged to show the error. Both views use the same fixed sideways scale."
    headers={['Angle error', 'Shift (m)', 'Pixels']}
    rows={[...new Set([0, 0.003, 0.006, 0.012, angle])].sort((a, b) => a - b).map(value => {
      const point = pointingOffset(value);
      return [value.toFixed(3) + '°', point.metres.toFixed(2), point.pixels.toFixed(3)];
    })}>
    <StagePair>
      <PlotStage formula="Side view" status={shift + ' shift'} statusLive>
        <Schematic width={400} height={276} label={`At 550 km, an angle error of ${angle} degrees shifts the estimated location by ${shift}.`}>
          <AimTriangle angleDeg={angle} offset={offset} />
        </Schematic>
      </PlotStage>
      <PlotStage formula="Lake map" status={pixels + ' pixels'}>
        <Schematic width={400} height={276} label={`The estimated centre lies ${pixels} pixels to the right of the true centre. ${separation}`}>
          <LakeFootprint offset={offset} />
        </Schematic>
      </PlotStage>
    </StagePair>
  </Lab>;
}
