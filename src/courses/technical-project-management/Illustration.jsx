import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { statusDay } from './content/case.js';
import { birchStatus } from './content/status-model.js';

function Box({ x, y, width = 132, children }) {
  return <g>
    <rect x={x} y={y} width={width} height="42" rx="4" fill="var(--surface)" stroke="var(--chart-axis)" />
    <text x={x + width / 2} y={y + 26} textAnchor="middle">{children}</text>
  </g>;
}

function ScopeFigure() {
  return <StaticFigure title="From operator need to acceptance"
    caption="The operator needs an exportable temperature record. The team installs the logger, signs the 24 h trial evidence and demonstrates export to the operator before acceptance."
    viewBox="0 0 320 205">
    <g fill="var(--text)" fontSize="15">
      <path d="M160 54v21m-5-5 5 5 5-5m-5 56v21m-5-5 5 5 5-5"
        fill="none" stroke="var(--chart-primary)" strokeWidth="2" />
      <Box x={40} y={12} width={240}>Need · export temperature records</Box>
      <Box x={40} y={84} width={240}>Work · install and run trial</Box>
      <Box x={40} y={156} width={240}>Evidence · trial and handoff</Box>
    </g>
  </StaticFigure>;
}

function BreakdownFigure() {
  return <StaticFigure title="Birch work breakdown"
    caption="The pilot has four product or evidence branches. The interface and test plan contains A. Firmware contains B and D. The qualified fixture contains C and E. Trial and handoff contains F and G. These groupings express ownership of scope."
    viewBox="0 0 320 239">
    <g fill="var(--text)" fontSize="15">
      <path d="M160 60v94m0-68H79v14m81-14h81v14M79 168v-14h162v14"
        fill="none" stroke="var(--chart-primary)" strokeWidth="2" />
      <Box x={94} y={18}>Birch pilot</Box>
      <Box x={13} y={100}>Interface · A</Box>
      <Box x={175} y={100}>Firmware · B, D</Box>
      <Box x={13} y={168}>Fixture · C, E</Box>
      <Box x={175} y={168}>Trial · F, G</Box>
    </g>
  </StaticFigure>;
}

function NetworkFigure() {
  return <StaticFigure title="Two builds share an interface"
    caption="This small excerpt shows A from day 0 to 2. B and C can both start at day 2. Firmware B finishes at day 6 and fixture C at day 5. The remaining network verifies and qualifies the two outputs before they join at the integrated trial."
    viewBox="0 0 320 187">
    <g fill="var(--text)" fontSize="15">
      <path d="M160 61v32H79v19m-5-5 5 5 5-5m76-14h81v19m-5-5 5 5 5-5"
        fill="none" stroke="var(--chart-primary)" strokeWidth="2" />
      <Box x={74} y={19} width={172}>A · Interface · day 0–2</Box>
      <Box x={13} y={118}>B · Firmware</Box>
      <Box x={175} y={118}>C · Fixture</Box>
      <text x="79" y="179" textAnchor="middle">Day 2–6</text>
      <text x="241" y="179" textAnchor="middle">Day 2–5</text>
    </g>
  </StaticFigure>;
}

function StatusFigure() {
  const x = day => 68 + day * 17;
  const stages = [
    { name: 'Baseline', days: [7, 8, 12], y: 59, dash: '6 4' },
    { name: 'Forecast', days: [9, 9, 13], y: 112 },
  ];
  return <StaticFigure title="Compare approved and forecast dates"
    caption="At status day 6, the baseline has E finish on day 7, F start on day 8 and G finish on day 12. The forecast has E finish and F start at day 9, with G finish at day 13. The coincident forecast markers share day 9."
    viewBox="0 0 320 177">
    <g fill="var(--text)" fontSize="14">
      <path d={`M${x(6)} 31v108`} stroke="var(--chart-axis)" strokeDasharray="3 4" />
      <text x={x(6)} y="21" textAnchor="middle">Status day 6</text>
      {stages.map(({ name, days: [e, f, g], y, dash }) => <g key={name}>
        <text x="10" y={y + 5}>{name}</text>
        <path d={`M${x(6)} ${y}H${x(g)}`} stroke="var(--chart-primary)" strokeWidth="2" strokeDasharray={dash} />
        <circle cx={x(e)} cy={y} r="4.5" fill="var(--surface)" stroke="var(--chart-secondary)" strokeWidth="2" />
        <path d={`M${x(f)} ${y - (e === f ? 7 : 5)}l4 6h-8z`} fill="var(--chart-primary)" />
        <rect x={x(g) - 4} y={y - 4} width="8" height="8" rx="1" fill="var(--chart-primary)" />
        <text x={x(e)} y={y + 19} textAnchor="middle">{e}</text>
        {e !== f && <text x={x(f) + 2} y={y - 10} textAnchor="middle">{f}</text>}
        <text x={x(g)} y={y + 19} textAnchor="middle">{g}</text>
      </g>)}
      <text x="10" y="163">○ E finish · △ F start · □ G finish</text>
    </g>
  </StaticFigure>;
}

function ValueFigure() {
  const { planned, earned, actual } = birchStatus();
  const measures = [
    { name: 'PV', value: planned, tone: 'var(--text)', dash: '4 4' },
    { name: 'EV', value: earned, tone: 'var(--chart-primary)' },
    { name: 'AC', value: actual, tone: 'var(--chart-secondary)' },
  ];
  return <StaticFigure title="Earned value at the day-6 status boundary"
    caption={`At day ${statusDay}, PV is €${planned}k, EV is €${earned}k and AC is €${actual}k. The €8k gap from PV to EV is the budgeted accomplishment shortfall. AC exceeds EV by €4k.`}
    viewBox="0 0 320 180">
    <g fill="var(--text)" fontSize="15">
      <text x="56" y="23">Status day {statusDay} · thousands of euros</text>
      <path d="M56 34v128" stroke="var(--chart-axis)" />
      {measures.map(({ name, value, tone, dash }, index) => {
        const top = 42 + 42 * index;
        const width = value * 7.5;
        return <g key={name}>
          <text x="18" y={top + 16}>{name}</text>
          <rect x="56" y={top} width={width} height="22" fill={dash ? 'none' : tone} stroke={tone} strokeDasharray={dash} />
          <text x={65 + width} y={top + 16}>€{value}k</text>
        </g>;
      })}
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  switch (lesson.id) {
    case 'why-project-plans-change': return <ScopeFigure />;
    case 'build-a-work-breakdown': return <BreakdownFigure />;
    case 'read-a-network': return <NetworkFigure />;
    case 'status-a-baseline': return <StatusFigure />;
    case 'measure-earned-value': return <ValueFigure />;
    default: return null;
  }
}
