import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Drawing, Head, Label, LaneLab, LanePlayback, Lanes, lanesHeight, Legend, Note, Outcome, Page, PlotStage, Screen, Segmented,
  Select, Slider, StagePair, tone, useMoments,
} from './kit.jsx';
import { exchangeHistory, fanoutSuccess, interleaveHistory, redeliveryHistory } from './models.js';

const actionText = { look: ({ saw }) => saw ? 'looks: taken' : 'looks: free', add: ({ who }) => 'adds ' + who, refuse: () => 'refused' };

export function InterleaveLab() {
  const [order, setOrder] = useState(['A']);
  const [mode, setMode] = useState('two');
  const atomic = mode === 'atomic';
  const history = interleaveHistory(order, atomic);
  const list = history.at(-1)?.list ?? [];
  const steps = atomic ? 1 : 2;
  const left = who => steps - order.filter(entry => entry === who).length;
  const broken = history.findIndex(entry => entry.list.length > 1);
  const finished = order.length === steps * 2;
  return <LaneLab caption="Read down. Each row is one step at the hold service. The middle column is the saved list after that step.">
    <Segmented label="Looking and adding are" value={mode} onChange={value => { setMode(value); setOrder([]); }} options={[['two', 'Two steps'], ['atomic', 'One atomic step']]} />
    <PlotStage formula="at most one hold for copy 7" status={broken >= 0 ? 'Rule broken' : finished ? 'Rule kept' : 'Rule holds so far'} tone={broken >= 0 ? 'danger' : 'success'}>
      <Drawing maxWidth={560} height={66 + steps * 2 * 46} label={`The list for copy 7 holds ${list.join(' and ') || 'nothing'} after ${order.length} steps.`}>
        {width => {
          const middle = width / 2;
          const w = Math.min(120, (width - 96) / 2);
          const side = who => who === 'A' ? 8 : width - 8 - w;
          return <>
            <Label x={8 + w / 2} y={18} size={13} weight={700}>Handler A</Label><Label x={middle} y={18} size={13} weight={700}>List</Label><Label x={width - 8 - w / 2} y={18} size={13} weight={700}>Handler B</Label>
            <Cell x={middle - 26} y={26} w={52} tone={tone.stored} dash="3 3">empty</Cell>
            {Array.from({ length: steps * 2 }, (_, row) => {
              const y = 64 + row * 46;
              const entry = history[row];
              if (!entry) return <g key={row}><path d={`M8 ${y + 15}H${width - 8}`} stroke={c.grid} strokeDasharray="3 5" /><Note x={middle} y={y + 20} mono>{row + 1}</Note></g>;
              const looks = entry.action === 'look' || entry.action === 'refuse';
              const [near, far] = entry.who === 'A' ? [8 + w + 2, middle - 28] : [width - 10 - w, middle + 28];
              return <g key={row}>
                <Cell x={side(entry.who)} y={y} w={w} h={30} tone={entry.action === 'refuse' ? tone.limit : looks ? tone.request : tone.stored} strong={!looks}>{actionText[entry.action](entry)}</Cell>
                <Arrow x1={looks ? far : near} y1={y + 15} x2={looks ? near : far} y2={y + 15} color={looks ? tone.reply : tone.stored} head={6} />
                <Cell x={middle - 26} y={y} w={52} h={30} tone={entry.list.length > 1 ? tone.fault : tone.stored} strong={entry.list.length > 0} dash={entry.list.length ? undefined : '3 3'}>{entry.list.join(', ') || 'empty'}</Cell>
              </g>;
            })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <div className="lane-actions">
      {['A', 'B'].map(who => <button key={who} type="button" className="button" disabled={!left(who)} onClick={() => setOrder([...order, who])}>Handler {who} takes a step</button>)}
      <button type="button" className="button" disabled={!order.length} onClick={() => setOrder([])}>Start again</button>
    </div>
    <Outcome items={[['Steps taken', `${order.length} of ${steps * 2}`], ['Holds in the list', list.length], ['Rule first broken', broken < 0 ? 'not broken' : 'step ' + (broken + 1)]]}>
      {!order.length ? 'Copy 7 is free. Choose which handler goes first.'
        : broken >= 0 ? `Handler ${history[broken].who} added its hold because it had seen an empty list. That list was already out of date.`
          : finished ? `Only one hold was saved. ${atomic ? 'No step can fall between looking and adding.' : 'This order happened to be safe. Another order would not be.'}`
            : left('A') === 1 && left('B') === 1 && !atomic ? 'Both handlers have seen a free copy. Neither has saved anything yet.' : 'Choose which handler goes next.'}
    </Outcome>
  </LaneLab>;
}

export function ExchangeLab() {
  const [scenario, setScenario] = useState('healthy');
  const [deadline, setDeadline] = useState(100);
  const frames = exchangeHistory(scenario, deadline);
  const clock = useMoments(frames.map(({ atMs }) => atMs), { rate: 20, initial: 10 });
  const frame = frames.findLast(({ atMs }) => atMs <= clock.time + 1e-6);
  const replyAt = scenario === 'slow' ? 140 : 60;
  const messages = [{ from: 0, to: 1, at: 0, arrive: 20, label: 'copy 7', tone: tone.request, lost: scenario === 'request', side: scenario === 'request' ? 'right' : 'left', along: 0.62 }];
  if (scenario !== 'request') messages.push({ from: 1, to: 0, at: 40, arrive: replyAt, label: 'held', tone: tone.reply, lost: scenario === 'reply', side: scenario === 'slow' ? 'left' : 'right' });
  const shown = { Waiting: ['waiting', 'for an answer'], Unknown: ['no answer,', 'unknown'], Confirmed: ['copy 7', 'is yours'] }[frame.caller];
  return <LaneLab caption="Transit takes 20 ms and the service needs 20 ms. The late reply takes 100 ms. An answer that arrives exactly at the deadline still counts. Nothing is sent again.">
    <ControlGroup title="What happens">
      <Select name="Exchange scenario" value={scenario} onChange={value => { setScenario(value); clock.reset(); }} options={[['healthy', 'Delivered exchange'], ['request', 'Lost request'], ['reply', 'Lost reply'], ['slow', 'Late reply']]} />
      <Slider name="Caller deadline" value={deadline} min={60} max={160} step={10} format={value => value + ' ms'} onChange={value => { setDeadline(value); clock.reset(); }} />
    </ControlGroup>
    <PlotStage formula="one request, one reply" status={frame.caller} tone={{ Waiting: 'signal', Unknown: 'danger', Confirmed: 'success' }[frame.caller]}>
      <Drawing maxWidth={620} height={284} label={`${Math.round(clock.time)} ms: the kiosk is ${frame.caller.toLowerCase()}. ${frame.holds ? 'One hold is saved.' : 'No hold is saved.'}`}>
        {width => <>
          <Lanes x={62} w={width - 76} y={40} gap={66} foot={26} lanes={[{ name: 'Kiosk' }, { name: 'Service' }]} domain={[0, 165]} ticks={[0, 40, 80, 120, 160]} unit="milliseconds"
            now={clock.time} ghost cursor messages={messages} marks={[{ at: deadline, label: 'deadline', lanes: [0, 0], anchor: deadline > 135 ? 'end' : 'middle' }]}
            events={scenario === 'request' ? [] : [{ lane: 1, at: 40, tone: tone.stored, label: 'saved', below: true }]} />
          <Screen x={14} y={212} w={width / 2 - 26} h={50} lines={shown} tone={{ Waiting: tone.limit, Unknown: tone.fault, Confirmed: tone.reply }[frame.caller]} />
          <Page x={width / 2 + 12} y={212} w={width / 2 - 26} h={56} tone={tone.stored} strong={frame.holds > 0} dash={frame.holds ? undefined : '4 3'} title="Saved record" lines={[frame.holds ? 'copy 7: held' : 'copy 7: free']} />
        </>}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={Math.round(clock.time) + ' ms'} />
    <Outcome quiet={clock.playing} items={[['Elapsed', Math.round(clock.time) + ' ms'], ['Caller result', frame.caller], ['Durable holds', frame.holds]]}>{frame.label}</Outcome>
  </LaneLab>;
}

export function FanoutLab() {
  const [calls, setCalls] = useState(2);
  const [percent, setPercent] = useState(99);
  const [cause, setCause] = useState('own');
  const share = fanoutSuccess(calls, percent / 100, cause === 'shared') * 100;
  const slow = Math.round(100 - share);
  return <LaneLab caption="A join is fast only when all of its calls are fast. Squares are rounded to whole joins, so read the exact share below the picture.">
    <StagePair>
      <PlotStage formula="one join waits for every call">
        <Drawing height={230} maxWidth={420} label={`One join starts ${calls} calls at the same time and waits for all of them.`}>
          {width => {
            const y = index => calls === 1 ? 110 : 22 + index * 176 / (calls - 1);
            const right = width - 70;
            return <>
              <rect x={right - 40} y="8" width="58" height="204" rx="8" fill={cause === 'shared' ? tone.fault : tone.work} fillOpacity=".08" stroke={cause === 'shared' ? tone.fault : tone.work} strokeWidth="1.6" strokeDasharray={cause === 'shared' ? undefined : '4 4'} />
              {Array.from({ length: calls }, (_, index) => <g key={index}>
                <line x1={54} y1={110} x2={right - 18} y2={y(index)} stroke={tone.request} strokeWidth={calls > 20 ? 0.9 : 1.7} />
                <circle cx={right - 11} cy={y(index)} r={calls > 20 ? 2.4 : 5} fill={tone.work} />
              </g>)}
              <circle cx={40} cy={110} r="16" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Label x={40} y={115} size={13}>join</Label>
              <Label x={right + 24} y={115} anchor="start" size={13}>{'× ' + calls}</Label>
              <Note x={right - 11} y={226}>{cause === 'shared' ? 'one database' : 'separate'}</Note>
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="100 joins" status={`${slow} slow`} tone={slow > 10 ? 'danger' : slow ? 'signal' : 'success'}>
        <Drawing height={230} maxWidth={420} label={`About ${slow} of 100 joins are slow.`}>
          {width => {
            const size = 20;
            const x0 = (width - size * 10) / 2;
            return Array.from({ length: 100 }, (_, index) => {
              const late = index >= 100 - slow;
              const [x, y] = [x0 + (index % 10) * size, 14 + Math.floor(index / 10) * size];
              return <g key={index}><rect x={x} y={y} width={size - 4} height={size - 4} rx="2" fill={late ? tone.fault : tone.reply} fillOpacity={late ? 0.9 : 0.25} stroke={late ? tone.fault : tone.reply} />
                {late && <path d={`M${x + 4} ${y + 4}l8 8m0-8l-8 8`} stroke={c.plot} strokeWidth="1.8" />}</g>;
            });
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <ControlGroup title="The calls">
      <Slider name="Calls in one join" value={calls} min={1} max={50} onChange={setCalls} />
      <Slider name="Each call is fast" value={percent} min={90} max={100} step={0.5} format={value => value + '%'} onChange={setPercent} />
      <Segmented label="Why a call is slow" value={cause} onChange={setCause} options={[['own', 'Its own reasons'], ['shared', 'One shared stall']]} />
    </ControlGroup>
    <Outcome items={[['One call is fast', percent + '%'], ['The whole join is fast', share.toFixed(1) + '%']]}>
      {cause === 'shared' ? 'All calls stall at the same moments, so extra calls do not add slow joins.'
        : calls === 1 ? 'With one call, the join is as reliable as that call.'
          : `${calls} separate chances of being slow: ${percent / 100} multiplied by itself ${calls} times is ${(share / 100).toFixed(3)}.`}
    </Outcome>
  </LaneLab>;
}

export function RedeliveryLab() {
  const [crash, setCrash] = useState('between');
  const [order, setOrder] = useState('save');
  const remembers = order === 'known';
  const run = redeliveryHistory({ crash, ackFirst: order === 'ack', remembers });
  const clock = useMoments(run.moments, { rate: 12, initial: 14 });
  const now = clock.time;
  const change = setter => value => { setter(value); clock.reset(); };
  const names = { job: ['job 42', tone.request], save: ['save', tone.stored], repeat: ['known', tone.limit], ack: ['done', tone.reply] };
  const saved = run.saves.filter(at => at <= now + 1e-6).length;
  const over = now >= run.moments.at(-1) - 1e-6;
  return <LaneLab caption="The worker has two steps left when it holds the job: save the hold, and tell the queue that it is done. The crash falls before or between those steps.">
    <PlotStage formula="one job, one intended hold" status={saved === 0 && over ? 'Work lost' : saved > 1 ? 'Saved twice' : saved ? 'Saved once' : 'Not saved yet'} tone={saved > 1 || (over && !saved) ? 'danger' : saved ? 'success' : 'signal'}>
      <Drawing maxWidth={640} height={lanesHeight(4, { y: 30, gap: 56, unit: true }) + 4} label={`${Math.round(now)} ms. ${run.messages.filter(({ kind, arrive }) => kind === 'job' && arrive <= now).length} deliveries so far and ${saved} holds saved.`}>
        {width => <Lanes x={70} w={width - 82} y={30} gap={56} lanes={[{ name: 'Queue' }, { name: 'Worker 1', down: run.crashAt === null ? [] : [[run.crashAt]] }, { name: 'Worker 2' }, { name: 'Holds' }]}
          domain={[0, 84]} ticks={[0, 20, 40, 60, 80]} unit="milliseconds" now={now} ghost cursor
          messages={run.messages.map(({ kind, ...message }) => ({ ...message, label: names[kind][0], tone: names[kind][1], along: message.from === 1 && message.to === 3 ? 0.72 : message.from === 2 && message.to === 0 ? 0.8 : message.to === 2 ? 0.72 : 0.5, side: message.from === 2 && message.to === 0 ? 'left' : 'right' }))}
          events={run.saves.map((at, index) => ({ lane: 3, at, tone: index ? tone.fault : tone.stored, label: index ? '2nd hold' : 'hold', below: true }))} />}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={Math.round(now) + ' ms'} />
    <ControlGroup title="The worker">
      <Segmented label="Worker 1 crashes" value={crash} onChange={change(setCrash)} options={[['none', 'Never'], ['start', 'Before both steps'], ['between', 'Between them']]} />
      <Select name="What a worker does" value={order} onChange={change(setOrder)} options={[['save', 'Save, then acknowledge'], ['known', 'Same, but skip a known key'], ['ack', 'Acknowledge, then save']]} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Deliveries so far', run.messages.filter(({ kind, arrive }) => kind === 'job' && arrive <= now + 1e-6).length], ['Holds saved so far', saved]]}>
      {!over ? 'Step on to see what the queue does next.'
        : run.saves.length === 0 ? 'The queue heard “done” and removed the job. Nobody will do the work.'
          : run.saves.length === 2 ? 'The first save survived the crash. Without a memory of key 42, worker 2 saved the hold again.'
            : run.deliveries === 2 && crash === 'between' ? 'Worker 2 found key 42 among the finished ones, saved nothing new and answered “done”.'
              : run.deliveries === 2 ? 'Worker 1 crashed before it saved anything, so the second delivery did the work once.' : 'Without a crash one delivery is enough.'}
    </Outcome>
  </LaneLab>;
}
