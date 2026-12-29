import React, { useState } from 'react';
import { Lead } from '../figures/Forecast.jsx';
import { warningLead } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function LeadTime() {
  const [v, speed] = useState(800),
    [p, time] = useState(0);
  return (
    <Experiment
      title="Useful warning"
      reading={Number(warningLead(v, p).toFixed(2)) + ' min'}
      controls={
        <>
          <Slider name="Speed" value={v} min={300} max={1200} step={25} format={n => n + ' km/s'} onChange={speed} />
          <Slider name="Processing time" value={p} min={0} max={60} format={n => n + ' min'} onChange={time} />
        </>
      }
      caption="The vertical line marks arrival at Earth. Only processing before arrival appears in the bar. A flat front travels straight from the monitor at constant speed."
    >
      <Drawing height={188} maxWidth={510} label={'Time left after ' + p + ' minutes of processing'}>
        {width => <Lead width={width} speed={v} processing={p} />}
      </Drawing>
    </Experiment>
  );
}
