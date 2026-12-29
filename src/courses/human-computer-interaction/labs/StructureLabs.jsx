import React, { useRef, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { StateMark, stateTone, tone } from '../parts.jsx';
import { Actions, Bench, Result } from './bench.jsx';
import { cardStyles, freshness, menuLines, navTrees, stationRows, strongestItems } from './models.js';

const answers = {
  report: 'North 07 last reported at 09:01 UTC. You found it.',
  handoff: 'The previous shift reported unsteady feeds. That is not the report time.',
  trend: 'This is the wind trend for the past hour. That is not the report time.',
};

function MenuDrawing({ lines }) {
  return <Drawing height={5 * 42 + 12} maxWidth={520} label={'Menu tree. Open path: ' + (lines.filter(line => line.open).map(line => line.label).join(', ') || 'none')}>
    {width => lines.map(({ label, depth, open, current, destination }, index) => {
      const x = 14 + depth * 34;
      const y = 10 + index * 42;
      const colour = !open ? tone.screen : destination === 'report' ? tone.good : destination ? tone.stop : tone.person;
      return <g key={label}>
        {depth > 0 && <path d={`M${x - 20} ${y - 8}V${y + 16}H${x - 4}`} fill="none" stroke={tone.person} strokeWidth="2" />}
        <rect x={x} y={y} width={Math.min(210, width - x - 8)} height="32" rx="5" fill={colour} fillOpacity={open ? 0.24 : 0.08} stroke={colour} strokeWidth={current ? 2.6 : 1.4} />
        <Label x={x + 12} y={y + 21} anchor="start" size={13} halo="none">{label}</Label>
        {destination && <circle cx={x + Math.min(210, width - x - 8) - 16} cy={y + 16} r="5" fill={colour} />}
      </g>;
    })}
  </Drawing>;
}

export function NavigationLab() {
  const location = useRef(null);
  const [variant, setVariant] = useState('system');
  const [path, setPath] = useState([]);
  const [selections, setSelections] = useState([]);
  const [backs, setBacks] = useState(0);
  const current = path.at(-1) ?? navTrees[variant];
  function chooseTree(value) {
    setVariant(value);
    setPath([]);
    setSelections([]);
    setBacks(0);
  }
  return <Bench caption="A dot marks the end of a branch. Both trees hold the same three pages.">
    <PlotStage formula="When did North 07 last report?" status={current.destination === 'report' ? 'Found' : current.destination ? 'Wrong page' : 'Searching'}
      tone={current.destination === 'report' ? 'success' : current.destination ? 'danger' : 'primary'}>
      <MenuDrawing lines={menuLines(navTrees[variant], path)} />
    </PlotStage>
    <p ref={location} tabIndex={-1}>{path.length ? 'You are in ' + path.map(node => node.label).join(' / ') + '.' : 'You are at the top of the menu.'}</p>
    <Actions>
      {(current.children ?? []).map(node => <button type="button" className="button button-primary" key={node.label} onClick={() => {
        setPath([...path, node]);
        setSelections([...selections, node.label]);
        location.current.focus();
      }}>{node.label}</button>)}
      {path.length > 0 && <button type="button" className="button" onClick={() => {
        setPath(path.slice(0, -1));
        setBacks(backs + 1);
        location.current.focus();
      }}>One level up</button>}
    </Actions>
    <ControlGroup title="Words in the menu">
      <Segmented label="Menu tree" value={variant} onChange={chooseTree} options={Object.entries(navTrees).map(([key, value]) => [key, value.label])} />
    </ControlGroup>
    <Result items={[['First choice', selections[0] ?? 'none yet'], ['Selections', selections.length], ['Steps back', backs]]}>
      {answers[current.destination] ?? (path.length ? 'Does this label still sound like the answer? If not, go one level up.' : 'Choose the entry that sounds closest to the question.')}
    </Result>
  </Bench>;
}

const looks = [['plain', 'Equal weight'], ['structured', 'Task first'], ['shouting', 'All loud']];
// Without a shared edge each card places its age where it happens to fit.
const loose = [0.5, 0.05, 0.32];

function CardsDrawing({ look, aligned }) {
  const style = cardStyles[look];
  const weight = part => style.strong.includes(part) ? 700 : 500;
  return <Drawing height={3 * 104 + 6} maxWidth={520} label={`Three station cards, ${looks.find(([id]) => id === look)[1].toLowerCase()}, with the ages ${aligned ? 'in one column' : 'in different places'}.`}>
    {width => stationRows.slice(0, 3).map((row, index) => {
      const y = 6 + index * 104;
      const state = freshness(row.age);
      const ink = part => style.loud.includes(part) && (look === 'shouting' || state !== 'Current') ? look === 'shouting' ? [stateTone[state], tone.screen, tone.data, tone.person][['status', 'name', 'age', 'source'].indexOf(part)] : stateTone[state] : c.ink;
      const quiet = look === 'structured' && state === 'Current';
      return <g key={row.id}>
        <rect x="4" y={y} width={width - 8} height="96" rx="7" fill={c.surface} stroke={c.axis} strokeWidth="1.3" />
        <Label x={16} y={y + 25} anchor="start" size={style.name} weight={weight('name')} tone={ink('name')} halo="none">{row.id}</Label>
        <StateMark x={width - (quiet || look === 'plain' ? 80 : 98)} y={y + 21} state={state} size={quiet || look === 'plain' ? 5 : 8} />
        <Label x={width - 16} y={y + 26} anchor="end" size={quiet ? 13 : style.status} weight={quiet ? 500 : 700} tone={quiet ? c.ink : ink('status')} halo="none">{state}</Label>
        <Label x={aligned ? width - 16 : 16 + loose[index] * (width - 110)} y={y + 54} anchor={aligned ? 'end' : 'start'} size={style.age} weight={weight('age')} tone={ink('age')} halo="none" mono={aligned}>{row.age} s old</Label>
        <Label x={16} y={y + 82} anchor="start" size={style.source} weight={weight('source')} tone={look === 'structured' ? c.muted : ink('source')} halo="none">{row.time} UTC · {row.channel}</Label>
      </g>;
    })}
  </Drawing>;
}

export function HierarchyLab() {
  const [look, setLook] = useState('plain');
  const [aligned, setAligned] = useState(false);
  const cards = stationRows.slice(0, 3);
  const strongest = strongestItems(look, cards.map(row => row.age));
  return <Bench caption="Each card shows four pieces of text: name, status, age and source. The words are the same in every style.">
    <PlotStage formula="which station needs help?" status={strongest === 1 ? '1 thing stands out' : strongest + ' things compete'} tone={strongest === 1 ? 'success' : 'signal'}>
      <CardsDrawing look={look} aligned={aligned} />
    </PlotStage>
    <ControlGroup title="Style of the cards">
      <Segmented label="Card hierarchy" value={look} onChange={setLook} options={looks} />
      <ChipToggle label="Ages in one column" checked={aligned} onChange={setAligned} />
    </ControlGroup>
    <Result items={[['Pieces of text', cards.length * 4], ['With the strongest look', strongest]]}>
      {look === 'plain' ? 'Everything has the same size and weight, so you read card by card until you meet the word Stale.'
        : look === 'structured' ? 'Only the stale status is large and coloured. The other cards stay quiet but keep the same facts.'
          : 'Size and colour are used everywhere, so they no longer point to anything.'}
      {aligned ? ' The ages share one edge, so 180, 120 and 40 can be compared at a glance.' : ''}
    </Result>
  </Bench>;
}
