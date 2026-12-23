import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { deliverPackets } from './models.js';
import './network-labs.css';

const names = { udp: 'UDP', tcp: 'TCP, one stream', quic: 'QUIC, two streams' };
const end = 140;

function DeliveryDrawing({ packets, transport }) {
  return <Drawing height={44 + packets.length * 38 + 32} label={`${names[transport]}. ` + packets.map(packet => packet.readableAt === null
    ? `Packet ${packet.id} never arrives.` : `Packet ${packet.id} is readable at ${packet.readableAt} milliseconds.`).join(' ')}>
    {(width, height) => {
      const left = 78;
      const px = time => left + time * (width - left - 14) / end;
      const base = height - 38;
      return <>
        {[0, 40, 80, 120].map(time => <g key={time}>
          <line x1={px(time)} x2={px(time)} y1="14" y2={base} stroke={c.grid} />
          <Label x={px(time)} y={base + 17} size={13} mono weight={500} tone={c.muted}>{time}</Label>
        </g>)}
        <Label x={(left + width) / 2} y={height - 4} size={13} tone={c.muted}>time since first send (ms)</Label>
        {packets.map((packet, index) => {
          const y = 28 + index * 38;
          const tone = packet.kind === 'alert' ? c.accent : c.primary;
          const waits = packet.readableAt !== null && packet.readableAt > packet.arrivesAt;
          return <g key={packet.id}>
            <Label x={8} y={y + 5} anchor="start" size={13} tone={tone}>{packet.id + ' ' + packet.kind}</Label>
            <line x1={px(packet.sentAt)} x2={px(packet.lost ? packet.sentAt + 12 : packet.arrivesAt)} y1={y} y2={y} stroke={tone} strokeWidth="2.4" />
            <circle cx={px(packet.sentAt)} cy={y} r="4" fill={tone} />
            {packet.lost && <Cross x={px(packet.sentAt + 16)} y={y} />}
            {packet.lost && packet.arrivesAt !== null && <line x1={px(packet.arrivesAt - 25)} x2={px(packet.arrivesAt)} y1={y} y2={y} stroke={tone} strokeWidth="2.4" strokeDasharray="6 4" />}
            {waits && <rect x={px(packet.arrivesAt)} y={y - 9} width={px(packet.readableAt) - px(packet.arrivesAt)} height="18" fill={c.warning} fillOpacity=".3" stroke={c.warning} strokeDasharray="3 2" />}
            {packet.readableAt === null ? <Label x={px(packet.sentAt + 24)} y={y + 5} anchor="start" size={13} tone={c.danger}>gone</Label>
              : <circle cx={px(packet.readableAt)} cy={y} r="7" fill={c.secondary} stroke={c.plot} strokeWidth="2" />}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function LossLab() {
  const [transport, setTransport] = useState('tcp');
  const [lostId, setLostId] = useState(2);
  const packets = deliverPackets(transport, lostId);
  const alert = packets[2];
  const delay = alert.readableAt === null ? null : alert.readableAt - alert.arrivesAt;
  const waiting = packets.filter(packet => packet.readableAt !== null && packet.readableAt > packet.arrivesAt).length;
  const lastReadable = packets.some(packet => packet.readableAt === null) ? 'never' : Math.max(...packets.map(packet => packet.readableAt)) + ' ms';
  const message = alert.readableAt === null ? 'The first alert was lost, and UDP does not send it again.'
    : alert.lost ? 'The first alert itself was lost, so it has to be sent again.'
      : delay > 0 ? `The first alert arrived at ${alert.arrivesAt} ms but had to wait for packet ${lostId}. The program could read it at ${alert.readableAt} ms.`
        : `The first alert could be read as soon as it arrived, at ${alert.arrivesAt} ms.`;
  return (
    <LabInstrument className="network-lab">
      <Segmented label="Transport" value={transport} onChange={setTransport} options={[['udp', 'UDP'], ['tcp', 'TCP'], ['quic', 'QUIC']]} />
      <PlotStage formula="when can the program read it?" status={waiting ? `${waiting} held back` : 'None held back'} tone={waiting ? 'signal' : 'success'}>
        <DeliveryDrawing packets={packets} transport={transport} />
      </PlotStage>
      <Legend items={[['Travelling', c.primary], ['Sent again', c.primary, 'dashed'], ['Arrived, but waiting', c.warning, 'band'], ['Program can read it', c.secondary, 'marker']]} />
      <ControlGroup title="Choose the loss">
        <Slider name="Packet to lose" value={lostId} min={0} max={6} format={value => value === 0 ? 'none' : 'packet ' + value} onChange={setLostId} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="network-event">{message}</p>
        <Metrics items={[
          ['Packets readable', packets.filter(packet => packet.readableAt !== null).length + ' of 6'],
          ['First alert readable', alert.readableAt === null ? 'never' : alert.readableAt + ' ms'],
          ['All six readable', lastReadable],
        ]} />
      </div>
      <p className="lab-caption">Packets leave 10 ms apart on a path that takes 25 ms each way. A resent packet arrives one 50 ms round trip late. The QUIC case puts alerts and bulk on separate streams. Real recovery times depend on the implementation, and all streams still share one path.</p>
    </LabInstrument>
  );
}
