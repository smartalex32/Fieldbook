import React from 'react';
import { Arrow, c, Device, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import {
  Barrier, Brace, Cell, Divider, Head, KeyShape, Lines, Note, Page, Padlock, Person, Rule, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';

function KeyCard() {
  return <>
    <Page x={70} y={10} w={260} h={150} tone={tone.key} title="Key archive-v4" lines={['algorithm: AES-256-GCM', 'may: seal new exports, open them', 'owner: archive team', 'lives in: key service', 'limit: 2³² messages', 'replace by: 1 March']} gap={18} />
    <KeyShape x={34} y={84} s={1.2} /><Note x={200} y={182}>An example entry. The key bytes themselves never appear.</Note>
  </>;
}

function VersionTimeline() {
  const x = month => 70 + month * 26;
  return <>
    {[['v3', 0, 5, 10, 48, tone.sealed], ['v4', 5, 12, 12, 104, tone.key]].map(([name, from, write, read, y, colour]) => <g key={name}>
      <KeyShape x={34} y={y + 14} s={0.8} tone={colour} /><Label x={34} y={y - 2} size={13}>{name}</Label>
      <rect x={x(from)} y={y} width={x(write) - x(from)} height="28" fill={colour} fillOpacity=".38" stroke={colour} strokeWidth="1.8" /><Label x={(x(from) + x(write)) / 2} y={y + 19} size={13} halo="none">seals and opens</Label>
      {read > write && <g><rect x={x(write)} y={y} width={x(read) - x(write)} height="28" fill={colour} fillOpacity=".08" stroke={colour} strokeDasharray="4 3" strokeWidth="1.8" /><Label x={(x(write) + x(read)) / 2} y={y + 19} size={13} halo="none">opens old copies</Label></g>}
    </g>)}
    <path d={`M${x(5)} 30V146`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 3" /><Note x={x(5)} y={22} tone={tone.limit}>changeover</Note>
    <path d={`M${x(10)} 40V88`} stroke={tone.bad} strokeWidth="2.6" /><Note x={x(10) + 6} y={60} tone={tone.bad} anchor="start">destroy</Note><Note x={x(10) + 6} y={76} tone={tone.bad} anchor="start">v3</Note>
    <Arrow x1={70} y1={154} x2={384} y2={154} color={c.muted} width={1.6} /><Note x={226} y={174}>time</Note>
  </>;
}

function KeyBoundary() {
  return <>
    <rect x="236" y="14" width="156" height="126" rx="9" fill={tone.key} fillOpacity=".08" stroke={tone.key} strokeWidth="2.6" /><Head x={248} y={34} tone={tone.key}>Protected module</Head><KeyShape x={314} y={62} s={1.2} /><Note x={314} y={92}>key stays inside</Note><Cell x={258} y={104} w={112} tone={tone.key} strong>sign or open</Cell>
    <Person x={36} y={42} label="releases" tone={tone.good} /><Arrow x1={60} y1={42} x2={168} y2={42} color={tone.good} /><Barrier x={182} y={42} open h={36} /><Arrow x1={194} y1={42} x2={232} y2={42} color={tone.good} /><Note x={112} y={34}>“sign build 41”</Note>
    <Person x={36} y={112} label="web app" tone={tone.bad} /><Arrow x1={60} y1={112} x2={168} y2={112} color={tone.bad} /><Barrier x={182} y={112} open={false} h={36} /><Note x={112} y={104}>“sign this”</Note>
    <Note x={200} y={170}>A stolen permission is as useful as a stolen key,</Note><Note x={200} y={187}>so callers are checked as well.</Note>
  </>;
}

function PlannedOrLeaked() {
  const steps = (x, title, colour, items) => <g><Head x={x} y={18} tone={colour}>{title}</Head><path d={`M${x + 8} 36V${36 + (items.length - 1) * 34}`} stroke={colour} strokeWidth="2.4" />{items.map((item, index) => <g key={item}><circle cx={x + 8} cy={36 + index * 34} r="6" fill={c.plot} stroke={colour} strokeWidth="2.4" /><Note x={x + 22} y={41 + index * 34} anchor="start" tone={c.ink}>{item}</Note></g>)}</g>;
  return <><Divider x={200} y2={186} />
    {steps(12, 'Planned change', tone.good, ['add v4, still use v3', 'switch new work to v4', 'test a restore with v3', 'let old copies expire', 'destroy v3'])}
    {steps(212, 'Suspected leak', tone.bad, ['stop using v3 now', 'withdraw trust in it', 'list what it protected', 'seal that data again', 'keep the evidence'])}
  </>;
}

function WhereReadable() {
  return <>
    <Head y={18}>Disk encryption: the lock is below the program</Head>
    <Device kind="database" x={40} y={58} tone={tone.sealed} /><Padlock x={62} y={72} s={0.8} /><Arrow x1={74} y1={56} x2={96} y2={56} color={tone.idle} />
    <rect x="102" y="34" width="116" height="44" rx="6" fill={tone.open} fillOpacity=".12" stroke={tone.open} strokeWidth="1.8" /><Label x={160} y={61} size={13} halo="none">opened volume</Label>
    <Arrow x1={220} y1={48} x2={256} y2={44} color={tone.good} /><Arrow x1={220} y1={66} x2={256} y2={76} color={tone.bad} /><Note x={262} y={48} anchor="start" tone={tone.good}>analysis</Note><Note x={262} y={82} anchor="start" tone={tone.bad}>any other program</Note>
    <Rule y={104} />
    <Head y={124}>Record encryption: each record carries its lock</Head>
    <Device kind="database" x={40} y={164} tone={tone.sealed} /><Arrow x1={74} y1={162} x2={96} y2={162} color={tone.idle} />
    {[104, 142, 180].map(x => <g key={x}><Cell x={x} y={146} w={34} h={34} /><Padlock x={x + 17} y={161} s={0.8} /></g>)}
    <Arrow x1={220} y1={154} x2={256} y2={150} color={tone.good} /><Note x={262} y={155} anchor="start" tone={tone.good}>analysis</Note><KeyShape x={338} y={150} s={0.7} /><Arrow x1={220} y1={172} x2={256} y2={182} color={tone.bad} dashed="4 3" /><Note x={262} y={188} anchor="start" tone={tone.bad}>sealed bytes only</Note>
  </>;
}

function EnvelopeKeys() {
  return <>
    <Cell x={8} y={20} w={104} h={36} tone={tone.open} strong>readings</Cell><Arrow x1={116} y1={38} x2={250} y2={38} /><Cell x={256} y={20} w={136} h={36} strong>sealed readings</Cell>
    <KeyShape x={180} y={78} /><Note x={202} y={83} anchor="start">data key (DEK)</Note><Arrow x1={180} y1={68} x2={180} y2={44} color={tone.key} />
    <Arrow x1={180} y1={90} x2={180} y2={122} color={tone.key} /><rect x="8" y="112" width="122" height="62" rx="7" fill={tone.key} fillOpacity=".08" stroke={tone.key} strokeWidth="2" /><Note x={69} y={130}>key service</Note><KeyShape x={69} y={150} tone={tone.limit} /><Arrow x1={132} y1={144} x2={150} y2={144} color={tone.limit} />
    <circle cx="180" cy="144" r="20" fill={c.plot} stroke={tone.limit} strokeWidth="2" /><Padlock x={180} y={142} tone={tone.limit} /><Arrow x1={202} y1={144} x2={250} y2={144} color={tone.key} /><Cell x={256} y={126} w={136} h={36} tone={tone.key} strong>wrapped DEK</Cell>
    <Note x={69} y={192}>wrapping key (KEK)</Note><Brace x1={256} x2={392} y={172} /><Note x={324} y={196}>stored side by side</Note>
  </>;
}

function Rewrap() {
  const row = (y, title, wrapped, payload, note) => <g><Head y={y}>{title}</Head>
    <Cell x={8} y={y + 10} w={84} h={32} tone={tone.key} strong={wrapped}>{wrapped ? 'new wrap' : 'same'}</Cell><Cell x={98} y={y + 10} w={294} h={32} strong={payload} dash={payload ? undefined : '4 3'}>{payload ? 'every byte sealed again' : 'payload is not touched'}</Cell>
    <Note x={8} y={y + 60} anchor="start">{note}</Note></g>;
  return <>{row(18, 'New wrapping key (KEK)', true, false, 'A few dozen bytes change for each object.')}<Rule y={90} />{row(110, 'New data key (DEK)', true, true, 'The whole object is read, sealed and written again.')}</>;
}

function ReleaseManifest() {
  return <>
    <Page x={8} y={20} w={168} h={104} tone={tone.good} title="Signed manifest" lines={['product: station-fw', 'version: 5', 'target: model B', 'digest: 7c1e…']} />
    <Page x={8} y={136} w={168} h={42} tone={tone.sealed} title="firmware.bin" /><Arrow x1={178} y1={152} x2={210} y2={138} />
    {[['signer is the release team', true], ['made for model B', true], ['5 is not below 4', true], ['digest fits the file', true]].map(([text, ok], index) => <g key={text}><Verdict x={222} y={36 + index * 32} r={9} ok={ok} /><Note x={238} y={41 + index * 32} anchor="start" tone={c.ink}>{text}</Note></g>)}
    <Note x={308} y={176}>All four, then install.</Note>
  </>;
}

function KnownAnswer() {
  return <>
    <Head y={18}>Round trip: the same mistake can cancel out</Head>
    <Cell x={8} y={28} w={56} tone={tone.open} strong>abc</Cell><Arrow x1={68} y1={41} x2={100} y2={41} /><Cell x={104} y={28} w={84} tone={tone.bad} strong>library A</Cell><Arrow x1={192} y1={41} x2={212} y2={41} /><Cell x={216} y={28} w={84} tone={tone.bad} strong>library A</Cell><Arrow x1={304} y1={41} x2={330} y2={41} /><Cell x={334} y={28} w={56} tone={tone.open} strong>abc</Cell>
    <Rule y={74} />
    <Head y={96}>Known answer: compare with a published result</Head>
    <Cell x={8} y={106} w={56} tone={tone.open} strong>abc</Cell><Arrow x1={68} y1={119} x2={100} y2={119} /><Cell x={104} y={106} w={84} strong>library A</Cell><Arrow x1={192} y1={119} x2={216} y2={119} /><Cell x={220} y={106} w={100} strong mono>ba7816bf…</Cell>
    <Page x={220} y={148} w={100} h={34} tone={tone.good} lines={['ba7816bf…']} mono /><Note x={212} y={170} anchor="end">published in the standard</Note><Wire d="M330 120H346V165H330" tone={tone.good} /><Verdict x={366} y={142} ok />
  </>;
}

function RestoredCounter() {
  const x = value => 22 + value * 36;
  return <>
    <Head y={18}>Nonce counter before and after a restore</Head>
    {[1, 2, 3, 4, 5, 6, 7].map(value => <Cell key={value} x={x(value - 1)} y={34} w={32} tone={tone.limit} strong mono>{value}</Cell>)}
    <path d={`M${x(4) - 2} 28V66`} stroke={tone.sealed} strokeWidth="2.6" /><Note x={x(4) - 2} y={82} tone={tone.sealed}>snapshot taken here</Note>
    <path d={`M${x(7)} 47H344V106H${x(4) + 20}V114`} fill="none" stroke={tone.bad} strokeWidth="2" strokeDasharray="5 3" /><Note x={350} y={100} anchor="start" tone={tone.bad}>restore</Note>
    {[5, 6, 7, 8].map((value, index) => <Cell key={value} x={x(4 + index)} y={118} w={32} tone={value < 8 ? tone.bad : tone.limit} strong mono>{value}</Cell>)}
    <Note x={x(4) - 10} y={136} anchor="end" tone={tone.bad}>5, 6 and 7 are used twice</Note>
    <Note x={200} y={172}>The restored program remembers only up to 4.</Note>
  </>;
}

function ComparisonTime() {
  const secret = 'b0344c61'.match(/../g);
  const tries = [['00…', 0], ['b0…', 1], ['b034…', 2], ['b0344c…', 3]];
  return <>
    <Divider x={200} y2={186} /><Head x={12} y={18}>Stops at the first difference</Head><Head x={212} y={18}>Always checks every byte</Head>
    {tries.map(([text, right], index) => <g key={text}>
      <Note x={70} y={49 + index * 30} anchor="end" mono>{text}</Note><Note x={270} y={49 + index * 30} anchor="end" mono>{text}</Note>
      {Array.from({ length: right + 1 }, (_, k) => <rect key={k} x={78 + k * 27} y={34 + index * 30} width="25" height="20" rx="2" fill={tone.bad} fillOpacity=".35" stroke={tone.bad} />)}
      {secret.map((_, k) => <rect key={k} x={278 + k * 27} y={34 + index * 30} width="25" height="20" rx="2" fill={tone.good} fillOpacity=".3" stroke={tone.good} />)}
    </g>)}
    <Note x={100} y={174} tone={tone.bad}>time tells how close it was</Note><Note x={300} y={174} tone={tone.good}>time tells nothing</Note>
  </>;
}

function CleanLog() {
  return <>
    <Page x={8} y={12} w={384} h={62} tone={tone.good} title="Useful and safe" lines={['12:04  open refused  key archive-v4  request 81c2']} />
    <Page x={8} y={88} w={384} h={78} tone={tone.bad} title="Never in a routine log" lines={['key bytes, or the opened reading 294 K', 'the exact internal reason, sent back to the caller']} /><Verdict x={368} y={48} ok r={9} /><Verdict x={368} y={118} ok={false} r={9} />
  </>;
}

function RecordNowReadLater() {
  const x = year => 30 + (year - 2026) * 17;
  return <>
    <path d={`M${x(2026)} 120H${x(2046)}`} stroke={c.axis} strokeWidth="2" />{[2026, 2036, 2046].map(year => <Note key={year} x={x(year)} y={140} mono>{year}</Note>)}
    <Cell x={x(2027)} y={30} w={x(2042) - x(2027)} h={30} tone={tone.sealed} strong /><Label x={x(2032)} y={50} size={13} halo="none">must stay secret</Label><Note x={x(2027)} y={22} anchor="start">recorded in 2027, for 15 years</Note>
    <path d={`M${x(2037)} 24V120`} stroke={tone.bad} strokeWidth="2.4" strokeDasharray="6 4" /><rect x={x(2037)} y="68" width={x(2042) - x(2037)} height="22" fill={tone.bad} fillOpacity=".25" stroke={tone.bad} /><Note x={x(2037) - 6} y={84} anchor="end" tone={tone.bad}>readable too early</Note>
    <Note x={x(2037) + 6} y={110} anchor="start" tone={tone.bad}>assumed break</Note><Note x={200} y={168}>2037 is an assumption for this drawing. Nobody knows the date.</Note>
  </>;
}

function KemExchange() {
  return <>
    <Person x={40} y={40} label="collector" /><Person x={360} y={40} label="station" />
    <Arrow x1={70} y1={38} x2={328} y2={38} color={tone.open} /><Note x={200} y={30} tone={tone.open}>encapsulation key, 1,184 bytes</Note>
    <Arrow x1={328} y1={84} x2={70} y2={84} color={tone.sealed} /><Note x={200} y={76} tone={tone.sealed}>KEM ciphertext, 1,088 bytes</Note>
    <KeyShape x={40} y={112} /><KeyShape x={360} y={112} /><Note x={40} y={138} tone={tone.key}>32 bytes</Note><Note x={360} y={138} tone={tone.key}>32 bytes</Note><Wire d="M66 112H334" dash="4 5" tone={tone.key} /><Note x={200} y={106} tone={tone.key}>the same shared secret</Note>
    <Note x={200} y={166}>ML-KEM-768. The secret itself is never sent.</Note>
  </>;
}

function TwoRoles() {
  return <>
    <Divider x={200} y2={164} />
    <Head x={100} anchor="middle" y={18}>Agree on a secret</Head><KeyShape x={70} y={52} /><Wire d="M88 52H112" dash="3 3" tone={tone.key} /><KeyShape x={136} y={52} /><Cell x={50} y={78} w={100} h={32} tone={tone.key} strong>ML-KEM</Cell><Note x={100} y={130}>FIPS 203</Note><Note x={100} y={152}>protects connections</Note>
    <Head x={300} anchor="middle" y={18}>Sign</Head><Page x={262} y={34} w={34} h={36} tone={tone.good} /><KeyShape x={330} y={52} /><Cell x={214} y={78} w={84} h={32} tone={tone.good} strong>ML-DSA</Cell><Cell x={304} y={78} w={84} h={32} tone={tone.good} strong>SLH-DSA</Cell><Note x={256} y={130}>FIPS 204</Note><Note x={346} y={130}>FIPS 205</Note><Note x={300} y={152}>protects firmware</Note>
  </>;
}

function TransitionDates() {
  const x = year => 30 + (year - 2026) * 34;
  return <>
    {[[2026, 2030, tone.good, 'allowed'], [2030, 2035, tone.limit, 'deprecated'], [2035, 2036.4, tone.bad, 'no']].map(([from, to, colour, name]) => <g key={name}><rect x={x(from)} y="40" width={x(to) - x(from)} height="34" fill={colour} fillOpacity=".22" stroke={colour} strokeWidth="1.8" /><Label x={(x(from) + x(to)) / 2} y={62} size={13} halo="none">{name}</Label></g>)}
    <Head y={24}>Old public-key schemes under the NIST plan</Head>{[2026, 2030, 2035].map(year => <Note key={year} x={x(year)} y={94} mono>{year}</Note>)}
    <Lines x={200} y={122} lines={['Deprecated means still usable, with a risk to accept.', 'Some priority systems have earlier dates.']} />
  </>;
}

function ReadBeforeWrite() {
  const steps = [['today', 'old', 'old'], ['1 teach readers', 'old', 'old + new'], ['2 switch writers', 'new', 'old + new'], ['3 set the floor', 'new', 'new']];
  return <>
    <Head x={170} anchor="middle" y={18}>Writers use</Head><Head x={306} anchor="middle" y={18}>Readers accept</Head>
    {steps.map(([name, writes, reads], index) => <g key={name}><Note x={112} y={48 + index * 36} anchor="end" tone={c.ink}>{name}</Note>
      <Cell x={126} y={30 + index * 36} w={88} h={28} tone={writes === 'new' ? tone.good : tone.idle} strong>{writes}</Cell>
      <Arrow x1={218} y1={44 + index * 36} x2={240} y2={44 + index * 36} color={tone.idle} />
      {reads.includes('old') && <Cell x={246} y={30 + index * 36} w={56} h={28} tone={tone.idle} strong>old</Cell>}{reads.includes('new') && <Cell x={310} y={30 + index * 36} w={56} h={28} tone={tone.good} strong>new</Cell>}
    </g>)}
    <Note x={200} y={188}>Every written record always finds a reader that accepts it.</Note>
  </>;
}

export default {
  'key-card': [192, KeyCard],
  'key-management': [184, VersionTimeline],
  'key-boundary': [196, KeyBoundary],
  'planned-or-leaked': [192, PlannedOrLeaked],
  'where-readable': [212, WhereReadable],
  'envelope-and-boundaries': [206, EnvelopeKeys],
  rewrap: [180, Rewrap],
  'release-manifest': [188, ReleaseManifest],
  'implementation-assurance': [192, KnownAnswer],
  'restored-counter': [182, RestoredCounter],
  'comparison-time': [190, ComparisonTime],
  'clean-log': [176, CleanLog],
  'recorded-now': [178, RecordNowReadLater],
  'post-quantum-migration': [176, KemExchange],
  'two-roles': [164, TwoRoles],
  'transition-dates': [148, TransitionDates],
  'read-before-write': [198, ReadBeforeWrite],
};
