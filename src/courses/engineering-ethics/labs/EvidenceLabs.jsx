import React, { useState } from 'react';
import { c, ControlGroup, Drawing, Key, Lab, Label, Legend, Mark, Metrics, percent, PlotStage, Select, Slider, Strip, tone } from './LabParts.jsx';
import { areaCounts, breachNotices, errorRate, runCounts } from './models.js';

export function RunCountLab() {
  const [laterFailures, setLaterFailures] = useState(0);
  const [laterPasses, setLaterPasses] = useState(0);
  const result = runCounts({ passes: 24, unresolved: 6, laterPasses, laterFailures });
  const { attempted, passed, failures, open, classified, rate, lowest, highest } = result;
  return <Lab caption="Each circle is one of the 30 runs in the ledger. The bar below covers every pass rate that the open runs still allow. If all of them fail you get the lower end, and if all of them pass you get the upper end. The mark shows the rate you would quote by leaving them out.">
    <PlotStage formula="Every run that was attempted" status={open ? `${open} still unresolved` : 'every run settled'} tone={open ? 'warning' : 'primary'}><Drawing height={246} maxWidth={620} label={`${passed} passes, ${failures} failures and ${open} unresolved out of ${attempted}. The pass rate over all runs is between ${percent(lowest)} and ${percent(highest)}.`}>{width => { const gap = (width - 40) / 9; const x = v => 26 + (v - 0.7) * (width - 52) / 0.3; return <>
      {Array.from({ length: 30 }, (_, k) => { const [cx, cy] = [20 + (k % 10) * gap, 30 + Math.floor(k / 10) * 32]; const kind = k < passed ? 'pass' : k < passed + failures ? 'fail' : 'open'; const color = { pass: tone.people, fail: tone.harm, open: tone.unknown }[kind]; return <g key={k}><circle cx={cx} cy={cy} r="10" fill={color} fillOpacity={kind === 'open' ? 0.06 : 0.35} stroke={color} strokeWidth="1.8" strokeDasharray={kind === 'open' ? '3 3' : undefined} />{kind === 'fail' && <path d={`M${cx - 4} ${cy - 4}l8 8m0 -8l-8 8`} stroke={color} strokeWidth="2.2" />}</g>; })}
      <Mark x={14} y={142} anchor="start">Pass rate over all 30 runs</Mark><path d={`M${x(0.7)} 184H${x(1)}`} stroke={c.axis} strokeWidth="2" />{[0.7, 0.8, 0.9, 1].map(v => <g key={v}><path d={`M${x(v)} 180v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(v)} y={208} size={13} mono weight={500} tone={c.muted}>{percent(v)}</Label></g>)}
      <rect x={x(lowest) - 1.5} y="172" width={Math.max(3, x(highest) - x(lowest) + 3)} height="24" fill={tone.unknown} fillOpacity=".3" stroke={tone.unknown} strokeWidth="1.8" /><path d={`M${x(rate)} 164V200`} stroke={tone.decide} strokeWidth="3.4" /><Mark x={width / 2} y={236} color={c.muted}>axis starts at 70%</Mark></>; }}</Drawing><Key><Legend items={[['passed', tone.people], ['failed', tone.harm], ['unresolved', tone.unknown], ['rate without open runs', tone.decide]]} /></Key></PlotStage>
    <ControlGroup title="What the six warnings turn out to be"><Slider name="Resolved as failures" min={0} max={6} value={laterFailures} onChange={value => { setLaterFailures(value); setLaterPasses(Math.min(laterPasses, 6 - value)); }} /><Slider name="Resolved as passes" min={0} max={6} value={laterPasses} onChange={value => { setLaterPasses(value); setLaterFailures(Math.min(laterFailures, 6 - value)); }} /></ControlGroup>
    <Metrics items={[['Passed, of runs settled', `${passed} of ${classified}`], ['Passed, of runs attempted', `${passed} of ${attempted}`], ['Still open', open], ['Final pass rate for these 30 runs', lowest === highest ? percent(lowest) : `${percent(lowest)} to ${percent(highest)}`]]} />
  </Lab>;
}

const risks = [['none', 'Unlikely to harm anyone'], ['some', 'Some risk'], ['high', 'Likely high risk']];
export function NoticeLab() {
  const [risk, setRisk] = useState('some');
  const [hours, setHours] = useState(48);
  const [peopleHours, setPeopleHours] = useState(24);
  const { regulator, people, late } = breachNotices({ risk, hours });
  const status = !regulator ? 'record it, no notice required' : late ? 'regulator told late: explain the delay' : 'regulator told within 72 hours';
  return <Lab caption="The clock starts when the organisation becomes aware of the breach. The regulator must hear without undue delay and, where feasible, within 72 hours. A later notice must explain the delay. Notice to the people affected has no fixed number of hours. It must also come without undue delay, so the dashed 72-hour line crosses the regulator’s row only.">
    <PlotStage formula="Hours since becoming aware" status={status} tone={late ? 'danger' : 'primary'}><Drawing height={220} maxWidth={620} label={regulator ? `The regulator is told after ${hours} hours. ${people ? `People are told after ${peopleHours} hours.` : 'Direct notice to people is not required.'}` : 'No notice is required, and the breach is recorded.'}>{width => { const x = h => 24 + h * (width - 48) / 120; const row = (y, name, needed, at, color) => <g><Mark x={24} y={y - 8} anchor="start">{name}</Mark>{needed ? <><Strip x={x(0)} y={y} w={x(at) - x(0)} h={26} tone={color} dash="5 3" /><circle cx={x(at)} cy={y + 13} r="8" fill={color} /></> : <Mark x={24} y={y + 18} anchor="start" color={c.muted}>not required</Mark>}</g>; return <>
      <path d={`M${x(72)} 14V78`} stroke={tone.unknown} strokeWidth="2.8" strokeDasharray="7 4" /><Mark x={x(72) + 7} y={22} anchor="start" color={tone.unknown}>72 hours</Mark>{row(44, 'Regulator', regulator, hours, late ? tone.harm : tone.decide)}{row(118, 'People affected', people, peopleHours, tone.people)}
      <path d={`M${x(0)} 182H${x(120)}`} stroke={c.axis} strokeWidth="2" />{[0, 24, 48, 72, 96, 120].map(h => <g key={h}><path d={`M${x(h)} 178v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(h)} y={205} size={13} mono weight={500} tone={c.muted}>{h}</Label></g>)}</>; }}</Drawing></PlotStage>
    <ControlGroup title="Risk and timing"><Select name="Risk to people’s rights and freedoms" value={risk} options={risks} onChange={setRisk} />{regulator && <Slider name="Regulator told after" min={0} max={120} step={6} value={hours} onChange={setHours} format={value => value + ' h'} />}{people && <Slider name="People told after" min={0} max={120} step={6} value={peopleHours} onChange={setPeopleHours} format={value => value + ' h'} />}</ControlGroup>
    <Metrics items={[['Regulator', regulator ? 'Must be told' : 'Not required'], ['People affected', people ? 'Must be told' : 'Not required'], ['Record of the breach', 'Always kept'], ...(people ? [['Delay for people affected', peopleHours ? `They waited ${peopleHours} h. No fixed limit, but could they have been told sooner?` : 'They were told at once.']] : [])]} />
  </Lab>;
}

const sizes = [1, 2, 4];
export function SmallGroupLab() {
  const [step, setStep] = useState(0);
  const [weeks, setWeeks] = useState(1);
  const [least, setLeast] = useState(1);
  const size = sizes[step];
  const { cells, total, visible, alone, smallest } = areaCounts({ size, weeks, least });
  return <Lab caption="Each square shows how many appointments fell inside it. A square with a single appointment may be enough for a neighbour to work out who it was. Larger areas hide people better. More weeks help only where visits repeat, and a new week can add a lone visit somewhere empty. Areas below the smallest count all look the same, whether one person was there or nobody. Each step that hides people also tells the forecast less.">
    <PlotStage formula="Counts the report would show" status={alone ? `${alone} ${alone === 1 ? 'person stands' : 'people stand'} alone` : 'no single person shown'} tone={alone ? 'danger' : 'primary'}><Drawing height={width => Math.min(420, width - 20) * 2 / 3 + 48} maxWidth={620} label={`${cells.length} areas of ${size} by ${size} kilometres over ${weeks} weeks. ${alone} areas show a single appointment.`}>{(width, height) => { const s = Math.min(420, width - 20) / 12; const left = (width - 12 * s) / 2; return <>
      {cells.map(({ col, row, count, shown }) => { const visible = count > 0 && shown; const color = count === 1 ? tone.harm : tone.people; const held = !shown && least > 1; const text = visible ? count : held && size > 1 ? '<' + least : null; return <g key={col + '-' + row}><rect x={left + col * size * s} y={10 + row * size * s} width={size * s} height={size * s} fill={visible ? color : tone.frame} fillOpacity={visible ? Math.min(0.75, 0.16 + count * 0.05) : held ? 0.22 : 0.03} stroke={c.grid} strokeWidth="1.2" />{text !== null && <Label x={left + (col + 0.5) * size * s} y={10 + (row + 0.5) * size * s + 5} size={size > 1 ? 14 : 13} mono tone={visible ? undefined : c.muted}>{text}</Label>}</g>; })}
      <path d={`M${left} ${height - 26}h${s * 4}`} stroke={c.ink} strokeWidth="3" /><Mark x={left + s * 4 + 8} y={height - 21} anchor="start">4 km</Mark></>; }}</Drawing><Key><Legend items={[['shown', tone.people], ['one person', tone.harm], least > 1 ? [`fewer than ${least}`, tone.frame] : ['nobody', c.grid]]} /></Key></PlotStage>
    <ControlGroup title="How the report groups people"><Slider name="Width of each area" min={0} max={2} value={step} onChange={setStep} format={value => sizes[value] + ' km'} /><Slider name="Weeks in each count" min={1} max={4} value={weeks} onChange={setWeeks} /><Slider name="Smallest count shown" min={1} max={6} value={least} onChange={setLeast} /></ControlGroup>
    <Metrics items={[['Areas in the report', cells.length], ['Smallest count shown', smallest ?? 'None'], ['Appointments still visible', `${visible} of ${total}`]]} />
  </Lab>;
}

export function GroupErrorLab() {
  const [main, setMain] = useState(400);
  const [other, setOther] = useState(30);
  const [share, setShare] = useState(20);
  const mainErrors = Math.round(main * 0.02);
  const otherErrors = Math.round(other * share / 100);
  const rows = [['main language', mainErrors, main, tone.people], ['additional languages', otherErrors, other, tone.harm], ['everyone together', mainErrors + otherErrors, main + other, tone.work]];
  const rates = rows.map(([, errors, checked]) => errorRate(errors, checked));
  return <Lab caption="Each dot is the error rate in the test. The bar around it is a 95% interval: the range of true rates that would fit this result well. It assumes that the test resembles real use. The rate for everyone together sits close to the larger group, so it can look good while the smaller group is badly served.">
    <PlotStage formula="Requests sent to the wrong queue" status={`together ${percent(rates[2].p, 1)}`}><Drawing height={246} maxWidth={620} label={rows.map(([name, errors, checked], k) => `${name}: ${errors} of ${checked}, ${percent(rates[k].p, 1)}, interval ${percent(rates[k].low, 1)} to ${percent(rates[k].high, 1)}`).join('; ')}>{width => { const x = v => 18 + v * (width - 40) / 0.75; return <>
      {rows.map(([name, errors, checked, color], k) => { const y = 24 + k * 60; const { p, low, high } = rates[k]; return <g key={name}><Mark x={14} y={y} anchor="start">{name}</Mark><Label x={width - 14} y={y} anchor="end" size={13} mono>{`${errors} of ${checked}`}</Label><rect x={x(low)} y={y + 12} width={x(high) - x(low)} height="20" rx="3" fill={color} fillOpacity=".25" stroke={color} strokeWidth="1.6" /><circle cx={x(p)} cy={y + 22} r="4.5" fill={color} /></g>; })}
      <path d={`M${x(0)} 196H${x(0.75)}`} stroke={c.axis} strokeWidth="2" />{[0, 0.25, 0.5, 0.75].map(v => <g key={v}><path d={`M${x(v)} 192v8`} stroke={c.axis} strokeWidth="2" /><Label x={x(v)} y={218} size={13} mono weight={500} tone={c.muted} anchor={v === 0.75 ? 'end' : 'middle'}>{percent(v)}</Label></g>)}<Mark x={width / 2} y={238}>Error rate</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="The test"><Slider name="Main-language requests checked" min={100} max={1000} step={100} value={main} onChange={setMain} /><Slider name="Additional-language requests checked" min={10} max={300} step={10} value={other} onChange={setOther} /><Slider name="Aimed-for error rate, additional languages" min={0} max={40} step={5} value={share} onChange={setShare} format={value => value + '%'} /></ControlGroup>
    <Metrics items={[['Main language', percent(rates[0].p, 1)], ['Additional languages', percent(rates[1].p, 1)], ['Together', percent(rates[2].p, 1)], ['Range for additional', `${percent(rates[1].low)} to ${percent(rates[1].high)}`]]} />
  </Lab>;
}
