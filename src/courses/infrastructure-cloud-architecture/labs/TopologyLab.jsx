import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import { traceRequest } from './models.js';
import {
  axis, cardFill, danger, SystemLab, ink, Ledger, muted, plotFill, SectionPlot, signal, success, T, Takeaway, wave,
} from '../../../components/lab/SystemPlot.jsx';

const topologyControls = [
  ['dns', 'Portal DNS resolves'],
  ['route', 'Route to the private app network'],
  ['ingress', 'Service ingress is allowed'],
  ['archiveRead', 'Workload can read the archive'],
];

// Drawing text for each model hop: short code, title, and the detail when it passes or blocks.
const hopDrawing = [
  { code: 'DNS', title: 'DNS lookup', pass: 'tiles.example → LB address', block: 'No DNS record' },
  { code: 'LB', title: 'Load balancer', pass: 'HTTPS 443 · healthy' },
  { code: 'RT', title: 'Route table', pass: '10.1.2.0/24 → peering', block: 'No route to the app subnet' },
  { code: 'SG', title: 'Security group', pass: 'Allow 8080 from LB group', block: 'No matching rule · dropped' },
  { code: 'APP', title: 'Tile application', pass: 'Cache miss → archive' },
  { code: 'IAM', title: 'Archive read', pass: 'GetObject tiles/* allowed', block: 'AccessDenied for this role' },
];

const hopsPerSecond = 1.4;

function layout(width) {
  const lineX = 34;
  const clientY = 30;
  const hopY = index => 92 + index * 69;
  return { lineX, clientY, hopY, labelX: 62, right: width - 12, height: hopY(5) + 44 };
}

/** Network boundary with its name sitting on the top edge, so it never meets the hop text below. */
function Boundary({ x, y, width, height, label, dash, tone = axis, labelX, anchor = 'start' }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="8" fill={tone} fillOpacity=".05" stroke={tone}
      strokeWidth="1.3" strokeDasharray={dash} />
    <rect x={labelX - 3 - (anchor === 'end' ? 121 : 0)} y={y - 7} width={anchor === 'end' ? 127 : Math.min(width - 51, label.length * 6.4 + 7)} height={14} fill={plotFill} />
    <T x={labelX} y={y + 4} anchor={anchor} size={11} weight={650} tone={muted}>{label}</T>
  </g>;
}

function HopGlyph({ x, y, code, status }) {
  const tone = status === 'Blocked' ? danger : status === 'Passed' ? wave : muted;
  return <g>
    <circle cx={x} cy={y} r="15" fill={plotFill} stroke={tone} strokeWidth={status === 'Blocked' ? 2.6 : 2}
      strokeDasharray={status === 'Not reached' ? '3 3' : undefined} />
    <circle cx={x} cy={y} r="15" fill={tone} fillOpacity={status === 'Not reached' ? 0 : 0.14} />
    <text x={x} y={y + 3.5} textAnchor="middle" style={{ fill: status === 'Not reached' ? muted : ink, fontSize: code.length > 2 ? 9 : 10.5, fontWeight: 700, stroke: 'none' }}>{code}</text>
  </g>;
}

function TopologyDrawing({ hops, stopIndex, progress }) {
  const blocked = hops.findIndex(hop => hop.status === 'Blocked');
  const summary = hops.map((hop, index) => `${hopDrawing[index].title}: ${hop.status}`).join('; ');
  return <SectionPlot height={width => layout(width).height}
    label={`Archive request path from the client through DNS, the load balancer, the route table, the security group, the tile application and the archive permission. ${summary}.${hops.at(-1).status === "Passed" ? " The reply goes back through the application and load balancer to the client." : ""}`}>
    {width => {
      const { lineX, clientY, hopY, labelX, right } = layout(width);
      const wide = width >= 430;
      const yAt = value => value <= 0 ? clientY + (hopY(0) - clientY) * (value + 1) : hopY(0) + (hopY(1) - hopY(0)) * value;
      // The packet rides just above the hop it has reached, so the hop code stays readable.
      const packetY = yAt(progress) - 22;
      const delivered = hops.at(-1).status === 'Passed';
      const vpcTop = hopY(1) - 41;
      const vpcBottom = hopY(4) + 30;
      return <>
        <Boundary x={8} y={vpcTop} width={right - 4} height={vpcBottom - vpcTop} label="Two linked networks" labelX={right - 10} anchor="end" />
        <Boundary x={16} y={hopY(1) - 22} width={right - 20} height={44} label="Public subnet" labelX={lineX + 24} dash="5 3" />
        <Boundary x={16} y={hopY(3) - 22} width={right - 20} height={hopY(4) - hopY(3) + 44} label="Private app subnet" labelX={lineX + 24} dash="5 3" />
        <Boundary x={8} y={hopY(5) - 30} width={right - 4} height={56} label="Regional object storage" labelX={lineX + 24} tone={signal} dash="2 3" />

        {/* Path segments: travelled by the packet, waiting, or cut off by an earlier block. */}
        {[-1, 0, 1, 2, 3, 4].map(from => {
          const to = from + 1;
          const y1 = from < 0 ? clientY + 14 : hopY(from) + 15;
          const y2 = hopY(to) - 15;
          const unreachable = blocked >= 0 && to > blocked;
          const travelled = progress >= to;
          return <g key={from}>
            <line x1={lineX} x2={lineX} y1={y1} y2={y2} stroke={unreachable ? muted : wave}
              strokeWidth={travelled ? 3 : 1.6} strokeDasharray={travelled ? undefined : unreachable ? '2 4' : '5 4'}
              strokeOpacity={unreachable ? 0.6 : 1} />
            {!unreachable && <path d={`M${lineX - 4} ${y2 - 7}l4 6 4-6`} fill="none" stroke={wave} strokeWidth="1.6" />}
          </g>;
        })}

        <rect x={lineX - 13} y={clientY - 12} width="26" height="17" rx="2" fill={cardFill} stroke={ink} strokeWidth="1.5" />
        <path d={`M${lineX - 17} ${clientY + 9}h34l-3 4h-28Z`} fill={cardFill} stroke={ink} strokeWidth="1.3" />
        <T x={labelX} y={clientY - 1} tone={ink} size={13} weight={650}>Client browser</T>
        <T x={labelX} y={clientY + 14} size={11}>GET /12/654/1583</T>

        {hops.map((hop, index) => {
          const { code, title, pass, block } = hopDrawing[index];
          const y = hopY(index);
          const detail = hop.status === 'Not reached' ? 'Not checked' : hop.status === 'Pending' ? 'Waiting' : hop.status === 'Blocked' ? block : pass;
          const statusTone = hop.status === 'Blocked' ? danger : hop.status === 'Passed' ? success : muted;
          return <g key={code}>
            <HopGlyph x={lineX} y={y} code={code} status={hop.status} />
            {hop.status === 'Blocked' && <path d={`M${lineX + 9} ${y - 22}l10 10m0-10-10 10`} stroke={danger} strokeWidth="2.6" strokeLinecap="round" />}
            <T x={labelX} y={y - 2} tone={hop.status === 'Not reached' ? muted : ink} size={13} weight={650}>{title}</T>
            <T x={labelX} y={y + 13} size={11} tone={hop.status === 'Blocked' ? danger : muted}>{detail}</T>
            {wide && <T x={right - 8} y={y - 2} anchor="end" size={11} weight={650} tone={statusTone}>{hop.status.toUpperCase()}</T>}
          </g>;
        })}

        {delivered && <>
          {[[5, 4], [4, 1], [1, -1]].map(([from, to]) => {
            const y = to < 0 ? clientY : hopY(to) + 6;
            return <path key={from} d={`M19 ${hopY(from) - 6}H3V${y}H17m-6-5 6 5-6 5`} fill="none" stroke={success} strokeWidth="2.2" />;
          })}
          <T x={labelX} y={62} tone={success} weight={650}>Tile returned</T>
        </>}
        {/* Keep the marker beside the path while it passes each code. */}
        <circle cx={Number.isInteger(progress) ? lineX : lineX + 20} cy={packetY} r="5" fill={progress >= stopIndex && blocked >= 0 ? danger : signal} stroke={plotFill} strokeWidth="2.5" />
      </>;
    }}
  </SectionPlot>;
}

export function TopologyLab() {
  const [permissions, setPermissions] = useState({ dns: true, route: true, ingress: true, archiveRead: true });
  const [cursor, setCursor] = useState(null);
  const [playing, setPlaying] = useState(false);
  const hops = traceRequest(permissions);
  const block = hops.find(hop => hop.status === 'Blocked');
  const blockedIndex = hops.indexOf(block);
  const stopIndex = block ? blockedIndex : hops.length - 1;
  const progress = cursor ?? stopIndex;
  const animating = cursor !== null && cursor < stopIndex;

  usePlayback({
    playing: playing && animating,
    onTick: dt => {
      const next = Math.min(stopIndex, progress + dt * hopsPerSecond);
      setCursor(next);
      if (next >= stopIndex) setPlaying(false);
    },
  });

  // Earlier hops shown as pending while the packet is still on its way.
  const shown = hops.map((hop, index) => index > progress + 1e-9 && hop.status !== 'Not reached'
    ? { ...hop, status: 'Pending' } : hop);
  const atHop = Math.max(-1, Math.floor(progress + 1e-9));
  const readout = atHop < 0 ? 'Leaving the client' : `Hop ${atHop + 1} of 6 · ${hopDrawing[atHop].title}`;

  return <SystemLab>
    <PlotStage formula="first failing check stops the request" status={animating ? 'Tracing request' : block ? `Blocked at ${hopDrawing[blockedIndex].title}` : 'Tile delivered'}
      tone={animating ? 'primary' : block ? 'danger' : 'success'} captionLeft="Cache miss · healthy load balancer" captionRight="Return traffic allowed">
      <TopologyDrawing hops={shown}
        stopIndex={stopIndex} progress={progress} />
      <PlaybackBar playing={playing && animating} readout={readout}
        onTogglePlay={() => {
          if (playing) { setPlaying(false); return; }
          if (cursor === null || cursor >= stopIndex) setCursor(-1);
          setPlaying(true);
        }}
        onStep={() => {
          setPlaying(false);
          setCursor(value => value === null || value >= stopIndex ? -1 : Math.min(stopIndex, Math.floor(value + 1e-9) + 1));
        }}
        stepLabel="Next hop"
        onReset={() => { setPlaying(false); setCursor(null); }} />
    </PlotStage>
    <ControlGroup title="Request conditions">
      {topologyControls.map(([id, label]) => <ChipToggle key={id} label={label} checked={permissions[id]}
        onChange={checked => {
          setPlaying(false);
          setCursor(null);
          setPermissions(previous => ({ ...previous, [id]: checked }));
        }} />)}
    </ControlGroup>
    <p role="status" className="system-status" data-tone={animating ? 'primary' : block ? 'danger' : 'success'}>
      {animating ? 'Follow each check as it happens.' : block ? 'First block · ' + block.label : 'The application reads the tile and the client receives it.'}
    </p>
    <Takeaway>{shown.filter(hop => hop.status === 'Passed').length} passed, {shown.filter(hop => hop.status === 'Blocked').length} blocked, {shown.filter(hop => hop.status === 'Pending' || hop.status === 'Not reached').length} untested. {animating ? 'More checks remain.' : block && blockedIndex < hops.length - 1 ? 'The block hides the result of later checks.' : block ? 'The request reaches storage but the read is denied.' : 'The tile makes the return trip.'}</Takeaway>
    <Ledger label="Archive request hops" columns={['Hop', 'Check', 'Status']}
      rows={shown.map((hop, index) => [index + 1, hop.label, hop.status])} />
    <p className="lab-caption">The downward path lists checks in order. Name lookup comes before the web request. On success the archive replies to the app, which returns the tile through the load balancer to the browser. Addresses and ports are examples.</p>
  </SystemLab>;
}
