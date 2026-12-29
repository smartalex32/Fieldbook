import React, { useState } from 'react';
import { baselineFinish, statusDay } from '../content/case.js';
import { Activity, c, ChipToggle, ControlGroup, Curve, DayAxis, Drawing, FigurePlot, Guide, Key, Lab, Label, Legend, Mark, Metrics, onDay, PlotStage, Segmented, shortDays, signedThousands, Slider, StagePair, Strip, thousands, tone, within } from './LabParts.jsx';
import { costToFinish, earnedValue, statusForecast } from './models.js';

const planned = { C: [2, 5], D: [6, 8], E: [5, 7], F: [8, 11], G: [11, 12] };
export function StatusLab() {
  const [remaining, setRemaining] = useState(0);
  const [verify, setVerify] = useState(2);
  const [qualify, setQualify] = useState(2);
  const forecast = statusForecast({ remaining, verify, qualify });
  const late = forecast.finish - baselineFinish;
  return <Lab caption="Dashed outlines are the approved plan and never move. Everything to the left of the day-6 line has happened, so no control can change it.">
    <PlotStage formula="Rebuild the forecast from day 6" status={late > 0 ? `${shortDays(late)} later than approved` : late < 0 ? `${shortDays(-late)} sooner than approved` : 'as approved'} tone={late > 0 ? 'danger' : 'primary'}><Drawing height={262} maxWidth={620} label={`The fixture needs ${remaining} more days. The forecast finish is day ${forecast.finish}. The approved finish is day ${baselineFinish}.`}>{width => { const x = d => 32 + (d - 2) * (width - 46) / 18; return <>
      {['C', 'D', 'E', 'F', 'G'].map((id, k) => { const y = 24 + k * 36; const [from, to] = forecast[id]; const [was, until] = planned[id]; return <g key={id}><Label x={14} y={y + 20} size={15}>{id}</Label><rect x={x(was)} y={y} width={x(until) - x(was)} height="10" fill="none" stroke={tone.plan} strokeWidth="1.7" strokeDasharray="4 3" />{from < statusDay && <Activity id={id} x={x} y={y + 12} from={from} to={Math.min(to, statusDay)} h={16} text="" />}{to > statusDay && <Activity id={id} x={x} y={y + 12} from={Math.max(from, statusDay)} to={to} h={16} text="" />}</g>; })}
      <path d={`M${x(statusDay)} 14V204`} stroke={tone.limit} strokeWidth="3" /><Mark x={x(statusDay) + 6} y={16} anchor="start">day 6, today</Mark><DayAxis x={x} y={206} days={[2, 5, 8, 11, 14, 17, 20]} at={width / 2} /></>; }}</Drawing><Key><Legend items={[['approved, dashed', tone.plan], ['firmware', tone.firmware], ['fixture', tone.fixture], ['trial and sign-off', tone.trial]]} /></Key></PlotStage>
    <ControlGroup title="What the owners report"><Slider name="C still needs" min={0} max={5} value={remaining} onChange={setRemaining} format={shortDays} /><Slider name="D will take" min={1} max={6} value={verify} onChange={setVerify} format={shortDays} /><Slider name="E will take" min={1} max={4} value={qualify} onChange={setQualify} format={shortDays} /></ControlGroup>
    <Metrics items={[['Trial can start', onDay(forecast.F[0])], ['Forecast finish', onDay(forecast.finish)], ['Holding up the trial', { both: 'Firmware and fixture', firmware: 'Firmware', fixture: 'Fixture' }[forecast.last]]]} />
  </Lab>;
}

const credit = { zero: 0, half: 0.5 };
export function EarnedLab() {
  const [fixtureAccepted, setFixtureAccepted] = useState(false);
  const [firmwareAccepted, setFirmwareAccepted] = useState(true);
  const [rule, setRule] = useState('zero');
  const [spent, setSpent] = useState(20);
  const accepted = ['A', ...(firmwareAccepted ? ['B'] : []), ...(fixtureAccepted ? ['C'] : [])];
  const { planned: pv, earned, sv, cv, spi, cpi } = earnedValue({ accepted, openCredit: credit[rule], spent });
  const proven = earnedValue({ accepted, spent }).earned;
  const partial = earned - proven;
  const word = `${sv < 0 ? 'behind' : 'on plan'}, ${cv < 0 ? 'over budget' : cv > 0 ? 'under budget' : 'on budget'}`;
  return <Lab caption="All amounts are for day 6, in thousands of euros. The dot shows money, not time. A project can sit in the best corner and still be late, if the work that is missing is the work that everyone waits for.">
    <StagePair>
      <PlotStage formula="Planned, earned and spent" status={`${thousands(earned)} earned`}><Drawing height={258} maxWidth={460} label={`Planned ${pv}, earned ${earned}${partial ? `, of which ${partial} is half credit for work that is not accepted,` : ''} and spent ${spent} thousand euros.`}>{width => { const x = v => 14 + v * (width - 70) / 36; const row = (y, name, value, color, dash, solid = value) => <g><Mark x={14} y={y - 8} anchor="start">{name}</Mark><Strip x={x(0)} y={y} w={Math.max(2, x(solid) - x(0))} h={32} tone={color} dash={dash} />{solid < value && <Strip x={x(solid)} y={y} w={x(value) - x(solid)} h={32} tone={color} dash="5 4" />}<Label x={x(value) + 8} y={y + 21} anchor="start" size={15} mono>{Number(value.toFixed(1))}</Label></g>; return <><Guide d={partial ? `M${x(earned)} 28V130M${x(earned)} 154V220` : `M${x(earned)} 28V220`} tone={tone.start} />{row(32, 'planned to be accepted', pv, tone.plan, '6 4')}{row(98, 'earned', earned, tone.good, undefined, proven)}{row(182, 'spent', spent, tone.late)}{partial > 0 && <Mark x={within(x(proven), 14, width - 178)} y={147} anchor="start">half credit, not accepted</Mark>}<Mark x={width / 2} y={244} color={c.muted}>bars start at zero</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Two gaps at once" status={word} tone={sv < 0 && cv < 0 ? 'danger' : sv < 0 || cv < 0 ? 'warning' : 'primary'}><Drawing height={258} maxWidth={460} label={`Schedule variance ${sv} and cost variance ${cv} thousand euros.`}>{width => { const size = Math.min(width - 40, 420); const [left, top, h] = [(width - size) / 2, 28, 180]; const x = v => left + (v + 22) * size / 44; const y = v => top + (34 - v) * h / 68; return <><rect x={x(0)} y={y(34)} width={x(22) - x(0)} height={y(0) - y(34)} fill={tone.good} fillOpacity=".1" /><rect x={x(-22)} y={y(0)} width={x(0) - x(-22)} height={y(-34) - y(0)} fill={tone.late} fillOpacity=".1" /><rect x={x(-22)} y={y(34)} width={size} height={h} fill="none" stroke={tone.frame} strokeWidth="1.5" /><path d={`M${x(0)} ${y(34)}V${y(-34)}M${x(-22)} ${y(0)}H${x(22)}`} stroke={c.axis} strokeWidth="2" /><path d={`M${x(0)} ${y(0)}H${x(sv)}V${y(cv)}`} fill="none" stroke={tone.start} strokeWidth="1.8" strokeDasharray="4 3" /><circle cx={x(sv)} cy={y(cv)} r="8" fill={tone.trial} stroke={c.plot} strokeWidth="2" /><Mark x={x(22) - 6} y={top + 18} anchor="end">more, for less</Mark><Mark x={width / 2} y={top - 10}>under budget</Mark><Mark x={width / 2} y={top + h + 18}>over budget</Mark><Mark x={left} y={top + h + 38} anchor="start" color={c.muted}>behind plan</Mark><Mark x={left + size} y={top + h + 38} anchor="end" color={c.muted}>ahead of plan</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Day-6 evidence"><ChipToggle label="B firmware is accepted" checked={firmwareAccepted} onChange={setFirmwareAccepted} /><ChipToggle label="C fixture is accepted" checked={fixtureAccepted} onChange={setFixtureAccepted} /><Segmented label="Open work earns" value={rule} options={[['zero', 'Nothing'], ['half', 'Half']]} onChange={setRule} /><Slider name="Spent so far" min={8} max={34} value={spent} onChange={setSpent} format={thousands} /></ControlGroup>
    <Metrics items={[['SV, earned − planned', signedThousands(sv)], ['CV, earned − spent', signedThousands(cv)], ['SPI', spi.toFixed(2)], ['CPI', cpi.toFixed(2)]]} />
  </Lab>;
}

export function CostLab() {
  const [efficiency, setEfficiency] = useState(0.8);
  const [extra, setExtra] = useState(0);
  const { left, atEfficiency, fromOwners, impliedEfficiency } = costToFinish({ efficiency, extra });
  return <Lab caption="The thin dashed line is work that costs exactly its budget. Owners’ estimates stay at €31k for the remaining work unless you add a new cost. The slope of the heavy line is what the first slider changes.">
    <PlotStage formula="Two ways to finish the job" status={`${thousands(atEfficiency)} against ${thousands(fromOwners)}`}><Drawing height={276} maxWidth={620} label={`At an efficiency of ${efficiency} the pilot costs ${atEfficiency.toFixed(1)} thousand euros. The owners’ estimates give ${fromOwners.toFixed(1)}. The approved budget is 50.`}>{width => <FigurePlot x={50} y={34} w={width - 68} h={184} xDomain={[0, 52]} yDomain={[0, 88]} xTicks={[0, 16, 30, 50]} yTicks={[0, 20, 40, 60, 80]} xLabel="Budgeted work accepted, €k" yLabel="Money spent, €k">{(px, py) => <><Curve points={[[0, 0], [50, 50]]} px={px} py={py} tone={tone.plan} dash="6 4" width={1.8} /><Curve points={[[0, 0], [4, 4], [16, 17], [16, 20]]} px={px} py={py} tone={tone.start} width={3} /><Curve points={[[16, 20], [50, atEfficiency - extra], [50, atEfficiency]]} px={px} py={py} tone={tone.limit} width={3.4} /><Curve points={[[16, 20], [50, fromOwners - extra], [50, fromOwners]]} px={px} py={py} tone={tone.good} width={3} /><circle cx={px(50)} cy={py(atEfficiency)} r="6" fill={tone.limit} /><rect x={px(50) - 5.5} y={py(fromOwners) - 5.5} width="11" height="11" fill={tone.good} /><circle cx={px(16)} cy={py(20)} r="6" fill={tone.start} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['so far', tone.start], ['at the chosen efficiency', tone.limit], ['owners’ estimates', tone.good], ['approved budget', tone.plan]]} /></Key></PlotStage>
    <ControlGroup title="The rest of the work"><Slider name="Work earned for each euro" min={0.6} max={1.2} step={0.05} value={efficiency} onChange={setEfficiency} format={value => '€' + value.toFixed(2)} /><Slider name="New cost, such as rebooking" min={0} max={10} step={0.5} value={extra} onChange={setExtra} format={thousands} /></ControlGroup>
    <Metrics items={[['Budget still to earn', thousands(left)], ['Total at this efficiency', thousands(atEfficiency)], ['Total from the owners', thousands(fromOwners)], ['Efficiency the owners expect', '€' + impliedEfficiency.toFixed(2)]]} />
  </Lab>;
}
