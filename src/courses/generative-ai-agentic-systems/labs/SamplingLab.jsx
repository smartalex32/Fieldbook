import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, percent, Result } from './bench.jsx';
import { sampleContinuation, temperatureWeights } from './models.js';

const shade = [0.55, 0.32, 0.12];

function Strips({ temperature, k, p, draw, names }) {
  const first = temperatureWeights(temperature);
  const second = sampleContinuation(temperature, k, 1, draw).weights;
  const { weights: last, selected } = sampleContinuation(temperature, k, p, draw);
  const kept = first.slice(0, k).reduce((sum, weight) => sum + weight, 0);
  const stages = [
    ['1 · After temperature', first, second, k < 3 ? kept : null, 'top-k cuts here'],
    ['2 · After top-k', second, last, p < 1 ? p : null, 'top-p ' + p.toFixed(2)],
    ['3 · After top-p', last, last, null],
  ];
  return <Drawing height={268} maxWidth={640} label={`The draw ${draw.toFixed(2)} selects ${selected}.`}>
    {width => {
      const w = width - 16;
      return <>
        {stages.map(([title, weights, after, cut, cutLabel], stage) => {
          const y = 26 + stage * 76;
          let at = 8;
          return <g key={title}>
            <Label x={8} y={y - 8} anchor="start" size={13} weight={700}>{title}</Label>
            {weights.map((weight, index) => {
              const x = at;
              at += weight * w;
              const size = weight * w;
              return weight > 0 && <g key={index}>
                <rect x={x} y={y} width={size} height="34" fill={tone.model} fillOpacity={after[index] ? shade[index] : 0} stroke={after[index] ? tone.model : c.axis}
                  strokeWidth="1.5" strokeDasharray={after[index] ? undefined : '4 3'} />
                {size > 16 && <Label x={x + size / 2} y={y + 22} size={13} halo="none">{size > 64 ? names[index] : size > 36 ? names[index].slice(0, 3) + '.' : names[index][0]}</Label>}
              </g>;
            })}
            {cut !== null && <>
              <line x1={8 + cut * w} x2={8 + cut * w} y1={y - 4} y2={y + 40} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="5 3" />
              <Label x={Math.min(width - 54, Math.max(54, 8 + cut * w))} y={y + 53} size={13} tone={tone.limit}>{cutLabel}</Label>
            </>}
          </g>;
        })}
        <line x1={8 + draw * w} x2={8 + draw * w} y1="174" y2="224" stroke={tone.ask} strokeWidth="2.6" />
        <path d={`M${8 + draw * w} 218l-7 12h14Z`} fill={tone.ask} />
        <Label x={Math.min(width - 78, Math.max(78, 8 + draw * w))} y={250} size={13} tone={tone.ask}>draw {draw.toFixed(2)}: “{selected}”</Label>
      </>;
    }}
  </Drawing>;
}

export default function SamplingLab() {
  const [temperature, setTemperature] = useState(1);
  const [k, setK] = useState(3);
  const [p, setP] = useState(1);
  const [draw, setDraw] = useState(0.7);
  const { candidates, weights, selected } = sampleContinuation(temperature, k, p, draw);
  const left = weights.filter(Boolean).length;
  return <Bench>
    <PlotStage formula="the width is the chance" status={left + (left === 1 ? ' word left' : ' words left')}>
      <Strips temperature={temperature} k={k} p={p} draw={draw} names={candidates} />
    </PlotStage>
    <ControlGroup title="Shape and cut">
      <Slider name="Temperature" min={0.1} max={2} step={0.1} value={temperature} format={value => value.toFixed(1)} onChange={setTemperature} />
      <Slider name="Top-k (tokens)" min={1} max={3} value={k} onChange={setK} />
      <Slider name="Nucleus threshold" min={0.1} max={1} step={0.05} value={p} format={value => value.toFixed(2)} onChange={setP} />
    </ControlGroup>
    <ControlGroup title="Spin the wheel">
      <Slider name="Fixed draw" min={0} max={0.99} step={0.01} value={draw} format={value => value.toFixed(2)} onChange={setDraw} />
    </ControlGroup>
    <Result items={[...candidates.map((name, index) => [name, percent(weights[index])]), ['Selected token', selected]]}>
      {left === 1 ? 'Only one word is left, so every draw gives the same result.' : `${left} words can still be drawn. The marker shows where this draw lands.`}
    </Result>
    <p className="lab-caption">The scores are fixed for one decode step. A real sampler draws a new random number for every token.</p>
  </Bench>;
}
