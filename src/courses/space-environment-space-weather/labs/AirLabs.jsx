import React, { useState } from 'react';
import { c, Dot, Line, Mark } from '../figures/parts.jsx';
import { pulseDelayNs } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function PulseDelay() {
  const [f, setF] = useState(1),
    [n, setN] = useState(10);
  const delay = pulseDelayNs(n, f);
  const limit = delay <= 30 ? 30 : 300;
  return (
    <Experiment
      title="Extra time"
      reading={delay.toFixed(2) + ' ns'}
      controls={
        <>
          <Slider name="Frequency" value={f} min={0.5} max={2} step={0.1} onChange={setF} format={v => v + ' GHz'} />
          <Slider name="Electron column" value={n} min={0} max={50} onChange={setN} format={v => v + ' TECU'} />
        </>
      }
      caption="The dashed mark is arrival in a vacuum. The scale expands above 30 nanoseconds. This estimate includes only the leading effect of free electrons on pulse arrival."
    >
      <Drawing height={170} maxWidth={500} label={'Pulse arrives ' + delay.toFixed(2) + ' nanoseconds late'}>
        {width => {
          const x = t => 30 + ((width - 60) * t) / limit;
          return (
            <>
              <Mark x={width / 2} y={23}>
                Arrival delay (ns)
              </Mark>
              <Line d={'M30 46V112M30 102H' + (width - 30)} dash="4 3" />
              <Line d={'M' + x(delay) + ' 55V102'} width={3} color={c.primary} />
              <Dot x={x(delay)} y={55} />
              {[0, 1, 2, 3].map(i => (
                <Mark key={i} x={x((i * limit) / 3)} y={130}>
                  {(i * limit) / 3}
                </Mark>
              ))}
            </>
          );
        }}
      </Drawing>
    </Experiment>
  );
}
