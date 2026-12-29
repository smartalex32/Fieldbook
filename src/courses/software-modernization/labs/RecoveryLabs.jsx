import React, { useState } from 'react';
import { Bench, Result } from '../../../components/lab/Bench.jsx';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, Lines, tone } from '../parts.jsx';
import { finalLedger, ledgerOk, operations, routeUsers, usersSeen } from './models.js';

const told = { K41: 'confirmed', K42: 'confirmed', K43: 'answer lost' };
const noActions = { K41: 'leave', K42: 'leave', K43: 'leave' };

export function OperationLedger() {
  const [base, setBase] = useState('backup');
  const [actions, setActions] = useState(noActions);
  const rows = finalLedger({ restored: base === 'backup', k43Saved: base === 'saved', actions });
  const lost = rows.filter(row => row.copies === 0).length;
  const twice = rows.filter(row => row.copies > 1).length;
  const misnamed = rows.some(row => row.copies === 1 && !row.underOwnNumber);
  const ok = ledgerOk(rows);
  return <Bench caption="A repeat under the same number is recognised by the service. A new number looks like a new loan.">
    <PlotStage formula={base === 'backup' ? 'data from 09:00' : 'current data'} status={ok ? 'Each loan once' : lost ? `${lost} missing` : twice ? `${twice} stored twice` : 'Number lost'} tone={ok ? 'success' : 'danger'}>
      <Drawing height={186} maxWidth={620} label={rows.map(({ id, copies, underOwnNumber }) =>
        `The loan for ${id} ${copies === 0 ? 'is missing' : copies === 2 ? 'is stored under both its own number and a new number' : underOwnNumber ? 'is stored once under its own number' : 'is stored once under a different number'}`).join('. ') + '.'}>
        {width => {
          const narrow = width < 400;
          const inset = width * 0.05;
          const start = narrow ? inset + 86 : width * 0.36;
          const w = (width - start - inset - 6) / 2;
          return <>
            <Label x={inset} y={18} anchor="start" size={13} weight={700}>borrower was told</Label><Label x={narrow ? width - inset : start} y={18} anchor={narrow ? 'end' : 'start'} size={13} weight={700}>in the ledger</Label>
            {rows.map((row, index) => { const y = 32 + index * 50; return <g key={row.id}><Label x={inset} y={y + (narrow ? 15 : 25)} anchor="start" size={13} mono>{row.id}</Label><Label x={narrow ? inset : inset + 34} y={y + (narrow ? 33 : 25)} anchor="start" size={13} weight={500} tone={row.id === 'K43' ? tone.limit : tone.good}>{told[row.id]}</Label>
              {[0, 1].map(slot => { const there = slot < row.copies; const extra = slot === 1 || !row.underOwnNumber; return (slot === 0 || there) && <Cell key={slot} x={start + slot * (w + 6)} y={y} w={w} h={38} tone={!there ? tone.stop : extra ? tone.stop : tone.good} strong={there} dash={there ? undefined : '5 4'}>{!there ? 'nothing' : !extra ? row.id : narrow ? undefined : 'new number'}</Cell>; })}{narrow && [0, 1].map(slot => slot < row.copies && (slot === 1 || !row.underOwnNumber) && <Lines key={slot} x={start + slot * (w + 6) + w / 2} y={y + 16} gap={15} halo="none" lines={['new', 'number']} />)}</g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Starting data">
      <Select name="Work from" value={base} onChange={setBase} options={[['backup', 'Backup of 09:00'], ['absent', 'Current data, without K43'], ['saved', 'Current data, with K43']]} />
    </ControlGroup>
    <ControlGroup title="What the team does">
      {operations.map(id => <Select key={id} name={id} value={actions[id]} onChange={value => setActions({ ...actions, [id]: value })} options={[['leave', 'Leave it'], ['same', 'Repeat, same number'], ['new', 'Repeat, new number']]} />)}
    </ControlGroup>
    <Result items={[['Missing', lost], ['Stored twice', twice], ['May reopen', ok ? 'yes' : 'no']]}>
      {ok ? 'Every loan is there once and under its own number. A later repeat will find it.'
        : lost ? base === 'backup' ? rows.some(row => row.id !== 'K43' && row.copies === 0) ? 'The backup is older than these loans. Borrowers were promised something that the ledger no longer knows.' : 'K43 was never confirmed. The backup does not hold it, so repeat it under its own number.' : 'Somebody has looked and K43 is not there. Repeat it under its own number.'
          : twice ? 'The loan was already stored. Under a new number the service could not know that.' : misnamed ? 'The loan is there, but under a new number. If the borrower’s program repeats the old one, a second loan appears.' : ''}
    </Result>
  </Bench>;
}

export function QuietWindow() {
  const [start, setStart] = useState(10);
  const [length, setLength] = useState(9);
  const seen = usersSeen(start, length);
  const end = Math.min(60, start + length - 1);
  return <Bench caption="Two months of the old route. If someone uses it on a day that you watch, a letter appears: B for the branch desk, M for the month-end report.">
    <PlotStage formula={`days ${start} to ${end}`} status={`${seen.length} of 2 users seen`} tone={seen.length === 2 ? 'success' : 'danger'}>
      <Drawing height={width => 34 + Math.ceil(60 / (width < 420 ? 10 : 15)) * 38} maxWidth={620} label={`Watching days ${start} to ${end} shows ${seen.length ? seen.map(user => user.name).join(' and ') : 'no user'}.`}>
        {width => {
          const perRow = width < 420 ? 10 : 15;
          const cell = (width - 12) / perRow;
          return <><Label x={8} y={18} anchor="start" size={13} weight={600}>watched days are filled</Label>{Array.from({ length: 60 }, (_, index) => {
            const day = index + 1;
            const x = 6 + (index % perRow) * cell;
            const y = 28 + Math.floor(index / perRow) * 38;
            const watched = day >= start && day <= end;
            const user = routeUsers.findIndex(item => item.days.includes(day));
            const used = watched && user >= 0;
            return <g key={day}><rect x={x + 1} y={y} width={cell - 2} height="35" rx="4" fill={used ? tone.stop : watched ? tone.good : 'none'} fillOpacity={used ? 0.4 : 0.22} stroke={used ? tone.stop : watched ? tone.good : c.line} strokeWidth={used ? 2.2 : 1.3} />
              <Label x={x + cell / 2} y={y + 22} size={13} mono weight={used ? 700 : 500} halo="none">{used ? 'BM'[user] : day}</Label></g>;
          })}</>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Watch the old route">
      <Slider name="First day" value={start} min={1} max={30} step={1} format={value => 'day ' + value} onChange={setStart} />
      <Slider name="Length" value={length} min={1} max={31} step={1} format={value => value + (value === 1 ? ' day' : ' days')} onChange={setLength} />
    </ControlGroup>
    <Result items={[['Seen', seen.map(user => user.name).join(', ') || 'nobody'], ['Not seen', `${2 - seen.length} of 2 users`]]}>
      {seen.length === 2 ? 'Both users show up. Talk to their owners before you remove anything.' : seen.length ? 'One user shows up. The other uses the route on a day that you did not watch.' : 'The route looks unused in this window. It is not.'}
    </Result>
  </Bench>;
}
