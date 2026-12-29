import React, { useState } from 'react';
import { Bench, Result } from '../../../components/lab/Bench.jsx';
import { ChipToggle, ControlGroup, PlaybackBar, PlotStage, Segmented, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, tone } from '../parts.jsx';
import { atomicSchedules, counterTrace, loadAt, loadRun, runTests, sharedTests, splitSchedules, testOrders, waitResult } from './models.js';

const seconds = value => (Number.isInteger(value) ? String(value) : value.toFixed(1)) + ' s';

export function BrowserWait() {
  const [strategy, setStrategy] = useState('pause');
  const [time, setTime] = useState(1);
  const [never, setNever] = useState(false);
  const arrival = never ? null : time;
  const { looked, passed, wasted } = waitResult(strategy, arrival);
  const pageRight = arrival !== null && arrival <= 8;
  return <Bench caption="The upper line is the page and the lower line is the test. The page has to show the reading within 8 s.">
    <PlotStage formula={never ? 'the reading never appears' : `the reading appears after ${seconds(time)}`} status={passed ? 'Test passes' : 'Test fails'} tone={passed === pageRight ? 'success' : 'danger'}>
      <Drawing height={190} maxWidth={620} label={`The test looks after ${seconds(looked)} and ${passed ? 'finds' : 'does not find'} the reading.`}>
        {width => {
          const x = second => 60 + second * (width - 78) / 10;
          return <>
            {[0, 2, 4, 6, 8, 10].map(tick => <g key={tick}><path d={`M${x(tick)} 30V146`} stroke={c.grid} /><Label x={x(tick)} y={166} size={13} mono weight={500}>{tick}</Label></g>)}<Label x={x(5)} y={185} size={13} weight={500}>seconds</Label><path d={`M${x(8)} 24V146`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 4" /><Label x={x(8)} y={17} size={13} tone={tone.limit}>deadline</Label>
            <Label x={8} y={57} anchor="start" size={13} weight={700}>page</Label><Cell x={x(0)} y={36} w={x(0.8) - x(0)} h={32} tone={tone.rest} />{arrival !== null && <Cell x={x(arrival)} y={36} w={x(10) - x(arrival)} h={32} tone={tone.product} strong>{arrival < 7.2 ? 'O17 Stale' : ''}</Cell>}<Label x={x(0)} y={30} anchor="start" size={13} weight={500}>loading</Label>
            <Label x={8} y={119} anchor="start" size={13} weight={700}>test</Label><rect x={x(0)} y="98" width={Math.max(2, x(looked) - x(0))} height="32" rx="4" fill={passed ? tone.pass : tone.fail} fillOpacity=".2" stroke={passed ? tone.pass : tone.fail} strokeWidth="1.8" />{passed ? <Tick x={x(looked) + 14} y={114} size={8} /> : <Cross x={x(looked) + 14} y={114} size={7} />}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Page and test">
      {!never && <Slider name="Reading appears after" value={time} min={0.5} max={9.5} step={0.5} format={value => value + ' s'} onChange={setTime} />}
      <ChipToggle label="It never appears" checked={never} onChange={setNever} />
      <Select name="The test waits" value={strategy} onChange={setStrategy} options={[['pause', 'For a fixed 3 s'], ['sign', 'Until the loading sign is gone'], ['row', 'For the reading itself']]} />
    </ControlGroup>
    <Result items={[['Test looks at', seconds(looked)], ['Time wasted', seconds(wasted)], ['Page', pageRight ? 'works' : never ? 'never shows it' : 'too late']]}>
      {passed ? wasted > 0 ? 'The test is right, but it waits longer than it has to.' : strategy === 'pause' ? 'The pause happened to be just long enough.' : 'The test goes on as soon as the reading is there.'
        : pageRight ? strategy === 'sign' ? 'The loading sign is gone before the reading is there. The test fails although the page works.' : 'The pause was too short. The test fails although the page works.'
          : strategy === 'row' ? 'The reading is not there in time, and the test says so.' : 'The test fails, but it stopped looking before the deadline. It would also fail on a page that works.'}
    </Result>
  </Bench>;
}

export function LoadDriver() {
  const [loop, setLoop] = useState('open');
  const [interval, setIntervalLength] = useState(1);
  const [service, setService] = useState(2);
  const requests = loadRun(loop, interval, service);
  const clock = usePlayhead({ duration: 18, rate: 2, step: 1, initial: 3 });
  const time = Math.round(clock.time * 10) / 10;
  const now = loadAt(requests, time);
  return <Bench caption="A dot marks an offer. Dashed amber is time in the queue and violet is time at the worker. Nothing to the right of the time line has happened yet.">
    <PlotStage formula={loop === 'open' ? `one offer every ${interval} s` : 'one client, waits for replies'} status={now.waiting ? `${now.waiting} waiting` : 'No queue'} tone={now.waiting > 1 ? 'danger' : now.waiting ? 'warning' : 'success'}>
      <Drawing height={250} maxWidth={680} label={`After ${time} seconds ${now.offered} requests have been offered, ${now.done} are done and ${now.waiting} wait.`}>
        {width => {
          const inset = width * 0.05;
          const x = second => inset + 24 + second * (width - 2 * inset - 36) / 18; const upTo = second => x(Math.min(second, time));
          return <>
            {[0, 3, 6, 9, 12, 15, 18].map(tick => <g key={tick}><path d={`M${x(tick)} 22V214`} stroke={c.grid} /><Label x={x(tick)} y={230} size={13} mono weight={500}>{tick}</Label></g>)}<Label x={x(9)} y={247} size={13} weight={500}>seconds</Label>
            {requests.map(({ offer, start, finish }, row) => { const y = 26 + row * 31; return <g key={row}><Label x={inset + 5} y={y + 18} size={13} weight={600} tone={offer <= time ? c.ink : c.muted}>{'ABCDEF'[row]}</Label>
              {offer <= time && start > offer && <rect x={x(offer)} y={y} width={Math.max(0, upTo(start) - x(offer))} height="25" fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeDasharray="4 3" />}{start < time && <rect x={x(start)} y={y} width={upTo(finish) - x(start)} height="25" rx="3" fill={tone.product} fillOpacity=".32" stroke={tone.product} strokeWidth="1.6" />}{offer <= time && <circle cx={x(offer)} cy={y + 12.5} r="5" fill={tone.spec} stroke={c.plot} />}</g>; })}
            <path d={`M${x(time)} 20V216`} stroke={tone.spec} strokeWidth="2.4" /><Label x={Math.min(width - inset - 22, Math.max(inset + 22, x(time)))} y={14} size={13} tone={tone.spec}>{seconds(time)}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="1 s" readout={seconds(time)} />
    <ControlGroup title="Driver and service">
      <Segmented label="Driver" value={loop} onChange={setLoop} options={[['open', 'Open loop'], ['closed', 'Closed loop']]} />
      {loop === 'open' && <Slider name="Time between offers" value={interval} min={0.5} max={3} step={0.5} format={value => value + ' s'} onChange={setIntervalLength} />}
      <Slider name="Work for each request" value={service} min={0.5} max={3} step={0.5} format={value => value + ' s'} onChange={setService} />
    </ControlGroup>
    <Result items={[['Offered', String(now.offered)], ['Done', String(now.done)], ['Slowest reply', now.done ? seconds(now.slowest) : 'none yet']]}>
      {loop === 'closed' ? 'The client offers the next request only after a reply. However slow the service is, the report shows no queue.'
        : now.done === requests.length && interval < service ? `All six are answered. The slowest reply took ${seconds(now.slowest)}, and only ${seconds(service)} of that was work.`
          : now.waiting ? 'Requests arrive faster than the worker can finish them, and the queue is visible.'
          : interval >= service ? 'The worker finishes each request by the time the next one arrives, so no queue forms.' : 'No queue at this moment. Let the time run on.'}
    </Result>
  </Bench>;
}

export function LostUpdate() {
  const [mode, setMode] = useState('split');
  const [index, setIndex] = useState(0);
  const schedules = mode === 'split' ? splitSchedules : atomicSchedules;
  const schedule = schedules[index];
  const [count, setCount] = useState(0);
  const trace = counterTrace(schedule).slice(0, count);
  const counter = trace.at(-1)?.counter ?? 0;
  const complete = count === schedule.length;
  const seen = worker => trace.findLast(({ step }) => step === worker + ' read')?.counter;
  const restart = action => value => { action(value); setCount(0); };
  return <Bench caption="Time runs from left to right. The number under each step is the counter after it.">
    <PlotStage formula={mode === 'split' ? 'read, then write' : 'atomic increment'} status={!complete ? `step ${count} of ${schedule.length}` : counter === 2 ? 'Both counted' : 'One lost'} tone={!complete ? 'primary' : counter === 2 ? 'success' : 'danger'}>
      <Drawing height={216} maxWidth={620} label={trace.map(({ detail, counter: value }) => `${detail}, counter ${value}`).join('. ') || 'The counter starts at 0. Nothing has happened yet.'}>
        {width => {
          const step = (width - 36) / 4; const x = place => 32 + place * step;
          return <>
            {['A', 'B'].map((worker, row) => <g key={worker}><Label x={14} y={44 + row * 54} size={14} weight={700}>{worker}</Label><path d={`M30 ${39 + row * 54}H${width - 4}`} stroke={c.grid} strokeWidth="2" /></g>)}
            {schedule.map((name, place) => { const [worker, action] = name.split(' '); const event = trace[place]; const y = worker === 'A' ? 20 : 74; return <g key={name}><Cell x={x(place) + 1} y={y} w={step - 6} h={38} tone={event ? worker === 'A' ? tone.product : tone.person : tone.rest} strong={Boolean(event)} dash={event ? undefined : '4 4'}>{event ? action === 'increment' ? '+1' : `${action} ${event.counter}` : ''}</Cell>
              {event && <Label x={x(place) + step / 2} y={146} size={16} weight={700} mono>{event.counter}</Label>}</g>; })}
            <path d={`M8 122H${width - 8}`} stroke={c.line} /><Label x={14} y={145} size={13} weight={700}>=</Label>
            <Label x={8} y={180} anchor="start" size={13} weight={600}>{mode === 'split' ? `A remembers ${seen('A') ?? 'nothing'}` : 'Reading and writing'}</Label><Label x={8} y={202} anchor="start" size={13} weight={600}>{mode === 'split' ? `B remembers ${seen('B') ?? 'nothing'}` : 'are one single step.'}</Label>
            <Label x={width - 60} y={184} anchor="end" size={13}>counter</Label><Label x={width - 30} y={192} size={30} weight={750} tone={!complete ? c.ink : counter === 2 ? tone.pass : tone.fail}>{counter}</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Order">
      <Select name="Counter operation" value={mode} onChange={value => { setMode(value); setIndex(0); setCount(0); }} options={[['split', 'Read, then write'], ['atomic', 'Atomic']]} />
      <Select name="Event order" value={String(index)} onChange={value => restart(setIndex)(Number(value))} options={schedules.map((item, place) => [String(place), item.join(', ')])} />
      <Slider name="Steps done" value={count} min={0} max={schedule.length} step={1} onChange={setCount} />
    </ControlGroup>
    <Result items={[['Counter', String(counter)], ['Expected at the end', '2'], ['Order', schedule.map(name => name.replace('increment', '+1')).join(', ')]]}>
      {!count ? 'The counter starts at 0. Move the steps forward one at a time.'
        : !complete ? trace.at(-1).step.endsWith('read') ? `${trace.at(-1).step[0]} now remembers ${counter} and will write ${counter + 1}, whatever happens in between.` : `${trace.at(-1).step[0]} has changed the counter to ${counter}.`
          : counter === 2 ? mode === 'split' ? 'The second worker read only after the first had written, so both additions count.' : 'Nothing can come between reading and writing. Every order gives 2.' : 'Both workers read 0, so both wrote 1. One addition is lost.'}
    </Result>
  </Bench>;
}

export function TestOrder() {
  const [order, setOrder] = useState(0);
  const [isolated, setIsolated] = useState(false);
  const [faulty, setFaulty] = useState(false);
  const rows = runTests(testOrders[order], isolated, faulty);
  const failed = rows.filter(row => !row.passed);
  const leak = failed.some(row => row.id === 'empty');
  const names = failed.map(row => sharedTests[row.id].name).join(' and ');
  return <Bench caption="The tests run from top to bottom. The squares show how many O17 records storage holds when each test has finished.">
    <PlotStage formula={isolated ? 'own storage for each test' : 'one shared storage'} status={failed.length ? `${failed.length} failed` : 'All pass'} tone={failed.length ? 'danger' : 'success'}>
      <Drawing height={204} maxWidth={560} label={rows.map(row => `${sharedTests[row.id].name}: ${row.after} records, ${row.passed ? 'passes' : 'fails'}`).join('. ') + '.'}>
        {width => rows.map((row, place) => { const y = 8 + place * 66; return <g key={row.id}><rect x="8" y={y} width={width - 16} height="54" rx="7" fill={row.passed ? tone.pass : tone.fail} fillOpacity=".08" stroke={row.passed ? tone.pass : tone.fail} strokeWidth="1.8" />
          <Label x={20} y={y + 22} anchor="start" size={13} weight={700} halo="none">{sharedTests[row.id].name}</Label><Label x={20} y={y + 42} anchor="start" size={13} weight={500} halo="none">{'wants: ' + sharedTests[row.id].wants}</Label>
          {Array.from({ length: row.after }, (_, index) => <rect key={index} x={width - 62 - index * 16} y={y + 10} width="13" height="13" rx="2" fill={tone.product} fillOpacity=".4" stroke={tone.product} strokeWidth="1.6" />)}{!row.after && <Label x={width - 48} y={y + 22} anchor="end" size={13} weight={500} halo="none">empty</Label>}{row.passed ? <Tick x={width - 28} y={y + 27} size={8} /> : <Cross x={width - 28} y={y + 27} size={8} />}</g>; })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Run">
      <Select name="Order of the tests" value={String(order)} onChange={value => setOrder(Number(value))} options={testOrders.map((ids, index) => [String(index), ids.map(id => sharedTests[id].name.replace(' test', '')).join(', ')])} />
      <ChipToggle label="Own storage for each test" checked={isolated} onChange={setIsolated} />
      <ChipToggle label="Faulty product" checked={faulty} onChange={setFaulty} />
    </ControlGroup>
    <Result items={[['Passed', `${3 - failed.length} of 3`], ['Failed', names || 'none'], ['Storage', isolated ? 'emptied each time' : 'shared']]}>
      {leak ? faulty ? 'Two causes are mixed: data left over from another test, and a product that stores repeats. Give each test its own storage to separate them.' : 'The empty-list test finds O17 from an earlier test. The product is fine, and the shared storage is the cause.'
        : failed.length ? isolated ? 'Every test starts with empty storage, and the duplicate test still fails. This points to the product.' : 'The duplicate test fails. Was it the product or a leftover? Separate storage can tell.'
          : isolated ? 'Every test starts with empty storage. The order no longer matters.' : 'Everything passes, but only in an order like this one. The shared storage is still there.'}
    </Result>
  </Bench>;
}
