import React, { useState } from 'react';
import { c, Dot, Line, Mark } from '../figures/parts.jsx';
import { pulseDelayNs } from './models.js';
import { Drawing, Experiment, Slider } from './Experiment.jsx';

export function PulseDelay() {
  const [f, setF] = useState(1),
    [n, setN] = useState(10);
  const delay = pulseDelayNs(n, f);
  const limit = 60;
  const reference = pulseDelayNs(n, 1);
  return (
    <Experiment
      title="Extra time"
      reading={delay.toFixed(2) + ' ns'}
      controls={
        <>
          <Slider
            name="Frequency"
            value={f}
            min={0.5}
            max={2}
            step={0.1}
            onChange={setF}
            format={v => v + ' GHz'}
          />
          <Slider name="Electron column" value={n} min={0} max={10} onChange={setN} format={v => v + ' TECU'} />
        </>
      }
      caption="The dashed mark is arrival in a vacuum. Both pulses cross the same electron column. The fixed scale runs to 60 nanoseconds. This estimate includes only the leading effect of free electrons on pulse arrival."
    >
      <Drawing height={260} maxWidth={500} label={'Pulse arrives ' + delay.toFixed(2) + ' nanoseconds late'}>
        {width => {
          const x = t => 30 + ((width - 60) * t) / limit;
          return (
            <>
              <Mark x={width / 2} y={23}>
                Arrival delay (ns)
              </Mark>
              {[
                [1, reference],
                [f, delay],
              ].map(([freq, d], i) => (
                <g key={i}>
                  <Mark x={width / 2} y={50 + i * 60}>
                    {freq} GHz · {d.toFixed(2)} ns
                  </Mark>
                  <Line d={`M30 ${73 + i * 60}H${width - 30}`} color={c.grid} width={3} />

                  <Dot x={x(d)} y={73 + i * 60} r={6} color={i ? c.primary : c.secondary} hollow={!i} />
                </g>
              ))}
              <Line d="M30 60V86M30 120V167" dash="4 3" />
              <Line d={'M30 162H' + x(60)} />
              {[0, 20, 40, 60].map(v => (
                <g key={v}>
                  <Line d={'M' + x(v) + ' 162v5'} />
                  <Mark x={x(v)} y={187}>
                    {v}
                  </Mark>
                </g>
              ))}
              <Mark x={width / 2} y={227}>
                Difference · {Math.abs(delay - reference).toFixed(2)} ns
              </Mark>
            </>
          );
        }}
      </Drawing>
    </Experiment>
  );
}
