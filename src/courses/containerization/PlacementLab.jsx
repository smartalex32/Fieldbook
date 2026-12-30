import React, { useId, useState } from 'react';
import { Metrics, Slider } from '../../components/lab/PlotKit.jsx';
import { PlotStage } from '../../components/lab/LabBench.jsx';
import { checkPlacement } from './models.js';
import { axis, ContainerLab, Controls, danger, FitDrawing, grid, Hatch, ink, Mark, muted, Scope, secondary, T, wave } from './LabParts.jsx';

const cpuScale = 1250;
const memoryScale = 1024;
const rowHeight = 74;

const shortfall = (node, cpu, memory) => [
  node.reasons.includes('zone') && 'zone rule',
  node.reasons.includes('CPU') && `CPU short ${cpu - node.cpu} m`,
  node.reasons.includes('memory') && `memory short ${memory - node.memory} MiB`,
].filter(Boolean).join(' · ');

function CapacityBar({ y, x0, x1, label, free, request, scale, unit, hatch, dimmed }) {
  const x = value => x0 + (x1 - x0) * Math.min(value, scale) / scale;
  const short = request > free;
  const text = `${free} ${unit} free`;
  const textEnd = Math.max(x(free), x(request)) + 6;
  const inside = textEnd + text.length * 7 > x1;
  return <g opacity={dimmed ? 0.55 : 1}>
    <T x={x0 - 8} y={y + 11} anchor="end" tone={ink} size={11.5} weight={600}>{label}</T>
    <rect x={x0} y={y} width={x1 - x0} height={14} rx="3" fill={grid} />
    <rect x={x0} y={y} width={x(free) - x0} height={14} rx="3" fill={secondary} fillOpacity="0.3" stroke={secondary} strokeWidth="1.2" />
    {short && <rect x={x(free)} y={y} width={x(request) - x(free)} height={14} fill={`url(#${hatch})`} stroke={danger} strokeWidth="1.2" />}
    <rect x={x0} y={y - 3} width={x(request) - x0} height={20} rx="3" fill="none" stroke={wave} strokeWidth="1.8" strokeDasharray="5 3" />
    <T x={inside ? x1 - 4 : textEnd} y={y + 11} anchor={inside ? 'end' : 'start'} size={11.5}
      tone={short ? danger : muted} weight={short ? 650 : 550}>{text}</T>
  </g>;
}

function PlacementDrawing({ nodes, cpu, memory, zone }) {
  const hatch = useId();
  const zones = ['East', 'West'];
  const frameHeight = zoneName => 28 + nodes.filter(node => node.zone === zoneName).length * rowHeight;
  const height = 40 + zones.reduce((sum, zoneName) => sum + frameHeight(zoneName) + 10, 0) + 100;
  const eligibleZone = node => !node.reasons.includes('zone');
  const largest = Math.max(...nodes.filter(eligibleZone).map(node => node.cpu));
  return <FitDrawing height={height}
    label={`Pod requesting ${cpu} m CPU and ${memory} MiB memory${zone ? ` in zone ${zone}` : ''}. ` +
      nodes.map(node => `${node.name} in ${node.zone}: ${node.cpu} m and ${node.memory} MiB free, ${node.reasons.length ? 'blocked by ' + node.reasons.join(' and ') : 'eligible'}.`).join(' ')}>
    {width => {
      const narrow = width < 420;
      const x0 = 74;
      const x1 = width - 16;
      let y = 40;
      const podLabel = `${cpu} m · ${memory} MiB · ${zone ? zone + ' only' : 'any zone'}`;
      return <>
        <defs><Hatch id={hatch} tone={danger} /></defs>
        <rect x={12} y={8} width={22} height={22} rx="5" fill={wave} fillOpacity="0.18" stroke={wave} strokeWidth="1.6" />
        <T x={23} y={23} anchor="middle" tone={wave} size={11} weight={700}>P</T>
        <T x={42} y={17} tone={ink} size={12} weight={700}>Pod request</T>
        <T x={42} y={31} tone={wave} size={11.5} weight={650}>{podLabel}</T>
        {!narrow && <g>
          <rect x={width - 186} y={9} width={20} height={9} rx="2" fill={secondary} fillOpacity="0.3" stroke={secondary} />
          <T x={width - 160} y={17} size={11}>free capacity</T>
          <rect x={width - 186} y={22} width={20} height={9} rx="2" fill="none" stroke={wave} strokeWidth="1.6" strokeDasharray="4 2" />
          <T x={width - 160} y={31} size={11}>requested</T>
          <rect x={width - 82} y={22} width={20} height={9} fill={`url(#${hatch})`} stroke={danger} />
          <T x={width - 56} y={31} size={11}>short</T>
        </g>}
        {zones.map(zoneName => {
          const top = y;
          const members = nodes.filter(node => node.zone === zoneName);
          const excluded = zone && zone !== zoneName;
          y += frameHeight(zoneName) + 10;
          return <g key={zoneName}>
            <rect x={6} y={top} width={width - 12} height={frameHeight(zoneName)} rx="8" fill={excluded ? danger : axis} fillOpacity={excluded ? 0.05 : 0.06}
              stroke={excluded ? danger : axis} strokeWidth="1.4" strokeDasharray="6 4" />
            <T x={16} y={top + 17} tone={excluded ? danger : muted} size={11.5} weight={700}>{`ZONE ${zoneName.toUpperCase()}`}</T>
            {excluded && <T x={width - 16} y={top + 17} anchor="end" tone={danger} size={11.5} weight={650}>excluded by zone rule</T>}
            {members.map((node, index) => {
              const rowTop = top + 26 + index * rowHeight;
              const blocked = node.reasons.length > 0;
              return <g key={node.name}>
                <Mark x={24} y={rowTop + 8} kind={blocked ? 'no' : 'ok'} r={6.5} />
                <T x={36} y={rowTop + 12} tone={ink} size={12.5} weight={700}>{node.name}</T>
                <T x={width - 16} y={rowTop + 12} anchor="end" tone={blocked ? danger : secondary} size={11.5} weight={650}>
                  {blocked ? (narrow ? 'blocked' : shortfall(node, cpu, memory)) : 'passes filters'}
                </T>
                <CapacityBar y={rowTop + 26} x0={x0} x1={x1} label="CPU" free={node.cpu} request={cpu} scale={cpuScale} unit="m" hatch={hatch} dimmed={excluded} />
                <CapacityBar y={rowTop + 52} x0={x0} x1={x1} label="Memory" free={node.memory} request={memory} scale={memoryScale} unit="MiB" hatch={hatch} dimmed={excluded} />
              </g>;
            })}
          </g>;
        })}
        {(() => {
          const total = nodes.reduce((sum, node) => sum + node.cpu, 0);
          const sx = value => 12 + (width - 24) * value / total;
          let start = 0;
          const top = y + 22;
          return <g>
            <T x={12} y={y + 10} tone={ink} size={11.5} weight={700}>SPARE CPU, ALL NODES</T>
            <T x={width - 12} y={y + 10} anchor="end" size={11.5}>{`sum ${total.toLocaleString('en')} m`}</T>
            {nodes.map(node => {
              const from = start;
              start += node.cpu;
              const fits = eligibleZone(node) && node.cpu >= cpu;
              return <g key={node.name}>
                <rect x={sx(from) + 1} y={top} width={sx(start) - sx(from) - 2} height={20} rx="3"
                  fill={eligibleZone(node) ? secondary : `url(#${hatch})`} fillOpacity={eligibleZone(node) ? 0.28 : 1}
                  stroke={fits ? secondary : danger} strokeWidth="1.3" />
                <T x={(sx(from) + sx(start)) / 2} y={top + 14} anchor="middle" tone={ink} size={11} weight={650}>
                  {sx(start) - sx(from) > 74 ? `${node.name.replace('Node ', '')} · ${node.cpu} m` : node.name.replace('Node ', '')}
                </T>
              </g>;
            })}
            <line x1={sx(Math.min(cpu, total))} x2={sx(Math.min(cpu, total))} y1={top - 4} y2={top + 26} stroke={wave} strokeWidth="2" />
            <T x={sx(Math.min(cpu, total))} y={top + 40} anchor={cpu / total > 0.7 ? 'end' : 'start'} tone={wave} size={11.5} weight={650}>
              {`request ${cpu} m`}
            </T>
            <T x={12} y={top + 58} size={11.5} tone={largest >= cpu ? secondary : danger} weight={650}>
              {narrow ? `largest allowed node: ${largest} m` : `largest node allowed by the zone rule: ${largest} m`}
            </T>
          </g>;
        })()}
      </>;
    }}
  </FitDrawing>;
}

export default function PlacementLab() {
  const [cpu, setCpu] = useState(500);
  const [memory, setMemory] = useState(256);
  const [zone, setZone] = useState('');
  const nodes = checkPlacement(cpu, memory, zone);
  const eligible = nodes.filter(node => !node.reasons.length).map(node => node.name);
  const spare = nodes.reduce((total, node) => total + node.cpu, 0);

  return <ContainerLab>
    <PlotStage formula="fits if request ≤ free, per node" statusLive
      status={eligible.length ? `${eligible.length} of ${nodes.length} nodes pass the filters` : 'Pending: no single node fits'}
      tone={eligible.length ? 'success' : 'danger'}
      captionLeft="Free capacity after existing requests" captionRight="CPU scale 1,250 m · memory scale 1,024 MiB">
      <PlacementDrawing nodes={nodes} cpu={cpu} memory={memory} zone={zone} />
    </PlotStage>
    <Controls>
      <Slider name="CPU request" value={cpu} min={250} max={1250} step={250}
        format={value => `${value} m`} onChange={setCpu} />
      <Slider name="Memory request" value={memory} min={128} max={1024} step={128}
        format={value => `${value} MiB`} onChange={setMemory} />
      <label className="lab-control extra-control">
        <span>Placement rule</span>
        <select value={zone} onChange={event => setZone(event.target.value)}>
          <option value="">Any zone</option>
          <option value="East">Zone East only</option>
          <option value="West">Zone West only</option>
        </select>
      </label>
    </Controls>
    <Metrics items={[
      ['Total spare CPU', `${spare.toLocaleString('en')} m`],
      ['Eligible nodes', eligible.join(', ') || 'None', eligible.length ? 'success' : 'danger'],
    ]} />
    <ul className="ctr-verdicts" aria-label="Node checks">
      {nodes.map(node => <li key={node.name} data-blocked={node.reasons.length > 0}>
        <strong>{node.name} · zone {node.zone}</strong>
        {node.cpu} m CPU and {node.memory} MiB free. {node.reasons.length ? `Blocked by ${shortfall(node, cpu, memory)}.` : 'Eligible.'}
      </li>)}
    </ul>
    <p className="lab-caption"><strong>Takeaway.</strong> The sum of spare CPU can be far larger than the request while no single node has room. The CPU, the memory and the zone rule must all fit on the same node.</p>
    <Scope>This snapshot filters on CPU, memory and the selected zone. Real scheduling also applies other placement rules, changing node state and scoring among the nodes that pass.</Scope>
  </ContainerLab>;
}
