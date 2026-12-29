import React, { useState } from 'react';
import {
  Action, Actions, Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Cross, Device, Drawing, Head, KeyShape, Label, Legend, Note, Page, plural, PlotStage, Result, Segmented, Slider, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import {
  copiedAtMinute, copiesOn, credentialJobMinutes, credentialUse, deployMinutes, deployQueue, firstGitopsState, gitopsStep, newerStart, pullImage,
} from './delivery-models.js';
import { candidateErrorLimit, evaluateRollout, serviceErrorLimit } from './models.js';

export function RetentionLab() {
  const [day, setDay] = useState(60);
  const [jobDays, setJobDays] = useState(7);
  const [published, setPublished] = useState(false);
  const [registryDays, setRegistryDays] = useState(180);
  const copies = copiesOn(day, { jobDays, published, registryDays });
  const found = copies.job || copies.registry;
  return <Bench caption="A copy counts only if it is still there on the day when you need it.">
    <PlotStage formula={`needed on day ${day}`} status={found ? 'Version 1.4.3 can come back' : 'No copy left'} tone={found ? 'success' : 'danger'}>
      <Drawing height={180} maxWidth={640} label={`On day ${day} the job’s copy is ${copies.job ? 'there' : 'deleted'} and the registry copy is ${copies.registry ? 'there' : published ? 'deleted' : 'not made'}.`}>
        {width => {
          const left = 74;
          const x = value => left + value / 200 * (width - left - 12);
          // The words “not published” move to the right of the day line when they would meet it.
          const words = x(day) > x(0) - 4 && x(day) < x(0) + 104 ? x(day) + 8 : x(0) + 4;
          const bar = (y, name, days, alive) => <g><Note x={8} y={y + 19} anchor="start" tone={c.ink}>{name}</Note>{days ? <><rect x={x(0)} y={y} width={Math.max(3, x(days) - x(0))} height="28" rx="3" fill={alive ? tone.good : tone.sealed} fillOpacity={alive ? 0.3 : 0.12} stroke={alive ? tone.good : tone.sealed} strokeWidth="1.8" /><path d={`M${x(days)} ${y + 32}H${x(200)}`} stroke={tone.idle} strokeWidth="1.6" strokeDasharray="2 5" /></> : <Note x={words} y={y + 19} anchor="start">not published</Note>}</g>;
          return <>
            <Note x={Math.min(Math.max(x(day), 60), width - 60)} y={16} tone={tone.limit}>day {day}: go back</Note><path d={`M${x(day)} 22V126`} stroke={tone.limit} strokeWidth="2.6" />
            {bar(32, 'job', jobDays, copies.job)}{bar(80, 'registry', published ? registryDays : 0, copies.registry)}
            <path d={`M${x(0)} 134H${x(200)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 50, 100, 150, 200].map(value => <g key={value}><path d={`M${x(value)} 129v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(value)} y={156} anchor={value === 200 ? 'end' : 'middle'} mono>{value}</Note></g>)}<Note x={x(100)} y={175}>days after the release</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Keeping files">
      <Slider name="Needed after" min={0} max={200} step={5} value={day} onChange={setDay} format={value => plural(value, 'day')} />
      <Slider name="Job keeps its copy" min={1} max={30} value={jobDays} onChange={setJobDays} format={value => plural(value, 'day')} />
      <ChipToggle label="Published to the registry" checked={published} onChange={setPublished} />
      {published && <Slider name="Registry keeps it" min={30} max={200} step={10} value={registryDays} onChange={setRegistryDays} format={value => plural(value, 'day')} />}
    </ControlGroup>
    <Result items={[['Job’s copy', copies.job ? 'there' : 'deleted'], ['Registry copy', copies.registry ? 'there' : published ? 'deleted' : 'never made']]}>
      {copies.registry ? 'The registry still has the tested file. Compare its digest and use it.' : copies.job ? `The job’s copy is still there, but it will be deleted after day ${jobDays}.` : published ? `The registry deleted it after ${registryDays} days. Keep files at least as long as you may need them.` : 'You could build it again, but the new file may be different and nobody has tested it.'}
    </Result>
  </Bench>;
}

export function ImagePlatformLab() {
  const [by, setBy] = useState('tag');
  const [moved, setMoved] = useState(false);
  const [armTested, setArmTested] = useState(false);
  const [platform, setPlatform] = useState('arm64');
  const { index, image, tested } = pullImage({ by, moved, platform, armTested });
  const machine = platform === 'arm64' ? 'station' : 'desktop';
  return <Bench caption="Index c3 was published after the tests. Index e7 comes from a later build that has not been tested.">
    <PlotStage formula={`${machine} asks for ${by === 'tag' ? 'station:1.4.3' : 'digest c3'}`} status={`gets ${image}: ${tested ? 'tested' : 'not tested'}`} tone={tested ? 'success' : 'danger'}>
      <Drawing height={270} maxWidth={560} label={`The ${machine} asks by ${by} and gets image ${image} from index ${index}, which was ${tested ? '' : 'not '}tested.`}>
        {width => {
          const center = width / 2;
          const column = { c3: moved ? width * 0.28 : center, e7: width * 0.74 };
          const half = Math.min(52, width / 4 - 14);
          const used = column[index];
          const indexBox = (id, images) => <g key={id}><Page x={column[id] - half} y={68} w={half * 2} h={64} tone={id === index ? tone.sealed : tone.idle} strong={id === index} title={`index ${id}`} lines={['2 images']} />{images.map(([name, kind, ok], order) => { const x = column[id] + (order ? half / 2 + 3 : -half / 2 - 3); const own = id === index && kind === platform; return <g key={name}><path d={`M${x} 132V150`} stroke={own ? ok ? tone.good : tone.bad : tone.idle} strokeWidth={own ? 3 : 1.6} /><Cell x={x - half / 2} y={152} w={half} h={30} tone={ok ? tone.good : tone.bad} strong={own}>{name}</Cell></g>; })}</g>;
          return <>
            <Cell x={(by === 'tag' ? column[moved ? 'e7' : 'c3'] : column.c3) - 50} y={6} w={100} h={28} tone={tone.limit} strong>{by === 'tag' ? 'tag 1.4.3' : 'digest c3'}</Cell><Arrow x1={used} y1={36} x2={used} y2={64} color={tone.limit} />
            {indexBox('c3', [['a1', 'amd64', true], ['b2', 'arm64', armTested]])}{moved && indexBox('e7', [['d4', 'amd64', false], ['f5', 'arm64', false]])}
            {(() => { const x = used + (platform === 'arm64' ? half / 2 + 3 : -half / 2 - 3); return <><Arrow x1={x} y1={184} x2={x} y2={208} color={tested ? tone.good : tone.bad} width={2.8} /><Device kind={platform === 'arm64' ? 'sensor' : 'laptop'} x={x} y={232} tone={tested ? tone.good : tone.bad} /><Note x={x} y={266} tone={c.ink}>{machine}</Note></>; })()}
            <Note x={8} y={204} anchor="start">green: tested</Note><Note x={8} y={222} anchor="start">red: not</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Machine and name">
      <Segmented label="Machine" value={platform} onChange={setPlatform} options={[['arm64', 'Station, arm64'], ['amd64', 'Desktop, amd64']]} />
      <Segmented label="Asks by" value={by} onChange={setBy} options={[['tag', 'Tag'], ['digest', 'Digest']]} />
      <ChipToggle label="Tag moved to a later build" checked={moved} onChange={setMoved} />
      <ChipToggle label="arm64 image b2 tested" checked={armTested} onChange={setArmTested} />
    </ControlGroup>
    <Result items={[['Index', index], ['Image', image]]}>
      {tested ? by === 'tag' ? 'This time the tag still leads to the tested image. Nothing guarantees that for tomorrow.' : 'The digest leads to the tested image, wherever the tag points.' : index === 'e7' ? 'Somebody moved the tag. The same name now brings an image from another build.' : 'The desktop image a1 passed. The station needs b2, and nobody has run it.'}
    </Result>
  </Bench>;
}

export function DeployQueueLab() {
  const [olderStart, setOlderStart] = useState(12);
  const [oneAtATime, setOneAtATime] = useState(false);
  const [refuseOlder, setRefuseOlder] = useState(false);
  const run = deployQueue({ olderStart, oneAtATime, refuseOlder });
  const good = !run.overlap && run.final === 42;
  return <Bench caption="Version 42 is newer than version 41. The last installation decides which one stays.">
    <PlotStage formula={`version ${run.final} stays`} status={run.overlap ? `${run.overlap} min at once` : good ? 'Newest version, no overlap' : 'Older version stays'} tone={good ? 'success' : 'danger'}>
      <Drawing height={208} maxWidth={640} label={`Version 42 installs from minute ${run.newer}. Version 41 ${run.refused ? 'is refused' : `installs from minute ${run.older}`}. The overlap lasts ${plural(run.overlap, 'minute')}. Version ${run.final} stays.`}>
        {width => {
          const x = minute => 12 + minute / 36 * (width - 24);
          const span = deployMinutes / 36 * (width - 24);
          const from = Math.max(run.older, run.newer);
          const wait = (asked, start, y) => start > asked && <path d={`M${x(asked)} ${y + 17}H${x(start)}`} stroke={tone.limit} strokeWidth="6" strokeOpacity=".5" />;
          return <>
            <Head x={12} y={18}>Version 42</Head>{wait(newerStart, run.newer, 26)}<Cell x={x(run.newer)} y={26} w={span} h={34} tone={tone.sealed} strong>42</Cell>
            <Head x={12} y={82}>Version 41</Head>{!run.refused && wait(olderStart, run.older, 90)}{run.refused ? <Verdict x={x(run.older)} y={107} ok={false} /> : <Cell x={x(run.older)} y={90} w={span} h={34} tone={tone.limit} strong>41</Cell>}
            {run.overlap > 0 && <rect x={x(from)} y="22" width={run.overlap / 36 * (width - 24)} height="106" fill={tone.bad} fillOpacity=".2" stroke={tone.bad} strokeDasharray="4 3" />}
            <path d={`M${x(0)} 142H${x(36)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 10, 20, 30].map(minute => <g key={minute}><path d={`M${x(minute)} 137v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(minute)} y={164} mono>{minute}</Note></g>)}<Note x={x(36)} y={164} anchor="end">min</Note>
            <Note x={12} y={194} anchor="start" tone={c.ink}>stays at the end:</Note><Cell x={130} y={176} w={52} h={28} tone={run.final === 42 ? tone.good : tone.bad} strong>{run.final}</Cell>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Rules">
      <Slider name="Version 41 approved at minute" min={0} max={28} value={olderStart} onChange={setOlderStart} />
      <ChipToggle label="One at a time" checked={oneAtATime} onChange={setOneAtATime} />
      <ChipToggle label="Refuse older releases" checked={refuseOlder} onChange={setRefuseOlder} />
    </ControlGroup>
    <Result items={[['Overlap', `${run.overlap} min`], ['Stays', `version ${run.final}`]]}>
      {run.refused ? 'Version 41 comes after version 42, so it is refused. The newest version stays.' : run.overlap ? 'Two installations change production at the same time. Parts of both may be mixed.' : run.final === 42 ? 'Version 41 was finished before version 42 began. The order is right.' : 'There is no overlap, but the older version comes last and replaces the newer one.'}
    </Result>
  </Bench>;
}

export function CredentialLab() {
  const [kind, setKind] = useState('short');
  const [minutes, setMinutes] = useState(10);
  const lifetime = kind === 'short' ? minutes : Infinity;
  const { jobFinishes, misuseMinutes } = credentialUse(lifetime);
  const misuse = Number.isFinite(misuseMinutes) ? `${misuseMinutes} min` : 'no end';
  return <Bench caption="The red part is the time in which somebody else could use the copy.">
    <PlotStage formula={kind === 'short' ? `credential for ${minutes} min` : 'fixed password'} status={!jobFinishes ? 'Job stops half way' : misuseMinutes ? `copy works: ${misuse}` : 'copy is worthless'} tone={!jobFinishes || misuseMinutes > 15 ? 'danger' : 'success'}>
      <Drawing height={196} maxWidth={640} label={`The job needs ${credentialJobMinutes} minutes. The credential works for ${kind === 'short' ? minutes + ' minutes' : 'an unlimited time'}. The copy is useful for ${misuse}.`}>
        {width => {
          const left = 80;
          const x = minute => left + minute / 60 * (width - left - 14);
          const end = Math.min(60, lifetime);
          return <>
            <Note x={8} y={47} anchor="start" tone={c.ink}>job</Note><rect x={x(0)} y="30" width={x(8) - x(0)} height="26" rx="3" fill={tone.sealed} fillOpacity=".25" stroke={tone.sealed} strokeWidth="1.8" />{!jobFinishes && <Cross x={x(end)} y={43} size={6} />}
            <Note x={8} y={87} anchor="start" tone={c.ink}>credential</Note><rect x={x(0)} y="70" width={x(end) - x(0)} height="26" rx="3" fill={tone.key} fillOpacity=".22" stroke={tone.key} strokeWidth="1.8" />{end - 0 >= 14 && <KeyShape x={x(end) - 20} y={82} s={0.8} />}
            <Note x={8} y={127} anchor="start" tone={c.ink}>the copy</Note>{misuseMinutes > 0 ? <rect x={x(copiedAtMinute)} y="110" width={x(end) - x(copiedAtMinute)} height="26" rx="3" fill={tone.bad} fillOpacity=".3" stroke={tone.bad} strokeWidth="1.8" /> : <Verdict x={x(copiedAtMinute)} y={123} ok r={9} />}
            {!Number.isFinite(misuseMinutes) && <Label x={x(60) - 6} y={128} anchor="end" size={13} halo="none">and on</Label>}
            <path d={`M${x(copiedAtMinute)} 22V142`} stroke={tone.bad} strokeWidth="2" strokeDasharray="4 3" /><Note x={x(copiedAtMinute)} y={16} anchor="start" tone={tone.bad}>copied in minute 5</Note>
            <path d={`M${x(0)} 150H${x(60)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 20, 40, 60].map(minute => <g key={minute}><path d={`M${x(minute)} 145v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(minute)} y={172} anchor={minute === 60 ? 'end' : 'middle'} mono>{minute}</Note></g>)}<Note x={x(30)} y={191}>minutes</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Credential">
      <Segmented label="Kind" value={kind} onChange={setKind} options={[['short', 'Made for this job'], ['fixed', 'Fixed password']]} />
      {kind === 'short' && <Slider name="Works for" min={2} max={60} value={minutes} onChange={setMinutes} format={value => value + ' min'} />}
    </ControlGroup>
    <Result items={[['Job', jobFinishes ? 'finishes' : 'stops'], ['Copy works for', misuse]]}>
      {kind === 'fixed' ? 'The copy works until somebody notices and changes the password.' : !jobFinishes ? `The credential ends in minute ${minutes}, but the job needs ${credentialJobMinutes} minutes.` : minutes <= 15 ? `Long enough for the job. The copy works for only ${misuseMinutes} more minutes.` : `The job was finished in minute ${credentialJobMinutes}. The copy still works for ${misuseMinutes} minutes after it was made.`}
    </Result>
  </Bench>;
}

const rate = value => `${value.toLocaleString('en-GB', { maximumFractionDigits: 2 })}%`;

export function DeploymentLab() {
  const [traffic, setTraffic] = useState(10);
  const [candidateError, setCandidateError] = useState(2);
  const [compatible, setCompatible] = useState(true);
  const [rollbackRequested, setRollbackRequested] = useState(false);
  const { mixedError, candidateBreach, serviceBreach } = evaluateRollout({ traffic, candidateError, compatible, rollbackRequested });
  const breach = candidateBreach || serviceBreach;
  const status = rollbackRequested ? compatible ? 'Rollback possible' : 'Rollback blocked' : breach ? 'Stop: over the limit' : 'Within the limits';
  return <Bench caption={`Width is the share of requests, height is the share of errors. The old version fails in 0.5% of requests. Limits: ${candidateErrorLimit}% for the new version, ${serviceErrorLimit}% for all requests.`}>
    <PlotStage formula={`${traffic}% of requests to the new version`} status={status} tone={rollbackRequested ? compatible ? 'success' : 'danger' : breach ? 'danger' : 'success'}>
      <Legend items={[['Old version', tone.sealed], ['New version', candidateBreach ? tone.bad : tone.good], ['Limits', tone.limit]]} />
      <Drawing height={rollbackRequested ? 296 : 204} maxWidth={600} label={`The new version gets ${traffic}% of requests and fails in ${rate(candidateError)}. Over all requests ${rate(mixedError)} fail. ${status}.`}>
        {width => {
          const left = 34;
          const x = share => left + share / 100 * (width - left - 64);
          const y = error => 164 - error * 7.2;
          const split = x(100 - traffic);
          return <>
            {[0, 5, 10, 15, 20].map(error => <g key={error}><path d={`M${x(0)} ${y(error)}H${x(100)}`} stroke={c.grid} strokeWidth="1.4" /><Note x={left - 6} y={y(error) + 5} anchor="end" mono>{error}</Note></g>)}
            {traffic < 100 && <rect x={x(0)} y={y(0.5)} width={split - x(0)} height={y(0) - y(0.5)} fill={tone.sealed} fillOpacity=".5" stroke={tone.sealed} />}{traffic > 0 && <rect x={split} y={y(candidateError)} width={x(100) - split} height={y(0) - y(candidateError)} fill={candidateBreach ? tone.bad : tone.good} fillOpacity=".4" stroke={candidateBreach ? tone.bad : tone.good} strokeWidth="1.8" />}
            <path d={`M${split} 14V170`} stroke={c.axis} strokeWidth="2" /><path d={`M${x(0)} ${y(serviceErrorLimit)}H${x(100)}`} stroke={tone.limit} strokeWidth="1.8" /><Note x={x(100) + 6} y={y(candidateErrorLimit) - 1} anchor="start" tone={tone.limit}>new: {candidateErrorLimit}%</Note><Note x={x(100) + 6} y={y(serviceErrorLimit) + 8} anchor="start" tone={tone.limit}>all: {serviceErrorLimit}%</Note>{traffic > 0 && <path d={`M${split} ${y(candidateErrorLimit)}H${x(100)}`} stroke={tone.limit} strokeWidth="2.6" />}
            <path d={`M${x(0)} ${y(mixedError)}H${x(100)}`} stroke={c.ink} strokeWidth="2.4" strokeDasharray="6 4" /><Note x={traffic > 60 ? x(100) - 4 : x(0) + 6} anchor={traffic > 60 ? 'end' : 'start'} y={Math.min(y(mixedError), y(2)) - 7} tone={c.ink}>all: {rate(mixedError)}</Note>
            <Note x={x(0)} y={182} anchor="start">old {100 - traffic}%</Note><Note x={x(100)} y={182} anchor="end">new {traffic}%</Note><Note x={x(50)} y={200}>share of requests</Note>
            {rollbackRequested && <><path d={`M8 212H${width - 8}`} stroke={c.line} /><Page x={8} y={224} w={122} h={60} tone={compatible ? tone.good : tone.limit} title="Stored" lines={[compatible ? 'level: 1.25' : 'level_mm: 1250']} /><Arrow x1={134} y1={254} x2={156} y2={254} color={compatible ? tone.good : tone.bad} /><Cell x={160} y={236} w={62} h={36} tone={tone.sealed}>old</Cell><Verdict x={238} y={254} ok={compatible} />{width > 360 && <Note x={256} y={259} anchor="start" tone={compatible ? tone.good : tone.bad}>{compatible ? 'finds “level”' : 'finds no “level”'}</Note>}</>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Rollout">
      <Slider name="Canary traffic share" value={traffic} onChange={setTraffic} min={0} max={100} step={5} format={value => value + '%'} />
      <Slider name="Candidate error rate" value={candidateError} onChange={setCandidateError} min={0} max={20} step={0.5} format={value => value + '%'} />
      <ChipToggle label="Ask for a rollback" checked={rollbackRequested} onChange={setRollbackRequested} />
      {rollbackRequested && <ChipToggle label="Old version can read the stored data" checked={compatible} onChange={setCompatible} />}
    </ControlGroup>
    <Result items={[['New version', traffic ? `${rate(candidateError)}, limit ${candidateErrorLimit}%` : 'no requests'], ['All requests', `${rate(mixedError)}, limit ${serviceErrorLimit}%`]]}>
      {rollbackRequested ? compatible ? 'The old version still finds the field it needs. It can take over again. Then check that readings arrive.' : 'The old version cannot read what the new one has written. Repair the new version or restore the data with a tested procedure.' : traffic === 0 ? 'Nobody uses the new version yet, so there is nothing to measure.' : candidateBreach && !serviceBreach ? `The total is still within its limit because the other ${100 - traffic}% of requests go to the old version. The new version alone is over its limit.` : breach ? 'Too many requests fail in the whole service. Stop sending more requests to the new version.' : 'Both values are within their limits.'}
    </Result>
  </Bench>;
}

const eventNames = { start: 'start', hand: 'by hand', approve: 'record', pause: 'pause', resume: 'restart', check: 'check' };

export function ReconcileLab() {
  const [state, setState] = useState(firstGitopsState);
  const act = event => () => setState(current => gitopsStep(current, event));
  const other = version => (version === 'A' ? 'B' : 'A');
  const same = state.record === state.running;
  const last = state.history.at(-1).event;
  return <Bench caption="The lower row shows what was running after each event, the newest on the right.">
    <PlotStage formula={state.paused ? 'controller paused' : 'controller active'} status={same ? 'Record and station agree' : 'Drift'} tone={same ? 'success' : 'danger'}>
      <Drawing height={228} maxWidth={600} label={`The record asks for ${state.record}. The station runs ${state.running}. The controller is ${state.paused ? 'paused' : 'active'}.`}>
        {width => {
          const right = width - 52;
          const step = (width - 16) / 6;
          return <>
            <Head x={52} y={18} anchor="middle">record</Head><Page x={8} y={28} w={88} h={60} strong title="Run" lines={[]}><Label x={52} y={72} size={18} halo="none">{state.record}</Label></Page>
            <Device kind="gateway" x={width / 2} y={58} tone={state.paused ? tone.idle : tone.sealed} /><Head x={width / 2} y={18} anchor="middle">controller</Head>
            <Arrow x1={100} y1={58} x2={width / 2 - 26} y2={58} color={state.paused ? tone.idle : tone.sealed} dashed={state.paused ? '4 4' : undefined} /><Arrow x1={width / 2 + 26} y1={58} x2={right - 44} y2={58} color={state.paused ? tone.idle : same ? tone.good : tone.bad} dashed={state.paused || !same ? '4 4' : undefined} />
            <Head x={right} y={18} anchor="middle">station</Head><Cell x={right - 36} y={32} w={72} h={52} tone={same ? tone.good : tone.bad} strong size={18}>{state.running}</Cell>
            <Note x={width / 2} y={108} tone={same ? tone.good : tone.bad}>{same ? 'the same version' : `should be ${state.record}, is ${state.running}`}</Note><path d={`M8 122H${width - 8}`} stroke={c.line} />
            <Head y={144}>What was running</Head>{state.history.map((item, index) => { const x = 8 + index * step; return <g key={index}><Cell x={x} y={156} w={step - 4} h={34} tone={tone.sealed} strong={index === state.history.length - 1}>{item.running}</Cell><Note x={x + (step - 4) / 2} y={208}>{width > 330 ? eventNames[item.event] : { start: 'start', hand: 'hand', approve: 'rec.', pause: 'stop', resume: 'on', check: 'check' }[item.event]}</Note></g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Events">
      <Actions>
        <Action primary disabled={state.paused} onClick={act('check')}>Let the controller check</Action>
        <Action onClick={act('hand')}>{`Install ${other(state.running)} by hand`}</Action>
        <Action onClick={act('approve')}>{`Approve ${other(state.record)} in the record`}</Action>
        <Action onClick={act('pause')}>{state.paused ? 'Start the controller again' : 'Pause the controller'}</Action>
      </Actions>
    </ControlGroup>
    <Result items={[['Record', state.record], ['Running', state.running]]}>
      {state.paused ? 'The controller does nothing now. Somebody must be responsible until it is started again.' : !same ? `Record and station differ. At the next check the controller will install ${state.record}.` : last === 'check' ? 'The controller has compared both and they agree now.' : 'The station runs what the record asks for.'}
    </Result>
  </Bench>;
}
