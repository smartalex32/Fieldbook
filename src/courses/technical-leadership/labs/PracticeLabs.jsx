import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Cross, Curve, days, Drawing, FigurePlot, Guide, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Segmented, Select, Slider, StagePair, Tick, tone, within } from './LabParts.jsx';
import { compareReplay, openExceptions, reworkDays } from './models.js';

const LENGTH = 10;
export function CheckpointLab() {
  const [wrongTurn, setWrongTurn] = useState(3);
  const [checkpoint, setCheckpoint] = useState(8);
  const [shared, setShared] = useState(6);
  const { seen, rework } = reworkDays({ wrongTurn, checkpoint, length: LENGTH });
  const reached = seen >= shared;
  return <Lab caption="You would not know the day of a wrong turn in advance. Move it, and see which checkpoint copes with most of the days it could fall on. The days are invented.">
    <PlotStage formula="Ten days of delegated work" status={rework ? `${days(rework)} to redo` : 'seen at once'} tone={reached ? 'danger' : 'primary'}><Drawing height={224} maxWidth={620} label={`A wrong turn on day ${wrongTurn} is seen on day ${seen}. ${days(rework)} must be redone. ${reached ? 'The archive already uses the new format.' : 'Nobody else depends on it yet.'}`}>{width => { const x = d => 20 + d * (width - 40) / LENGTH; return <>
      {Array.from({ length: LENGTH }, (_, k) => { const bad = k >= wrongTurn && k < seen; const done = k < seen; return <rect key={k} x={x(k) + 2} y="66" width={x(1) - x(0) - 4} height="44" rx="3" fill={bad ? tone.bad : tone.good} fillOpacity={done ? 0.35 : 0} stroke={bad ? tone.bad : done ? tone.good : tone.frame} strokeWidth="1.7" strokeDasharray={done ? undefined : '4 3'} />; })}
      <path d={`M${x(checkpoint)} 38V120`} stroke={tone.lead} strokeWidth="4" /><Mark x={within(x(checkpoint), 40, width - 40)} y={28} color={tone.lead}>checkpoint</Mark><path d={`M${x(shared)} 60V116M${x(shared)} 140V152`} stroke={tone.archive} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={within(x(shared), 74, width - 74)} y={168} color={tone.archive}>the archive starts</Mark><Mark x={within(x(shared), 74, width - 74)} y={184} color={tone.archive}>to use it</Mark>
      {[0, 2, 4, 6, 8, 10].map(d => <Label key={d} x={x(d)} y={134} size={13} mono weight={500} tone={c.muted} halo={5}>{d}</Label>)}<Mark x={width / 2} y={212}>Days since Sol started</Mark></>; }}</Drawing><Key><Legend items={[['good work', tone.good], ['built on the wrong turn', tone.bad]]} /></Key></PlotStage>
    <ControlGroup title="When to look"><Slider name="Checkpoint after day" min={1} max={9} value={checkpoint} onChange={setCheckpoint} /><Slider name="Wrong turn after day" min={0} max={9} value={wrongTurn} onChange={setWrongTurn} /><Slider name="Archive starts to use it after day" min={2} max={10} value={shared} onChange={setShared} /></ControlGroup>
    <Metrics items={[['First seen after day', seen], ['Work to redo', days(rework)], ['Seen before others depend on it', reached ? 'No' : 'Yes']]} />
  </Lab>;
}

const faults = [['none', 'Nothing'], ['lost', 'N18 is lost'], ['swapped', 'N17 comes twice, N18 is lost'], ['unit', 'N17 has the wrong unit']];
const checks = [['count', 'Count'], ['ids', 'Match IDs'], ['fields', 'Match every field']];
export function MatchLab() {
  const [fault, setFault] = useState('swapped');
  const [check, setCheck] = useState('count');
  const { rows, received, passes, fooled } = compareReplay(fault, check);
  const same = row => rows.find(({ want }) => want.id === row.id)?.matches;
  return <Lab caption="Five invented readings stand in for the 200. Each check here compares what was expected with what the archive holds. A check can only report a fault that it looks at.">
    <PlotStage formula={`What does “${checks.find(([key]) => key === check)[1].toLowerCase()}” see?`} status={fooled ? 'passes, and it is wrong' : passes ? 'passes, and rightly' : 'fails: look closer'} tone={fooled ? 'danger' : passes ? 'primary' : 'warning'}><Drawing height={268} maxWidth={560} label={`Expected N15 to N19. Received ${received.map(({ id, value, unit }) => `${id} ${unit === '%' ? value + ' percent' : value / 100}`).join(', ')}. The check ${passes ? 'passes' : 'fails'}.`}>{width => { const w = Math.min(190, (width - 60) / 2); const right = width - 14 - w; const y = k => 36 + k * 36; const look = { ids: check !== 'count', fields: check === 'fields' }; const cell = (x, k, row, color, dash) => <g key={k}><rect x={x} y={y(k)} width={w} height="30" rx="3" fill={color} fillOpacity=".12" stroke={color} strokeWidth="1.6" strokeDasharray={dash} /><Label x={x + 10} y={y(k) + 20} anchor="start" size={14} mono tone={look.ids ? c.ink : c.muted} weight={look.ids ? 700 : 400}>{row.id}</Label><Label x={x + w - 10} y={y(k) + 20} anchor="end" size={14} mono tone={look.fields ? c.ink : c.muted} weight={look.fields ? 700 : 400}>{row.unit === '%' ? row.value + '%' : '0.' + row.value}</Label></g>; return <>
      <Mark x={14 + w / 2} y={24}>expected</Mark><Mark x={right + w / 2} y={24}>in the archive</Mark>{rows.map(({ want, found, matches }, k) => { const seenBad = check === 'fields' ? !matches : check === 'ids' ? found.length !== 1 : false; return <g key={want.id}>{cell(14, k, want, seenBad ? tone.bad : tone.record)}{look.ids && found.map((row, j) => { const to = received.indexOf(row); return <path key={j} d={`M${14 + w + 2} ${y(k) + 15}L${right - 2} ${y(to) + 15}`} stroke={seenBad ? tone.bad : tone.good} strokeWidth="2.4" strokeDasharray={seenBad ? '5 3' : undefined} />; })}</g>; })}{received.map((row, k) => cell(right, k, row, check === 'fields' && !same(row) ? tone.bad : tone.archive))}
      <Label x={14 + w / 2} y={238} size={16} mono tone={check === 'count' ? c.ink : c.muted}>{rows.length}</Label><Label x={right + w / 2} y={238} size={16} mono tone={check === 'count' ? c.ink : c.muted}>{received.length}</Label>{passes ? <Tick x={width / 2} y={234} size={10} /> : <Cross x={width / 2} y={234} size={9} />}<Mark x={width / 2} y={260} color={c.muted}>how many</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="Try to fool the check"><Select name="What went wrong" value={fault} options={faults} onChange={setFault} /><Segmented label="Check" value={check} options={checks} onChange={setCheck} /></ControlGroup>
    <Metrics items={[['The check', passes ? 'Passes' : 'Fails'], ['The archive', rows.every(({ matches }) => matches) ? 'Holds all five correctly' : 'Has a fault']]} />
  </Lab>;
}

export function ExceptionLab() {
  const [perMonth, setPerMonth] = useState(2);
  const [life, setLife] = useState(1);
  const [expires, setExpires] = useState(false);
  const never = openExceptions({ perMonth, life: null });
  const limited = openExceptions({ perMonth, life });
  const now = (expires ? limited : never).at(-1);
  return <Lab caption="The model grants the same number each month and closes every one on its date. Real teams close some late. A steady stream of the same request is also a reason to look at the rule itself.">
    <PlotStage formula="Exceptions that are still open" status={`${now} after a year`} tone={expires ? 'primary' : 'warning'}><Drawing height={262} maxWidth={620} label={`Exceptions granted each month: ${perMonth}. ${expires ? `Each ends after ${life} ${life === 1 ? 'month' : 'months'}` : 'None has an end date'}. Open after twelve months: ${now}.`}>{width => <FigurePlot x={48} y={38} w={width - 68} h={172} xDomain={[0, 12.5]} yDomain={[0, 50]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 12, 24, 36, 48]} xLabel="Months since the rule began" yLabel="Open exceptions">{(px, py) => <>{(expires ? limited : never).map((n, k) => k > 0 && <rect key={k} x={px(k) - (px(1) - px(0)) * 0.36} y={py(n)} width={(px(1) - px(0)) * 0.72} height={py(0) - py(n)} fill={expires ? tone.lead : tone.gap} fillOpacity=".4" stroke={expires ? tone.lead : tone.gap} strokeWidth="1.6" />)}{expires && <Curve points={never.map((n, k) => [k, n])} px={px} py={py} tone={tone.gap} dash="6 4" width={2.4} />}</>}</FigurePlot>}</Drawing><Key><Legend items={expires ? [['each one ends', tone.lead], ['with no end dates, dashed', tone.gap]] : [['no end dates', tone.gap]]} /></Key></PlotStage>
    <ControlGroup title="Granting exceptions"><Slider name="New exceptions each month" min={1} max={4} value={perMonth} onChange={setPerMonth} /><ChipToggle label="Every exception has an end date" checked={expires} onChange={setExpires} />{expires && <Slider name="Each one lasts" min={1} max={12} value={life} onChange={setLife} format={value => value + (value === 1 ? ' month' : ' months')} />}</ControlGroup>
    <Metrics items={[['Granted in the year', perMonth * 12], ['Still open', now], ['Closed', perMonth * 12 - now]]} />
  </Lab>;
}
