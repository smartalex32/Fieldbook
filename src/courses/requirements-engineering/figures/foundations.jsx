import React from 'react';
import { Arrow, Cell, Clock, Curve, Dots, FigurePlot, Glass, Guide, Lines, Mark, Mast, Note, Page, Person, Route, Rule, Screen, Sentence, Span, Status, Tag, tone, c } from './parts.jsx';

function NeedToRule() {
  return <>
    <Person x={40} y={38} s={1.2} /><Mark x={74} y={28} anchor="start" color={tone.need} weight={700}>need: a person</Mark><Note x={74} y={48} anchor="start">Can I use this reading as current?</Note>
    <Arrow x1={40} y1={62} x2={40} y2={84} /><Screen x={12} y={90} w={140} h={84} state="Stale" /><Mark x={166} y={122} anchor="start" color={tone.work} weight={700}>system: the whole workspace</Mark><Note x={166} y={142} anchor="start">show a freshness label</Note>
    <Arrow x1={40} y1={178} x2={40} y2={200} /><Page x={12} y={206} w={140} h={48} title="classifier" lines={['> 120 s: Stale']} mono /><Mark x={166} y={226} anchor="start" color={tone.work} weight={700}>software: one component</Mark><Note x={166} y={246} anchor="start">decide the label from the age</Note>
  </>;
}

function FourKinds() {
  return <>
    <Mast x={42} y={78} /><Arrow x1={82} y1={72} x2={136} y2={72} color={tone.need} /><Screen x={142} y={36} w={150} h={90} time="10:02:11" state="Current" />
    <Mark x={12} y={20} anchor="start" color={tone.need}>interface</Mark><Note x={12} y={128} anchor="start">send the time taken</Note><Note x={12} y={145} anchor="start">with every reading</Note>
    <Mark x={217} y={20} color={tone.change}>constraint: keep the name North 07</Mark><Guide d="M168 25V44" color={tone.change} />
    <Clock x={322} y={62} /><Mark x={344} y={58} anchor="start" color={tone.limit}>quality</Mark><Note x={344} y={76} anchor="start">in 2 s</Note>
    <Mark x={217} y={150} color={tone.work}>functional</Mark><Note x={217} y={168}>show the station I select</Note>
  </>;
}

function ClocksDisagree() {
  return <>
    <Mast x={62} y={62} /><Clock x={62} y={124} r={18} turn={0} color={tone.proof} /><Mark x={62} y={164} mono>10:00:00</Mark><Note x={62} y={184}>station clock</Note>
    <Arrow x1={104} y1={62} x2={218} y2={62} color={tone.need} /><Mark x={161} y={50}>taken 10:00:00</Mark><Note x={161} y={84}>arrives at once</Note>
    <Screen x={232} y={22} w={150} h={78} time="age 130 s" state="Stale" color={tone.fault} /><Clock x={306} y={124} r={18} turn={0.35} color={tone.fault} /><Mark x={306} y={164} mono>10:02:10</Mark><Note x={306} y={184}>workspace clock, 130 s fast</Note>
    <Mark x={184} y={136} color={tone.limit}>assumed equal</Mark><Guide d="M88 124H278" color={tone.limit} />
  </>;
}

function KnowsAndDecides() {
  const people = [[0.84, 0.24, 'duty operator', 'end'], [0.62, 0.44, 'maintainer', 'middle'], [0.4, 0.64, 'analyst', 'middle'], [0.18, 0.88, 'release owner', 'start']];
  const x = value => 44 + value * 330;
  const y = value => 206 - value * 176;
  return <><path d="M44 18V206H384" fill="none" stroke={c.axis} strokeWidth="1.8" /><path d={`M${x(0.5)} 24V206M44 ${y(0.5)}H380`} stroke={c.line} />
    {people.map(([a, b, name]) => <g key={name}><Person x={x(a)} y={y(b)} color={name === 'duty operator' ? tone.need : tone.work} /><Mark x={x(a)} y={y(b) + 31}>{name}</Mark></g>)}
    <Note x={214} y={228}>first-hand knowledge of the shift →</Note><g transform="rotate(-90 26 112)"><Note x={26} y={116}>power to approve →</Note></g>
  </>;
}

function ThreeSources() {
  return <>
    <Mark x={68} y={20} color={tone.need}>told</Mark><Person x={68} y={58} /><Note x={68} y={92}>“Old rows look</Note><Note x={68} y={109}>current to me.”</Note>
    <Mark x={200} y={20} color={tone.change}>seen</Mark><Screen x={148} y={34} w={46} h={36} station="" value={null} /><Screen x={208} y={34} w={46} h={36} station="" value={null} /><Route points={[[172, 76], [172, 88], [230, 88], [230, 74]]} color={tone.change} /><Note x={200} y={109}>checks another screen</Note>
    <Mark x={334} y={20} color={tone.work}>on record</Mark><Page x={290} y={30} w={90} h={44} lines={['10:00:03', '10:06:41']} mono gap={16} /><Note x={334} y={92}>six-minute</Note><Note x={334} y={109}>gap in feed</Note>
    <path d="M68 122V136H334V122M200 116V136" fill="none" stroke={c.ink} strokeWidth="2" /><Arrow x1={200} y1={136} x2={200} y2={156} /><Page x={56} y={162} w={288} h={48} color={tone.proof} title="need to confirm with the operator" lines={['tell whether a reading is current']} />
  </>;
}

function RequestToNeed() {
  return <>
    <Person x={32} y={38} /><Sentence x={62} y={34} parts={['“Make the row ', ['flash', tone.limit], '.”']} /><Note x={62} y={54} anchor="start">what was asked for: one possible solution</Note>
    <Arrow x1={32} y1={62} x2={32} y2={88} /><Mark x={48} y={81} anchor="start" color={tone.change}>What were you trying to decide?</Mark>
    <Rule y={100} /><Sentence x={12} y={126} parts={['The operator needs to ', ['tell', tone.proof], ' whether the']} /><Sentence x={12} y={146} parts={['latest reading is ', ['current', tone.proof], ' at handover.']} /><Note x={12} y={168} anchor="start">what is needed: a decision, with no screen design in it</Note>
    <Rule y={182} /><Note x={12} y={204} anchor="start">ways to meet it</Note>{[['flash', 128], ['label', 212], ['show age', 296]].map(([name, x]) => <Cell key={name} x={x} y={188} w={76} h={26} color={tone.work} dash="4 3">{name}</Cell>)}
  </>;
}

function ThreeStretches() {
  const x = [12, 144, 276];
  return <>
    {[['normal', tone.proof], ['interrupted', tone.limit], ['recovered', tone.proof]].map(([name, color], index) => <Mark key={name} x={x[index] + 56} y={20} color={color} weight={700}>{name}</Mark>)}
    <Mast x={x[0] + 50} y={54} s={0.8} /><Mast x={x[1] + 50} y={54} s={0.8} silent color={tone.fault} /><Mark x={x[1] + 74} y={52} anchor="start" color={tone.fault}>silent</Mark><Mast x={x[2] + 50} y={54} s={0.8} />
    {[['4.2 °C', 'Current'], ['4.2 °C', 'Stale'], ['5.1 °C', 'Current']].map(([value, state], index) => <g key={index}><Arrow x1={x[index] + 50} y1={82} x2={x[index] + 50} y2={98} dashed={index === 1 ? '3 3' : undefined} /><Screen x={x[index]} y={102} w={112} h={80} value={value} state={state} /></g>)}
    <Person x={x[0] + 56} y={208} /><Note x={x[0] + 56} y={242}>operator uses it</Note><Person x={x[1] + 56} y={208} color={tone.work} /><Note x={x[1] + 56} y={242}>maintainer looks</Note><Person x={x[2] + 56} y={208} /><Note x={x[2] + 56} y={242}>operator resumes</Note>
  </>;
}

function UseCaseBranches() {
  return <>
    <Person x={26} y={38} /><Arrow x1={44} y1={38} x2={70} y2={38} /><Cell x={74} y={22} w={104} h={32}>select North 07</Cell><Arrow x1={180} y1={38} x2={208} y2={38} /><Cell x={212} y={22} w={86} h={32}>see reading</Cell><Arrow x1={300} y1={38} x2={322} y2={38} color={tone.proof} /><Tag x={360} y={38} is="Current" />
    <Route points={[[256, 56], [256, 92], [320, 92]]} color={tone.limit} /><Tag x={360} y={92} is="Stale" /><Note x={222} y={96} anchor="end">station has gone quiet</Note>
    <Route points={[[232, 56], [232, 138], [320, 138]]} color={c.muted} dash="4 3" /><Tag x={360} y={138} is="Unknown" /><Note x={220} y={142} anchor="end">reading has no usable time</Note>
  </>;
}

function StoryAndExample() {
  return <>
    <Sentence x={12} y={26} parts={['As the ', ['duty operator', tone.need], ', I want to see the']} /><Sentence x={12} y={48} parts={[['freshness state', tone.work], ', so I can decide whether']} /><Sentence x={12} y={70} parts={['I can ', ['use the reading as current', tone.proof], '.']} />
    <Mark x={12} y={94} anchor="start" color={tone.need}>who</Mark><Mark x={60} y={94} anchor="start" color={tone.work}>what</Mark><Mark x={114} y={94} anchor="start" color={tone.proof}>why</Mark>
    <Rule y={108} /><Mark x={12} y={132} anchor="start" weight={700}>One example that settles it</Mark><Clock x={34} y={172} turn={0.3} /><Mark x={60} y={177} anchor="start">reading is 121 s old</Mark><Arrow x1={204} y1={172} x2={238} y2={172} /><Screen x={246} y={122} w={138} h={78} state="Stale" />
  </>;
}

function AgeOverTime() {
  return <FigurePlot x={50} y={28} w={330} h={150} xDomain={[100, 240]} yDomain={[0, 150]} xTicks={[100, 140, 180, 220]} yTicks={[0, 60, 120]} xLabel="clock time, s" yLabel="age, s">{(px, py) => <>
    <Guide d={`M${px(100)} ${py(120)}H${px(240)}`} color={tone.limit} width={2.2} /><Mark x={px(102)} y={py(120) - 8} anchor="start" color={tone.limit}>120 s: oldest age shown as Current</Mark>
    <Curve points={[[100, 0], [220, 120]]} px={px} py={py} tone={tone.proof} width={3.4} /><Curve points={[[220, 120], [225, 125]]} px={px} py={py} tone={tone.limit} width={5} /><Guide d={`M${px(225)} ${py(125)}V${py(1)}`} color={tone.need} /><Curve points={[[225, 1], [240, 16]]} px={px} py={py} tone={tone.proof} width={3.4} />
    <Dots points={[[px(100), py(0)], [px(225), py(1)]]} color={tone.need} r={5} /><Mark x={px(116)} y={py(4)} anchor="start" color={tone.need}>taken at 100 s</Mark><Lines x={px(221)} y={py(62)} anchor="end" lines={['225 s: a reading', 'taken at 224 s', 'arrives']} color={tone.need} />
  </>}</FigurePlot>;
}

function VagueAndClear() {
  return <>
    <Mark x={12} y={20} anchor="start" color={tone.fault} weight={700}>before</Mark><Sentence x={12} y={44} parts={[['The system', tone.fault], ' should show ', ['fresh', tone.fault], ' data ', ['quickly', tone.fault], '.']} />
    <Lines x={12} y={66} anchor="start" note lines={['Which part? How new is fresh? How quick?']} /><Rule y={82} />
    <Mark x={12} y={106} anchor="start" color={tone.proof} weight={700}>after</Mark><Sentence x={12} y={130} parts={['When it ', ['accepts an update', tone.proof], ', ', ['the workspace', tone.proof]]} /><Sentence x={12} y={152} parts={['shall ', ['display it', tone.proof], ' within ', ['2 seconds', tone.proof], '.']} />
    <path d="M40 188H360" stroke={c.axis} strokeWidth="1.8" /><Dots points={[[80, 188], [280, 188]]} color={tone.work} r={5} /><Note x={80} y={210}>accepted</Note><Note x={280} y={210}>limit</Note><Span x1={80} y1={176} x2={280} y2={176} color={tone.proof} /><Mark x={180} y={171} color={tone.proof}>2 s</Mark><Status x={214} y={188} r={9} /><Status x={330} y={188} r={9} is="no" />
  </>;
}

function RequirementCard() {
  return <>
    <Page x={92} y={12} w={206} h={132} title="SW-01, revision 3" lines={['Label a reading Stale', 'when its age is more', 'than 120 seconds.']} strong />
    <path d="M100 98H290" stroke={c.line} /><Mark x={101} y={118} anchor="start" halo="none">Owner: classifier team</Mark><Mark x={101} y={136} anchor="start" halo="none" color={tone.proof}>Check: T-01</Mark>
    <Mark x={12} y={30} anchor="start" color={tone.change}>name that</Mark><Mark x={12} y={47} anchor="start" color={tone.change}>never moves</Mark>
    <Mark x={308} y={54} anchor="start" color={tone.work}>one promise</Mark><Mark x={308} y={118} anchor="start" color={tone.need}>who to ask</Mark><Mark x={12} y={134} anchor="start" color={tone.proof}>how we</Mark><Mark x={12} y={151} anchor="start" color={tone.proof}>will know</Mark>
    <Arrow x1={195} y1={186} x2={195} y2={150} color={tone.need} /><Mark x={206} y={176} anchor="start" color={tone.need}>why it exists: SYS-01</Mark>
  </>;
}

function BoundaryClash() {
  const x = age => 30 + (age - 60) * 2.8;
  const row = (y, name, closed, isCurrent) => <g><Mark x={12} y={y - 16} anchor="start">{name}</Mark><path d={isCurrent ? `M${x(60)} ${y}H${x(120)}` : `M${x(120)} ${y}H${x(184)}`} stroke={isCurrent ? tone.proof : tone.limit} strokeWidth="9" strokeOpacity=".5" /><circle cx={x(120)} cy={y} r="6.5" fill={isCurrent ? tone.proof : tone.limit} stroke={c.plot} strokeWidth="2" /></g>;
  return <>
    {row(44, 'Line A: Current up to and including 120 s', true, true)}{row(104, 'Line B: Stale at 120 s or more', true, false)}
    <Guide d={`M${x(120)} 34V142`} color={tone.fault} width={2.2} /><path d={`M${x(60)} 142H${x(184)}`} stroke={c.axis} strokeWidth="1.8" />{[60, 90, 120, 150, 180].map(age => <Note key={age} x={x(age)} y={162} mono>{age + ' s'}</Note>)}
    <Mark x={x(120) + 12} y={75} anchor="start" color={tone.fault}>at exactly 120 s: both</Mark>
  </>;
}

const track = (y, name, children) => <g key={name}><Mark x={12} y={y - 20} anchor="start" weight={700}>{name}</Mark><path d={`M30 ${y + 16}H384`} stroke={c.axis} strokeWidth="1.6" />{children}</g>;
const band = (x1, x2, y, color, text) => <g><rect x={x1} y={y - 12} width={x2 - x1} height="26" fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.6" /><Mark x={(x1 + x2) / 2} y={y + 6} halo="none">{text}</Mark></g>;

function WhenAndWhile() {
  return <>
    {track(44, 'When: at one moment', <><Arrow x1={110} y1={32} x2={110} y2={57} color={tone.need} width={3} /><Mark x={122} y={48} anchor="start">operator selects North 07 → show its row</Mark></>)}
    {track(118, 'While: for as long as it lasts', band(180, 330, 118, tone.limit, 'keep Stale visible'))}<Note x={180} y={154}>becomes stale</Note><Note x={330} y={154}>new reading</Note>
    {track(196, 'No opening word: always', band(30, 384, 196, tone.work, 'show the station name beside every reading'))}
  </>;
}

function FailureAndVariant() {
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>If … then: something is wrong</Mark><Page x={24} y={34} w={128} h={48} color={tone.fault} title="reading" lines={['taken: 99:99']} mono /><Arrow x1={158} y1={58} x2={214} y2={58} color={tone.fault} /><Screen x={226} y={24} w={146} h={72} state="Unknown" />
    <Rule y={112} /><Mark x={12} y={136} anchor="start" weight={700}>Where: only some products have it</Mark>
    <Screen x={24} y={150} w={146} h={64} value={null} /><Cell x={34} y={182} w={84} h={24} color={tone.proof}>Export</Cell><Screen x={226} y={150} w={146} h={64} value={null} /><Note x={299} y={198}>no export</Note><Mark x={97} y={236} color={tone.proof}>rule applies</Mark><Note x={299} y={236}>rule does not apply</Note>
  </>;
}

function WhileAndWhen() {
  const event = (x, color) => <Arrow x1={x} y1={96} x2={x} y2={74} color={color} width={3} />;
  return <>
    <rect x="96" y="40" width="214" height="30" fill={tone.work} fillOpacity=".2" stroke={tone.work} strokeWidth="1.6" /><Mark x={203} y={60} halo="none">while North 07 is selected</Mark><path d="M24 70H384" stroke={c.axis} strokeWidth="1.8" />
    {event(52, tone.frame)}{event(156, tone.need)}{event(350, tone.frame)}<Mark x={156} y={114} color={tone.need}>new reading</Mark><Note x={52} y={114}>no 2 s limit</Note><Note x={344} y={114}>no 2 s limit</Note>
    <rect x="156" y="126" width="80" height="16" fill={tone.proof} fillOpacity=".3" stroke={tone.proof} strokeWidth="1.6" /><Mark x={246} y={139} anchor="start" color={tone.proof}>2 s to show it</Mark><Mark x={203} y={24}>both conditions must hold</Mark>
  </>;
}

function SixParts() {
  return <>
    <rect x="8" y="30" width="384" height="126" rx="8" fill="none" stroke={c.muted} strokeDasharray="5 4" /><Mark x={16} y={20} anchor="start" color={c.muted}>environment: 100 stations, one update a second each</Mark>
    <Mast x={44} y={92} /><Arrow x1={82} y1={86} x2={150} y2={86} color={tone.need} width={2.6} /><Screen x={158} y={48} w={138} h={84} state="Current" /><Clock x={336} y={86} r={20} turn={0.4} color={tone.proof} />
    <Mark x={44} y={146} color={tone.work}>source</Mark><Mark x={116} y={72} color={tone.need}>stimulus</Mark><Note x={116} y={106}>update</Note><Mark x={227} y={148} color={tone.work}>artefact</Mark><Mark x={336} y={128} color={tone.proof}>measure</Mark><Mark x={336} y={146} mono>≤ 2 s</Mark>
    <Mark x={227} y={180}>response: it shows the accepted update</Mark>
  </>;
}

const measured = [0.8, 1.0, 1.2, 1.4, 1.7, 2.0, 2.3, 3.4];
function SortedTimes() {
  const px = seconds => 30 + seconds * 92;
  return <>
    <Mark x={12} y={20} anchor="start">eight times, fastest at the bottom</Mark><Guide d={`M${px(2)} 50V206`} color={tone.limit} width={2.4} /><Mark x={px(2) + 8} y={196} anchor="start" color={tone.limit}>2 s limit</Mark>
    {measured.map((seconds, index) => { const y = 198 - index * 21; const within = seconds <= 2; return <g key={seconds}><Note x={16} y={y + 5} mono>{index + 1}</Note><path d={`M30 ${y}H${px(seconds)}`} stroke={c.line} /><circle cx={px(seconds)} cy={y} r="5.5" fill={within ? tone.proof : c.plot} stroke={within ? tone.proof : tone.fault} strokeWidth="2.4" />{index === 5 && <Mark x={px(seconds) + 14} y={y + 5} anchor="start">rank 6: 75th percentile</Mark>}{index === 7 && <Mark x={px(seconds) - 12} y={y - 9} anchor="end">rank 8: 95th percentile</Mark>}</g>; })}
    <path d="M30 210H384" stroke={c.axis} strokeWidth="1.8" />{[0, 1, 2, 3].map(at => <Note key={at} x={px(at)} y={228} mono>{at + ' s'}</Note>)}
  </>;
}

function EveryTrial() {
  const w = count => count * 1.76;
  return <>
    <Mark x={12} y={20} anchor="start" weight={700}>200 trials were planned</Mark><rect x="12" y="32" width={w(193)} height="32" fill={tone.proof} fillOpacity=".28" stroke={tone.proof} strokeWidth="1.6" /><rect x={12 + w(193)} y="32" width={w(3)} height="32" fill={tone.limit} /><rect x={12 + w(196)} y="32" width={w(4)} height="32" fill={tone.fault} /><Mark x={12 + w(96)} y={53} halo="none">193 on time</Mark><Mark x={384} y={84} anchor="end">3 late, 4 never finished</Mark>
    <Rule y={98} /><Mark x={12} y={124} anchor="start">count every trial</Mark><Mark x={196} y={124} anchor="start" mono>193 ÷ 200 = 96.5%</Mark><Status x={370} y={119} r={10} />
    <Mark x={12} y={154} anchor="start">drop the 4 timeouts</Mark><Mark x={196} y={154} anchor="start" mono>193 ÷ 196 = 98.5%</Mark><Status x={370} y={149} r={10} is="no" /><Note x={12} y={180} anchor="start">The second result answers an easier question.</Note>
  </>;
}

export default {
  'req-needs-vs-requirements': [262, NeedToRule],
  'four-kinds-of-obligation': [180, FourKinds],
  'clocks-that-disagree': [196, ClocksDisagree],
  'req-stakeholder-analysis-elicitation': [236, KnowsAndDecides],
  'three-sources': [218, ThreeSources],
  'request-to-need': [222, RequestToNeed],
  'three-stretches': [250, ThreeStretches],
  'use-case-branches': [162, UseCaseBranches],
  'story-and-example': [210, StoryAndExample],
  'req-conops-operational-scenarios': [226, AgeOverTime],
  'req-iso29148-gtwr-quality': [220, VagueAndClear],
  'requirement-card': [196, RequirementCard],
  'boundary-clash': [172, BoundaryClash],
  'req-ears-syntax-patterns': [220, WhenAndWhile],
  'failure-and-variant': [246, FailureAndVariant],
  'while-and-when': [152, WhileAndWhen],
  'six-parts': [190, SixParts],
  'req-nonfunctional-quality-attributes': [236, SortedTimes],
  'every-trial-counts': [190, EveryTrial],
};
