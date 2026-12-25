import React, { useState } from 'react';
import {
  Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Cross, Device, Disc, Drawing, Head, Legend, Note, Page, plural, PlotStage, Result, Segmented, Select, Slider, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import {
  checkSnapshot, faultPlaces, noticesFault, smallestTestFor, stationOn, testKinds, weekdays, weekOfChanges,
} from './delivery-models.js';
import { advisoryAgeLimit, evaluateDependencies, jobsBefore, schedulePipeline } from './models.js';

const dayName = day => weekdays[day];

export function InstallReleaseLab() {
  const [today, setToday] = useState(0);
  const [installed, setInstalled] = useState(0);
  const [switchedOn, setSwitchedOn] = useState(2);
  const { present, visible } = stationOn(today, { installed, switchedOn });
  const early = switchedOn < installed;
  return <Bench caption="The switch is a setting of the station. Switching it back is quicker than installing the old version again.">
    <PlotStage formula={`today: ${dayName(today)}`} status={visible ? 'Users see the new behaviour' : present ? 'Installed, still off' : 'Not installed yet'} tone={visible ? 'success' : present ? 'primary' : 'signal'}>
      <Drawing height={206} maxWidth={560} label={`On ${dayName(today)} the new version is ${present ? 'installed' : 'not installed'} and its new behaviour is ${visible ? 'visible' : 'not visible'}.`}>
        {width => {
          const left = 82;
          const step = (width - left - 8) / 5;
          const row = (y, name, colourOf) => <g><Note x={8} y={y + 18} anchor="start" tone={c.ink}>{name}</Note>{weekdays.map((day, index) => { const on = colourOf(index); return <Cell key={day} x={left + index * step} y={y} w={step - 3} h={26} tone={on ?? tone.idle} strong={Boolean(on)} dash={on ? undefined : '4 3'} />; })}</g>;
          return <>
            {weekdays.map((day, index) => <Note key={day} x={left + (index + 0.5) * step - 1} y={20} tone={index === today ? c.ink : c.muted}>{day}</Note>)}
            <rect x={left + today * step - 3} y="4" width={step + 3} height="122" rx="5" fill="none" stroke={tone.limit} strokeWidth="2.6" />
            {row(28, 'installed', day => (day >= installed ? tone.sealed : null))}{row(60, 'switch', day => (day >= switchedOn ? tone.limit : null))}{row(92, 'visible', day => (stationOn(day, { installed, switchedOn }).visible ? tone.good : null))}
            <Device kind="laptop" x={34} y={164} /><Page x={left} y={138} w={width - left - 8} h={58} tone={visible ? tone.good : tone.open} title="Dashboard" lines={[visible ? '1.25 m, rising' : '1.25 m']} />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Days">
      <Slider name="Today" min={0} max={4} value={today} onChange={setToday} format={dayName} />
      <Slider name="Installed on" min={0} max={4} value={installed} onChange={setInstalled} format={dayName} />
      <Slider name="Switched on on" min={0} max={4} value={switchedOn} onChange={setSwitchedOn} format={dayName} />
    </ControlGroup>
    <Result items={[['Deployment', dayName(installed)], ['Release', dayName(Math.max(installed, switchedOn))]]}>
      {early ? `The switch is on from ${dayName(switchedOn)}, but there is nothing to switch on before ${dayName(installed)}.` : visible ? 'The new version is installed and switched on. The dashboard now also says that the level is rising.' : present ? 'The new version is running, but the users do not notice it yet.' : 'The old version is still running.'}
    </Result>
  </Bench>;
}

const commitPlace = { A: [0.1, 78], C: [0.5, 78], Q: [0.72, 78], B: [0.34, 140] };
const snapshotNames = { source: 'Branch alone', merged: 'Merged result', train: 'Merge train' };

export function CombinedCheckLab() {
  const [snapshot, setSnapshot] = useState('source');
  const [repaired, setRepaired] = useState(false);
  const { commits, sent, unit, result, passes } = checkSnapshot({ snapshot, repaired });
  const text = result.toLocaleString('en-GB', { maximumFractionDigits: 4 });
  return <Bench caption="Filled commits are part of the tested state. The true level is 1.25 m in every case.">
    <PlotStage formula={`tested: ${commits.join(' + ')}`} status={passes ? 'Check is green' : 'Check is red'} tone={passes ? 'success' : 'danger'}>
      <Drawing height={264} maxWidth={560} label={`${snapshotNames[snapshot]}: ${sent} ${unit} becomes ${text} m. The check ${passes ? 'passes' : 'fails'}.`}>
        {width => {
          const at = id => [commitPlace[id][0] * width, commitPlace[id][1]];
          const end = [width * 0.92, snapshot === 'source' ? 140 : 78];
          const line = (from, to) => <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke={tone.idle} strokeWidth="2.2" />;
          const third = (width - 60) / 3;
          return <>
            <Note x={8} y={22} anchor="start">default branch</Note><Note x={8} y={176} anchor="start">topic branch</Note>
            {line(at('A'), at('C'))}{line(at('C'), at('Q'))}{line(at('A'), at('B'))}
            {snapshot !== 'source' && <>{line(at(snapshot === 'train' ? 'Q' : 'C'), end)}{line(at('B'), end)}</>}
            {Object.keys(commitPlace).map(id => { const own = commits.includes(id); const [x, y] = at(id); return <Disc key={id} x={x} y={y} r={15} tone={own ? tone.sealed : tone.idle} strong={own} dash={own ? undefined : '4 3'}>{id}</Disc>; })}
            {snapshot !== 'source' && <Disc x={end[0]} y={end[1]} r={12} tone={passes ? tone.good : tone.bad} strong />}
            <Note x={at('C')[0]} y={50} tone={commits.includes('C') ? c.ink : c.muted}>sends metres</Note>
            <path d={`M8 190H${width - 8}`} stroke={c.line} />
            <Cell x={8} y={206} w={third} h={40} tone={tone.open}>{`${sent} ${unit}`}</Cell><Arrow x1={11 + third} y1={226} x2={27 + third} y2={226} />
            <Cell x={30 + third} y={206} w={third} h={40} tone={repaired ? tone.good : tone.sealed}>{repaired ? 'as it is' : '÷ 100'}</Cell><Arrow x1={33 + third * 2} y1={226} x2={49 + third * 2} y2={226} />
            <Cell x={52 + third * 2} y={206} w={third} h={40} tone={passes ? tone.good : tone.bad} strong>{`${text} m`}</Cell>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Check">
      <Segmented label="What is tested" value={snapshot} onChange={setSnapshot} options={Object.entries(snapshotNames)} />
      <ChipToggle label="Converter repaired for metres" checked={repaired} onChange={setRepaired} />
    </ControlGroup>
    <Result items={[['Expected', '1.25 m'], ['Got', `${text} m`]]}>
      {snapshot === 'source' ? repaired ? 'The repaired converter expects metres, but this old state still sends centimetres. Bring commit C into the branch before you test.' : 'Green, and true for this state. The check has never seen commit C.' : repaired ? 'The sender and the converter now agree on metres.' : `Commit C already sends metres. The converter divides once more.${snapshot === 'train' ? ' Q was tested too and has nothing to do with it.' : ''}`}
    </Result>
  </Bench>;
}

const operatorDays = { 1: [3], 2: [1, 3], 3: [0, 2, 4], 5: [0, 1, 2, 3, 4] };
const hoursText = hours => (hours >= 24 ? `${Math.floor(hours / 24)} d ${hours % 24} h` : `${hours} h`);

export function ReleaseTriggerLab() {
  const [times, setTimes] = useState('2');
  const days = times === 'auto' ? null : operatorDays[times];
  const changes = weekOfChanges(days);
  const longest = Math.max(...changes.map(change => change.waitHours));
  const together = Math.max(...changes.map(change => changes.filter(item => item.installedOn === change.installedOn).length));
  return <Bench caption="The upper row shows when a change has passed its checks. The lower row shows when it reaches production.">
    <PlotStage formula={days ? 'continuous delivery' : 'continuous deployment'} status={`longest wait ${hoursText(longest)}`} tone={longest > 24 ? 'signal' : 'success'}>
      <Drawing height={226} maxWidth={620} label={changes.map(change => `Change ${change.ready + 1} is ready on ${weekdays[change.ready]} and waits ${hoursText(change.waitHours)}`).join('. ')}>
        {width => {
          const step = (width - 16) / 8;
          const x = day => 8 + (day > 4 ? 6.5 : day + 0.5) * step;
          const next = changes.find(change => change.installedOn > 4)?.installedOn;
          return <>
            {weekdays.map((day, index) => <Note key={day} x={x(index)} y={38} tone={days?.includes(index) ? tone.limit : c.muted}>{day}</Note>)}
            <Note x={8 + 6.5 * step} y={38}>next week</Note><path d={`M${8 + 5 * step} 26V196`} stroke={c.line} strokeWidth="2" strokeDasharray="4 4" />
            <Head y={16}>Ready</Head><Head y={216}>In production</Head>
            {changes.map((change, index) => { const to = x(change.installedOn); const mates = changes.filter(item => item.installedOn === change.installedOn); const shift = (mates.indexOf(change) - (mates.length - 1) / 2) * 25; return <g key={index}><path d={`M${x(index)} 70L${to + shift} 162`} stroke={change.waitHours ? tone.limit : tone.good} strokeWidth="2.2" strokeOpacity=".7" /><Disc x={x(index)} y={58} r={12} tone={tone.sealed} strong>{index + 1}</Disc><Disc x={to + shift} y={174} r={12} tone={tone.good} strong>{index + 1}</Disc></g>; })}
            {next && <Note x={8 + 6.5 * step} y={56} tone={tone.limit}>{weekdays[next - 7]}</Note>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Who starts the installation">
      <Segmented label="Installed" value={times} onChange={setTimes} options={[['1', 'By hand, Thu'], ['2', 'By hand, Tue and Thu'], ['3', 'By hand, Mon, Wed, Fri'], ['5', 'By hand, every day'], ['auto', 'Automatically']]} />
    </ControlGroup>
    <Result items={[['Longest wait', hoursText(longest)], ['Most at once', plural(together, 'change')]]}>
      {!days ? 'Each change goes out alone as soon as it has passed. If something breaks, there is one suspect.' : together > 1 ? `Up to ${together} changes go out together. If something breaks, each of them is a suspect.` : 'One change at a time, always while an operator is there.'}
    </Result>
  </Bench>;
}

export function PipelineLab() {
  const [mode, setMode] = useState('stages');
  const [slots, setSlots] = useState(2);
  const [first, setFirst] = useState('Unit');
  const choice = mode === 'dag' && slots <= 2;
  const result = schedulePipeline(mode, slots, choice ? first : undefined);
  const byId = new Map(result.jobs.map(job => [job.id, job]));
  return <Bench caption="A job uses one runner until it is finished. When two jobs are ready, the order below decides which one goes first.">
    <PlotStage formula={`${plural(slots, 'runner')}, ${mode === 'stages' ? 'stages' : 'dependencies'}`} status={result.elapsed === result.bound ? 'as fast as this plan allows' : `${result.elapsed - result.bound} min over the longest chain`} tone={result.elapsed === result.bound ? 'success' : 'signal'}>
      <Legend items={[['Runs', tone.sealed], ['Waits for a runner', tone.limit]]} />
      <Drawing height={236} maxWidth={680} label={'Job schedule in minutes. ' + result.jobs.map(job => `${job.id} from ${job.start} to ${job.finish}`).join('. ')}>
        {width => {
          const left = 84;
          const scale = (width - left - 14) / 23;
          const x = time => left + time * scale;
          return <>
            {[0, 5, 10, 15, 20].map(time => <g key={time}><path d={`M${x(time)} 10V192`} stroke={c.grid} strokeWidth="1.4" /><Note x={x(time)} y={210} mono>{time}</Note></g>)}<Note x={x(11.5)} y={228}>minutes</Note>
            {result.jobs.map((job, index) => { const y = 14 + index * 36; const ready = Math.max(0, ...jobsBefore(mode, job.id).map(id => byId.get(id).finish)); return <g key={job.id}>
              <Note x={8} y={y + 19} anchor="start" tone={c.ink}>{job.id}</Note>{ready > 0 && <path d={`M${x(0)} ${y + 14}H${x(ready)}`} stroke={tone.idle} strokeWidth="1.8" strokeDasharray="2 5" />}
              {job.start > ready && <rect x={x(ready)} y={y + 7} width={x(job.start) - x(ready)} height="14" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.6" />}
              <Cell x={x(job.start)} y={y} w={(job.finish - job.start) * scale} h={28} tone={tone.sealed} strong>{(job.finish - job.start) * scale > 22 ? job.finish - job.start : undefined}</Cell></g>; })}
            <path d={`M${x(result.elapsed)} 6V196`} stroke={tone.good} strokeWidth="2.6" />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Plan">
      <Select name="Job ordering" value={mode} onChange={setMode} options={[['stages', 'Stage barriers'], ['dag', 'Explicit dependencies']]} />
      <Slider name="Eligible runner slots" value={slots} onChange={setSlots} min={1} max={4} format={value => value + (value === 1 ? ' slot' : ' slots')} />
      {choice && <Segmented label="First of the ready tests" value={first} onChange={setFirst} options={[['Unit', 'Unit'], ['Integration', 'Integration']]} />}
    </ControlGroup>
    <Result items={[['Elapsed', `${result.elapsed} min`], ['Longest chain', `${result.bound} min`]]}>
      {mode === 'stages' ? slots === 1 ? 'One runner does all five jobs one after the other: 23 minutes of work.' : 'Both tests wait for the style check, although they do not need it.' : slots === 1 ? 'The plan is better, but one runner still has to do 23 minutes of work.' : slots === 2 ? first === 'Unit' ? 'Unit starts at minute 4 and Integration has to wait 1 minute for a runner.' : 'Integration is on the longest chain. It goes first, and nothing is lost.' : 'Every job starts as soon as it can. More runners would not help.'}
    </Result>
  </Bench>;
}

const lockedParts = ['adapter', 'encoder', 'charts', 'base'];

export function DependencyLab({ initialAge = 2, showAdvisoryAge = true }) {
  const [connected, setConnected] = useState(false);
  const [warmCache, setWarmCache] = useState(false);
  const [completeMirror, setCompleteMirror] = useState(true);
  const [advisoryAge, setAdvisoryAge] = useState(initialAge);
  const result = evaluateDependencies({ connected, warmCache, completeMirror, advisoryAge });
  const missing = result.seconds === null;
  const stale = showAdvisoryAge && advisoryAge > advisoryAgeLimit;
  const source = missing ? null : { 'Approved upstream': 0, 'Approved mirror': 1, 'Verified cache': 2 }[result.input];
  const held = missing || stale;
  return <Bench caption={`The cache is used only when the mirror holds every package.${showAdvisoryAge ? ` Advisory data may be at most ${advisoryAgeLimit} days old.` : ''}`}>
    <PlotStage formula="4 packages from the lockfile" status={missing ? 'Build held' : stale ? 'Built, but held' : showAdvisoryAge ? 'May go on' : 'Build can start'} tone={held ? 'danger' : 'success'}>
      <Drawing height={showAdvisoryAge ? 324 : 238} maxWidth={560} label={missing ? 'One package is missing from the mirror and the build is held.' : `The packages come from the ${result.input.toLowerCase()} in ${result.seconds} seconds.${stale ? ' The advisory data is too old.' : ''}`}>
        {width => {
          const x = [width / 6, width / 2, width * 5 / 6];
          const half = Math.min(48, width / 6 - 6);
          const age = days => 14 + days / 14 * (width - 28);
          return <>
            {['outside', 'mirror', 'cache'].map((name, index) => <Head key={name} x={x[index]} y={18} anchor="middle" tone={source === index ? tone.good : c.ink}>{name}</Head>)}
            <Device kind="cloud" x={x[0]} y={52} tone={connected ? tone.good : tone.idle} />{!connected && <Verdict x={x[0]} y={86} r={9} ok={false} />}
            {lockedParts.map((part, index) => { const gone = index === 1 && !completeMirror; return <Cell key={part} x={x[1] - half} y={26 + index * 21} w={half * 2} h={19} tone={gone ? tone.bad : tone.good} dash={gone ? '4 3' : undefined}>{gone ? 'missing' : part}</Cell>; })}
            <rect x={x[2] - half} y="26" width={half * 2} height="82" rx="4" fill="none" stroke={tone.idle} strokeWidth="1.8" strokeDasharray="5 4" />{warmCache ? lockedParts.map((part, index) => <rect key={part} x={x[2] - half + 7} y={33 + index * 18} width={half * 2 - 14} height="14" rx="2" fill={tone.good} fillOpacity=".3" stroke={tone.good} />) : <Note x={x[2]} y={72}>empty</Note>}
            {source !== null ? <><path d={`M${x[source]} 114V130H${width / 2}`} fill="none" stroke={tone.good} strokeWidth="3" /><Arrow x1={width / 2} y1={130} x2={width / 2} y2={150} color={tone.good} width={3} /></> : <><path d={`M${width / 2} 114V136`} stroke={tone.bad} strokeWidth="2.4" strokeDasharray="4 4" /><Cross x={width / 2} y={142} size={5} /></>}
            <Device kind="chip" x={width / 2} y={174} tone={missing ? tone.idle : tone.sealed} /><Note x={width / 2 + 30} y={179} anchor="start" tone={c.ink}>build</Note>
            <rect x="8" y="206" width={width - 16} height="10" fill={tone.limit} fillOpacity=".08" stroke={tone.limit} />{!missing && <rect x="8" y="206" width={(width - 16) * result.seconds / 120} height="10" fill={tone.limit} fillOpacity=".6" />}<Note x={8} y={233} anchor="start">{missing ? 'no time: nothing to fetch' : `fetched in ${result.seconds} s`}</Note>
            {showAdvisoryAge && <><path d={`M8 246H${width - 8}`} stroke={c.line} /><Head y={266}>Age of the advisory data</Head><rect x={age(0)} y="278" width={age(7) - age(0)} height="16" fill={tone.good} fillOpacity=".2" stroke={tone.good} /><rect x={age(7)} y="278" width={age(14) - age(7)} height="16" fill={tone.bad} fillOpacity=".15" stroke={tone.bad} /><path d={`M${age(7)} 272V300`} stroke={tone.limit} strokeWidth="2.6" /><circle cx={age(advisoryAge)} cy="286" r="7" fill={stale ? tone.bad : tone.good} />{[0, 7, 14].map(day => <Note key={day} x={age(day)} y={317} anchor={day === 0 ? 'start' : day === 14 ? 'end' : 'middle'}>{day === 14 ? '14 days' : day}</Note>)}</>}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Sources">
      <ChipToggle label="Outside source can be reached" checked={connected} onChange={setConnected} />
      <ChipToggle label="Mirror has every package" checked={completeMirror} onChange={setCompleteMirror} />
      <ChipToggle label="Warm cache" checked={warmCache} onChange={setWarmCache} />
      {showAdvisoryAge && <Slider name="Advisory data age" value={advisoryAge} onChange={setAdvisoryAge} min={0} max={14} format={value => plural(value, 'day')} />}
    </ControlGroup>
    <Result items={[['Packages from', missing ? 'nowhere' : { 0: 'outside', 1: 'mirror', 2: 'cache' }[source]], ['Time', missing ? 'none' : `${result.seconds} s`]]}>
      {missing ? `The approved encoder package is missing from the mirror.${warmCache ? ' The copy in the cache may not replace it.' : ''}${stale ? ' The advisory data is too old as well.' : ''}` : stale ? 'The build is complete and stays as it is. It waits for newer advisory data and a new check.' : source === 0 ? 'The mirror is not complete, so the packages come from the approved outside source. That is slow.' : source === 2 ? 'The mirror is complete, and the cache saves 40 seconds.' : 'The mirror has every package on the list.'}
    </Result>
  </Bench>;
}

const pathParts = ['convert', 'encode', 'ingest', 'screen'];
const faultText = { conversion: 'Wrong conversion', time: 'Time is missing', screen: 'Wrong station on screen' };
const testText = { unit: 'Unit test', contract: 'Contract test', whole: 'End-to-end test' };

export function TestScopeLab() {
  const [fault, setFault] = useState('conversion');
  const [kind, setKind] = useState('unit');
  const found = noticesFault(kind, fault);
  const { from, to, seconds } = testKinds[kind];
  const place = faultPlaces[fault];
  const covered = to - from + 1;
  return <Bench caption="A test can notice only faults in the parts that it covers.">
    <PlotStage formula={`${testText[kind].toLowerCase()}, ${seconds} s`} status={found ? 'Fault noticed' : 'Test is green, fault remains'} tone={found ? 'success' : 'danger'}>
      <Drawing height={186} maxWidth={620} label={`The fault is in ${pathParts[place]}. The ${testText[kind].toLowerCase()} covers ${pathParts.slice(from, to + 1).join(', ')} and ${found ? 'notices' : 'does not notice'} it.`}>
        {width => {
          const gap = 10;
          const w = (width - 16 - 3 * gap) / 4;
          const x = index => 8 + index * (w + gap);
          return <>
            <rect x={x(from) - 5} y="40" width={x(to) + w - x(from) + 10} height="66" rx="7" fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="2.4" />
            {pathParts.map((name, index) => <g key={name}><Cell x={x(index)} y={52} w={w} h={42} tone={index === place ? tone.bad : tone.sealed} strong={index === place}>{name}</Cell>{index < 3 && <path d={`M${x(index) + w} 73H${x(index + 1)}`} stroke={tone.open} strokeWidth="2.6" />}</g>)}
            <Note x={Math.min(Math.max(x(place) + w / 2, 60), width - 60)} y={20} tone={tone.bad}>fault is here</Note><path d={`M${x(place) + w / 2} 26V50`} stroke={tone.bad} strokeWidth="2.4" />
            <Verdict x={(x(from) + x(to) + w) / 2} y={126} ok={!found} r={13} /><Note x={(x(from) + x(to) + w) / 2 + 20} y={131} anchor="start" tone={c.ink}>{found ? 'red' : 'green'}</Note>
            <rect x="8" y="154" width={width - 16} height="10" fill={tone.limit} fillOpacity=".08" stroke={tone.limit} /><rect x="8" y="154" width={Math.max(2, (width - 16) * seconds / 120)} height="10" fill={tone.limit} fillOpacity=".6" /><Note x={8} y={181} anchor="start">{seconds} s of 120 s</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Fault and test">
      <Segmented label="Fault" value={fault} onChange={setFault} options={Object.entries(faultText)} />
      <Segmented label="Test" value={kind} onChange={setKind} options={Object.entries(testText)} />
    </ControlGroup>
    <Result items={[['Parts covered', `${covered} of 4`], ['Time', `${seconds} s`]]}>
      {!found ? 'The test passes, and that is true for the parts it looked at. The fault is somewhere else.' : smallestTestFor(fault) === kind ? covered === 1 ? 'The quickest test finds it and points straight at the part.' : `This is the smallest test that notices it. ${covered === 2 ? 'You still have to look at two parts.' : 'You still have to look at four parts.'}` : `The test notices that something is wrong, but any of ${covered} parts may be the cause. The ${testText[smallestTestFor(fault)].toLowerCase()} is quicker and more exact.`}
    </Result>
  </Bench>;
}
