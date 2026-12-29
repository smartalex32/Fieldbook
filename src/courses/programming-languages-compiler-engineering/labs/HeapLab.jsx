import React, { useMemo, useState } from 'react';
import { copying, heapScenarios, markSweep, minorCollection, referenceCounting } from '../calx/heap.js';
import { tone } from '../figures/parts.jsx';
import { Heap } from '../figures/memory.jsx';
import { chips, column, titled } from './drawings.jsx';
import { ChipToggle, CompilerLab, Disclosure, Select, Table, useSteps } from './LabParts.jsx';

const collectors = [['mark-sweep', 'Mark-sweep'], ['refcount', 'Reference counting'], ['copying', 'Copying'], ['minor', 'Young objects only, with a write barrier'], ['minor-no-barrier', 'Young objects only, no write barrier']];
const stateNames = { white: 'not found', grey: 'found, not scanned', black: 'scanned', freed: 'freed', live: 'in use', held: 'still allocated', leaked: 'never freed', old: 'old, not scanned' };
const list = ids => ids.join(', ') || 'none';

/** Objects three to a row, with arrows for references. The cycle puts C above D and leaves E beside it. */
const places = { cycle: { A: [0, 0], B: [0, 1], C: [1, 0], D: [1, 1], E: [2, 0] } };
const heap = (id, { objects }, props) => w => {
  const ids = Object.keys(objects);
  const at = Object.fromEntries(ids.map((name, k) => {
    const [column, row] = places[id]?.[name] ?? [k % 3, Math.floor(k / 3)];
    return [name, [w * (column + 0.5) / 3, 58 + row * 88]];
  }));
  return { h: 82 + Math.floor((ids.length - 1) / 3) * 88, el: <Heap at={at} objects={objects} w={58} h={34} {...props} /> };
};

/** Steps of one collector, each with the state of every object. */
function collect(scenario, collector) {
  const ids = Object.keys(scenario.objects);
  const states = pick => Object.fromEntries(ids.map(id => [id, pick(id)]));
  if (collector === 'mark-sweep') {
    const result = markSweep(scenario);
    return result.steps.map((step, k, all) => ({ message: step.text, states: step.colour, metrics: [['Found, still to scan', list(step.worklist)], ['Freed', k === all.length - 1 ? `${result.reclaimed} words` : 'after the sweep'], ['Visits', step.markingWork]] }));
  }
  if (collector === 'refcount') {
    const result = referenceCounting(scenario);
    return result.steps.map((step, k, all) => ({ message: step.text, dropped: step.dropped, states: states(id => step.freed.includes(id) ? 'freed' : k === all.length - 1 && result.leaked.includes(id) ? 'leaked' : 'held'), text: id => `${id}: ${step.counts[id]}`, metrics: [['Freed so far', list(step.freed)], ['Never freed', k === all.length - 1 ? list(result.leaked) : 'known at the end']] }));
  }
  if (collector === 'copying') {
    const result = copying(scenario);
    return result.steps.map((step, k, all) => ({ message: step.text, states: states(id => step.toSpace.includes(id) ? step.toSpace.indexOf(id) < step.scan ? 'black' : 'grey' : k === all.length - 1 ? 'freed' : 'white'), copied: step.toSpace, scan: step.scan, metrics: [['Copied so far', list(step.toSpace)], ['Copied in all', `${result.copiedWords} words`]] }));
  }
  const { remembered, survivors, freed, scanned } = minorCollection(scenario, { rememberedSet: collector === 'minor' });
  const old = id => scenario.objects[id].old;
  return [
    { message: `Old objects are not scanned. ${collector === 'minor' ? `The write barrier has noted these old objects, which point to young ones: ${list(remembered)}.` : 'Nothing has noted which old objects point to young ones.'}`, states: states(id => old(id) ? 'old' : 'white'), metrics: [['Noted old objects', list(remembered)]] },
    { message: `Kept: ${list(survivors)}. Freed: ${list(freed)}.${ids.some(id => freed.includes(id) && ids.some(from => old(from) && scenario.objects[from].refs.includes(id))) ? ' An old object still points to one that was freed, so this is a mistake.' : ''}`, states: states(id => old(id) ? 'old' : freed.includes(id) ? 'freed' : 'live'), metrics: [['Kept', list(survivors)], ['Freed', list(freed)], ['Objects looked at', scanned]] },
  ];
}

export default function HeapLab({ initialScenario = 'list-and-garbage', initialCollector = 'mark-sweep', initialStep = 0 }) {
  const [scenarioId, setScenarioId] = useState(initialScenario);
  const [collector, setCollector] = useState(initialCollector);
  const { at, setIndex } = useSteps(initialStep);
  const [dropRoot, setDropRoot] = useState(false);
  const reset = change => value => { change(value); setIndex(0); };
  const dropping = dropRoot && collector === 'mark-sweep';
  const scenario = useMemo(() => dropping ? { ...heapScenarios[scenarioId], roots: [] } : heapScenarios[scenarioId], [scenarioId, dropping]);
  const steps = useMemo(() => collect(scenario, collector), [scenario, collector]);
  const ids = Object.keys(scenario.objects);
  const index = at(steps);
  const { states, text, dropped, copied, scan, metrics } = steps[index];
  const used = [...new Set(ids.map(id => states[id]))];
  const tones = { white: [tone.rest, 'dashed'], grey: [tone.hold], black: [tone.good], live: [tone.good], held: [tone.good], leaked: [tone.hold], freed: [tone.bad, 'dashed'], old: [tone.a] };
  return <CompilerLab title={scenario.title} status={collectors.find(([id]) => id === collector)[1].split(',')[0]}
    label={`${scenario.title}. ${ids.map(id => `${id} is ${stateNames[states[id]]}`).join(', ')}.`}
    picture={column([heap(scenarioId, scenario, { states, roots: dropped ? [] : scenario.roots, dead: ids.filter(id => states[id] === 'freed'), ...(text ? { text } : {}) }),
      ...(copied ? [titled('the other half, filled from the left', chips(copied.map((v, k) => ({ v, tone: k < scan ? tone.good : tone.hold, strong: true })), { empty: 'still empty' }))] : [])])}
    steps={steps} index={index} onStep={setIndex}
    legend={used.map(state => [collector === 'mark-sweep' && ['white', 'grey', 'black'].includes(state) ? `Called ${state}: ${stateNames[state]}` : stateNames[state][0].toUpperCase() + stateNames[state].slice(1), ...tones[state]])}
    metrics={metrics}
    details={<Disclosure summary="Open the list of objects">
      <Table caption="Objects" columns={['Object', 'Size (words)', 'Points to', 'Age', 'State']} rows={ids.map(id => [id, scenario.objects[id].size, scenario.objects[id].refs.join(', ') || '—', scenario.objects[id].old ? 'old' : 'young', stateNames[states[id]]])} />
    </Disclosure>}
    caption={collector === 'refcount' ? 'The number in each box counts the solid arrows that point to it, with the root as one more.' : 'An arrow is a reference. A root is a value that the program can reach directly.'}>
    <Select name="Heap" value={scenarioId} onChange={reset(setScenarioId)} options={Object.entries(heapScenarios).map(([id, { title }]) => [id, title])} />
    <Select name="Collector" value={collector} onChange={reset(setCollector)} options={collectors} />
    {collector === 'mark-sweep' && <ChipToggle label="Drop the root before marking" checked={dropRoot} onChange={reset(setDropRoot)} />}
  </CompilerLab>;
}
