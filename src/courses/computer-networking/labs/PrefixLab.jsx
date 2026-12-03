import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { exampleHosts, ipv4Prefix, longestMatch } from './models.js';
import './network-labs.css';

function assignmentNote(length, interior) {
  if (length === 32) return 'Single address';
  if (length === 31) return 'Both addresses on a point-to-point link';
  return interior.toLocaleString('en') + ' interior addresses if used as one conventional subnet';
}

export default function PrefixLab() {
  const [address, setAddress] = useState(exampleHosts[0]);
  const [length, setLength] = useState(26);
  const block = ipv4Prefix(address, length);
  const route = longestMatch(address);
  return (
    <div className="extra-lab">
      <div className="lab-controls">
        <label className="lab-control network-select">
          <span>Documentation address</span>
          <select value={address} onChange={event => setAddress(event.target.value)}>
            {exampleHosts.map(example => <option key={example}>{example}</option>)}
          </select>
        </label>
        <Slider name="Prefix length" value={length} min={0} max={32}
          format={value => '/' + value + ' · ' + value + ' bits fixed'} onChange={setLength} />
      </div>
      <div aria-live="polite">
        <Metrics items={[
          ['Prefix', block.first + '/' + length], ['Mask', block.mask],
          ['Last address', block.last], ['Inclusive size', block.addressCount.toLocaleString('en') + ' addresses'],
        ]} />
        <p>{assignmentNote(length, block.interiorCount)}.</p>
        <p><strong>Independent route lookup</strong> The station’s fixed table selects {route.prefix}/{route.length} ({route.via.toLowerCase()}) for {address}. The slider changes the range calculation only.</p>
      </div>
      <p className="lab-caption">The model shows IPv4 alignment and conventional subnet boundaries. Large ranges can include addresses with other purposes. Only the listed documentation addresses are inputs.</p>
    </div>
  );
}
