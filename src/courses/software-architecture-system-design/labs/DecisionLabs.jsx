import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Cross, Curve, Drawing, FigurePlot, Head, Label, LaneLab, Note, Outcome, Page, PlotStage, Region, Rule, Segmented, Select, Slider, StagePair, Tick, tone,
} from './kit.jsx';
import { cancelRequest, compareDesigns, cutoverMinutes, cutoverReturn, cutoverRun, poolSize, serviceDays, serviceWindow } from './models.js';

const percent = value => `${(value * 100).toFixed(1)}%`;
const duration = seconds => seconds < 60 ? `${seconds} s` : `${seconds / 60} min`;

export function TimelyLab() {
  const [day, setDay] = useState('pool');
  const [limit, setLimit] = useState(0.4);
  const [countTimeouts, setCount] = useState(false);
  const { replies, unanswered, busy, oldest } = serviceDays[day];
  const result = serviceWindow(day, limit, countTimeouts);
  const met = result.rate >= 0.99;
  return <LaneLab caption="Each day has 100 invented bookings. The promise is that 99% are confirmed inside the limit. The pool holds 12 connections to the booking store.">
    <ControlGroup title="The day">
      <Select name="What happened" value={day} onChange={setDay} options={Object.entries(serviceDays).map(([id, { name }]) => [id, name])} />
    </ControlGroup>
    <StagePair>
      <PlotStage formula="what readers saw" status={met ? 'Promise kept' : 'Promise missed'} tone={met ? 'success' : 'danger'}>
        <Drawing maxWidth={480} height={250} label={`${result.timely} of ${result.counted} counted bookings were confirmed inside ${limit.toFixed(2)} seconds. ${unanswered} had no reply.`}>
          {width => <><FigurePlot x={38} y={32} w={width - 104} h={160} xDomain={[0, 0.8]} yDomain={[0, 32]} xTicks={[0, 0.2, 0.4, 0.6, 0.8]} yTicks={[0, 10, 20, 30]} xLabel="seconds to a reply" yLabel="bookings">
            {(px, py) => <>{replies.map(([middle, count]) => { const good = middle < limit; return <rect key={middle} x={px(middle - 0.025) + 1} y={py(count)} width={px(0.05) - px(0) - 2} height={py(0) - py(count)} fill={good ? tone.good : tone.fault} fillOpacity=".45" stroke={good ? tone.good : tone.fault} />; })}<path d={`M${px(limit)} ${py(32)}V${py(0)}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" /><Label x={px(limit) + (limit > 0.5 ? -6 : 6)} y={py(29)} anchor={limit > 0.5 ? 'end' : 'start'} size={13} tone={tone.limit}>limit</Label></>}
          </FigurePlot>
            <rect x={width - 37} y={192 - unanswered * 5} width="24" height={Math.max(1, unanswered * 5)} fill={tone.fault} fillOpacity={countTimeouts ? 0.45 : 0.04} stroke={unanswered ? tone.fault : tone.rest} strokeDasharray={countTimeouts ? undefined : '3 3'} /><Label x={width - 25} y={186 - unanswered * 5} size={13} mono>{unanswered}</Label><Note x={width - 25} y={212}>none</Note></>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="inside the service" status={busy === poolSize ? 'Pool is full' : oldest > 60 ? 'Reminders pile up' : 'Nothing unusual'} tone={busy === poolSize || oldest > 60 ? 'signal' : 'success'}>
        <Drawing maxWidth={480} height={250} label={`${busy} of ${poolSize} connections are busy. The oldest unsent reminder is ${duration(oldest)} old.`}>
          {width => { const w = (width - 28) / 6; const bar = Math.max(3, Math.min(1, oldest / 480) * (width - 28)); return <><Head x={14} y={24}>Connections in use</Head>{Array.from({ length: poolSize }, (_, index) => <Cell key={index} x={14 + (index % 6) * w} y={36 + Math.floor(index / 6) * 32} w={w - 5} h={26} tone={index < busy ? busy === poolSize ? tone.fault : tone.part : tone.rest} strong={index < busy} dash={index < busy ? undefined : '3 3'} />)}<Label x={14} y={120} anchor="start" size={13}>{busy} of {poolSize}</Label>
            <Rule y={134} x1={14} x2={width - 14} /><Head x={14} y={160}>Oldest unsent reminder</Head><rect x="14" y="172" width={width - 28} height="24" rx="2" fill="none" stroke={tone.rest} strokeDasharray="3 3" /><rect x="14" y="172" width={bar} height="24" rx="2" fill={oldest > 60 ? tone.fault : tone.part} fillOpacity=".4" stroke={oldest > 60 ? tone.fault : tone.part} /><Label x={14} y={216} anchor="start" size={13}>{duration(oldest)}</Label><Note x={width - 14} y={216} anchor="end">8 min</Note></>; }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="How the promise is measured">
      <Slider name="Time limit" value={limit} min={0.2} max={0.8} step={0.05} format={value => value.toFixed(2) + ' s'} onChange={setLimit} />
      <ChipToggle label="Count bookings with no reply" checked={countTimeouts} onChange={setCount} />
    </ControlGroup>
    <Outcome items={[['Confirmed in time', `${result.timely} of ${result.counted}`], ['Timely rate', percent(result.rate)], ['Average reply', `${result.average.toFixed(2)} s`]]}>
      {unanswered && !countTimeouts ? `${unanswered} bookings had no reply at all and are missing from this rate. Count them, because their readers waited too.` : day === 'pool' ? 'The average looks fine. The slow and unanswered bookings do not, and the full pool points to the cause.' : day === 'reminders' ? met ? 'Bookings are as fast as on a calm day. Only the age of the oldest reminder shows that something is broken.' : 'This limit is too strict even for a calm day. The outage of the reminders is not the cause.' : met ? 'Nearly everyone is confirmed in time, and nothing inside looks unusual.' : 'With this limit, even a calm day misses the promise.'}
    </Outcome>
  </LaneLab>;
}

const checkNames = [['page', 'On the web page'], ['claimed', 'Bookings, from the message'], ['stored', 'Bookings, from its record']];
export function AccessLab() {
  const [check, setCheck] = useState('page');
  const [route, setRoute] = useState('web');
  const [stored, setStored] = useState('B');
  const [claimed, setClaimed] = useState('A');
  const result = cancelRequest({ route, stored, claimed, check });
  return <LaneLab caption="The person is signed in and works at Branch A. The rule says that staff may cancel bookings of their own branch only.">
    <PlotStage formula={`R401 belongs to Branch ${stored}`} status={result.correct ? result.cancelled ? 'Rightly cancelled' : 'Rightly refused' : result.cancelled ? 'Wrongly cancelled' : 'Wrongly refused'} tone={result.correct ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={286} label={`Request from the ${route === 'web' ? 'web page' : 'importer'} claims Branch ${claimed}. The record says Branch ${stored}. The booking is ${result.cancelled ? 'cancelled' : 'kept'}.`}>
        {width => {
          const mid = width / 2; const w = Math.min(176, width - 100); const left = mid - w / 2;
          const stoppedAtPage = check === 'page' && route === 'web' && !result.cancelled;
          const gate = (y, on, text) => <><Cell x={left} y={y} w={w} h={30} tone={on ? tone.limit : tone.rest} strong={on} dash={on ? undefined : '3 4'}>{on ? text : 'no check here'}</Cell></>;
          return <>
            <Cell x={left} y={8} w={w} h={34} tone={tone.request} strong>{route === 'web' ? 'Web page' : 'Staff importer'}</Cell>
            <Arrow x1={mid} y1={44} x2={mid} y2={62} color={tone.request} />{gate(66, check === 'page' && route === 'web', `is it ${stored} = A?`)}
            {stoppedAtPage ? <Cross x={mid} y={112} size={8} /> : <Arrow x1={mid} y1={98} x2={mid} y2={128} color={tone.request} />}
            <Label x={mid + 14} y={117} anchor="start" size={13}>{stoppedAtPage ? 'button hidden' : `“Branch ${claimed}”`}</Label>
            <path d={`M8 134H${width - 8}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="7 5" /><Note x={8} y={126} anchor="start">outside</Note><Note x={8} y={153} anchor="start">inside</Note>
            {gate(144, check !== 'page', check === 'claimed' ? `message: ${claimed} = A?` : `record: ${stored} = A?`)}
            {!stoppedAtPage && (result.cancelled ? <Arrow x1={mid} y1={176} x2={mid} y2={204} color={tone.request} /> : <Cross x={mid} y={190} size={8} />)}
            <Cell x={left} y={208} w={w} h={36} tone={result.cancelled ? result.correct ? tone.good : tone.fault : tone.stored} strong dash={result.cancelled ? '5 4' : undefined}>{result.cancelled ? 'R401 cancelled' : 'R401 stays booked'}</Cell>
            <Label x={mid} y={268} size={13} tone={result.correct ? tone.good : tone.fault}>{result.allowed ? 'Branch A may cancel this one.' : 'Branch A may not cancel this one.'}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The check and the request">
      <Segmented label="Where is the rule checked?" value={check} onChange={setCheck} options={checkNames} />
      <Segmented label="The request comes from" value={route} onChange={setRoute} options={[['web', 'Web page'], ['importer', 'Importer']]} />
      <Segmented label="The booking really belongs to" value={stored} onChange={setStored} options={[['A', 'Branch A'], ['B', 'Branch B']]} />
      <Segmented label="The message says" value={claimed} onChange={setClaimed} options={[['A', 'For Branch A'], ['B', 'For Branch B']]} />
    </ControlGroup>
    <Outcome items={[['Booking R401', result.cancelled ? 'cancelled' : 'still booked'], ['By the rule', result.allowed ? 'may be cancelled' : 'must stay']]}>
      {check === 'page' ? route === 'importer' ? 'The importer never opens the web page, so nothing checks the rule.' : stored === 'A' ? 'The page allows this one, and rightly so. Now let the booking belong to Branch B and use the importer.' : 'The page hides the button correctly. Try the importer, which does not use the page.' : check === 'claimed' ? result.correct ? 'The answer is right this time, but only because the message told the truth.' : 'Bookings believed the message instead of its own record.' : 'Bookings looks at its own record. Neither the route nor the text of the message can change the result.'}
    </Outcome>
  </LaneLab>;
}

const optionTone = { joint: tone.part, independent: tone.request };
const optionName = { joint: 'One release', independent: 'Own service' };
const optionParts = { joint: [24, 8], independent: [24, 16] };
export function DesignDecisionLab() {
  const [ceiling, setCeiling] = useState(48);
  const [weight, setWeight] = useState(50);
  const { results, leaders } = compareDesigns(ceiling, weight);
  const eligible = results.filter(({ score }) => score !== null);
  const decision = leaders.length > 1 ? 'Tie' : leaders[0] ?? 'No eligible design';
  return <LaneLab caption="Connections and ratings are invented and fixed. A design that needs exactly the limit still fits. “One release” is the joint release and “own service” is the independent service.">
    <StagePair>
      <PlotStage formula="first: does it fit?" status={`${eligible.length} of 2 fit`} tone={eligible.length ? eligible.length === 2 ? 'success' : 'signal' : 'danger'}>
        <Drawing maxWidth={460} height={250} label={results.map(({ id, connections, score }) => `${optionName[id]} needs ${connections} connections and ${score === null ? 'does not fit' : 'fits'}.`).join(' ')}>
          {width => { const px = value => 14 + value * (width - 28) / 60; return <>{results.map(({ id, connections, score }, index) => { const y = 54 + index * 78; const [booking, reminders] = optionParts[id]; return <g key={id}><Label x={14} y={y - 8} anchor="start" size={13} weight={700}>{optionName[id]}</Label><Cell x={px(0)} y={y} w={px(booking) - px(0)} h={32} tone={score === null ? tone.rest : optionTone[id]}>booking 24</Cell><Cell x={px(booking)} y={y} w={px(reminders) - px(0)} h={32} tone={score === null ? tone.fault : tone.stored} strong>{reminders}</Cell>{score === null ? <Cross x={px(connections) + 14} y={y + 16} /> : <Tick x={px(connections) + 14} y={y + 16} />}</g>; })}<path d={`M${px(ceiling)} 28V174`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" /><Label x={px(ceiling)} y={20} size={13} tone={tone.limit} anchor={ceiling > 45 ? 'end' : 'middle'}>{`limit ${ceiling}`}</Label><path d={`M${px(0)} 178H${px(60)}`} stroke={tone.rest} />{[0, 20, 40, 60].map(value => <Note key={value} x={px(value)} y={196} anchor={value === 0 ? 'start' : value === 60 ? 'end' : 'middle'} mono>{value}</Note>)}<Note x={width / 2} y={216}>database connections</Note></>; }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="then: which one do we prefer?" status={leaders.length > 1 ? 'Tie' : leaders.length ? optionName[eligible.find(({ name }) => name === leaders[0]).id] : 'None left'} tone={leaders.length === 1 ? 'primary' : 'signal'}>
        <Drawing maxWidth={460} height={250} label={eligible.length ? eligible.map(({ id, score }) => `${optionName[id]} scores ${score.toFixed(2)}.`).join(' ') : 'No design is left to compare.'}>
          {width => <FigurePlot x={30} y={20} w={width - 50} h={180} xDomain={[0, 100]} yDomain={[0, 5.4]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="weight of isolation (%)">
            {(px, py) => <><path d={`M${px(weight)} ${py(5.4)}V${py(0)}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" />{eligible.map(({ id, simplicity, isolation, score }) => <g key={id}><Curve points={[[0, simplicity], [100, isolation]]} px={px} py={py} tone={optionTone[id]} width={2.8} dash={id === 'independent' ? '7 4' : undefined} /><circle cx={px(weight)} cy={py(score)} r="5.5" fill={optionTone[id]} stroke={c.plot} strokeWidth="1.5" /></g>)}{eligible.some(({ id }) => id === 'joint') && <Label x={px(2)} y={py(5) - 5} anchor="start" size={13} tone={optionTone.joint}>one release</Label>}{eligible.some(({ id }) => id === 'independent') && <Label x={px(3)} y={py(1.45)} anchor="start" size={13} tone={optionTone.independent}>own service</Label>}{!eligible.length && <Label x={px(50)} y={py(2.7)} size={13} tone={tone.fault}>nothing left to score</Label>}</>}
          </FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Limit and preference">
      <Slider name="Connection ceiling" value={ceiling} min={25} max={55} format={value => value + ' connections'} onChange={setCeiling} />
      <Slider name="Isolation weight" value={weight} min={0} max={100} format={value => value + '%'} onChange={setWeight} />
    </ControlGroup>
    <Outcome items={[...results.map(({ name, score }) => [name, score === null ? 'does not fit' : `${score.toFixed(2)} points`]), ['Decision at these settings', decision]]}>
      {!eligible.length ? 'Neither design fits. A higher score cannot repair that. Change a design or the limit.' : eligible.length === 1 ? `Only the ${eligible[0].name.toLowerCase()} fits. The weight can no longer change the choice.` : leaders.length > 1 ? 'Both score the same. The choice now depends on something the ratings leave out.' : `Both fit. With isolation at ${weight}%, the ${leaders[0].toLowerCase()} leads.`}
    </Outcome>
  </LaneLab>;
}

export function CutoverLab() {
  const [fence, setFence] = useState(12);
  const [open, setOpen] = useState(8);
  const [after, setAfter] = useState('stay');
  const goBack = after !== 'stay';
  const copyBack = after === 'copy';
  const run = cutoverRun({ fence, open, goBack, copyBack });
  const status = run.missing.length ? 'Changes lost' : run.both ? 'Two writers' : run.refused ? 'Short pause' : 'Clean handover';
  return <LaneLab caption={`One date change arrives every minute. The night importer sends the odd ones and uses the old writer as long as it answers. The web page sends the even ones to the new writer as soon as it is open. When the old writer stops, its dates are copied to the new store. Going back happens after minute ${cutoverReturn}.`}>
    <PlotStage formula="20 changes in 20 minutes" status={status} tone={run.missing.length || run.both ? 'danger' : run.refused ? 'signal' : 'success'}>
      <Drawing maxWidth={680} height={304} label={`The old writer stops after minute ${fence} and the new one opens after minute ${open}. ${run.both} minutes with two writers, ${run.refused} refused changes, ${run.missing.length} missing at the end.`}>
        {width => {
          const left = 74; const w = (width - left - 8) / cutoverMinutes; const px = minute => left + minute * w;
          const back = goBack ? cutoverReturn : cutoverMinutes;
          const strip = (y, name, held, colour, live) => <g><Label x={left - 8} y={y + 19} anchor="end" size={13} weight={700}>{name}</Label>{run.updates.map(({ minute, writer }) => { const has = held.includes(minute); const lost = live && writer && !has; return <rect key={minute} x={px(minute - 1) + 0.8} y={y} width={w - 1.6} height="28" rx="1.5" fill={has ? colour : lost ? tone.fault : c.plot} fillOpacity={has ? 0.4 : lost ? 0.45 : 1} stroke={has ? colour : lost ? tone.fault : tone.rest} strokeWidth="1.2" strokeDasharray={has || lost ? undefined : '2 2'} />; })}</g>;
          const bar = (y, from, to, colour) => to > from && <rect key={from} x={px(from)} y={y} width={px(to) - px(from)} height="22" rx="2" fill={colour} fillOpacity=".28" stroke={colour} strokeWidth="1.6" />;
          return <>
            {run.both > 0 && <><rect x={px(open)} y="24" width={px(fence) - px(open)} height="78" fill={tone.fault} fillOpacity=".14" stroke={tone.fault} strokeDasharray="4 3" /><Label x={px((open + fence) / 2)} y={17} size={13} tone={tone.fault}>two writers</Label></>}
            {open > fence && <><rect x={px(fence)} y="24" width={px(open) - px(fence)} height="78" fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeDasharray="4 3" /><Label x={px((open + fence) / 2)} y={17} size={13} tone={tone.limit}>nobody writes</Label></>}
            <Label x={left - 8} y={49} anchor="end" size={13} weight={700}>Old</Label>{bar(33, 0, fence, tone.part)}{goBack && bar(33, back, cutoverMinutes, tone.part)}<Label x={left - 8} y={87} anchor="end" size={13} weight={700}>New</Label>{bar(71, open, back, tone.request)}
            {[0, 5, 10, 15, 20].map(minute => <Note key={minute} x={px(minute)} y={121} mono anchor={minute === 20 ? 'end' : 'middle'}>{minute}</Note>)}<Note x={px(10)} y={139}>minutes</Note>
            {goBack && <path d={`M${px(back)} 24V102`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 4" />}
            <Head y={17} x={8}>Writer</Head><Rule y={150} x2={width - 8} /><Head y={171}>Changes in each store at the end</Head>{strip(182, 'Old', run.inOld, tone.part, goBack)}{strip(220, 'New', run.inNew, tone.request, !goBack)}
            <Label x={8} y={272} anchor="start" size={13} tone={run.missing.length ? tone.fault : c.ink}>{`In use: the ${goBack ? 'old' : 'new'} store.`}</Label><Label x={8} y={290} anchor="start" size={13} tone={run.missing.length ? tone.fault : c.ink}>{run.missing.length ? `Accepted, but not in it: ${run.missing.length}.` : 'Nothing is missing from it.'}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The handover">
      <Slider name="Old writer stops after" value={fence} min={4} max={16} format={value => 'minute ' + value} onChange={setFence} />
      <Slider name="New writer opens after" value={open} min={4} max={16} format={value => 'minute ' + value} onChange={setOpen} />
      <Segmented label={`After minute ${cutoverReturn}`} value={after} onChange={setAfter} options={[['stay', 'Stay'], ['back', 'Go back'], ['copy', 'Copy, then go back']]} />
    </ControlGroup>
    <Outcome items={[['Minutes with two writers', run.both], ['Changes refused', run.refused], ['Accepted but missing', run.missing.length]]}>
      {run.missing.length ? 'The old store never received what the new writer accepted. Sending the traffic back does not bring those dates back.' : run.both ? `For ${run.both} minutes both writers accept changes. If both change the same date, nobody can say which one is right.` : run.refused ? `${run.refused === 1 ? 'One change is' : `${run.refused} changes are`} refused in the pause and must be sent again. In return, there is never more than one writer.` : goBack ? 'The dates were copied back first, so the old store is complete.' : 'The new writer opens at the moment the old one stops.'}
    </Outcome>
  </LaneLab>;
}
