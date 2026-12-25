import React from 'react';
import { boundsOverlap, samplingBounds, samplePeriods, screenSampling } from '../labs/models.js';
import { Arrow, Cell, Clock, Cross, Curve, Device, Diamond, Dots, FigurePlot, Guide, Ladder, Lines, Link, Mark, Note, Page, Person, Route, Rule, samples, Span, Status, StreamStation, tone, c } from './parts.jsx';

function KindRoleUnit() {
  return <>
    <Mark x={12} y={24} anchor="start" color={tone.change} weight={700}>kind</Mark><Page x={76} y={10} w={196} h={42} color={tone.change} title="Controller" lines={['any unit that does this job']} /><Arrow x1={174} y1={54} x2={174} y2={76} />
    <Mark x={12} y={98} anchor="start" color={tone.work} weight={700}>role</Mark><rect x="76" y="80" width="196" height="46" rx="6" fill="none" stroke={tone.work} strokeWidth="2" strokeDasharray="6 4" /><Mark x={86} y={99} anchor="start">controller, inside ST-01</Mark><Note x={86} y={117} anchor="start">the slot to be filled</Note><Arrow x1={174} y1={128} x2={174} y2={150} />
    <Mark x={12} y={176} anchor="start" color={tone.proof} weight={700}>unit</Mark><Device kind="chip" x={174} y={176} tone={tone.proof} /><Mark x={174} y={214} mono>CTRL-01</Mark>
    <Page x={284} y={138} w={104} h={42} color={tone.frame} title="cabinet" lines={['CTRL-01']} mono /><Page x={284} y={192} w={104} h={42} color={tone.frame} title="repairs" lines={['CTRL-01']} mono /><Guide d="M200 176H240V160H280M240 176V212H280" color={tone.proof} />
  </>;
}

function VersionOneBlocks() {
  const block = (x, y, name) => <g><rect x={x} y={y} width="132" height="50" fill={c.plot} stroke={tone.work} strokeWidth="2" /><Note x={x + 66} y={y + 20} halo="none">«block»</Note><Mark x={x + 66} y={y + 39} halo="none" weight={700}>{name}</Mark></g>;
  return <>
    {block(134, 14, 'Station')}{block(24, 118, 'Controller')}{block(244, 118, 'Modem')}<path d="M200 64l-7 10l7 10l7 -10Z" fill={tone.work} stroke={tone.work} /><path d="M200 84V100H90V118M200 100H310V118" fill="none" stroke={tone.work} strokeWidth="2" /><Mark x={98} y={112} anchor="start">controller</Mark><Mark x={318} y={112} anchor="start">radio</Mark>
    <Note x={214} y={82} anchor="start">diamond: the whole</Note><Note x={200} y={190}>name on the line: the role each part plays</Note>
  </>;
}

function VersionTwoText() {
  return <>
    <rect x="12" y="14" width="376" height="104" rx="6" fill={c.plot} stroke={c.line} /><Mark x={24} y={38} anchor="start" mono color={tone.change}>part def Controller;</Mark><Mark x={24} y={60} anchor="start" mono color={tone.change}>{'part def Station {'}</Mark><Mark x={48} y={82} anchor="start" mono color={tone.work}>part controller : Controller;</Mark><Mark x={24} y={104} anchor="start" mono color={tone.change}>{'}'}</Mark>
    <Arrow x1={118} y1={138} x2={118} y2={90} color={tone.work} /><Arrow x1={222} y1={138} x2={222} y2={90} color={tone.change} /><Mark x={118} y={156} color={tone.work}>usage: the role</Mark><Mark x={236} y={156} anchor="start" color={tone.change}>definition: the kind</Mark><Note x={200} y={180}>“def” defines a kind. Without it, the line uses one.</Note>
  </>;
}

function LostInMigration() {
  return <>
    <Mark x={98} y={20} weight={700}>before</Mark><Cell x={28} y={34} w={140} h={32} strong>Controller</Cell><Link x1={98} y1={70} x2={98} y2={110} /><Mark x={108} y={94} anchor="start" color={tone.proof}>satisfies</Mark><Cell x={28} y={114} w={140} h={32} color={tone.need}>R-17</Cell>
    <Arrow x1={180} y1={90} x2={220} y2={90} color={tone.change} width={3} /><Mark x={302} y={20} weight={700}>after import</Mark><Cell x={232} y={34} w={140} h={32} strong>Controller</Cell><Cell x={232} y={114} w={140} h={32} color={tone.need}>R-17</Cell><Status x={302} y={90} is="no" /><Mark x={318} y={95} anchor="start" color={tone.fault}>link gone</Mark><Note x={200} y={172}>Every shape survived. The claim between them did not.</Note>
  </>;
}

function KindsAndRoles() {
  return <>
    <Cell x={136} y={14} w={128} h={32} color={tone.change}>Sensor</Cell><path d="M200 48l-9 14h18Z" fill={c.plot} stroke={tone.change} strokeWidth="2" /><path d="M200 62V78H96V92M200 78H304V92" fill="none" stroke={tone.change} strokeWidth="2" /><Mark x={214} y={66} anchor="start" color={tone.change}>is a kind of</Mark><Cell x={30} y={92} w={132} h={32} color={tone.change}>Level sensor</Cell><Cell x={238} y={92} w={132} h={32} color={tone.change}>Rain gauge</Cell>
    <Rule y={140} /><Mark x={12} y={164} anchor="start" color={tone.work}>roles in ST-01</Mark>{[[156, 'level', '1'], [234, 'rain', '1'], [312, 'controller', '1']].map(([x, name, count]) => <g key={name}><Cell x={x - 20} y={150} w={name === 'controller' ? 84 : 62} h={28}>{name}</Cell><Mark x={x + (name === 'controller' ? 22 : 11)} y={196} mono>{count}</Mark></g>)}<Note x={12} y={196} anchor="start">how many of each</Note>
  </>;
}

function InsideStation() {
  return <>
    <rect x="8" y="26" width="262" height="196" rx="10" fill={tone.work} fillOpacity=".05" stroke={tone.work} strokeWidth="2" strokeDasharray="7 5" /><Mark x={16} y={18} anchor="start" color={tone.work}>inside ST-01</Mark>
    <Cell x={18} y={42} w={92} h={32} color={tone.need}>level sensor</Cell><Cell x={18} y={106} w={92} h={32} color={tone.need}>rain gauge</Cell><Cell x={164} y={62} w={94} h={58} strong>controller</Cell><Cell x={164} y={168} w={94} h={34}>modem</Cell><Cell x={18} y={168} w={92} h={34} color={tone.limit}>power unit</Cell>
    <Arrow x1={112} y1={58} x2={160} y2={78} color={tone.need} /><Mark x={138} y={56} color={tone.need}>m</Mark><Arrow x1={112} y1={122} x2={160} y2={106} color={tone.need} /><Mark x={138} y={132} color={tone.need}>mm</Mark><Route points={[[112, 185], [138, 185], [138, 150], [180, 150], [180, 124]]} color={tone.limit} dash="4 3" />
    <Arrow x1={210} y1={122} x2={210} y2={164} color={tone.work} /><Arrow x1={232} y1={166} x2={232} y2={124} color={tone.proof} /><Device kind="server" x={352} y={184} tone={tone.proof} /><Mark x={350} y={224}>service</Mark><Arrow x1={262} y1={178} x2={328} y2={178} color={tone.work} /><Arrow x1={328} y1={194} x2={262} y2={194} color={tone.proof} /><Mark x={302} y={168}>IF-02</Mark>
    <Note x={282} y={84} anchor="start">keeps a copy</Note><Note x={282} y={101} anchor="start">until receipt</Note>
  </>;
}

function UnitMismatch() {
  return <>
    <Mark x={76} y={20} weight={700}>sender</Mark><StreamStation x={30} y={28} s={0.86} /><Mark x={76} y={136}>water 0.72 m deep</Mark><Page x={136} y={48} w={110} h={42} color={tone.need} title="level" lines={['720']} mono /><Arrow x1={250} y1={70} x2={282} y2={70} color={tone.need} />
    <Mark x={336} y={20} weight={700}>receiver</Mark><path d="M296 124V32H376V124Z" fill={tone.fault} fillOpacity=".16" stroke={tone.fault} strokeWidth="2" /><path d="M296 40q10 -6 20 0t20 0t20 0t20 0" fill="none" stroke={tone.fault} strokeWidth="2.4" /><Mark x={336} y={86} color={tone.fault} halo="none">720 m</Mark><Mark x={336} y={142} color={tone.fault}>1000 times too deep</Mark>
    <Rule y={156} /><Mark x={12} y={180} anchor="start" color={tone.proof}>With the unit in the message</Mark><Mark x={222} y={180} anchor="start" mono>720 mm = 0.720 m</Mark><Status x={376} y={175} r={9} />
  </>;
}

function JobIntoActions() {
  const jobs = [['acquire', 'the level'], ['qualify', 'the crossing'], ['retain', 'the report'], ['deliver', 'the report'], ['confirm', 'delivery']];
  return <>
    <Cell x={92} y={12} w={216} h={34} strong>report a water-level crossing</Cell><path d="M200 46V64M40 64H360" fill="none" stroke={tone.work} strokeWidth="2" />{jobs.map(([verb, noun], index) => { const x = 40 + index * 80; return <g key={verb}><path d={`M${x} 64V78`} stroke={tone.work} strokeWidth="2" /><Cell x={x - 34} y={78} w={68} h={32}>{verb}</Cell><Note x={x} y={128}>{noun}</Note></g>; })}
    <Rule y={144} /><Mark x={12} y={168} anchor="start">Names say what is done, not which box does it.</Mark>
  </>;
}

function SampleToReport() {
  return <>
    <path d="M24 14V88H176" fill="none" stroke={c.axis} strokeWidth="1.8" /><Guide d="M24 46H176" color={tone.limit} width={2.2} /><Mark x={184} y={51} anchor="start" color={tone.limit}>reporting level</Mark><Dots points={[[48, 72], [90, 62]]} color={tone.frame} r={5.5} /><Dots points={[[132, 32]]} color={tone.need} r={6.5} /><Note x={24} y={106} anchor="start">water level at three samples</Note>
    <Cell x={16} y={142} w={92} h={32}>acquire</Cell><Arrow x1={110} y1={158} x2={150} y2={158} /><Mark x={128} y={134}>level, time</Mark><Diamond x={212} y={158} w={116} h={48} color={tone.limit} strong>above it?</Diamond><Arrow x1={272} y1={158} x2={302} y2={158} /><Note x={286} y={148}>no</Note><Cell x={306} y={142} w={84} h={32} color={tone.frame}>stop</Cell>
    <Arrow x1={212} y1={184} x2={212} y2={204} color={tone.need} /><Mark x={222} y={200} anchor="start" color={tone.need}>yes</Mark><Cell x={160} y={208} w={104} h={32} strong>keep a copy</Cell><Arrow x1={212} y1={242} x2={212} y2={256} /><Cell x={160} y={260} w={104} h={32}>send</Cell><Arrow x1={212} y1={294} x2={212} y2={304} /><Diamond x={212} y={330} w={116} h={48} color={tone.proof} strong>receipt?</Diamond>
    <Arrow x1={272} y1={330} x2={302} y2={330} color={tone.proof} /><Mark x={286} y={320} color={tone.proof}>yes</Mark><Cell x={306} y={314} w={84} h={32} color={tone.proof}>clear copy</Cell><Route points={[[152, 330], [92, 330], [92, 276], [156, 276]]} color={tone.limit} dash="6 4" /><Mark x={84} y={300} anchor="end" color={tone.limit}>no: wait,</Mark><Mark x={84} y={317} anchor="end" color={tone.limit}>try again</Mark>
  </>;
}

function WhoDoesWhat() {
  const lanes = [['sensor', tone.need], ['controller', tone.work], ['modem', tone.change], ['service', tone.proof]];
  const actions = [['acquire', 0, 94], ['qualify', 1, 134], ['retain', 1, 212], ['send', 2, 258], ['store', 3, 306], ['clear', 1, 356]];
  const y = lane => 14 + lane * 42;
  return <>
    {lanes.map(([name, color], lane) => <g key={name}><rect x="8" y={y(lane)} width="384" height="42" fill={color} fillOpacity=".06" stroke={c.line} /><Mark x={16} y={y(lane) + 26} anchor="start" color={color} halo="none">{name}</Mark></g>)}
    {actions.slice(1).map(([name, lane, x], index) => { const [, from, start] = actions[index]; const row = y(from) + 21; return <Route key={name} points={from === lane ? [[start + 26, row], [x - 28, row]] : [[start + 26, row], [x, row], [x, lane > from ? y(lane) + 6 : y(lane) + 36]]} color={c.muted} width={1.8} />; })}
    {actions.map(([name, lane, x]) => <Cell key={name} x={x - 26} y={y(lane) + 8} w={52} h={26} color={lanes[lane][1]} strong>{name}</Cell>)}
    <Mark x={200} y={202}>time →</Mark>
  </>;
}

function SameEventThreeStates() {
  const row = (y, state, color, is, text, record) => <g key={state}><Cell x={12} y={y} w={100} h={34} color={color} strong>{state}</Cell><Arrow x1={150} y1={y + 17} x2={184} y2={y + 17} color={tone.proof} /><Status x={204} y={y + 17} is={is} color={is === 'no' ? tone.frame : undefined} /><Mark x={224} y={y + 14} anchor="start">{text}</Mark><Note x={224} y={y + 31} anchor="start">{record}</Note></g>;
  return <><Mark x={62} y={20}>state</Mark><Mark x={158} y={20} color={tone.proof}>receipt M-1</Mark>
    {row(32, 'idle', tone.frame, 'no', 'ignored', 'nothing is waiting')}{row(82, 'awaiting', tone.work, 'yes', 'copy of M-1 is cleared', 'and the station goes idle')}{row(132, 'offline', tone.limit, 'no', 'ignored in this model', 'M-1 is still kept')}</>;
}

function DeliveryStates() {
  return <>
    <Cell x={12} y={62} w={96} h={48} color={tone.frame} strong>idle</Cell><Cell x={256} y={62} w={132} h={48} strong>awaiting receipt</Cell><Cell x={256} y={212} w={132} h={48} color={tone.limit} strong>offline</Cell>
    <Mark x={181} y={49}>crossing found</Mark><Mark x={181} y={66}>keep and send</Mark><Arrow x1={110} y1={76} x2={252} y2={76} /><Arrow x1={252} y1={98} x2={110} y2={98} color={tone.proof} /><Mark x={181} y={117} color={tone.proof}>receipt [same ID]</Mark><Mark x={181} y={134} color={tone.proof}>clear the copy</Mark>
    <Arrow x1={278} y1={112} x2={278} y2={208} color={tone.limit} /><Mark x={268} y={167} anchor="end" color={tone.limit}>link lost</Mark><Mark x={268} y={184} anchor="end" color={tone.limit}>keep the copy</Mark><Arrow x1={376} y1={210} x2={376} y2={114} /><Mark x={327} y={157}>link back</Mark><Mark x={327} y={174}>send again</Mark>
    <Route points={[[322, 60], [322, 26], [366, 26], [366, 58]]} color={tone.fault} dash="4 3" /><Mark x={314} y={24} anchor="end" color={tone.fault}>receipt for M-2: no change</Mark><Page x={134} y={212} w={110} h={42} color={tone.limit} title="M-1" lines={['still kept']} />
  </>;
}

function RecordKept() {
  const x = step => 96 + step * 56;
  return <>
    {[['sent', 0, tone.work], ['link lost', 1, tone.limit], ['link back', 2.3, tone.work], ['sent again', 3.2, tone.work], ['receipt', 4.4, tone.proof]].map(([name, step, color], index) => <g key={name}><Guide d={`M${x(step)} ${index % 2 ? 40 : 24}V148`} color={color} /><Mark x={x(step)} y={index % 2 ? 34 : 18} color={color}>{name}</Mark></g>)}
    <Mark x={86} y={74} anchor="end">copy kept</Mark><rect x={x(0)} y="56" width={x(4.4) - x(0)} height="28" fill={tone.work} fillOpacity=".28" stroke={tone.work} strokeWidth="2" />
    <Mark x={86} y={118} anchor="end">link</Mark><rect x={x(0)} y="102" width={x(1) - x(0)} height="24" fill={tone.proof} fillOpacity=".25" stroke={tone.proof} /><rect x={x(1)} y="102" width={x(2.3) - x(1)} height="24" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeDasharray="4 3" /><rect x={x(2.3)} y="102" width={x(4.4) - x(2.3)} height="24" fill={tone.proof} fillOpacity=".25" stroke={tone.proof} /><Mark x={x(1.65)} y={119} halo="none">down</Mark>
    <Note x={200} y={172}>two sends, one stored record, one receipt</Note>
  </>;
}

function ReceiptAfterStorage() {
  return <><Mark x={330} y={118} anchor="start" color={tone.proof}>saves</Mark><Mark x={330} y={135} anchor="start" color={tone.proof}>M-1</Mark><Ladder actors={[{ x: 60, label: 'Controller' }, { x: 190, label: 'Modem' }, { x: 322, label: 'Service' }]} step={46} messages={[
    { from: 0, to: 1, label: 'M-1', tone: tone.work }, { from: 1, to: 2, label: 'M-1', tone: tone.work, },
    { from: 2, to: 1, label: 'receipt M-1', tone: tone.proof, dash: '6 4' }, { from: 1, to: 0, label: 'receipt M-1', tone: tone.proof, dash: '6 4', side: 'clears its copy' }]} /></>;
}

function TwoViews() {
  return <>
    <Mark x={100} y={20} color={tone.limit} weight={700}>repair team’s view</Mark><Person x={26} y={48} color={tone.limit} /><Note x={48} y={44} anchor="start">What can I</Note><Note x={48} y={61} anchor="start">swap on site?</Note>{[['sensor', 80], ['controller', 114], ['modem', 148]].map(([name, y]) => <g key={name}><Cell x={24} y={y} w={96} h={28} color={tone.limit}>{name}</Cell><path d={`M126 ${y + 14}h14m6 0h14`} stroke={tone.limit} strokeWidth="3" /></g>)}<Note x={100} y={196}>parts and plugs</Note>
    <path d="M200 10V200" stroke={c.line} /><Mark x={300} y={20} color={tone.need} weight={700}>operator’s view</Mark><Person x={226} y={48} /><Note x={248} y={44} anchor="start">Can I trust the</Note><Note x={248} y={61} anchor="start">receipt time?</Note><path d="M228 126H376" stroke={c.axis} strokeWidth="2" />{[[244, 'crosses', tone.need], [300, 'saved', tone.work], [358, 'receipt', tone.proof]].map(([x, name, color]) => <g key={name}><circle cx={x} cy="126" r="6" fill={color} /><Mark x={x} y={106} color={color}>{name}</Mark></g>)}<Span x1={244} y1={150} x2={358} y2={150} /><Note x={300} y={196}>events and times</Note>
  </>;
}

function ViewsDisagree() {
  const row = (y, name, first, second, bad) => <g><Mark x={12} y={y + 21} anchor="start">{name}</Mark><Cell x={130} y={y} w={96} h={32} color={first === 'save' ? tone.work : tone.proof}>{first}</Cell><Arrow x1={230} y1={y + 16} x2={258} y2={y + 16} /><Cell x={262} y={y} w={96} h={32} color={second === 'save' ? tone.work : tone.proof}>{second}</Cell>{bad && <path d={`M124 ${y - 6}H364V${y + 38}H124Z`} fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 4" />}</g>;
  return <>{row(18, 'contract', 'save', 'receipt')}{row(74, 'operations', 'receipt', 'save', true)}<Note x={12} y={112} anchor="start">view</Note><Mark x={12} y={142} anchor="start" color={tone.fault}>If the power fails between the two, the receipt</Mark><Mark x={12} y={160} anchor="start" color={tone.fault}>is a promise about a record that no longer exists.</Mark></>;
}

function OnePeriodTwoSums() {
  return <>
    <Page x={136} y={10} w={128} h={44} strong title="P-03" lines={['period 30 s']} /><Route points={[[134, 32], [90, 32], [90, 76]]} /><Route points={[[266, 32], [310, 32], [310, 76]]} /><Note x={200} y={74}>one value, two uses</Note>
    <Page x={12} y={80} w={168} h={44} color={tone.need} title="TIME-17" lines={['30 + 5 = 35 s']} mono /><Page x={220} y={80} w={168} h={44} color={tone.limit} title="POWER-01" lines={['0.80 + 6÷30 = 1.00']} mono />
    <rect x="12" y="150" width="168" height="20" fill="none" stroke={c.axis} /><rect x="12" y="150" width="168" height="20" fill={tone.need} fillOpacity=".35" /><path d="M180 142V178" stroke={tone.fault} strokeWidth="3" /><Mark x={180} y={196} anchor="end">35 of 35 s</Mark><rect x="220" y="150" width="168" height="20" fill="none" stroke={c.axis} /><rect x="220" y="150" width={168 / 1.15} height="20" fill={tone.limit} fillOpacity=".35" /><path d="M388 142V178" stroke={tone.fault} strokeWidth="3" /><Mark x={388} y={196} anchor="end">1.00 of 1.15 W</Mark>
  </>;
}

function WaitForSample() {
  return <FigurePlot x={48} y={26} w={330} h={140} xDomain={[0, 60]} yDomain={[0, 40]} xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 10, 20, 30, 40]} xLabel="moment the water crosses, s" yLabel="time to the receipt, s">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(35)}H${px(60)}`} color={tone.fault} width={2.2} /><Mark x={px(59)} y={py(35) - 6} anchor="end" color={tone.fault}>limit 35 s</Mark><Curve points={[[0, 35], [30, 5]]} px={px} py={py} tone={tone.work} width={3} /><Curve points={[[30, 35], [60, 5]]} px={px} py={py} tone={tone.work} width={3} /><Guide d={`M${px(30)} ${py(0)}V${py(35)}`} />
    <Dots points={[[px(1), py(34)]]} color={tone.need} r={6} /><Mark x={px(6.5)} y={py(30.5)} anchor="start" color={tone.need}>just missed a sample</Mark><Dots points={[[px(28), py(7)]]} color={tone.proof} r={6} /><Mark x={px(25.5)} y={py(3.5)} anchor="end" color={tone.proof}>just in time</Mark>
  </>}</FigurePlot>;
}

function EnergyEachCycle() {
  const chart = (top, period, average, color) => {
    const x = seconds => 90 + seconds * 4.7;
    const y = watts => top + 50 - watts * 12;
    const pulses = Array.from({ length: 60 / period }, (_, index) => index * period);
    return <g><Mark x={12} y={top + 18} anchor="start">{`every ${period} s`}</Mark><path d={`M90 ${top}V${top + 50}H${x(61)}`} fill="none" stroke={c.axis} strokeWidth="1.6" /><path d={'M' + x(0) + ' ' + y(0.8) + pulses.map(at => `H${x(at + 1)}V${y(3.8)}H${x(at + 3)}V${y(0.8)}`).join('') + `H${x(60)}`} fill={tone.work} fillOpacity=".18" stroke={tone.work} strokeWidth="2" /><Guide d={`M${x(0)} ${y(average)}H${x(61)}`} color={color} width={2.6} /><Mark x={12} y={top + 38} anchor="start" color={color} mono>{average.toFixed(2) + ' W'}</Mark></g>;
  };
  return <>
    {chart(26, 30, 1.0, tone.proof)}{chart(98, 15, 1.2, tone.fault)}<Mark x={12} y={16} anchor="start">Each burst uses 6 J above idle</Mark>{[0, 30, 60].map(at => <Note key={at} x={90 + at * 4.7} y={168} mono>{at + ' s'}</Note>)}<Note x={12} y={186} anchor="start">Dashed line: average draw. The budget is 1.15 W.</Note>
  </>;
}

function PassBothLimits() {
  const rows = samplePeriods.map(period => ({ period, ...screenSampling(period, 6, 35) }));
  return <FigurePlot x={52} y={26} w={326} h={160} xDomain={[0, 50]} yDomain={[0.8, 1.5]} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[[0.8, '0.8'], [1, '1.0'], [1.2, '1.2'], [1.4, '1.4']]} xLabel="longest time to a receipt, s" yLabel="average power, W">{(px, py) => <>
    <rect x={px(0)} y={py(1.15)} width={px(35) - px(0)} height={py(0.8) - py(1.15)} fill={tone.proof} fillOpacity=".14" /><Guide d={`M${px(35)} ${py(0.8)}V${py(1.5)}M${px(0)} ${py(1.15)}H${px(50)}`} color={tone.fault} width={2.2} /><Mark x={px(1)} y={py(0.86)} anchor="start" color={tone.proof}>both limits met</Mark>
    <Curve points={samples(t => 0.8 + 6 / (t - 5), 13.7, 50, 40)} px={px} py={py} tone={c.muted} width={1.6} />{rows.map(({ period, latencySeconds, averageWatts, feasible }) => <g key={period}><circle cx={px(latencySeconds)} cy={py(averageWatts)} r="6" fill={feasible ? tone.proof : c.plot} stroke={feasible ? tone.proof : tone.fault} strokeWidth="2.6" /><Mark x={px(latencySeconds) + (period === 20 ? -10 : 9)} y={py(averageWatts) + (period === 20 ? 17 : -9)} anchor={period === 20 ? 'end' : 'start'}>{period + ' s'}</Mark></g>)}
  </>}</FigurePlot>;
}

function LimitsThatDoNotMeet() {
  const x = seconds => 30 + seconds * 13;
  const row = (y, joules) => { const bounds = samplingBounds(joules, 20, 5); const { minPeriod, maxPeriod } = bounds; const meet = boundsOverlap(bounds); return <g key={joules}><Mark x={12} y={y - 14} anchor="start">{`${joules} J each cycle`}</Mark><rect x={x(0)} y={y} width={x(maxPeriod) - x(0)} height="15" fill={tone.need} fillOpacity=".28" stroke={tone.need} strokeWidth="1.6" /><rect x={x(minPeriod)} y={y + 19} width={x(27) - x(minPeriod)} height="15" fill={tone.limit} fillOpacity=".28" stroke={tone.limit} strokeWidth="1.6" />{meet ? <rect x={x(minPeriod)} y={y - 5} width={x(maxPeriod) - x(minPeriod)} height="44" fill={tone.proof} fillOpacity=".18" stroke={tone.proof} strokeWidth="2" /> : <Status x={x(16.1)} y={y + 17} r={9} is="no" />}<Mark x={388} y={y - 14} anchor="end" color={meet ? tone.proof : tone.fault}>{meet ? `${minPeriod.toFixed(1)} to ${maxPeriod} s works` : 'no period works'}</Mark></g>; };
  return <>{row(36, 6)}{row(118, 3)}<path d={`M${x(0)} 168H${x(27)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 5, 10, 15, 20, 25].map(at => <Note key={at} x={x(at)} y={187} mono>{at}</Note>)}<Mark x={12} y={210} anchor="start" color={tone.need}>top bar: fast enough</Mark><Mark x={388} y={210} anchor="end" color={tone.limit}>lower bar: low enough power</Mark></>;
}

function OneSecondSlip() {
  const x = seconds => 112 + seconds * 11;
  const row = (y, period, slip) => { const total = period + 5 + (slip ? 1 : 0); const ok = total <= 20; return <g key={period + String(slip)}><Mark x={104} y={y + 17} anchor="end">{period + ' s' + (slip ? ', slower' : '')}</Mark><rect x={x(0)} y={y} width={x(period) - x(0)} height="24" fill={tone.work} fillOpacity=".25" stroke={tone.work} strokeWidth="1.6" /><rect x={x(period)} y={y} width={x(total) - x(period)} height="24" fill={ok ? tone.limit : tone.fault} fillOpacity=".35" stroke={ok ? tone.limit : tone.fault} strokeWidth="1.6" /><Mark x={x(period / 2)} y={y + 17} halo="none">wait</Mark><Status x={x(23.4)} y={y + 12} r={9} is={ok ? 'yes' : 'no'} /></g>; };
  return <>{row(32, 15, false)}{row(64, 15, true)}{row(104, 10, false)}{row(136, 10, true)}<Guide d={`M${x(20)} 24V168`} color={tone.fault} width={2.4} /><Mark x={x(20)} y={18} color={tone.fault}>limit 20 s</Mark><path d={`M${x(0)} 168H${x(24)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 5, 10, 15, 20].map(at => <Note key={at} x={x(at)} y={187} mono>{at}</Note>)}<Note x={12} y={210} anchor="start">“Slower” adds one second after the sample.</Note></>;
}

export default {
  'sysml-versions': [242, KindRoleUnit],
  'version-one-blocks': [200, VersionOneBlocks],
  'version-two-text': [190, VersionTwoText],
  'lost-in-migration': [182, LostInMigration],
  'kinds-and-roles': [206, KindsAndRoles],
  'structure-and-interfaces': [236, InsideStation],
  'unit-mismatch': [192, UnitMismatch],
  'job-into-actions': [180, JobIntoActions],
  'functions-and-activities': [356, SampleToReport],
  'who-does-what': [212, WhoDoesWhat],
  'same-event-three-states': [176, SameEventThreeStates],
  'state-machines': [270, DeliveryStates],
  'record-kept': [182, RecordKept],
  'sequence-and-viewpoints': [250, ReceiptAfterStorage],
  'two-views': [206, TwoViews],
  'views-disagree': [170, ViewsDisagree],
  'constraints-and-budgets': [206, OnePeriodTwoSums],
  'wait-for-sample': [216, WaitForSample],
  'energy-each-cycle': [196, EnergyEachCycle],
  'trade-studies': [236, PassBothLimits],
  'limits-that-do-not-meet': [220, LimitsThatDoNotMeet],
  'one-second-slip': [220, OneSecondSlip],
};
