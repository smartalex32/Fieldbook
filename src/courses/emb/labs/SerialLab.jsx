import './emb-labs.css';
import React, { useState } from 'react';
import { Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { levelsPath, Trace } from './Trace.jsx';
import { serialFrame } from './serial-model.js';

const hex = value => '0x' + value.toString(16).toUpperCase().padStart(2, '0');

export default function SerialLab() {
  const [protocol, setProtocol] = useState('UART');
  const [byte, setByte] = useState(0xA5);
  const [baud, setBaud] = useState(115200);
  const [cpol, setCpol] = useState(0);
  const [cpha, setCpha] = useState(0);
  const [address, setAddress] = useState(0x48);
  const [acknowledge, setAcknowledge] = useState('ack');
  const frame = serialFrame({ protocol, byte, baud, cpol, cpha, address, acknowledge });
  const ticks = Array.from({ length: 6 }, (_, i) => Number((frame.end * i / 5).toFixed(1)));

  return (
    <>
      <div className="emb-controls">
        <label>Protocol <select value={protocol} onChange={event => setProtocol(event.target.value)}>
          {['UART', 'SPI', 'I²C'].map(name => <option key={name}>{name}</option>)}
        </select></label>
        {protocol === 'UART' && (
          <label>UART baud <select value={baud} onChange={event => setBaud(Number(event.target.value))}>
            {[9600, 19200, 57600, 115200].map(rate => <option key={rate}>{rate}</option>)}
          </select></label>
        )}
        {protocol === 'SPI' && (
          <>
            <label><input type="checkbox" checked={cpol === 1}
              onChange={event => setCpol(Number(event.target.checked))} /> CPOL = 1 (idle high)</label>
            <label><input type="checkbox" checked={cpha === 1}
              onChange={event => setCpha(Number(event.target.checked))} /> CPHA = 1 (sample trailing)</label>
          </>
        )}
        {protocol === 'I²C' && (
          <label>Receiver response <select value={acknowledge} onChange={event => setAcknowledge(event.target.value)}>
            <option value="ack">Acknowledge both bytes</option>
            <option value="address-nack">NACK the address</option>
            <option value="data-nack">NACK the data</option>
          </select></label>
        )}
      </div>
      <Slider name="Payload byte" value={byte} min={0} max={255} format={value => value + ' (' + hex(value) + ')'}
        onChange={setByte} />
      {protocol === 'I²C' && (
        <Slider name="I²C 7-bit address" value={address} min={8} max={119} format={hex} onChange={setAddress} />
      )}
      <Trace label={protocol + ' logic analyser. The decoder table lists the sampled bits and times.'}
        duration={frame.end} ticks={ticks} units="Time (µs)"
        markers={protocol === 'I²C' ? [{ time: frame.start, label: 'S' }, { time: frame.stop, label: 'P' }] : []}
        rows={frame.lines.map(({ name, edges }) => ({
          name,
          draw: (x, y) => (
            <g>
              <path d={levelsPath(edges, frame.end, x, value => y + (value ? -4 : 10))}
                fill="none" stroke={color.teal} strokeWidth="2.5" />
              {frame.samples.filter(sample => sample.line === name).map(({ time, field, value }) => (
                <g key={field + time}>
                  <circle cx={x(time)} cy={y + (value ? -4 : 10)} r="3" fill={color.amber} stroke="var(--text)" />
                  <text x={x(time)} y={y - 10} textAnchor="middle">{field}</text>
                </g>
              ))}
            </g>
          ),
        }))} />
      {protocol === 'I²C' && acknowledge === 'address-nack' && (
        <p>The first nine SCL rising edges sample address, direction and NACK. The last rise prepares STOP and carries no sampled bit.</p>
      )}
      <div role="status" aria-label="Decoded frame">
        <Metrics items={[
          ['Wire duration', frame.frameTime.toFixed(2) + ' µs'],
          ['Payload bits clocked in order', frame.data.join(' ') || 'No data sent'],
          ['Framing', protocol === 'UART' ? '8N1, RX idle'
            : protocol === 'SPI' ? '1 MHz, active-low chip select'
            : '100 kHz write, START to STOP'],
        ]} />
      </div>
      <details>
        <summary>Read decoder table</summary>
        <div className="emb-table">
          <table><caption>Sample points in time order</caption>
            <thead><tr><th scope="col">Field</th><th scope="col">Level</th><th scope="col">Time (µs)</th></tr></thead>
            <tbody>{frame.samples.map(sample => <tr key={sample.time}>
              <th scope="row">{sample.field}</th><td>{sample.value}</td><td>{sample.time.toFixed(2)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </details>
    </>
  );
}
