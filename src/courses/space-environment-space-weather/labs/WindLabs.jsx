import React, { useState } from 'react';
import { Flow, Transit } from '../figures/Wind.jsx';
import { dynamicPressure, transitHours } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function WindPressure() {
  const [n, setDensity] = useState(5);
  const [v, setSpeed] = useState(400);
  const pressure = dynamicPressure(n, v);
  const ratio = pressure / dynamicPressure(5, 400);
  return (
    <Experiment
      title="Proton pressure"
      reading={(pressure * 1e9).toFixed(2) + ' nPa'}
      controls={
        <>
          <Slider
            name="Proton density"
            value={n}
            min={1}
            max={10}
            format={a => a + ' per cm³'}
            onChange={setDensity}
          />
          <Slider
            name="Speed"
            value={v}
            min={200}
            max={800}
            step={25}
            format={a => a + ' km/s'}
            onChange={setSpeed}
          />
        </>
      }
      caption={`Pressure is ${Number((ratio * 100).toFixed(1))}% of the starting value. The dashed outline marks the initial 1.34 nPa. Dots represent density and the arrow shows speed. This steady flow includes protons only.`}
    >
      <Drawing
        height={198}
        maxWidth={540}
        label={`${n} ${n === 1 ? 'proton' : 'protons'} per cubic centimetre moving at ${v} km/s`}
      >
        {width => <Flow density={n} speed={v} width={width} />}
      </Drawing>
    </Experiment>
  );
}

export function CloudTime() {
  const [speed, setSpeed] = useState(1000);
  const hours = transitHours(speed).toFixed(1);
  return (
    <Experiment
      title="Flight time"
      reading={hours + ' h'}
      controls={
        <Slider
          name="Speed"
          min={400}
          max={2000}
          step={25}
          value={speed}
          onChange={setSpeed}
          format={v => v + ' km/s'}
        />
      }
      caption={`A cloud heading straight for Earth at a constant ${speed} km/s takes about ${hours} hours. Real clouds can slow down or miss Earth.`}
    >
      <Drawing height={222} maxWidth={530} label={hours + ' hours to Earth'}>
        {width => <Transit width={width} speeds={[speed]} />}
      </Drawing>
    </Experiment>
  );
}
