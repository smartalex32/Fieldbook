import React from 'react';
import { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Bolt, Cell, Disc, Head, Lines, Note, Padlock, Page, Person, Rule, tone } from '../parts.jsx';

function TwoRecordsDisagree() {
  return <>
    <Person x={40} y={40} tone={tone.first} /><Note x={40} y={72}>worker 1</Note>
    <path d="M62 40H186" stroke={tone.first} strokeWidth="2.6" /><Bolt x={198} y={40} /><Label x={214} y={45} anchor="start" size={13} tone={tone.stop}>crash</Label>
    <Arrow x1={110} y1={40} x2={110} y2={98} color={tone.first} width={2.6} /><Label x={118} y={84} anchor="start" size={13}>1. save result</Label>
    <Wire d="M240 60V96" tone={c.muted} dash="4 4" /><Lines x={250} y={74} anchor="start" lines={['2. mark done:', 'never sent']} tone={c.muted} />
    <Page x={40} y={104} w={140} h={58} tone={tone.saved} strong title="Result store" lines={['fixture v4 is here']} />
    <Page x={214} y={104} w={140} h={58} tone={tone.limit} title="Job record" lines={['fixture: running']} />
    <Person x={197} y={208} tone={tone.second} /><Note x={220} y={214} anchor="start">worker 2 reads both</Note>
    <Arrow x1={130} y1={166} x2={176} y2={196} color={tone.saved} /><Arrow x1={264} y1={166} x2={218} y2={196} color={tone.limit} />
  </>;
}

function ThreeCrashMoments() {
  const rows = [[74, 'empty', 'do the work', tone.code], [142, 'fixture v4', 'mark it done', tone.saved], [198, 'fixture v4', 'nothing to do', tone.saved]];
  return <>
    {[['starts', 26], ['saves', 108], ['marks', 176]].map(([text, x]) => <Note key={text} x={x} y={18}>{text}</Note>)}<Note x={258} y={18}>store holds</Note><Note x={346} y={18}>so</Note>
    {rows.map(([crash, store, next, colour], index) => {
      const y = 52 + index * 56;
      return <g key={index}>
        <path d={`M20 ${y}H${crash}`} stroke={tone.first} strokeWidth="3" />{crash < 190 && <path d={`M${crash} ${y}H190`} stroke={c.grid} strokeWidth="2" />}
        {[108, 176].map(x => x < crash ? <Disc key={x} x={x} y={y} r={8} tone={tone.proof}><Tick x={x} y={y} size={4} /></Disc> : <circle key={x} cx={x} cy={y} r="7" fill={c.plot} stroke={c.muted} strokeDasharray="3 3" />)}
        <Bolt x={crash} y={y} /><Cell x={216} y={y - 15} w={84} h={30} tone={colour} dash={index ? undefined : '4 3'}>{store}</Cell>
        <Label x={308} y={y + 5} anchor="start" size={13}>{next}</Label>
        <Note x={20} y={y + 26} anchor="start">job says {index === 2 ? '“done”' : '“running”'}</Note>
      </g>;
    })}
  </>;
}

function Snapshot() {
  return <>
    {[['source check', 8, 128, tone.first], ['fixture', 140, 96, tone.second]].map(([name, x, w, colour]) => <Cell key={name} x={x} y={28} w={w} h={34} tone={colour} strong>{name}</Cell>)}
    <Bolt x={248} y={45} /><Cell x={262} y={28} w={130} h={34} tone={tone.code} dash="4 3">join</Cell>
    <path d="M138 20V80" stroke={tone.saved} strokeWidth="3" /><Label x={146} y={82} anchor="start" size={13} tone={tone.saved}>checkpoint</Label><Label x={392} y={82} anchor="end" size={13} tone={tone.stop}>worker lost</Label>
    <path d="M138 80V104" stroke={tone.saved} strokeWidth="2" />
    <Page x={56} y={104} w={202} h={128} tone={tone.saved} title="Run 7, workflow v2" lines={['source: done, note-v3', 'fixture: running', 'spent: 3 of 9 cents', 'last event: number 14']} gap={21} />
    <Arrow x1={262} y1={164} x2={316} y2={164} color={tone.saved} width={2.6} /><Person x={346} y={164} tone={tone.second} /><Lines x={346} y={196} lines={['new worker', 'reads this first']} tone={c.muted} />
  </>;
}

function ReplayHistory() {
  const x = [70, 178, 286];
  const row = (y, texts, colours) => texts.map((text, index) => <Cell key={index} x={x[index]} y={y} w={102} h={36} tone={colours[index]} strong>{text}</Cell>);
  const fits = (y, index, good) => <g key={index}><path d={`M${x[index] + 51} ${y - 18}V${y + 18}`} stroke={good ? tone.proof : tone.stop} strokeWidth="2" strokeDasharray={good ? undefined : '4 3'} />
    <Disc x={x[index] + 51} y={y} r={10} tone={good ? tone.proof : tone.stop}>{good ? <Tick x={x[index] + 51} y={y} size={4.5} /> : <Cross x={x[index] + 51} y={y} size={4.5} />}</Disc></g>;
  return <>
    {['1 check', '2 answer', '3 next step'].map((text, index) => <Note key={text} x={x[index] + 51} y={18}>{text}</Note>)}
    <Lines x={8} y={44} anchor="start" lines={['replay', 'reads it']} />{row(28, ['file is fine', '“fixture”', 'save v4'], [tone.code, tone.saved, tone.second])}
    {[0, 1, 2].map(index => fits(83, index, true))}
    <rect x="4" y="96" width="390" height="50" rx="5" fill={tone.saved} fillOpacity=".08" stroke={tone.saved} strokeWidth="2" /><Label x={10} y={126} anchor="start" size={13} weight={700} tone={tone.saved}>History</Label>
    {row(103, ['file is fine', '“fixture”', 'v4 saved'], [tone.saved, tone.saved, tone.saved])}
    {[0, 1, 2].map(index => fits(165, index, index === 0))}
    <Lines x={8} y={204} anchor="start" lines={['replay', 'asks', 'again']} />{row(188, ['file is fine', '“source”', 'read source'], [tone.code, tone.first, tone.first])}
  </>;
}

function ThreeDrawers() {
  const rows = [['v4', 'mark it done', tone.proof], ['', 'send again, same key', tone.limit], ['v5', 'stop and ask', tone.stop]];
  return <>
    <Page x={8} y={68} w={112} h={76} tone={tone.saved} title="Checkpoint" lines={['write v4:', 'running']} /><Label x={64} y={164} size={13}>key: run 7</Label>
    <Head x={196} y={20} anchor="middle">Drawer “run 7”</Head><Head x={322} y={20} anchor="middle">Next step</Head>
    {rows.map(([content, next, colour], index) => {
      const y = 36 + index * 60;
      return <g key={index}>
        <Arrow x1={124} y1={106} x2={146} y2={y + 22} color={c.muted} head={6} />
        <path d={`M152 ${y}V${y + 42}H240V${y}`} fill={colour} fillOpacity=".08" stroke={colour} strokeWidth="2" />
        {content ? <Page x={168} y={y + 6} w={56} h={30} tone={colour} strong lines={[content]} /> : <Note x={196} y={y + 26}>empty</Note>}
        <Label x={252} y={y + 26} anchor="start" size={13} tone={colour}>{next}</Label>
      </g>;
    })}
  </>;
}

function SameKeyNewKey() {
  const side = (x, title, key, cards, colour) => <g>
    <Head x={x + 92} y={16} anchor="middle">{title}</Head><Note x={x} y={36} anchor="start">Worker</Note><Note x={x + 100} y={36}>Store</Note>
    <path d={`M${x + 16} 44V222`} stroke={tone.first} strokeWidth="2.4" /><path d={`M${x + 100} 44V222`} stroke={tone.saved} strokeWidth="2.4" />
    <Label x={x + 58} y={58} size={13}>key 7</Label><Arrow x1={x + 18} y1={66} x2={x + 96} y2={66} color={tone.first} />
    <Page x={x + 112} y={52} w={68} h={34} tone={tone.saved} strong lines={['fixture']} />
    <path d={`M${x + 98} 98H${x + 64}`} stroke={tone.stop} strokeWidth="2.4" strokeDasharray="5 4" /><Cross x={x + 54} y={98} size={6} /><Note x={x + 58} y={120} tone={tone.stop}>reply lost</Note>
    <Label x={x + 58} y={152} size={13}>{key}</Label><Arrow x1={x + 18} y1={160} x2={x + 96} y2={160} color={tone.first} />
    {cards === 2 ? <Page x={x + 112} y={146} w={68} h={34} tone={tone.stop} strong lines={['fixture']} /> : <><path d={`M${x + 104} 160H${x + 146}V98`} fill="none" stroke={tone.proof} strokeWidth="2.4" /><path d={`M${x + 139} 102l7 -10l7 10`} fill="none" stroke={tone.proof} strokeWidth="2.4" /></>}
    <Label x={x + 142} y={206} size={13} tone={colour}>{cards === 1 ? 'one record' : 'two records'}</Label>
  </g>;
  return <>{side(8, 'Same key', 'key 7', 1, tone.proof)}{side(210, 'New key', 'key 8', 2, tone.stop)}<path d="M200 8V222" stroke={c.line} /></>;
}

const together = [2, 6, 11];
const apart = [[1.1, 4.1, 9.2], [1.7, 5.5, 10.4], [0.8, 3.6, 7.4], [1.9, 4.9, 9.8], [1.4, 5.1, 8.3]];

function SpreadRetries() {
  const px = seconds => 78 + seconds * 25;
  const chart = (y, title, times) => <g>
    <Head y={y}>{title}</Head>
    {times.map((row, worker) => <g key={worker}><path d={`M${px(0)} ${y + 20 + worker * 14}H${px(12)}`} stroke={c.grid} />
      {row.map(at => <circle key={at} cx={px(at)} cy={y + 20 + worker * 14} r="5" fill={tone.first} />)}</g>)}
    <Lines x={8} y={y + 44} anchor="start" lines={['5 workers']} tone={c.muted} />
  </g>;
  return <>
    {together.map(at => <rect key={at} x={px(at) - 10} y="28" width="20" height="74" fill={tone.stop} fillOpacity=".14" />)}
    {chart(18, 'Everyone waits the same time', Array(5).fill(together))}
    {chart(130, 'Each wait has a random part', apart)}
    {[0, 2, 4, 6, 8, 10, 12].map(second => <Note key={second} x={px(second)} y={224} mono>{second}</Note>)}<Note x={px(6)} y={242}>seconds after the first failure</Note>
  </>;
}

function RetrySchedule() {
  const px = second => 14 + second * 15.4;
  const calls = [0, 5, 12, 20];
  const waits = [[3, 2], [8, 4], [15, 5]];
  return <>
    {calls.map((start, index) => <g key={start}><Cell x={px(start) + 1} y={52} w={44} h={36} tone={index === 3 ? tone.stop : tone.first} strong={index < 3} dash={index === 3 ? '4 3' : undefined}>call {index + 1}</Cell></g>)}
    {waits.map(([start, length]) => <g key={start}><path d={`M${px(start) + 2} 70H${px(start + length) - 2}`} stroke={tone.limit} strokeWidth="6" strokeOpacity=".7" /><Label x={px(start + length / 2)} y={112} size={13} tone={tone.limit}>{length} s</Label></g>)}
    <path d={`M${px(20)} 30V140`} stroke={c.ink} strokeWidth="2.4" /><Label x={px(20) - 6} y={36} anchor="end" size={13}>deadline 20 s</Label>
    <path d={`M${px(0)} 134H${px(23)}`} stroke={c.axis} />{[0, 5, 10, 15, 20].map(second => <g key={second}><path d={`M${px(second)} 130v8`} stroke={c.axis} /><Note x={px(second)} y={154} mono>{second}</Note></g>)}
    <Note x={px(10)} y={172}>seconds</Note><Label x={392} y={112} anchor="end" size={13} tone={tone.stop}>too late</Label>
  </>;
}

function Tool({ x, y, missing }) {
  return missing ? <Label x={x} y={y + 5} size={13} tone={tone.stop}>no tool</Label> : <Label x={x} y={y + 5} size={13} tone={tone.proof}>test tool</Label>;
}

function InsideTheWall() {
  const runner = (x, y, name, colour, dash) => <Cell x={x} y={y} w={104} h={40} tone={colour} dash={dash}>{name}</Cell>;
  return <>
    <rect x="8" y="30" width="246" height="194" rx="6" fill={tone.code} fillOpacity=".06" stroke={tone.code} strokeWidth="4" /><Head x={18} y={20}>Inside our own network</Head><Head x={326} y={20} anchor="middle">Outside</Head>
    <Page x={20} y={100} w={82} h={54} tone={tone.first} strong title="Task" lines={['private']} />
    {runner(138, 48, 'Runner L', tone.stop, '4 3')}<Bolt x={232} y={50} /><Tool x={190} y={102} /><Arrow x1={106} y1={112} x2={134} y2={80} color={tone.stop} dashed="4 3" /><Label x={96} y={76} anchor="end" size={13} tone={tone.stop}>down</Label>
    {runner(138, 150, 'Runner S', tone.code)}<Tool x={190} y={206} missing /><Arrow x1={106} y1={142} x2={134} y2={164} color={c.muted} dashed="4 3" />
    {runner(278, 100, 'Runner H', tone.code)}<Tool x={330} y={156} /><path d="M106 127H236" stroke={tone.stop} strokeWidth="2.4" strokeDasharray="5 4" /><Cross x={252} y={127} />
  </>;
}

function WhyItFailed() {
  const rows = [['L is down', 'use another runner', tone.proof], ['H refused the job', 'change the job, not the runner', tone.limit], ['no answer after “save”', 'look in the store first', tone.saved]];
  return <>
    {rows.map(([what, next, colour], index) => {
      const y = 38 + index * 76;
      return <g key={what}>
        <Head y={y - 18}>{what}</Head><Page x={8} y={y - 8} w={44} h={36} tone={tone.first} lines={['job']} /><Arrow x1={56} y1={y + 10} x2={index === 2 ? 148 : 92} y2={y + 10} color={tone.first} />
        {index === 0 && <><Cell x={96} y={y - 6} w={40} h={32} tone={tone.stop} dash="4 3">L</Cell><Wire d={`M74 ${y + 10}V${y + 34}H152V${y + 10}H166`} tone={colour} width={2.2} /><Cell x={168} y={y - 6} w={40} h={32} tone={colour} strong>H</Cell></>}
        {index === 1 && <><Padlock x={108} y={y + 8} /><Cell x={128} y={y - 6} w={40} h={32} tone={tone.code}>H</Cell></>}
        {index === 2 && <><path d={`M152 ${y - 8}V${y + 28}H200V${y - 8}`} fill={tone.saved} fillOpacity=".12" stroke={tone.saved} strokeWidth="2" /><Label x={176} y={y + 16} size={18} tone={tone.saved}>?</Label></>}
        <Label x={220} y={y + 8} anchor="start" size={13} tone={colour}>{index === 1 ? 'change the job,' : next}</Label>{index === 1 && <Label x={220} y={y + 25} anchor="start" size={13} tone={colour}>not the runner</Label>}
        {index < 2 && <Rule y={y + 40} />}
      </g>;
    })}
  </>;
}

function SameTasksTwoRunners() {
  const row = (y, name, price, passes) => <g>
    <Label x={8} y={y + 22} anchor="start" size={13} weight={700}>{name}</Label>
    {[0, 1, 2, 3, 4].map(task => <g key={task}><Cell x={84 + task * 42} y={y} w={36} h={34} tone={passes[task] ? tone.proof : tone.stop} strong={!passes[task]} />{passes[task] ? <Tick x={102 + task * 42} y={y + 17} size={6} /> : <Cross x={102 + task * 42} y={y + 17} size={6} />}</g>)}
    <Label x={392} y={y + 14} anchor="end" size={13}>{passes.filter(Boolean).length} of 5</Label><Label x={392} y={y + 31} anchor="end" size={13} tone={tone.limit}>{price * 5} cents</Label>
  </g>;
  return <>
    {[1, 2, 3, 4, 5].map(task => <Note key={task} x={60 + task * 42} y={20} mono>{task}</Note>)}<Note x={8} y={20} anchor="start">test task</Note>
    {row(30, 'Runner L', 2, [1, 1, 1, 1, 1])}{row(82, 'Runner H', 4, [1, 1, 0, 1, 1])}
    <Page x={84} y={136} w={246} h={62} tone={tone.saved} title="Saved with the run" lines={['switched L to H: L was down']} />
  </>;
}

function BalanceRace() {
  const purse = (x, y, count, w = 14) => Array.from({ length: count }, (_, index) => <circle key={index} cx={x + index * w} cy={y} r="5.5" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="1.6" />);
  return <>
    <Head y={18}>Look first, pay later</Head>{purse(170, 40, 5)}<Label x={250} y={45} anchor="start" size={13}>5 cents</Label>
    <Person x={36} y={62} tone={tone.first} /><Person x={364} y={62} tone={tone.second} /><Lines x={62} y={62} anchor="start" lines={['“5 left,', 'I need 4”']} /><Lines x={338} y={62} anchor="end" lines={['“5 left,', 'I need 4”']} />
    <Arrow x1={126} y1={72} x2={160} y2={92} color={tone.first} /><Arrow x1={274} y1={72} x2={240} y2={92} color={tone.second} /><Label x={200} y={104} size={13} tone={tone.stop}>8 spent, 3 too many</Label>
    <Rule y={120} />
    <Head y={142}>Check and reserve in one step</Head>{purse(170, 164, 5)}<path d="M164 164H218" stroke={tone.first} strokeWidth="3" /><Label x={250} y={169} anchor="start" size={13}>4 reserved, 1 left</Label>
    <Person x={36} y={190} tone={tone.first} /><Label x={62} y={196} anchor="start" size={13} tone={tone.proof}>starts</Label><Person x={364} y={204} tone={tone.second} /><Label x={338} y={210} anchor="end" size={13} tone={tone.limit}>waits: 1 is not 4</Label>
  </>;
}

function PriceAsArea() {
  const px = tokens => 52 + tokens * 0.118;
  const py = rate => 178 - rate * 22;
  const block = (from, tokens, rate, colour, name) => <g><rect x={px(from)} y={py(rate)} width={tokens * 0.118} height={rate * 22} fill={colour} fillOpacity=".2" stroke={colour} strokeWidth="2" />
    <Label x={px(from + tokens / 2)} y={py(rate / 2) + (rate > 3 ? -2 : 5)} size={13} halo="none">{name}</Label></g>;
  return <>
    <Lines x={8} y={16} anchor="start" lines={['cents per', '1,000 tokens']} tone={c.muted} />
    {[0, 2, 4, 6].map(rate => <g key={rate}><path d={`M52 ${py(rate)}H360`} stroke={rate ? c.grid : c.axis} /><Note x={44} y={py(rate) + 5} anchor="end" mono>{rate}</Note></g>)}
    {block(0, 2000, 2, tone.first, 'input: 4 cents')}{block(2000, 500, 6, tone.second, '3 cents')}<Label x={px(2250)} y={py(6) - 8} size={13} tone={tone.second}>output</Label>
    {[[0, '0'], [1000, '1,000'], [2000, '2,000'], [2500, '2,500']].map(([at, text]) => <Note key={at} x={px(at) + (at === 2500 ? 10 : at === 2000 ? -6 : 0)} y={196} mono>{text}</Note>)}<Note x={px(1250)} y={214}>tokens</Note>
    <Label x={184} y={64} size={13}>area = price, 7 cents in all</Label>
  </>;
}

function ExpiredJob() {
  const px = minute => 88 + minute * 14.4;
  const lane = (y, title, stop) => <g>
    <Head y={y}>{title}</Head><Note x={80} y={y + 32} anchor="end">worker</Note>
    <Cell x={px(0)} y={y + 14} w={px(10) - px(0) - 2} h={28} tone={tone.first} strong>old job</Cell>
    {stop > 10 && <Cell x={px(10)} y={y + 14} w={px(stop) - px(10) - 2} h={28} tone={tone.stop} strong>useless</Cell>}
    <Cell x={px(stop)} y={y + 14} w={px(stop + 5) - px(stop) - 2} h={28} tone={tone.proof} strong>next job</Cell>
  </g>;
  return <>
    {lane(20, 'Nobody cancels it', 16)}{lane(96, 'Cancelled at its deadline', 10)}
    <path d={`M${px(10)} 26V170`} stroke={c.ink} strokeWidth="2" strokeDasharray="5 4" />
    {[0, 5, 10, 15, 20].map(minute => <Note key={minute} x={px(minute)} y={186} mono>{minute}</Note>)}<Note x={px(10)} y={204}>minutes</Note>
  </>;
}

export default {
  'what-survives-a-crash': [236, TwoRecordsDisagree],
  'three-crash-moments': [200, ThreeCrashMoments],
  'checkpoint-and-resume': [240, Snapshot],
  'replay-history': [246, ReplayHistory],
  'three-drawers': [214, ThreeDrawers],
  'idempotency-and-backoff': [228, SameKeyNewKey],
  'spread-retries': [250, SpreadRetries],
  'retry-schedule': [180, RetrySchedule],
  'provider-fallback': [232, InsideTheWall],
  'why-it-failed': [230, WhyItFailed],
  'same-tasks-two-runners': [206, SameTasksTwoRunners],
  'admission-and-resource-budgets': [226, BalanceRace],
  'price-as-area': [222, PriceAsArea],
  'expired-job': [212, ExpiredJob],
};
