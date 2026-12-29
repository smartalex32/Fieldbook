import React, { useMemo, useState } from 'react';
import { c, Label, Mark, Note, Path, Slot, tone } from '../figures/parts.jsx';
import { column, sourceText, titled } from './drawings.jsx';
import { ChipToggle, CompilerLab, Segmented, Select, Slider } from './LabParts.jsx';
import { alertRule, compareEngines, faultPrograms, faults } from './models.js';

const truth = value => value ? 'yes' : 'no';

/** The rule as a tree with the answer in every part, and the time the condition has held. */
const alertPicture = (cpu, minutes, maintenance) => w => {
  const { hot, notMaintenance, condition, longEnough, alarm } = alertRule(cpu, minutes, maintenance);
  const [left, middle, right] = [w * 0.26, w * 0.5, w * 0.74];
  const part = (x, y, width, text, yes) => <g><Slot x={x - width / 2} y={y} w={width} h={30} tone={yes ? tone.good : tone.rest} strong={yes} dash={!yes} mono={false}>{text}</Slot><Mark x={x} y={y + 46}>{truth(yes)}</Mark></g>;
  const line = (x1, y1, x2, y2, yes) => <Path points={[[x1, y1], [x2, y2]]} color={yes ? tone.good : tone.rest} dash={yes ? undefined : '4 3'} />;
  const bar = 24;
  const long = w - bar * 2;
  return { h: 316, el: <>
    {part(left, 8, 104, `cpu ${cpu} > 90`, hot)}{part(right, 8, 118, 'not maintenance', notMaintenance)}
    {line(left, 58, middle - 14, 84, hot)}{line(right, 58, middle + 14, 84, notMaintenance)}
    {part(middle, 86, 60, 'and', condition)}
    <Mark x={bar} y={164} anchor="start">held for</Mark>
    <rect x={bar} y="172" width={long} height="24" rx="3" fill={c.plot} stroke={c.axis} strokeWidth="1.5" />
    {condition && minutes > 0 && <rect x={bar} y="172" width={long * minutes / 10} height="24" rx="3" fill={longEnough ? tone.good : tone.a} fillOpacity=".4" stroke={longEnough ? tone.good : tone.a} strokeWidth="1.6" />}
    <path d={`M${bar + long / 2} 166V202`} stroke={tone.hold} strokeWidth="3" /><Label x={bar + long / 2} y={218} size={13} tone={tone.hold}>5 minutes</Label>
    <Label x={bar} y={218} size={13} weight={500} mono tone={c.muted}>0</Label><Label x={w - bar} y={218} size={13} weight={500} mono tone={c.muted}>10</Label>
    <Path points={[[middle, 226], [middle, 256]]} color={alarm ? tone.bad : tone.rest} dash={alarm ? undefined : '4 3'} />
    <Slot x={middle - 60} y={258} w={120} h={36} tone={alarm ? tone.bad : tone.rest} strong={alarm} dash={!alarm} mono={false}>{alarm ? 'ALARM' : 'no alarm'}</Slot>
  </> };
};
export function AlertLab({ initialCpu = 95, initialMinutes = 3, initialMaintenance = false }) {
  const [cpu, setCpu] = useState(initialCpu);
  const [minutes, setMinutes] = useState(initialMinutes);
  const [maintenance, setMaintenance] = useState(initialMaintenance);
  const { hot, condition, alarm } = alertRule(cpu, minutes, maintenance);
  const why = alarm ? `The condition has held for ${minutes} minutes, so the alarm sounds.` : !hot ? `${cpu} is not above 90, so the time does not count.` : maintenance ? 'Maintenance is on, so the time does not count.' : `The condition holds, but only for ${minutes} of the 5 minutes.`;
  return <CompilerLab title="alert cpu > 90 and not maintenance for 5m" status={alarm ? 'alarm' : 'quiet'} tone={alarm ? 'rose' : 'primary'}
    label={`The rule as a tree. cpu above 90: ${truth(hot)}. Not in maintenance: ${truth(!maintenance)}. Both: ${truth(condition)}. Time ${minutes} of 5 minutes. ${alarm ? 'Alarm.' : 'No alarm.'}`}
    picture={column([alertPicture(cpu, minutes, maintenance)])} said={why}
    legend={[['True', tone.good], ['False', tone.rest, 'dashed'], ...(condition && minutes > 0 && !alarm ? [['Held, not yet long enough', tone.a]] : []), ['Time needed', tone.hold, 'line']]}
    caption="The bar stays empty while the condition is false. This small rule language is invented for the lesson.">
    <Slider name="cpu" min={80} max={100} value={cpu} onChange={setCpu} format={value => `${value} %`} />
    <Slider name="Time so far" min={0} max={10} value={minutes} onChange={setMinutes} format={value => `${value} min`} />
    <ChipToggle label="Maintenance" checked={maintenance} onChange={setMaintenance} />
  </CompilerLab>;
}

const languages = ['A', 'B', 'C', 'D', 'E'];
const machines = ['x86', 'Arm', 'Wasm', 'RISC-V', 'GPU'];
const partsPicture = (fronts, backs, shared) => w => {
  const rows = Math.max(fronts, backs);
  const h = rows * 44 + 8;
  const y = (k, count) => h / 2 + (k - (count - 1) / 2) * 44;
  const [left, right] = [8 + 44, w - 8 - 64];
  const middle = w / 2;
  const line = (key, x1, y1, x2, y2) => <Path key={key} points={[[x1, y1], [x2, y2]]} color={tone.good} />;
  return { h: h + 24, el: <>
    <Note x={6} y={14} anchor="start">languages</Note><Note x={w - 6} y={14} anchor="end">machines</Note>
    <g transform="translate(0 22)">
      {shared ? <>
        {languages.slice(0, fronts).map((_, k) => line(`f${k}`, left + 2, y(k, fronts), middle - 34, h / 2 + (y(k, fronts) - h / 2) * 0.25))}
        {machines.slice(0, backs).map((_, k) => line(`b${k}`, middle + 34, h / 2 + (y(k, backs) - h / 2) * 0.25, right - 2, y(k, backs)))}
        <Slot x={middle - 34} y={h / 2 - 26} w={68} h={52} tone={tone.b} strong mono={false}>shared</Slot>
      </> : languages.slice(0, fronts).flatMap((_, k) => machines.slice(0, backs).map((__, m) => line(`${k}${m}`, left + 2, y(k, fronts), right - 2, y(m, backs))))}
      {languages.slice(0, fronts).map((name, k) => <Slot key={name} x={8} y={y(k, fronts) - 16} w={44} h={32} tone={tone.a} mono={false}>{name}</Slot>)}
      {machines.slice(0, backs).map((name, k) => <Slot key={name} x={right} y={y(k, backs) - 16} w={64} h={32} tone={tone.a} mono={false}>{name}</Slot>)}
    </g>
  </> };
};
export function PartsLab({ initialFronts = 1, initialBacks = 4, initialShared = true }) {
  const [fronts, setFronts] = useState(initialFronts);
  const [backs, setBacks] = useState(initialBacks);
  const [shared, setShared] = useState(initialShared);
  const [sum, product] = [fronts + backs, fronts * backs];
  const count = shared ? sum : product;
  return <CompilerLab inset={0.04} title={shared ? `${fronts} + ${backs} = ${sum}` : `${fronts} × ${backs} = ${product}`} status={`${count} translator${count === 1 ? '' : 's'}`}
    label={`${fronts} ${fronts === 1 ? 'language' : 'languages'} and ${backs} ${backs === 1 ? 'machine' : 'machines'} ${shared ? 'joined through one shared form' : 'joined directly'}. ${count} translator${count === 1 ? '' : 's'}.`}
    picture={column([partsPicture(fronts, backs, shared)])}
    said={sum < product ? `The shared form saves ${product - sum} translator${product - sum === 1 ? '' : 's'}.` : sum === product ? 'Both ways need the same number of translators.' : `Here the shared form costs ${sum - product} translator${sum - product === 1 ? '' : 's'} more.`}
    legend={[['One translator', tone.good, 'line'], ...(shared ? [['Shared form', tone.b]] : [])]} metrics={[['With a shared form', sum], ['Without', product]]}
    caption="Languages A to E are examples. A new language needs one line with the shared form, and one line for every machine without it.">
    <Slider name="Languages" min={1} max={5} value={fronts} onChange={setFronts} format={String} />
    <Slider name="Machines" min={1} max={5} value={backs} onChange={setBacks} format={String} />
    <ChipToggle label="Use a shared form" checked={shared} onChange={setShared} />
  </CompilerLab>;
}

const tested = [-3, -2, -1, 0, 1, 2, 3];
const comparison = results => w => {
  const cell = (w - 12) / results.length;
  const row = (y, name, key) => <g><Mark x={6} y={y} anchor="start">{name}</Mark>{results.map((result, k) => <Slot key={result.n} x={7 + k * cell} y={y + 8} w={cell - 3} h={30} tone={key === 'n' ? tone.a : result.same ? tone.good : tone.bad} strong={!result.same && key !== 'n'} mono={false}>{String(result[key]).replace('-', '−')}</Slot>)}</g>;
  return { h: 206, el: <>{row(13, 'input n', 'n')}{row(75, 'interpreter', 'expected')}{row(137, 'engine with the fault', 'found')}
    {results.map(({ n, same }, k) => !same && <g key={n}><path d={`M${7 + (k + 0.5) * cell - 1.5} 178v12`} stroke={tone.bad} strokeWidth="2.4" /><Mark x={7 + (k + 0.5) * cell - 1.5} y={203} color={tone.bad}>≠</Mark></g>)}</> };
};
export function DifferentialLab({ initialProgram = 'divide', initialFault = 'drop-division' }) {
  const [program, setProgram] = useState(initialProgram);
  const [fault, setFault] = useState(initialFault);
  const results = useMemo(() => compareEngines(program, fault, tested), [program, fault]);
  const wrong = results.filter(({ same }) => !same).map(({ n }) => String(n).replace('-', '−'));
  return <CompilerLab title={faults[fault]} status={wrong.length ? `differs for ${wrong.length} of ${tested.length}` : 'no difference seen'} tone={wrong.length ? 'rose' : 'primary'}
    label={`Results for inputs −3 to 3. ${wrong.length ? `The engines differ for n = ${wrong.join(', ')}.` : 'The engines agree on every input.'}`}
    picture={column([sourceText(faultPrograms[program].source), titled('same program, two engines', comparison(results))])}
    said={wrong.length ? `Found: the engines differ for n = ${wrong.join(', ')}.` : 'This program does not reveal the fault. The fault is still there.'}
    legend={[['Same result', tone.good], ['Different result', tone.bad]]}
    caption="A trap counts as a result. Both engines should trap for the same inputs.">
    <Select name="Test program" value={program} onChange={setProgram} options={Object.entries(faultPrograms).map(([id, { title }]) => [id, title])} />
    <Segmented label="Fault in the engine" value={fault} onChange={setFault} options={Object.entries(faults)} />
  </CompilerLab>;
}
