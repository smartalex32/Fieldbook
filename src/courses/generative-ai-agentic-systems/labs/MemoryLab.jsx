import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { inferenceMemory } from './models.js';

const mib = bytes => (bytes / 2 ** 20).toLocaleString('en', { maximumFractionDigits: 0 }) + ' MiB';
const gb = bytes => (bytes / 1e9).toFixed(2) + ' GB';

function MemoryDrawing({ tokens, sequences, weightBytes, kvBytes, device }) {
  return <Drawing height={284} maxWidth={620} label={`${sequences} sequences of ${tokens} tokens. Weights and cache need ${gb(weightBytes + kvBytes)} of ${device} GB.`}>
    {width => {
      const left = 26;
      const block = (width - left - 4) / 16;
      const px = bytes => 4 + bytes / 16e9 * (width - 8);
      const over = weightBytes + kvBytes > device * 1e9;
      return <>
        <Label x={left} y={14} anchor="start" size={13} weight={700}>Cache: one block per 512 tokens</Label>
        {Array.from({ length: 8 }, (_, row) => <g key={row}>
          <Label x={18} y={35 + row * 18} anchor="end" size={13} mono tone={row < sequences ? c.ink : c.muted}>{row + 1}</Label>
          {Array.from({ length: 16 }, (_, index) => {
            const filled = row < sequences && index < tokens / 512;
            return <rect key={index} x={left + index * block + 1} y={23 + row * 18} width={block - 2} height="14" rx="1.5" fill={tone.state} fillOpacity={filled ? 0.45 : 0.02}
              stroke={filled ? tone.state : c.grid} strokeWidth="1.1" />;
          })}
        </g>)}
        <Label x={4} y={194} anchor="start" size={13} weight={700}>Memory of the device</Label>
        <rect x="4" y="204" width={width - 8} height="36" fill="none" stroke={c.grid} />
        <rect x="4" y="204" width={px(weightBytes) - 4} height="36" fill={tone.model} fillOpacity=".35" stroke={tone.model} strokeWidth="1.6" />
        <rect x={px(weightBytes)} y="204" width={px(kvBytes) - 4} height="36" fill={tone.state} fillOpacity=".4" stroke={tone.state} strokeWidth="1.6" />
        <line x1={px(device * 1e9)} x2={px(device * 1e9)} y1="198" y2="248" stroke={over ? tone.stop : tone.limit} strokeWidth="3" />
        {[0, 4, 8, 12, 16].map(value => <Label key={value} x={px(value * 1e9)} y={262} size={13} mono tone={value === device ? tone.limit : c.muted}
          anchor={value === 0 ? 'start' : value === 16 ? 'end' : 'middle'}>{value}</Label>)}
        <Label x={width / 2} y={280} size={13} tone={c.muted}>GB</Label>
      </>;
    }}
  </Drawing>;
}

export default function MemoryLab() {
  const [tokens, setTokens] = useState(4096);
  const [sequences, setSequences] = useState(1);
  const [bits, setBits] = useState('4');
  const [device, setDevice] = useState('4');
  const { weightBytes, kvBytes, totalBytes, perTokenBytes } = inferenceMemory(tokens, sequences, Number(bits));
  const spare = Number(device) * 1e9 - totalBytes;
  return <Bench>
    <PlotStage formula="weights once, cache for every answer" status={spare < 0 ? 'Does not fit' : 'Fits'} tone={spare < 0 ? 'danger' : 'success'}>
      <MemoryDrawing tokens={tokens} sequences={sequences} weightBytes={weightBytes} kvBytes={kvBytes} device={Number(device)} />
    </PlotStage>
    <Legend items={[['Weights', tone.model, 'band'], ['Key/value cache', tone.state, 'band'], ['Device limit', tone.limit]]} />
    <ControlGroup title="Load">
      <Slider name="Live tokens per sequence" min={0} max={8192} step={512} value={tokens} format={value => value.toLocaleString('en')} onChange={setTokens} />
      <Slider name="Simultaneous sequences" min={1} max={8} value={sequences} onChange={setSequences} />
    </ControlGroup>
    <ControlGroup title="Model and device">
      <Segmented label="Weight precision" value={bits} onChange={setBits} options={[['4', '4 bits'], ['8', '8 bits'], ['16', '16 bits']]} />
      <Segmented label="Device memory" value={device} onChange={setDevice} options={[['4', '4 GB'], ['8', '8 GB'], ['16', '16 GB']]} />
    </ControlGroup>
    <Result items={[
      ['Ideal weight storage', gb(weightBytes)], ['Key/value cache', `${gb(kvBytes)} (${mib(kvBytes)})`],
      ['Weights plus cache', gb(totalBytes)], ['Cache per token', perTokenBytes / 1024 + ' KiB'],
    ]}>
      {spare < 0 ? `This needs ${gb(-spare)} more than the device has.` : `${gb(spare)} is left for working space and other programs.`}
    </Result>
    <p className="lab-caption">Four billion weights, 24 layers, 8 key/value heads, 128 numbers per head and 2 bytes per cached number. The sum leaves out working space, rounding and shared prompts.</p>
  </Bench>;
}
