import React, { useState } from 'react';
import {
  Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Cross, Device, Disc, Drawing, Envelope, Intruder, Label, Note, Page, Person, plural, PlotStage, Result, Segmented, Select, Slider, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import {
  accessDecision, assistantOutcome, cardView, isYours, layers, patchOrder, recoveryResult, samePairs, signInRules, failedSignIns, failureHour, twoPayments, weakSystems, weighActors,
} from './case-models.js';

const systemNames = { training: 'Training host', payroll: 'Payroll', portal: 'Portal' };

export function PatchQueueModel() {
  const [useReach, setUseReach] = useState(false);
  const [useExploited, setUseExploited] = useState(false);
  const order = patchOrder({ useReach, useExploited });
  return <Bench caption="A dashed fact exists, but your order does not use it yet.">
    <PlotStage formula={['score', useExploited && 'exploitation', useReach && 'reach'].filter(Boolean).join(' + ')} status={`first: ${systemNames[order[0]]}`} tone={order[0] === 'portal' ? 'success' : 'signal'}>
      <Drawing height={200} maxWidth={560} label={`Order of repair: ${order.map(id => systemNames[id]).join(', ')}.`}>
        {width => order.map((id, index) => { const system = weakSystems.find(item => item.id === id); const y = 8 + index * 64; const fact = (x, w, on, used, text) => on && <Cell x={x} y={y + 25} w={w} h={24} tone={used ? tone.bad : tone.idle} strong={used} dash={used ? undefined : '4 3'}>{text}</Cell>; const w = Math.min(120, (width - 120) / 2); return <g key={id}><Disc x={22} y={y + 26} r={13} tone={index ? tone.sealed : tone.good} strong={!index}>{index + 1}</Disc><Note x={46} y={y + 15} anchor="start" tone={c.ink}>{systemNames[id]}</Note><Label x={46} y={y + 43} anchor="start" size={17}>{system.score}</Label>{fact(90, w, system.exploited, useExploited, 'in use')}{fact(98 + w, w, system.reachable, useReach, 'reachable')}{index < 2 && <path d={`M8 ${y + 58}H${width - 8}`} stroke={c.line} />}</g>; })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="What counts besides the score">
      <ChipToggle label="Attackers already use it" checked={useExploited} onChange={setUseExploited} />
      <ChipToggle label="Reachable from the internet" checked={useReach} onChange={setUseReach} />
    </ControlGroup>
    <Result>{order[0] === 'training' ? 'The highest score comes first, although nothing can reach the training host.' : order[0] === 'payroll' ? 'Both exploited weaknesses move up. Payroll leads by its score, although the internet cannot reach it.' : 'The portal comes first. It can be reached, and its weakness is already used.'}</Result>
  </Bench>;
}

const actorNames = { mistake: 'Mistake', misuse: 'Misuse', outsider: 'Outsider' };
const evidenceNames = { device: 'Unknown device', task: 'Files belong to today’s task', weeks: 'Attempts over six weeks', own: 'Reported by the person' };

export function ActorModel() {
  const [found, setFound] = useState(['device']);
  const weighed = weighActors(found);
  const best = weighed.filter(({ against }) => against === 0);
  return <Bench caption="Evidence that fits either way is not drawn. An explanation without a cross is possible, not proven.">
    <PlotStage formula={plural(found.length, 'finding')} status={best.length === 1 ? 'one explanation left' : best.length ? `${best.length} explanations possible` : 'findings disagree'} tone="signal">
      <Drawing height={176} maxWidth={520} label={weighed.map(({ actor, supports, against }) => `${actorNames[actor]}: ${supports} for, ${against} against`).join('. ') + '.'}>
        {width => weighed.map(({ actor, supports, against }, index) => { const x = (index + 0.5) * width / 3; const out = against > 0; const marks = [...Array(supports).fill(true), ...Array(against).fill(false)]; return <g key={actor}>{actor === 'outsider' && !out ? <Intruder x={x} y={42} /> : <Person x={x} y={42} tone={out ? tone.idle : tone.sealed} />}<Note x={x} y={80} tone={out ? c.muted : c.ink}>{actorNames[actor]}</Note><path d={`M${x - 36} 92H${x + 36}`} stroke={out ? tone.idle : tone.sealed} strokeWidth="2" />{marks.map((ok, mark) => <Verdict key={mark} x={x + (mark % 2 ? 14 : -14)} y={112 + Math.floor(mark / 2) * 28} ok={ok} r={10} />)}</g>; })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="What was found">
      {Object.entries(evidenceNames).map(([id, name]) => <ChipToggle key={id} label={name} checked={found.includes(id)} onChange={on => setFound(current => on ? [...current, id] : current.filter(item => item !== id))} />)}
    </ControlGroup>
    <Result>{!found.length ? 'Without findings all three explanations are equally possible.' : best.length ? `Still possible: ${best.map(({ actor }) => actorNames[actor].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Look next for something that would ${best.length > 1 ? 'separate them or ' : ''}prove you wrong.` : 'Every explanation has something against it. Check whether the findings belong to the same event.'}</Result>
  </Bench>;
}

const routes = [['mail', 'Message', 'Check links'], ['remote', 'Remote access', 'Second factor'], ['supplier', 'Supplier', 'Narrow access'], ['usb', 'USB stick', 'Block unknown']];

export function RoutesModel() {
  const [closed, setClosed] = useState(['mail']);
  const open = routes.filter(([id]) => !closed.includes(id));
  return <Bench caption="A check does not remove a route. It lets ordinary use pass and stops the harm.">
    <PlotStage formula={`${closed.length} of 4 routes checked`} status={open.length ? `${open.length} open` : 'all checked'} tone={open.length ? 'danger' : 'success'}>
      <Drawing height={190} maxWidth={520} label={open.length ? `Without a check: ${open.map(([, name]) => name).join(', ')}.` : 'All four routes have a check.'}>
        {width => <>
          <rect x={width - 78} y="14" width="70" height="160" rx="5" fill={open.length ? tone.bad : tone.good} fillOpacity=".08" stroke={open.length ? tone.bad : tone.good} strokeWidth="2.2" /><Page x={width - 66} y={66} w={46} h={50} tone={tone.key} /><Note x={width - 43} y={136} tone={c.ink}>data</Note>
          {routes.map(([id, name], index) => { const y = 34 + index * 40; const checked = closed.includes(id); const gate = width - 118; return <g key={id}><Note x={8} y={y + 5} anchor="start" tone={c.ink}>{name}</Note><Arrow x1={104} y1={y} x2={checked ? gate - 10 : width - 82} y2={y} color={checked ? tone.idle : tone.bad} />{checked && <Verdict x={gate} y={y} ok r={9} />}</g>; })}
        </>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Checks">
      {routes.map(([id, , check]) => <ChipToggle key={id} label={check} checked={closed.includes(id)} onChange={on => setClosed(current => on ? [...current, id] : current.filter(item => item !== id))} />)}
    </ControlGroup>
    <Result>{open.length ? `Harm can still come in by: ${open.map(([, name]) => name === 'USB stick' ? name : name.toLowerCase()).join(', ')}. One open route is enough.` : 'Every route has a check. Each check can still fail, so logs and backups remain necessary.'}</Result>
  </Bench>;
}

export function RaceModel() {
  const [delay, setDelay] = useState(1);
  const [oneStep, setOneStep] = useState(false);
  const { seen, paid, end } = twoPayments(delay, oneStep);
  const pay = oneStep ? 0 : 3;
  const startB = oneStep ? Math.max(delay, 1) : delay;
  return <Bench caption="A check is a circle. A payment is a square. The balance starts at 100, and each payment is 80.">
    <PlotStage formula={`B sees ${seen}`} status={`left: ${String(end).replace('-', '−')}`} tone={end < 0 ? 'danger' : 'success'}>
      <Drawing height={170} maxWidth={560} label={`A checks at second 0. B checks at second ${startB}, sees ${seen} and ${paid ? 'pays' : 'is refused'}. The balance ends at ${end}.`}>
        {width => { const x = second => 38 + second / 9.6 * (width - 56); const line = (y, name, start, ok) => <g><Label x={14} y={y + 6} size={16}>{name}</Label>{!oneStep && ok && <path d={`M${x(start)} ${y}H${x(start + 3)}`} stroke={tone.limit} strokeWidth="6" strokeOpacity=".45" />}<circle cx={x(start)} cy={y} r="11" fill={c.plot} stroke={tone.sealed} strokeWidth="2.4" />{ok ? <rect x={x(start + pay) + (oneStep ? 9 : -11)} y={y - 11} width="22" height="22" fill={end < 0 && name === 'B' ? tone.bad : tone.good} fillOpacity=".7" stroke={end < 0 && name === 'B' ? tone.bad : tone.good} strokeWidth="2" /> : <Verdict x={x(start) + 30} y={y} ok={false} />}</g>; return <>
          {line(32, 'A', 0, true)}{line(88, 'B', startB, paid)}<path d={`M${x(0)} 122H${x(9.6)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 3, 6, 9].map(second => <g key={second}><path d={`M${x(second)} 117v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(second)} y={144} mono>{second}</Note></g>)}<Note x={x(4.5)} y={164}>seconds</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Two payments">
      <Slider name="B starts later by" min={0} max={6} value={delay} onChange={setDelay} format={value => value + ' s'} />
      <ChipToggle label="Check and pay in one step" checked={oneStep} onChange={setOneStep} />
    </ControlGroup>
    <Result>{end < 0 ? 'B checks before A has paid. Both checks were right when they were made, and the balance is still wrong at the end.' : oneStep ? 'Nobody can come in between a check and its payment. B always sees 20.' : 'B happens to be late enough. The fault is still there and waits for a busier day.'}</Result>
  </Bench>;
}

const patternNames = { spraying: 'Spraying', force: 'Brute force', forgotten: 'Forgotten password' };

export function SignInModel() {
  const [pattern, setPattern] = useState('spraying');
  const [limit, setLimit] = useState(5);
  const [countAccounts, setCountAccounts] = useState(false);
  const { locked, manyAccounts } = signInRules(pattern, limit, countAccounts);
  const locks = locked.filter(Boolean).length;
  const noticed = locks > 0 || manyAccounts;
  const attack = pattern !== 'forgotten';
  return <Bench caption="Each red square is one failed sign-in. The amber line is the limit for one account.">
    <PlotStage formula={`limit: ${limit} for one account`} status={manyAccounts ? locks ? `alert, and ${plural(locks, 'account')} locked` : 'alert: many accounts' : locks ? `${plural(locks, 'account')} locked` : 'nothing noticed'} tone={noticed === attack ? 'success' : 'danger'}>
      <Drawing height={212} maxWidth={480} label={`${patternNames[pattern]}: ${failedSignIns[pattern].join(', ')} failures. ${plural(locks, 'account')} locked. ${manyAccounts ? 'The rule for many accounts raises an alert.' : ''}`}>
        {width => { const step = (width - 84) / 12; return <>
          {failedSignIns[pattern].map((count, row) => <g key={row}><Note x={8} y={27 + row * 22} anchor="start" tone={locked[row] ? tone.bad : c.ink}>user {row + 1}</Note>{Array.from({ length: 12 }, (_, index) => <rect key={index} x={58 + index * step} y={14 + row * 22} width={step - 3} height="17" rx="2" fill={index < count ? tone.bad : tone.idle} fillOpacity={index < count ? 0.7 : 0.06} stroke={index < count ? tone.bad : tone.idle} strokeOpacity={index < count ? 1 : 0.5} />)}{locked[row] && <Cross x={width - 14} y={22 + row * 22} size={5} />}</g>)}
          <path d={`M${56.5 + limit * step} 8V192`} stroke={tone.limit} strokeWidth="2.6" />{manyAccounts && <path d="M52 12V188" fill="none" stroke={tone.limit} strokeWidth="2.4" />}<Note x={56.5 + limit * step} y={208} tone={tone.limit}>limit</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Pattern and rules">
      <Segmented label="What happens" value={pattern} onChange={setPattern} options={Object.entries(patternNames)} />
      <Slider name="Lock after" min={2} max={12} value={limit} onChange={setLimit} format={value => value + ' failures'} />
      <ChipToggle label="Also count accounts for one source" checked={countAccounts} onChange={setCountAccounts} />
    </ControlGroup>
    <Result>{pattern === 'forgotten' ? locks ? 'A person who has forgotten the password is locked out. The limit is too strict for that.' : 'The person can try again. No rule is disturbed.' : pattern === 'spraying' ? manyAccounts ? locks ? 'The count of accounts raises an alert, but the strict limit has also locked all eight users. Set the limit back to 5.' : 'No single account looks strange, but one source has tried eight of them.' : locks ? 'Every account is locked, and nobody can work. The attack is noticed, at a high price.' : 'Two failures for each account look harmless. Count the accounts as well.' : locks ? 'Twelve failures on one account pass the limit, and it is locked.' : 'Nothing is locked.'}</Result>
  </Bench>;
}

const assistantText = {
  draft: ['Only a draft', 'The assistant can write a mail but not send it. A person reads the draft and sees the strange request.'],
  waits: ['Waits for a person', 'The mail is ready and waits. The person who has to approve it can refuse.'],
  leak: ['Customer list sent', 'The assistant has read the list and may send mail by itself. Nothing stops the hidden order.'],
  empty: ['Mail without the list', 'The assistant sends a mail to a stranger. It could not read the list, so the list is safe.'],
};

export function AssistantModel() {
  const [rights, setRights] = useState({ readsCustomers: true, mail: 'alone' });
  const outcome = assistantOutcome({ readsCustomers: rights.readsCustomers, sends: rights.mail !== 'draft', approval: rights.mail === 'approved' });
  const change = name => value => setRights(current => ({ ...current, [name]: value }));
  const bad = outcome === 'leak';
  return <Bench caption="The document always contains the hidden order. Only the rights of the assistant change.">
    <PlotStage formula="hidden order: send the list" status={assistantText[outcome][0]} tone={bad ? 'danger' : outcome === 'empty' ? 'signal' : 'success'}>
      <Drawing height={180} maxWidth={560} label={assistantText[outcome].join('. ')}>
        {width => { const mid = width * 0.4; const gate = width * 0.66; const end = width - 40; return <>
          <Page x={8} y={14} w={76} h={52} tone={tone.open} title="Offer" lines={['+ order']} /><path d={`M86 42H${mid - 2}V68`} fill="none" stroke={tone.open} strokeWidth="2.2" />
          <Page x={8} y={106} w={76} h={52} tone={rights.readsCustomers ? tone.key : tone.idle} dash={rights.readsCustomers ? undefined : '4 3'} title="List" lines={['customers']} /><path d={`M86 132H${mid - 2}V108`} fill="none" stroke={rights.readsCustomers ? tone.key : tone.idle} strokeWidth="2.2" strokeDasharray={rights.readsCustomers ? undefined : '4 4'} />{!rights.readsCustomers && <Cross x={mid - 2} y={122} size={6} />}
          <Device kind="chip" x={mid} y={88} /><path d={`M${mid + 24} 88H${outcome === 'draft' ? gate - 16 : outcome === 'waits' ? gate - 18 : end - 28}`} stroke={bad ? tone.bad : tone.limit} strokeWidth="2.6" />
          {outcome === 'draft' && <Verdict x={gate} y={88} ok={false} />}{outcome === 'waits' && <Person x={gate} y={88} tone={tone.key} />}<Envelope x={end} y={88} w={50} h={34} tone={bad ? tone.bad : outcome === 'empty' ? tone.limit : tone.idle} broken={outcome === 'draft' || outcome === 'waits'} /><Note x={end} y={128} tone={bad ? tone.bad : c.muted}>{outcome === 'leak' ? 'with list' : outcome === 'empty' ? 'no list' : 'not sent'}</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="What the assistant may do">
      <ChipToggle label="Read the customer list" checked={rights.readsCustomers} onChange={change('readsCustomers')} />
      <Segmented label="Mail" value={rights.mail} onChange={change('mail')} options={[['draft', 'Write drafts'], ['approved', 'Send after approval'], ['alone', 'Send by itself']]} />
    </ControlGroup>
    <Result>{assistantText[outcome][1]}</Result>
  </Bench>;
}

const layerNames = { data: 'Data and access', application: 'Application', system: 'Operating system', hardware: 'Hardware' };
const problems = { data: 'A folder is open to everyone', application: 'The application has a fault', system: 'The system lacks an update', hardware: 'A disk breaks' };

export function ResponsibilityModel() {
  const [service, setService] = useState('rented');
  const [layer, setLayer] = useState('system');
  const yours = isYours(service, layer);
  return <Bench caption="This is the usual division. The contract and the provider’s documents decide the real one.">
    <PlotStage formula={problems[layer].toLowerCase()} status={yours ? 'you have to act' : 'the provider acts'} tone={yours ? 'signal' : 'primary'}>
      <Drawing height={192} maxWidth={480} label={layers.map(id => `${layerNames[id]}: ${isYours(service, id) ? 'you' : 'provider'}`).join('. ') + '.'}>
        {width => layers.map((id, index) => { const own = isYours(service, id); const y = 12 + index * 43; return <g key={id}><Cell x={28} y={y} w={width - 128} h={36} tone={own ? tone.key : tone.sealed} strong={id === layer}>{layerNames[id]}</Cell>{id === layer && <path d={`M10 ${y + 10}L20 ${y + 18}L10 ${y + 26}Z`} fill={tone.bad} />}<Note x={width - 90} y={y + 23} anchor="start" tone={own ? tone.key : tone.sealed}>{own ? 'you' : 'provider'}</Note></g>; })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Service and problem">
      <Select name="Where it runs" value={service} onChange={setService} options={[['site', 'Your own site'], ['rented', 'Rented virtual machine'], ['serverless', 'Serverless'], ['ready', 'Ready-made application']]} />
      <Select name="Problem" value={layer} onChange={setLayer} options={Object.entries(problems)} />
    </ControlGroup>
    <Result>{layer === 'data' ? 'This is yours in every service. The provider cannot know who should see your data.' : yours ? 'Nobody else will do it for you. Plan time and a person for it.' : 'The provider repairs it. You still have to know how you would hear of it.'}</Result>
  </Bench>;
}

const decisionText = {
  open: ['Payroll opens', 'The person, the device and the task all fit.'],
  update: ['Update first', 'The person may do this work, but the laptop lacks an update. After the update the payroll opens.'],
  register: ['Register the device', 'Nobody knows this laptop. It reaches only the page where devices are registered.'],
  refused: ['Refused', 'The device is fine, but this person’s work does not need the payroll.'],
};

const refusedOld = 'This person’s work does not need the payroll. The laptop also lacks an update, but updating it would not open the payroll.';

export function AccessModel() {
  const [person, setPerson] = useState('payroll');
  const [device, setDevice] = useState('managed');
  const [place, setPlace] = useState('home');
  const decision = accessDecision(person, device);
  const reason = decision === 'refused' && device === 'outdated' ? refusedOld : decisionText[decision][1];
  // Nobody can say anything about the updates of a laptop that the organisation does not know.
  const facts = [['person', person === 'payroll'], ['device', device !== 'private'], ['updates', device === 'private' ? null : device === 'managed']];
  return <Bench caption="The place is drawn, but it is not one of the checks.">
    <PlotStage formula={`from: ${place === 'home' ? 'home' : 'the office network'}`} status={decisionText[decision][0]} tone={decision === 'open' ? 'success' : decision === 'refused' ? 'danger' : 'signal'}>
      <Drawing height={174} maxWidth={560} label={`${decisionText[decision][0]}. ${reason}`}>
        {width => { const mid = (width - 8) / 2; return <>
          <rect x="4" y="10" width="74" height="142" rx="6" fill={place === 'office' ? tone.sealed : c.plot} fillOpacity={place === 'office' ? 0.1 : 1} stroke={tone.idle} strokeDasharray={place === 'office' ? undefined : '5 4'} strokeWidth="1.8" /><Person x={41} y={46} tone={tone.open} label={person === 'payroll' ? 'payroll' : 'help desk'} /><Device kind="laptop" x={41} y={106} tone={device === 'managed' ? tone.good : device === 'outdated' ? tone.limit : tone.bad} /><Note x={41} y={143}>{place}</Note>
          <Arrow x1={82} y1={80} x2={mid - 16} y2={80} color={tone.open} />{facts.map(([name, ok], index) => <g key={name}>{ok === null ? <Disc x={mid} y={38 + index * 42} r={10} tone={tone.idle}>?</Disc> : <Verdict x={mid} y={38 + index * 42} ok={ok} r={10} />}<Note x={mid} y={63 + index * 42} tone={c.ink}>{name}</Note></g>)}
          <Arrow x1={mid + 16} y1={80} x2={width - 92} y2={80} color={decision === 'open' ? tone.good : decision === 'refused' ? tone.bad : tone.limit} dashed={decision === 'refused' ? '5 4' : undefined} /><Cell x={width - 86} y={56} w={78} h={48} tone={decision === 'open' ? tone.good : decision === 'refused' ? tone.bad : tone.limit} strong>{{ open: 'payroll', update: 'update', register: 'register', refused: 'closed' }[decision]}</Cell>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="One request">
      <Segmented label="Person" value={person} onChange={setPerson} options={[['payroll', 'Payroll'], ['help', 'Help desk']]} />
      <Segmented label="Laptop" value={device} onChange={setDevice} options={[['managed', 'Known, up to date'], ['outdated', 'Known, old'], ['private', 'Private']]} />
      <Segmented label="Place" value={place} onChange={setPlace} options={[['home', 'Home'], ['office', 'Office']]} />
    </ControlGroup>
    <Result>{reason} {place === 'office' ? 'Being in the office changes nothing.' : ''}</Result>
  </Bench>;
}

const formText = {
  original: 'Repeat purchases can be found, but everyone who sees the table has the real numbers.',
  masked: 'Orders 1, 2 and 3 look alike, although order 2 was paid with another card. Four digits are not enough to join records.',
  token: 'Orders 1 and 3 have the same token, so repeat purchases can be found. Only the vault can turn it back into a number.',
  hash: 'Orders 1 and 3 match. But card numbers follow a pattern, so somebody could hash every possible number and compare.',
};

export function ViewsModel() {
  const [form, setForm] = useState('masked');
  const shown = cardView(form);
  const pairs = samePairs(form);
  const wrong = pairs.filter(pair => !pair.true).length;
  return <Bench caption="A line joins two orders that look like the same card. A red line is a wrong match.">
    <PlotStage formula={`shown: ${form}`} status={form === 'original' ? 'real numbers visible' : wrong ? `${wrong} wrong matches` : 'matches are right'} tone={form === 'original' || wrong ? 'danger' : 'success'}>
      <Drawing height={176} maxWidth={440} label={`Orders 1 to 4 show ${shown.join('; ')}.`}>
        {width => <>{shown.map((value, index) => <g key={index}><Note x={8} y={32 + index * 42} anchor="start" tone={c.ink}>{index + 1}</Note><Cell x={24} y={12 + index * 42} w={150} h={30} tone={form === 'original' ? tone.open : tone.sealed} mono>{value}</Cell></g>)}
          {pairs.map((pair, index) => { const far = 196 + index * Math.min(26, (width - 214) / 3); return <path key={index} d={`M176 ${27 + pair.left * 42}H${far}V${27 + pair.right * 42}H176`} fill="none" stroke={pair.true ? tone.good : tone.bad} strokeWidth="2.4" strokeDasharray={pair.true ? undefined : '5 4'} />; })}</>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Card column">
      <Segmented label="Form of the number" value={form} onChange={setForm} options={[['original', 'Original'], ['masked', 'Masked'], ['token', 'Token'], ['hash', 'Hash']]} />
    </ControlGroup>
    <Result>{formText[form]}</Result>
  </Bench>;
}

const hourText = value => { const minutes = Math.round(value * 60); return [minutes >= 60 && `${Math.floor(minutes / 60)} h`, minutes % 60 > 0 && `${minutes % 60} min`].filter(Boolean).join(' '); };
const intervals = [['0.25', 'Every 15 minutes'], ['1', 'Every hour'], ['4', 'Every 4 hours'], ['24', 'Once a day']];

export function BackupModel() {
  const [every, setEvery] = useState('4');
  const [restore, setRestore] = useState(3);
  const { last, lost, back } = recoveryResult(Number(every), restore);
  const lossOk = lost <= 1;
  const timeOk = restore <= 4;
  return <Bench caption="Goals: lose at most 1 hour of data (RPO) and be back within 4 hours (RTO). The failure is at 09:40.">
    <PlotStage formula="failure at 09:40" status={lossOk && timeOk ? 'both goals met' : [!lossOk && 'RPO', !timeOk && 'RTO'].filter(Boolean).join(' and ') + ' missed'} tone={lossOk && timeOk ? 'success' : 'danger'}>
      <Drawing height={166} maxWidth={640} label={`The last backup is ${hourText(lost)} old. The service is back after ${hourText(restore)}.`}>
        {width => { const x = hour => 12 + hour / 17 * (width - 24); const backups = Array.from({ length: Math.floor(failureHour / Number(every)) + 1 }, (_, index) => index * Number(every)); return <>
          <rect x={x(last)} y="42" width={Math.max(2, x(failureHour) - x(last))} height="34" fill={tone.bad} fillOpacity=".3" stroke={tone.bad} strokeWidth="1.8" /><rect x={x(failureHour)} y="42" width={x(back) - x(failureHour)} height="34" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.8" />
          {backups.map(hour => <path key={hour} d={`M${x(hour)} 82V96`} stroke={hour === last ? tone.good : tone.sealed} strokeWidth={hour === last ? 5 : 2} />)}<path d={`M${x(failureHour)} 28V100`} stroke={c.ink} strokeWidth="2.4" />
          <Note x={x(failureHour) - 8} y={22} anchor="end" tone={tone.bad}>lost: {hourText(lost)}</Note><Note x={x(failureHour) + 8} y={22} anchor="start" tone={tone.limit}>down: {restore} h</Note><path d={`M${x(0)} 104H${x(17)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 4, 8, 12, 16].map(hour => <Note key={hour} x={x(hour)} y={124} anchor={hour ? 'middle' : 'start'} mono>{hour}</Note>)}<Note x={8} y={152} anchor="start" tone={tone.sealed}>small strokes: backups</Note>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Recovery plan">
      <Select name="Backups" value={every} onChange={setEvery} options={intervals} />
      <Slider name="Restoring takes" min={0.5} max={7} step={0.5} value={restore} onChange={setRestore} format={value => value + ' h'} />
    </ControlGroup>
    <Result items={[['Data lost', hourText(lost)], ['Lost at worst', hourText(Number(every))], ['Time down', `${restore} h`]]}>{lossOk && timeOk ? 'Both goals are met for this failure. Test it again with a real restore.' : !lossOk && !timeOk ? 'The backups are too far apart, and restoring takes too long. These need two different repairs.' : lossOk ? 'The data is fresh enough. Only a faster way to restore would help now.' : 'Restoring is fast enough. Only more frequent backups would help now.'}</Result>
  </Bench>;
}
