import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Box, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { frameReads, recordBytes } from './models.js';
import './network-labs.css';

const total = recordBytes * 2;

function StreamDrawing({ reads, index }) {
  const read = reads[index];
  return <Drawing height={238} label={`Read ${index + 1} brings bytes ${read.from + 1} to ${read.to}. ${read.complete} complete records so far, ${read.held} bytes held.`}>
    {width => {
      const px = value => 8 + value * (width - 16) / total;
      return <>
        <Label x={8} y={18} anchor="start" size={13} tone={c.muted}>Two records in the stream</Label>
        {[0, 1].map(record => <g key={record}>
          <rect x={px(record * recordBytes)} y="26" width={px(recordBytes) - px(0)} height="32" fill={record ? c.violet : c.primary} fillOpacity=".18" stroke={record ? c.violet : c.primary} strokeWidth="1.6" />
          <rect x={px((record + 1) * recordBytes - 1)} y="26" width={Math.max(3, px(1) - px(0))} height="32" fill={c.secondary} />
          <Label x={px((record + 0.5) * recordBytes)} y={47} size={13} halo="none">{'record ' + (record + 1)}</Label>
        </g>)}
        <Label x={8} y={82} anchor="start" size={13} tone={c.muted}>How the reads cut it</Label>
        {reads.map((item, itemIndex) => <rect key={item.from} x={px(item.from) + 1} y="90" width={Math.max(1, px(item.to) - px(item.from) - 2)} height="24" rx="2"
          fill={c.accent} fillOpacity={itemIndex === index ? 0.6 : itemIndex < index ? 0.2 : 0} stroke={itemIndex <= index ? c.accent : c.axis} strokeWidth={itemIndex === index ? 2.4 : 1.2} />)}
        <Label x={8} y={142} anchor="start" size={13} tone={c.muted}>What the program has now</Label>
        <Box x={8} y={150} w={(width - 24) / 2} h={48} lines={[read.complete + ' complete', read.newRecords ? 'parse ' + read.newRecords + ' now' : 'nothing new']} tone={read.newRecords ? c.secondary : c.axis} strong={read.newRecords > 0} />
        <Box x={width / 2 + 4} y={150} w={(width - 24) / 2} h={48} lines={[read.held + ' B left over', read.held ? 'keep and wait' : 'buffer empty']} tone={read.held ? c.warning : c.axis} dash={read.held ? '5 3' : undefined} />
        <Label x={width / 2} y={226} size={13} tone={c.muted}>Only a newline ends a record</Label>
      </>;
    }}
  </Drawing>;
}

export default function FramingLab() {
  const [chunk, setChunk] = useState(15);
  const [index, setIndex] = useState(0);
  const reads = frameReads(chunk);
  const read = reads[index];
  const message = read.newRecords === 2 ? 'One read delivered both records. A program that expects one record per read would miss the second.'
    : read.newRecords === 1 ? read.held ? `This read finished a record and also brought ${read.held} bytes of the next one.` : 'This read ended exactly at the end of a record.'
      : 'No newline has arrived, so there is no complete reading to use yet.';
  return (
    <LabInstrument className="network-lab">
      <PlotStage formula="reads are not records" status={`Read ${index + 1} of ${reads.length}`} tone={read.newRecords ? 'success' : 'signal'}>
        <StreamDrawing reads={reads} index={index} />
        <div className="network-buttons">
          <button type="button" className="button" onClick={() => setIndex(index - 1)} disabled={index === 0}>Previous read</button>
          <button type="button" className="button" onClick={() => setIndex(index + 1)} disabled={index === reads.length - 1}>Next read</button>
        </div>
      </PlotStage>
      <Legend items={[['Newline byte', c.secondary, 'band'], ['Current read', c.accent, 'band']]} />
      <ControlGroup title="Change how the stream is cut">
        <Slider name="Bytes per read" value={chunk} min={5} max={total} format={value => value + ' B'} onChange={value => { setChunk(value); setIndex(0); }} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="network-event">{message}</p>
        <Metrics items={[['Bytes received', read.to + ' of ' + total], ['Records parsed', read.complete], ['Bytes held back', read.held + ' B']]} />
      </div>
      <p className="lab-caption">Two 43-byte records on one connection, cut into equal reads. Real read sizes vary from one read to the next. The included loopback program accepts only one record per connection.</p>
    </LabInstrument>
  );
}
