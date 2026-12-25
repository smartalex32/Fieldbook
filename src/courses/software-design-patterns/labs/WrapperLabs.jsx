import React, { useState } from 'react';
import {
  c, Cell, ControlGroup, Drawing, Head, Label, LaneLab, LanePlayback, Lanes, Note, Outcome, PlotStage, Rule, Segmented, Select, Slider, tone, useMoments,
} from './kit.jsx';
import { boundaryCases, boundaryPatterns, classifyBoundary } from './boundary-model.js';
import { wrapperLog, wrapperRun } from './models.js';

const messageTone = { call: tone.call, reply: tone.good, fault: tone.fault };
const spanTone = { work: tone.swap, waste: tone.fault };

function whyNot(caseId, pattern) {
  const an = pattern === 'Adapter' ? 'An' : 'A';
  if (caseId === 'legacy') return pattern === 'Facade' ? 'A Facade bundles several steps behind one call. It passes the answer on as it is, still in tenths of a degree.' : `A ${pattern} keeps the same call. It passes readC on, and the old sensor does not know that name.`;
  if (caseId === 'import') return `${an} ${pattern} stands in front of one call. The app still has to make three calls and remember their order.`;
  if (caseId === 'lazy') return `The app gets its answer, but the connection was opened before anybody asked. ${an} ${pattern} does not control when that happens.`;
  return `The app gets its answer, but nobody noted how long it took. That is not the job of ${an.toLowerCase()} ${pattern}.`;
}

export function BoundaryLab() {
  const [caseId, setCaseId] = useState(boundaryCases[0].id);
  const [choice, setChoice] = useState('Proxy');
  const scenario = boundaryCases.find(({ id }) => id === caseId);
  const { reason } = classifyBoundary(caseId, choice);
  const run = wrapperRun(caseId, choice);
  const clock = useMoments([0, 12, 24, 50, 78, 100], { rate: 20, initial: 100 });
  const now = clock.time;
  const lanes = caseId === 'import' ? ['App', 'Wrapper', 'Decode', 'Check', 'Save'] : ['App', 'Wrapper', caseId === 'legacy' ? 'Sensor' : 'Archive'];
  const over = now >= 100;
  return <LaneLab caption="Each case asks for one job. A real wrapper can do several. The drawing shows the order of the calls, not their duration.">
    <ControlGroup title="The need and the wrapper">
      <Select name="Requirement" value={caseId} onChange={setCaseId} options={boundaryCases.map(({ id, label }) => [id, label])} />
      <Segmented label="Wrapper" value={choice} onChange={setChoice} options={Object.keys(boundaryPatterns).map(name => [name, name])} />
    </ControlGroup>
    <p className="lab-caption">{scenario.need}</p>
    <PlotStage formula={choice} status={over ? run.fits ? 'Does the job' : 'Job not done' : 'Calls under way'} tone={over ? run.fits ? 'success' : 'danger' : 'primary'}>
      <Drawing maxWidth={640} height={lanes.length === 5 ? 262 : 204} label={`${scenario.label} with ${choice === 'Adapter' ? 'an' : 'a'} ${choice}. The app makes ${run.appCalls} ${run.appCalls === 1 ? 'call' : 'calls'} and gets ${run.appGets}. ${run.fits ? 'The job is done.' : 'The job is not done.'}`}>
        {width => <Lanes lanes={lanes.map(name => ({ name }))} x={72} w={width - 84} y={24} gap={lanes.length === 5 ? 54 : 76} foot={14} domain={[0, 100]} now={now} cursor={!over}
          messages={run.messages.map(({ kind, ...message }) => ({ along: 0.4, ...message, tone: messageTone[kind] }))}
          spans={run.spans.map(({ kind, ...span }) => ({ ...span, tone: spanTone[kind], dash: kind === 'waste' ? '4 3' : undefined }))} />}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`${Math.round(now)}% of the calls`} />
    <Outcome quiet={clock.playing} items={[['Calls the app makes', run.appCalls], ['The app gets', run.appGets], [choice, boundaryPatterns[choice]]]}>
      {run.fits ? reason : whyNot(caseId, choice)}
    </Outcome>
  </LaneLab>;
}

export function WrapperOrderLab() {
  const [order, setOrder] = useState('outside');
  const [failures, setFailures] = useState(1);
  const [pause, setPause] = useState(0);
  const { attempts, log, waited, logged } = wrapperLog({ failures, pause, order });
  const outside = order === 'outside';
  const end = [30, 60, 90].find(limit => limit >= waited);
  return <LaneLab caption="A failed attempt takes 5 ms and the successful one 8 ms. The wrappers themselves cost no time here, and the last attempt always works.">
    <PlotStage formula={outside ? 'Timed(Retry(read))' : 'Retry(Timed(read))'} status={log.length === 1 ? '1 entry in the log' : `${log.length} entries in the log`} tone="primary">
      <Drawing maxWidth={680} height={216} label={`${attempts.length} attempts over ${waited} ms. The timer logs ${log.map(({ from, to }) => `${to - from} ms`).join(', ')}.`}>
        {width => {
          const px = value => 14 + value * (width - 28) / end;
          return <>
            <Head x={14} y={18}>What happens</Head>
            {attempts.map(({ from, to, ok }) => <Cell key={from} x={px(from)} y={28} w={px(to) - px(from)} h={34} tone={ok ? tone.good : tone.fault} dash={ok ? undefined : '4 3'} strong={ok} />)}
            {attempts.slice(1).map(({ from }, index) => from > attempts[index].to && <path key={from} d={`M${px(attempts[index].to)} 45H${px(from)}`} stroke={tone.rest} strokeWidth="2" strokeDasharray="2 4" />)}
            <Note x={14} y={82} anchor="start">{failures ? 'dashed: failed, solid: worked' : 'it works at once'}</Note>
            <Rule y={94} x1={14} x2={width - 14} /><Head x={14} y={116}>What the timer logs</Head>
            {log.map(({ from, to }) => <g key={from}><path d={`M${px(from) + 1} 144v12M${px(to) - 1} 144v12M${px(from) + 1} 150H${px(to) - 1}`} stroke={tone.swap} strokeWidth="2.4" fill="none" /><Label x={(px(from) + px(to)) / 2} y={138} size={13} tone={tone.swap}>{to - from}</Label></g>)}
            <path d={`M${px(0)} 174H${px(end)}`} stroke={tone.rest} />{[0, end / 3, end * 2 / 3, end].map(value => <g key={value}><path d={`M${px(value)} 170v8`} stroke={tone.rest} /><Note x={px(value)} y={192} anchor={value === 0 ? 'start' : value === end ? 'end' : 'middle'} mono>{value}</Note></g>)}<Note x={width / 2} y={210}>milliseconds</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The wrappers and the faults">
      <Segmented label="Where is the timer?" value={order} onChange={setOrder} options={[['outside', 'Outside the retry'], ['inside', 'Inside the retry']]} />
      <Slider name="Failed attempts" value={failures} min={0} max={3} onChange={setFailures} />
      <Slider name="Pause before a retry" value={pause} min={0} max={20} step={5} format={value => value + ' ms'} onChange={setPause} />
    </ControlGroup>
    <Outcome items={[['Caller waits', `${waited} ms`], ['Timer logs', log.map(({ from, to }) => to - from).join(' + ') + ' ms'], ['Not in the log', `${waited - logged} ms`]]}>
      {!failures ? 'Without a failure, both orders log the same 8 ms.' : outside ? 'One entry covers everything the caller waited for. It does not say how many attempts there were.' : pause ? 'Each attempt has its own entry. The pauses between them appear nowhere in this log.' : 'Each attempt has its own entry, including the failed ones.'}
    </Outcome>
  </LaneLab>;
}
