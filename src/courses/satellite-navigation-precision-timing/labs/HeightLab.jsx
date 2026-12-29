import React, { useState } from 'react';
import { HeightStack } from '../figures/position.jsx';
import { markHeight } from './observations.js';
import { Slider, signed } from './views.jsx';
import Experiment from './Experiment.jsx';

export default function HeightLab({ separation }) {
  const [offset, setOffset] = useState(separation);
  const height = markHeight(offset).toFixed(1) + ' m';
  return (
    <Experiment
      title="Height above geoid"
      status={height}
      height={378}
      description={'The mark stays at 120 m above the ellipsoid. Its height above the geoid is ' + height + '.'}
      controls={
        <Slider
          name="Geoid separation"
          min={-50}
          max={50}
          step={0.5}
          value={offset}
          onChange={setOffset}
          format={(v) => signed(v, 1) + ' m'}
        />
      }
      result={
        offset === 0
          ? 'The surfaces meet at this mark. Both height readings agree.'
          : offset > 0
            ? 'The geoid sits higher, so the distance up to the mark is shorter.'
            : 'The geoid sits lower, so the height above it increases.'
      }
      items={[
        ['Above ellipsoid', '120.0 m'],
        ['Separation', signed(offset, 1) + ' m'],
        ['Above geoid', height],
      ]}
    >
      <HeightStack separation={offset} />
    </Experiment>
  );
}
