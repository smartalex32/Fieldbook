import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, PlotStage, Schematic } from './LabParts.jsx';
import { filmBand } from './models.js';
import { uncertainty } from '../figures/evidence.jsx';

export default function Uncertainty({ calibration }) {
  const [value, set] = useState(calibration);
  const state = filmBand(value);
  const { reading, combined, low, high } = state;
  return (
    <Lab
      controls={
        <Slider
          name="Calibration contribution"
          value={value}
          min={0}
          max={0.2}
          step={0.01}
          onChange={set}
          format={(v) => v.toFixed(2) + ' µm'}
        />
      }
      metrics={[
        ['Combined uncertainty', combined.toFixed(3) + ' µm'],
        ['Lower edge', low.toFixed(3) + ' µm'],
        ['Upper edge', high.toFixed(3) + ' µm'],
      ]}
      headers={['Contribution', 'Standard uncertainty (µm)']}
      rows={[
        ['Reading', reading],
        ['Calibration', value.toFixed(2)],
        ['Combined', combined.toFixed(4)],
      ]}
      status={
        value
          ? 'The band widens as calibration uncertainty grows. The corrected thickness stays at 4.18 µm.'
          : 'The reading alone still contributes 0.12 µm.'
      }
      interpretation="The diagonal gives the half-width. The lower axis shows thickness. The centre stays fixed and each edge sits one diagonal length away."
    >
      <PlotStage formula="F-03 · Film thickness" status={'±' + combined.toFixed(3) + ' µm'}>
        <Schematic
          width={400}
          height={304}
          label={
            'Reading 0.12 µm and calibration ' +
            value +
            ' µm give a band from ' +
            low.toFixed(3) +
            ' to ' +
            high.toFixed(3) +
            ' µm.'
          }
        >
          {uncertainty(state)}
        </Schematic>
      </PlotStage>
    </Lab>
  );
}
