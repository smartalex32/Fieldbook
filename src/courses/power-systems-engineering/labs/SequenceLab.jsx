import React, { useState } from 'react';
import { phasesFromSequence } from './studies.js';
import { Arrow, c, ControlGroup, Drawing, Lab, Label, Legend, Mark, Metrics, Phasor, phases, PlotStage, sequenceTone, Slider, StagePair } from './LabParts.jsx';

const patterns = [['positive', 'Positive', [0, -120, 120]], ['negative', 'Negative', [0, 120, -120]], ['zero', 'Zero', [0, 0, 0]]];

function Patterns({ sizes }) {
  return <Drawing height={256} maxWidth={440} label="The three patterns. Each has one arrow for each phase.">
    {width => patterns.map(([key, name, angles], row) => {
      const [x, y] = [width - 64, 44 + row * 84];
      return <g key={key}>
        <circle cx={x} cy={y} r="36" fill="none" stroke={c.axis} strokeWidth="1.2" strokeDasharray="4 4" />
        {angles.map((deg, k) => <g key={deg + '-' + k}><Phasor cx={x} cy={y + (key === 'zero' ? (k - 1) * 14 : 0)} r={sizes[key] * 1.7} deg={deg} color={phases[k].color} width={3.2} dash={phases[k].dash} /></g>)}
        <Label x={12} y={y - 4} anchor="start" size={13} tone={sequenceTone[key]}>{`${name}: ${sizes[key]} A`}</Label><Label x={12} y={y + 14} anchor="start" size={13} weight={550} tone={c.muted}>{key === 'positive' ? 'order a, b, c' : key === 'negative' ? 'order a, c, b' : 'all in step'}</Label>
      </g>;
    })}
  </Drawing>;
}

function Build({ sizes, currents }) {
  return <Drawing height={256} maxWidth={440} label={`Adding the patterns gives ${currents.map((value, k) => `${Math.hypot(...value).toFixed(1)} amperes in phase ${phases[k].name}`).join(', ')}.`}>
    {width => {
      const scale = Math.min((width * 0.64 - 16) / 60, 2.1);
      return phases.map((phase, k) => {
        let at = [width * 0.36, 44 + k * 84];
        const start = at;
        const parts = [['zero', 0], ['positive', patterns[0][2][k]], ['negative', patterns[1][2][k]]].map(([key, deg]) => {
          const from = at;
          at = [at[0] + sizes[key] * scale * Math.cos(deg * Math.PI / 180), at[1] - sizes[key] * scale * Math.sin(deg * Math.PI / 180)];
          return [key, from, at];
        });
        const size = Math.hypot(...currents[k]);
        return <g key={phase.name}>
          <Mark x={14} y={start[1] + 5} color={phase.color}>{phase.name}</Mark>
          {size > 0.05 && <path d={`M${start.join(' ')}L${at.join(' ')}`} stroke={phase.color} strokeWidth="11" strokeOpacity=".32" strokeLinecap="round" />}
          {parts.map(([key, from, to]) => sizes[key] > 0 && <Arrow key={key} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={sequenceTone[key]} width={2.6} />)}
          <circle cx={start[0]} cy={start[1]} r="4" fill={c.ink} /><Mark x={30} y={start[1] + 5} anchor="start">{`${size.toFixed(1)} A`}</Mark>
        </g>;
      });
    }}
  </Drawing>;
}

export default function SequenceLab() {
  const [positive, setPositive] = useState(10);
  const [negative, setNegative] = useState(10);
  const [zero, setZero] = useState(10);
  const sizes = { positive, negative, zero };
  const currents = phasesFromSequence({ zero: [zero, 0], positive: [positive, 0], negative: [negative, 0] });
  return <Lab caption="To build one phase, take its arrow from each pattern and join them tip to tail. The wide pale band is the real current in that phase. The neutral carries three times the zero pattern, because the other two patterns cancel among themselves.">
    <StagePair>
      <PlotStage formula="three patterns"><Patterns sizes={sizes} /></PlotStage>
      <PlotStage formula="zero + positive + negative"><Build sizes={sizes} currents={currents} /></PlotStage>
    </StagePair>
    <Legend items={[['Phase a (solid)', phases[0].color], ['Phase b (dashed)', phases[1].color], ['Phase c (dotted)', phases[2].color], ['Positive pattern', sequenceTone.positive], ['Negative pattern', sequenceTone.negative], ['Zero pattern', sequenceTone.zero]]} />
    <ControlGroup title="Size of each pattern">
      <Slider name="Positive" value={positive} min={0} max={20} format={value => `${value} A`} onChange={setPositive} />
      <Slider name="Negative" value={negative} min={0} max={20} format={value => `${value} A`} onChange={setNegative} />
      <Slider name="Zero" value={zero} min={0} max={20} format={value => `${value} A`} onChange={setZero} />
    </ControlGroup>
    <Metrics items={[...currents.map((value, k) => [`Phase ${phases[k].name}`, `${Math.hypot(...value).toFixed(1)} A`]), ['Neutral', `${3 * zero} A`]]} />
  </Lab>;
}
