import React, { useState } from 'react';
import { Arrow, c, Dot, Mark } from '../figures/parts.jsx';
import { Graph } from '../figures/plots.jsx';
import { Loss } from '../figures/Materials.jsx';
import { layerField, massPercent } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function LayerCharge() {
  const [seconds, set] = useState(2660);
  const field = layerField(seconds) / 1000;
  return (
    <Experiment
      title="Field inside the layer"
      reading={field.toFixed(1) + ' kV/m'}
      controls={
        <Slider
          name="Charging time"
          value={seconds}
          min={0}
          max={7980}
          step={133}
          format={v => v + ' s'}
          onChange={set}
        />
      }
      caption="The arrow shows field strength on a fixed scale. Each 2660 seconds closes about 63% of the remaining gap to 100 kV/m. This uniform layer has a constant incoming current and no breakdown."
    >
      <Drawing height={277} maxWidth={530} label={field.toFixed(1) + ' kilovolts per metre'}>
        {width => (
          <>
            <Graph
              width={width}
              x={[0, 2660, 5320, 7980]}
              y={[0, 50, 100]}
              top="Field (kV/m)"
              bottom="Time (s)"
              line={v => layerField(v) / 1000}
              at={[seconds]}
            />
            <Mark x={17} y={255} anchor="start">
              Field
            </Mark>
            <Dot x={71} y={250} r={3} />
            <Arrow
              x1={71}
              y1={250}
              x2={71 + (field * (width - 90)) / 100}
              y2={250}
              color={c.primary}
              width={3}
              head={10}
            />
          </>
        )}
      </Drawing>
    </Experiment>
  );
}

export function ColdPlate() {
  const [mg, set] = useState(3);
  return (
    <Experiment
      title="Collected"
      reading={massPercent(mg).toFixed(2) + '%'}
      controls={<Slider name="Collected mass" value={mg} min={0} max={12} format={v => v + ' mg'} onChange={set} />}
      caption={
        'The collected mass is ' +
        (mg === 2 ? 'exactly at' : mg > 2 ? 'above' : 'below') +
        ' the 0.10% line. Both percentages use the original 2000 mg. This test alone cannot predict deposition in flight.'
      }
    >
      <Drawing height={204} maxWidth={500} label={'12 mg lost and ' + mg + ' mg collected'}>
        {width => <Loss width={width} mg={mg} />}
      </Drawing>
    </Experiment>
  );
}
