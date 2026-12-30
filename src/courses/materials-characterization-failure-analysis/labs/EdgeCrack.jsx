import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, PlotStage, DualStage, Schematic } from './LabParts.jsx';
import { openingValue } from './models.js';
import { plateCrack, openingCurve, toughness } from '../figures/mechanical.jsx';

export default function EdgeCrack({ length, stress }) {
  const [a, setLength] = useState(length);
  const [load, setLoad] = useState(stress);
  const value = openingValue(a, load);
  const result = value.toFixed(2) + ' MPa√m';
  return (
    <Lab
      controls={
        <>
          <Slider
            name="Edge crack length"
            min={0.5}
            max={8}
            step={0.5}
            value={a}
            onChange={setLength}
            format={(v) => v.toFixed(1) + ' mm'}
          />
          <Slider
            name="Remote stress"
            min={40}
            max={160}
            step={5}
            value={load}
            onChange={setLoad}
            format={(v) => v + ' MPa'}
          />
        </>
      }
      metrics={[
        ['Stress intensity', result],
        ['Assumed toughness', toughness + ' MPa√m'],
        ['Remaining gap', value >= toughness ? 'None · toughness reached' : (toughness - value).toFixed(2) + ' MPa√m'],
      ]}
      headers={['Edge length (mm)', 'Stress intensity (MPa√m)']}
      rows={[...new Set([0.5, 1, 2, 4, 8, a])]
        .sort((x, y) => x - y)
        .map((v) => [v, openingValue(v, load).toFixed(4)])}
      status={
        value >= toughness ? 'At or above toughness. The crack is expected to run.' : 'At ' +
        load +
        ' MPa, this crack gives ' +
        Math.sqrt(a / 2).toFixed(2) +
        ' times the value for a 2 mm crack.'
      }
      interpretation="The marker follows the edge crack. The dashed line marks the assumed toughness for a matching test. Reaching it predicts sudden crack growth in this model. Other failure modes and repeated loading need separate checks."
    >
      <DualStage>
        <PlotStage formula="Wide plate · opening load" status={a.toFixed(1) + ' mm'}>
          <Schematic
            width={400}
            height={240}
            label={
              'An edge crack ' + a + ' mm long under ' + load + ' MPa of tension, with the opening enlarged.'
            }
          >
            {plateCrack(a, load)}
          </Schematic>
        </PlotStage>
        <PlotStage formula="Stress intensity" status={result}>
          <Schematic
            width={400}
            height={241}
            label={
              'Stress intensity rises with the square root of length. The current value is ' +
              result +
              ' against 25 MPa√m.'
            }
          >
            {openingCurve(a, load)}
          </Schematic>
        </PlotStage>
      </DualStage>
    </Lab>
  );
}
