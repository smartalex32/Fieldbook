import React, { useState } from 'react';
import {
  Arrow, Barrier, Bench, c, Cell, ControlGroup, Disc, Drawing, Head, Intruder, Note, Page, Person, PlotStage, Result, Rule, Segmented, Select, Slider, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import { deskChecks, sessionDay, sessionHistory } from './lab-models.js';
import { actions, alerts, decideAccess, principals } from './models.js';

const clock = minutes => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

export function SessionLab() {
  const [idle, setIdle] = useState(105);
  const [signOut, setSignOut] = useState('none');
  const { requests, endsAt, endedByIdle, copyWorks } = sessionHistory(idle, signOut);
  const refused = requests.filter(request => !request.accepted).length;
  const leftOver = signOut === 'cookie' && copyWorks;
  return <Bench caption="An invented working day. The session may last 8 hours in total, so it ends at 17:00 at the latest.">
    <PlotStage formula={`idle limit ${idle} minutes`} status={`Session ends at ${clock(endsAt)}`} tone={leftOver ? 'danger' : endedByIdle ? 'signal' : 'success'}>
      <Drawing height={236} maxWidth={640} label={`The server session runs from 9:00 to ${clock(endsAt)}. A copied session used at ${clock(sessionDay.copyUsed)} ${copyWorks ? 'works' : 'is refused'}.`}>
        {width => {
          const x = minutes => 14 + (minutes - sessionDay.login) / (sessionDay.end - sessionDay.login) * (width - 28);
          const leaves = signOut !== 'none';
          return <>
            <Head y={18}>Approver’s requests</Head><path d={`M${x(540)} 44H${x(1020)}`} stroke={c.axis} strokeWidth="1.8" />
            {requests.map(request => <path key={request.at} d={`M${x(request.at)} 30v28`} stroke={request.accepted ? tone.good : tone.bad} strokeWidth="3" strokeDasharray={request.accepted ? undefined : '4 3'} />)}
            {leaves && <><path d={`M${x(sessionDay.signOut)} 26V148`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" /><Note x={x(sessionDay.signOut) + 5} y={40} anchor="start" tone={tone.limit}>signs out</Note></>}
            <Head y={84}>Session on the server</Head><rect x={x(540)} y="92" width={x(1020) - x(540)} height="24" fill="none" stroke={tone.idle} strokeDasharray="4 4" /><rect x={x(540)} y="92" width={x(endsAt) - x(540)} height="24" fill={tone.key} fillOpacity=".28" stroke={tone.key} strokeWidth="1.8" />
            <Note x={Math.min(width - 24, x(endsAt))} y={134} tone={tone.key}>{clock(endsAt)}</Note>
            <Head y={158}>Copied session</Head><Intruder x={x(sessionDay.copyUsed)} y={184} /><Note x={x(sessionDay.copyUsed) - 20} y={188} anchor="end" tone={copyWorks ? tone.bad : tone.good}>{copyWorks ? 'gets in at 14:20' : 'refused at 14:20'}</Note>
            {(width < 400 ? [540, 780, 1020] : [540, 660, 780, 900, 1020]).map(at => <Note key={at} x={x(at)} y={226} anchor={at === 540 ? 'start' : at === 1020 ? 'end' : 'middle'} mono>{clock(at)}</Note>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Limits and signing out">
      <Slider name="Idle limit" min={30} max={120} step={15} value={idle} format={value => value + ' min'} onChange={setIdle} />
      <Segmented label="At 14:00" value={signOut} onChange={setSignOut} options={[['none', 'Stay signed in'], ['cookie', 'Clear only the cookie'], ['server', 'End it on the server']]} />
    </ControlGroup>
    <Result items={[['Requests refused', refused], ['Copied session', copyWorks ? 'works' : 'refused']]}>
      {endedByIdle ? `The session ended at ${clock(endsAt)}, in a pause that was longer than the limit. The next request needs a new login.` : signOut === 'server' ? 'The server itself forgot the session. A copy is worth nothing now.' : signOut === 'cookie' ? copyWorks ? 'The browser forgot the session, but the server did not. A copy still opens it.' : 'The server still knew the session at 14:00. The copy came too late only because of the idle limit.' : 'The longest pause is 90 minutes, so the session survives it. While it lives, a copy works too.'}
    </Result>
  </Bench>;
}

const gateOf = {
  'Membership unavailable or inactive': 0, 'Tenant mismatch': 1, 'Action is outside the role grant': 2, 'Approval requires a different actor': 3,
};
const memberships = [['active', 'Active'], ['suspended', 'Suspended'], ['expired', 'Expired'], ['missing', 'Cannot be read']];
const tenantNames = { north: 'North', south: 'South' };
const stops = [
  'The membership is not active or cannot be read, so the answer is no.',
  'The record belongs to the other tenant.',
  'The role does not include this action.',
  'This person asked for the export and cannot approve it too.',
];

export function AccessLab() {
  const [principalId, setPrincipalId] = useState('morgan');
  const [alertId, setAlertId] = useState(alerts[0].id);
  const [action, setAction] = useState('approve');
  const [membership, setMembership] = useState('active');
  const decision = decideAccess(principalId, action, alertId, membership);
  const person = principals.find(item => item.id === principalId);
  const alert = alerts.find(item => item.id === alertId);
  const stop = decision.allowed ? 4 : gateOf[decision.reason];
  const name = person.name.split(' ')[0];
  const requester = principals.find(item => item.id === alert.requester).name.split(' ')[0];
  const gates = ['active membership', `owner is ${tenantNames[person.tenant]}`, `role ${person.role} allows it`, action === 'approve' ? `asked by someone else` : 'no approval, so not needed'];
  return <Bench caption={`The export for this alert was requested by ${requester}. Grey gates were not reached.`}>
    <PlotStage formula={`${name}: ${actions.find(item => item.id === action).label.toLowerCase()}`} status={decision.allowed ? 'Allowed' : `Stopped at gate ${stop + 1}`} tone={decision.allowed ? 'success' : 'danger'}>
      <Drawing height={width => (width < 500 ? 350 : 226)} maxWidth={640} label={`${person.name} wants to ${action} ${alert.name}. ${decision.allowed ? 'Allowed' : `Stopped at gate ${stop + 1}: ${decision.reason}`}.`}>
        {width => {
          const wide = width >= 500;
          const span = wide ? 330 : width;
          const step = (span - 128) / 4;
          const gateX = index => 58 + (index + 0.5) * step;
          const reached = decision.allowed ? span - 70 : gateX(stop) - 9;
          const matrixX = wide ? 356 : 8;
          const matrixY = wide ? 8 : 228;
          const matrixW = width - matrixX - 8;
          return <>
            <Person x={28} y={36} label={name} /><Arrow x1={48} y1={38} x2={reached} y2={38} color={decision.allowed ? tone.good : tone.bad} />
            {gates.map((text, index) => { const colour = index < stop ? tone.good : index === stop ? tone.bad : tone.idle; return <g key={index}><Barrier x={gateX(index)} y={38} open={index !== stop} h={44} tone={colour} /><Disc x={gateX(index)} y={80} r={10} tone={colour}>{index + 1}</Disc>
              <Disc x={18} y={116 + index * 27} r={10} tone={colour}>{index + 1}</Disc><Note x={34} y={121 + index * 27} anchor="start" tone={index > stop ? c.muted : c.ink}>{text}</Note>{index <= stop && <Verdict x={span - 18} y={116 + index * 27} r={9} ok={index < stop} />}</g>; })}
            <Page x={span - 64} y={14} w={58} h={48} tone={decision.allowed ? tone.good : tone.idle} lines={[tenantNames[alert.tenant], alert.id.slice(-2)]} />
            {!wide && <Rule y={220} x2={width - 8} />}
            <Head x={matrixX} y={matrixY + 14}>All answers for {name}</Head>
            {alerts.map((item, column) => <Note key={item.id} x={matrixX + 94 + (column + 0.5) * (matrixW - 94) / 2} y={matrixY + 34} tone={c.ink}>{tenantNames[item.tenant]}</Note>)}
            {actions.map((item, row) => <g key={item.id}><Note x={matrixX} y={matrixY + 60 + row * 27} anchor="start" tone={c.ink}>{item.id}</Note>
              {alerts.map((record, column) => { const x = matrixX + 94 + column * (matrixW - 94) / 2; const ok = decideAccess(principalId, item.id, record.id, membership).allowed; const chosen = item.id === action && record.id === alertId; return <g key={record.id}>
                <rect x={x + 3} y={matrixY + 42 + row * 27} width={(matrixW - 94) / 2 - 6} height="24" rx="4" fill={ok ? tone.good : tone.bad} fillOpacity=".08" stroke={chosen ? c.ink : ok ? tone.good : tone.bad} strokeWidth={chosen ? 3 : 1} /><Verdict x={x + (matrixW - 94) / 4} y={matrixY + 54 + row * 27} r={8} ok={ok} /></g>; })}</g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Request">
      <Select name="Person" value={principalId} onChange={setPrincipalId} options={principals.map(item => [item.id, item.name])} />
      <Select name="Membership" value={membership} onChange={setMembership} options={memberships} />
      <Select name="Target" value={alertId} onChange={setAlertId} options={alerts.map(item => [item.id, item.name])} />
      <Select name="Action" value={action} onChange={setAction} options={actions.map(item => [item.id, item.label])} />
    </ControlGroup>
    <Result>{decision.allowed ? 'Every gate that applies is passed: membership, tenant, role and, for an approval, a different person.' : stops[stop]}</Result>
  </Bench>;
}

export function TokenLab() {
  const [kind, setKind] = useState('access');
  const [station, setStation] = useState('north');
  const { label, checks, stoppedBy } = deskChecks(kind, station);
  return <Bench caption="The readings API makes these checks from top to bottom. It stops at the first one that fails.">
    <PlotStage formula={`${label}, ${station === 'north' ? 'North' : 'South'} reading`} status={stoppedBy ? 'Refused' : 'Reading returned'} tone={stoppedBy ? 'danger' : 'success'}>
      <Drawing height={276} maxWidth={520} label={`${label}. ${stoppedBy ? `Refused by the check ${checks.find(check => check.id === stoppedBy).name}` : 'All checks pass'}.`}>
        {width => {
          const line = 26;
          const stopRow = checks.findIndex(check => check.id === stoppedBy);
          const end = stopRow === -1 ? 226 : 46 + stopRow * 36;
          return <>
            <Cell x={8} y={6} w={126} h={28} tone={tone.key} strong>{label}</Cell><Note x={width - 8} y={25} anchor="end" tone={c.ink}>wants {station === 'north' ? 'North' : 'South'}</Note>
            <Arrow x1={line} y1={36} x2={line} y2={end} color={stoppedBy ? tone.bad : tone.good} width={2.8} />
            {checks.map((check, index) => { const y = 48 + index * 36; const colour = check.ok === null ? tone.idle : check.ok ? tone.sealed : tone.bad; return <g key={check.id}>
              <Note x={44} y={y + 19} anchor="start" tone={check.ok === null ? c.muted : c.ink}>{check.name}</Note><Cell x={118} y={y} w={width - 118 - 40} h={28} tone={colour} strong={check.ok === false} dash={check.ok === null ? '4 3' : undefined}>{check.value}</Cell>
              {check.ok !== null && <Verdict x={width - 18} y={y + 14} r={10} ok={check.ok} />}</g>; })}
            <Cell x={8} y={234} w={stoppedBy ? 104 : 80} h={32} tone={stoppedBy ? tone.idle : tone.good} strong={!stoppedBy} dash={stoppedBy ? '4 3' : undefined}>{stoppedBy ? 'no reading' : '5.1 m'}</Cell>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Request">
      <Segmented label="Token" value={kind} onChange={setKind} options={[['access', 'Access token'], ['id', 'ID token']]} />
      <Segmented label="Reading" value={station} onChange={setStation} options={[['north', 'North'], ['south', 'South']]} />
    </ControlGroup>
    <Result>
      {stoppedBy === 'audience' ? 'The ID token is genuine, but it was made for the dashboard. The readings API must not accept it.' : stoppedBy === 'object' ? 'The token itself is fine. It does not give this person rights to South readings.' : 'The token is genuine, meant for this service, still valid, and the person may read North.'}
    </Result>
  </Bench>;
}
