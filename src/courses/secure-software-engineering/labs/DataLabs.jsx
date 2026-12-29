import React, { useState } from 'react';
import {
  Arrow, Barrier, Bench, c, Cell, ChipToggle, ControlGroup, Device, Disc, Drawing, Head, Intruder, Label, Lines, Note, Page, Person, plural, PlotStage, Result, Rule,
  Segmented, Select, Slider, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import { countDecision, judgeRequest, logFields, maxSamples, outgoingStop, reviewLog } from './lab-models.js';
import { acknowledge, ackOperators, pendingAlert, sensors, validateBatch } from './models.js';

export function ValidationLab() {
  const [sensor, setSensor] = useState(sensors[0]);
  const [samples, setSamples] = useState(8);
  const [bytes, setBytes] = useState(32);
  const decision = validateBatch(sensor, samples, bytes);
  const stated = samples * 4;
  const difference = bytes - stated;
  return <Bench caption="One small square is one byte, and a bracket holds one sample. The dotted frames are room for 32 samples.">
    <PlotStage formula={`${samples} × 4 = ${stated} bytes`} status={decision.accepted ? 'Accepted' : 'Refused'} tone={decision.accepted ? 'success' : 'danger'}>
      <Drawing height={width => (width < 440 ? 292 : 196)} maxWidth={620} label={`${samples} samples need ${stated} bytes and ${bytes} bytes were measured. ${decision.accepted ? 'Accepted' : 'Refused'}: ${decision.reason}.`}>
        {width => {
          const perRow = width < 440 ? 4 : 8;
          const group = (width - 16) / perRow;
          const cell = (group - 6) / 4;
          const count = Math.max(34, samples);
          const known = sensors.includes(sensor);
          return <>
            <Device kind="sensor" x={26} y={30} tone={known ? tone.sealed : tone.bad} scale={0.8} /><Note x={48} y={34} anchor="start" tone={c.ink}>{sensor}</Note><Verdict x={width - 20} y={28} ok={known} />
            {Array.from({ length: count }, (_, index) => {
              const x = 8 + (index % perRow) * group;
              const y = 58 + Math.floor(index / perRow) * 24;
              const wanted = index < samples;
              const over = index >= maxSamples;
              return <g key={index}>
                {!over && <rect x={x} y={y - 1} width={cell * 4} height="15" rx="2" fill="none" stroke={tone.idle} strokeOpacity=".6" strokeDasharray="2 4" />}
                {Array.from({ length: 4 }, (_, part) => {
                  const position = index * 4 + part;
                  const here = position < bytes;
                  if (!wanted && !here) return null;
                  const fits = wanted && here && !over;
                  return <rect key={part} x={x + part * cell + 0.8} y={y} width={cell - 1.6} height="13" rx="1.5" fill={fits ? tone.open : tone.bad} fillOpacity={here ? fits ? 0.35 : 0.75 : 0.04} stroke={fits ? tone.open : tone.bad} strokeDasharray={here ? undefined : '3 2'} />;
                })}
                {wanted && <path d={`M${x + 1} ${y + 15}v3h${cell * 4 - 2}v-3`} fill="none" stroke={over ? tone.bad : tone.sealed} strokeWidth="1.8" />}
              </g>;
            })}
            {(() => { const y = 58 + maxSamples / perRow * 24 - 2; return (samples > 28 || bytes > 112) && <><path d={`M8 ${y}H${width - 8}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Note x={width - 8} y={y + 18} anchor="end" tone={tone.limit}>limit: 32 samples</Note></>; })()}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Batch">
      <Select name="Sensor" value={sensor} onChange={setSensor} options={[...sensors, 'Unregistered sensor'].map(name => [name, name])} />
      <Slider name="Number of samples" min={0} max={34} value={samples} onChange={setSamples} />
      <Slider name="Measured size (bytes)" min={0} max={136} value={bytes} onChange={setBytes} />
    </ControlGroup>
    <Result items={[['Needed', `${stated} bytes`], ['Measured', `${bytes} bytes`]]}>
      {!sensors.includes(sensor) ? 'Nobody registered this sensor, so the batch stops before its size matters.' : samples < 1 || samples > maxSamples ? 'The number of samples must be between 1 and 32.' : bytes > 128 ? 'More than 128 bytes arrived. That is above the largest batch.' : difference > 0 ? `${plural(difference, 'byte is', 'bytes are')} left over. The batch does not match its own description.` : difference < 0 ? `${plural(-difference, 'byte is', 'bytes are')} missing. The batch does not match its own description.` : 'The sensor is known and every sample has exactly 4 bytes.'}
    </Result>
  </Bench>;
}

export function RequestIntentLab() {
  const [from, setFrom] = useState('dashboard');
  const [tokenCheck, setTokenCheck] = useState(true);
  const { token, accepted } = judgeRequest({ from, tokenCheck });
  const own = from === 'dashboard';
  const harm = accepted && !own;
  return <Bench caption="The same browser is signed in to Cedar Watch in both cases.">
    <PlotStage formula={own ? 'sent by the dashboard' : 'sent by another site'} status={harm ? 'Unwanted change made' : accepted ? 'Change accepted' : 'Change refused'} tone={harm ? 'danger' : 'success'}>
      <Drawing height={232} maxWidth={520} label={`The request brings a cookie ${token ? 'and a token' : 'but no token'}. The server ${accepted ? 'changes the alert' : 'refuses it'}.`}>
        {width => {
          const server = width - 34;
          const gate = width - 82;
          return <>
            <Page x={8} y={12} w={Math.min(150, width * 0.45)} h={58} tone={own ? tone.sealed : tone.bad} title={own ? 'Dashboard' : 'Other site'} lines={own ? ['“Acknowledge”'] : ['a hidden form']} />
            <path d={`M40 72V112`} stroke={tone.open} strokeWidth="2.4" /><Arrow x1={40} y1={112} x2={gate - 10} y2={112} color={tone.open} />
            <Cell x={52} y={84} w={56} h={24} tone={tone.key}>cookie</Cell><Note x={52} y={132} anchor="start">browser adds it</Note>
            <Cell x={114} y={84} w={54} h={24} tone={token ? tone.good : tone.bad} strong={token} dash={token ? undefined : '4 3'}>{token ? 'token' : 'none'}</Cell>
            {tokenCheck ? <Barrier x={gate} y={106} open={accepted} h={54} /> : <path d={`M${gate} 79V133`} stroke={tone.idle} strokeWidth="2" strokeDasharray="2 8" />}
            <Note x={gate + 2} y={66} tone={tokenCheck ? c.ink : tone.bad}>{tokenCheck ? 'token?' : 'no check'}</Note><Device kind="server" x={server} y={106} scale={0.9} />
            <Rule y={158} x2={width - 8} /><Note x={8} y={190} anchor="start" tone={c.ink}>North alert 14</Note><Arrow x1={server} y1={130} x2={server} y2={170} color={accepted ? harm ? tone.bad : tone.good : tone.idle} dashed={accepted ? undefined : '4 3'} />
            <Cell x={width - 138} y={174} w={130} h={32} tone={harm ? tone.bad : accepted ? tone.good : tone.sealed} strong={accepted}>{accepted ? 'acknowledged' : 'still pending'}</Cell>
            {harm && <Note x={8} y={224} anchor="start" tone={tone.bad}>nobody meant to do this</Note>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Request">
      <Segmented label="Request comes from" value={from} onChange={setFrom} options={[['dashboard', 'Dashboard'], ['other', 'Other site']]} />
      <ChipToggle label="Check the token" checked={tokenCheck} onChange={setTokenCheck} />
    </ControlGroup>
    <Result items={[['Cookie', 'sent'], ['Token', token ? 'sent' : 'missing']]}>
      {harm ? 'The cookie looks right, so the server acts. The user never wanted this change.' : !accepted ? 'The browser added the cookie by itself. The other site does not know the token, so the server refuses.' : tokenCheck ? 'Cookie and token are both there. The request comes from the real page.' : 'This request is fine, but without the check the server could not tell it from a false one.'}
    </Result>
  </Bench>;
}

export function OutgoingLab() {
  const [target, setTarget] = useState('archive');
  const [listCheck, setListCheck] = useState(true);
  const [egressRule, setEgressRule] = useState(true);
  const approved = target === 'archive';
  const stop = outgoingStop({ approved, listCheck, egressRule });
  const harm = !approved && !stop;
  return <Bench caption="The list is part of the program. The egress rule is part of the network, so each can fail without the other.">
    <PlotStage formula={approved ? 'send to the archive' : 'send to an unapproved address'} status={harm ? 'Unapproved address reached' : stop ? 'Stopped' : 'Archive reached'} tone={harm ? 'danger' : 'success'}>
      <Drawing height={206} maxWidth={560} label={`The request ${stop ? `is stopped by the ${stop === 'list' ? 'approved list' : 'egress rule'}` : `reaches ${approved ? 'the archive' : 'an unapproved address'}`}.`}>
        {width => {
          const list = width * 0.4;
          const wall = width * 0.65;
          const end = width - 40;
          const y = approved ? 52 : 132;
          const last = stop === 'list' ? list - 10 : stop === 'egress' ? wall - 10 : end - 26;
          const gapY = 52;
          const lineAt = x => 92 + (y - 92) * Math.max(0, (x - 48) / (end - 26 - 48));
          return <>
            <Device kind="server" x={28} y={92} label="service" size={13} />
            <path d={`M${wall} 14V170`} stroke={egressRule ? tone.sealed : tone.idle} strokeWidth={egressRule ? 5 : 2} strokeDasharray={egressRule ? undefined : '2 8'} />{egressRule && <path d={`M${wall} ${lineAt(wall) < 92 ? lineAt(wall) - 11 : gapY + 4}v22`} stroke={c.plot} strokeWidth="7" />}
            {listCheck ? <Barrier x={list} y={lineAt(list)} open={approved} h={58} /> : <path d={`M${list} ${lineAt(list) - 29}v58`} stroke={tone.idle} strokeWidth="2" strokeDasharray="2 8" />}
            <Arrow x1={50} y1={lineAt(50)} x2={last} y2={lineAt(last)} color={stop || harm ? tone.bad : tone.good} width={2.8} />
            <Device kind="cloud" x={end} y={52} tone={approved ? tone.good : tone.idle} label="archive" size={13} /><Device kind="server" x={end} y={132} tone={harm ? tone.bad : tone.idle} label="records" size={13} />
            <Note x={list} y={24} tone={listCheck ? c.ink : tone.bad}>{listCheck ? 'list' : 'no list'}</Note><Note x={wall} y={190} tone={egressRule ? c.ink : tone.bad}>{egressRule ? 'egress rule' : 'no egress rule'}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Request and controls">
      <Segmented label="Destination" value={target} onChange={setTarget} options={[['archive', 'Approved archive'], ['records', 'Unapproved address']]} />
      <ChipToggle label="Check the list" checked={listCheck} onChange={setListCheck} />
      <ChipToggle label="Egress rule" checked={egressRule} onChange={setEgressRule} />
    </ControlGroup>
    <Result>
      {harm ? 'Both controls are off. The service reaches staff records that the visitor could never reach.' : stop === 'list' ? 'The name is not on the approved list, so nothing leaves the program.' : stop === 'egress' ? 'The program tried to send, but the network has no route to this address.' : listCheck || egressRule ? 'The archive is on the list and has a route.' : 'The archive is reached, but nothing would stop another address.'}
    </Result>
  </Bench>;
}

const base = 2 ** 32;
const inWords = value => value.toLocaleString('en-GB');

export function CheckConvertLab() {
  const [order, setOrder] = useState('check');
  const [count, setCount] = useState(base + 8);
  const { kept, seen, accepted, fooled } = countDecision(count, order === 'check');
  const steps = order === 'check' ? ['check', 'convert'] : ['convert', 'check'];
  return <Bench caption="40 of the 64 bits are drawn. The 24 bits further left are all 0.">
    <PlotStage formula={`${inWords(count)} samples stated`} status={fooled ? 'Check fooled' : 'Refused'} tone={fooled ? 'danger' : 'success'}>
      <Drawing height={250} maxWidth={620} label={`${inWords(count)} becomes ${inWords(kept)} in 32 bits. The check sees ${inWords(seen)} and ${accepted ? 'accepts' : 'refuses'}.`}>
        {width => {
          const step = (width - 16) / 40;
          const bits = value => value.toString(2).padStart(40, '0');
          const row = (y, value, from) => [...bits(value)].map((bit, index) => index >= from && <rect key={index} x={8 + index * step} y={y} width={step - 1} height="22" fill={index < 8 ? tone.bad : tone.sealed} fillOpacity={bit === '1' ? 0.85 : 0.07} stroke={index < 8 ? tone.bad : tone.sealed} strokeWidth="1" />);
          const cut = 8 + 8 * step - 0.5;
          const place = index => (index ? width * 0.73 : width * 0.27);
          return <>
            <Head y={18}>As sent</Head>{row(26, count, 0)}<path d={`M${cut} 20V54M${cut} 78V108`} stroke={tone.limit} strokeWidth="2.4" />
            <Head y={76}>In 32 bits</Head>{row(82, kept, 8)}<Note x={width - 8} y={122} anchor="end">{inWords(kept)}</Note>
            {steps.map((name, index) => <g key={name}><Disc x={place(index) - 34} y={148} r={11} tone={tone.limit} strong>{index + 1}</Disc><Note x={place(index) - 18} y={153} anchor="start" tone={c.ink}>{name}</Note></g>)}
            <Arrow x1={width / 2 - 12} y1={148} x2={width / 2 + 12} y2={148} color={tone.idle} />
            <Note x={8} y={186} anchor="start">the check sees</Note><Cell x={Math.max(112, width / 2 - 62)} y={168} w={104} h={28} tone={fooled ? tone.bad : tone.open} strong mono>{seen}</Cell><Verdict x={width - 20} y={182} ok={accepted} />
            <Note x={8} y={222} anchor="start" tone={fooled ? tone.bad : c.ink}>{fooled ? 'accepted: stated count is lost' : 'refused: nothing is reserved'}</Note><Note x={8} y={241} anchor="start">allowed: 1 to 32</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Program">
      <Segmented label="Order" value={order} onChange={setOrder} options={[['check', 'Check first'], ['convert', 'Convert first']]} />
      <Slider name="Count sent" min={base - 8} max={base + 48} value={count} format={inWords} onChange={setCount} />
    </ControlGroup>
    <Result items={[['Kept in 32 bits', inWords(kept)], ['Seen by the check', inWords(seen)]]}>
      {fooled ? `The conversion cut off the leftmost 1. The check sees a harmless ${kept} and accepts.` : order === 'check' ? 'The check sees the count that was really sent. It is far above 32.' : kept === count ? 'This count still fits in 32 bits, so nothing was cut off. The check sees the real number and refuses it.' : 'This time the number left over is also outside 1 to 32. The wrong order was only lucky.'}
    </Result>
  </Bench>;
}

export function AcknowledgementLab() {
  const [firstActor, setFirstActor] = useState(ackOperators[0]);
  const [snapshot, setSnapshot] = useState('captured');
  const secondActor = ackOperators.find(actor => actor !== firstActor);
  const first = acknowledge(pendingAlert, firstActor, pendingAlert.version);
  const secondVersion = snapshot === 'captured' ? pendingAlert.version : first.state.version;
  const second = acknowledge(first.state, secondActor, secondVersion);
  const stale = second.result === 'Stale version';
  return <Bench caption="Time runs downwards. The stored alert is on the right.">
    <PlotStage formula="change it if pending and version fits" status={`1 change, by ${second.state.acknowledgedBy}`} tone="success">
      <Drawing height={304} maxWidth={520} label={`${firstActor} changes version 4 to version 5. ${secondActor} sends version ${secondVersion} and is refused: ${second.result}.`}>
        {width => {
          const box = 104;
          const right = width - box - 8;
          const record = (y, lines, colour) => <Page x={right} y={y} w={box} h={50} tone={colour} lines={lines} />;
          const attempt = (y, name, version, ok) => <g>
            <Person x={24} y={y} label={name} /><Cell x={46} y={y - 14} w={74} h={28} tone={ok || !stale ? tone.open : tone.bad}>version {version}</Cell><Verdict x={right - 14} y={y} r={9} ok={ok} />
            {right - 27 - 122 > 6 && <Arrow x1={122} y1={y} x2={right - 26} y2={y} color={tone.open} />}</g>;
          return <>
            {record(8, ['version 4', 'pending'], tone.sealed)}<Note x={8} y={26} anchor="start">Both loaded</Note><Note x={8} y={42} anchor="start">version 4.</Note>
            <Arrow x1={right + box / 2} y1={60} x2={right + box / 2} y2={92} color={tone.good} />{attempt(120, firstActor, 4, true)}{record(95, ['version 5', `by ${firstActor}`], tone.good)}
            <Arrow x1={right + box / 2} y1={147} x2={right + box / 2} y2={191} color={tone.idle} />{snapshot === 'current' && <Note x={8} y={188} anchor="start" tone={tone.open}>loads again: 5</Note>}{attempt(220, secondActor, secondVersion, false)}{record(195, ['version 5', `by ${firstActor}`], tone.sealed)}
            <Note x={8} y={272} anchor="start" tone={tone.bad}>{stale ? 'refused: version 4 is old' : 'refused: no longer pending'}</Note><Note x={8} y={292} anchor="start">The record did not change.</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Two operators">
      <Segmented label="First operator to submit" value={firstActor} onChange={setFirstActor} options={ackOperators.map(actor => [actor, actor])} />
      <Segmented label="Second operator sends" value={snapshot} onChange={setSnapshot} options={[['captured', 'Old version 4'], ['current', 'Version 5, loaded again']]} />
    </ControlGroup>
    <Result items={[['First', first.result], ['Second', second.result]]}>
      {stale ? `${secondActor} decided with old information. The version does not fit, so nothing is changed.` : `${secondActor}’s version is up to date, but ${firstActor} has already acknowledged the alert. There is nothing left to do.`}
    </Result>
  </Bench>;
}

const riskText = { private: 'private data copied', secret: 'opens the account' };

export function LogFieldsLab() {
  const [included, setIncluded] = useState(['time', 'version', 'action', 'actor', 'reason', 'language']);
  const { questions, answered, unneeded, risks } = reviewLog(included);
  const secret = risks.includes('token');
  const setField = (id, on) => setIncluded(on ? [...included, id] : included.filter(item => item !== id));
  return <Bench caption="A number next to a field shows which question it helps to answer.">
    <PlotStage formula={plural(included.length, 'field')} status={secret ? 'A secret is in the log' : risks.length ? 'Private data in the log' : answered === 3 ? 'All 3 questions answered' : `${answered} of 3 questions answered`} tone={risks.length ? 'danger' : answered === 3 ? 'success' : 'signal'}>
      <Drawing height={width => (width < 480 ? 390 : 250)} maxWidth={640} label={`The log has ${plural(included.length, 'field')} and answers ${answered} of 3 questions.${secret ? ' It contains a session token.' : ''}`}>
        {width => {
          const narrow = width < 480;
          const pageWidth = narrow ? width - 16 : 268;
          const side = narrow ? 8 : 294;
          const top = narrow ? 268 : 32;
          return <>
            <Page x={8} y={8} w={pageWidth} h={236} tone={risks.length ? tone.bad : tone.sealed} title="Log event">
              {logFields.map((field, index) => {
                const on = included.includes(field.id);
                const question = questions.findIndex(item => item.needs.includes(field.id));
                const y = 36 + index * 25;
                return <g key={field.id}><Cell x={18} y={y} w={pageWidth - 52} h={21} tone={on ? field.risk ? tone.bad : question < 0 ? tone.idle : tone.sealed : tone.idle} strong={on && Boolean(field.risk)} dash={on ? undefined : '3 4'}>{on ? field.value : ''}</Cell>
                  {on && question >= 0 && <Label x={pageWidth - 14} y={y + 16} size={14} tone={tone.sealed}>{question + 1}</Label>}{on && field.risk && <Label x={pageWidth - 14} y={y + 16} size={15} tone={tone.bad}>!</Label>}</g>;
              })}
            </Page>
            {questions.map((question, index) => <g key={question.id}><Disc x={side + 12} y={top + index * 32} r={11} tone={tone.sealed}>{index + 1}</Disc><Note x={side + 30} y={top + 5 + index * 32} anchor="start" tone={c.ink}>{question.text}</Note><Verdict x={width - 18} y={top + index * 32} ok={question.answered} r={10} /></g>)}
            {risks.length > 0 && <><Intruder x={side + 18} y={top + 103} /><Lines x={side + 42} y={top + (risks.length > 1 ? 94 : 102)} anchor="start" lines={risks.map(id => riskText[logFields.find(field => field.id === id).risk])} tone={tone.bad} /></>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Fields in the event">
      {logFields.map(field => <ChipToggle key={field.id} label={field.label} checked={included.includes(field.id)} onChange={on => setField(field.id, on)} />)}
    </ControlGroup>
    <Result items={[['Questions answered', `${answered} of 3`], ['Fields not needed', unneeded]]}>
      {secret ? 'Anyone who can read this log can now use the session and act as that person.' : risks.length ? 'The report itself is now copied into the log, and everyone who reads the log can read it.' : answered < 3 ? 'A field is missing, so one of the questions has no complete answer.' : unneeded ? 'All questions have an answer. At least one field does not help with any of them.' : 'Five fields answer all three questions. Nothing here is unnecessary.'}
    </Result>
  </Bench>;
}
