import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Box, c, Drawing, exchangeTone, Label, Ladder, ladderHeight } from '../../../components/lab/SystemFigure.jsx';
import { retryTrace } from './models.js';
import './network-labs.css';

function RetryDrawing({ trace, lost, stableId }) {
  const duplicate = trace.rows > 1;
  const stored = ladderHeight(trace.messages.length, { step: 50, bottomPad: 8 }) + 28;
  return <Drawing height={stored + 58} maxWidth={600} label={`Failure: ${lost}. ${trace.attempts} attempts leave ${trace.rows} stored ${duplicate ? 'rows for one reading' : 'row'}.`}>
    {width => {
      const actors = [{ x: 44, label: 'Station' }, { x: width - 52, label: 'Collector' }];
      const rowW = Math.min(190, (width - 24) / 2);
      return <>
        <Ladder actors={actors} step={50} bottomPad={8} messages={trace.messages.map(message => ({ ...message, tone: message.from === 0 ? exchangeTone.request : exchangeTone.reply }))} />
        <Label x={8} y={stored} anchor="start" size={13} tone={c.muted}>Stored by the collector</Label>
        {Array.from({ length: trace.rows }, (_, index) => <Box key={index} x={8 + index * (rowW + 8)} y={stored + 10} w={rowW} h={42}
          lines={[index ? 'NB-359' : stableId || lost !== 'request' ? 'NB-358' : 'NB-359', '1.42 m']} tone={duplicate ? c.danger : c.secondary} strong />)}
      </>;
    }}
  </Drawing>;
}

export default function RetryLab() {
  const [lost, setLost] = useState('receipt');
  const [stableId, setStableId] = useState(false);
  const trace = retryTrace(lost, stableId);
  const duplicate = trace.rows > 1;
  const message = lost === 'none' ? 'The receipt arrived, so no retry was needed.'
    : duplicate ? 'The first request had already been stored. The new ID made the retry look like a second reading.'
      : lost === 'receipt' ? 'The collector recognised the ID, stored nothing new and repeated its receipt.'
        : 'The first request never arrived, so the retry stored the only copy.';
  return (
    <LabInstrument className="network-lab">
      <PlotStage formula="what the station cannot see" status={duplicate ? 'Stored twice' : 'Stored once'} tone={duplicate ? 'danger' : 'success'}>
        <RetryDrawing trace={trace} lost={lost} stableId={stableId} />
      </PlotStage>
      <ControlGroup title="Choose what goes wrong and how the station retries">
        <Segmented label="Lost message" value={lost} onChange={setLost} options={[['none', 'Nothing'], ['request', 'The request'], ['receipt', 'The receipt']]} />
        {lost === 'none' ? <p>No retry is sent, so there is no ID to choose.</p> : <Segmented label="ID on the retry" value={stableId ? 'same' : 'new'} onChange={value => setStableId(value === 'same')} options={[['new', 'A new ID'], ['same', 'The same ID']]} />}
      </ControlGroup>
      <div aria-live="polite">
        <p className="network-event">{message}</p>
        <Metrics items={[['Attempts', trace.attempts], ['Rows stored', trace.rows], ['Station got a receipt', 'yes']]} />
      </div>
      <p className="lab-caption">One reading and at most one retry. The collector records the ID and the reading together, and keeps IDs long enough to recognise the retry.</p>
    </LabInstrument>
  );
}
