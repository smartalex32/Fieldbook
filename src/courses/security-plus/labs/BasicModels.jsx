import React, { useState } from 'react';
import {
  Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Device, Drawing, Head, Intruder, Note, Page, Person, plural, PlotStage, Result, Segmented, Select, Slider, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import { examDomains } from '../content/exam.js';
import {
  affectedAt, chainChecks, containment, exportRecord, firewallTime, joinExport, latestDecision, layerOutcome, machines, requestTrace, signInRecords, studyPlan,
} from './case-models.js';

const domainNames = ['General concepts', 'Threats', 'Architecture', 'Operations', 'Programme'];
const hoursText = value => `${Number(value.toFixed(1))} h`;

export function StudyPlanModel() {
  const [hours, setHours] = useState(30);
  const [weak, setWeak] = useState('none');
  const plan = studyPlan(hours, examDomains.map(domain => domain.weight), weak === 'none' ? null : Number(weak));
  const longest = plan.indexOf(Math.max(...plan));
  return <Bench caption="A weak domain gets a fifth of all hours extra. The rest is shared by the exam weights.">
    <PlotStage formula={`${hours} hours of study`} status={`most: ${domainNames[longest]}`}>
      <Drawing height={width => width < 420 ? 252 : 186} maxWidth={560} label={plan.map((value, index) => `${domainNames[index]}: ${hoursText(value)}`).join('. ')}>
        {width => {
          // On a phone the name stands above its bar, so that the bar can use the whole width.
          const narrow = width < 420;
          const left = narrow ? 8 : 120;
          return plan.map((value, index) => { const y = narrow ? 24 + index * 48 : 10 + index * 35; const own = String(index) === weak; const w = Math.max(3, value / 26 * (width - left - 56)); return <g key={index}><Note x={8} y={narrow ? y - 6 : y + 18} anchor="start" tone={c.ink}>{domainNames[index]}</Note><rect x={left} y={y} width={w} height={narrow ? 20 : 26} rx="3" fill={own ? tone.limit : tone.sealed} fillOpacity=".35" stroke={own ? tone.limit : tone.sealed} strokeWidth="2" /><Note x={left + w + 6} y={y + (narrow ? 15 : 18)} anchor="start" tone={c.ink}>{hoursText(value)}</Note></g>; });
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Your plan">
      <Slider name="Hours in total" min={10} max={60} step={5} value={hours} onChange={setHours} format={value => value + ' h'} />
      <Select name="Weakest domain" value={weak} onChange={setWeak} options={[['none', 'Not known yet'], ...domainNames.map((name, index) => [String(index), name])]} />
    </ControlGroup>
    <Result>{weak === 'none' ? 'Without a first test, the exam weights are the best guide you have.' : `${domainNames[Number(weak)]} gets ${hoursText(hours / 5)} on top of its share. Check again after the next test.`}</Result>
  </Bench>;
}

const stepNames = { name: 'Name lookup', connection: 'Connection', certificate: 'Certificate', request: 'Request', login: 'Login' };
const stepLogs = { name: 'resolver', connection: 'firewall', certificate: 'proxy', request: 'web server', login: 'identity log' };
const faultNotes = {
  none: 'Every system has a record of its own step.',
  name: 'There is no address, so nothing was sent to the portal.',
  connection: 'The name was found, but the firewall refused the connection.',
  certificate: 'Name and connection worked. The certificate belongs to another name, and the browser stops before it sends anything.',
  request: 'The portal received the request and could not answer it. No sign-in was tried.',
  login: 'Everything up to the sign-in page worked. The password was wrong.',
};

export function RequestModel() {
  const [fault, setFault] = useState('certificate');
  const trace = requestTrace(fault);
  const failed = trace.findIndex(({ state }) => state === 'failed');
  return <Bench caption="A dashed circle is a step that was never reached. Its log has no entry for this attempt.">
    <PlotStage formula="portal.example.test" status={failed < 0 ? 'Signed in' : `stopped at: ${stepNames[fault].toLowerCase()}`} tone={failed < 0 ? 'success' : 'danger'}>
      <Drawing height={206} maxWidth={460} label={trace.map(({ step, state }) => `${stepNames[step]} ${state}`).join(', ') + '.'}>
        {width => <>
          <Note x={width - 8} y={16} anchor="end">who has a record</Note><path d={`M22 34V${failed < 0 ? 182 : 34 + failed * 37}`} stroke={tone.good} strokeWidth="4" />
          {trace.map(({ step, state }, index) => { const y = 34 + index * 37; return <g key={step}>{state === 'unreached' ? <circle cx="22" cy={y} r="9" fill={c.plot} stroke={tone.idle} strokeWidth="1.8" strokeDasharray="3 3" /> : <Verdict x={22} y={y} ok={state === 'done'} />}<Note x={44} y={y + 5} anchor="start" tone={state === 'failed' ? tone.bad : state === 'done' ? c.ink : c.muted}>{stepNames[step]}</Note><Cell x={width - 100} y={y - 13} w={92} h={26} tone={state === 'failed' ? tone.bad : state === 'done' ? tone.good : tone.idle} dash={state === 'unreached' ? '4 3' : undefined}>{state === 'unreached' ? 'nothing' : stepLogs[step]}</Cell></g>; })}
        </>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="What goes wrong">
      <Select name="Fault" value={fault} onChange={setFault} options={[['none', 'Nothing'], ['name', 'No such name'], ['connection', 'Port refused'], ['certificate', 'Certificate for another name'], ['request', 'Server error'], ['login', 'Wrong password']]} />
    </ControlGroup>
    <Result>{faultNotes[fault]}</Result>
  </Bench>;
}

const eventNames = { stolen: 'Stolen password', copied: 'Mass copy by staff', damaged: 'Damaged records' };
const controlNames = { factor: 'Second factor', alert: 'Export alert', backup: 'Separate backup' };
const controlWork = { factor: 'blocks', alert: 'reveals', backup: 'restores' };
const recordsAfter = { factor: 'untouched', alert: 'read', backup: 'restored' };
const recordsWithout = { stolen: 'read', copied: 'read', damaged: 'damaged' };
const layerText = {
  factor: 'The password alone is not enough. The attempt ends before anything is read.',
  alert: 'Nothing was blocked, and records were read. But somebody is told quickly, so the harm stays smaller.',
  backup: 'The records are wrong for a while, and then the good copy replaces them.',
};

export function LayersModel() {
  const [event, setEvent] = useState('stolen');
  const [controls, setControls] = useState({ factor: true, alert: true, backup: true });
  const answer = layerOutcome(event, controls);
  const ids = Object.keys(controls);
  return <Bench caption="The green layer answers this event. A dashed layer is switched off, and a grey one has nothing to do here.">
    <PlotStage formula={eventNames[event].toLowerCase()} status={answer ? `answered by: ${controlNames[answer].toLowerCase()}` : 'nothing answers'} tone={answer ? 'success' : 'danger'}>
      <Drawing height={226} maxWidth={560} label={answer ? `${eventNames[event]} is answered by ${controlNames[answer]}, which ${controlWork[answer]}. Records: ${recordsAfter[answer]}.` : `${eventNames[event]} is not answered by any layer. Records: ${recordsWithout[event]}.`}>
        {width => { const step = (width - 100) / 3; const x = index => 46 + step * (index + 0.5); return <>
          {event === 'stolen' ? <Intruder x={22} y={110} /> : <Person x={22} y={110} tone={tone.open} />}
          {ids.map((id, index) => { const works = answer === id; return <g key={id}><rect x={x(index) - 9} y="72" width="18" height="86" rx="4" fill={works ? tone.good : tone.idle} fillOpacity={controls[id] ? 0.35 : 0.04} stroke={works ? tone.good : tone.idle} strokeWidth="2" strokeDasharray={controls[id] ? undefined : '4 3'} /><Note x={x(index)} y={178} tone={works ? tone.good : c.ink}>{id === 'backup' ? 'Backup' : controlNames[id].split(' ')[0]}</Note><Note x={x(index)} y={194} tone={works ? tone.good : c.ink}>{id === 'backup' ? '' : controlNames[id].split(' ')[1]}</Note><Note x={x(index)} y={216} tone={works ? tone.good : c.muted}>{controlWork[id]}</Note></g>; })}
          <Arrow x1={42} y1={104} x2={answer === 'factor' ? x(0) - 13 : width - 58} y2={104} color={tone.bad} width={2.8} />
          {answer === 'alert' && <><path d={`M${x(1)} 72V30H${width - 62}`} fill="none" stroke={tone.good} strokeWidth="2.6" /><Arrow x1={width - 64} y1={30} x2={width - 48} y2={30} color={tone.good} width={2.6} /><Person x={width - 28} y={32} tone={tone.good} /><Note x={(x(1) + width - 64) / 2} y={22} tone={tone.good}>somebody is told</Note></>}
          {answer === 'backup' && <Arrow x1={x(2) + 11} y1={132} x2={width - 54} y2={132} color={tone.good} width={2.6} />}
          <Page x={width - 48} y={82} w={40} h={56} tone={answer === 'alert' ? tone.limit : answer ? tone.good : tone.bad} strong={!answer} /><Note x={width - 4} y={66} anchor="end" tone={answer === 'alert' ? tone.limit : answer ? tone.good : tone.bad}>{answer ? recordsAfter[answer] : recordsWithout[event]}</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Event and layers">
      <Segmented label="Event" value={event} onChange={setEvent} options={Object.entries(eventNames)} />
      {ids.map(id => <ChipToggle key={id} label={controlNames[id]} checked={controls[id]} onChange={value => setControls(current => ({ ...current, [id]: value }))} />)}
    </ControlGroup>
    <Result>{answer ? layerText[answer] : 'No remaining layer answers this event. The other layers protect against something else.'}</Result>
  </Bench>;
}

export function WindowModel() {
  const [length, setLength] = useState(120);
  const [back, setBack] = useState(40);
  const [trouble, setTrouble] = useState(70);
  const latest = latestDecision(length, back);
  const fits = trouble <= latest;
  return <Bench caption="Blue is the new version. The way back starts at the moment when the trouble is noticed, and it turns red if it does not fit.">
    <PlotStage formula={`decide by: ${latest < 0 ? 'never' : 'minute ' + latest}`} status={fits ? `${latest - trouble} min to spare` : latest < 0 ? 'no time to go back' : `${trouble - latest} min too late`} tone={fits ? 'success' : 'danger'}>
      <Drawing height={150} maxWidth={640} label={`The window has ${length} minutes. Going back takes ${back}. Trouble is noticed at minute ${trouble}, so the old version is back at minute ${trouble + back}.`}>
        {width => { const x = minute => 14 + minute / 270 * (width - 28); return <>
          <rect x={x(0)} y="30" width={x(length) - x(0)} height="70" fill={tone.sealed} fillOpacity=".08" stroke={tone.sealed} strokeWidth="1.8" /><Note x={x(0)} y={20} anchor="start" tone={tone.sealed}>agreed window</Note>
          <Cell x={x(0)} y={48} w={Math.max(4, x(trouble) - x(0))} h={34} tone={tone.sealed} strong /><rect x={x(trouble)} y="48" width={x(trouble + back) - x(trouble)} height="34" fill={fits ? tone.limit : tone.bad} fillOpacity=".4" stroke={fits ? tone.limit : tone.bad} strokeWidth="2" />
          {latest >= 0 && <path d={`M${x(latest)} 26V106`} stroke={c.ink} strokeWidth="2.4" strokeDasharray="5 4" />}<path d={`M${x(0)} 114H${x(270)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 60, 120, 180, 240].map(minute => <g key={minute}><path d={`M${x(minute)} 109v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(minute)} y={136} mono>{minute}</Note></g>)}
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Minutes">
      <Slider name="Length of the window" min={60} max={180} step={10} value={length} onChange={setLength} format={value => value + ' min'} />
      <Slider name="Going back takes" min={10} max={90} step={5} value={back} onChange={setBack} format={value => value + ' min'} />
      <Slider name="Trouble noticed at" min={0} max={180} step={5} value={trouble} onChange={setTrouble} format={value => value + ' min'} />
    </ControlGroup>
    <Result items={[['Old version back at', `minute ${trouble + back}`], ['Window ends at', `minute ${length}`]]}>{fits ? 'Going back is still possible inside the window. The dashed line is the latest moment for it.' : latest < 0 ? 'Going back never fits into this window. Choose a longer window or a faster way back before you start.' : 'Going back would last longer than the window. The decision had to come before the dashed line.'}</Result>
  </Bench>;
}

const checkNames = { chain: 'root is trusted', name: 'name fits', dates: 'dates fit', revocation: 'not revoked' };
const chainText = {
  chain: 'The signatures lead to a root that this browser does not trust. Everything after that is worthless.',
  name: 'The certificate is genuine, but it was made for another name.',
  dates: 'The certificate was good once. It has expired.',
  revocation: 'The issuer has withdrawn the certificate, although its dates would still fit.',
};

export function ChainModel() {
  const [facts, setFacts] = useState({ trustedRoot: true, nameMatches: false, inDate: true, revoked: false });
  const checks = chainChecks(facts);
  const failed = checks.filter(check => !check.ok);
  const change = name => value => setFacts(current => ({ ...current, [name]: value }));
  return <Bench caption="A browser must have every answer right. One failed check is enough to refuse.">
    <PlotStage formula="portal.example.test" status={failed.length ? 'Refused' : 'Accepted'} tone={failed.length ? 'danger' : 'success'}>
      <Drawing height={214} maxWidth={520} label={`${checks.map(({ id, ok }) => `${checkNames[id]}: ${ok ? 'yes' : 'no'}`).join('. ')}.`}>
        {width => { const w = Math.min(130, (width - 40) / 3); const gap = (width - 16 - 3 * w) / 2; const cards = [['Root', facts.trustedRoot ? 'known' : 'unknown', facts.trustedRoot], ['Issuer', 'signed', true], [facts.nameMatches ? 'portal' : 'shop', facts.revoked ? 'revoked' : facts.inDate ? 'valid' : 'expired', facts.nameMatches && facts.inDate && !facts.revoked]]; return <>
          {cards.map(([name, note, ok], index) => { const x = 8 + index * (w + gap); return <g key={index}><Page x={x} y={14} w={w} h={66} tone={ok ? tone.good : tone.bad} strong={!ok} title={name} lines={[note]} />{index < 2 && <path d={`M${x + w} 47H${x + w + gap}`} stroke={tone.key} strokeWidth="3" />}</g>; })}
          {checks.map(({ id, ok }, index) => <g key={id}><Verdict x={24} y={106 + index * 28} ok={ok} r={10} /><Note x={44} y={111 + index * 28} anchor="start" tone={ok ? c.ink : tone.bad}>{ok ? checkNames[id] : { chain: 'root is not trusted', name: 'other name', dates: 'expired', revocation: 'revoked' }[id]}</Note></g>)}
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Facts about the certificate">
      <ChipToggle label="Root is in the browser" checked={facts.trustedRoot} onChange={change('trustedRoot')} />
      <ChipToggle label="Made for this name" checked={facts.nameMatches} onChange={change('nameMatches')} />
      <ChipToggle label="Still in date" checked={facts.inDate} onChange={change('inDate')} />
      <ChipToggle label="Withdrawn by the issuer" checked={facts.revoked} onChange={change('revoked')} />
    </ControlGroup>
    <Result>{failed.length ? chainText[failed[0].id] : 'All four answers are right. The browser continues, and this says nothing yet about the user.'}</Result>
  </Bench>;
}

export function ContainModel() {
  const [minute, setMinute] = useState(20);
  const [scope, setScope] = useState('affected');
  const { affected, off, working } = containment(minute, scope);
  return <Bench caption="Red laptops are affected. A dashed frame means that the laptop was cut off.">
    <PlotStage formula={`contained at minute ${minute}`} status={`${working} of ${machines} can work`} tone={working ? 'signal' : 'danger'}>
      <Drawing height={206} maxWidth={480} label={`${plural(affected, 'laptop')} affected. ${off} cut off. ${working} can work.`}>
        {width => Array.from({ length: machines }, (_, index) => { const x = (index % 4 + 0.5) * width / 4; const y = 28 + Math.floor(index / 4) * 50; const bad = index < affected; const cut = index < off; return <g key={index}>{cut && <rect x={x - 26} y={y - 21} width="52" height="42" rx="5" fill="none" stroke={bad ? tone.bad : tone.idle} strokeWidth="2" strokeDasharray="5 4" />}<Device kind="laptop" x={x} y={y} tone={bad ? tone.bad : cut ? tone.idle : tone.good} /></g>; })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Response">
      <Slider name="Contained at minute" min={0} max={50} step={5} value={minute} onChange={setMinute} />
      <Segmented label="Cut off" value={scope} onChange={setScope} options={[['affected', 'The affected ones'], ['all', 'Everything']]} />
    </ControlGroup>
    <Result items={[['Affected', affected], ['Cut off', off]]}>{affectedAt(minute) === machines ? 'It is too late to choose. Every laptop is affected.' : scope === 'all' ? `The spread stops, but ${plural(machines - affected, 'healthy laptop')} cannot work either.` : `The spread stops, and the healthy laptops keep working. Ten minutes later there would be ${affectedAt(minute + 10)} affected.`}</Result>
  </Bench>;
}

const placeText = {
  before: 'With this offset the transfer happened before the sign-in. The session cannot have caused it.',
  withSignIn: 'The transfer and the sign-in carry the same second. These logs cannot show which came first.',
  withRequest: 'The transfer and the request carry the same second. These logs cannot show which came first.',
  between: 'With this offset the transfer lies between the sign-in and the request. The order alone does not explain it.',
  after: 'With this offset the transfer comes after the request. The records fit together, but an identifier still has to link them.',
};

const placeStatus = { before: 'before the sign-in', withSignIn: 'same second as the sign-in', between: 'in between', withRequest: 'same second as the request', after: 'after the request' };

export function ClockModel() {
  const [offset, setOffset] = useState(0);
  const { seconds, place } = firewallTime(offset);
  const clock = 42 * 60 + seconds;
  return <Bench caption="Sign-in and request are from systems with a correct clock. Only the firewall’s clock is wrong.">
    <PlotStage formula={`firewall clock ${offset} s behind`} status={`transfer: ${placeStatus[place]}`} tone={place === 'after' ? 'success' : 'signal'}>
      <Drawing height={186} maxWidth={620} label={`Sign-in at 10:42:00, request at 10:42:07, transfer at 10:${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, '0')} after correction.`}>
        {width => { const x = second => 20 + (second + 25) / 70 * (width - 40); return <>
          <Head y={18}>Correct clocks</Head><path d={`M${x(-25)} 56H${x(45)}`} stroke={c.axis} strokeWidth="1.8" /><circle cx={x(0)} cy="56" r="8" fill={tone.key} /><circle cx={x(7)} cy="56" r="8" fill={tone.sealed} /><Note x={x(0) - 10} y={42} anchor="end" tone={tone.key}>sign-in</Note><Note x={x(7) + 10} y={42} anchor="start" tone={tone.sealed}>request</Note>
          <path d={`M${x(-25)} 126H${x(45)}`} stroke={c.axis} strokeWidth="1.8" /><circle cx={x(-20)} cy="126" r="8" fill={c.plot} stroke={tone.idle} strokeWidth="2" strokeDasharray="3 3" />{offset > 10 && <Arrow x1={x(-20) + 12} y1={126} x2={x(seconds) - 12} y2={126} color={tone.limit} />}<circle cx={x(seconds)} cy="126" r="8" fill={tone.limit} /><path d={`M${x(seconds)} 66V114`} stroke={tone.limit} strokeDasharray="4 4" strokeWidth="1.6" />
          <Note x={8} y={156} anchor="start">firewall wrote 10:41:40</Note><Note x={width - 8} y={176} anchor="end" tone={tone.limit}>{`corrected 10:${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, '0')}`}</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Measured clock error">
      <Slider name="Firewall is behind by" min={0} max={60} step={1} value={offset} onChange={setOffset} format={value => value + ' s'} />
    </ControlGroup>
    <Result>{placeText[place]}</Result>
  </Bench>;
}

const joinText = {
  time: 'All three people were signed in before the export. The time alone leaves everyone in question.',
  address: 'Two people used the same address, one after the other. That is not yet one person.',
  session: 'Only one sign-in has this session. The export belongs to it, although somebody else could have used Kim’s session.',
};

export function JoinModel() {
  const [field, setField] = useState('time');
  const found = joinExport(field);
  return <Bench caption="The coloured field is the one that both records must share.">
    <PlotStage formula={`joined by: ${field === 'session' ? 'session ID' : field}`} status={`${plural(found.length, 'account')} possible`} tone={found.length === 1 ? 'success' : 'signal'}>
      <Drawing height={200} maxWidth={520} label={`Joined by ${field}, the export could belong to ${found.join(', ')}.`}>
        {width => { const left = Math.min(156, width - 128); const right = width - 88; return <>
          <Head y={16}>Sign-ins</Head><Head x={right} y={16}>Export</Head>
          {signInRecords.map((record, index) => { const y = 26 + index * 58; const hit = found.includes(record.user); return <g key={record.user}><path d={`M${left + 4} ${y + 24}L${right - 4} 108`} stroke={hit ? tone.good : tone.idle} strokeWidth={hit ? 2.6 : 1.4} strokeDasharray={hit ? undefined : '3 5'} /><rect x="8" y={y} width={left - 8} height="48" rx="4" fill={c.plot} stroke={hit ? tone.good : tone.idle} strokeWidth="2" /><Note x={16} y={y + 19} anchor="start" tone={c.ink}>{record.user}</Note><Note x={left - 6} y={y + 19} anchor="end" tone={field === 'time' ? tone.limit : c.muted} mono>{`10:0${record.time}`}</Note><Note x={16} y={y + 38} anchor="start" tone={field === 'address' ? tone.limit : c.muted} mono>{record.address}</Note><Note x={left - 6} y={y + 38} anchor="end" tone={field === 'session' ? tone.limit : c.muted} mono>{record.session}</Note></g>; })}
          <Page x={right} y={64} w={80} h={88} title="plan.pdf">{[['time', `10:0${exportRecord.time}`], ['address', exportRecord.address], ['session', exportRecord.session]].map(([id, value], index) => <Note key={id} x={right + 8} y={102 + index * 19} anchor="start" mono tone={field === id ? tone.limit : c.muted} halo="none">{value}</Note>)}</Page>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Link the records">
      <Segmented label="Join by" value={field} onChange={setField} options={[['time', 'Time'], ['address', 'Address'], ['session', 'Session ID']]} />
    </ControlGroup>
    <Result>{joinText[field]}</Result>
  </Bench>;
}
