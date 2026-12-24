import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { chooseProvider, runners } from './models.js';

const maxCents = 6;

function RunnerDrawing({ candidates, chosen, needs }) {
  return <Drawing height={366} maxWidth={560} label={candidates.map(runner => `${runner.name}: ${faults(runner, needs).join(', ') || 'fits'}`).join('. ')}>
    {width => {
      const px = cents => 68 + cents * (width - 90) / maxCents;
      const budget = px(needs.remainingCents);
      return <>
        {candidates.map((runner, index) => {
          const y = 4 + index * 104;
          const used = runner === chosen;
          const dear = runner.cents > needs.remainingCents;
          const checks = [['running', 'down', runner.available, true], ['tool', 'no tool', runner.tools, needs.needsTools], ['local', 'not local', runner.local, needs.localOnly]];
          return <g key={runner.id}>
            <rect x="2" y={y} width={width - 4} height="96" rx="4" fill={used ? tone.proof : tone.code} fillOpacity={used ? 0.12 : 0.04} stroke={used ? tone.proof : c.line} strokeWidth={used ? 2.6 : 1.4} />
            <Label x={12} y={y + 19} anchor="start" size={13} weight={700}>{runner.name}, {runner.role}</Label>{used && <Label x={width - 12} y={y + 19} anchor="end" size={13} tone={tone.proof}>gets the task</Label>}
            {checks.map(([name, lack, has, needed], check) => {
              const x = 18 + check * (width - 24) / 3;
              return <g key={name}>{has ? needed ? <Tick x={x} y={y + 38} size={5} /> : <circle cx={x} cy={y + 38} r="4" fill={c.muted} /> : needed ? <Cross x={x} y={y + 38} size={5} /> : <circle cx={x} cy={y + 38} r="4" fill="none" stroke={c.muted} strokeWidth="1.6" />}
                <Label x={x + 11} y={y + 43} anchor="start" size={13} tone={needed && !has ? tone.stop : needed ? c.ink : c.muted}>{has ? name : lack}</Label></g>;
            })}
            <Label x={12} y={y + 73} anchor="start" size={13} tone={dear ? tone.stop : c.ink}>{plural(runner.cents, 'cent')}</Label>
            <rect x={px(0)} y={y + 60} width={px(runner.cents) - px(0)} height="18" rx="2" fill={dear ? tone.stop : tone.limit} fillOpacity=".35" stroke={dear ? tone.stop : tone.limit} />
            <path d={`M${budget} ${y + 54}v30`} stroke={c.ink} strokeWidth="2.6" />
          </g>;
        })}
        {Array.from({ length: maxCents + 1 }, (_, cents) => <Label key={cents} x={px(cents)} y={326} size={13} mono tone={c.muted}>{cents}</Label>)}
        <Label x={width / 2} y={348} size={13} tone={c.muted}>price in cents. Upright line: budget</Label>
      </>;
    }}
  </Drawing>;
}

function faults(runner, { needsTools, localOnly, remainingCents }) {
  return [!runner.available && 'is down', needsTools && !runner.tools && 'has no test tool', localOnly && !runner.local && 'is not local', runner.cents > remainingCents && 'costs too much'].filter(Boolean);
}

export default function RunnerLab() {
  const [available, setAvailable] = useState(true);
  const [localOnly, setLocal] = useState(false);
  const [needsTools, setTools] = useState(true);
  const [remainingCents, setCents] = useState(5);
  const needs = { needsTools, localOnly, remainingCents };
  const candidates = runners.map(runner => ({ ...runner, available: runner.id !== 'local' || available }));
  const chosen = chooseProvider(candidates, needs);
  const passed = candidates.slice(0, chosen ? candidates.indexOf(chosen) : candidates.length);
  const reasons = passed.map(runner => `${runner.name} ${faults(runner, needs).join(' and ')}.`).join(' ');
  return <Bench>
    <PlotStage formula="the first runner that fits gets the task" status={chosen ? chosen.name : 'Task is held'} tone={chosen ? 'success' : 'danger'}>
      <RunnerDrawing candidates={candidates} chosen={chosen} needs={needs} />
    </PlotStage>
    <ControlGroup title="The task and the runners">
      <ChipToggle label="Runner L available" checked={available} onChange={setAvailable} />
      <ChipToggle label="Local processing required" checked={localOnly} onChange={setLocal} />
      <ChipToggle label="Test tool needed" checked={needsTools} onChange={setTools} />
      <Slider name="Budget" min={0} max={maxCents} value={remainingCents} format={value => value + ' cents'} onChange={setCents} />
    </ControlGroup>
    <Result items={[['Next request', chosen?.name ?? 'Hold the task'], ['Price', chosen ? plural(chosen.cents, 'cent') : 'none']]}>
      {reasons} {chosen ? `${chosen.name} meets every condition.` : 'No runner fits, so the task waits with these reasons on record.'}
    </Result>
    <p className="lab-caption">A grey dot means that the task does not ask for this. The runners and prices are invented.</p>
  </Bench>;
}
