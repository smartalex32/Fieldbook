import React, { useState } from 'react';
import { Drawing, Experiment, Slider } from './Experiment.jsx';
import { Mark, Line, Dot, c } from '../figures/parts.jsx';
import { flarePeak } from './solar.js';

export function FlarePeak() {
  const [step, set] = useState(170);
  const { name, value, level } = flarePeak(step);
  return (
    <Experiment
      title="Peak signal"
      reading={name + ' · ' + level}
      controls={
        <Slider
          name="Peak irradiance"
          min={0}
          max={348}
          value={step}
          onChange={set}
          format={v => flarePeak(v).name}
        />
      }
      caption={`${value} millionths of a watt per square metre. Each equal step on the scale multiplies the peak by ten. The highest level reached indicates possible dayside absorption. Check the actual radio path separately.`}
    >
      <Drawing label={name + ' · ' + level} height={222} maxWidth={520}>
        {width => {
          const x = v => 26 + ((width - 52) * Math.log10(v)) / 3.5;
          return (
            <>
              <Mark x={width / 2} y={25}>
                Peak · millionths of W/m²
              </Mark>
              <Line d={`M26 69H${width - 26}`} />
              {[1, 10, 100, 1000].map(v => (
                <g key={v}>
                  <Line d={'M' + x(v) + ' 62v14'} />
                  <Mark x={x(v)} y={52}>
                    {v}
                  </Mark>
                </g>
              ))}
              {[10, 50, 100, 1000, 2000].map((v, i) => {
                const y = i % 2 ? 157 : 105;
                return (
                  <g key={i}>
                    <Line d={'M' + x(v) + ' 76V' + (y - 15)} dash="3 4" color={c.muted} />
                    <Mark x={x(v)} y={y} fill={value >= v ? c.secondary : c.muted}>
                      R{i + 1}
                    </Mark>
                    <Mark x={x(v)} y={y + 20} size={13}>
                      {['M1', 'M5', 'X1', 'X10', 'X20'][i]}
                    </Mark>
                  </g>
                );
              })}
              <Dot x={x(value)} y={69} r={7} />
              <Mark x={width / 2} y={208}>
                {name} · {level}
              </Mark>
            </>
          );
        }}
      </Drawing>
    </Experiment>
  );
}
