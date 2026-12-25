import React, { useState } from 'react';
import { Activity, c, ControlGroup, Curve, DayAxis, Drawing, FigurePlot, Guide, Key, Lab, Label, Legend, Mark, Metrics, onDay, PlotStage, shortDays, Slider, tone, within } from './LabParts.jsx';
import { effortToDays, handoffSchedule, referenceChecks } from './models.js';

const kelvin = value => `${value < -0.004 ? '−' : ''}${Math.abs(value).toFixed(2)} K`;
export function ReferenceLab() {
  const [offset, setOffset] = useState(0.1);
  const [drift, setDrift] = useState(0.2);
  const [swing, setSwing] = useState(0);
  const [checks, setChecks] = useState(3);
  const { gap, hours, seen, actual, passes, sound } = referenceChecks({ offset, drift, swing, checks });
  const text = passes ? sound ? 'passes, and it is true' : 'passes, but a gap was missed' : 'fails';
  const samples = Array.from({ length: 121 }, (_, k) => [k / 5, gap(k / 5)]);
  return <Lab caption="Only this drawing can show the whole curve. A real test lead sees the dots and has to decide how many dots are enough. The wave stands for something that comes back every 8 h, such as a door opened at each change of shift.">
    <PlotStage formula="Logger minus reference" status={text} tone={passes && sound ? 'primary' : passes ? 'warning' : 'danger'}><Drawing height={258} maxWidth={620} label={`${checks} checks see a largest gap of ${seen.toFixed(2)} kelvin. The largest gap in the day is ${actual.toFixed(2)} kelvin. The limit is 0.5 kelvin.`}>{width => <FigurePlot x={52} y={34} w={width - 70} h={166} xDomain={[0, 24]} yDomain={[-1.5, 1.5]} xTicks={[0, 6, 12, 18, 24]} yTicks={[[-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1']]} xLabel="Hours since the first record" yLabel="Difference in kelvin">{(px, py) => <><rect x={px(0)} y={py(0.5)} width={px(24) - px(0)} height={py(-0.5) - py(0.5)} fill={tone.good} fillOpacity=".1" /><Guide d={`M${px(0)} ${py(0.5)}H${px(24)}M${px(0)} ${py(-0.5)}H${px(24)}`} tone={tone.limit} dash="7 4" width={2.2} /><Curve points={samples} px={px} py={py} tone={tone.plan} width={2.2} />{hours.map(hour => { const over = Math.abs(gap(hour)) > 0.5 + 1e-9; return <circle key={hour} cx={px(hour)} cy={py(gap(hour))} r="6.5" fill={over ? tone.late : tone.firmware} stroke={c.plot} strokeWidth="1.5" />; })}</>}</FigurePlot>}</Drawing><Key><Legend items={[['a check', tone.firmware], ['the whole day', tone.plan], ['limit, dashed', tone.limit]]} /></Key></PlotStage>
    <ControlGroup title="The logger and its test"><Slider name="Always wrong by" min={-0.6} max={0.6} step={0.1} value={offset} onChange={setOffset} format={kelvin} /><Slider name="Drift in 24 h" min={-0.4} max={0.4} step={0.1} value={drift} onChange={setDrift} format={kelvin} /><Slider name="Wave every 8 h" min={0} max={0.4} step={0.1} value={swing} onChange={setSwing} format={kelvin} /><Slider name="Checks in the day" min={1} max={12} value={checks} onChange={setChecks} /></ControlGroup>
    <Metrics items={[['Largest gap seen', kelvin(seen)], ['Largest gap in the day', kelvin(actual)], ['Hours between checks', `${Number((24 / checks).toFixed(1))} h`]]} />
  </Lab>;
}

export function EffortLab() {
  const [configurations, setConfigurations] = useState(2);
  const [each, setEach] = useState(5);
  const [perDay, setPerDay] = useState(4);
  const [inputDay, setInputDay] = useState(2);
  const { effort, days, start, finish, unused } = effortToDays({ setup: 2, configurations, each, perDay, inputDay });
  const hours = value => value + ' h';
  return <Lab caption="One specialist does the work in order, so a second person would not help here. A day that is only partly used still ends before the next activity begins.">
    <PlotStage formula="The same hours, spread over the calendar" status={`${effort} h of work in ${shortDays(days)}`}><Drawing height={246} maxWidth={620} label={`${effort} hours at ${perDay} hours a day take ${days} days, from day ${start} to day ${finish}.`}>{width => { const last = Math.max(16, finish); const x = d => 28 + d * (width - 44) / last; const y = h => 186 - h * 18.5; const colour = h => h < 2 ? tone.start : tone.fixture; return <>
      {Array.from({ length: days }, (_, d) => Array.from({ length: perDay }, (_, h) => { const index = d * perDay + h; const used = index < effort; return <rect key={d + '-' + h} x={x(start + d) + 1.2} y={y(h + 1) + 1} width={x(1) - x(0) - 2.4} height="16.5" rx="1.5" fill={used ? colour(index) : 'none'} fillOpacity=".42" stroke={used ? colour(index) : tone.frame} strokeWidth="1.4" strokeDasharray={used ? undefined : '3 3'} />; }))}
      {inputDay > 0 && <path d={`M${x(0)} 182H${x(inputDay)}`} stroke={tone.limit} strokeWidth="6" />}<path d={`M${x(finish)} 34V186`} stroke={tone.trial} strokeWidth="3" /><Label x={within(x(finish), 140, width - 34)} y={26} size={14}>{'day ' + finish}</Label>{[0, 4, 8].map(h => <Label key={h} x={x(0) - 7} y={y(h) + 5} anchor="end" size={13} mono weight={500} tone={c.muted}>{h}</Label>)}<Mark x={8} y={20} anchor="start">Hours each day</Mark>
      <DayAxis x={x} y={190} days={last > 24 ? [0, 8, 16, 24, last].filter((d, k, list) => k === list.length - 1 || last - d > 3) : [0, 4, 8, 12, 16]} at={width / 2} /></>; }}</Drawing><Key><Legend items={[['setting up', tone.start], ['configurations', tone.fixture], ...(unused ? [['free time left over', tone.frame]] : []), ...(inputDay ? [['waiting for material', tone.limit]] : [])]} /></Key></PlotStage>
    <ControlGroup title="The job and the calendar"><Slider name="Configurations" min={1} max={4} value={configurations} onChange={setConfigurations} /><Slider name="Hours for each" min={2} max={8} value={each} onChange={setEach} format={hours} /><Slider name="Free hours a day" min={2} max={8} value={perDay} onChange={setPerDay} format={hours} /><Slider name="Material arrives" min={0} max={8} value={inputDay} onChange={setInputDay} format={onDay} /></ControlGroup>
    <Metrics items={[['Effort', `2 + ${configurations} × ${each} = ${effort} h`], ['Duration', shortDays(days)], ['Finish', onDay(finish)]]} />
  </Lab>;
}

export function HandoffLab() {
  const [firmware, setFirmware] = useState(4);
  const [fixture, setFixture] = useState(3);
  const [verify, setVerify] = useState(2);
  const [delivery, setDelivery] = useState(4);
  const { rows, finish, last } = handoffSchedule({ durations: { B: firmware, C: fixture, D: verify }, delivery });
  const byId = Object.fromEntries(rows.map(row => [row.id, row]));
  const names = { firmware: 'verified firmware', fixture: 'the qualified fixture', delivery: 'the borrowed instrument' };
  const lane = { B: 0, D: 0, C: 1, E: 1 };
  return <Lab caption="The trial also waits for a borrowed instrument here, which is an example of an outside delivery. Dashed gaps are waiting time. Everyone is assumed to be free when their work is ready.">
    <PlotStage formula="What does the trial wait for?" status={last.map(name => names[name]).join(' and ')}><Drawing height={262} maxWidth={620} label={`The trial starts on day ${byId.F.start}, after ${last.map(name => names[name]).join(' and ')}. The pilot finishes on day ${finish}.`}>{width => { const x = d => 14 + d * (width - 28) / 20; const y = k => 20 + k * 40; const wait = (from, k) => from < byId.F.start && <path d={`M${x(from) + 2} ${y(k) + 14}H${x(byId.F.start) - 2}`} stroke={tone.good} strokeWidth="3" strokeDasharray="4 4" />; return <>
      <Activity id="A" x={x} y={y(0.5)} from={0} to={byId.A.finish} h={28} />{['B', 'D', 'C', 'E'].map(id => <Activity key={id} id={id} x={x} y={y(lane[id])} from={byId[id].start} to={byId[id].finish} h={28} />)}{wait(byId.D.finish, 0)}{wait(byId.E.finish, 1)}
      <path d={`M${x(delivery)} ${y(2) + 4}l10 10-10 10-10-10Z`} fill={tone.limit} fillOpacity=".5" stroke={tone.limit} strokeWidth="2" />{wait(delivery + 0.6, 2)}<Mark x={x(byId.F.start) > 90 ? within(x(delivery) - 36, 6, x(byId.F.start) - 84) : x(byId.F.start) + 8} y={y(3) - 2} anchor="start">instrument</Mark>
      <path d={`M${x(byId.F.start)} ${y(0) - 6}V${y(3) + 24}`} stroke={tone.trial} strokeWidth="3" /><Activity id="F" x={x} y={y(3) + 8} from={byId.F.start} to={byId.F.finish} h={28} /><Activity id="G" x={x} y={y(3) + 8} from={byId.G.start} to={byId.G.finish} h={28} text={x(1) - x(0) > 16 ? 'G' : ''} />
      <DayAxis x={x} y={204} days={[0, 4, 8, 12, 16, 20]} at={width / 2} /></>; }}</Drawing><Key><Legend items={[['firmware', tone.firmware], ['fixture', tone.fixture], ['outside delivery', tone.limit], ['trial and sign-off', tone.trial], ['waiting', tone.good]]} /></Key></PlotStage>
    <ControlGroup title="Move the handoffs"><Slider name="B, build firmware" min={1} max={9} value={firmware} onChange={setFirmware} format={shortDays} /><Slider name="D, verify firmware" min={1} max={4} value={verify} onChange={setVerify} format={shortDays} /><Slider name="C, build fixture" min={1} max={9} value={fixture} onChange={setFixture} format={shortDays} /><Slider name="Instrument arrives" min={0} max={16} value={delivery} onChange={setDelivery} format={onDay} /></ControlGroup>
    <Metrics items={[['Firmware ready', onDay(byId.D.finish)], ['Fixture ready', onDay(byId.E.finish)], ['Trial starts', onDay(byId.F.start)], ['Pilot finishes', onDay(finish)]]} />
  </Lab>;
}
