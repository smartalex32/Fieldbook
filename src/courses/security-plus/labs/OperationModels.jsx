import React, { useState } from 'react';
import {
  Action, Actions, Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Cross, Device, Disc, Drawing, Envelope, Head, KeyShape, Legend, Note, Page, Person, plural, PlotStage, Result, Segmented, Slider, Tick, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import {
  accountsMade, alertCounts, availability, deviceChecks, deviceStandard, drawSample, firewallRules, firstMatch, invoiceState, keptInvoices, lossScale, reportMinutes, reportRate, retire, retirementGaps, reviewUnits, rightsAfter, safeguardValue, scoredEvents, updateRound,
} from './case-models.js';

const packets = { customer: ['customer', 443], office: ['office', 443], admin: ['admin', 22], stranger: ['stranger', 22] };

export function FirewallModel() {
  const [sender, setSender] = useState('admin');
  const [blockFirst, setBlockFirst] = useState(true);
  const order = blockFirst ? ['office', 'block', 'admin', 'rest'] : ['office', 'admin', 'block', 'rest'];
  const [from, port] = packets[sender];
  const { index: hit, allow } = firstMatch(order, { from, port });
  return <Bench caption="The firewall stops reading at the first rule that fits. The rules below it do not count.">
    <PlotStage formula={`${from}, port ${port}`} status={`rule ${hit + 1}: ${allow ? 'allowed' : 'refused'}`} tone={allow ? 'success' : 'danger'}>
      <Drawing height={176} maxWidth={480} label={`A request from ${from} to port ${port} fits rule ${hit + 1} and is ${allow ? 'allowed' : 'refused'}.`}>
        {width => { const left = 48; const w = (width - left - 32) / 3; return order.map((id, index) => { const rule = firewallRules[id]; const y = 12 + index * 41; const mark = index === hit; const colour = mark ? allow ? tone.good : tone.bad : tone.sealed; return <g key={id}>{index <= hit ? <Arrow x1={14} y1={y - (index ? 24 : 8)} x2={14} y2={y + 12} color={tone.open} /> : null}<Note x={34} y={y + 20} mono>{index + 1}</Note>{[rule.from, rule.port ?? 'any', rule.allow ? 'allow' : 'deny'].map((text, column) => <Cell key={column} x={left + column * (w + 4)} y={y} w={w} h={30} tone={index > hit ? tone.idle : colour} strong={mark} dash={index > hit ? '4 3' : undefined}>{text}</Cell>)}</g>; }); }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Request and rules">
      <Segmented label="Request from" value={sender} onChange={setSender} options={[['office', 'Office, 443'], ['admin', 'Admin, 22'], ['stranger', 'Stranger, 22'], ['customer', 'Customer, 443']]} />
      <ChipToggle label="Refuse port 22 before the admin rule" checked={blockFirst} onChange={setBlockFirst} />
    </ControlGroup>
    <Result>{sender === 'admin' ? blockFirst ? 'Rule 2 refuses everyone on port 22, so the rule for the administrator is never read. Change the order.' : 'The admin rule is read first and fits.' : sender === 'stranger' ? 'The stranger is refused with either order.' : sender === 'office' ? 'The first rule fits, and the firewall reads no further.' : 'No rule names customers, so the last rule refuses them. If they should come in, they need a rule of their own.'}</Result>
  </Bench>;
}

const gapText = { records: 'The records are gone, because the disk was wiped without a copy.', disk: 'The disk still holds readable data.', accounts: 'Accounts and keys of the old system still work.', list: 'The inventory still says that the system is in use.' };

export function RetirementModel() {
  const [done, setDone] = useState({ copied: false, closed: false, wiped: true, listed: false, lost: true });
  const gaps = retirementGaps(done);
  const change = name => value => setDone(current => retire(current, name, value));
  const parts = [['records', 'Records', 'database', done.lost ? 'lost' : done.copied ? 'safe copy' : 'on the disk'], ['disk', 'Old disk', 'server', done.wiped || done.lost ? 'wiped' : 'readable'], ['accounts', 'Accounts', null, done.closed ? 'closed' : 'still open'], ['list', 'Inventory', null, done.listed ? 'retired' : '“in use”']];
  return <Bench caption="Green is finished. Red is something that would be left behind if you stopped now.">
    <PlotStage formula="retiring one system" status={gaps.length ? `${plural(gaps.length, 'gap')} left` : 'complete'} tone={gaps.length ? 'danger' : 'success'}>
      <Drawing height={128} maxWidth={560} label={gaps.length ? gaps.map(id => gapText[id]).join(' ') : 'Nothing is left behind.'}>
        {width => parts.map(([id, name, kind, state], index) => { const x = (index + 0.5) * width / 4; const bad = gaps.includes(id); const colour = bad ? tone.bad : id === 'records' && !done.copied ? tone.limit : tone.good; return <g key={id}><Note x={x} y={18} tone={c.ink}>{name}</Note>{kind ? <Device kind={kind} x={x} y={56} tone={colour} /> : id === 'accounts' ? <KeyShape x={x} y={56} tone={bad ? tone.bad : tone.good} hollow={!bad} /> : <Page x={x - 22} y={34} w={44} h={44} tone={colour} />}<Note x={x} y={102} tone={colour}>{state.split(' ')[0]}</Note><Note x={x} y={119} tone={colour}>{state.split(' ').slice(1).join(' ')}</Note></g>; })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Work that is done">
      <ChipToggle label="Records copied and checked" checked={done.copied} onChange={change('copied')} />
      <ChipToggle label="Accounts and keys closed" checked={done.closed} onChange={change('closed')} />
      <ChipToggle label="Disk wiped" checked={done.wiped} onChange={change('wiped')} />
      <ChipToggle label="Inventory updated" checked={done.listed} onChange={change('listed')} />
      <Actions><Action onClick={() => setDone({ copied: false, closed: false, wiped: false, listed: false, lost: false })}>Start again</Action></Actions>
    </ControlGroup>
    <Result>{done.lost ? `${done.copied ? 'There was nothing left to copy, because the disk had already been wiped.' : gapText.records} Start again and copy the records first.` : gaps.length ? gapText[gaps[0]] : 'The records are safe, nothing old can be used, and the list is true.'}</Result>
  </Bench>;
}

export function UpdateModel() {
  const [round, setRound] = useState(1);
  const [view, setView] = useState('installed');
  const servers = updateRound(round);
  const good = servers.filter(server => server[view]).length;
  const really = servers.filter(server => server.fixed).length;
  return <Bench caption="Server 5 receives the update but keeps running the old version until somebody restarts it.">
    <PlotStage formula={view === 'installed' ? 'says the update tool' : 'says a new scan'} status={`${good} of 12`} tone={good === 12 && view === 'fixed' ? 'success' : 'signal'}>
      <Drawing height={186} maxWidth={520} label={`${view === 'installed' ? 'Installed' : 'New version running'} on ${good} of 12 servers.`}>
        {width => servers.map((server, index) => { const x = (index % 4 + 0.5) * width / 4; const y = 30 + Math.floor(index / 4) * 60; const ok = server[view]; return <g key={index}><Device kind="server" x={x - 12} y={y} tone={ok ? tone.good : tone.bad} /><Verdict x={x + 20} y={y} ok={ok} r={9} /><Note x={x - 12} y={y + 32} mono>{index + 1}</Note></g>; })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Update">
      <Slider name="Rounds of updates" min={0} max={3} value={round} onChange={setRound} />
      <Segmented label="Ask" value={view} onChange={setView} options={[['installed', 'The update tool'], ['fixed', 'A new scan']]} />
    </ControlGroup>
    <Result items={[['Tool reports', servers.filter(server => server.installed).length], ['Really repaired', really]]}>{really === 12 ? 'Tool and scan agree. The task can be closed with this evidence.' : round === 0 ? 'Nothing has been installed yet.' : 'The tool counts one server too many. It knows what was installed, and the scan knows what is running.'}</Result>
  </Bench>;
}

const share = value => value === null ? 'none' : `${Math.round(value * 100)}%`;

export function ThresholdModel() {
  const [threshold, setThreshold] = useState(6);
  const { tp, fp, fn, precision, recall } = alertCounts(threshold);
  return <Bench caption="Red dots are the four real incidents, green dots the nine harmless events. In real work you do not see the colours beforehand.">
    <PlotStage formula={`alert from score ${threshold}`} status={`${tp + fp} alerts, ${fn} missed`} tone={fn ? 'signal' : 'success'}>
      <Drawing height={156} maxWidth={620} label={`Flagged: ${plural(tp, 'incident')} and ${plural(fp, 'harmless event')}. Missed: ${plural(fn, 'incident')}.`}>
        {width => { const x = score => 16 + score / 10 * (width - 32); return <>
          <rect x={x(threshold)} y="10" width={x(10) - x(threshold)} height="102" fill={tone.limit} fillOpacity=".13" /><path d={`M${x(threshold)} 10V112`} stroke={tone.limit} strokeWidth="2.8" />
          {scoredEvents.map(({ score, incident }) => { const flagged = score >= threshold; const colour = incident ? tone.bad : tone.good; return <circle key={score} cx={x(score)} cy={incident ? 36 : 84} r="8" fill={colour} fillOpacity={flagged ? 0.8 : 0.12} stroke={colour} strokeWidth="2" />; })}
          <path d={`M${x(0)} 112H${x(10)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 2, 4, 6, 8, 10].map(score => <Note key={score} x={x(score)} y={131} mono>{score}</Note>)}<Note x={x(5)} y={150}>score of the event</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Rule">
      <Slider name="Alert from score" min={0} max={10} step={0.5} value={threshold} onChange={setThreshold} />
    </ControlGroup>
    <Result items={[['Precision', share(precision)], ['Recall', share(recall)]]}>{precision === null ? 'Nothing is flagged. The queue is empty, and all four incidents are missed.' : fn === 0 ? `All incidents are found. For that, somebody looks at ${plural(fp, 'harmless event')} too.` : fp === 0 ? 'Every alert is right, but the quiet queue hides missed incidents.' : `${fn === 1 ? 'One incident is' : fn + ' incidents are'} missed, and ${fp} of the alerts ${fp === 1 ? 'is' : 'are'} harmless.`}</Result>
  </Bench>;
}

export function RightsModel() {
  const [changes, setChanges] = useState(2);
  const [takeBack, setTakeBack] = useState(false);
  const { held, needed, conflict } = rightsAfter(changes, takeBack);
  const jobs = ['help desk', 'accounts', 'purchasing', 'archive'];
  return <Bench caption="Creating an order and paying its invoice should need two people.">
    <PlotStage formula={`now: ${jobs[changes]}`} status={conflict ? 'dangerous pair' : `${plural(held.length, 'right')} held`} tone={conflict ? 'danger' : held.length > 1 ? 'signal' : 'success'}>
      <Drawing height={194} maxWidth={520} label={`In ${jobs[changes]} the person holds ${held.join(', ')} and needs ${needed}.`}>
        {width => { const step = (width - 8) / 4; return <>{jobs.map((job, index) => { const x = 4 + (index + 0.5) * step; return <g key={job}><Note x={x} y={index % 2 ? 82 : 18} tone={index === changes ? c.ink : c.muted}>{job.split(' ')[0]}</Note>{index === changes ? <Person x={x} y={46} tone={tone.key} /> : <circle cx={x} cy="46" r="5" fill={index < changes ? tone.idle : c.plot} stroke={tone.idle} strokeWidth="1.8" />}{index < changes && <path d={`M${x + 10} 46H${x + step - 18}`} stroke={tone.idle} strokeWidth="2" />}</g>; })}
          {held.map((right, index) => { const w = Math.min(118, (width - 24) / 2); const extra = right !== needed; const danger = conflict && right !== 'tickets' && right !== 'old files'; return <Cell key={right} x={width / 2 - w - 4 + (index % 2) * (w + 8)} y={96 + Math.floor(index / 2) * 42} w={w} h={34} tone={danger ? tone.bad : extra ? tone.limit : tone.good} strong={danger || !extra} dash={extra ? '5 4' : undefined}>{right}</Cell>; })}</>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Career">
      <Slider name="Changes of job" min={0} max={3} value={changes} onChange={setChanges} />
      <ChipToggle label="Old rights are taken back" checked={takeBack} onChange={setTakeBack} />
    </ControlGroup>
    <Result>{conflict ? 'This one account can create an order and pay for it. No single change looked wrong.' : held.length > 1 ? 'The dashed rights are no longer needed. They wait for a mistake or a thief.' : 'The account holds only what the present job needs.'}</Result>
  </Bench>;
}

export function RetryModel() {
  const [lost, setLost] = useState(1);
  const [numbered, setNumbered] = useState(false);
  const made = accountsMade(lost, numbered);
  return <Bench caption="A cross is an answer that did not arrive. The program then sends its request again.">
    <PlotStage formula={numbered ? 'every request says no. 71' : 'requests without a number'} status={`${plural(made, 'account')} made`} tone={made === 1 ? 'success' : 'danger'}>
      <Drawing height={206} maxWidth={560} label={`Sent: ${plural(lost + 1, 'request')}. Made: ${plural(made, 'account')}.`}>
        {width => { const server = width * 0.55; return <>
          {Array.from({ length: lost + 1 }, (_, index) => { const y = 24 + index * 46; return <g key={index}><Envelope x={40} y={y} w={60} h={32} tone={tone.open}>{numbered ? 'no. 71' : 'new'}</Envelope><Arrow x1={74} y1={y - 5} x2={server - 24} y2={y - 5} color={tone.open} /><path d={`M${server - 24} ${y + 9}H${index < lost ? 116 : 78}`} stroke={index < lost ? tone.bad : tone.good} strokeWidth="2" strokeDasharray={index < lost ? '4 4' : undefined} />{index < lost ? <Cross x={106} y={y + 9} size={5} /> : <Tick x={86} y={y + 19} size={4} />}{(!numbered || index === 0) ? <Cell x={width - 76} y={y - 15} w={68} h={30} tone={index ? tone.bad : tone.good} strong>{index ? 'account ' + (index + 1) : 'account'}</Cell> : <Note x={width - 42} y={y + 5}>known</Note>}</g>; })}
          <rect x={server - 20} y="8" width="36" height="172" rx="5" fill={tone.sealed} fillOpacity=".14" stroke={tone.sealed} strokeWidth="2" /><Note x={server - 2} y={194} tone={c.ink}>server</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="One order for one account">
      <Slider name="Lost answers" min={0} max={3} value={lost} onChange={setLost} />
      <ChipToggle label="Request carries a number" checked={numbered} onChange={setNumbered} />
    </ControlGroup>
    <Result>{lost === 0 ? 'The first answer arrives. The fault cannot be seen yet.' : numbered ? 'The server recognises number 71 and only repeats its answer. Sending again does no harm.' : 'The server cannot tell a repetition from a new order. It makes one account for each request.'}</Result>
  </Bench>;
}

const standardNames = { disk: 'Disk encrypted', lock: 'Locks itself after', update: 'Last update' };

export function StandardModel() {
  const [device, setDevice] = useState({ encrypted: true, lock: 30, update: 9 });
  const checks = deviceChecks(device);
  const failed = checks.filter(check => !check.ok);
  const change = name => value => setDevice(current => ({ ...current, [name]: value }));
  const values = { disk: [device.encrypted ? 'yes' : 'no', 'yes'], lock: [`${device.lock} min`, `${deviceStandard.lock} min`], update: [`${device.update} days`, `${deviceStandard.update} days`] };
  return <Bench caption="The left column is what the laptop shows. The right column is the requirement in the standard.">
    <PlotStage formula="one laptop, one standard" status={failed.length ? `${plural(failed.length, 'requirement')} missed` : 'meets the standard'} tone={failed.length ? 'danger' : 'success'}>
      <Drawing height={174} maxWidth={480} label={checks.map(({ id, ok }) => `${standardNames[id]}: ${values[id][0]}, ${ok ? 'fits' : 'does not fit'}`).join('. ') + '.'}>
        {width => { const w = (width - 60) / 2; return checks.map(({ id, ok }, index) => { const y = 6 + index * 56; return <g key={id}><Note x={8} y={y + 14} anchor="start" tone={c.ink}>{standardNames[id]}</Note><Cell x={8} y={y + 20} w={w} h={28} tone={ok ? tone.good : tone.bad} strong={!ok}>{values[id][0]}</Cell><Note x={w + 22} y={y + 39}>{id === 'disk' ? '=' : '≤'}</Note><Cell x={w + 36} y={y + 20} w={w - 16} h={28} tone={tone.limit}>{values[id][1]}</Cell><Verdict x={width - 14} y={y + 34} ok={ok} r={9} /></g>; }); }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Settings of the laptop">
      <ChipToggle label="Disk is encrypted" checked={device.encrypted} onChange={change('encrypted')} />
      <Slider name="Locks after" min={1} max={30} value={device.lock} onChange={change('lock')} format={value => value + ' min'} />
      <Slider name="Days since the update" min={0} max={30} value={device.update} onChange={change('update')} />
    </ControlGroup>
    <Result>{failed.length ? 'Two people who check this laptop will find the same result, because the standard gives exact values.' : 'All three requirements are met. A policy that only says “secure laptops” could not be checked like this.'}</Result>
  </Bench>;
}

const money = value => `${value < 0 ? '−' : ''}$${Math.round(Math.abs(value)).toLocaleString('en-GB')}`;

export function LossModel() {
  const [percent, setPercent] = useState(25);
  const [rate, setRate] = useState(0.5);
  const [cost, setCost] = useState(12);
  const { single, before, after, benefit } = safeguardValue({ factor: percent / 100, rate, cost: cost * 1000 });
  return <Bench caption="The asset is worth $200,000. The safeguard prevents three events in five. Red is expected loss, amber is the cost of the safeguard.">
    <PlotStage formula={`one event: ${money(single)}`} status={benefit > 0 ? `saves ${money(benefit)} a year` : benefit ? `costs ${money(-benefit)} a year more` : 'breaks even'} tone={benefit > 0 ? 'success' : benefit ? 'danger' : 'primary'}>
      <Drawing height={186} maxWidth={620} label={`Without the safeguard ${money(before)} a year. With it ${money(after)} loss and ${money(cost * 1000)} cost.`}>
        {width => { const end = lossScale(Math.max(before, after + cost * 1000)); const w = value => value / end * (width - 16); return <>
          {[0, 0.5, 1].map(part => <g key={part}><path d={`M${8 + w(end * part)} 26V60M${8 + w(end * part)} 96V138`} stroke={c.grid} strokeWidth="1.4" /><Note x={8 + w(end * part)} y={154} anchor={part === 0 ? 'start' : part === 1 ? 'end' : 'middle'} mono>{money(end * part)}</Note></g>)}<path d={`M8 138H${width - 8}`} stroke={c.axis} strokeWidth="1.8" />
          <Note x={8} y={177} anchor="start">{end === 30000 ? 'dollars a year' : `dollars a year, longer scale: ${money(end)}`}</Note>
          <Head y={18}>Without: {money(before)}</Head><rect x="8" y="26" width={Math.max(2, w(before))} height="34" rx="3" fill={tone.bad} fillOpacity=".35" stroke={tone.bad} strokeWidth="2" />
          <Head y={88}>With: {money(after + cost * 1000)}</Head><rect x="8" y="96" width={Math.max(2, w(after))} height="34" rx="3" fill={tone.bad} fillOpacity=".35" stroke={tone.bad} strokeWidth="2" /><rect x={8 + w(after)} y="96" width={Math.max(2, w(cost * 1000))} height="34" rx="3" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="2" />
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Estimate">
      <Slider name="Lost in one event" min={5} max={100} step={5} value={percent} onChange={setPercent} format={value => value + '%'} />
      <Slider name="Events in a year" min={0.1} max={3} step={0.1} value={rate} onChange={setRate} />
      <Slider name="Safeguard costs" min={1} max={60} value={cost} onChange={setCost} format={value => `$${value},000`} />
    </ControlGroup>
    <Result items={[['Expected loss before', money(before)], ['Expected loss after', money(after)]]}>{benefit > 0 ? `The safeguard saves ${money(benefit)} a year more than it costs. Change the number of events a little and see whether that stays true.` : benefit === 0 ? 'The safeguard saves exactly what it costs.' : 'In money alone the safeguard costs more than it saves. A law or danger to people can still demand it.'}</Result>
  </Bench>;
}

const percentText = value => `${(value * 100).toFixed(2)}%`;

export function AvailabilityModel() {
  const [start, setStart] = useState(18);
  const [length, setLength] = useState(6);
  const { counted, supplier, user } = availability(start, length);
  return <Bench caption="One outage in a month of 30 days. The contract counts only 08:00 to 20:00.">
    <PlotStage formula={`${length} h down, ${counted} h counted`} status={supplier >= 0.995 ? 'promise kept: 99.5%' : 'promise broken: 99.5%'} tone={supplier >= 0.995 ? 'success' : 'danger'}>
      <Drawing height={150} maxWidth={640} label={`The outage lasts from ${start}:00 for ${plural(length, 'hour')}. ${plural(counted, 'hour')} ${counted === 1 ? 'counts' : 'count'}.`}>
        {width => { const x = hour => 12 + hour / 24 * (width - 24); const from = Math.max(start, 8); return <>
          <Note x={x(14)} y={20} tone={tone.sealed}>hours in the contract</Note><rect x={x(0)} y="30" width={x(24) - x(0)} height="40" fill={tone.idle} fillOpacity=".08" stroke={tone.idle} /><rect x={x(8)} y="30" width={x(20) - x(8)} height="40" fill={tone.sealed} fillOpacity=".15" stroke={tone.sealed} strokeWidth="2" />
          <rect x={x(start)} y="38" width={x(start + length) - x(start)} height="24" fill={tone.bad} fillOpacity=".25" stroke={tone.bad} strokeWidth="1.8" strokeDasharray="4 3" />{counted > 0 && <rect x={x(from)} y="38" width={x(from + counted) - x(from)} height="24" fill={tone.bad} fillOpacity=".6" />}
          {[0, 8, 20, 24].map(hour => <Note key={hour} x={x(hour)} y={90} anchor={hour === 0 ? 'start' : hour === 24 ? 'end' : 'middle'} mono>{hour}</Note>)}<Note x={8} y={122} anchor="start" tone={c.ink}>supplier: {percentText(supplier)}</Note><Note x={8} y={142} anchor="start" tone={c.ink}>every hour: {percentText(user)}</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Outage">
      <Slider name="Begins at" min={0} max={18} value={start} onChange={setStart} format={value => value + ':00'} />
      <Slider name="Lasts" min={1} max={6} value={length} onChange={setLength} format={value => plural(value, 'hour')} />
    </ControlGroup>
    <Result>{counted === 0 ? 'The supplier reports 100%. Somebody who needs the service at night sees something else.' : counted < length ? 'Only the dark part counts. Agree on the hours before you compare numbers.' : 'The whole outage counts. The supplier’s number is the lower one now, because it is measured against fewer hours.'}</Result>
  </Bench>;
}

const invoiceNames = { future: 'not yet', kept: 'kept', held: 'on hold', destroyed: 'destroyed' };

export function HoldModel() {
  const [year, setYear] = useState(2025);
  const [hold, setHold] = useState(true);
  const states = keptInvoices.map(invoice => invoiceState(invoice, year, hold));
  return <Bench caption="Invoices are kept for three years. The dispute is about invoice 2 and lasts from 2023 to 2027.">
    <PlotStage formula={`year ${year}`} status={`${states.filter(state => state === 'kept' || state === 'held').length} of 3 exist`} tone={states[1] === 'destroyed' && year < 2027 ? 'danger' : 'primary'}>
      <Legend items={[['Kept for three years', tone.sealed], ...(hold ? [['Hold', tone.key]] : [])]} />
      <Drawing height={170} maxWidth={600} label={states.map((state, index) => `Invoice ${index + 1}: ${invoiceNames[state]}`).join('. ') + '.'}>
        {width => { const x = value => 40 + (value - 2020) / 8 * (width - 60); return <>
          {keptInvoices.map((invoice, index) => { const y = 14 + index * 42; const on = invoice.held && hold; return <g key={invoice.id}><Disc x={16} y={y + 14} r={11}>{invoice.id}</Disc><Cell x={x(invoice.from)} y={y} w={x(invoice.from + 3) - x(invoice.from)} h={28} tone={tone.sealed} />{on && <Cell x={x(invoice.from + 3)} y={y} w={x(2027) - x(invoice.from + 3)} h={28} tone={tone.key} strong />}<circle cx={x(year)} cy={y + 14} r="6" fill={states[index] === 'destroyed' ? tone.bad : states[index] === 'future' ? c.plot : tone.good} stroke={states[index] === 'destroyed' ? tone.bad : states[index] === 'future' ? tone.idle : tone.good} strokeWidth="2" /></g>; })}
          <path d={`M${x(year)} 8V136`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="4 3" />{[2020, 2022, 2024, 2026, 2028].map(value => <Note key={value} x={x(value)} y={156} mono>{width < 330 ? `’${String(value).slice(2)}` : value}</Note>)}
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Time and dispute">
      <Slider name="Year" min={2020} max={2028} value={year} onChange={setYear} />
      <ChipToggle label="Hold on invoice 2" checked={hold} onChange={setHold} />
    </ControlGroup>
    <Result items={states.map((state, index) => [`Invoice ${index + 1}`, invoiceNames[state]])}>{states[1] === 'future' ? 'Invoice 2 does not exist yet.' : states[1] === 'held' ? 'Invoice 2 would be gone by the schedule. The hold keeps it, and only it.' : states[1] === 'destroyed' ? year < 2027 ? 'The dispute is still open, and its evidence was destroyed.' : !hold ? 'Without a hold, invoice 2 was destroyed in 2024, while the dispute was open.' : 'The hold has ended, so invoice 2 follows the ordinary schedule again.' : 'The ordinary schedule still keeps invoice 2. The hold makes no difference yet.'}</Result>
  </Bench>;
}

export function SampleModel() {
  const [count, setCount] = useState(8);
  const [way, setWay] = useState('first');
  const { cases, found, units } = drawSample(count, way === 'spread');
  return <Bench caption="Every square is one access review that should have been done. Four of the forty are missing.">
    <PlotStage formula={`${count} of 40 examined`} status={`${found.length} missing found`} tone={found.length ? 'signal' : 'primary'}>
      <Drawing height={162} maxWidth={560} label={`${plural(count, 'case')} from ${units.join(', ')}. ${plural(found.length, 'missing review')} found.`}>
        {width => { const step = (width - 84) / 10; return reviewUnits.map((unit, row) => <g key={unit}><Note x={8} y={31 + row * 38} anchor="start" tone={units.includes(unit) ? c.ink : c.muted}>{unit}</Note>{Array.from({ length: 10 }, (_, column) => { const id = row * 10 + column; const looked = cases.has(id); const bad = found.includes(id); return <g key={column}><rect x={76 + column * step} y={12 + row * 38} width={step - 4} height="28" rx="2" fill={looked ? bad ? tone.bad : tone.good : tone.idle} fillOpacity={looked ? 0.45 : 0.05} stroke={looked ? bad ? tone.bad : tone.good : tone.idle} strokeWidth="1.8" strokeDasharray={looked ? undefined : '3 3'} />{bad && <Cross x={76 + column * step + (step - 4) / 2} y={26 + row * 38} size={4} />}</g>; })}</g>); }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Sample">
      <Slider name="Cases examined" min={4} max={40} value={count} onChange={setCount} />
      <Segmented label="Taken from" value={way} onChange={setWay} options={[['first', 'The top of the list'], ['spread', 'All four units']]} />
    </ControlGroup>
    <Result items={[['Units covered', `${units.length} of 4`], ['Missing found', `${found.length} of 4`]]}>{count === 40 ? 'You have seen every case, so nothing is left to conclude.' : units.length < 4 ? `The sample says nothing about ${reviewUnits.filter(unit => !units.includes(unit)).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : found.length ? 'All units are covered, and there is a problem to follow up.' : 'All units are covered, but a small sample can still miss a rare fault.'}</Result>
  </Bench>;
}

export function ReportModel() {
  const [minutes, setMinutes] = useState(60);
  const [repeats, setRepeats] = useState(true);
  const result = reportRate(minutes, repeats);
  const last = 480;
  return <Bench caption="180 people received the exercise message. Each step up is one report.">
    <PlotStage formula={`${result.reports} ÷ 180`} status={`${(result.rate * 100).toFixed(1)}%`} tone={repeats && result.repeats ? 'danger' : 'primary'}>
      <Drawing height={186} maxWidth={620} label={`After ${plural(minutes, 'minute')} ${plural(result.people, 'person has', 'people have')} reported, and ${plural(result.repeats, 'message is a repetition', 'messages are repetitions')}.`}>
        {width => { const x = value => 40 + value / last * (width - 60); const y = value => 142 - value * 2.1; const line = reportMinutes.map((time, index) => `H${x(time)}V${y(index + 1)}`).join(''); return <>
          {[0, 15, 30, 45, 60].map(value => <g key={value}><path d={`M${x(0)} ${y(value)}H${x(last)}`} stroke={c.grid} strokeWidth="1.2" /><Note x={34} y={y(value) + 5} anchor="end" mono>{value}</Note></g>)}
          <path d={`M${x(0)} ${y(0)}${line}H${x(last)}`} fill="none" stroke={tone.good} strokeWidth="2.6" /><path d={`M${x(minutes)} 14V142`} stroke={tone.limit} strokeWidth="2.4" /><circle cx={x(minutes)} cy={y(result.people)} r="6" fill={tone.good} />{repeats && result.repeats > 0 && <circle cx={x(minutes)} cy={y(result.reports)} r="6" fill={tone.bad} />}
          {[0, 2, 4, 6, 8].map(hour => <Note key={hour} x={x(hour * 60)} y={161} mono>{hour}</Note>)}<Note x={x(240)} y={180}>hours after the message</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Measurement">
      <Slider name="Counted until" min={10} max={480} step={10} value={minutes} onChange={setMinutes} format={value => value + ' min'} />
      <ChipToggle label="Count repeated reports too" checked={repeats} onChange={setRepeats} />
    </ControlGroup>
    <Result items={[['People who reported', result.people], ['Median delay', result.median === null ? 'none' : `${result.median} min`]]}>{repeats && result.repeats ? `${plural(result.repeats, 'message')} came from people who had already reported. Counting them makes the rate too high.` : result.people === 45 ? 'All 45 people are counted once. That is the final rate of 25%.' : 'The rate still grows. Say how long you waited whenever you give the number.'}</Result>
  </Bench>;
}
