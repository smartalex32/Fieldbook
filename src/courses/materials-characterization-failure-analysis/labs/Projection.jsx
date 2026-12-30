import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, PlotStage, Schematic } from './LabParts.jsx';
import { projection } from './models.js';
import { line, label, grey } from '../figures/parts.jsx';
import { projectionView } from '../figures/inspection.jsx';

export default function Projection({ angle }) {
  const [degrees, set] = useState(angle);
  const { along, spacing } = projection(degrees);
  return (
    <Lab
      controls={
        <Slider
          name="View angle"
          value={degrees}
          min={0}
          max={60}
          step={1}
          onChange={set}
          format={(v) => v + '°'}
        />
      }
      metrics={[
        ['Projected separation', spacing.toFixed(2) + ' mm'],
        ['Physical separation', '10 mm'],
      ]}
      status={
        degrees
          ? 'The points stay fixed. Their projections move apart along the detector as the angle increases.'
          : 'The two centres fall on a single ray. Both project to the same band.'
      }
      headers={['View angle (°)', 'Projected spacing (mm)']}
      rows={[...new Set([0, 30, 60, degrees])]
        .sort((a, b) => a - b)
        .map((v) => [v, projection(v).spacing.toFixed(3)])}
      interpretation="The circle and square are point centres. Follow the solid and dashed rays to the detector. The two short marks on it give the projected positions. The ideal spacing is 10 mm times the sine of the view angle."
    >
      <PlotStage formula="Parallel rays" status={spacing.toFixed(2) + ' mm apart'}>
        <Schematic
          width={400}
          height={333}
          label={
            'Two points 10 mm apart projected at ' +
            degrees +
            ' degrees. Separation on the detector ' +
            spacing.toFixed(2) +
            ' mm.'
          }
        >
          {projectionView(degrees, 200, 166, 1.17)}
          {line(
            `M${200 + 1.17 * (10.4 * along + 6 * spacing)} ${166 + 1.17 * (10.4 * spacing - 6 * along)}L366 52V35`,
            grey,
            1.5,
          )}
          {label(350, 24, 'Detector')}
        </Schematic>
      </PlotStage>
    </Lab>
  );
}
