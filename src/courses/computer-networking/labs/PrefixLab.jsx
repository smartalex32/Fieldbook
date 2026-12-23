import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { exampleHosts, ipv4Prefix, longestMatch, stationRoutes } from './models.js';
import './network-labs.css';

function assignmentNote(length, interior) {
  if (length === 0) return 'Matches every IPv4 address, so it is used as a default route and never as one subnet';
  if (length < 8) return 'Covers many separate networks. A block this short is used in routes and never as one subnet';
  if (length === 32) return 'Single address';
  if (length === 31) return 'Both addresses on a point-to-point link';
  return interior.toLocaleString('en') + ' interior addresses if used as one conventional subnet';
}

const octets = address => address.split('.').map(Number);
const bitsOf = address => octets(address).flatMap(octet => octet.toString(2).padStart(8, '0').split('').map(Number));

function BitDrawing({ address, length, block }) {
  const bits = bitsOf(address);
  // Show the octet where the prefix ends, because that is where the block boundaries fall.
  const active = Math.min(3, Math.floor(Math.max(0, length - 1) / 8));
  const low = octets(block.first)[active];
  const high = octets(block.last)[active];
  const value = octets(address)[active];
  return <Drawing height={276} label={`${address} with ${length} leading bits fixed. The block runs from ${block.first} to ${block.last}.`}>
    {width => {
      const gutter = 42;
      const cell = Math.min(42, (width - gutter - 10) / 8);
      const px = octet => 14 + octet * (width - 28) / 256;
      const centre = Math.min(width - 24, Math.max(24, px(value + 0.5)));
      return <>
        {[0, 1, 2, 3].map(row => <g key={row}>
          <Label x={gutter - 8} y={27 + row * 34} anchor="end" size={13} mono>{octets(address)[row]}</Label>
          {bits.slice(row * 8, row * 8 + 8).map((bit, column) => {
            const fixed = row * 8 + column < length;
            return <g key={column}>
              <rect x={gutter + column * cell} y={8 + row * 34} width={cell - 3} height="28" rx="3" fill={fixed ? c.primary : c.accent}
                fillOpacity={fixed ? 0.3 : 0.05} stroke={fixed ? c.primary : c.accent} strokeWidth="1.5" strokeDasharray={fixed ? undefined : '3 3'} />
              <Label x={gutter + column * cell + (cell - 3) / 2} y={27 + row * 34} size={13} mono halo="none">{bit}</Label>
            </g>;
          })}
        </g>)}
        <Label x={8} y={164} anchor="start" size={13} tone={c.primary}>solid: fixed network bits</Label>
        <Label x={8} y={182} anchor="start" size={13} tone={c.accent}>dashed: free to vary</Label>
        <rect x={px(0)} y="214" width={px(256) - px(0)} height="24" fill={c.axis} fillOpacity=".12" stroke={c.axis} />
        <rect x={px(low)} y="214" width={Math.max(3, px(high + 1) - px(low))} height="24" fill={c.primary} fillOpacity=".4" stroke={c.primary} strokeWidth="1.8" />
        <path d={`M${px(value + 0.5)} 208V244`} stroke={c.accent} strokeWidth="2.6" />
        <Label x={centre} y={203} size={13} mono tone={c.accent}>{value}</Label>
        {[0, 64, 128, 192].map(tick => <Label key={tick} x={px(tick)} y={256} size={13} mono weight={500} tone={c.muted} anchor={tick ? 'middle' : 'start'}>{tick}</Label>)}
        <Label x={px(256)} y={256} size={13} mono weight={500} tone={c.muted} anchor="end">255</Label>
        <Label x={width / 2} y={272} size={13} tone={c.muted}>{`octet ${active + 1}: the block covers ${low === high ? low : low + ' to ' + high}`}</Label>
      </>;
    }}
  </Drawing>;
}

function RouteDrawing({ address, winner }) {
  const matches = stationRoutes.map(route => ipv4Prefix(address, route.length).first === ipv4Prefix(route.prefix, route.length).first);
  return <Drawing height={stationRoutes.length * 48 + 8} label={`Route lookup for ${address}. ${winner.prefix}/${winner.length} is the longest match.`}>
    {width => stationRoutes.map((route, index) => {
      const y = 8 + index * 48;
      const wins = route === winner;
      const tone = wins ? c.secondary : matches[index] ? c.primary : c.axis;
      return <g key={route.prefix + route.length}>
        <Label x={8} y={y + 13} anchor="start" size={13} mono tone={matches[index] ? c.ink : c.muted}>{route.prefix}/{route.length}</Label>
        <Label x={width - 8} y={y + 13} anchor="end" size={13} weight={wins ? 750 : 550} tone={wins ? tone : c.muted}>{wins ? 'longest: wins' : matches[index] ? 'matches' : 'no match'}</Label>
        <rect x="8" y={y + 20} width={width - 16} height="12" rx="3" fill={c.axis} fillOpacity=".12" />
        <rect x="8" y={y + 20} width={Math.max(3, (width - 16) * route.length / 32)} height="12" rx="3" fill={tone} fillOpacity={wins ? 0.8 : 0.3} stroke={tone} strokeDasharray={matches[index] ? undefined : '3 3'} />
      </g>;
    })}
  </Drawing>;
}

export default function PrefixLab() {
  const [address, setAddress] = useState(exampleHosts[0]);
  const [length, setLength] = useState(26);
  const block = ipv4Prefix(address, length);
  const route = longestMatch(address);
  return (
    <LabInstrument className="network-lab">
      <PlotStage formula={`2^(32 − ${length}) = ${block.addressCount.toLocaleString('en')} addresses`} status={'/' + length}>
        <BitDrawing address={address} length={length} block={block} />
      </PlotStage>
      <ControlGroup title="Choose an address and a prefix">
        <label className="lab-control network-select">
          <span>Documentation address</span>
          <select value={address} onChange={event => setAddress(event.target.value)}>
            {exampleHosts.map(example => <option key={example}>{example}</option>)}
          </select>
        </label>
        <Slider name="Prefix length" value={length} min={0} max={32}
          format={value => '/' + value + ' · ' + value + ' bits fixed'} onChange={setLength} />
      </ControlGroup>
      <div aria-live="polite">
        <Metrics items={[
          ['Prefix', block.first + '/' + length], ['Mask', block.mask],
          ['Last address', block.last], ['Inclusive size', block.addressCount.toLocaleString('en') + ' addresses'],
        ]} />
        <p>{assignmentNote(length, block.interiorCount)}.</p>
      </div>
      <PlotStage formula="fixed bits in each installed route" captionLeft="The slider does not change these routes">
        <RouteDrawing address={address} winner={route} />
      </PlotStage>
      <p aria-live="polite"><strong>Independent route lookup</strong> The station’s fixed table selects {route.prefix}/{route.length} ({route.via.toLowerCase()}) for {address}. The slider changes the range calculation only.</p>
      <p className="lab-caption">The model shows IPv4 alignment and conventional subnet boundaries. Large ranges can include addresses with other purposes. Only the listed documentation addresses are inputs.</p>
    </LabInstrument>
  );
}
