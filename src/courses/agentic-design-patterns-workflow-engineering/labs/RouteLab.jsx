import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  cardFill, danger, ink, Ledger, muted, plotFill, SectionPlot, Select, success, SystemLab, T, Takeaway, wave,
} from '../../../components/lab/SystemPlot.jsx';
import { acceptedUnits, routeRequest, runReportChain } from './models.js';

const unitOptions = [['mm', 'mm · millimetres'], ['in', 'in · inches'], ['missing', 'Missing']];

const tickets = { data: '“Day 12 is blank”', documentation: '“Typo in §4.2”', uncertain: '“Numbers look odd”' };

/** What each chain step holds, so the reading can be followed through the cards. */
function chainContents(unit, accepted) {
  return {
    extract: 'reads “14' + (unit === 'missing' ? '”' : ` ${unit}”`),
    gate: 'accepts ' + acceptedUnits.join(', '),
    format: accepted ? `“14 ${unit} of rain”` : 'nothing arrives',
    report: accepted ? 'for fixture review' : 'nothing sent',
  };
}

function Head({ x, y, dir = 'right', tone }) {
  const d = dir === 'right' ? `M${x - 8} ${y - 5}L${x} ${y}L${x - 8} ${y + 5}Z` : `M${x - 5} ${y - 8}L${x} ${y}L${x + 5} ${y - 8}Z`;
  return <path d={d} fill={tone} />;
}

function StatusMark({ x, y, status }) {
  if (status === 'Blocked') {
    return <path d={`M${x - 5} ${y - 5}l10 10m0-10-10 10`} stroke={danger} strokeWidth="2.6" strokeLinecap="round" />;
  }
  if (status === 'Not reached' || status === 'Not taken') {
    return <circle cx={x} cy={y} r="5" fill="none" stroke={muted} strokeWidth="1.5" strokeDasharray="2 2" />;
  }
  return <path d={`M${x - 5} ${y}l3.5 4 6.5-8`} fill="none" stroke={success} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />;
}

/** Card whose outline, fill and status word all say whether it is active, blocked or idle. */
function Card({ x, y, width, height, state, lines }) {
  const active = state === 'active';
  const blocked = state === 'blocked';
  const stroke = blocked ? danger : active ? wave : muted;
  const textTone = active || blocked ? ink : muted;
  const [top, middle, status] = lines;
  const step = height / 3.4;
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="7" fill={active ? wave : blocked ? danger : cardFill}
      fillOpacity={active || blocked ? 0.1 : 0.5} />
    <rect x={x} y={y} width={width} height={height} rx="7" fill="none" stroke={stroke}
      strokeWidth={active || blocked ? 2.4 : 1.4} strokeDasharray={active || blocked ? undefined : '5 4'} />
    <T x={x + 12} y={y + step} size={13} weight={650} tone={textTone}>{top}</T>
    <T x={x + 12} y={y + step * 1.95} size={11} tone={muted}>{middle}</T>
    <StatusMark x={x + 17} y={y + step * 2.85 - 4} status={status.word} />
    <T x={x + 28} y={y + step * 2.85} size={11} weight={700} tone={blocked ? danger : textTone}>{status.word.toUpperCase()}</T>
  </g>;
}

function RouterDrawing({ route }) {
  const selected = route.branches.findIndex(branch => branch.selected);
  const summary = route.branches.map(branch => `${branch.label} to ${branch.destination}: ${branch.selected ? 'selected' : 'not taken'}`).join('; ');
  return <SectionPlot height={width => width >= 540 ? 240 : 336}
    label={`Router for a ${route.branches[selected].label.toLowerCase()} request. ${summary}.`}>
    {width => {
      const wide = width >= 540;
      const requestLabel = route.branches[selected].label;
      const card = (branch, x, y, w, h) => <Card key={branch.request} x={x} y={y} width={w} height={h}
        state={branch.selected ? 'active' : 'idle'}
        lines={[branch.destination, branch.selected ? 'gets ' + tickets[branch.request] : 'if ' + branch.label.toLowerCase(), { word: branch.selected ? 'Selected route' : 'Not taken' }]} />;

      if (wide) {
        const cy = 120;
        const dx = 244;
        const cardW = Math.min(250, width - 330);
        const cardX = width - 8 - cardW;
        const ys = [44, 120, 196];
        return <>
          <Card x={8} y={cy - 33} width={176} height={66} state="active" lines={[requestLabel, tickets[route.request], { word: 'Classified' }]} />
          <line x1={184} x2={dx - 30} y1={cy} y2={cy} stroke={wave} strokeWidth="3" />
          <Head x={dx - 29} y={cy} tone={wave} />
          <path d={`M${dx} ${cy - 28}L${dx + 28} ${cy}L${dx} ${cy + 28}L${dx - 28} ${cy}Z`} fill={plotFill} stroke={ink} strokeWidth="1.8" />
          <T x={dx} y={cy + 4} anchor="middle" size={11} weight={700} tone={ink}>Router</T>
          {route.branches.map((branch, index) => {
            const y = ys[index];
            const tone = branch.selected ? wave : muted;
            return <g key={branch.request}>
              <path d={`M${dx + 28} ${cy}C${dx + 70} ${cy} ${cardX - 50} ${y} ${cardX - 2} ${y}`} fill="none" stroke={tone}
                strokeWidth={branch.selected ? 3 : 1.5} strokeDasharray={branch.selected ? undefined : '5 5'} strokeOpacity={branch.selected ? 1 : 0.8} />
              {branch.selected && <Head x={cardX - 1} y={y} tone={wave} />}
            </g>;
          })}
          {route.branches.map((branch, index) => card(branch, cardX, ys[index] - 34, cardW, 68))}
        </>;
      }

      const trunkX = 30;
      const diamondY = 100;
      const rowY = index => 166 + index * 64;
      const cardX = 58;
      return <>
        <Card x={8} y={8} width={width - 16} height={56} state="active" lines={[requestLabel, tickets[route.request], { word: 'Classified' }]} />
        <line x1={trunkX} x2={trunkX} y1={64} y2={diamondY - 26} stroke={wave} strokeWidth="3" />
        <Head x={trunkX} y={diamondY - 23} dir="down" tone={wave} />
        <path d={`M${trunkX} ${diamondY - 22}L${trunkX + 22} ${diamondY}L${trunkX} ${diamondY + 22}L${trunkX - 22} ${diamondY}Z`}
          fill={plotFill} stroke={ink} strokeWidth="1.8" />
        <T x={cardX} y={diamondY + 4} size={12} weight={700} tone={ink}>Router · one route</T>
        <line x1={trunkX} x2={trunkX} y1={diamondY + 22} y2={rowY(2)} stroke={muted} strokeWidth="1.5" strokeDasharray="5 5" />
        <line x1={trunkX} x2={trunkX} y1={diamondY + 22} y2={rowY(selected)} stroke={wave} strokeWidth="3" />
        {route.branches.map((branch, index) => {
          const y = rowY(index);
          const tone = branch.selected ? wave : muted;
          return <g key={branch.request}>
            <line x1={trunkX} x2={cardX - 2} y1={y} y2={y} stroke={tone} strokeWidth={branch.selected ? 3 : 1.5}
              strokeDasharray={branch.selected ? undefined : '5 5'} />
            {branch.selected && <Head x={cardX - 1} y={y} tone={wave} />}
          </g>;
        })}
        {route.branches.map((branch, index) => card(branch, cardX, rowY(index) - 28, width - cardX - 8, 56))}
      </>;
    }}
  </SectionPlot>;
}

function ChainDrawing({ chain, unit }) {
  const contents = chainContents(unit, chain.accepted);
  const summary = chain.steps.map(step => `${step.label}: ${step.status}, ${step.detail}`).join('; ');
  return <SectionPlot height={width => width >= 600 ? 112 : 340} label={`Fixed report chain. ${summary}.`}>
    {width => {
      const wide = width >= 600;
      const gap = wide ? 28 : 20;
      const cardW = wide ? (width - 16 - gap * 3) / 4 : width - 16;
      const cardH = wide ? 88 : 64;
      const place = index => wide ? { x: 8 + index * (cardW + gap), y: 12 } : { x: 8, y: 8 + index * (cardH + gap) };
      return <>
        {chain.steps.slice(1).map((step, index) => {
          const from = place(index);
          const to = place(index + 1);
          const reached = step.status !== 'Not reached';
          const tone = reached ? wave : muted;
          const dash = reached ? undefined : '4 4';
          return wide
            ? <g key={step.id}>
              <line x1={from.x + cardW} x2={to.x - 2} y1={12 + cardH / 2} y2={12 + cardH / 2} stroke={tone} strokeWidth={reached ? 2.6 : 1.5} strokeDasharray={dash} />
              {reached && <Head x={to.x - 1} y={12 + cardH / 2} tone={wave} />}
            </g>
            : <g key={step.id}>
              <line x1={36} x2={36} y1={from.y + cardH} y2={to.y - 2} stroke={tone} strokeWidth={reached ? 2.6 : 1.5} strokeDasharray={dash} />
              {reached && <Head x={36} y={to.y - 1} dir="down" tone={wave} />}
            </g>;
        })}
        {chain.steps.map((step, index) => {
          const { x, y } = place(index);
          const state = step.status === 'Blocked' ? 'blocked' : step.status === 'Not reached' ? 'idle' : 'active';
          const middle = contents[step.id];
          return <Card key={step.id} x={x} y={y} width={cardW} height={cardH} state={state}
            lines={[step.label, middle, { word: step.status }]} />;
        })}
      </>;
    }}
  </SectionPlot>;
}

export default function RouteLab() {
  const [request, setRequest] = useState('data');
  const [unit, setUnit] = useState('mm');
  const route = routeRequest(request);
  const requestOptions = route.branches.map(branch => [branch.request, branch.label]);
  const chain = runReportChain({ unit: unit === 'missing' ? null : unit });
  const gate = chain.steps.find(step => step.id === 'gate');

  return <SystemLab>
    <PlotStage formula="request class → one branch" status={'Route · ' + route.destination} tone="primary"
      captionLeft="Router" captionRight="Unused branches stay visible">
      <RouterDrawing route={route} />
    </PlotStage>
    <ControlGroup title="Router input">
      <Select name="Request type" value={request} options={requestOptions} onChange={setRequest} />
    </ControlGroup>
    <p role="status" className="system-status">{route.branches.find(branch => branch.selected).label} → {route.destination}. {route.reason}</p>

    <PlotStage formula="extract → gate → format" status={chain.accepted ? 'Report ready' : 'Stopped at the unit gate'}
      tone={chain.accepted ? 'success' : 'danger'} captionLeft="Fixed chain" captionRight={'Accepted units · ' + acceptedUnits.join(', ')}>
      <ChainDrawing chain={chain} unit={unit} />
    </PlotStage>
    <ControlGroup title="Chain input">
      <Select name="Extracted unit" value={unit} options={unitOptions} onChange={setUnit} />
    </ControlGroup>
    <p role="status" className="system-status" data-tone={chain.accepted ? 'success' : 'danger'}>
      {chain.accepted ? 'Unit gate passed · ' + gate.detail + '. The chain formats the report.' : 'Blocked at the unit gate · ' + gate.detail + '. Formatting never runs.'}
    </p>

    <Takeaway>A router picks one branch from the request class, and the other branches do nothing. A chain runs the same steps every time, and its gate stops the run before a bad unit reaches the report.</Takeaway>
    <Ledger label="Router branches" columns={['Request class', 'Destination', 'Status']}
      rows={route.branches.map(branch => [branch.label, branch.destination, branch.selected ? 'Selected' : 'Not taken'])} />
    <Ledger label="Report chain steps" columns={['Step', 'Status', 'Detail']}
      rows={chain.steps.map(step => [step.label, step.status, step.detail])} />
    <p className="lab-caption">The router and chain are separate synthetic examples. The gate checks only that the unit belongs to its list. A listed unit can still describe the wrong quantity.</p>
  </SystemLab>;
}
