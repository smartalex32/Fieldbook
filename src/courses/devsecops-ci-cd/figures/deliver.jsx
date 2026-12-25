import React from 'react';
import { Arrow, c, Cross, Device, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Disc, Divider, Head, KeyShape, Lines, Note, Padlock, Page, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

function VersionAndDigest() {
  return <>
    {[['1', 'major'], ['4', 'minor'], ['2', 'patch']].map(([value, name], index) => <g key={name}><Cell x={8 + index * 48} y={12} w={40} h={40} tone={tone.sealed} strong size={18}>{value}</Cell><Note x={28 + index * 48} y={70}>{name}</Note></g>)}
    {[['1.4.3', 'rounding repaired', 2], ['1.5.0', 'rain field added', 1], ['2.0.0', 'time field removed', 0]].map(([version, change], index) => <g key={version}><Cell x={164} y={8 + index * 30} w={52} h={24} tone={index === 2 ? tone.bad : tone.good}>{version}</Cell><Note x={224} y={25 + index * 30} anchor="start" tone={c.ink}>{change}</Note></g>)}
    <Rule y={106} /><Page x={8} y={120} w={96} h={40} lines={['station.tar']} /><Arrow x1={110} y1={140} x2={150} y2={140} /><Cell x={156} y={124} w={236} h={32} tone={tone.good} strong mono>sha256:5e0c…91d7</Cell><Note x={274} y={176}>calculated from every byte</Note>
  </>;
}

function DurableHandoff() {
  const x = day => 98 + day * 1.6;
  return <>
    <Head x={8} y={18}>File 5e0c</Head>
    <Note x={8} y={50} anchor="start" tone={c.ink}>job’s copy</Note><rect x={x(0)} y="36" width="4" height="22" fill={tone.bad} /><Note x={x(60) + 8} y={52} anchor="start" tone={tone.bad}>deleted after 1 day</Note>
    <Note x={8} y={88} anchor="start" tone={c.ink}>registry</Note><Cell x={x(0)} y={72} w={288} h={26} tone={tone.good} strong /><Note x={x(120)} y={90} tone={c.ink} halo="none">kept for 180 days</Note>
    <path d={`M${x(0)} 122H${x(180)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 60, 120, 180].map(day => <g key={day}><path d={`M${x(day)} 117v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(day)} y={144} mono>{day}</Note></g>)}<Note x={x(90)} y={144}>days</Note>
    <path d={`M${x(60)} 30V122`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 3" /><Note x={x(60)} y={22} tone={tone.limit}>day 60: the team wants it back</Note>
  </>;
}

function TwoBuilds() {
  const row = (y, run, digest, tested) => <g><Arrow x1={88} y1={78} x2={132} y2={y + 20} /><Cell x={138} y={y} w={72} h={40}>{run}</Cell><Arrow x1={214} y1={y + 20} x2={246} y2={y + 20} /><Cell x={250} y={y} w={62} h={40} tone={tested ? tone.good : tone.limit} strong mono>{digest}</Cell>{tested ? <><Page x={334} y={y} w={58} h={40} tone={tone.good} lines={['tests']} /><path d={`M314 ${y + 20}H332`} stroke={tone.good} strokeWidth="2.2" /></> : <Note x={322} y={y + 25} anchor="start" tone={tone.bad}>no tests</Note>}</g>;
  return <><Disc x={56} y={78} r={26} strong>C</Disc><Note x={56} y={122} tone={c.ink}>one commit</Note>{row(20, 'run 1', '5e0c', true)}{row(96, 'run 2', 'b81f', false)}<Note x={280} y={82}>different files</Note></>;
}

function TwoStageImage() {
  const cell = (x, y, text, colour, strong) => <Cell key={text + x} x={x} y={y} w={130} h={26} tone={colour} strong={strong}>{text}</Cell>;
  return <>
    <Head x={73} y={18} anchor="middle">first step</Head>{['compiler', 'test tools', 'source text'].map((text, index) => cell(8, 28 + index * 30, text, tone.idle))}{cell(8, 118, 'program', tone.good, true)}{cell(8, 148, 'chart library', tone.good, true)}
    <Head x={325} y={18} anchor="middle">final image</Head>{cell(260, 88, 'base system', tone.sealed)}{cell(260, 118, 'program', tone.good, true)}{cell(260, 148, 'chart library', tone.good, true)}
    <Arrow x1={144} y1={131} x2={254} y2={131} color={tone.good} /><Arrow x1={144} y1={161} x2={254} y2={161} color={tone.good} /><Note x={199} y={121} tone={tone.good}>copied</Note><Note x={201} y={72}>stays behind</Note><path d="M144 26H151V108H144" fill="none" stroke={tone.idle} strokeWidth="1.8" />
    <Note x={325} y={62}>smaller</Note>
  </>;
}

function IndexAndVariants() {
  const line = (d, colour = tone.idle, dash) => <path d={d} fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} />;
  return <>
    <Cell x={8} y={62} w={104} h={30} tone={tone.limit}>tag 1.4.3</Cell><Arrow x1={116} y1={77} x2={138} y2={77} color={tone.limit} /><Page x={142} y={42} w={84} h={72} strong title="Index" lines={['amd64', 'arm64']} /><Label x={184} y={134} size={13} mono>c3</Label>
    {line('M228 74C246 74 244 36 260 36')}{line('M228 92C246 92 244 124 260 124')}<Cell x={264} y={20} w={58} h={32} tone={tone.good} strong mono>a1</Cell><Cell x={264} y={108} w={58} h={32} tone={tone.bad} strong mono>b2</Cell>
    <Device kind="laptop" x={364} y={34} label="desktop" size={13} /><Device kind="sensor" x={364} y={126} label="station" size={13} /><Note x={293} y={70} tone={tone.good}>tested</Note><Note x={293} y={158} tone={tone.bad}>not tested</Note>
    {line('M324 36H340', tone.good)}{line('M324 124H346', tone.bad, '4 3')}<Note x={60} y={112}>can move</Note>
  </>;
}

function SameDigestJobs() {
  const y = 22;
  return <>
    {[['build', 8], ['test', 146], ['publish', 284]].map(([name, x], index) => <g key={name}><Head x={x + 54} y={16} anchor="middle">{name}</Head><rect x={x} y={y} width="108" height="60" rx="6" fill={tone.sealed} fillOpacity=".07" stroke={tone.idle} strokeWidth="1.6" /><Cell x={x + 26} y={y + 15} w={56} h={30} tone={tone.good} strong mono>a1</Cell>{index < 2 && <Arrow x1={x + 112} y1={y + 30} x2={x + 134} y2={y + 30} color={tone.good} />}</g>)}
    <Verdict x={254} y={82} r={9} ok /><Rule y={104} />
    <Note x={8} y={139} anchor="start" tone={c.ink}>built again before publishing</Note><Arrow x1={208} y1={134} x2={248} y2={134} color={tone.bad} dashed="5 4" /><Cell x={256} y={118} w={56} h={32} tone={tone.bad} strong mono>d4</Cell><Note x={322} y={139} anchor="start" tone={tone.bad}>untested</Note>
  </>;
}

function PromoteSame() {
  const place = (x, name, address, colour) => <g><Head x={x + 66} y={18} anchor="middle">{name}</Head><Cell x={x + 32} y={30} w={68} h={42} tone={tone.good} strong size={16}>B</Cell><Page x={x} y={90} w={132} h={58} tone={colour} title="Settings" lines={[address]} /><path d={`M${x + 66} 88V74`} stroke={colour} strokeWidth="2" /></g>;
  return <>{place(8, 'Staging', 'ingest-staging', tone.limit)}{place(260, 'Production', 'ingest', tone.limit)}<Arrow x1={114} y1={51} x2={286} y2={51} color={tone.good} width={3} /><Note x={200} y={42} tone={tone.good}>the same file</Note><Note x={200} y={122}>different</Note></>;
}

function ApprovalNamesDigest() {
  return <>
    <Page x={8} y={12} w={122} h={114} tone={tone.good} title="Approval" lines={['digest A', 'for production', 'by R. Lind', 'rules, version 4']} />
    <path d="M286 8V140" stroke={tone.sealed} strokeWidth="5" /><path d="M286 26V56" stroke={c.plot} strokeWidth="8" />
    {[[40, 'A', true], [108, 'B', false]].map(([y, name, ok]) => <g key={name}><Cell x={158} y={y - 18} w={44} h={36} tone={ok ? tone.good : tone.bad} strong size={16}>{name}</Cell><Note x={180} y={y + 34} tone={c.ink}>1.5.0</Note>{ok ? <Arrow x1={206} y1={y} x2={330} y2={y} color={tone.good} width={2.8} /> : <path d={`M206 ${y}H266`} stroke={tone.bad} strokeWidth="2.2" strokeDasharray="5 4" />}</g>)}
    <Cross x={274} y={108} /><Device kind="cloud" x={360} y={40} label="production" size={13} /><Lines x={300} y={104} anchor="start" lines={['same version,', 'other file']} tone={tone.bad} />
  </>;
}

function OneAtATime() {
  const x = minute => 80 + (minute - 8) * 19;
  const bar = (y, name, start, colour) => <Cell x={x(start)} y={y} w={114} h={24} tone={colour} strong>{name}</Cell>;
  return <>
    <Head y={16}>No rule</Head>{bar(26, 'version 42', 10, tone.sealed)}{bar(54, 'version 41', 12, tone.limit)}<rect x={x(12)} y="22" width={x(16) - x(12)} height="60" fill={tone.bad} fillOpacity=".2" /><Note x={x(18) + 8} y={71} anchor="start" tone={tone.bad}>both at once</Note><Rule y={92} />
    <Head y={112}>One at a time</Head>{bar(122, 'version 42', 10, tone.sealed)}{bar(150, 'version 41', 16, tone.limit)}<path d={`M${x(12)} 162H${x(16)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="3 4" /><Note x={x(12) - 6} y={167} anchor="end">waits</Note>
    <path d={`M${x(8)} 188H${x(24)}`} stroke={c.axis} strokeWidth="1.8" />{[10, 16, 22].map(minute => <g key={minute}><path d={`M${x(minute)} 183v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(minute)} y={208} mono>{minute}</Note></g>)}<Note x={x(13)} y={208}>minutes</Note>
    <Note x={200} y={232} tone={tone.bad}>At the end the older version 41 is running.</Note>
  </>;
}

function PlanPage() {
  return <>
    <Head y={18}>What exists</Head><Device kind="server" x={34} y={52} label="ingest" size={13} /><Device kind="database" x={104} y={52} label="queue" size={13} tone={tone.open} /><Note x={104} y={104} tone={c.ink}>412 readings</Note>
    <Arrow x1={140} y1={56} x2={166} y2={56} /><Page x={172} y={10} w={220} h={106} tone={tone.limit} title="Plan"><Tick x={188} y={46} size={5} /><Note x={202} y={51} anchor="start" tone={c.ink} halo="none">ingest: no change</Note><Cross x={188} y={74} size={5} /><Note x={202} y={79} anchor="start" tone={tone.bad} halo="none">queue: remove</Note><Note x={188} y={104} tone={tone.good} halo="none">+</Note><Note x={202} y={104} anchor="start" tone={tone.good} halo="none">queue: create, empty</Note></Page>
    <Note x={200} y={144} tone={tone.bad}>Carried out like this, the 412 readings are gone.</Note>
  </>;
}

function SettingsChange() {
  const row = (y, version, every, count) => <g><Cell x={8} y={y} w={54} h={30} tone={tone.good} strong>B</Cell><Page x={72} y={y - 6} w={88} h={42} tone={tone.limit} lines={[every]} /><path d={`M170 ${y + 15}H386`} stroke={c.axis} strokeWidth="1.8" />{Array.from({ length: count }, (_, index) => <circle key={index} cx={178 + index * 200 / count} cy={y + 15} r="5.5" fill={tone.open} />)}<Note x={114} y={y + 54} tone={c.ink}>{version}</Note><Note x={278} y={y + 44}>{count} readings in 5 minutes</Note></g>;
  return <>{row(14, 'settings 12', 'every 60 s', 5)}<Rule y={80} />{row(98, 'settings 13', 'every 30 s', 10)}<Note x={35} y={62} tone={c.ink}>image</Note><Note x={35} y={146} tone={c.ink}>image</Note></>;
}

function KeyForOneJob() {
  return <>
    <Head y={18}>Check of a proposal</Head><Device kind="server" x={36} y={52} tone={tone.idle} /><path d="M62 52H282" stroke={tone.idle} strokeWidth="2" strokeDasharray="4 4" /><Verdict x={292} y={52} ok={false} /><Note x={172} y={43}>has no key</Note><Rule y={86} />
    <Head y={108}>Production job</Head><Device kind="server" x={36} y={146} /><Device kind="database" x={150} y={198} tone={tone.key} /><Padlock x={150} y={196} s={0.9} tone={tone.key} /><Note x={150} y={234} tone={c.ink}>secret store</Note>
    <path d="M44 172V200H128" fill="none" stroke={tone.sealed} strokeWidth="2" /><Lines x={8} y={218} anchor="start" lines={['who I am']} /><Arrow x1={150} y1={172} x2={150} y2={156} color={tone.key} /><KeyShape x={150} y={134} s={1.1} /><Note x={206} y={132} anchor="start" tone={tone.key}>10 minutes</Note>
    <Arrow x1={62} y1={146} x2={298} y2={146} color={tone.good} width={2.8} />
    <rect x="304" y="28" width="6" height="136" fill={tone.sealed} /><Device kind="cloud" x={352} y={96} label="ingest," sub="production" size={13} />
  </>;
}

function ThreeRollouts() {
  const cells = (x, y, count) => Array.from({ length: 5 }, (_, index) => <rect key={index} x={x + index * 21} y={y} width="17" height="17" rx="2" fill={index < count ? tone.good : tone.idle} fillOpacity={index < count ? 0.55 : 0.1} stroke={index < count ? tone.good : tone.idle} strokeWidth="1.6" />);
  return <>
    <Head x={62} y={18} anchor="middle">rolling</Head>{[1, 3, 5].map((count, index) => <g key={count}>{cells(10, 32 + index * 32, count)}{index < 2 && <Arrow x1={62} y1={51 + index * 32} x2={62} y2={62 + index * 32} />}</g>)}<Note x={62} y={142}>one by one</Note>
    <Divider x={130} y2={150} /><Head x={200} y={18} anchor="middle">blue-green</Head><Note x={200} y={42}>all requests</Note>{cells(148, 78, 0)}{cells(148, 108, 5)}<Arrow x1={136} y1={48} x2={136} y2={116} color={tone.good} dashed="4 3" /><Note x={200} y={66}>old set</Note><Note x={200} y={142}>new set, at once</Note>
    <Divider x={270} y2={150} /><Head x={336} y={18} anchor="middle">canary</Head><Arrow x1={320} y1={34} x2={320} y2={70} color={tone.idle} width={5} /><Arrow x1={376} y1={34} x2={376} y2={70} color={tone.good} width={1.6} /><Note x={302} y={54} anchor="end">90</Note><Note x={366} y={54} anchor="end" tone={tone.good}>10</Note>{cells(284, 78, 0)}<rect x="368" y="78" width="17" height="17" rx="2" fill={tone.good} fillOpacity=".55" stroke={tone.good} strokeWidth="1.6" /><Note x={336} y={142}>few requests first</Note>
  </>;
}

function MixedRate() {
  const y = rate => 156 - rate * 16;
  const x = share => 44 + share * 3.4;
  return <>
    <path d={`M${x(0)} ${y(9)}V${y(0)}H${x(100)}`} fill="none" stroke={c.axis} strokeWidth="1.8" />{[0, 2, 4, 6, 8].map(rate => <Note key={rate} x={x(0) - 6} y={y(rate) + 5} anchor="end" mono>{rate}</Note>)}
    <rect x={x(0)} y={y(0.5)} width={306} height={8} fill={tone.sealed} fillOpacity=".5" stroke={tone.sealed} /><rect x={x(90)} y={y(8)} width={34} height={128} fill={tone.bad} fillOpacity=".4" stroke={tone.bad} strokeWidth="1.8" />
    <path d={`M${x(0)} ${y(1.25)}H${x(100)}`} stroke={c.ink} strokeWidth="2.2" strokeDasharray="6 4" /><path d={`M${x(0)} ${y(2)}H${x(100)}`} stroke={tone.limit} strokeWidth="2" /><path d={`M${x(88)} ${y(3)}H${x(100) + 4}`} stroke={tone.limit} strokeWidth="2.6" />
    <Note x={x(2)} y={y(2) - 7} anchor="start" tone={tone.limit}>limit for all: 2%</Note><Note x={x(87)} y={y(3) + 4} anchor="end" tone={tone.limit}>limit for new: 3%</Note><Note x={x(89)} y={y(7) + 2} anchor="end" tone={tone.bad}>new version: 8%</Note>
    <Note x={x(45)} y={174}>90 of 100 requests, old</Note><Note x={x(95)} y={174} tone={tone.bad}>10</Note><Note x={8} y={12} anchor="start">errors in %</Note><Note x={x(50)} y={196} tone={c.ink}>all together, dashed: 1.25%</Note>
  </>;
}

function ReadBack() {
  const row = (y, title, lines, asks, ok, note) => <g><Head y={y}>{title}</Head><Page x={8} y={y + 10} w={131} h={48} tone={ok ? tone.good : tone.limit} lines={lines} mono /><Cell x={184} y={y + 14} w={92} h={38} tone={tone.sealed}>old version</Cell><Arrow x1={143} y1={y + 33} x2={180} y2={y + 33} color={ok ? tone.good : tone.bad} dashed={ok ? undefined : '5 4'} /><Note x={230} y={y + 70}>{asks}</Note><Verdict x={300} y={y + 33} ok={ok} /><Lines x={320} y={y + (note.length > 1 ? 30 : 38)} anchor="start" lines={note} tone={ok ? tone.good : tone.bad} /></g>;
  return <>{row(18, 'A field was added', ['level: 1.25', 'rain: 2'], 'looks for “level”', true, ['rollback'])}<Rule y={102} />{row(124, 'The field was replaced', ['level_mm: 1250'], 'looks for “level”', false, ['no', 'rollback'])}</>;
}

function Drift() {
  return <>
    <Head x={64} y={18} anchor="middle">Record</Head><Page x={8} y={26} w={112} h={70} strong title="Approved" lines={['run image B']} /><Note x={64} y={118} tone={c.ink}>desired state</Note>
    <Head x={336} y={18} anchor="middle">Station</Head><Device kind="sensor" x={300} y={62} /><Cell x={328} y={40} w={56} h={40} tone={tone.bad} strong size={16}>A</Cell><Note x={336} y={118} tone={c.ink}>observed state</Note>
    <Device kind="gateway" x={200} y={56} label="controller" size={13} /><Arrow x1={174} y1={50} x2={126} y2={50} color={tone.sealed} /><Arrow x1={226} y1={50} x2={274} y2={50} color={tone.sealed} /><Note x={200} y={24}>compares</Note><Label x={200} y={120} size={14} tone={tone.bad}>B is not A: drift</Label>
  </>;
}

function ThreeQuestions() {
  return <>
    <Page x={8} y={20} w={84} h={56} tone={tone.good} title="Record" lines={['image B']} /><Arrow x1={96} y1={48} x2={128} y2={48} /><Device kind="gateway" x={158} y={48} /><Arrow x1={186} y1={48} x2={216} y2={48} color={tone.sealed} /><Device kind="sensor" x={240} y={50} /><Cell x={254} y={34} w={34} h={30} tone={tone.good} strong>B</Cell><Arrow x1={294} y1={48} x2={330} y2={48} color={tone.open} /><Device kind="database" x={360} y={48} />
    <Note x={158} y={90} tone={c.ink}>controller</Note><Note x={250} y={90} tone={c.ink}>station</Note><Note x={360} y={90} tone={c.ink}>ingest</Note>
    {[[50, 1, ['in the', 'record?']], [250, 2, ['really', 'running?']], [360, 3, ['readings', 'arriving?']]].map(([x, number, lines]) => <g key={number}><Disc x={x} y={114} tone={tone.limit} strong>{number}</Disc><Lines x={x} y={146} lines={lines} tone={tone.limit} /></g>)}
  </>;
}

function TwoWaysBack() {
  const block = (x, y, w, name, colour) => <Cell x={x} y={y} w={w} h={30} tone={colour} strong>{name}</Cell>;
  return <>
    <Head y={18}>Changed by hand</Head>{block(8, 32, 120, 'B', tone.sealed)}{block(128, 32, 90, 'A', tone.good)}{block(218, 32, 174, 'B again', tone.bad)}<Note x={128} y={82} tone={c.ink}>by hand</Note><Note x={218} y={82} anchor="start" tone={tone.bad}>the controller checks</Note><path d="M128 28V68M218 28V68" stroke={c.ink} strokeWidth="2" /><Rule y={96} />
    <Head y={118}>Changed in the record</Head>{block(8, 132, 120, 'B', tone.sealed)}{block(218, 132, 174, 'A stays', tone.good)}<Cell x={128} y={132} w={90} h={30} tone={tone.sealed} strong>B</Cell><Note x={128} y={182} tone={c.ink}>approved</Note><Note x={218} y={182} anchor="start" tone={tone.good}>the controller checks</Note><path d="M128 128V168M218 128V168" stroke={c.ink} strokeWidth="2" />
  </>;
}

export default {
  'version-and-digest': [184, VersionAndDigest],
  'release-artifacts': [154, DurableHandoff],
  'two-builds': [148, TwoBuilds],
  'two-stage-image': [184, TwoStageImage],
  'container-pipeline': [178, IndexAndVariants],
  'same-digest-jobs': [160, SameDigestJobs],
  'environment-promotion': [158, PromoteSame],
  'approval-names-digest': [152, ApprovalNamesDigest],
  'one-at-a-time': [240, OneAtATime],
  'plan-page': [154, PlanPage],
  'settings-change': [162, SettingsChange],
  'configuration-and-secrets': [242, KeyForOneJob],
  'three-rollouts': [154, ThreeRollouts],
  'mixed-rate': [204, MixedRate],
  'deployment-recovery': [204, ReadBack],
  'drift-found': [130, Drift],
  'gitops-reconciliation': [170, ThreeQuestions],
  'two-ways-back': [192, TwoWaysBack],
};
