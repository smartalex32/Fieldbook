import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Ledger, Select } from '../../../components/lab/SystemPlot.jsx';
import { Signal, tone } from '../figures/parts.jsx';
import { serialFrame } from './serial-model.js';
import './emb-labs.css';

const hex = value => '0x' + value.toString(16).toUpperCase().padStart(2, '0');
const wires = { UART: ['TX'], SPI: ['CS', 'SCLK', 'MOSI'], 'I²C': ['SCL', 'SDA'] };
const wireNames = { TX: 'Data', CS: 'Select', SCLK: 'Clock', MOSI: 'Data', SCL: 'Clock', SDA: 'Data' };
const isReply = field => field === 'ACK' || field === 'NACK';

function groups(protocol, samples) {
  const span = (label, first, last) => ({ label, from: samples[first].time, to: samples[last].time });
  if (protocol === 'UART') return [span('start', 0, 0), span('data', 1, 8), span('stop', 9, 9)];
  if (protocol === 'SPI') return [span('data', 0, 7)];
  return [span('address', 0, 6), span('W', 7, 7), ...(samples.length > 9 ? [span('data', 9, 16)] : [])];
}

function WaveDrawing({ protocol, frame, reached }) {
  const names = wires[protocol];
  const seen = frame.samples.slice(0, reached);
  const now = reached === frame.samples.length ? frame.end : reached ? seen.at(-1).time : 0;
  const current = seen.at(-1);
  const cells = Array.from({ length: 8 }, (_, index) => seen.find(({ field }) => field === 'D' + (7 - index)));
  const bottom = 18 + names.length * 44;
  return <Drawing height={bottom + 142} label={`${protocol} message, ${reached} of ${frame.samples.length} bits read. ${current ? `The last one is ${current.field} with the value ${current.value}.` : ''}`}>
    {width => {
      const x = time => 54 + time * (width - 62) / frame.end;
      const cell = Math.min(38, (width - 16) / 8);
      const left = (width - cell * 8) / 2;
      const top = name => 18 + names.indexOf(name) * 44;
      const data = names.at(-1);
      return <>
        {current && <line x1={x(current.time)} x2={x(current.time)} y1="8" y2={bottom - 8} stroke={tone.wait} strokeWidth="2" strokeDasharray="4 3" />}
        {names.map(name => {
          const { edges } = frame.lines.find(line => line.name === name);
          const wire = { x, high: top(name), low: top(name) + 26, color: name === data ? tone.signal : c.axis };
          return <g key={name}>
            <Label x={46} y={top(name) + 18} anchor="end" size={13}>{wireNames[name]}</Label>
            <Signal {...wire} edges={edges} end={frame.end} width={1.4} dash="2 3" />
            {now > 0 && <Signal {...wire} edges={edges.filter(([time]) => time <= now)} end={now} />}
          </g>;
        })}
        {frame.samples.map(({ time, field, value }, index) => <g key={time}>
          {index < reached && <circle cx={x(time)} cy={value ? top(data) : top(data) + 26} r="3.8" fill={isReply(field) ? tone.hardware : tone.cpu} />}
          <Label x={x(time)} y={bottom + 8} size={13} mono weight={index === reached - 1 ? 800 : 500}
            tone={index >= reached ? c.muted : isReply(field) ? tone.hardware : tone.cpu}>{index < reached ? value : '·'}</Label>
          {isReply(field) && <Label x={x(time)} y={bottom + 48} size={13} tone={tone.hardware}>{field}</Label>}
        </g>)}
        {groups(protocol, frame.samples).map(({ label, from, to }) => <g key={label}>
          <path d={`M${x(from) - 3} ${bottom + 14}H${x(to) + 3}`} stroke={c.axis} strokeWidth="1.6" />
          <Label x={(x(from) + x(to)) / 2} y={bottom + 29} size={13} tone={c.muted}>{label}</Label>
        </g>)}
        <Label x={left} y={bottom + 72} anchor="start" size={13} tone={tone.store}>{frame.data.length ? 'The data byte, highest bit first' : 'No data byte is sent'}</Label>
        {cells.map((sample, index) => <g key={index}>
          <rect x={left + index * cell} y={bottom + 82} width={cell} height="30" fill={sample ? tone.store : c.axis} fillOpacity={sample?.value ? 0.32 : 0.06}
            stroke={sample && sample === current ? tone.cpu : sample ? tone.store : c.axis} strokeWidth={sample && sample === current ? 3 : 1.4} strokeDasharray={sample ? undefined : '3 3'} />
          {sample && <Label x={left + (index + 0.5) * cell} y={bottom + 102} mono halo="none">{sample.value}</Label>}
          <Label x={left + (index + 0.5) * cell} y={bottom + 129} size={13} mono weight={500} tone={c.muted}>{7 - index}</Label>
        </g>)}
      </>;
    }}
  </Drawing>;
}

export default function SerialLab() {
  const [protocol, setProtocol] = useState('UART');
  const [byte, setByte] = useState(0x96);
  const [baud, setBaud] = useState('115200');
  const [cpol, setCpol] = useState(0);
  const [cpha, setCpha] = useState(0);
  const [address, setAddress] = useState(0x48);
  const [acknowledge, setAcknowledge] = useState('ack');
  const settings = { protocol, byte, baud: Number(baud), cpol, cpha, address, acknowledge };
  const frame = serialFrame(settings);
  const count = frame.samples.length;
  // The playhead runs from 0 to 1. A new protocol opens a few bits in, and a new response shows the whole message.
  const clock = usePlayhead({ duration: 1, rate: 0.12, step: 1 / count, initial: 3 / count });
  const chooseProtocol = next => {
    setProtocol(next);
    clock.seek(3 / serialFrame({ ...settings, protocol: next }).samples.length);
  };
  const reached = Math.floor(clock.time * count + 1e-6);
  const current = frame.samples[reached - 1];
  const describe = () => {
    if (!current) return protocol === 'UART' ? 'The line rests high until the start bit.' : protocol === 'SPI' ? 'Nothing is sent until the select line goes low.' : 'Both lines rest high until START.';
    if (current.field === 'START') return 'A 0 on the resting line marks the start.';
    if (current.field === 'STOP') return `The line is back at 1. The byte is ${hex(byte)}.`;
    if (current.field === 'W') return 'A 0 after the address means that the controller will write.';
    if (current.field === 'ACK') return 'The receiver pulls the line low to answer.';
    if (current.field === 'NACK') return `Nobody pulls the line low, so the ${reached === 9 ? 'address' : 'data'} is not acknowledged.`;
    return current.field.startsWith('A') ? `Address bit ${current.field[1]} is ${current.value}.` : `Data bit ${current.field[1]} is ${current.value}.`;
  };
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula={protocol} status={`${reached} of ${count} bits`} tone={current?.field === 'NACK' ? 'danger' : 'signal'}>
        <WaveDrawing protocol={protocol} frame={frame} reached={reached} />
      </PlotStage>
      <Legend items={[['Data wire', tone.signal], ['Bit is read', tone.cpu, 'dot'], ...(protocol === 'I²C' ? [['Answer from the receiver', tone.hardware, 'dot']] : []), ['Received byte', tone.store, 'band']]} />
      <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next bit" readout={`Bit ${reached} of ${count}`} />
      <Segmented label="Protocol" value={protocol} onChange={chooseProtocol} options={['UART', 'SPI', 'I²C'].map(name => [name, name])} />
      <ControlGroup title="Message">
        {frame.data.length > 0 && <Slider name="Data byte" value={byte} min={0} max={255} format={hex} onChange={setByte} />}
        {protocol === 'UART' && <Select name="Bits per second" value={baud} onChange={setBaud} options={['9600', '57600', '115200'].map(rate => [rate, Number(rate).toLocaleString('en-GB')])} />}
        {protocol === 'I²C' && <>
          <Slider name="Address" value={address} min={8} max={119} format={hex} onChange={setAddress} />
          <Select name="Receiver response" value={acknowledge} onChange={next => { setAcknowledge(next); clock.seek(1); }} options={[['ack', 'Answers both bytes'], ['address-nack', 'No answer to the address'], ['data-nack', 'No answer to the data']]} />
        </>}
      </ControlGroup>
      {protocol === 'SPI' && <ControlGroup title="Clock mode">
        <Segmented label="Clock rests" value={cpol} onChange={setCpol} options={[[0, 'Low (CPOL 0)'], [1, 'High (CPOL 1)']]} />
        <Segmented label="Read on the" value={cpha} onChange={setCpha} options={[[0, 'First edge (CPHA 0)'], [1, 'Second edge (CPHA 1)']]} />
      </ControlGroup>}
      <div aria-live={clock.playing ? 'off' : 'polite'}>
        <p className="emb-event">{describe()}</p>
      </div>
      <div role="status" aria-label="Decoded frame">
        <Metrics items={[
          ['Time on the wire', frame.frameTime.toFixed(1) + ' µs'],
          ['Data bits in the order sent', frame.data.join(' ') || 'No data sent'],
          ['Bits on the wire', protocol === 'UART' ? '1 start + 8 data + 1 stop' : protocol === 'SPI' ? '8 data' : `${count}, including ${count / 9 === 1 ? 'one answer' : 'two answers'}`],
        ]} />
      </div>
      <Ledger label="Read every bit as a table" columns={['Bit', 'Level', 'Read at (µs)']} rows={frame.samples.map(({ field, value, time }) => [field, value, time.toFixed(2)])} />
      <p className="lab-caption">{protocol === 'UART' ? `Each bit lasts ${(1e6 / Number(baud)).toFixed(2)} µs and is read in its middle.`
        : protocol === 'SPI' ? 'The clock runs at 1 MHz. The select line stays low for the whole message.'
          : 'The clock runs at 100 kHz. START is the data line falling while the clock is high, and STOP is the data line rising while the clock is high.'}</p>
    </LabInstrument>
  );
}
