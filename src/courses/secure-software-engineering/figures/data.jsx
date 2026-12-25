import React from 'react';
import { Arrow, c, Device, Label } from '../../../components/lab/SystemFigure.jsx';
import {
  Barrier, Cell, Disc, Eye, Head, KeyShape, Lines, Note, Page, Person, Rule, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';
import { keepLowBits } from '../labs/lab-models.js';

function ValueJourney() {
  return <>
    <Person x={28} y={64} tone={tone.open} /><Cell x={56} y={50} w={72} h={30} tone={tone.open} strong>“Weir 3”</Cell>
    <Arrow x1={130} y1={65} x2={152} y2={65} color={tone.open} /><Barrier x={164} y={65} h={48} /><Lines x={164} y={106} lines={['allowed', 'field?']} />
    <Arrow x1={176} y1={65} x2={204} y2={65} /><Device kind="database" x={232} y={64} />
    <Arrow x1={256} y1={52} x2={300} y2={34} /><Arrow x1={256} y1={76} x2={300} y2={100} />
    <Page x={304} y={8} w={88} h={48} lines={['in a query:', 'as a value']} /><Page x={304} y={80} w={88} h={48} lines={['on a page:', 'as text']} />
    <Note x={200} y={152}>One value, three places, and a rule of its own for each.</Note>
  </>;
}

function BorrowedReach() {
  return <>
    <Person x={36} y={56} tone={tone.open} label="visitor" /><Device kind="server" x={186} y={56} label="service" size={13} />
    <Arrow x1={60} y1={56} x2={154} y2={56} color={tone.open} /><Note x={92} y={46}>“fetch this”</Note>
    <path d="M136 8V108" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="6 5" /><Note x={146} y={122} anchor="start" tone={tone.limit}>private network</Note>
    <Arrow x1={214} y1={46} x2={326} y2={28} color={tone.good} /><Arrow x1={214} y1={66} x2={326} y2={92} color={tone.bad} dashed="5 4" />
    <Device kind="server" x={354} y={28} tone={tone.good} scale={0.8} /><Device kind="database" x={354} y={96} tone={tone.bad} scale={0.8} /><Note x={262} y={24} tone={tone.good}>archive</Note><Note x={262} y={100} tone={tone.bad}>staff records</Note>
    <Note x={200} y={148}>The visitor cannot reach the records. The service can.</Note>
  </>;
}

function BytesMatch() {
  const row = (y, bytes, ok) => <g><Note x={8} y={y - 8} anchor="start" tone={c.ink}>{`8 samples stated, ${bytes} bytes counted`}</Note>
    {Array.from({ length: bytes }, (_, index) => <rect key={index} x={9 + index * 10.4 + Math.floor(index / 4) * 2} y={y} width="9.4" height="24" rx="1.5" fill={index < 32 ? tone.open : tone.bad} fillOpacity={index < 32 ? 0.3 : 0.75} stroke={index < 32 ? tone.open : tone.bad} />)}
    {Array.from({ length: 8 }, (_, index) => <path key={index} d={`M${9 + index * 43.6} ${y + 30}h40`} stroke={tone.sealed} strokeWidth="2" />)}<Verdict x={385} y={y + 12} r={9} ok={ok} /></g>;
  return <>{row(30, 32, true)}{row(98, 33, false)}<Note x={200} y={152}>Each blue line is one sample of 4 bytes. One byte is left over.</Note></>;
}

function ValueSlots() {
  return <>
    <Head y={18}>The program fixes the sentence</Head>
    <Cell x={8} y={28} w={218} h={32} mono>find name = </Cell><Cell x={232} y={28} w={160} h={32} tone={tone.good} dash="5 4">place for a value</Cell>
    <Arrow x1={312} y1={92} x2={312} y2={64} color={tone.good} /><Cell x={232} y={94} w={160} h={32} tone={tone.open} strong mono>Weir 3; stop</Cell><Note x={224} y={115} anchor="end">what someone typed</Note>
    <Rule y={142} />
    <Head y={162}>Result</Head><Lines x={8} y={182} anchor="start" lines={['It looks for a station whose name is “Weir 3; stop”.', 'It finds none. The word “stop” was never a command.']} tone={c.ink} />
  </>;
}

function ValidNotYours() {
  return <>
    <Page x={8} y={28} w={102} h={66} tone={tone.open} lines={['South gauge', '12 samples', '48 bytes']} /><Note x={59} y={18}>batch</Note>
    <Arrow x1={114} y1={60} x2={142} y2={60} color={tone.open} /><Barrier x={156} y={60} h={52} /><Lines x={156} y={108} lines={['12 × 4 = 48', 'well formed']} tone={tone.good} />
    <Arrow x1={170} y1={60} x2={250} y2={60} color={tone.open} /><Barrier x={266} y={60} h={52} open={false} /><Lines x={266} y={108} lines={['owner: South', 'caller: North']} tone={tone.bad} />
    <Device kind="database" x={350} y={58} tone={tone.idle} muted label="not stored" size={13} />
  </>;
}

function TextOrMarkup() {
  return <>
    <Note x={200} y={18}>Someone enters this title:</Note><Cell x={104} y={26} w={192} h={30} tone={tone.open} strong mono>{'<b>Flood</b> at 3'}</Cell>
    <Arrow x1={150} y1={60} x2={104} y2={84} color={tone.good} /><Arrow x1={250} y1={60} x2={296} y2={84} color={tone.bad} />
    <Page x={14} y={90} w={174} h={66} tone={tone.good} title="shown as text"><Label x={24} y={136} anchor="start" size={13} mono halo="none">{'<b>Flood</b> at 3'}</Label></Page>
    <Page x={212} y={90} w={174} h={66} tone={tone.bad} title="read as page code"><text x="222" y="137" fill={c.ink} fontSize="15" fontWeight="800">Flood</text><Label x={272} y={137} anchor="start" size={13} weight={450} halo="none">at 3</Label></Page>
    <Lines x={200} y={178} lines={['Here the only harm is bold letters. But the page obeyed.']} />
  </>;
}

function RequestIntent() {
  const row = (y, name, token, colour) => <g><Page x={8} y={y} w={112} h={52} tone={colour} title={name} lines={['“Acknowledge”']} /><Arrow x1={124} y1={y + 26} x2={300} y2={y + 26} color={colour} />
    <Cell x={146} y={y + 2} w={60} h={22} tone={tone.key}>cookie</Cell>{token ? <Cell x={212} y={y + 2} w={60} h={22} tone={tone.good} strong>token</Cell> : <Cell x={212} y={y + 2} w={60} h={22} tone={tone.bad} dash="4 3">missing</Cell>}
    <Verdict x={322} y={y + 26} ok={token} /></g>;
  return <>
    {row(14, 'Dashboard', true, tone.sealed)}{row(94, 'Other site', false, tone.bad)}<Device kind="server" x={366} y={80} size={13} />
    <Lines x={208} y={162} lines={['The browser adds the cookie to both.', 'Only the real page knows the token.']} />
  </>;
}

function CorsRead() {
  return <>
    <Page x={8} y={24} w={108} h={64} tone={tone.bad} title="Other site" lines={['runs in the', 'same browser']} /><Device kind="server" x={350} y={48} label="Cedar Watch" size={13} />
    <Arrow x1={120} y1={40} x2={320} y2={40} color={tone.open} /><Note x={220} y={31} tone={tone.open}>request arrives</Note>
    <Arrow x1={320} y1={60} x2={196} y2={60} /><Barrier x={180} y={62} h={34} open={false} /><Note x={250} y={79}>answer</Note><Lines x={160} y={112} lines={['CORS: the other site', 'may not read it']} tone={tone.bad} />
    <Lines x={326} y={112} lines={['but an action here', 'has already happened']} tone={tone.bad} />
  </>;
}

function StorageKey() {
  return <>
    <Page x={8} y={26} w={112} h={56} tone={tone.open} title="sent name" lines={['report.pdf']} mono /><Arrow x1={124} y1={54} x2={154} y2={54} color={tone.open} />
    <Page x={160} y={10} w={118} h={90} title="server’s list" lines={['ID 7c1e', 'owner North', 'at a9/04f2']} /><Arrow x1={282} y1={54} x2={312} y2={54} />
    <g>{[0, 1, 2, 3].map(index => <Cell key={index} x={320 + (index % 2) * 36} y={18 + Math.floor(index / 2) * 40} w={32} h={34} tone={index === 2 ? tone.sealed : tone.idle} strong={index === 2} />)}</g><Note x={354} y={114}>private storage</Note>
    <Rule y={128} /><Person x={28} y={156} tone={tone.open} /><Cell x={54} y={142} w={74} h={28} tone={tone.key}>ID 7c1e</Cell><Arrow x1={132} y1={156} x2={164} y2={156} color={tone.open} /><Barrier x={178} y={156} h={36} /><Note x={194} y={152} anchor="start" tone={c.ink}>may this person have it?</Note><Note x={194} y={169} anchor="start">The name is never a path.</Note>
  </>;
}

function Quarantine() {
  return <>
    <Page x={6} y={36} w={56} h={56} tone={tone.open} lines={['report', '20 KiB']} /><Arrow x1={64} y1={64} x2={84} y2={64} color={tone.open} />
    <rect x="88" y="22" width="220" height="88" rx="8" fill={tone.limit} fillOpacity=".08" stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Note x={198} y={14} tone={tone.limit}>quarantine: nobody can download</Note>
    {[[126, 'size', true], [198, 'content', true], [270, 'scan', null]].map(([x, name, ok]) => <g key={name}>{ok ? <Verdict x={x} y={56} ok r={13} /> : <Disc x={x} y={56} r={13} tone={tone.limit} dash="4 3">…</Disc>}<Note x={x} y={92} tone={c.ink}>{name}</Note></g>)}
    <Arrow x1={312} y1={64} x2={334} y2={64} color={tone.idle} dashed="4 3" /><Cell x={338} y={44} w={56} h={40} tone={tone.idle} dash="4 3">link</Cell>
    <Note x={200} y={134}>Two checks are done. Until the third is, there is no link.</Note>
  </>;
}

function ApprovedRoute() {
  return <>
    <Cell x={6} y={44} w={74} h={30} tone={tone.open} strong>“Archive”</Cell><Arrow x1={84} y1={59} x2={104} y2={59} color={tone.open} />
    <Page x={108} y={22} w={132} h={76} title="approved list" lines={['Archive: found', 'address: fixed here']} /><Arrow x1={244} y1={50} x2={326} y2={36} color={tone.good} />
    <path d="M288 6V130" stroke={tone.sealed} strokeWidth="5" /><path d="M288 34V54" stroke={c.plot} strokeWidth="6" /><Note x={280} y={122} anchor="end">wall with one gap</Note>
    <Device kind="server" x={356} y={34} tone={tone.good} label="archive" size={13} scale={0.85} /><Device kind="server" x={356} y={106} tone={tone.idle} muted label="all else" size={13} scale={0.85} />
    <Note x={8} y={122} anchor="start">sent: a name</Note><Note x={200} y={164}>The list and the wall each stop a wrong address alone.</Note>
  </>;
}

function UnpackedSize() {
  return <>
    <rect x="22" y="112" width="12" height="12" fill={tone.open} fillOpacity=".5" stroke={tone.open} strokeWidth="1.6" /><Note x={28} y={104} tone={c.ink}>3 MB</Note><Arrow x1={48} y1={118} x2={100} y2={118} /><Note x={76} y={108}>unpack</Note>
    <rect x="112" y="16" width="190" height="108" fill={tone.bad} fillOpacity=".16" stroke={tone.bad} strokeWidth="1.8" /><Label x={206} y={52} size={14}>430 MB</Label>
    <rect x="112" y="68" width="100" height="56" fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={162} y={100} tone={tone.limit}>limit 117 MB</Note>
    <Lines x={312} y={50} anchor="start" lines={['Areas are', 'to scale.', 'Stop at the', 'dashed line.']} /><Note x={200} y={148}>A small file can need a lot of room. Check while unpacking.</Note>
  </>;
}

function BothSawPending() {
  return <>
    <Person x={34} y={30} label="Jules" /><Person x={34} y={112} label="Lee" />
    <path d="M70 30H384M70 112H384" stroke={c.axis} strokeWidth="1.8" />
    {[30, 112].map((y, index) => <g key={y}><Cell x={84 + index * 24} y={y - 14} w={82} h={28} tone={tone.open}>pending</Cell><Cell x={244 + index * 40} y={y - 14} w={92} h={28} tone={index ? tone.bad : tone.good} strong>acknowledge</Cell></g>)}
    <path d="M190 56V88M244 56V88" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="4 4" /><Note x={217} y={76} tone={tone.limit}>gap</Note>
    <Arrow x1={70} y1={150} x2={384} y2={150} color={c.muted} width={1.6} /><Note x={226} y={168}>time</Note>
  </>;
}

function CheckFirst() {
  const slots = Array.from({ length: 32 }, (_, index) => index);
  const row = (y, name, colour, extra) => <g><Head y={y}>{name}</Head>
    {slots.map(index => <rect key={index} x={8 + index * 10} y={y + 10} width="9" height="22" fill={colour} fillOpacity=".2" stroke={colour} />)}{extra}</g>;
  return <>
    {row(18, 'Check first: 33 is above 32, so nothing is reserved', tone.idle, <Verdict x={376} y={39} ok={false} r={11} />)}
    <Rule y={66} />
    {row(86, 'Write first: sample 33 lands outside', tone.sealed, <><rect x="328" y="96" width="9" height="22" fill={tone.bad} fillOpacity=".8" stroke={tone.bad} /><rect x="338" y="96" width="54" height="22" fill={tone.key} fillOpacity=".15" stroke={tone.key} /><Lines x={392} y={134} anchor="end" lines={['someone else’s memory']} tone={tone.bad} /></>)}
  </>;
}

function InertData() {
  return <>
    <Page x={8} y={12} w={142} h={104} tone={tone.open} title="received" lines={['sensor: North', 'samples: 8', 'object: Runner']} mono />
    <Arrow x1={154} y1={48} x2={222} y2={48} color={tone.good} /><Arrow x1={154} y1={66} x2={222} y2={66} color={tone.good} /><Arrow x1={154} y1={84} x2={210} y2={84} color={tone.bad} /><Barrier x={218} y={84} open={false} h={22} />
    <Page x={236} y={12} w={156} h={104} title="fixed form" lines={['sensor: text', 'samples: 1 to 32']} /><Note x={246} y={88} anchor="start" tone={tone.bad}>no such field: refuse</Note>
    <Note x={200} y={140}>The sender fills in a form. The sender does not add lines to it.</Note>
  </>;
}

function Narrowing() {
  const big = 2 ** 32 + 8;
  const low = keepLowBits(big, 32);
  const bits = big.toString(2).padStart(40, '0');
  return <>
    <Head y={18}>{big.toLocaleString('en-GB')} samples, as sent</Head>
    {[...bits].map((bit, index) => <rect key={index} x={9 + index * 9.6} y={28} width="8.6" height="24" fill={index < 8 ? tone.bad : tone.sealed} fillOpacity={bit === '1' ? 0.85 : 0.08} stroke={index < 8 ? tone.bad : tone.sealed} />)}
    <path d="M85 22V96" stroke={tone.limit} strokeWidth="2.4" /><Note x={80} y={72} anchor="end" tone={tone.bad}>cut off</Note><Note x={92} y={72} anchor="start">32 bits fit</Note>
    {[...bits.slice(8)].map((bit, index) => <rect key={index} x={9 + (index + 8) * 9.6} y={84} width="8.6" height="24" fill={tone.sealed} fillOpacity={bit === '1' ? 0.85 : 0.08} stroke={tone.sealed} />)}
    <Label x={236} y={130} size={14}>{low} samples, which passes the check</Label><Note x={200} y={152}>A filled square is a 1. The top 24 bits of 64 are all 0.</Note>
  </>;
}

function GuardedWrite() {
  const step = (y, name, sent, before, after, ok) => <g><Person x={28} y={y + 14} label={name} /><Cell x={56} y={y} w={124} h={30} tone={tone.open}>if version is {sent}</Cell><Arrow x1={184} y1={y + 15} x2={216} y2={y + 15} color={tone.open} /><Verdict x={232} y={y + 15} ok={ok} r={12} />
    <Arrow x1={248} y1={y + 15} x2={274} y2={y + 15} color={ok ? tone.good : tone.idle} dashed={ok ? undefined : '4 3'} /><Page x={278} y={y - 12} w={114} h={54} tone={ok ? tone.good : tone.sealed} strong={ok} lines={[`version ${after}`, 'by Jules']} /></g>;
  return <>
    <Page x={278} y={8} w={114} h={52} lines={['version 4', 'pending']} /><Note x={268} y={38} anchor="end">the stored alert</Note><Arrow x1={335} y1={62} x2={335} y2={78} color={tone.good} />
    {step(94, 'Jules', 4, 4, 5, true)}<Arrow x1={335} y1={138} x2={335} y2={156} color={tone.idle} />{step(172, 'Lee', 4, 5, 5, false)}
    <Note x={130} y={150}>Both had seen version 4.</Note>
  </>;
}

function SameRequestKey() {
  return <>
    <Device kind="laptop" x={34} y={64} label="client" size={13} /><Device kind="server" x={262} y={64} label="server" size={13} />
    <Arrow x1={62} y1={36} x2={232} y2={36} color={tone.open} /><Cell x={112} y={12} w={70} h={22} tone={tone.key}>key 88f</Cell>
    <Arrow x1={232} y1={62} x2={166} y2={62} color={tone.good} /><Label x={152} y={67} size={14} tone={tone.bad}>×</Label><Note x={104} y={66} tone={tone.bad}>answer lost</Note>
    <Arrow x1={62} y1={94} x2={232} y2={94} color={tone.open} /><Cell x={112} y={100} w={70} h={22} tone={tone.key}>key 88f</Cell>
    <Page x={300} y={14} w={92} h={62} tone={tone.good} title="1 change" lines={['key 88f']} /><Lines x={346} y={98} lines={['known key:', 'same answer,', 'no new change']} />
    <Note x={150} y={148}>The key says: this is the same wish as before.</Note>
  </>;
}

function ApprovedVersion() {
  return <>
    {[[62, 'version 1', 'Morgan asks'], [200, 'version 1', 'Riley approves'], [338, 'version 2', 'dates changed']].map(([x, version, event], index) => <g key={event}><Page x={x - 44} y={12} w={88} h={48} tone={index === 1 ? tone.good : index === 2 ? tone.bad : tone.sealed} strong={index === 1} title="Export" lines={[version]} /><Note x={x} y={80} tone={c.ink}>{event}</Note></g>)}
    <Arrow x1={110} y1={36} x2={152} y2={36} /><Arrow x1={248} y1={36} x2={290} y2={36} />
    <Rule y={96} /><Device kind="server" x={40} y={122} scale={0.8} /><Lines x={68} y={118} anchor="start" lines={['The worker compares: approved is version 1,', 'the job is version 2. It waits for a new approval.']} tone={c.ink} />
  </>;
}

function CopiesEverywhere() {
  const places = [[66, 28, 'page in the browser'], [334, 28, 'export file'], [66, 100, 'nightly backup'], [334, 100, 'analytics table'], [200, 148, 'log line']];
  return <>
    <Cell x={160} y={56} w={80} h={36} strong mono>5.1 m</Cell>
    {[[66, 30], [334, 30], [66, 102], [334, 102], [200, 140]].map(([x, y], index) => <Arrow key={index} x1={index === 4 ? 200 : x < 200 ? 158 : 242} y1={index === 4 ? 94 : y < 74 ? 66 : 84} x2={index === 4 ? 200 : x < 200 ? x + 36 : x - 36} y2={index === 4 ? 126 : y} color={tone.idle} />)}
    {places.map(([x, y, name]) => <g key={name}><Cell x={x - 27} y={y - 14} w={54} h={24} mono>5.1 m</Cell><Note x={x} y={y + 26}>{name}</Note></g>)}
  </>;
}

function TwoViews() {
  return <>
    <Head x={90} anchor="middle" y={18}>The user sees</Head><Head x={300} anchor="middle" y={18}>Support can look up</Head>
    <Page x={14} y={28} w={152} h={74} tone={tone.open} lines={['Export unavailable.', 'Reference R-17']} /><Page x={216} y={28} w={176} h={110} lines={['R-17 · 14:02 · R42', 'action: export.create', 'result: denied', 'reason: approval_required', 'actor: n-204']} />
    <Arrow x1={170} y1={66} x2={212} y2={66} color={tone.key} /><KeyShape x={192} y={92} s={0.8} /><Eye x={90} y={126} tone={tone.open} />
    <Note x={200} y={162}>The same event. Only the reference is in both.</Note>
  </>;
}

function EventFields() {
  const rows = [['time 14:02', 'when?', true], ['version R42', 'which program?', true], ['export.create, denied', 'what happened?', true], ['approval_required', 'why?', true], ['session token', 'opens the account', false]];
  return <>{rows.map(([field, use, ok], index) => <g key={field}><Cell x={8} y={8 + index * 32} w={176} h={26} tone={ok ? tone.sealed : tone.bad} dash={ok ? undefined : '5 3'}>{field}</Cell><Arrow x1={188} y1={21 + index * 32} x2={222} y2={21 + index * 32} color={ok ? tone.good : tone.bad} /><Note x={230} y={26 + index * 32} anchor="start" tone={ok ? c.ink : tone.bad}>{use}</Note><Verdict x={380} y={21 + index * 32} r={9} ok={ok} /></g>)}</>;
}

export default {
  'value-journey': [164, ValueJourney],
  'borrowed-reach': [160, BorrowedReach],
  'input-contracts': [164, BytesMatch],
  'value-slots': [208, ValueSlots],
  'valid-not-yours': [136, ValidNotYours],
  'text-or-markup': [190, TextOrMarkup],
  'browser-boundaries': [190, RequestIntent],
  'cors-read': [140, CorsRead],
  'files-and-egress': [184, StorageKey],
  quarantine: [146, Quarantine],
  'approved-route': [176, ApprovedRoute],
  'unpacked-size': [160, UnpackedSize],
  'both-saw-pending': [178, BothSawPending],
  'safe-parsing': [146, CheckFirst],
  'inert-data': [152, InertData],
  narrowing: [164, Narrowing],
  'atomic-state': [222, GuardedWrite],
  'same-request-key': [160, SameRequestKey],
  'approved-version': [150, ApprovedVersion],
  'private-data': [174, TwoViews],
  'copies-everywhere': [184, CopiesEverywhere],
  'event-fields': [172, EventFields],
};
