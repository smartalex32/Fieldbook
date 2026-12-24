import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Lines, Page, tone } from '../parts.jsx';
import { Bench, Result, wrap } from './bench.jsx';
import { chunkManual, manualWords } from './models.js';

const count = manualWords.length;
const parts = [[0, 3, 'name', tone.ask], [9, 13, 'interval', tone.evidence]];
const lane = 24;

function ChunkDrawing({ chunks, best }) {
  const sent = best && (best.heading ? manualWords.slice(0, 3).join(' ') + ' … ' : '') + manualWords.slice(best.start, best.end).join(' ');
  return <Drawing height={344} maxWidth={620} label={best ? `The best chunk says: ${sent}` : 'No chunk holds the whole interval sentence.'}>
    {width => {
      const left = 30;
      const px = word => left + word * (width - left - 4) / count;
      return <>
        <Label x={4} y={14} anchor="start" size={13} weight={700}>The manual, 20 words</Label>
        {parts.map(([from, to, name, colour]) => <g key={name}>
          <rect x={px(from)} y="40" width={px(to) - px(from)} height={24 + 6 * lane} fill={colour} fillOpacity=".09" />
          <Label x={(px(from) + px(to)) / 2} y={33} size={13} tone={colour}>{name}</Label>
        </g>)}
        {manualWords.map((word, index) => {
          const colour = parts.find(([from, to]) => index >= from && index < to)?.[3] ?? c.axis;
          return <rect key={index} x={px(index) + 1} y="40" width={px(1) - px(0) - 2} height="14" rx="2" fill={colour} fillOpacity=".4" stroke={colour} />;
        })}
        {chunks.map((chunk, index) => {
          const chosen = chunk === best;
          const y = 64 + index * lane;
          return <g key={index}>
            <Label x={4} y={y + 14} anchor="start" size={13} mono>{index + 1}</Label>
            {chunk.heading && <rect x={left - 13} y={y + 2} width="10" height="14" rx="2" fill={tone.ask} fillOpacity=".5" stroke={tone.ask} />}
            <rect x={px(chunk.start) + 1} y={y} width={px(chunk.end) - px(chunk.start) - 2} height="18" rx="3" fill={chosen ? tone.model : c.axis} fillOpacity={chosen ? 0.4 : 0.14}
              stroke={chosen ? tone.model : c.axis} strokeWidth={chosen ? 2.2 : 1.3} />
          </g>;
        })}
        <Page x={4} y={222} w={width - 8} h={116} tone={best?.answers ? tone.evidence : tone.stop} title="What the model would receive">
          <Lines x={14} y={262} anchor="start" weight={550} gap={17} lines={wrap(sent || 'No chunk holds the whole sentence “Inspect every 30 days.”', Math.floor((width - 32) / 7.2)).slice(0, 5)} />
        </Page>
      </>;
    }}
  </Drawing>;
}

export default function ChunkLab() {
  const [size, setSize] = useState(10);
  const [overlap, setOverlap] = useState(0);
  const [heading, setHeading] = useState(false);
  const { chunks, stored, best } = chunkManual(size, overlap, heading);
  const status = !best ? 'Sentence is split' : best.answers ? 'Makes sense alone' : 'Which bench?';
  return <Bench>
    <PlotStage formula="one bar is one chunk" status={status} tone={!best ? 'danger' : best.answers ? 'success' : 'signal'}>
      <ChunkDrawing chunks={chunks} best={best} />
    </PlotStage>
    <ControlGroup title="How to cut">
      <Slider name="Chunk size (words)" min={6} max={14} value={size} onChange={setSize} />
      <Slider name="Overlap (words)" min={0} max={3} value={overlap} onChange={setOverlap} />
      <ChipToggle label="Attach the heading to every chunk" checked={heading} onChange={setHeading} />
    </ControlGroup>
    <Result items={[['Chunks', chunks.length], ['Words stored', `${stored} for ${count}`], ['Words sent', best ? best.words : 'none useful']]}>
      {!best ? 'The cut runs through “Inspect every 30 days.” Neither half answers the question.'
        : best.answers ? 'The chunk names the bench and holds the whole interval.' : 'The interval is whole, but the chunk no longer says which bench it belongs to.'}
    </Result>
    <p className="lab-caption">Question: how often is North Bench inspected? Real chunks are usually far longer and are better cut at sections than at a fixed number of words.</p>
  </Bench>;
}
