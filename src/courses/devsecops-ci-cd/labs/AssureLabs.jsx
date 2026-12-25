import React, { useState } from 'react';
import {
  Bench, c, Cell, ChipToggle, ControlGroup, Cross, Disc, Drawing, Head, Label, Legend, Note, Page, plural, PlotStage, Result, Segmented, Select, Slider, Tick, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import {
  admissionChecks, leadTime, listScopes, matchAdvisory, releaseCount, releaseGaps, sampleReleases, scanGate, stationImages,
} from './delivery-models.js';
import { failureScenarios, inspectFailure } from './models.js';

const reportNames = { source: 'Source', packages: 'Packages', running: 'Running copy' };
const reportStates = { clean: '0 findings', finding: '1 finding', other: 'about A', missing: 'no report' };
const holdText = { finding: 'has a finding that the rules do not allow', other: 'describes image A', missing: 'is missing' };

export function ScanGateLab() {
  const [reports, setReports] = useState({ source: 'clean', packages: 'finding', running: 'missing' });
  const reasons = scanGate(reports);
  return <Bench caption="Each job has finished without an error. That is all its green dot says.">
    <PlotStage formula="3 of 3 jobs are green" status={reasons.length ? `Hold B: ${plural(reasons.length, 'reason')}` : 'B may go on'} tone={reasons.length ? 'danger' : 'success'}>
      <Drawing height={178} maxWidth={560} label={reasons.length ? `Hold B. ${reasons.map(({ report, state }) => `The report “${reportNames[report]}” ${holdText[state]}`).join('. ')}.` : 'All three reports are about B and have no findings.'}>
        {width => {
          const gate = width - 54;
          const w = Math.min(120, gate - 134);
          return <>
            <Note x={86} y={18}>job</Note><Note x={104 + w / 2} y={18}>report</Note>
            {Object.entries(reports).map(([report, state], index) => { const y = 28 + index * 48; const ok = state === 'clean'; const colour = ok ? tone.good : tone.bad; return <g key={report}><Note x={8} y={y + 22} anchor="start" tone={c.ink}>{report === 'running' ? 'Running' : reportNames[report]}</Note><circle cx="86" cy={y + 17} r="9" fill={tone.good} fillOpacity=".7" stroke={tone.good} strokeWidth="2" /><Cell x={104} y={y} w={w} h={34} tone={colour} strong={!ok && state !== 'missing'} dash={state === 'missing' ? '5 4' : undefined}>{reportStates[state]}</Cell><path d={`M${108 + w} ${y + 17}L${gate - 26} ${y + 17}`} stroke={colour} strokeWidth="2.2" strokeDasharray={ok ? undefined : '4 3'} />{ok ? <Tick x={gate - 16} y={y + 17} size={5} /> : <Cross x={gate - 16} y={y + 17} size={5} />}</g>; })}
            <rect x={gate} y="28" width="46" height="130" rx="5" fill={reasons.length ? tone.bad : tone.good} fillOpacity=".16" stroke={reasons.length ? tone.bad : tone.good} strokeWidth="2.4" /><Label x={gate + 23} y={86} size={18}>B</Label><Note x={gate + 23} y={110} tone={c.ink}>{reasons.length ? 'hold' : 'go on'}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Reports">
      {Object.keys(reports).map(report => <Select key={report} name={reportNames[report]} value={reports[report]} onChange={value => setReports(current => ({ ...current, [report]: value }))} options={[['clean', 'About B, 0 findings'], ['finding', 'About B, 1 finding'], ['other', 'About image A'], ['missing', 'No report']]} />)}
    </ControlGroup>
    <Result>
      {reasons.length ? reasons.map(({ report, state }) => `${reportNames[report]}: the report ${holdText[state]}.`).join(' ') : 'All three reports are there, they are about B, and none has a finding.'}
    </Result>
  </Bench>;
}

const advisories = { encoder: ['encoder-lib', '2.3'], base: ['base-lib', '5.1'], compiler: ['compiler', '12'] };

export function AdvisoryLab() {
  const [advisory, setAdvisory] = useState('encoder');
  const [scope, setScope] = useState('build');
  const [part, version] = advisories[advisory];
  const { covered, affected, found, stations } = matchAdvisory({ part, version, scope });
  const tool = covered && !stations.length;
  const partName = part === 'compiler' ? 'the compiler' : part;
  return <Bench caption="Dashed parts are really in the build, but this kind of list does not show them.">
    <PlotStage formula={`advisory: ${part} ${version}`} status={!covered ? 'list cannot answer' : tool ? `${plural(found.length, 'build')} used it` : `${plural(found.length, 'image')} found`} tone={covered ? 'signal' : 'danger'}>
      <Drawing height={222} maxWidth={620} label={covered ? tool ? `${part} ${version} was used to build image ${found.join(' and ')}. No station has it.` : `${part} ${version} is in image ${found.join(' and ')}, at ${stations.join(', ')}.` : `This list leaves out ${partName}. Really affected: image ${affected.join(' and ')}.`}>
        {width => {
          const step = (width - 8) / 3;
          return stationImages.map((image, column) => { const x = 8 + column * step; const w = step - 8; const hit = !tool && found.includes(image.id); return <g key={image.id}>
            <Head x={x + w / 2} y={18} anchor="middle" tone={hit ? tone.bad : c.ink}>image {image.id}</Head>
            {Object.entries(image.parts).map(([name, value], row) => { const shown = listScopes[scope].includes(name); const match = name === part && value === version; return <g key={name}><Note x={x + 2} y={42 + row * 46} anchor="start" tone={shown ? c.ink : c.muted}>{w < 90 ? name.replace('-lib', '') : name}</Note><Cell x={x} y={48 + row * 46} w={w} h={24} tone={shown ? match ? tone.bad : tone.sealed : tone.idle} strong={shown && match} dash={shown ? undefined : '4 3'}>{shown ? value : '?'}</Cell></g>; })}
            <path d={`M${x + w / 2} 170V180`} stroke={hit ? tone.bad : tone.idle} strokeWidth="2.4" />{image.stations.map((station, index) => <Note key={station} x={x + w / 2} y={194 + index * 17} tone={hit ? tone.bad : c.ink}>{station}</Note>)}
          </g>; });
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Question and list">
      <Segmented label="Advisory about" value={advisory} onChange={setAdvisory} options={[['encoder', 'encoder-lib 2.3'], ['base', 'base-lib 5.1'], ['compiler', 'compiler 12']]} />
      <Segmented label="List of parts" value={scope} onChange={setScope} options={[['build', 'Recorded during the build'], ['image', 'Made from the finished image']]} />
    </ControlGroup>
    <Result items={[['Stations to check', covered ? stations.length : 'unknown'], tool ? ['Check instead', `build computers of ${found.join(' and ')}`] : ['List shows the part', covered ? 'yes' : 'no']]}>
      {!covered ? `Nothing was found, but the list leaves out ${partName}. Use the other list.` : tool ? 'The compiler was used for A and B but is not inside them. Check the build computers.' : `Go to ${stations.join(', ').replace(/, ([^,]*)$/, ' and $1')}. ${stationImages.length - found.length === 1 ? 'The other image has' : 'The other images have'} another version.`}
    </Result>
  </Bench>;
}

const checkNames = { signature: 'signature', digest: 'digest', type: 'type', source: 'source', builder: 'builder', pair: 'pair' };
const stopText = {
  signature: 'The record was changed after it was signed. Nothing in it can be trusted.',
  digest: 'The record is genuine, but it is about another file. It says nothing about B.',
  builder: 'The signature is valid, and the record says openly that “preview” built the file. Production does not accept that.',
  pair: 'Both names are known. But test-bot may not speak for municipal-release.',
};

export function AdmissionLab() {
  const [digest, setDigest] = useState('b7e1');
  const [builder, setBuilder] = useState('preview');
  const [signer, setSigner] = useState('release-bot');
  const [altered, setAltered] = useState(false);
  const checks = admissionChecks({ altered, digest, builder, signer });
  const stop = checks.findIndex(check => !check.ok);
  return <Bench caption="The checks run from top to bottom and end at the first one that fails.">
    <PlotStage formula="candidate B, digest b7e1" status={stop < 0 ? 'Admitted' : `Held at: ${checkNames[checks[stop].id]}`} tone={stop < 0 ? 'success' : 'danger'}>
      <Drawing height={250} maxWidth={560} label={stop < 0 ? 'All six checks pass and B is admitted.' : `B is held at the check ${checkNames[checks[stop].id]}.`}>
        {width => {
          const left = Math.min(150, width * 0.5);
          const road = left + 34;
          return <>
            <Page x={8} y={12} w={left - 8} h={136} tone={altered ? tone.bad : tone.sealed} title="Claim">
              {[['file', digest], ['built by', builder === 'preview' ? 'preview' : ''], ...(builder === 'preview' ? [] : [['', 'municipal-'], ['', 'release']]), ['source', 'v1.4.3']].map(([name, value], index) => <g key={index}><Note x={16} y={50 + index * 19} anchor="start" halo="none">{name}</Note><Note x={left - 8} y={50 + index * 19} anchor="end" tone={c.ink} halo="none">{value}</Note></g>)}
              {altered && <path d={`M14 128L${left - 14} 138`} stroke={tone.bad} strokeWidth="2.4" />}
            </Page>
            <Cell x={8} y={160} w={left - 8} h={44} tone={altered ? tone.bad : tone.key} strong>{signer}</Cell><Note x={8 + (left - 8) / 2} y={222}>signed by</Note>
            <path d={`M${road} 12V${stop < 0 ? 216 : 12 + stop * 34 + 4}`} stroke={tone.good} strokeWidth="4" />
            {checks.map((check, index) => { const y = 26 + index * 34; const reached = stop < 0 || index <= stop; return <g key={check.id}>{reached ? <Verdict x={road} y={y} ok={check.ok} /> : <circle cx={road} cy={y} r="8" fill={c.plot} stroke={tone.idle} strokeWidth="1.8" strokeDasharray="3 3" />}<Note x={road + 20} y={y + 5} anchor="start" tone={reached ? check.ok ? c.ink : tone.bad : c.muted}>{checkNames[check.id]}</Note></g>; })}
            <Disc x={road} y={230} r={14} tone={stop < 0 ? tone.good : tone.idle} strong={stop < 0} dash={stop < 0 ? undefined : '4 3'}>{stop < 0 ? 'B' : ''}</Disc><Note x={road + 20} y={235} anchor="start" tone={stop < 0 ? tone.good : c.muted}>production</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Provenance record">
      <Segmented label="Built by" value={builder} onChange={setBuilder} options={[['preview', 'preview'], ['municipal-release', 'municipal-release']]} />
      <Segmented label="Signed by" value={signer} onChange={setSigner} options={[['release-bot', 'release-bot'], ['test-bot', 'test-bot']]} />
      <Segmented label="Claim is about" value={digest} onChange={setDigest} options={[['b7e1', 'File b7e1'], ['a19c', 'File a19c']]} />
      <ChipToggle label="Changed after signing" checked={altered} onChange={setAltered} />
    </ControlGroup>
    <Result items={[['Signature', altered ? 'not valid' : 'valid'], ['Decision', stop < 0 ? 'admit' : 'hold']]}>
      {stop < 0 ? 'The record is genuine, it is about B, and this signer may speak for this build system. The other release rules still apply.' : stopText[checks[stop].id]}
    </Result>
  </Bench>;
}

// Each stop shows a version or a reading and whether that stop is in order.
const stopsByFault = {
  connectivity: [['B', true], ['B', true], ['B', true], ['240 s', false]],
  input: [['none', false], ['none', null], ['A', true], ['fresh', true]],
  admission: [['B', true], ['B', false], ['A', true], ['fresh', true]],
  state: [['B', true], ['B', true], ['B', false], ['240 s', false]],
};

export function FailureLab() {
  const [fault, setFault] = useState('connectivity');
  const [layers, setLayers] = useState('0');
  const shown = Number(layers);
  const result = inspectFailure(fault, shown);
  const stops = stopsByFault[fault];
  const cases = { connectivity: 'Case A', input: 'Case B', admission: 'Case C', state: 'Case D' };
  return <Bench caption="A question mark is a stop whose record you have not opened yet.">
    <PlotStage formula={`${cases[fault]}: ${shown} of 3 records open`} status={result.boundary ? 'First failed stop found' : 'Cause still open'} tone={result.boundary ? 'success' : 'signal'}>
      <Drawing height={138} maxWidth={620} label={`${result.observation} ${result.records.join(' ')} ${result.boundary ? `First failed boundary: ${result.boundary}.` : ''}`}>
        {width => {
          const step = width / 4;
          const x = index => (index + 0.5) * step;
          const culprit = result.boundary ? { connectivity: 3, input: 0, admission: 1, state: 2 }[fault] : -1;
          return <>
            <path d={`M${x(0)} 62H${x(3)}`} stroke={tone.idle} strokeWidth="2.4" />
            {['built', 'admitted', 'running', 'at ingest'].map((name, index) => { const open = index === 3 || index < shown; const [value, ok] = stops[index]; const colour = !open || ok === null ? tone.idle : ok ? tone.good : tone.bad; return <g key={name}><Note x={x(index)} y={20} tone={c.ink}>{name}</Note><circle cx={x(index)} cy="62" r="27" fill={c.plot} /><circle cx={x(index)} cy="62" r="25" fill={colour} fillOpacity={open ? 0.2 : 0.04} stroke={colour} strokeWidth={index === culprit ? 4 : 2} strokeDasharray={open ? undefined : '4 4'} /><Label x={x(index)} y={67} size={13} halo="none">{open ? value : '?'}</Label>{index === culprit && <Note x={x(index)} y={112} tone={tone.bad}>look here</Note>}</g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Records">
      <Select name="Incident case" value={fault} options={Object.keys(failureScenarios).map(id => [id, cases[id]])} onChange={value => { setFault(value); setLayers('0'); }} />
      <Select name="Evidence level" value={layers} options={[['0', 'Observation only'], ['1', 'Add build'], ['2', 'Add admission'], ['3', 'Add runtime']]} onChange={setLayers} />
    </ControlGroup>
    <Result>{result.boundary ? <><strong>{result.boundary}.</strong> {result.confirmation}</> : shown ? 'Every open record is in order so far. Open the next one.' : 'You see only what the users see. Open the first record.'}</Result>
    <ul>{[result.observation, ...result.records].map(record => <li key={record}>{record}</li>)}</ul>
  </Bench>;
}

const partText = { review: 'the wait for the review', pipeline: 'the pipeline', approval: 'the wait for the approval' };
const sentence = text => text[0].toUpperCase() + text.slice(1);
const startMinutes = { review: 50, pipeline: 15, approval: 25 };

export function LeadTimeLab() {
  const [parts, setParts] = useState(startMinutes);
  const { total, longest } = leadTime(parts);
  const changed = Object.keys(parts).some(name => parts[name] !== startMinutes[name]);
  const onlyPipeline = longest.length === 1 && longest[0] === 'pipeline';
  const set = name => value => setParts(current => ({ ...current, [name]: value }));
  const saved = 90 - total;
  return <Bench caption="The upper bar is the start: 50, 15 and 25 minutes. The lower bar follows your settings.">
    <PlotStage formula="commit to production" status={`${total} min`} tone={saved > 0 ? 'success' : saved < 0 ? 'danger' : 'primary'}>
      <Legend items={[['Waiting', tone.limit], ['Pipeline', tone.sealed]]} />
      <Drawing height={204} maxWidth={640} label={`Review ${parts.review}, pipeline ${parts.pipeline} and approval ${parts.approval} minutes make ${total} minutes. Longest: ${longest.join(' and ')}.`}>
        {width => {
          const scale = (width - 16) / 150;
          const bar = (y, values, strongest) => { let cursor = 8; return Object.entries(values).map(([name, minutes]) => { const left = cursor; cursor += minutes * scale; return <Cell key={name} x={left} y={y} w={Math.max(1, minutes * scale)} h={38} tone={name === 'pipeline' ? tone.sealed : tone.limit} strong={strongest.includes(name)}>{minutes * scale > 18 ? minutes : undefined}</Cell>; }); };
          const middle = name => { const before = { review: 0, pipeline: parts.review, approval: parts.review + parts.pipeline }[name]; return 8 + (before + parts[name] / 2) * scale; };
          return <>
            <Head y={18}>Start: 90 min</Head>{bar(26, startMinutes, [])}<Head y={92}>Now: {total} min</Head>{bar(100, parts, longest)}
            <path d={`M${8 + 90 * scale} 20V148`} stroke={c.ink} strokeWidth="2" strokeDasharray="4 3" />
            {longest.map(name => <path key={name} d={`M${middle(name)} 142V152`} stroke={tone.limit} strokeWidth="2.4" />)}<Note x={longest.length > 1 ? 8 : Math.min(Math.max(middle(longest[0]), 66), width - 66)} y={168} anchor={longest.length > 1 ? 'start' : 'middle'} tone={tone.limit}>longest: {longest.length > 2 ? 'all three' : longest.join(' and ')}</Note>
            <Note x={8} y={196} anchor="start" tone={saved > 0 ? tone.good : saved < 0 ? tone.bad : c.muted}>{saved > 0 ? `${saved} min faster` : saved < 0 ? `${-saved} min slower` : changed ? 'same total as at the start' : 'nothing changed yet'}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Parts of the lead time">
      <Slider name="Wait for review" min={0} max={60} step={5} value={parts.review} onChange={set('review')} format={value => value + ' min'} />
      <Slider name="Pipeline" min={5} max={30} value={parts.pipeline} onChange={set('pipeline')} format={value => value + ' min'} />
      <Slider name="Wait for approval" min={0} max={60} step={5} value={parts.approval} onChange={set('approval')} format={value => value + ' min'} />
    </ControlGroup>
    <Result items={[['Lead time', `${total} min`], ['Pipeline’s share', `${Math.round(parts.pipeline / total * 100)}%`]]}>
      {`${longest.length > 2 ? 'All three parts are equally long' : longest.length > 1 ? sentence(`${longest.map(name => partText[name]).join(' and ')} are equally long`) : `The longest part is ${partText[longest[0]]}`}. ${onlyPipeline ? 'Now it is worth making the pipeline faster.' : `Even a pipeline without any delay would leave ${total - parts.pipeline} minutes.`}`}
    </Result>
  </Bench>;
}

export function ReleaseSampleLab() {
  const [count, setCount] = useState(1);
  const [way, setWay] = useState('spread');
  const { seen, gaps } = sampleReleases(count, way);
  const looked = new Set(seen);
  const left = releaseCount - count;
  return <Bench caption="Release 1 is at the top left and the latest one at the bottom right.">
    <PlotStage formula={`${count} of ${releaseCount} looked at`} status={gaps ? `${plural(gaps, 'gap')} found` : 'no gap found'} tone={gaps ? 'danger' : count === releaseCount ? 'success' : 'signal'}>
      <Legend items={[['Complete', tone.good], ['Gap', tone.bad], ['Not looked at', tone.idle]]} />
      <Drawing height={156} maxWidth={560} label={`${count} of 40 records examined, ${gaps} with a gap, ${left} not examined.`}>
        {width => {
          const step = (width - 12) / 10;
          return Array.from({ length: releaseCount }, (_, index) => { const open = looked.has(index); const gap = releaseGaps.includes(index); const x = 6 + (index % 10) * step; const y = 6 + Math.floor(index / 10) * 37; return <g key={index}><Cell x={x} y={y} w={step - 5} h={31} tone={open ? gap ? tone.bad : tone.good : tone.idle} strong={open} dash={open ? undefined : '3 3'} />{open && (gap ? <Cross x={x + (step - 5) / 2} y={y + 15.5} size={5} /> : <Tick x={x + (step - 5) / 2} y={y + 15.5} size={5} />)}</g>; });
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Sample">
      <Slider name="Records looked at" min={1} max={releaseCount} value={count} onChange={setCount} />
      <Segmented label="Taken from" value={way} onChange={setWay} options={[['spread', 'The whole quarter'], ['latest', 'The latest ones']]} />
    </ControlGroup>
    <Result items={[['Gaps found', gaps], ['Not looked at', left]]}>
      {!left ? 'All forty were examined. You can report exactly: 37 complete, 3 with a gap.' : gaps ? `Report the ${plural(gaps, 'gap')}, and say that ${left} records were not examined.` : `No gap in ${plural(count, 'record')}. ${count < 5 ? 'That says little about the other ones.' : way === 'latest' ? 'But the early part of the quarter was never looked at.' : `The other ${left} may still have one.`}`}
    </Result>
  </Bench>;
}
