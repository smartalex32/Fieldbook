import React from 'react';
import {
  Arrow, c, Cell, Cross, EditorNote, EditorRect, Head, Label, Lanes, Lines, Note, Page, Pointer, Region, Rule, Ruler, Slots, Tick, tone, Wire,
} from '../parts.jsx';

const Triangle = ({ x, y, size = 26, colour = tone.part, dash, fill = 0.25 }) => <path d={`M${x} ${y - size * 0.6}L${x + size * 0.6} ${y + size * 0.5}H${x - size * 0.6}Z`} fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="1.8" strokeDasharray={dash} />;

function TranslateBothWays() {
  return <>
    {[['App', 8], ['Adapter', 152], ['Old sensor', 296]].map(([name, x], index) => <Cell key={name} x={x} y={54} w={96} h={48} tone={index === 1 ? tone.swap : tone.part} strong={index === 1}>{name}</Cell>)}
    <Arrow x1={106} y1={66} x2={148} y2={66} color={tone.call} /><Arrow x1={250} y1={66} x2={292} y2={66} color={tone.call} /><Arrow x1={292} y1={90} x2={250} y2={90} color={tone.good} /><Arrow x1={148} y1={90} x2={106} y2={90} color={tone.good} />
    <Label x={128} y={40} size={13} mono>readC</Label><Label x={271} y={40} size={13} mono>readDeciC</Label><Label x={271} y={122} size={13} mono>183</Label><Label x={128} y={122} size={13} mono>18.3 °C</Label><Label x={200} y={150} size={13} tone={tone.swap}>other method name, 183 ÷ 10</Label>
  </>;
}

function OneCallThreeSteps() {
  const callers = ['kiosk', 'web', 'night job'];
  return <>
    {callers.map((name, index) => <g key={name}><Cell x={8} y={34 + index * 44} w={84} h={32} tone={tone.part}>{name}</Cell><Arrow x1={94} y1={50 + index * 44} x2={152} y2={94 + (index - 1) * 14} color={tone.call} /></g>)}
    <Cell x={156} y={70} w={106} h={48} tone={tone.swap} strong>importPacket</Cell><Head x={300} y={18}>in this order</Head>
    {['1. decode', '2. check', '3. save'].map((name, index) => <g key={name}><Arrow x1={264} y1={94 + (index - 1) * 14} x2={296} y2={50 + index * 44} color={tone.call} /><Cell x={300} y={34 + index * 44} w={92} h={32} tone={tone.part}>{name}</Cell></g>)}
    <Label x={209} y={140} size={13} tone={tone.swap}>facade</Label>
  </>;
}

function OpenOnFirstCall() {
  return <Lanes lanes={[{ name: 'App' }, { name: 'Proxy' }, { name: 'Archive' }]} x={62} w={322} y={34} gap={74} foot={24} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 9, tone: tone.call, label: 'read', along: 0.4 }, { from: 1, to: 2, at: 38, arrive: 43, tone: tone.call }, { from: 2, to: 1, at: 47, arrive: 52, tone: tone.good }, { from: 1, to: 0, at: 54, arrive: 59, tone: tone.good, label: '18.3', along: 0.45 }, { from: 0, to: 1, at: 72, arrive: 77, tone: tone.call, label: 'read', along: 0.4 }, { from: 1, to: 2, at: 78, arrive: 83, tone: tone.call }, { from: 2, to: 1, at: 86, arrive: 91, tone: tone.good }, { from: 1, to: 0, at: 92, arrive: 97, tone: tone.good }]}
    spans={[{ lane: 1, from: 9, to: 37, tone: tone.swap, label: 'opens' }]}>
    {(px, laneY) => <><path d={`M${px(37)} ${laneY(1) + 18}V${laneY(2) + 14}`} stroke={tone.stored} strokeWidth="0" /><Label x={px(24)} y={laneY(2) + 26} size={13}>first call waits</Label><Label x={px(84)} y={laneY(2) + 26} size={13}>later calls do not</Label></>}
  </Lanes>;
}

function WhatTheTimerSees() {
  const px = value => 110 + value * 20; const scale = y => <>{[0, 5, 10, 13].map(value => <g key={value}><path d={`M${px(value)} ${y - 4}v8`} stroke={tone.rest} /><Note x={px(value)} y={y + 19} mono>{value}</Note></g>)}<path d={`M${px(0)} ${y}H${px(13)}`} stroke={tone.rest} /></>;
  const tries = y => <><Cell x={px(0)} y={y} w={px(5) - px(0)} h={26} tone={tone.fault}>fails</Cell><Cell x={px(5)} y={y} w={px(13) - px(5)} h={26} tone={tone.good}>works</Cell></>;
  const timer = (y, from, to) => <><path d={`M${px(from) + 1} ${y - 5}v10M${px(to) - 1} ${y - 5}v10M${px(from) + 1} ${y}H${px(to) - 1}`} stroke={tone.swap} strokeWidth="2.4" /><Label x={(px(from) + px(to)) / 2} y={y - 9} size={13} tone={tone.swap}>{to - from} ms</Label></>;
  return <>
    <Head y={16}>Timer outside, retry inside</Head><Label x={102} y={52} anchor="end" size={13}>timer</Label>{timer(48, 0, 13)}<Label x={102} y={80} anchor="end" size={13}>attempts</Label>{tries(62)}{scale(98)}
    <Rule y={128} /><Head y={150}>Retry outside, timer inside</Head><Label x={102} y={186} anchor="end" size={13}>timer</Label>{timer(182, 0, 5)}{timer(182, 5, 13)}<Label x={102} y={214} anchor="end" size={13}>attempts</Label>{tries(196)}{scale(232)}<Note x={260} y={251}>ms</Note>
  </>;
}

function DrawTheGroup() {
  const node = (x, y, name, order, colour) => <g><Cell x={x - 34} y={y} w={68} h={30} tone={colour}>{name}</Cell><circle cx={x + 34} cy={y} r="10" fill={c.plot} stroke={tone.call} strokeWidth="1.8" /><Label x={x + 34} y={y + 4.8} size={13} mono halo="none">{order}</Label></g>;
  const line = (x1, y1, x2, y2) => <Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={tone.call} width={1.8} />;
  return <>
    <Head y={16}>Who asks whom to draw</Head>{line(112, 62, 58, 88)}{line(112, 62, 166, 88)}{line(166, 122, 112, 152)}{line(166, 122, 212, 152)}{node(112, 30, 'group', 1, tone.stored)}{node(50, 92, 'note', 2, tone.part)}{node(166, 92, 'group', 3, tone.stored)}{node(112, 156, 'box', 4, tone.part)}{node(204, 156, 'label', 5, tone.part)}
    <Head x={268} y={16}>What appears</Head><rect x="268" y="30" width="124" height="156" rx="4" fill="none" stroke={tone.stored} strokeWidth="1.6" strokeDasharray="5 4" /><EditorNote x={284} y={42} w={52} h={36} /><rect x="282" y="94" width="98" height="80" fill="none" stroke={tone.stored} strokeWidth="1.6" strokeDasharray="5 4" /><EditorRect x={294} y={104} w={72} h={28} /><Label x={330} y={160} size={13}>Hall</Label>
  </>;
}

function OneOutlineTwoPlaces() {
  const px = value => 30 + value * 5.6;
  return <>
    <Triangle x={200} y={40} colour={tone.stored} size={38} /><Label x={234} y={38} anchor="start" size={13} tone={tone.stored}>one outline, stored once</Label><Note x={234} y={56} anchor="start">nobody may edit it</Note>
    <Arrow x1={px(20)} y1={108} x2={184} y2={68} color={tone.rest} /><Arrow x1={px(50)} y1={108} x2={216} y2={68} color={tone.rest} /><Triangle x={px(20)} y={134} /><rect x={px(20) - 24} y="112" width="48" height="42" rx="3" fill="none" stroke={tone.call} strokeWidth="2" strokeDasharray="5 3" /><Triangle x={px(50)} y={134} /><Triangle x={px(10)} y={134} colour={tone.rest} dash="3 3" fill={0} />
    <Ruler y={166} px={px} to={60} step={10} /><Label x={px(20)} y={208} size={13}>A: 20, selected</Label><Label x={px(50)} y={208} size={13}>B: 50</Label><Note x={px(8)} y={104}>was 10</Note>
  </>;
}

function TwoSidesOneBridge() {
  const shapes = [[(x, y) => <EditorRect x={x} y={y} w={34} h={24} />, 'box'], [(x, y) => <Label x={x + 17} y={y + 18} size={15}>Hall</Label>, 'label']]; const targets = [['screen', 'pixels'], ['file', 'lines']];
  return <>
    <Head y={16}>Shapes</Head>{shapes.map(([draw, name], index) => <g key={name}><rect x="8" y={28 + index * 62} width="84" height="50" rx="4" fill={tone.part} fillOpacity=".06" stroke={tone.part} strokeWidth="1.6" />{draw(33, 34 + index * 62)}<Note x={50} y={74 + index * 62}>{name}</Note><Arrow x1={94} y1={53 + index * 62} x2={142} y2={76 + index * 16} color={tone.call} /></g>)}
    <Cell x={146} y={58} w={108} h={52} tone={tone.swap} strong/><Lines x={200} y={80} lines={['drawBox', 'drawText']} mono halo="none" /><Label x={200} y={48} size={13} tone={tone.swap}>shared interface</Label>
    <Head x={308} y={16}>Renderers</Head>{targets.map(([name, how], index) => <g key={name}><Arrow x1={256} y1={76 + index * 16} x2={304} y2={53 + index * 62} color={tone.call} /><rect x="308" y={28 + index * 62} width="84" height="50" rx="4" fill={tone.part} fillOpacity=".06" stroke={tone.part} strokeWidth="1.6" /><Label x={350} y={49 + index * 62} size={13}>{name}</Label><Note x={350} y={67 + index * 62}>{how}</Note></g>)}<Note x={200} y={160}>2 + 2 parts give 4 combinations</Note>
  </>;
}

function RestoreWhatWasThere() {
  const px = value => 24 + value * 23;
  return <>
    <Ruler y={96} px={px} to={15} step={5} /><EditorRect x={px(4)} y={62} w={30} h={26} dash="4 3" colour={tone.rest} /><EditorRect x={px(10)} y={62} w={30} h={26} /><Pointer x={px(4)} y={58} length={16} tone={tone.rest} label="start 4" /><Pointer x={px(13)} y={58} length={34} tone={tone.call} label="asked: 13" /><Pointer x={px(10)} y={58} length={16} tone={tone.good} label="landed 10" dx={-14} />
    <Rule y={128} /><Label x={8} y={154} anchor="start" size={13}>Undo by calculation:</Label><Label x={160} y={154} anchor="start" size={13} mono>10 − 9 = 1</Label><Cross x={272} y={149} /><Label x={8} y={184} anchor="start" size={13}>Undo from the record:</Label><Slots x={160} y={166} w={92} h={28} items={['before: 4', 'after: 10']} tone={tone.stored} /><Tick x={362} y={180} />
  </>;
}

function SameDragThreeRules() {
  const px = value => 150 + value * 13;
  const rows = [['grid', 'nearest', 10], ['guide', 'line at 12', 12], ['free', 'as it is', 13]];
  return <>
    <path d={`M${px(13)} 26V166`} stroke={tone.call} strokeWidth="1.8" strokeDasharray="5 4" /><Label x={px(13)} y={17} size={13} tone={tone.call}>dragged to 13</Label>
    {rows.map(([name, how, at], index) => { const y = 34 + index * 46; return <g key={name}><Cell x={8} y={y} w={56} h={32} tone={tone.swap} strong>{name}</Cell><Note x={72} y={y + 21} anchor="start">{how}</Note><path d={`M${px(0)} ${y + 26}H${px(18)}`} stroke={tone.rest} />{(name === 'grid' ? [0, 10] : name === 'guide' ? [12] : []).map(mark => <path key={mark} d={`M${px(mark)} ${y}v32`} stroke={tone.swap} strokeWidth="1.8" />)}<circle cx={px(at)} cy={y + 26} r="6" fill={tone.good} /><Label x={px(at) - 10} y={y + 16} anchor="end" size={13} mono>{at}</Label></g>; })}
    <Ruler y={182} px={px} to={18} step={5} />
  </>;
}

function FirstWhoCanHelp() {
  const row = (y, title, answers) => <g><Head y={y}>{title}</Head>{['handle', 'shape', 'canvas'].map((name, index) => { const answer = answers[index]; return <g key={name}><Cell x={8 + index * 136} y={y + 14} w={92} h={34} tone={answer === 'takes it' ? tone.good : answer === 'passes' ? tone.part : tone.rest} strong={answer === 'takes it'} dash={answer ? undefined : '3 4'}>{name}</Cell>{index < 2 && answer === 'passes' && <Arrow x1={102 + index * 136} y1={y + 31} x2={140 + index * 136} y2={y + 31} color={tone.call} />}<Label x={54 + index * 136} y={y + 65} size={13} tone={answer === 'takes it' ? tone.good : c.muted}>{answer ?? 'not asked'}</Label></g>; })}</g>;
  return <>{row(16, 'Drag that starts on the resize handle', ['takes it'])}<Rule y={96} />{row(118, 'Drag that starts on empty ground', ['passes', 'passes', 'takes it'])}</>;
}

function SaveThenTell() {
  const part = (y, title, savedAt, told, later, answer, colour) => <g transform={`translate(0 ${y})`}><Head y={16}>{title}</Head><Lanes lanes={[{ name: 'Connection' }, { name: 'Badge' }, { name: 'Chart' }]} x={90} w={294} y={46} gap={48} foot={0} domain={[0, 100]} spans={[{ lane: 0, from: 0, to: savedAt, tone: tone.stored, label: 'connecting' }, { lane: 0, from: savedAt + 0.6, to: 100, tone: tone.stored, label: 'idle' }]}>{(px, laneY) => [[1, told], [2, later]].map(([lane, at]) => { const [top, low] = [laneY(0) + 11, laneY(lane)]; return <g key={lane}><Arrow x1={px(at)} y1={top} x2={px(at + 5)} y2={low - 2} color={tone.call} /><Arrow x1={px(at + 7)} y1={low} x2={px(at + 12)} y2={top} color={tone.call} /><Arrow x1={px(at + 14)} y1={top} x2={px(at + 19)} y2={low - 2} color={colour} /><Label x={px(at) - (lane === 1 ? 4 : -6)} y={laneY(lane) - 18} anchor="end" size={13}>changed!</Label>{lane === 1 ? <Label x={px(at + 19)} y={low - 18} anchor="start" size={13}>{answer}</Label> : <Label x={px(at + 15)} y={low + 20} size={13}>{answer}</Label>}</g>; })}</Lanes></g>;
  return <>{part(0, 'Save first, then tell', 28, 34, 72, '“idle”', tone.good)}<Rule y={174} />{part(180, 'Tell first, then save', 86, 14, 64, '“connecting”', tone.fault)}</>;
}

function TheModeDecides() {
  return <>
    <Label x={92} y={24} anchor="end" size={13}>Cancel</Label><Arrow x1={98} y1={19} x2={144} y2={19} color={tone.call} /><Cell x={148} y={4} w={108} h={32} tone={tone.part} strong>connection</Cell><Arrow x1={202} y1={38} x2={202} y2={73} color={tone.swap} width={3} /><Label x={212} y={60} anchor="start" size={13} tone={tone.swap}>current mode</Label>
    {[['idle', 8, 92, 'ignored'], ['connecting', 150, 104, 'stops trying'], ['ready', 312, 80, 'closes it']].map(([name, x, w, does], index) => <g key={name}><Cell x={x} y={76} w={w} h={72} tone={tone.stored} strong={index === 1} /><Label x={x + w / 2} y={95} size={13} weight={700}>{name}</Label><Lines x={x + w / 2} y={118} lines={['Cancel:', does]} /></g>)}
    <Arrow x1={102} y1={112} x2={146} y2={112} color={tone.call} /><Label x={124} y={104} size={13}>Open</Label><Arrow x1={256} y1={112} x2={308} y2={112} color={tone.good} /><Label x={283} y={104} size={13}>success</Label>
    <path d="M202 150V170H66V156M352 150V188H42V156" fill="none" stroke={tone.swap} strokeWidth="2.2" /><Arrow x1={66} y1={164} x2={66} y2={151} color={tone.swap} /><Arrow x1={42} y1={164} x2={42} y2={151} color={tone.swap} /><Label x={202} y={208} size={13}>after Cancel, the pointer moves to idle</Label>
  </>;
}

function HubNotWeb() {
  const around = [[60, 34, 'toolbar'], [150, 34, 'canvas'], [60, 128, 'inspector'], [150, 128, 'menu']];
  const web = around.flatMap(([x1, y1], index) => around.slice(index + 1).map(([x2, y2]) => <path key={x1 + '-' + y1 + x2 + y2} d={`M${x1} ${y1 + 14}L${x2} ${y2 + 14}`} stroke={tone.fault} strokeWidth="1.8" />));
  return <>
    <Head y={16}>Everyone calls everyone</Head>{web}{around.map(([x, y, name]) => <Cell key={name} x={x - 42} y={y} w={84} h={30} tone={tone.part}>{name}</Cell>)}<Label x={104} y={182} size={13}>6 connections</Label><path d="M204 8V188" stroke={c.line} strokeWidth="1.5" />
    <Head x={216} y={16}>A mediator in the middle</Head>{around.map(([x, y]) => <path key={x + ':' + y} d={`M${x + 200} ${y + 14}L305 96`} stroke={tone.call} strokeWidth="1.8" />)}{around.map(([x, y, name]) => <Cell key={name} x={x + 158} y={y} w={84} h={30} tone={tone.part}>{name}</Cell>)}<Cell x={260} y={81} w={90} h={30} tone={tone.swap} strong>controller</Cell><Label x={305} y={182} size={13}>4 connections</Label>
  </>;
}

function OneStepIsOpen() {
  return <>
    <Head y={16}>The parent fixes the order</Head>{['read', 'validate', 'publish'].map((name, index) => <g key={name}><Cell x={8 + index * 136} y={30} w={104} h={36} tone={index ? tone.part : tone.swap} dash={index ? undefined : '5 4'} strong={!index}>{name}</Cell>{index < 2 && <Arrow x1={114 + index * 136} y1={48} x2={140 + index * 136} y2={48} color={tone.call} />}</g>)}
    {[['text file', 8], ['binary file', 118]].map(([name, x], index) => <g key={name}><Arrow x1={x + 50} y1={110} x2={48 + index * 26} y2={70} color={tone.swap} dashed="5 4" /><Cell x={x} y={112} w={100} h={32} tone={tone.swap}>{name}</Cell></g>)}<Lines x={236} y={122} anchor="start" lines={['A subclass fills in', 'only the open step.']} />
  </>;
}

function OneAtATime() {
  return <>
    <Head y={16}>The tree stays private</Head><Arrow x1={76} y1={60} x2={40} y2={84} color={tone.rest} /><Arrow x1={76} y1={60} x2={112} y2={84} color={tone.rest} /><Arrow x1={112} y1={118} x2={82} y2={140} color={tone.rest} /><Arrow x1={112} y1={118} x2={142} y2={140} color={tone.rest} />
    {[[76, 30, 'A'], [40, 88, 'B'], [112, 88, 'C'], [82, 144, 'D'], [142, 144, 'E']].map(([x, y, name]) => <Cell key={name} x={x - 18} y={y} w={36} h={28} tone={tone.stored} mono>{name}</Cell>)}
    <Head x={190} y={16}>The caller gets a sequence</Head><Slots x={190} y={34} w={40} h={34} items={['A', 'B', { label: 'C', strong: true }, { label: '', dash: '3 4', tone: tone.rest }, { label: '', dash: '3 4', tone: tone.rest }]} tone={tone.good} mono /><Arrow x1={290} y1={106} x2={290} y2={72} color={tone.call} /><Label x={290} y={124} size={13} mono>next()</Label><Lines x={190} y={156} anchor="start" lines={['still to come: D and E,', 'the children of C']} weight={550} />
  </>;
}

export default {
  'pat-structural-adapter-facade-proxy': [160, TranslateBothWays],
  'one-call-three-steps': [164, OneCallThreeSteps],
  'open-on-first-call': [218, OpenOnFirstCall],
  'what-the-timer-sees': [260, WhatTheTimerSees],
  'draw-the-group': [196, DrawTheGroup],
  'pat-structural-decorator-composite': [218, OneOutlineTwoPlaces],
  'two-sides-one-bridge': [170, TwoSidesOneBridge],
  'pat-behavioral-strategy-command': [204, RestoreWhatWasThere],
  'same-drag-three-rules': [212, SameDragThreeRules],
  'first-who-can-help': [194, FirstWhoCanHelp],
  'pat-behavioral-observer-state': [352, SaveThenTell],
  'the-mode-decides': [218, TheModeDecides],
  'hub-not-web': [192, HubNotWeb],
  'one-step-is-open': [152, OneStepIsOpen],
  'one-at-a-time': [184, OneAtATime],
};
