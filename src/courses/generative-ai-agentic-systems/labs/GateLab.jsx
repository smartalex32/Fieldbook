import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, Box, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Page, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { gateProposal, toolGates } from './models.js';

const people = { engineer: 'bench engineer', visitor: 'visitor' };

function GateDrawing({ tool, argument, role, callsLeft, stoppedAt }) {
  const shown = [tool, `“${argument}”`, people[role], callsLeft + ' left'];
  return <Drawing height={352} maxWidth={480} label={stoppedAt === null ? 'The proposal passes all four gates and the record is read once.' : `The proposal is stopped at: ${toolGates[stoppedAt]}.`}>
    {width => <>
      <Box x={4} y={4} w={width - 8} h={44} tone={tone.model} lines={['The model proposes', `${tool}(${argument})`]} size={13} />
      {toolGates.map((name, index) => {
        const y = 74 + index * 52;
        const reached = stoppedAt === null || index <= stoppedAt;
        const failed = index === stoppedAt;
        const colour = failed ? tone.stop : reached ? tone.evidence : c.axis;
        return <g key={name}>
          <rect x="44" y={y} width={width - 48} height="40" rx="4" fill={colour} fillOpacity={reached ? 0.1 : 0.03} stroke={colour} strokeWidth="1.7" strokeDasharray={reached ? undefined : '4 3'} />
          <Label x={54} y={y + 16} anchor="start" size={13} weight={failed ? 750 : 600} tone={reached ? c.ink : c.muted}>{name}</Label>
          <Label x={54} y={y + 33} anchor="start" size={13} weight={500} tone={failed ? tone.stop : c.muted}>{shown[index]}</Label>
        </g>;
      })}
      <line x1="22" x2="22" y1="48" y2={stoppedAt === null ? 278 : 94 + stoppedAt * 52} stroke={tone.model} strokeWidth="3" />
      {toolGates.map((name, index) => {
        const y = 94 + index * 52;
        if (stoppedAt !== null && index > stoppedAt) return <circle key={name} cx="22" cy={y} r="11" fill={c.plot} stroke={c.axis} strokeDasharray="3 3" />;
        const failed = index === stoppedAt;
        return <g key={name}><circle cx="22" cy={y} r="12" fill={c.plot} stroke={failed ? tone.stop : tone.evidence} strokeWidth="2" />
          {failed ? <Cross x={22} y={y} size={5} /> : <Tick x={22} y={y} size={5} />}</g>;
      })}
      {stoppedAt === null && <Arrow x1={22} y1={266} x2={22} y2={294} color={tone.model} width={3} />}
      <Page x={4} y={296} w={width - 8} h={52} tone={stoppedAt === null ? tone.evidence : c.axis} dash={stoppedAt === null ? undefined : '5 3'} title="Record store">
        <Label x={14} y={336} anchor="start" size={13} tone={stoppedAt === null ? c.ink : c.muted}>{stoppedAt !== null ? 'nothing was read' : argument === 'CAL-17' ? 'read once: 30 days, CAL-17@2' : 'read once'}</Label>
      </Page>
    </>}
  </Drawing>;
}

const advice = [
  'Only the lookup is offered. A tool that is not on the list cannot run, whatever its name.',
  'The argument is a sentence and not a record ID. The model can try again with a proper one.',
  'The request is well formed, but this user may not see the record. A better prompt cannot change that.',
  'Everything is in order except the budget. The run has to answer with what it has.',
];

export default function GateLab() {
  const [tool, setTool] = useState('lookup_record');
  const [argument, setArgument] = useState('CAL-17');
  const [role, setRole] = useState('engineer');
  const [callsLeft, setCallsLeft] = useState(1);
  const { stoppedAt, reads, callsAfter } = gateProposal({ tool, argument, role, callsLeft });
  return <Bench>
    <PlotStage formula="four gates before the tool" status={reads ? 'Allowed' : 'Stopped at gate ' + (stoppedAt + 1)} tone={reads ? 'success' : 'danger'}>
      <GateDrawing tool={tool} argument={argument} role={role} callsLeft={callsLeft} stoppedAt={stoppedAt} />
    </PlotStage>
    <ControlGroup title="What the model proposes">
      <Segmented label="Tool" value={tool} onChange={setTool} options={[['lookup_record', 'Look up'], ['delete_record', 'Delete']]} />
      <Segmented label="Argument" value={argument} onChange={setArgument} options={[['CAL-17', 'CAL-17'], ['PAY-03', 'PAY-03'], ['the manual', 'the manual']]} />
    </ControlGroup>
    <ControlGroup title="What the app knows">
      <Segmented label="User" value={role} onChange={setRole} options={[['engineer', 'Bench engineer'], ['visitor', 'Visitor']]} />
      <Slider name="Calls left" min={0} max={2} value={callsLeft} onChange={setCallsLeft} />
    </ControlGroup>
    <Result items={[['Records read', reads], ['Calls left afterwards', callsAfter], ['Stopped by', reads ? 'nothing' : 'gate ' + (stoppedAt + 1)]]}>
      {reads ? 'All four gates passed, so the controller makes the call.' : advice[stoppedAt]}
    </Result>
    <p className="lab-caption">The first gate that fails ends the check. PAY-03 is an invented pay record that neither user may read. Here a refused proposal uses no call.</p>
  </Bench>;
}
