import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, Box, c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { initialPipe, pipeCapacity, pipeStep } from './pipeModel.js';
import './labs.css';

function PipeDrawing({ pipe }) {
  const writers = Number(pipe.writerOpen) + Number(pipe.spareOpen);
  const reader = pipe.ended ? 'finished' : pipe.readerWaiting ? 'asleep' : 'ready';
  return <Drawing height={222} maxWidth={600} label={`${pipe.held.length} of ${pipeCapacity} places in the pipe are full. ${writers} write ends are open. The reader is ${reader}.`}>
    {width => {
      const side = Math.min(120, width * 0.27);
      const tubeX = side + 20;
      const tubeW = width - 2 * side - 40;
      const slot = (tubeW - 8) / pipeCapacity;
      const process = (x, y, name, state, fill, dash) => <Box x={x} y={y} w={side} h={52} lines={[name, state]} tone={fill} dash={dash} />;
      return <>
        {process(2, 18, 'Writer', !pipe.writerOpen ? 'exited' : pipe.writerWaiting ? 'asleep' : 'ready', !pipe.writerOpen ? tone.idle : pipe.writerWaiting ? tone.wait : tone.program, pipe.writerOpen ? undefined : '4 3')}
        {process(2, 126, 'Gateway', pipe.spareOpen ? 'spare end' : 'closed it', pipe.spareOpen ? tone.wait : tone.idle)}
        {process(width - side - 2, 72, 'Reader', reader, pipe.ended ? tone.good : pipe.readerWaiting ? tone.wait : tone.program)}
        <rect x={tubeX} y="70" width={tubeW} height="56" rx="12" fill={tone.kernel} fillOpacity=".08" stroke={tone.kernel} strokeWidth="2.2" />
        <Label x={tubeX + tubeW / 2} y={60} size={13} tone={tone.kernel}>{`pipe: ${pipe.held.length} of ${pipeCapacity}`}</Label>
        {Array.from({ length: pipeCapacity }, (_, index) => {
          const chunk = pipe.held[index];
          const x = tubeX + 4 + (pipeCapacity - 1 - index) * slot;
          return <g key={index}>
            <rect x={x + 1.5} y="84" width={slot - 3} height="28" rx="3" fill={tone.program} fillOpacity={chunk ? 0.4 : 0} stroke={chunk ? tone.program : tone.idle} strokeWidth={chunk ? 1.6 : 1} strokeDasharray={chunk ? undefined : '3 3'} />
            {chunk && <Label x={x + slot / 2} y={103} size={13} halo="none">{chunk}</Label>}
          </g>;
        })}
        {pipe.writerOpen ? <Arrow x1={side + 4} y1={46} x2={tubeX - 2} y2={84} color={tone.program} width={2.6} /> : <Cross x={side + 14} y={62} />}
        {pipe.spareOpen ? <Arrow x1={side + 4} y1={150} x2={tubeX - 2} y2={112} color={tone.wait} width={2.6} dashed="5 3" /> : <Cross x={side + 14} y={134} />}
        <Arrow x1={tubeX + tubeW + 2} y1={98} x2={width - side - 5} y2={98} color={pipe.received || pipe.held.length ? tone.program : tone.idle} width={2.6} />
        <Label x={width / 2} y={206} size={14} tone={writers ? tone.wait : tone.good}>{writers ? `${writers} write end${writers > 1 ? 's' : ''} open: more may come` : 'no write end open: nothing can come'}</Label>
      </>;
    }}
  </Drawing>;
}

export default function PipeLab() {
  const [pipe, setPipe] = useState(() => pipeStep(initialPipe(), 'write'));
  const run = action => setPipe(previous => pipeStep(previous, action));
  return (
    <LabInstrument className="os-lab">
      <PlotStage formula="end of file = empty pipe + no write ends" tone={pipe.ended ? 'success' : pipe.readerWaiting || pipe.writerWaiting ? 'signal' : 'primary'}
        status={pipe.ended ? 'End of file' : pipe.readerWaiting ? 'Reader waiting' : pipe.writerWaiting ? 'Writer waiting' : 'Flowing'}>
        <PipeDrawing pipe={pipe} />
      </PlotStage>
      <p role="status" className="os-event">{pipe.message}</p>
      <div className="os-buttons">
        <button type="button" className="button button-primary" disabled={!pipe.writerOpen || pipe.writerWaiting} onClick={() => run('write')}>Send a chunk</button>
        <button type="button" className="button" disabled={pipe.ended || pipe.readerWaiting} onClick={() => run('read')}>Read a chunk</button>
        <button type="button" className="button" disabled={!pipe.writerOpen || pipe.writerWaiting} onClick={() => run('exit')}>Let the writer exit</button>
        <button type="button" className="button" disabled={!pipe.spareOpen} onClick={() => run('closeSpare')}>Close the spare end</button>
      </div>
      <Metrics items={[['Chunks sent', pipe.sent], ['Chunks read', pipe.received]]} />
      <p className="lab-caption">All three processes were connected by fork, which is how the gateway got its spare copy. The reader has already closed its own copy of the write end.</p>
    </LabInstrument>
  );
}
