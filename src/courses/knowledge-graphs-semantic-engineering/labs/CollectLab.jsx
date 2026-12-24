import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Graph, Head, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { collectEvidence } from './search-models.js';

const colour = { RequirementsV0: tone.need, RequirementsV1: tone.need, Guide4: tone.kind, Sim17: tone.sim, Report17: tone.test };
const short = { RequirementsV0: 'Req. V0', RequirementsV1: 'Req. V1' };

function CollectDrawing({ hops, room, evidence }) {
  return <Drawing height={432} maxWidth={560} label={`Handed over: ${evidence.handed.map(({ id }) => id).join(', ')}. Missing: ${evidence.missing.join(', ') || 'nothing'}.`}>
    {width => {
      const state = Object.fromEntries(evidence.passages.map(passage => [passage.id, passage.state]));
      const doc = (id, kind, x, y) => ({ kind, label: short[id] ?? id, icon: false, x, y, strong: state[id] === 'handed over', dash: state[id] === 'handed over' ? undefined : '4 3' });
      const middle = width / 2;
      const nodes = {
        need: { kind: 'requirement', label: 'R-17', x: middle, y: 22, strong: true }, v0: doc('RequirementsV0', 'source', 40, 78), v1: doc('RequirementsV1', 'source', 118, 78), pump: { kind: 'pump', label: 'Pump17', x: width - 54, y: 78 },
        guide: doc('Guide4', 'value', 40, 138), sim: doc('Sim17', 'sim', middle, 138), run: { kind: 'test', label: 'Test17', x: width - 54, y: 138 }, report: doc('Report17', 'report', width - 54, 198),
      };
      const link = (from, to, distance) => ({ from, to, ...(distance <= hops ? { tone: tone.test, width: 2.6 } : { tone: c.axis, width: 1.4, dash: '3 4' }) });
      return <>
        <Graph nodes={nodes} links={[link('need', 'v0', 1), link('need', 'v1', 1), link('need', 'pump', 1), link('pump', 'guide', 2), link('pump', 'sim', 2), link('pump', 'run', 2), link('run', 'report', 3)]} />
        {[['v0', 'old version'], ['sim', 'simulation']].map(([id, reason]) => evidence.passages.some(({ state: found }) => found === reason)
          && <Cross key={id} x={nodes[id].x} y={nodes[id].y + 24} size={5} />)}
        <Head x={4} y={238}>Handed to the answer step</Head>
        {Array.from({ length: room }, (_, index) => {
          const passage = evidence.handed[index];
          const y = 248 + index * 34;
          return <g key={index}><Cell x={4} y={y} w={width - 8} h={30} tone={passage ? colour[passage.id] : c.axis} dash={passage ? undefined : '4 3'} strong={passage?.needed} />
            <Label x={14} y={y + 20} anchor="start" size={13} halo="none" tone={passage ? c.ink : c.muted}>{passage ? passage.id : 'empty'}</Label>{passage && <Label x={width - 14} y={y + 20} anchor="end" size={13} weight={550} halo="none">{passage.says}</Label>}</g>;
        })}
      </>;
    }}
  </Drawing>;
}

function explain({ evidence, hops }) {
  const lost = evidence.passages.find(({ id }) => id === 'Report17').state;
  const old = evidence.outdated ? ' The old limit of 0.38 went along and could be quoted by mistake.' : '';
  if (evidence.missing.length === 2) return `Neither the current limit nor the measured result was handed over.${old}`;
  if (!evidence.missing.length) return `Both needed passages are here: at least 0.40, and measured 0.43.${old || ' The answer can say that the pump passed.'}`;
  return (lost === 'no room' ? 'Report17 was reached, but nearer passages took all the places.' : `Report17 is three hops away and the search stops after ${plural(hops, 'hop')}. There is no measured result, so the answer has to say so.`) + old;
}

export default function CollectLab() {
  const [hops, setHops] = useState(3);
  const [room, setRoom] = useState(3);
  const [currentOnly, setCurrentOnly] = useState(false);
  const [skipSimulations, setSkipSimulations] = useState(false);
  const evidence = collectEvidence({ hops, room, currentOnly, skipSimulations });
  const ready = !evidence.missing.length;
  return <Bench>
    <PlotStage formula="Did Pump17 meet R-17?" status={ready ? evidence.outdated ? 'enough, with an old limit' : 'enough to answer' : 'not enough'} tone={ready ? evidence.outdated ? 'primary' : 'success' : 'danger'}>
      <CollectDrawing hops={hops} room={room} evidence={evidence} />
    </PlotStage>
    <ControlGroup title="Limits of the search">
      <Slider name="Hops from R-17" min={1} max={3} value={hops} onChange={setHops} />
      <Slider name="Room for passages" min={1} max={5} value={room} onChange={setRoom} />
      <ChipToggle label="Current versions only" checked={currentOnly} onChange={setCurrentOnly} />
      <ChipToggle label="Leave out simulations" checked={skipSimulations} onChange={setSkipSimulations} />
    </ControlGroup>
    <Result items={[['Passages handed over', evidence.handed.length], ['Needed passages', `${2 - evidence.missing.length} of 2`]]}>{explain({ evidence, hops })}</Result>
  </Bench>;
}
