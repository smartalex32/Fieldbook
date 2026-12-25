import React, { useState } from 'react';
import { Arrow, c, Cell, Cross, Device, Drawing, Mark, Note, Page, PlotStage, ProjectLab, StreamStation, tone } from './parts.jsx';
import { deliveryEvents, deliveryStep, initialDelivery } from './models.js';

const states = [['Idle', 'idle', tone.frame], ['Awaiting receipt', 'awaiting', tone.work], ['Offline', 'offline', tone.limit]];
const meaning = {
  Idle: model => model.confirmations ? 'The matching receipt arrived, so the station could safely clear its copy.' : 'Nothing is waiting. The station has no report to protect.',
  'Awaiting receipt': model => model.transmissions > 1 ? 'M-1 went out again under the same name. The service kept one record, not two.' : 'M-1 has left, and the station keeps its copy until a matching receipt arrives.',
  Offline: () => 'The link is down. M-1 is safe in the station and will be sent again.',
};

export default function DeliveryLab() {
  const [{ model, message, changed }, setDelivery] = useState({ model: initialDelivery, message: 'No events delivered', changed: true });
  const deliver = (event, label) => setDelivery(previous => {
    const next = deliveryStep(previous.model, event);
    const moved = next !== previous.model;
    return { model: next, changed: moved, message: label + (moved ? ' · transition taken' : event === 'send' && previous.model.confirmations > 0 ? ' · fixture complete' : ' · ignored in this state') };
  });
  const down = model.state === 'Offline';
  return <ProjectLab result={changed ? meaning[model.state](model) : 'That event does nothing in this state, so the picture did not change.'}
    items={[['State', model.state], ['Pending record', model.pending ?? 'None'], ['Transmissions', model.transmissions], ['Records stored at service', model.storedRecords], ['Confirmations', model.confirmations], ['Latest event', message]]}
    caption="One report and one event at a time. The first send always reaches the service, and the service recognises a repeated name. There is no clock and no queue. Use Reset to send a new M-1.">
    <PlotStage formula="Where the report is now" status={changed ? undefined : 'no change'}>
      <Drawing height={236} maxWidth={560} label={`The station is ${model.state.toLowerCase()}. ${model.pending ? 'It keeps a copy of M-1.' : 'It keeps no copy.'} The link is ${down ? 'down' : 'up'}. The service holds ${model.storedRecords ? 'M-1' : 'nothing'}.`}>{width => {
        const right = width - 52;
        return <>{states.map(([id, name, color], index) => { const w = Math.min(104, (width - 32) / 3); return <Cell key={id} x={width / 2 + (index - 1.5) * (w + 6) + 3} y={10} w={w} h={30} color={color} strong={model.state === id} dash={model.state === id ? undefined : '4 3'}>{name}</Cell>; })}
          <StreamStation x={width < 340 ? 4 : 14} y={58} s={width < 340 ? 0.8 : 1} quiet={down} /><Device kind="server" x={right} y={100} tone={tone.proof} /><Mark x={right} y={140}>service</Mark>
          {down ? <><path d={`M112 100H${(112 + right - 30) / 2 - 14}M${(112 + right - 30) / 2 + 14} 100H${right - 30}`} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 5" /><Cross x={(112 + right - 30) / 2} y={100} size={8} /><Mark x={(112 + right - 30) / 2} y={80} color={tone.fault}>link down</Mark></>
            : <><Arrow x1={112} y1={92} x2={right - 30} y2={92} color={model.pending ? tone.work : c.muted} width={model.pending ? 3 : 1.6} /><Arrow x1={right - 30} y1={112} x2={112} y2={112} color={model.confirmations ? tone.proof : c.muted} width={model.confirmations ? 3 : 1.6} dashed={model.confirmations ? undefined : '4 4'} /><Mark x={(82 + right) / 2} y={82}>{model.transmissions ? `sent ${['', 'once', 'twice'][model.transmissions] ?? model.transmissions + ' times'}` : 'link up'}</Mark><Note x={(82 + right) / 2} y={132}>{model.confirmations ? 'receipt M-1' : 'no receipt'}</Note></>}
          <Page x={10} y={176} w={112} h={46} color={model.pending ? tone.limit : tone.frame} strong={Boolean(model.pending)} dash={model.pending ? undefined : '4 3'} title="local copy" lines={[model.pending ?? 'empty']} />
          <Page x={width - 122} y={176} w={112} h={46} color={model.storedRecords ? tone.proof : tone.frame} strong={model.storedRecords > 0} dash={model.storedRecords ? undefined : '4 3'} title="saved" lines={[model.storedRecords ? 'M-1, one record' : 'nothing yet']} /></>;
      }}</Drawing>
    </PlotStage>
    <div aria-label="Delivery events" role="group" className="project-events">
      {deliveryEvents.map(([event, label]) => <button key={event} type="button" className="button" onClick={() => deliver(event, label)}>{label}</button>)}
    </div>
  </ProjectLab>;
}
