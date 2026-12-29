import React, { useState } from 'react';
import { Drawing, Experiment, Slider } from './Experiment.jsx';
import { Meridian } from '../figures/Plasma.jsx';
import { Coupling } from '../figures/Boundary.jsx';
import { dawnDuskField, shellHeightKm } from './models.js';

export function FieldLine() {
  const [lat, set] = useState(45);
  const height = Math.round(shellHeightKm(4, lat));
  return (
    <Experiment
      title="Height above Earth"
      reading={height + ' km'}
      controls={<Slider name="Magnetic latitude" value={lat} min={0} max={55} format={v => v + '°'} onChange={set} />}
      caption="The orange line is the radius. Subtract 6371 km to get height above the surface. The field is a centred dipole with L = 4."
    >
      <Drawing height={248} label={'Radius ' + (height + 6371) + ' km at ' + lat + '°'}>
        {width => <Meridian width={width} current={lat} showRadii />}
      </Drawing>
    </Experiment>
  );
}

export function Southward() {
  const [bz, set] = useState(-10);
  return (
    <Experiment
      title="Driving field"
      reading={Number(dawnDuskField(600, bz).toFixed(1)) + ' mV/m'}
      controls={
        <Slider name="North–south field Bz" value={bz} min={-20} max={20} format={v => v + ' nT'} onChange={set} />
      }
      caption="Only the southward part contributes here. The speed stays at 600 km/s. This measure alone cannot predict storm strength."
    >
      <Drawing height={110} maxWidth={480} label={'Solar wind field ' + bz + ' nT'}>
        {width => <Coupling width={width} fields={[bz]} />}
      </Drawing>
    </Experiment>
  );
}
