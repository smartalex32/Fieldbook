import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Cross, Drawing, Head, Label, LaneLab, LanePlayback, Note, Outcome, Page, PlotStage, Pointer, Rule, Segmented, Select, Slots, Tick, tone, useMoments,
} from './kit.jsx';
import { runFreshnessStage } from '../examples/freshness.ts';
import freshnessSource from '../examples/freshness.ts?raw';
import { assembleIngest, ingest } from '../examples/telemetry.ts';
import { commitFrames, framesAgree, packetChoices, packetTrace } from './models.js';

function writeStates({ together, fails, newer, index, last }) {
  if (index === 0) return ['waiting', 'waiting'];
  const done = together ? last ? 'saved' : 'not final' : 'saved';
  if (index === 1) return [done, 'waiting'];
  if (!newer) return [done, 'not needed'];
  if (fails) return [together ? 'undone' : 'saved', 'failed'];
  return [done, done];
}
const writeTone = { waiting: tone.rest, 'not needed': tone.rest, 'not final': tone.stored, saved: tone.good, failed: tone.fault, undone: tone.fault };
const plainWrites = ['saved', 'failed'];

export function CommitLab() {
  const [mode, setMode] = useState('separate');
  const [arrival, setArrival] = useState('fails');
  const fails = arrival === 'fails';
  const second = arrival === 'late' ? 105 : 120;
  const clock = useMoments([0, 1, 2, 3], { rate: 0.6, initial: 3 });
  const together = mode === 'together';
  const frames = commitFrames({ mode, fails, second });
  const index = Math.min(3, Math.floor(clock.time + 1e-6));
  const frame = frames[index];
  const agree = framesAgree(frame);
  const writes = writeStates({ together, fails, newer: second > 110, index, last: index === 3 });
  return <LaneLab caption="Hill already has readings from seconds 100 and 110. The drawing shows what another reader would find after each step. In a real database the time between two steps is very short.">
    <PlotStage formula={frame.step} status={agree ? 'History and latest agree' : 'Latest is out of date'} tone={agree ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={262} label={`${frame.step}. History holds ${frame.history.join(', ')} and latest points to ${frame.pointer}. Saving the reading: ${writes[0]}. Setting latest: ${writes[1]}.`}>
        {width => {
          const w = Math.min(78, (width - 32) / 3);
          const half = (width - 42) / 2;
          return <>
            <Head y={18}>What a reader finds in history</Head>
            <Slots x={12} y={30} w={w} h={36} gap={4} mono tone={tone.stored} items={frame.history.map(time => ({ label: time, strong: time === second }))} />
            <Pointer up x={12 + frame.history.indexOf(frame.pointer) * (w + 4) + w / 2} y={70} length={20} tone={agree ? tone.good : tone.fault} label="latest" />
            <Rule y={122} x2={width - 8} /><Head y={144}>The two writes</Head>
            {together && <rect x={8} y={156} width={width - 16} height={70} rx="6" fill="none" stroke={tone.stored} strokeWidth="1.8" strokeDasharray="6 4" />}
            {['save reading', 'set latest'].map((name, position) => { const state = writes[position]; const x = 16 + position * (half + 10); return <g key={name}><Cell x={x} y={164} w={half} h={32} tone={writeTone[state]} strong={state === 'saved'} dash={plainWrites.includes(state) ? undefined : '4 3'}>{name}</Cell><Label x={x + half / 2} y={215} size={13} tone={state === 'waiting' || state === 'not needed' ? c.muted : c.ink}>{state}</Label></g>; })}
            <Note x={12} y={248} anchor="start">{together ? 'dashed frame: one transaction' : 'each write is final at once'}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`Step ${index + 1} of 4`} />
    <ControlGroup title="The writes and the reading">
      <Segmented label="Make the writes permanent" value={mode} onChange={setMode} options={[['separate', 'One by one'], ['together', 'Together']]} />
      <Segmented label="The reading and its second write" value={arrival} onChange={setArrival} options={[['fails', '120, fails'], ['works', '120, works'], ['late', '105, late']]} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['History', frame.history.join(', ')], ['Latest points to', frame.pointer]]}>
      {!agree ? index === 3 ? 'The new reading is in history, and latest still points to the old one. Nothing will repair this by itself.' : fails && index === 2 ? 'The first write is already permanent, so the failure cannot take it back.' : 'Between the two writes, a reader already finds the new reading and still gets the old one as latest.' : index === 0 ? 'Nothing has been written yet.' : second < 110 ? index === 3 ? 'The late reading joins the history. The one from second 110 is newer and stays latest.' : together ? 'The reading is prepared. Other readers cannot see it yet.' : 'The reading from second 110 is newer, so latest stays where it is.' : fails && together ? index === 1 ? 'The reading is prepared. Other readers cannot see it yet.' : 'The failure undoes the first write as well. The importer can try the whole operation again.' : index === 3 || !together ? 'Both writes are permanent, and they agree.' : 'Both writes are prepared. Other readers still find the old state.'}
    </Outcome>
  </LaneLab>;
}

// Keep the displayed excerpts tied to the runnable example's stage markers.
const code = freshnessSource.split(/^\/\/ (?:Stage \d|Fixtures)\r?\n/m).slice(1, 5);
const stages = [
  { label: 'Inline branches', text: 'One function reads the clock, picks a channel’s limit and compares the age, once for each channel.' },
  { label: 'Extract age classification', text: 'A helper compares the age with the limit. The caller still reads the clock and picks the limit.' },
  { label: 'Select from a policy registry', text: 'A lookup table holds the limit for each channel. The function still reads its built-in clock.' },
  { label: 'Inject clock and registry', text: 'Startup gives the function its clock and lookup table. A test can supply its own.' },
];
const channels = [['surface', 60], ['mast', 30], ['archive', 300]];

function Jobs({ stage, stuck, width }) {
  const x0 = 62; const w = Math.min(92, (width - x0 - 24) / 3); const col = index => x0 + index * (w + 8);
  const chip = (x, y, name, colour, h = 24, dash) => <Cell key={`${x}:${y}`} x={x} y={y} w={w} h={h} tone={colour} strong dash={dash}>{name}</Cell>;
  const one = stage > 1;
  return <>
    <Head y={18}>Who does what in the code</Head>
    {channels.map(([name, limit], row) => { const y = 30 + row * 30; return <g key={name}>
      <Label x={x0 - 8} y={y + 17} anchor="end" size={13} weight={500}>{name}</Label>
      {!one && chip(col(0), y, 'clock', stuck ? tone.fault : tone.stored)}
      {!one && chip(col(1), y, `limit ${limit}`, tone.swap)}
      {stage === 0 && chip(col(2), y, 'compare', tone.part)}
      {stage === 1 && <path d={`M${col(1) + w} ${y + 12}L${col(2)} 72`} stroke={tone.call} strokeWidth="1.8" />}
      {one && chip(col(1), y, limit, tone.swap, 24)}
    </g>; })}
    {stage > 0 && chip(col(2), 58, 'compare', tone.part, 28)}
    {one && <>{chip(col(0), 58, 'clock', stuck ? tone.fault : tone.stored, 28, stage === 3 ? '5 4' : undefined)}<path d={`M${col(0) + w} 72H${col(1)}M${col(1) + w} 72H${col(2)}`} stroke={tone.call} strokeWidth="1.8" /></>}
    <Note x={x0} y={136} anchor="start">{stuck ? 'a test cannot set this clock' : ['three copies of each job', 'one place compares', 'one table holds the limits', 'dashed: supplied from outside'][stage]}</Note>
  </>;
}

function Cases({ results, width }) {
  const px = offset => 74 + (offset + 1) * (width - 100) / 4;
  const rest = results.filter(({ observedSecond }) => observedSecond === 1001);
  return <>
    <Rule y={150} x2={width - 8} /><Head y={172}>Eight test cases, age in seconds</Head>
    <path d={`M${px(0.5)} 184V322`} stroke={tone.rest} strokeWidth="2" strokeDasharray="6 4" />
    {channels.map(([name, limit], row) => { const y = 212 + row * 46; return <g key={name}>
      <Label x={8} y={y + 5} anchor="start" size={13} weight={700}>{name}</Label><path d={`M${px(-1)} ${y}H${px(3)}`} stroke={tone.rest} strokeWidth="1.6" />
      {results.filter(result => result.channel === name && result.observedSecond !== 1001).map(({ ageSeconds, actual, expected }, index) => { const x = px(ageSeconds - limit); const ok = actual === expected; return <g key={index}><circle cx={x} cy={y} r="6.5" fill={actual === 'fresh' ? tone.good : tone.fault} stroke={c.plot} strokeWidth="1.5" /><Label x={x} y={y - 12} size={13} mono>{ageSeconds}</Label>{!ok && <Cross x={x} y={y + 16} size={5} />}</g>; })}
    </g>; })}
    <circle cx="16" cy="340" r="6" fill={tone.good} /><Label x={27} y={345} anchor="start" size={13}>fresh</Label><circle cx="78" cy="340" r="6" fill={tone.fault} /><Label x={89} y={345} anchor="start" size={13}>stale</Label><Cross x={138} y={340} size={5} /><Note x={149} y={345} anchor="start">not as expected</Note>
    {rest.map(({ channel, ageSeconds, actual, expected }, index) => { const y = 362 + index * 32; return <g key={channel}><Label x={8} y={y + 17} anchor="start" size={13}><tspan fontWeight="700">{channel === 'other' ? 'unknown' : channel}</tspan>, {String(ageSeconds).replace('-', '−')} s</Label><Cell x={width - 134} y={y} w={98} h={26} tone={actual === expected ? tone.part : tone.fault}>{actual}</Cell>{actual === expected ? <Tick x={width - 18} y={y + 13} size={5} /> : <Cross x={width - 18} y={y + 13} size={5} />}</g>; })}
  </>;
}

export function RefactoringLab() {
  const [stage, setStage] = useState(0);
  const [advanced, setAdvanced] = useState(false);
  const later = stage === 3 && advanced;
  const stuck = stage < 3 && advanced;
  const results = runFreshnessStage(stage, later ? 1 : 0);
  const matches = results.filter(({ actual, expected }) => actual === expected).length;
  return <LaneLab caption="The clock stands at second 1000. Six cases sit on a limit or one second past it, marked by the dashed line. The last two are dated one second in the future.">
    <ControlGroup title="The step and the clock">
      <Select name="Refactoring stage" value={stage} onChange={value => { setStage(Number(value)); setAdvanced(false); }} options={stages.map(({ label }, index) => [index, `${index} · ${label}`])} />
      <ChipToggle label="Advance injected clock by 1 s" checked={advanced} onChange={setAdvanced} />
    </ControlGroup>
    <PlotStage formula={`stage ${stage}`} status={matches === results.length ? 'Same answers as before' : `${results.length - matches} answers differ`} tone={matches === results.length ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={428} label={`Stage ${stage}. ${stages[stage].text} ${results.map(({ channel, ageSeconds, actual }) => `${channel}, ${ageSeconds} s: ${actual}`).join('. ')}.`}>
        {width => <><Jobs stage={stage} stuck={stuck} width={width} /><Cases results={results} width={width} /></>}
      </Drawing>
    </PlotStage>
    <Outcome items={[['Answers as expected', `${matches}/${results.length}`], ['The clock shows', `second ${later ? 1001 : 1000}`]]}>
      {later ? 'The code is the same. The clock is one second later, so each reading is one second older and four answers change.' : stuck ? 'Nothing moves. The function reads its own clock, so a test has no way to set the time. Stage 3 changes that.' : stages[stage].text}
    </Outcome>
    <details><summary>Current TypeScript stage</summary><pre tabIndex={0} style={{ overflow: 'auto' }}><code>{code[stage].trim()}</code></pre></details>
    {stage > 0 && <details><summary>Previous TypeScript stage</summary><pre tabIndex={0} style={{ overflow: 'auto' }}><code>{code[stage - 1].trim()}</code></pre></details>}
  </LaneLab>;
}

function startupError() {
  const reader = () => () => undefined;
  try { assembleIngest([['json/v1', reader], ['legacy/v1', reader], ['legacy/v1', reader]]); } catch (error) { return error.message; }
  return '';
}

export function PacketLab() {
  const [choice, setChoice] = useState('binary');
  const [registry, setRegistry] = useState('all');
  const installed = registry !== 'missing';
  const duplicate = registry === 'twice';
  const clock = useMoments([0, 1, 2, 3], { rate: 0.6, initial: 3 });
  const step = Math.min(3, Math.floor(clock.time + 1e-6));
  const registered = ['json/v1', 'legacy/v1', ...(installed ? ['binary/v1'] : [])];
  const { format, shown } = packetChoices[choice];
  const trace = packetTrace(choice, registered, ingest);
  const { found, decoded, kind, second } = trace;
  const time = String(second).replace('-', '−');
  const value = decoded === null ? '' : String(decoded).replace('-', '−');
  const stopped = duplicate ? 0 : !found ? 1 : decoded === null ? 2 : 3;
  const at = duplicate ? 0 : step;
  const answer = duplicate ? 'the app does not start' : at < stopped ? 'no answer yet' : kind === 'accepted' ? `accepted: ${value} °C` : kind;
  const answered = duplicate || at >= stopped;
  const good = answered && !duplicate && kind === 'accepted';
  return <LaneLab caption="Every packet claims to come from Hill. The old text and the two bytes both count in tenths of a degree. The answers come from the course’s TypeScript example.">
    <PlotStage formula={duplicate ? 'legacy/v1 registered twice' : format} status={duplicate ? 'Startup fails' : !answered ? 'On its way' : { accepted: 'Accepted', invalid: 'Invalid', unsupported: 'Unsupported' }[kind]} tone={!answered ? 'primary' : good ? 'success' : 'danger'}>
      <Drawing maxWidth={560} height={294} label={`${duplicate ? 'The registry contains legacy/v1 twice and the app does not start.' : `A ${format} packet with ${shown}. ${answered ? `Answer: ${answer}.` : 'The app is still working on it.'}`}`}>
        {width => {
          const rx = width - 118; const keys = duplicate ? ['json/v1', 'legacy/v1', 'legacy/v1'] : ['json/v1', 'legacy/v1', 'binary/v1'];
          const row = keys.indexOf(format); const left = Math.min(160, rx - 50);
          const hit = !duplicate && at >= 1 && found;
          return <>
            <Page x={8} y={28} w={Math.min(116, rx - 42)} h={88} tone={duplicate ? tone.rest : tone.call} title="packet" lines={[format, `second ${time}`, shown]} dash={duplicate ? '4 3' : undefined} />
            <Head x={rx} y={18}>registry</Head>
            {keys.map((key, index) => { const missing = key === 'binary/v1' && !installed; const twice = duplicate && index > 0; return <Cell key={index} x={rx} y={28 + index * 32} w={100} h={28} mono tone={twice ? tone.fault : hit && index === row ? tone.swap : missing ? tone.rest : tone.part} strong={twice || (hit && index === row)} dash={missing ? '3 4' : undefined} ink={missing ? c.muted : c.ink}>{missing ? 'empty' : key}</Cell>; })}
            {!duplicate && at >= 1 && (found ? <Arrow x1={Math.min(116, rx - 42) + 10} y1={72} x2={rx - 3} y2={42 + row * 32} color={tone.call} /> : <><Arrow x1={Math.min(116, rx - 42) + 10} y1={72} x2={rx - 22} y2={72} color={tone.fault} dashed="4 3" /><Cross x={rx - 12} y={72} size={6} /></>)}
            {hit && <><path d={`M${rx + 102} ${42 + row * 32}h9V167`} fill="none" stroke={tone.swap} strokeWidth="2.2" /><Arrow x1={rx + 111} y1={167} x2={rx + 104} y2={167} color={tone.swap} /></>}
            <Cell x={rx} y={150} w={100} h={34} mono={decoded !== null} strong={hit && at >= 2} tone={hit && at >= 2 ? decoded === null ? tone.fault : tone.good : hit ? tone.swap : tone.rest} dash={hit ? undefined : '3 4'} ink={hit ? c.ink : c.muted}>{hit && at >= 2 ? decoded === null ? 'no number' : value : 'decoder'}</Cell>
            {hit && at >= 2 && decoded !== null && <Arrow x1={rx - 3} y1={167} x2={left + 11} y2={167} color={tone.good} />}
            <Cell x={8} y={150} w={left} h={34} strong={hit && at >= 3 && decoded !== null} tone={hit && at >= 3 && decoded !== null ? kind === 'accepted' ? tone.good : tone.fault : tone.rest} dash={hit && at >= 2 && decoded !== null ? undefined : '3 4'} ink={hit && at >= 2 && decoded !== null ? c.ink : c.muted}>{hit && at >= 3 && decoded !== null && kind !== 'accepted' ? 'time refused' : 'check'}</Cell>
            {hit && at >= 3 && decoded !== null && <Arrow x1={8 + left / 2} y1={187} x2={8 + left / 2} y2={221} color={kind === 'accepted' ? tone.good : tone.fault} />}
            {hit && at >= 2 && decoded === null && <Arrow x1={rx + 50} y1={187} x2={rx + 50} y2={221} color={tone.fault} />}
            <Cell x={8} y={225} w={width - 16} h={38} strong={answered} tone={!answered ? tone.rest : good ? tone.good : tone.fault} dash={answered ? undefined : '3 4'} ink={answered ? c.ink : c.muted}>{answer}</Cell>
            <Note x={8} y={284} anchor="start">what the rest of the app gets</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`${step} of 3 steps`} />
    <ControlGroup title="The packet and the plug-ins">
      <Select name="Packet" value={choice} onChange={setChoice} options={Object.entries(packetChoices).map(([id, { name }]) => [id, name])} />
      <Segmented label="Decoders in the registry" value={registry} onChange={setRegistry} options={[['all', 'All three'], ['missing', 'No binary/v1'], ['twice', 'legacy/v1 twice']]} />
    </ControlGroup>
    <Outcome quiet={clock.playing} items={[['Looks for', format], ['Answer', duplicate ? startupError() : answered ? kind : 'not yet']]}>
      {duplicate ? 'Two teams claim the same key. The app refuses to start, so no packet can be read in two ways.' : !answered ? ['The packet arrives with a label for its format and version.', 'The label matches a registered decoder.', 'The decoder has read a temperature. The whole reading still has to be checked.'][at] : kind === 'unsupported' ? 'No decoder is registered for this label. The packet itself may be perfectly fine.' : decoded === null ? 'The decoder needs two bytes and got one, so it cannot read a temperature.' : kind === 'invalid' ? 'The temperature could be read, but no reading can come from before second 0. The check refuses the whole packet.' : 'Decoded, checked and accepted. The rest of the app sees degrees, whichever format arrived.'}
    </Outcome>
  </LaneLab>;
}
