import React, { useState } from 'react';
import { PanelTilt } from '../figures/power.jsx';
import { panelOutput } from './experiments.js';
import { Slider, format } from './LabParts.jsx';
import Experiment from './Experiment.jsx';

export default function Tilt() {
  const [angle, set] = useState(0);
  const { areaM2, eolPerArea } = panelOutput(angle);
  const area = Number.isFinite(areaM2) ? areaM2.toFixed(3) + ' m²' : 'No finite area';
  return (
    <Experiment
      title="Required panel area"
      height={354}
      status={area}
      controls={<Slider name="Angle from face-on" min={0} max={90} step={1} value={angle} onChange={set} format={format('°')} />}
      scope="The arrows show sunlight and the dashed line perpendicular to the panel shows where it faces."
      assumptions="The array must supply 106.46 W after five years. Temperature stays fixed. An edge-on panel catches no direct light."
      metrics={[
        ['Power per square metre', eolPerArea.toFixed(2) + ' W/m²'],
        ['Panel area', area],
      ]}
      headers={['Tilt', 'Projected fraction', 'Area']}
      rows={Array.from(new Set([0, angle, 60, 90]))
        .sort((a, b) => a - b)
        .map(t => [
          t + '°',
          Math.cos((t * Math.PI) / 180).toFixed(3),
          t === 90 ? 'No finite area' : panelOutput(t).areaM2.toFixed(3) + ' m²',
        ])}
    >
      <PanelTilt angle={angle} />
    </Experiment>
  );
}
