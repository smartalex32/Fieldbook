import React from 'react';
import { Arrow, c, Device, Label } from '../../../components/lab/SystemFigure.jsx';
import { Brace, Cell, Head, Lines, Note, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';
import { digestOf } from '../labs/lab-models.js';

function BuildInputs() {
  const row = (y, version, digest, colour) => <g><Note x={8} y={y + 20} anchor="start" tone={c.ink}>chart package</Note><Cell x={106} y={y} w={62} h={30} tone={colour}>{version}</Cell><Arrow x1={172} y1={y + 15} x2={214} y2={y + 15} /><Cell x={218} y={y} w={110} h={30} tone={colour} strong mono>{digest}</Cell></g>;
  const base = ['app 42', 'chart 2.1', 'tools 9'];
  return <>
    <Note x={137} y={18}>version</Note><Note x={273} y={18}>digest of the build</Note>
    {row(26, '2.1', digestOf(base), tone.sealed)}{row(72, '2.2', digestOf(['app 42', 'chart 2.2', 'tools 9']), tone.bad)}
    <Note x={200} y={128}>One changed ingredient gives another digest (toy size).</Note>
  </>;
}

function ThreeEvidence() {
  const id = digestOf(['app 42', 'chart 2.1', 'tools 9']);
  return <>
    <Cell x={136} y={8} w={128} h={34} tone={tone.good} strong mono>{'R42 ' + id}</Cell>
    {[[8, 'SBOM', ['app 42', 'chart 2.1', 'tools 9'], 'what is inside?'], [140, 'Scan', ['list of 7 Dec', 'no match found'], 'known problems?'], [272, 'Provenance', ['builder: CI-1', 'source: main'], 'made by whom?']].map(([x, title, lines, question]) => <g key={title}><Arrow x1={200} y1={44} x2={x + 60} y2={66} color={tone.idle} /><Page x={x} y={70} w={120} h={108} title={title} lines={[...lines]} /><Label x={x + 60} y={168} size={13} mono tone={tone.good} halo="none">{id}</Label><Note x={x + 60} y={198} tone={c.ink}>{question}</Note></g>)}
  </>;
}

function TransferCheck() {
  return <>
    <Device kind="cloud" x={34} y={48} label="outside" size={13} tone={tone.open} /><Arrow x1={62} y1={48} x2={96} y2={48} color={tone.open} />
    <rect x="102" y="10" width="172" height="104" rx="8" fill={tone.limit} fillOpacity=".08" stroke={tone.limit} strokeWidth="2" /><Head x={112} y={28}>transfer desk</Head>
    {['digest fits', 'source approved', 'list is 1 day old'].map((text, index) => <g key={text}><Verdict x={122} y={46 + index * 24} r={8} ok /><Note x={138} y={51 + index * 24} anchor="start" tone={c.ink}>{text}</Note></g>)}
    <Arrow x1={278} y1={62} x2={314} y2={62} color={tone.good} /><path d="M296 6V126" stroke={tone.sealed} strokeWidth="4" strokeDasharray="42 24 200" /><Device kind="server" x={352} y={58} /><Lines x={352} y={94} lines={['closed', 'network']} tone={c.ink} />
    <Note x={200} y={146}>The same bytes go on to testing and then to production.</Note>
  </>;
}

function EvidenceJoin() {
  const rows = [['access rules', 'R42'], ['provenance', 'R42'], ['packages', 'R42'], ['running service', 'R41']];
  return <>
    <Cell x={274} y={52} w={118} h={62} tone={tone.good} strong>candidate R42</Cell>
    {rows.map(([name, build], index) => { const ok = build === 'R42'; const y = 8 + index * 40; return <g key={name}><Cell x={8} y={y} w={116} h={30} tone={ok ? tone.sealed : tone.bad}>{name}</Cell><Cell x={124} y={y} w={44} h={30} tone={ok ? tone.good : tone.bad} strong>{build}</Cell><path d={`M170 ${y + 15}C220 ${y + 15} 222 83 ${ok ? 270 : 236} ${ok ? 83 : y - 8}`} fill="none" stroke={ok ? tone.good : tone.bad} strokeWidth="2.2" strokeDasharray={ok ? undefined : '5 4'} /></g>; })}
    <Lines x={246} y={140} anchor="start" lines={['a good result,', 'for another package']} tone={tone.bad} />
  </>;
}

function AdvisoryAge() {
  const x = seconds => 16 + seconds / 100000 * 368;
  return <>
    <rect x={x(0)} y="50" width={x(86400) - x(0)} height="22" fill={tone.good} fillOpacity=".22" stroke={tone.good} /><rect x={x(86400)} y="50" width={x(100000) - x(86400)} height="22" fill={tone.bad} fillOpacity=".22" stroke={tone.bad} />
    <path d={`M${x(86400)} 38V84`} stroke={tone.limit} strokeWidth="2.6" /><Note x={x(86400)} y={30} tone={tone.limit}>limit: 86,400 s</Note>
    <circle cx={x(3600)} cy="61" r="6" fill={tone.good} /><circle cx={x(90000)} cy="61" r="6" fill={tone.bad} />
    <Note x={16} y={100} anchor="start" tone={tone.good}>3,600 s: one hour, fresh</Note><Note x={390} y={100} anchor="end" tone={tone.bad}>90,000 s: 25 hours, stale</Note>
    <Note x={200} y={128}>86,400 seconds are 24 hours. Exactly 24 hours still passes.</Note>
  </>;
}

function HoldOrException() {
  return <>
    {[['missing', 'nobody checked'], ['other package', 'about another one'], ['failed', 'checked, not good'], ['stale', 'checked too long ago']].map(([name, meaning], index) => <g key={name}><Cell x={8} y={10 + index * 32} w={100} h={26} tone={tone.bad}>{name}</Cell><Note x={116} y={28 + index * 32} anchor="start">{meaning}</Note></g>)}
    <Page x={270} y={10} w={122} h={122} tone={tone.limit} title="Exception" lines={['by: J. Okoro', 'risk: small', 'meanwhile: alarm', 'ends: 14 Dec']} />
    <Note x={132} y={158}>four reasons to stop</Note><Note x={331} y={158} tone={tone.limit}>allowed, with an end</Note>
  </>;
}

function MemberLeaves() {
  const row = (y, name, dots) => <g><Note x={8} y={y + 5} anchor="start" tone={c.ink}>{name}</Note><path d={`M118 ${y}H388`} stroke={c.axis} strokeWidth="1.8" />{dots.map(([x, ok]) => <Verdict key={x} x={x} y={y} ok={ok} r={9} />)}</g>;
  return <>
    <path d="M254 28V112" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 3" /><Note x={254} y={20} tone={tone.limit}>leaves at 12:00</Note>
    {row(52, 'new login', [[160, true], [310, false]])}{row(92, 'open session', [[160, true], [218, true], [290, false], [350, false]])}
    <Note x={200} y={136}>Write this down first. Then look for a test that shows it.</Note>
  </>;
}

function FindingToFix() {
  return <>
    {[['report', ['test', 'fails'], tone.open], ['affects', ['R41', 'R42'], tone.bad], ['repair', ['R43'], tone.sealed], ['same test', ['test', 'passes'], tone.good], ['running', ['R43'], tone.good]].map(([name, value, colour], index) => <g key={name}><Page x={6 + index * 79} y={14} w={66} h={48} tone={colour} lines={value} /><Note x={39 + index * 79} y={82} tone={c.ink}>{name}</Note>{index < 4 && <Arrow x1={73 + index * 79} y1={38} x2={84 + index * 79} y2={38} color={tone.idle} />}</g>)}
    <path d="M38 90v12H276v-12" fill="none" stroke={tone.limit} strokeWidth="1.8" /><Note x={157} y={120} tone={tone.limit}>the same test, before and after</Note>
  </>;
}

function ReadThePath() {
  return <>
    {[[8, 'list request'], [8, 'single request'], [8, 'nightly job']].map(([x, name], index) => <g key={name}><Cell x={x} y={12 + index * 44} w={108} h={30} tone={tone.open}>{name}</Cell></g>)}
    <Cell x={176} y={34} w={92} h={34} tone={tone.good} strong>check tenant</Cell><Device kind="database" x={350} y={70} label="readings" size={13} />
    <Arrow x1={118} y1={27} x2={172} y2={44} color={tone.open} /><Arrow x1={118} y1={71} x2={172} y2={58} color={tone.open} /><Arrow x1={272} y1={52} x2={318} y2={64} color={tone.good} />
    <path d="M118 115H270L318 84" fill="none" stroke={tone.bad} strokeWidth="2.6" strokeDasharray="6 4" /><Note x={206} y={134} tone={tone.bad}>goes around the check</Note>
    <Note x={200} y={160}>Reading from the entry to the store finds the third path.</Note>
  </>;
}

function ThreeViews() {
  return <>
    {[[68, 'SAST', 'reads the code', ['query uses', 'bound values']], [200, 'DAST', 'watches it run', ['South asked:', 'refused']], [332, 'SCA', 'lists the parts', ['chart 2.1:', 'no known fault']]].map(([x, name, what, lines]) => <g key={name}><Head x={x} y={18} anchor="middle">{name}</Head><Note x={x} y={36}>{what}</Note><Page x={x - 56} y={46} w={112} h={52} lines={lines} /></g>)}
    <Brace x1={12} x2={388} y={106} /><Note x={200} y={132} tone={tone.bad}>Not covered: the nightly job, and who may approve.</Note>
  </>;
}

function BoundaryRows() {
  const x = count => 40 + count * 9.6;
  const y = bytes => 176 - bytes * 1.18;
  return <>
    <path d={`M${x(0)} ${y(132)}V${y(0)}H${x(36)}`} fill="none" stroke={c.axis} strokeWidth="1.6" />
    {Array.from({ length: 32 }, (_, index) => <circle key={index} cx={x(index + 1)} cy={y((index + 1) * 4)} r="2.6" fill={tone.good} />)}
    <path d={`M${x(32.5)} ${y(132)}V${y(0)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" />
    {[[1, 4, true, 5], [32, 128, true, 5], [33, 128, false, 4], [32, 127, false, 9]].map(([count, bytes, ok, r]) => <circle key={count + '-' + bytes} cx={x(count)} cy={y(bytes)} r={r} fill="none" stroke={ok ? tone.good : tone.bad} strokeWidth="2.4" />)}
    <Note x={x(0) - 6} y={y(128) + 5} anchor="end" mono>128</Note><Note x={x(0) - 6} y={y(0) + 5} anchor="end" mono>0</Note><Note x={x(1)} y={194} mono>1</Note><Note x={x(32)} y={194} mono>32</Note><Note x={x(16)} y={194}>samples</Note><Note x={x(0) + 6} y={y(132) + 4} anchor="start">bytes</Note>
    <Note x={x(5)} y={y(4) - 1} anchor="start" tone={tone.good}>1 and 4: accept</Note><Note x={x(30)} y={y(128) - 2} anchor="end" tone={tone.good}>32 and 128: accept</Note><Lines x={x(31)} y={y(50)} anchor="end" lines={['33 and 128: refuse', '32 and 127: refuse']} tone={tone.bad} />
  </>;
}

function ThreeNames() {
  return <>
    <Page x={8} y={12} w={118} h={76} title="CWE-20" lines={['a kind of mistake:', 'input unchecked']} /><Page x={141} y={12} w={118} h={76} tone={tone.bad} title="CVE number" lines={['one published', 'problem']} />
    <Head x={332} anchor="middle" y={26}>CVSS</Head><rect x="282" y="38" width="100" height="18" fill={tone.limit} fillOpacity=".1" stroke={tone.limit} /><rect x="282" y="38" width="75" height="18" fill={tone.limit} fillOpacity=".5" /><Label x={332} y={80} size={14}>7.5 of 10</Label>
    <Note x={67} y={110} tone={c.ink}>the class</Note><Note x={200} y={110} tone={c.ink}>the case</Note><Note x={332} y={110} tone={c.ink}>how bad it could be</Note>
    <Note x={200} y={136}>None of the three says whether you are affected.</Note>
  </>;
}

function ExposureOrder() {
  const row = (y, name, score, path, note, colour) => <g><Head y={y}>{name}</Head><rect x="8" y={y + 10} width="100" height="16" fill={tone.limit} fillOpacity=".1" stroke={tone.limit} /><rect x="8" y={y + 10} width={score * 10} height="16" fill={tone.limit} fillOpacity=".5" /><Note x={58} y={y + 44}>score {score}</Note>{path}<Note x={264} y={y + 57} tone={colour}>{note}</Note></g>;
  return <>
    {row(18, 'Finding A', 9.1, <><Person x={156} y={42} tone={tone.open} /><Arrow x1={178} y1={42} x2={232} y2={42} color={tone.open} /><Cell x={238} y={26} w={128} h={32} tone={tone.idle} dash="4 3">not in the image</Cell></>, 'nothing to reach here', c.muted)}
    <Rule y={84} />
    {row(104, 'Finding B', 6.4, <><Person x={156} y={128} tone={tone.open} /><Arrow x1={178} y1={128} x2={232} y2={128} color={tone.bad} width={3} /><Cell x={238} y={112} w={128} h={32} tone={tone.bad} strong>parser, in use</Cell></>, 'reached by every upload: first', tone.bad)}
  </>;
}

function TriageLife() {
  const steps = [['found', 'R42'], ['decide', 'replace'], ['repair', 'R43'], ['check', 'it runs']];
  return <>
    {steps.map(([name, value], index) => <g key={name}><Page x={10 + index * 98} y={14} w={84} h={44} tone={index === 3 ? tone.good : tone.sealed} lines={[value]} /><Note x={52 + index * 98} y={78} tone={c.ink}>{name}</Note>{index < 3 && <Arrow x1={95 + index * 98} y1={36} x2={107 + index * 98} y2={36} color={tone.idle} />}</g>)}
    <path d="M346 88v22H52v-18" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><path d="M46 98l6 -8 6 8Z" fill={tone.limit} /><Note x={200} y={128} tone={tone.limit}>new facts open the case again</Note>
  </>;
}

function DenialRates() {
  const block = (x, title, denied, colour) => <g><Head x={x + 80} y={18} anchor="middle">{title}</Head>{Array.from({ length: 40 }, (_, index) => <rect key={index} x={x + (index % 10) * 16} y={30 + Math.floor(index / 10) * 18} width="13" height="14" rx="2" fill={index < denied ? tone.bad : tone.good} fillOpacity={index < denied ? 0.75 : 0.16} stroke={index < denied ? tone.bad : tone.good} />)}
    <Label x={x + 80} y={124} size={14} tone={colour}>{denied} of 40 = {denied / 40 * 100}%</Label></g>;
  return <>{block(16, 'an hour before', 3, c.ink)}{block(222, 'this hour', 12, tone.bad)}<Note x={200} y={150}>One square is one attempt. Filled red squares were refused.</Note></>;
}

function CasePath() {
  const steps = [['report', 'answer it'], ['scope', 'how far?'], ['protect', 'pause it'], ['repair', 'R43 ready'], ['publish', 'agreed day']];
  return <>
    <path d="M36 40H364" stroke={c.axis} strokeWidth="2.4" />{steps.map(([name, what], index) => <g key={name}><circle cx={40 + index * 80} cy="40" r="9" fill={c.plot} stroke={index === 4 ? tone.good : tone.sealed} strokeWidth="3" /><Note x={40 + index * 80} y={22} tone={c.ink}>{name}</Note><Note x={40 + index * 80} y={68}>{what}</Note></g>)}
    <Brace x1={14} x2={312} y={80} tone={tone.limit} /><Note x={163} y={106} tone={tone.limit}>only the case team knows</Note><Note x={360} y={106} tone={tone.good}>everybody</Note>
  </>;
}

function ClosingTheCase() {
  return <>
    <Note x={8} y={26} anchor="start" tone={c.ink}>tests</Note><Note x={8} y={66} anchor="start" tone={c.ink}>staging</Note><Note x={8} y={106} anchor="start" tone={c.ink}>production</Note>
    {[[20, ['R43'], [1]], [60, ['R43'], [1]], [100, ['R43', 'R43', 'R41'], [1, 1, 0]]].map(([y, builds, good]) => builds.map((build, index) => <Cell key={y + '-' + index} x={88 + index * 64} y={y - 12} w={56} h={28} tone={good[index] ? tone.good : tone.bad} strong={!good[index]}>{build}</Cell>))}
    <Lines x={286} y={98} anchor="start" lines={['one old copy:', 'not closed yet']} tone={tone.bad} />
    <Note x={200} y={146}>A repair counts when it runs everywhere it is needed.</Note>
  </>;
}

export default {
  'build-inputs': [138, BuildInputs],
  'build-and-supply-chain': [208, ThreeEvidence],
  'transfer-check': [156, TransferCheck],
  'release-evidence': [172, EvidenceJoin],
  'advisory-age': [138, AdvisoryAge],
  'hold-or-exception': [168, HoldOrException],
  'member-leaves': [146, MemberLeaves],
  'finding-to-fix': [130, FindingToFix],
  'read-the-path': [170, ReadThePath],
  'three-views': [142, ThreeViews],
  'defensive-verification': [204, BoundaryRows],
  'three-names': [146, ThreeNames],
  'vulnerability-triage': [170, ExposureOrder],
  'triage-life': [138, TriageLife],
  'monitor-and-respond': [160, DenialRates],
  'case-path': [116, CasePath],
  'closing-the-case': [156, ClosingTheCase],
};
