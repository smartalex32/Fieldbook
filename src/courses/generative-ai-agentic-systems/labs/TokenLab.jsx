import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { tokenGroups, tokenise } from './models.js';

const slots = 16;
const idWidth = 36;

/** Places each group on a row and starts a new row when the next one does not fit. */
function placeGroups(groups, width) {
  let x = 4;
  let row = 0;
  return groups.map(({ text, ids }) => {
    const label = text === ' ' ? 'space' : text;
    const w = Math.max(label.length * 9 + 12, ids.length * idWidth);
    if (x + w > width - 4) {
      x = 4;
      row += 1;
    }
    const placed = { label, ids, w, x, row };
    x += w + 8;
    return placed;
  });
}

function TokenDrawing({ sample, mode }) {
  const groups = tokenGroups(sample, mode);
  const count = tokenise(sample, mode).length;
  const rows = width => (placeGroups(groups, width).at(-1)?.row ?? 0) + 1;
  return <Drawing maxWidth={600} height={width => 24 + rows(width) * 74 + 74} label={`${count} tokens for ${sample || 'empty text'}.`}>
    {(width, height) => {
      const slot = (width - 8) / slots;
      return <>
        {!groups.length && <Label x={width / 2} y={56} tone={c.muted}>Nothing to cut: no tokens</Label>}
        {placeGroups(groups, width).map(({ label, ids, w, x, row }, index) => <g key={index}>
          <Cell x={x} y={12 + row * 74} w={w} h={28} tone={tone.ask} mono size={14}>{label}</Cell>
          {ids.map((id, position) => <Cell key={position} x={x + position * w / ids.length} y={42 + row * 74} w={w / ids.length} h={28} strong mono>{id}</Cell>)}
        </g>)}
        <Label x={4} y={height - 52} anchor="start" size={13}>A small window with 16 places</Label>
        {Array.from({ length: slots }, (_, index) => <rect key={index} x={4 + index * slot + 1} y={height - 42} width={slot - 2} height="28" rx="2"
          fill={tone.model} fillOpacity={index < count ? 0.45 : 0.03} stroke={index < count ? tone.model : c.axis} strokeDasharray={index < count ? undefined : '3 2'} />)}
      </>;
    }}
  </Drawing>;
}

export default function TokenLab() {
  const [sample, setSample] = useState('CAL-17 café');
  const [mode, setMode] = useState('pieces');
  const count = tokenise(sample, mode).length;
  const letters = Array.from(sample).length;
  return <Bench>
    <PlotStage formula="text above, IDs below" status={count + (count === 1 ? ' token' : ' tokens')}>
      <TokenDrawing sample={sample} mode={mode} />
    </PlotStage>
    <ControlGroup title="Text and tokenizer">
      <Select name="Sample text" value={sample} onChange={setSample} options={[['CAL-17 café', 'CAL-17 café'], ['café', 'café'], ['温度', '温度 (temperature)'], ['', 'Empty text']]} />
      <Segmented label="Segmentation" value={mode} onChange={setMode} options={[['pieces', 'Known pieces first'], ['bytes', 'Bytes only']]} />
    </ControlGroup>
    <Result items={[['Characters', letters], ['Token count', count], ['Places left in the window', slots - count]]}>
      {!count ? 'Empty text uses no tokens.'
        : count < letters ? 'The vocabulary holds whole pieces of this text, so there are fewer tokens than characters.'
          : 'The text is spelled in bytes. Some characters need more than one.'}
    </Result>
    <p className="lab-caption">The tiny vocabulary knows only “CAL-17”, “café” and a space. Everything else is spelled in bytes.</p>
  </Bench>;
}
