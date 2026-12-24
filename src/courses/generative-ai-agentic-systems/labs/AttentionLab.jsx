import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, percent, Result } from './bench.jsx';
import { attentionRow } from './models.js';

const words = ['bench', 'temperature', 'today'];
const values = [2, 6, 10];

function AttentionGrid({ position, masked }) {
  const { output } = attentionRow(position, masked);
  return <Drawing height={272} maxWidth={520} label={`At ${words[position - 1]} the mixture is ${output.toFixed(2)}.`}>
    {width => {
      const left = 90;
      const w = (width - left - 4) / 3;
      const px = value => 20 + (value - 2) * (width - 40) / 8;
      return <>
        <Label x={left + w * 1.5} y={14} size={13} tone={c.muted}>reads from</Label>
        {words.map((word, column) => <Label key={word} x={left + (column + 0.5) * w} y={32} size={13}>{w < 74 && column === 1 ? 'temp.' : word}</Label>)}
        {words.map((word, row) => {
          const { weights } = attentionRow(row + 1, masked);
          const selected = row + 1 === position;
          const y = 40 + row * 38;
          return <g key={word}>
            <Label x={left - 8} y={y + 23} anchor="end" size={13} weight={selected ? 750 : 500} tone={selected ? tone.ask : c.muted}>{word}</Label>
            {weights.map((weight, column) => {
              const hidden = masked && column > row;
              return <g key={column}>
                <rect x={left + column * w + 1} y={y + 1} width={w - 2} height="34" rx="3" fill={tone.model} fillOpacity={hidden ? 0 : weight * (selected ? 0.5 : 0.2)}
                  stroke={selected ? tone.ask : c.grid} strokeWidth={selected ? 2 : 1.2} strokeDasharray={hidden ? '4 3' : undefined} />
                {hidden ? <Cross x={left + (column + 0.5) * w} y={y + 18} size={4} tone={c.axis} />
                  : <Label x={left + (column + 0.5) * w} y={y + 23} size={13} mono tone={selected ? c.ink : c.muted}>{Number((weight * 100).toFixed(1))}%</Label>}
              </g>;
            })}
          </g>;
        })}
        <Label x={left - 8} y={180} anchor="end" size={13} tone={c.muted}>value</Label>
        {values.map((value, column) => <Label key={value} x={left + (column + 0.5) * w} y={180} mono tone={tone.model}>{value}</Label>)}
        <Wire d={`M${px(2)} 226H${px(10)}`} />
        {[2, 4, 6, 8, 10].map(value => <g key={value}>
          <Wire d={`M${px(value)} 221V231`} />
          <Label x={px(value)} y={250} size={13} mono tone={c.muted}>{value}</Label>
        </g>)}
        <circle cx={px(output)} cy="226" r="8" fill={tone.model} stroke={c.plot} strokeWidth="2" />
        <Label x={Math.min(width - 50, Math.max(50, px(output)))} y={210} size={13} tone={tone.model}>mixture {output.toFixed(2)}</Label>
      </>;
    }}
  </Drawing>;
}

export default function AttentionLab() {
  const [position, setPosition] = useState(1);
  const [masked, setMasked] = useState(true);
  const { weights, output } = attentionRow(position, masked);
  const leak = masked ? 0 : weights.slice(position).reduce((sum, weight) => sum + weight, 0);
  return <Bench>
    <PlotStage formula="each row adds up to 100%" status={leak > 0 ? 'Reads the future' : 'Past only'} tone={leak > 0 ? 'danger' : 'success'}>
      <AttentionGrid position={position} masked={masked} />
    </PlotStage>
    <ControlGroup title="Who is asking?">
      <Slider name="Query position" min={1} max={3} value={position} format={value => value + ' · ' + words[value - 1]} onChange={setPosition} />
      <ChipToggle label="Mask the future" checked={masked} onChange={setMasked} />
    </ControlGroup>
    <Result items={[
      ...weights.map((weight, index) => ['Position ' + (index + 1), masked && index >= position ? 'Masked' : percent(weight)]),
      ['Mixed value', output.toFixed(2)],
    ]}>
      {leak > 0 ? `Without the mask, ${percent(leak)} of the result comes from words that have not been written yet.`
        : position === 1 ? 'The first word can only read itself, so its value passes through unchanged.'
          : `“${words[position - 1]}” mixes the values of ${position} words. Later words get no share.`}
    </Result>
    <p className="lab-caption">One head with the fixed scores 0, ln 3 and ln 4. In a real model every row has its own scores.</p>
  </Bench>;
}
