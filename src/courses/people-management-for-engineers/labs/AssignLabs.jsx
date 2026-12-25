import React, { useState } from 'react';
import { Arrow, c, ChipToggle, Colleague, ControlGroup, Drawing, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Select, Slider, StagePair, tone } from './LabParts.jsx';
import { requestRoute, reviewAccess } from './models.js';

const requests = [['layout', 'Move the links to the top'], ['path', 'Use a new place for evidence'], ['check', 'Drop a required check'], ['hours', 'Take two more hours']];
export function DelegationLab() {
  const [request, setRequest] = useState('layout');
  const [away, setAway] = useState(false);
  const { owner, proposes, waits } = requestRoute(request, away);
  const color = { Jules: tone.team, Inez: tone.lead, Mira: tone.manager }[owner];
  return <Lab caption="Inside the fence Jules decides alone. Each gate leads to the person who owns that kind of decision. If Inez is away, a technical question waits for Inez or for somebody authorised to stand in. Work inside the fence goes on.">
    <PlotStage formula="Who settles it?" status={waits ? 'waits for Inez or a stand-in' : owner === 'Jules' ? 'Jules can start now' : `${owner} decides`} tone={waits ? 'warning' : 'primary'}><Drawing height={264} maxWidth={560} label={`${requests.find(([key]) => key === request)[1]}: ${owner} decides${waits ? ', and is away' : ''}.`}>{width => { const left = 14; const right = width * 0.6; const mid = (left + right) / 2; return <>
      <rect x={left} y="34" width={right - left} height="196" rx="4" fill={tone.team} fillOpacity=".1" stroke={tone.team} strokeWidth="3" /><Mark x={mid} y={24}>Jules decides in here</Mark>{[[86, tone.lead], [178, tone.manager]].map(([y, gate]) => <g key={y}><path d={`M${right} ${y - 18}v36`} stroke={c.plot} strokeWidth="7" /><path d={`M${right} ${y - 18}l16 -12M${right} ${y + 18}l16 12`} stroke={gate} strokeWidth="3" /></g>)}
      <Colleague x={mid} y={118} tone={tone.team} name="Jules" /><Colleague x={width - 34} y={80} tone={tone.lead} name="Inez" dash={away ? '4 3' : undefined} /><Colleague x={width - 34} y={176} tone={tone.manager} name="Mira" />{away && <Mark x={width - 34} y={50} color={c.muted}>away</Mark>}
      {owner === 'Jules' ? <><path d={`M${mid - 20} 184h40`} stroke={tone.team} strokeWidth="4" /><path d={`M${mid - 12} 192l9 9 16 -18`} fill="none" stroke={tone.team} strokeWidth="3.4" /><Mark x={mid} y={222}>changed today</Mark></> : <>{owner === 'Inez' ? <Arrow x1={mid + 24} y1={108} x2={waits ? right - 4 : width - 58} y2={88} color={color} width={3} dashed={waits ? '6 4' : undefined} /> : <><path d={`M${mid + 24} 128L${right} 178`} stroke={color} strokeWidth="3" strokeLinecap="round" /><Arrow x1={right} y1={178} x2={width - 58} y2={178} color={color} width={3} /></>}<Mark x={mid} y={owner === 'Inez' ? 190 : 212}>{waits ? 'meanwhile: practise' : proposes ? 'Jules brings the idea' : 'ask before acting'}</Mark>{waits && <Mark x={mid} y={207}>the layout with Devon</Mark>}</>}</>; }}</Drawing></PlotStage>
    <ControlGroup title="What Jules wants to do"><Select name="Change" value={request} options={requests} onChange={setRequest} /><ChipToggle label="Inez is away" checked={away} onChange={setAway} /></ControlGroup>
    <Metrics items={[['Decides', owner], ['Jules’s part', owner === 'Jules' ? 'Do it' : proposes ? 'Propose it' : 'Ask first'], ['Can it move today?', waits ? 'Only with a stand-in' : 'Yes']]} />
  </Lab>;
}

const clock = hour => String(hour % 24).padStart(2, '0') + ':00';
export function AccessLab() {
  const [first, setFirst] = useState(10);
  const [second, setSecond] = useState(16);
  const [twice, setTwice] = useState(false);
  const [written, setWritten] = useState(false);
  const { rows, total, attend, take } = reviewAccess(twice ? [first, second] : [first], written);
  return <Lab caption="Each row is a shift, with one figure for each person. Filled figures can attend a review during their own working hours. Dashed figures can take part only in writing. Faint figures have no way in. The narrow blocks mark the hour of the review in every row.">
    <PlotStage formula="Who can take part?" status={`${take} of ${total} people`} tone={take < total ? 'warning' : 'primary'}><Drawing height={254} maxWidth={620} label={rows.map(row => `${row.name} shift: ${row.attends ? 'can attend' : written ? 'can write' : 'has no way in'}`).join('; ')}>{width => { const x = h => 12 + (h - 6) * (width - 24) / 24; return <>
      {[[first, true], [second, twice]].filter(item => item[1]).flatMap(([hour], k) => rows.map((_, r) => <rect key={k + '-' + r} x={x(hour)} y={28 + r * 68} width={x(hour + 1) - x(hour)} height="46" fill={tone.manager} fillOpacity=".32" stroke={tone.manager} strokeWidth="1.8" />))}
      {rows.map(({ name, from, to, people, attends }, r) => { const y = 28 + r * 68; const step = Math.min(24, (x(to) - x(from) - 6) / people); return <g key={name}><rect x={x(from)} y={y} width={x(to) - x(from)} height="46" fill={tone.team} fillOpacity={attends ? 0.16 : 0.04} stroke={tone.team} strokeWidth="1.8" strokeOpacity={attends || written ? 1 : 0.5} />{Array.from({ length: people }, (_, k) => <g key={k} opacity={attends || written ? 1 : 0.4}><Colleague x={(x(from) + x(to)) / 2 + (k - (people - 1) / 2) * step} y={y + 26} s={0.72} tone={attends || written ? tone.team : c.muted} dash={attends ? undefined : '3 2'} /></g>)}<Mark x={x(from)} y={y - 7} anchor="start">{name}</Mark></g>; })}
      <path d={`M${x(6)} 222H${x(30)}`} stroke={c.axis} strokeWidth="2" />{[6, 12, 18, 24, 30].map(h => <g key={h}><path d={`M${x(h)} 218v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(h)} y={244} size={13} mono weight={500} tone={c.muted} anchor={h === 6 ? 'start' : h === 30 ? 'end' : 'middle'}>{width < 340 ? clock(h).slice(0, 2) : clock(h)}</Label></g>)}</>; }}</Drawing><Key><Legend items={[['design review', tone.manager], ['people on shift', tone.team]]} /></Key></PlotStage>
    <ControlGroup title="Invitation"><Slider name="Review starts at" min={6} max={29} value={first} onChange={setFirst} format={clock} /><ChipToggle label="Hold a second review" checked={twice} onChange={setTwice} />{twice && <Slider name="Second review starts at" min={6} max={29} value={second} onChange={setSecond} format={clock} />}<ChipToggle label="Accept written input" checked={written} onChange={setWritten} /></ControlGroup>
    <Metrics items={[['Can attend', `${attend} of ${total}`], ['Only in writing', take - attend], ['No way in', total - take]]} />
  </Lab>;
}
