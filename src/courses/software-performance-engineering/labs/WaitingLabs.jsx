import React, { useState } from 'react';
import { HaloLabel } from '../../../components/lab/FigureKit.jsx';
import { Bar, Limit, Text, tone } from '../parts.jsx';
import { Arrow, Bench, c, ChipToggle, ControlGroup, Cross, Drawing, FigurePlot, Legend, ms, PlotStage, Slider, StagePair } from './bench.jsx';
import { eventLoop, lockSchedule, replayCache, simulateQueue } from './models.js';

/** Baseline with ticks for a time axis inside a lab drawing. */
function TimeAxis({ x, y, ticks, end }) {
  return <g><path d={`M${x(0)} ${y}H${x(end)}`} stroke={c.axis} strokeWidth="1.6" />{ticks.map(tick => <g key={tick}><path d={`M${x(tick)} ${y - 4}v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={x(tick)} y={y + 20} tone={c.muted}>{tick}</Text></g>)}<Text x={(x(0) + x(end)) / 2} y={y + 38} tone={c.muted}>time (ms)</Text></g>;
}

export function EventLoopLab() {
  const [work, setWork] = useState(120);
  const [pieces, setPieces] = useState(1);
  const { tasks, waits, worst, finished } = eventLoop({ work, pieces });
  const slow = waits.filter(({ response }) => response > 50).length;
  return <Bench caption="Five presses arrive, and each needs 5 ms of the event loop. The long job becomes ready at 20 ms. When a piece has finished, a waiting press goes first. Real loops also spend a little time on every switch."
    items={[['Slowest press', ms(worst)], ['Presses over 50 ms', `${slow} of 5`], ['Long job finished at', ms(finished)]]}
    result={work === 0 ? 'Nothing else uses the loop, so every press is answered after 5 ms.'
      : pieces === 1 ? `The job keeps the loop for ${work} ms without a pause. A press that arrives meanwhile has to wait for its end.`
        : `The loop is free after every ${(work / pieces).toFixed(work % pieces ? 1 : 0)} ms, and presses can go in between. The job itself now finishes at ${ms(finished)}.`}>
    <PlotStage formula="one event loop" status={`slowest ${ms(worst)}`} tone={worst > 50 ? 'danger' : 'success'}>
      <Drawing height={230} label={`Presses at ${waits.map(({ at, response }) => `${at} ms answered after ${response.toFixed(0)} ms`).join(', ')}. The job ends at ${finished.toFixed(0)} ms.`}>
        {width => {
          const x = value => 14 + value * (width - 28) / 240;
          return <>
            {waits.map(({ at, response }, index) => <g key={at}><path d={`M${x(at)} ${24 + index * 15}H${x(at + response)}`} stroke={response > 50 ? tone.bad : tone.wait} strokeWidth="5" /><circle cx={x(at)} cy={24 + index * 15} r="5" fill={c.ink} /><path d={`M${x(at)} ${30 + index * 15}V108`} stroke={c.grid} strokeWidth="1.4" /></g>)}
            <rect x={x(0)} y="108" width={x(240) - x(0)} height="40" rx="3" fill={tone.rest} fillOpacity=".08" stroke={c.axis} strokeWidth="1" />
            {tasks.map(({ kind, from, to }) => <rect key={kind + from} x={x(from) + 0.5} y="110" width={Math.max(1, x(to) - x(from) - 1)} height="36" fill={kind === 'press' ? tone.good : tone.work} fillOpacity={kind === 'press' ? 0.9 : 0.4} stroke={kind === 'press' ? tone.good : tone.work} strokeWidth="1" />)}
            <Text x={14} y={14} anchor="start" tone={c.muted}>dot: press, line: until its answer</Text>
            <TimeAxis x={x} y={168} ticks={[0, 60, 120, 180, 240]} end={240} />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Long job', tone.work, 'band'], ['Press handled', tone.good, 'band'], ['Waits', tone.wait], ['Waits over 50 ms', tone.bad]]} />
    <ControlGroup title="The long job">
      <Slider name="Work in total" min={0} max={180} step={10} value={work} format={value => value + ' ms'} onChange={setWork} />
      <Slider name="Cut into pieces" min={1} max={12} value={pieces} onChange={setPieces} />
    </ControlGroup>
  </Bench>;
}

export function LockLab() {
  const [workers, setWorkers] = useState(2);
  const [hold, setHold] = useState(5);
  const [outside, setOutside] = useState(15);
  const { spans, done, bound, perSecond } = lockSchedule({ workers, hold, outside });
  const useful = Math.ceil((outside + hold) / hold);
  const full = workers >= (outside + hold) / hold;
  const top = 1000;
  const rate = count => 1000 * Math.min(count / (outside + hold), 1 / hold);
  return <Bench caption="Every worker repeats the same round: its own work, then the shared part under one lock. All rounds are equally long. Real rounds vary, so real throughput bends earlier and stays a little below the lines."
    items={[['Rounds in 100 ms', done], ['Long-run rate', `${perSecond.toFixed(0)} a second`], ['Limit of the lock', `${bound.toFixed(0)} a second`]]}
    result={full ? `The lock is never free any more. ${workers > useful ? `${workers - useful} of the ${workers} workers add only waiting.` : 'One more worker would only wait.'}` : `The lock still has free time. One more worker adds ${(rate(workers + 1) - rate(workers)).toFixed(0)} rounds a second.`}>
    <StagePair>
      <PlotStage formula="The first 100 ms" status={full ? 'lock is full' : 'lock has gaps'} tone={full ? 'signal' : 'success'}>
        <Drawing height={270} maxWidth={420} label={`${workers} workers finish ${done} rounds in 100 ms.`}>
          {width => {
            const x = value => 26 + value * (width - 40) / 100;
            const part = (from, to, y, colour, strong) => to > from && from < 100 && <rect x={x(from)} y={y} width={x(Math.min(100, to)) - x(from)} height="18" fill={colour} fillOpacity={strong ? 0.75 : 0.25} stroke={colour} strokeWidth="1" />;
            return <>{Array.from({ length: workers }, (_, worker) => <Text key={worker} x={16} y={24 + worker * 26} tone={c.muted}>{worker + 1}</Text>)}
              {spans.map(({ worker, starts, asks, from, to }) => <g key={worker + '-' + starts}>{part(starts, asks, 10 + worker * 26, tone.work)}{part(asks, from, 10 + worker * 26, tone.wait)}{part(from, to, 10 + worker * 26, tone.store, true)}</g>)}
              <TimeAxis x={x} y={222} ticks={[0, 50, 100]} end={100} /></>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="Rounds a second" status={`${perSecond.toFixed(0)}`}>
        <Drawing height={270} maxWidth={420} label={`Long-run rate for 1 to 8 workers: ${Array.from({ length: 8 }, (_, index) => rate(index + 1).toFixed(0)).join(', ')}. The lock allows ${bound.toFixed(0)}.`}>
          {width => <FigurePlot x={50} y={34} w={width - 64} h={184} xDomain={[0, 8]} yDomain={[0, top]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 250, 500, 750, 1000]} xLabel="Workers" yLabel="Rounds a second">{(px, py) => <>
            <Limit y={py(Math.min(top, bound))} from={px(0)} to={px(8)} />
            {Array.from({ length: 8 }, (_, index) => <circle key={index} cx={px(index + 1)} cy={py(rate(index + 1))} r={index + 1 === workers ? 8 : 4.5} fill={index + 1 === workers ? tone.good : tone.work} />)}
          </>}</FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Own work', tone.work, 'band'], ['Waits', tone.wait, 'band'], ['Holds the lock', tone.store, 'band'], ['Limit of the lock', tone.bad, 'dashed'], ['Your setting', tone.good, 'dot']]} />
    <ControlGroup title="Workers and lock">
      <Slider name="Workers" min={1} max={8} value={workers} onChange={setWorkers} />
      <Slider name="Lock held" min={1} max={10} value={hold} format={value => value + ' ms'} onChange={setHold} />
      <Slider name="Own work" min={0} max={30} step={5} value={outside} format={value => value + ' ms'} onChange={setOutside} />
    </ControlGroup>
  </Bench>;
}

export function QueueLab() {
  const [spacing, setSpacing] = useState(2);
  const [waitingSlots, setWaitingSlots] = useState(2);
  const [slow, setSlow] = useState(false);
  const { jobs, admitted, rejected, p50, p95 } = simulateQueue({
    arrivals: Array.from({ length: 20 }, (_, index) => index * spacing), waitingSlots,
    serviceTime: index => slow && (index + 1) % 5 === 0 ? 15 : 5,
  });
  const longest = Math.max(...jobs.filter(job => !job.rejected).map(job => job.start - job.arrival));
  return <Bench caption="Twenty jobs come at equal distances to one worker, who takes them in order. A job needs 5 ms. Waiting places do not include the job being worked on. A job that ends makes room before the next one arrives. The percentiles count only the admitted jobs."
    items={[['Admitted', admitted], ['Rejected', rejected], ['Completed p50', `${p50} ms`], ['Completed p95', `${p95} ms`]]}
    result={rejected ? `${rejected} of 20 jobs are turned away. The p95 of ${p95} ms says nothing about them.` : longest ? `Every job gets in, and the longest wait is ${longest} ms.` : 'The worker is free whenever a job arrives, so nobody waits.'}>
    <PlotStage formula="waiting time + work = response" status={rejected ? `${rejected} rejected` : 'all admitted'} tone={rejected ? 'danger' : 'success'}>
      <Drawing height={286} label={`Response of each job: ${jobs.map((job, index) => job.rejected ? `${index + 1} rejected` : `${index + 1} ${job.response} ms`).join(', ')}.`}>
        {width => <><FigurePlot x={38} y={36} w={width - 52} h={196} xDomain={[0.25, 20.75]} yDomain={[0, 80]} xTicks={[1, 5, 10, 15, 20]} yTicks={[0, 20, 40, 60, 80]}>{(px, py) => jobs.map((job, index) => {
          const w = Math.min(18, (px(2) - px(1)) * 0.72);
          if (job.rejected) return <Cross key={index} x={px(index + 1)} y={py(4)} size={Math.min(5, w / 2)} tone={tone.bad} />;
          const waited = job.start - job.arrival;
          return <g key={index}>{waited > 0 && <rect x={px(index + 1) - w / 2} y={py(job.response)} width={w} height={py(0) - py(waited)} fill={tone.wait} fillOpacity=".35" stroke={tone.wait} strokeWidth="1.2" />}<rect x={px(index + 1) - w / 2} y={py(job.response - waited)} width={w} height={py(0) - py(job.response - waited)} fill={tone.work} fillOpacity=".55" stroke={tone.work} strokeWidth="1.2" /></g>;
        })}</FigurePlot>
          <HaloLabel className="axis-title" x={8} y={24} anchor="start" size={13}>Response (ms)</HaloLabel><HaloLabel className="axis-title" x={width / 2 + 10} y={274} size={13}>Job, in order of arrival</HaloLabel></>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Waiting', tone.wait, 'band'], ['Being worked on', tone.work, 'band'], ['Rejected (cross)', tone.bad]]} />
    <ControlGroup title="Arrivals and queue">
      <Slider name="Arrival spacing" min={1} max={10} value={spacing} format={value => value + ' ms'} onChange={setSpacing} />
      <Slider name="Waiting slots" min={0} max={8} value={waitingSlots} onChange={setWaitingSlots} />
      <ChipToggle label="Every fifth job needs 15 ms" checked={slow} onChange={setSlow} />
    </ControlGroup>
  </Bench>;
}

export function CacheLab() {
  const [ttl, setTtl] = useState(10);
  const [invalidate, setInvalidate] = useState(false);
  const { reads, hits, misses, stale, mean } = replayCache({ ttl, invalidate });
  // Each fill opens an entry that lives until it expires, is cleared by the write or is replaced.
  const fills = reads.filter(({ hit }) => !hit).map(({ at, revision }, index, list) => ({ at, revision, until: Math.min(at + ttl, list[index + 1]?.at ?? 7, invalidate && at < 3 ? 3 : 7) }));
  return <Bench caption="One value is read four times and changed once, at 3 ms. Time to live is the longest time an entry may be used. The costs of 1 ms for a hit and 8 ms for a miss are assigned to each read and do not move the clock."
    items={[['Hits', hits], ['Misses', misses], ['Stale reads', stale], ['Mean assigned cost', `${mean.toFixed(2)} ms`]]}
    result={stale ? `${stale} ${stale === 1 ? 'read gets' : 'reads get'} the old value after the change. The cache still trusts its entry.` : invalidate ? 'The change clears the entry, so the next read fetches the new value. This costs one more miss.' : `The entry has expired before the first read after the change. That depends on the timing. ${misses} of 4 reads go to the database.`}>
    <PlotStage formula="one value, four reads" status={stale ? `${stale} stale` : 'all current'} tone={stale ? 'danger' : 'success'}>
      <Drawing height={246} label={reads.map(read => `Read at ${read.at} ms: ${read.hit ? 'hit' : 'miss'}, version ${read.revision}, ${read.isStale ? 'stale' : 'current'}`).join('. ')}>
        {width => {
          const x = value => 74 + value * (width - 90) / 7;
          return <>
            <Text x={66} y={38} anchor="end">database</Text><Bar x={x(0)} y={20} w={x(3) - x(0)} tone={tone.rest}>version 1</Bar><Bar x={x(3)} y={20} w={x(7) - x(3)} tone={tone.good} strong>version 2</Bar>
            <Text x={66} y={108} anchor="end">cache</Text><rect x={x(0)} y="90" width={x(7) - x(0)} height="26" rx="3" fill="none" stroke={c.grid} strokeWidth="1.4" strokeDasharray="4 3" />
            {fills.filter(({ at, until }) => until > at).map(({ at, until, revision }) => <Bar key={at} x={x(at)} y={90} w={x(until) - x(at)} tone={revision === 1 ? tone.store : tone.good} strong={revision === 2}>{x(until) - x(at) > 60 ? `version ${revision}` : revision}</Bar>)}
            {reads.map(read => <g key={read.at}>{read.hit ? <path d={`M${x(read.at) + 5} 158V120`} stroke={read.isStale ? tone.bad : tone.good} strokeWidth="2.4" /> : <Arrow x1={x(read.at) + 5} y1={158} x2={x(read.at) + 5} y2={50} color={tone.link} />}
              <circle cx={x(read.at) + 5} cy={162} r="6" fill={read.isStale ? tone.bad : read.hit ? tone.good : tone.link} /></g>)}
            <Text x={66} y={166} anchor="end">reads</Text>
            <TimeAxis x={x} y={192} ticks={[0, 2, 3, 4, 6]} end={7} />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Goes to the database', tone.link, 'dot'], ['Current, from the cache', tone.good, 'dot'], ['Old value', tone.bad, 'dot']]} />
    <ControlGroup title="How entries end">
      <Slider name="Time to live" min={0} max={10} value={ttl} format={value => value + ' ms'} onChange={setTtl} />
      <ChipToggle label="Invalidate on write" checked={invalidate} onChange={setInvalidate} />
    </ControlGroup>
  </Bench>;
}
