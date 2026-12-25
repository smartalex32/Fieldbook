import React from 'react';
import { Arrow, c, Device, Label } from '../../../components/lab/SystemFigure.jsx';
import { Brace, Cell, Disc, Divider, Head, KeyShape, Lines, Note, Page, Person, Rule, tone, Verdict } from '../../../components/lab/SecurityFigure.jsx';

const link = (d, colour = tone.idle, dash) => <path d={d} fill="none" stroke={colour} strokeWidth="2.2" strokeDasharray={dash} />;

function InstallAndRelease() {
  const x = day => 110 + day * 56;
  return <>
    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, index) => <Note key={day} x={x(index) + 28} y={20} tone={c.ink}>{day}</Note>)}
    <Note x={8} y={49} anchor="start" tone={c.ink}>installed</Note><Cell x={x(0)} y={32} w={280} tone={tone.sealed} strong>new version</Cell>
    <Note x={8} y={87} anchor="start" tone={c.ink}>switched on</Note><Cell x={x(0)} y={70} w={112} tone={tone.idle} dash="4 3">off</Cell><Cell x={x(2)} y={70} w={168} tone={tone.good} strong>on</Cell>
    <Note x={8} y={125} anchor="start" tone={c.ink}>users see</Note><Cell x={x(0)} y={108} w={112} tone={tone.open}>old behaviour</Cell><Cell x={x(2)} y={108} w={168} tone={tone.good}>new behaviour</Cell>
    <Note x={x(0)} y={156} anchor="start" tone={tone.sealed}>deployment</Note><Note x={x(2)} y={156} anchor="start" tone={tone.good}>release</Note>
  </>;
}

function FeedbackLoop() {
  return <>
    <Head x={8} y={18}>Operator notices</Head><Page x={8} y={26} w={124} h={74} tone={tone.bad} title="Dashboard" lines={['08:00   1.25 m', '08:00   1.25 m']} />
    <Head x={256} y={18}>Team adds a test</Head><Page x={256} y={26} w={136} h={74} tone={tone.limit} title="New test" lines={['older than 2 min?', 'then fail']} />
    <Head x={256} y={148}>Next version</Head><Cell x={256} y={158} w={94} h={32} tone={tone.good} strong>all tests</Cell><Verdict x={372} y={174} ok />
    <Head x={8} y={148}>Station sends</Head><Page x={8} y={156} w={124} h={60} tone={tone.good} lines={['08:31   1.26 m', '08:32   1.26 m']} />
    <Arrow x1={140} y1={62} x2={248} y2={62} /><Arrow x1={372} y1={106} x2={372} y2={152} /><Arrow x1={248} y1={182} x2={140} y2={182} /><Arrow x1={30} y1={128} x2={30} y2={106} />
    <Note x={194} y={52}>what is wrong</Note><Note x={194} y={172}>installed</Note>
  </>;
}

function TwoAuthorities() {
  return <>
    <Head y={18}>Anyone’s proposal</Head><Page x={8} y={28} w={78} h={44} tone={tone.open} lines={['change']} /><Arrow x1={92} y1={50} x2={136} y2={50} color={tone.open} />
    <Device kind="server" x={166} y={48} label="check runner" size={13} /><Arrow x1={194} y1={48} x2={238} y2={48} color={tone.good} /><Verdict x={256} y={48} ok /><Note x={274} y={53} anchor="start" tone={c.ink}>result, no key</Note>
    <Rule y={100} />
    <Head y={122}>After the approval</Head><Page x={8} y={132} w={84} h={44} tone={tone.good} lines={['approved']} /><Arrow x1={97} y1={154} x2={136} y2={154} color={tone.good} />
    <Device kind="server" x={166} y={152} label="release runner" size={13} /><KeyShape x={214} y={140} s={0.9} /><Arrow x1={194} y1={156} x2={302} y2={156} color={tone.key} width={2.8} /><Device kind="cloud" x={336} y={152} label="production" size={13} />
  </>;
}

function CommitsAndNames() {
  return <>
    {link('M62 74H172M196 74H296M58 84L118 132M142 132H172L290 84')}
    <Disc x={50} y={74} r={14} strong>A</Disc><Disc x={184} y={74} r={14} strong>C</Disc><Disc x={304} y={74} r={16} tone={tone.good} strong>M</Disc><Disc x={130} y={134} r={14} tone={tone.open} strong>B</Disc>
    <Cell x={148} y={12} w={72} h={26} tone={tone.idle} dash="4 3">default</Cell><path d="M184 40V56" stroke={tone.idle} strokeWidth="1.8" strokeDasharray="4 3" />
    <Cell x={268} y={12} w={72} h={26} tone={tone.limit} strong>default</Cell><path d="M304 40V54" stroke={tone.limit} strokeWidth="2" /><Arrow x1={224} y1={25} x2={262} y2={25} color={tone.limit} />
    <Cell x={98} y={164} w={64} h={26} tone={tone.limit} strong>topic</Cell><path d="M130 150V162" stroke={tone.limit} strokeWidth="2" />
    <Note x={326} y={79} anchor="start" tone={tone.good}>merge</Note><Note x={176} y={180} anchor="start">a name points to one commit</Note>
  </>;
}

function CombinedReading() {
  const row = (y, title, sender, value, result, ok) => <g>
    <Head y={y}>{title}</Head><Cell x={8} y={y + 10} w={92} h={46} tone={tone.sealed}>{sender}</Cell><Arrow x1={104} y1={y + 33} x2={172} y2={y + 33} color={tone.open} /><Note x={138} y={y + 25} tone={c.ink}>{value}</Note>
    <Cell x={176} y={y + 10} w={92} h={46} tone={tone.sealed}>B: ÷ 100</Cell><Arrow x1={272} y1={y + 33} x2={300} y2={y + 33} color={ok ? tone.good : tone.bad} /><Label x={334} y={y + 38} size={14} tone={ok ? tone.good : tone.bad}>{result}</Label><Verdict x={382} y={y + 33} r={9} ok={ok} /></g>;
  return <>{row(18, 'The branch alone', 'A: in cm', '125', '1.25 m', true)}<Rule y={90} />{row(112, 'Combined with commit C', 'C: in m', '1.25', '0.0125', false)}</>;
}

function ProtectedBranch() {
  return <>
    <path d="M300 14V150" stroke={tone.sealed} strokeWidth="5" /><Note x={356} y={86} tone={c.ink}>default</Note><Note x={356} y={103} tone={c.ink}>branch</Note>
    <Disc x={24} y={50} tone={tone.open}>B</Disc><Arrow x1={40} y1={50} x2={78} y2={50} color={tone.open} /><Person x={102} y={50} label="second person" /><Arrow x1={126} y1={50} x2={176} y2={50} color={tone.good} />
    <Page x={182} y={26} w={64} h={46} tone={tone.good} lines={['1.25 m']}><Verdict x={246} y={66} r={9} ok /></Page>
    <path d="M300 34V66" stroke={c.plot} strokeWidth="8" /><Arrow x1={258} y1={50} x2={338} y2={50} color={tone.good} width={2.8} /><Disc x={356} y={50} r={13} tone={tone.good} strong>M</Disc>
    <Note x={214} y={92}>the check</Note>
    <Disc x={24} y={128} tone={tone.open}>X</Disc><path d="M40 128H276" stroke={tone.bad} strokeWidth="2" strokeDasharray="5 4" /><Verdict x={286} y={128} ok={false} /><Note x={150} y={148} tone={tone.bad}>straight in: refused</Note>
  </>;
}

function SmallBatches() {
  const x = index => 24 + index * 30;
  return <>
    <Head y={18}>One change at a time</Head>{link('M24 44H354', c.axis)}
    {Array.from({ length: 12 }, (_, index) => <g key={index}><circle cx={x(index)} cy="44" r="7" fill={index === 7 ? tone.bad : tone.sealed} /><Verdict x={x(index)} y={70} r={8} ok={index !== 7} /></g>)}
    <Note x={x(7)} y={98} tone={tone.bad}>1 suspect</Note><Rule y={112} />
    <Head y={134}>Twelve changes together</Head>{link('M24 160H354', c.axis)}{Array.from({ length: 12 }, (_, index) => <circle key={index} cx={x(index)} cy="160" r="7" fill={tone.bad} />)}
    <Verdict x={378} y={160} ok={false} /><Brace x1={16} x2={362} y={174} tone={tone.bad} /><Note x={189} y={200} tone={tone.bad}>12 suspects</Note>
  </>;
}

function WhoStarts() {
  const row = (y, title, middle, note, colour) => <g><Head y={y}>{title}</Head><Page x={8} y={y + 10} w={92} h={44} tone={tone.good} lines={['ready']}><Verdict x={80} y={y + 32} r={8} ok /></Page><Arrow x1={106} y1={y + 32} x2={166} y2={y + 32} color={colour} />{middle}<Arrow x1={226} y1={y + 32} x2={300} y2={y + 32} color={tone.good} /><Device kind="server" x={332} y={y + 32} /><Note x={196} y={y + 72} tone={c.ink}>{note}</Note><Note x={332} y={y + 72} tone={c.ink}>production</Note></g>;
  return <>
    {row(18, 'Continuous delivery', <Person x={196} y={52} tone={tone.limit} />, 'a person decides when', tone.limit)}<Rule y={102} />
    {row(124, 'Continuous deployment', <Verdict x={196} y={156} ok r={14} />, 'passed, so it goes', tone.good)}
  </>;
}

function ThreeEnvironments() {
  const people = { test: 0, staging: 1, production: 3 };
  return <>{[[67, 'test', 'version 8', 'nobody'], [200, 'staging', 'version 7', 'the team tries it'], [333, 'production', 'version 6', 'real users']].map(([x, name, version, who], index) => <g key={name}>
    <Head x={x} y={20} anchor="middle">{name}</Head><Device kind="server" x={x} y={52} tone={index === 2 ? tone.good : tone.sealed} /><Cell x={x - 44} y={80} w={88} tone={index === 2 ? tone.good : tone.sealed}>{version}</Cell>
    {Array.from({ length: people[name] }, (_, person) => <Person key={person} x={x + (person - (people[name] - 1) / 2) * 30} y={132} tone={tone.open} />)}<Note x={x} y={168} tone={c.ink}>{who}</Note>
    {index < 2 && <Arrow x1={x + 40} y1={52} x2={x + 92} y2={52} color={tone.idle} />}</g>)}</>;
}

const minutes = { Build: [0, 4], Style: [0, 8], Unit: [4, 5], Integration: [4, 11], Package: [11, 14] };

function JobGraph() {
  const x = time => 24 + time * 25.4;
  const row = { Build: 14, Integration: 58, Unit: 102, Style: 142, Package: 102 };
  const longest = new Set(['Build', 'Integration', 'Package']);
  return <>
    {[0, 4, 8, 11, 14].map(time => <g key={time}><path d={`M${x(time)} 8V182`} stroke={c.grid} strokeWidth="1.4" /><Note x={x(time)} y={198} mono>{time}</Note></g>)}<Note x={200} y={216}>minutes</Note>
    {link(`M${x(4)} 28H${x(4) + 12}V36`, tone.limit)}<Arrow x1={x(4) + 12} y1={36} x2={x(4) + 12} y2={55} color={tone.limit} />{link(`M${x(4)} 44L${x(4) - 14} 58V117H${x(4) - 12}`)}<Arrow x1={x(4) - 14} y1={117} x2={x(4) - 2} y2={117} color={tone.idle} /><Arrow x1={x(5) + 48} y1={117} x2={x(11) - 3} y2={117} color={tone.idle} />{link(`M${x(11)} 73H${x(11) + 14}V80`, tone.limit)}<Arrow x1={x(11) + 14} y1={80} x2={x(11) + 14} y2={99} color={tone.limit} />{link(`M${x(8)} 157H${x(11) + 34}V150`)}<Arrow x1={x(11) + 34} y1={150} x2={x(11) + 34} y2={135} color={tone.idle} />
    {Object.entries(minutes).map(([job, [start, end]]) => <Cell key={job} x={x(start)} y={row[job]} w={(end - start) * 25.4} h={30} tone={longest.has(job) ? tone.limit : tone.sealed} strong={longest.has(job)}>{job === 'Unit' ? '' : `${job} ${end - start}`}</Cell>)}
    <Note x={x(5) + 6} y={122} anchor="start" tone={c.ink}>Unit 1</Note><Note x={x(4) + 24} y={34} anchor="start" tone={tone.limit}>longest chain: 4 + 7 + 3 = 14</Note>
  </>;
}

function RunnerQueue() {
  const x = time => 90 + (time - 4) * 36;
  const axis = y => [4, 5, 11, 12].map(time => <g key={time}><path d={`M${x(time)} ${y - 6}V${y}`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(time)} y={y + 14} mono>{time}</Note></g>);
  return <>
    <Head y={18}>One runner free</Head><Note x={8} y={48} anchor="start" tone={c.ink}>runner 1</Note><Cell x={x(4)} y={30} w={36} h={28} tone={tone.sealed}>Unit</Cell><Cell x={x(5)} y={30} w={252} h={28} tone={tone.sealed}>Integration</Cell>{axis(66)}
    <path d={`M${x(4)} 90H${x(5)}`} stroke={tone.limit} strokeWidth="4" /><Note x={x(5) + 8} y={95} anchor="start" tone={tone.limit}>Integration was ready at 4 and waited</Note><Rule y={108} />
    <Head y={130}>Two runners free</Head><Note x={8} y={160} anchor="start" tone={c.ink}>runner 1</Note><Cell x={x(4)} y={142} w={36} h={28} tone={tone.sealed}>Unit</Cell><Note x={8} y={194} anchor="start" tone={c.ink}>runner 2</Note><Cell x={x(4)} y={176} w={252} h={28} tone={tone.sealed}>Integration</Cell>{axis(212)}
    <Note x={200} y={244}>minutes since the pipeline started</Note>
  </>;
}

function RejoinFirst() {
  const x = time => 16 + time * 20;
  const job = (name, start, end, y) => <Cell key={name + y} x={x(start)} y={y} w={(end - start) * 20} h={26} tone={name === 'Package' ? tone.good : tone.sealed}>{end - start > 1 ? name : ''}</Cell>;
  return <>
    <Head y={18}>All branches must finish first</Head>{job('Build', 0, 4, 28)}{job('Style', 0, 8, 58)}{job('Integration', 8, 15, 28)}{job('Unit', 8, 9, 58)}{job('Package', 15, 18, 28)}
    <path d={`M${x(8)} 22V90`} stroke={tone.limit} strokeWidth="3" /><Note x={x(9) + 6} y={76} anchor="start">Unit</Note><Label x={x(18)} y={76} anchor="end" size={14}>18 min</Label><Rule y={102} />
    <Head y={124}>Each job waits only for what it needs</Head>{job('Build', 0, 4, 134)}{job('Style', 0, 8, 164)}{job('Integration', 4, 11, 134)}{job('Unit', 4, 5, 194)}{job('Package', 11, 14, 134)}
    <Note x={x(5) + 6} y={212} anchor="start">Unit</Note><Label x={x(14)} y={182} anchor="end" size={14}>14 min</Label>
  </>;
}

function DependencyTree() {
  return <>
    <Cell x={8} y={10} w={92} h={30} tone={tone.sealed} strong>station</Cell>{link('M54 40V66H70')}<Cell x={74} y={52} w={106} h={30}>adapter 1.8</Cell>{link('M126 82V108H142')}<Cell x={146} y={94} w={128} h={30} tone={tone.open} strong>encoder-lib 2.3</Cell>
    <Note x={188} y={72} anchor="start">direct</Note><Note x={210} y={142}>transitive</Note>
    <Page x={286} y={10} w={106} h={66} tone={tone.good} title="Lockfile" lines={['adapter 1.8', 'encoder 2.3']} />{link('M234 92V60H282', tone.good, '4 4')}
    <Note x={8} y={170} anchor="start" tone={c.ink}>versions:</Note>{['2.2', '2.3', '2.4', '2.5'].map((version, index) => <Cell key={version} x={74 + index * 58} y={154} w={52} tone={index === 1 ? tone.good : index === 2 ? tone.limit : tone.idle} strong={index === 1} dash={index === 0 || index === 3 ? '4 3' : undefined}>{version}</Cell>)}<Note x={310} y={171} anchor="start" tone={tone.good}>chosen: 2.3</Note><Brace x1={132} x2={242} y={184} tone={tone.good} /><Note x={187} y={208} tone={tone.good}>allowed</Note>
  </>;
}

function FourStores() {
  return <>
    <Head x={52} y={18} anchor="middle">mirror</Head>{[0, 1, 2, 3].map(index => <Cell key={index} x={14 + (index % 2) * 40} y={28 + Math.floor(index / 2) * 26} w={36} h={22} tone={tone.good} />)}<Lines x={52} y={98} lines={['approved', 'packages']} tone={c.ink} />
    <Arrow x1={94} y1={52} x2={144} y2={52} /><Device kind="chip" x={172} y={52} /><Note x={172} y={98} tone={c.ink}>build job</Note>
    <Arrow x1={200} y1={52} x2={230} y2={52} color={tone.good} /><Page x={234} y={30} w={56} h={44} tone={tone.sealed} lines={['file']} /><Head x={262} y={18} anchor="middle">artifact</Head><Lines x={262} y={98} lines={['result of', 'the job']} tone={c.ink} />
    <Arrow x1={296} y1={52} x2={326} y2={52} color={tone.good} /><Device kind="database" x={354} y={50} tone={tone.good} /><Head x={354} y={18} anchor="middle">registry</Head><Lines x={354} y={98} lines={['published', 'versions']} tone={c.ink} />
    <rect x="126" y="140" width="92" height="40" rx="4" fill={c.plot} stroke={tone.idle} strokeWidth="1.8" strokeDasharray="5 4" /><Note x={172} y={165} tone={c.ink}>cache</Note><path d="M52 122V160H122" fill="none" stroke={tone.idle} strokeWidth="1.8" strokeDasharray="4 4" /><Arrow x1={172} y1={136} x2={172} y2={106} color={tone.idle} dashed="4 4" />
    <Lines x={228} y={158} anchor="start" lines={['copies that save time', 'and may disappear']} />
  </>;
}

function ColdBuild() {
  const side = (x, title, left, ok) => <g><Head x={x} y={18}>{title}</Head><Page x={x} y={30} w={78} h={62} tone={tone.sealed} title="List" lines={['adapter 1.8']} /><Cell x={x + 88} y={38} w={90} h={46} tone={left ? tone.limit : tone.idle} dash={left ? undefined : '4 3'}>{left ? 'encoder 2.3' : 'empty'}</Cell><Note x={x + 133} y={104} tone={c.ink}>{left ? 'left over' : 'clean'}</Note><Verdict x={x + 88} y={132} ok={ok} r={13} /></g>;
  return <>{side(8, 'Used yesterday', true, true)}<Divider x={200} y2={150} />{side(214, 'Fresh computer', false, false)}<Note x={96} y={168} tone={tone.good}>builds, by luck</Note><Note x={302} y={168} tone={tone.bad}>shows what is missing</Note></>;
}

function TestReach() {
  const parts = [['convert', 8], ['encode', 108], ['ingest', 208], ['dashboard', 308]];
  return <>
    <Note x={50} y={18} tone={c.ink}>125 cm</Note><path d="M50 24V34" stroke={tone.open} strokeWidth="2" />
    {parts.map(([name, x], index) => <g key={name}><Cell x={x} y={38} w={84} h={36} tone={tone.sealed} strong>{name}</Cell>{index < 3 && <Arrow x1={x + 86} y1={56} x2={x + 98} y2={56} color={tone.open} />}</g>)}
    <Brace x1={8} x2={92} y={86} tone={tone.good} /><Note x={8} y={112} anchor="start" tone={tone.good}>unit test: 1 s</Note><Brace x1={108} x2={292} y={86} tone={tone.key} /><Note x={200} y={112} tone={tone.key}>contract test: 10 s</Note>
    <Brace x1={8} x2={392} y={126} tone={tone.limit} /><Note x={200} y={152} tone={tone.limit}>end-to-end test: 120 s</Note>
  </>;
}

function ReportAndExit() {
  return <>
    <Page x={8} y={12} w={150} h={96} title="Test report" lines={['12 passed', '0 failed', '1 skipped']} mono /><Note x={83} y={130} tone={tone.limit}>skipped is not passed</Note><Divider x={184} y2={136} />
    <Head x={204} y={26}>One commit, four attempts</Head>{[false, false, false, true].map((ok, index) => <g key={index}><Verdict x={222 + index * 44} y={58} ok={ok} r={14} /><Note x={222 + index * 44} y={90} mono>{index + 1}</Note></g>)}<Note x={204} y={130} anchor="start" tone={tone.bad}>flaky: find out why</Note>
  </>;
}

function StoredAndRefused() {
  return <>
    <Page x={8} y={10} w={116} h={56} tone={tone.open} lines={['08:02', '1.25 m']} /><Page x={8} y={92} w={116} h={56} tone={tone.open} lines={['no time', '1.26 m']} />
    <Arrow x1={130} y1={38} x2={176} y2={62} color={tone.good} /><path d="M130 120L172 100" stroke={tone.bad} strokeWidth="2.2" strokeDasharray="5 4" /><Device kind="gateway" x={202} y={78} label="ingest" size={13} />
    <Arrow x1={228} y1={64} x2={274} y2={50} color={tone.good} /><Head x={280} y={18}>Stored</Head>{['40', '41', '42'].map((id, index) => <Cell key={id} x={280} y={26 + index * 28} w={112} h={24} tone={tone.good} strong={index === 2} mono>{id}</Cell>)}
    <Verdict x={174} y={134} ok={false} /><Note x={194} y={139} anchor="start" tone={tone.bad}>refused: the time is missing</Note>
  </>;
}

export default {
  'install-and-release': [168, InstallAndRelease],
  'delivery-lifecycle': [226, FeedbackLoop],
  'two-authorities': [196, TwoAuthorities],
  'commits-and-names': [200, CommitsAndNames],
  'git-integration': [180, CombinedReading],
  'protected-branch': [160, ProtectedBranch],
  'small-batches': [210, SmallBatches],
  'continuous-practices': [206, WhoStarts],
  'three-environments': [178, ThreeEnvironments],
  'pipeline-graphs': [224, JobGraph],
  'runner-queue': [252, RunnerQueue],
  'rejoin-first': [226, RejoinFirst],
  'dependency-tree': [216, DependencyTree],
  'build-inputs': [190, FourStores],
  'cold-build': [178, ColdBuild],
  'test-evidence': [162, TestReach],
  'report-and-exit': [142, ReportAndExit],
  'one-stored-one-refused': [158, StoredAndRefused],
};
