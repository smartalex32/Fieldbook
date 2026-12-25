import React, { useState } from 'react';
import { expectedIds } from '../content/parkline.js';
import { c, ControlGroup, Drawing, Guide, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Reading, Segmented, Slider, secs, tone, within } from './LabParts.jsx';
import { judgeRun, readNote, shareTheLink } from './models.js';

const lines = [
  { name: 'when the link failed', words: 22 }, { name: 'how the queue works', words: 34 }, { name: 'what we have tried', words: 28 }, { name: 'who is on duty', words: 16 },
  { name: 'leave 41 and 42 out', words: 14, action: true },
];
export function ReaderLab() {
  const [actionAt, setActionAt] = useState(4);
  const [seconds, setSeconds] = useState(15);
  const { read, reached, needed } = readNote({ lines, actionAt, seconds });
  return <Lab caption="Each strip is one part of an example note, as long as its number of words. The filled part has been read when the time is up. The model reads at a steady 240 words a minute from the top. Real readers skip and scan, which is why headings help too.">
    <PlotStage formula={`${seconds} s with a 114-word note`} status={reached ? 'the action is read' : 'the action is missed'} tone={reached ? 'primary' : 'danger'}><Drawing height={262} maxWidth={600} label={`The action is line ${actionAt} of 5. In ${seconds} seconds the reader ${reached ? 'reaches' : 'does not reach'} it.`}>{width => { const u = (width - 36) / 34; return read.map((line, k) => { const y = 22 + k * 48; const color = line.action ? tone.reader : tone.record; return <g key={line.name}>
      <Mark x={18} y={y} anchor="start" color={line.action ? tone.reader : undefined}>{`${k + 1}. ${line.name}`}</Mark><rect x="18" y={y + 7} width={line.words * u} height="16" rx="3" fill="none" stroke={color} strokeWidth="1.7" strokeDasharray={line.share === 1 ? undefined : '4 3'} /><rect x="18" y={y + 7} width={line.words * u * line.share} height="16" rx="3" fill={color} fillOpacity=".42" />{line.share > 0 && line.share < 1 && <path d={`M${18 + line.words * u * line.share} ${y + 3}v24`} stroke={tone.gap} strokeWidth="3" />}</g>; }); }}</Drawing><Key><Legend items={[['the action', tone.reader], ['everything else', tone.record], ['the reader stops here', tone.gap]]} /></Key></PlotStage>
    <ControlGroup title="The note and the reader"><Slider name="The action is line" min={1} max={5} value={actionAt} onChange={setActionAt} /><Slider name="Time the reader gives it" min={3} max={30} value={seconds} onChange={setSeconds} format={secs} /></ControlGroup>
    <Metrics items={[['Time needed to reach the end of the action', needed.toFixed(1) + ' s'], ['Time given', secs(seconds)]]} />
  </Lab>;
}

const stops = [['sent', 'Gateway sends'], ['logged', 'Service logs']];
const counts = [['first', 'First one'], ['average', 'Average'], ['every', 'Every one']];
export function ClockLab() {
  const [stop, setStop] = useState('sent');
  const [count, setCount] = useState('first');
  const [limit, setLimit] = useState(20);
  const { times, judged, passes } = judgeRun({ stop, count, limit });
  const loose = stop === 'sent' || count !== 'every';
  return <Lab caption="Small marks show when the gateway sent each reading. Large marks show when the service logged it. The run never changes. Only the wording of the rule does. REC-01 uses the service log and every reading.">
    <PlotStage formula={`${{ first: 'The first reading', average: 'The average', every: 'Every reading' }[count]} ${stop === 'sent' ? 'sent' : 'logged'} within ${limit} s?`} status={passes ? 'pass' : 'fail'} tone={passes ? 'primary' : 'danger'}><Drawing height={244} maxWidth={620} label={`The rule judges ${Number(judged.toFixed(1))} seconds against ${limit} seconds, so the run ${passes ? 'passes' : 'fails'}.`}>{width => { const x = s => 58 + s * (width - 78) / 30; return <>
      <rect x={x(0)} y="30" width={x(limit) - x(0)} height="150" fill={tone.good} fillOpacity=".08" /><path d={`M${x(limit)} 26V180`} stroke={tone.reader} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={within(x(limit), 40, width - 40)} y={18} color={tone.reader}>{limit + ' s limit'}</Mark>
      {expectedIds.map((id, k) => { const y = 48 + k * 36; const sent = judgeRun({ stop: 'sent', count }).times[k]; const logged = judgeRun({ stop: 'logged', count }).times[k]; const used = times[k]; const judgedHere = count !== 'first' || k === 0; return <g key={id}><Reading x={28} y={y} id={id} /><path d={`M${x(0)} ${y}H${x(30)}`} stroke={c.grid} strokeWidth="1.6" />{judgedHere && <path d={`M${x(0)} ${y}H${x(used)}`} stroke={stop === 'sent' ? tone.gateway : tone.service} strokeWidth="4" />}<circle cx={x(sent)} cy={y} r="4.5" fill={tone.gateway} fillOpacity={stop === 'sent' && judgedHere ? 1 : 0.3} /><circle cx={x(logged)} cy={y} r="7" fill={tone.service} fillOpacity={stop === 'logged' && judgedHere ? 1 : 0.3} /></g>; })}
      {count === 'average' && <g><path d={`M${x(judged)} 34V180`} stroke={tone.record} strokeWidth="3" /><Mark x={x(judged) - 6} y={176} anchor="end">average</Mark></g>}
      <path d={`M${x(0)} 184H${x(30)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 10, 20, 30].map(s => <Label key={s} x={x(s)} y={204} size={13} mono weight={500} tone={c.muted}>{s}</Label>)}<Mark x={width / 2} y={228}>Seconds after the link returned</Mark></>; }}</Drawing><Key><Legend items={[['gateway sends', tone.gateway], ['service logs', tone.service]]} /></Key></PlotStage>
    <ControlGroup title="The wording"><Segmented label="Stop the clock when" value={stop} options={stops} onChange={setStop} /><Segmented label="Judge" value={count} options={counts} onChange={setCount} /><Slider name="Limit" min={5} max={30} value={limit} onChange={setLimit} format={secs} /></ControlGroup>
    <Metrics items={[['Time that is judged', Number(judged.toFixed(1)) + ' s'], ['Readings logged by the limit', `${judgeRun({ stop: 'logged', count }).times.filter(time => time <= limit).length} of 4`], ['Matches REC-01', loose || limit !== 20 ? 'No' : 'Yes']]} />
  </Lab>;
}

export function PriorityLab() {
  const [first, setFirst] = useState('old');
  const [backlog, setBacklog] = useState(4);
  const [sendTime, setSendTime] = useState(3);
  const [liveEvery, setLiveEvery] = useState(5);
  const { sends, recovered, longestLive } = shareTheLink({ backlog, sendTime, liveEvery, first });
  const inTime = recovered !== null && recovered <= 20;
  return <Lab caption="Every block is one message on the link. The two rows take turns, because the link carries one message at a time. A thin line runs from the moment a new reading was ready to the moment it was sent.">
    <PlotStage formula={first === 'old' ? 'Outage readings go first' : 'New readings go first'} status={inTime ? 'outage readings back in time' : recovered === null ? 'not all back after 60 s' : 'outage readings back late'} tone={inTime ? 'primary' : 'danger'}><Drawing height={232} maxWidth={680} label={`${backlog} outage readings. ${recovered === null ? 'They are not all back within 60 seconds' : `The last one arrives after ${recovered} seconds`}. A new reading takes up to ${longestLive} seconds from ready to arrived.`}>{width => { const x = s => 16 + s * (width - 32) / 60; return <>
      <path d={`M${x(20)} 26V166`} stroke={tone.reader} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={x(20)} y={18} color={tone.reader}>20 s limit</Mark><Mark x={width - 16} y={44} anchor="end" color={tone.gateway}>outage readings</Mark><Mark x={width - 16} y={116} anchor="end" color={tone.good}>new readings</Mark>
      {sends.filter(({ from }) => from < 60).map(({ kind, ready, from, to, name }) => { const old = kind === 'old'; const y = old ? 54 : 126; const color = old ? tone.gateway : tone.good; return <g key={kind + name}>{!old && from > ready && <path d={`M${x(ready)} ${y + 25 + name % 3 * 5}V${y + 30 + name % 3 * 5}H${x(from)}V${y + 26}`} fill="none" stroke={tone.gap} strokeWidth="1.6" />}<rect x={x(from) + 0.6} y={y} width={x(Math.min(to, 60)) - x(from) - 1.2} height="26" rx="2" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.4" /></g>; })}
      <path d={`M${x(0)} 170H${x(60)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 20, 40, 60].map(s => <Label key={s} x={x(s)} y={192} size={13} mono weight={500} tone={c.muted} anchor={s === 60 ? 'end' : s === 0 ? 'start' : 'middle'}>{s}</Label>)}<Mark x={width / 2} y={216}>Seconds after the link returned</Mark></>; }}</Drawing><Key><Legend items={[['outage readings', tone.gateway], ['new readings', tone.good], ['a new reading waits', tone.gap]]} /></Key></PlotStage>
    <ControlGroup title="The rule and the traffic"><Segmented label="Send first" value={first} options={[['old', 'Outage readings'], ['live', 'New readings']]} onChange={setFirst} /><Slider name="Outage readings waiting" min={1} max={8} value={backlog} onChange={setBacklog} /><Slider name="Time to send one" min={1} max={5} value={sendTime} onChange={setSendTime} format={secs} /><Slider name="A new reading every" min={3} max={15} value={liveEvery} onChange={setLiveEvery} format={secs} /></ControlGroup>
    <Metrics items={[['Last outage reading arrives', recovered === null ? 'After 60 s' : secs(recovered)], ['Longest time from ready to arrived', secs(longestLive)]]} />
  </Lab>;
}
