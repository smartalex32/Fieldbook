import React from 'react';
import { ControlGroup, LabInstrument, PlaybackBar, PlotStage, usePlayhead } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Axis, Note, tone } from '../figures/parts.jsx';
import { Select, useSettings } from './controls.jsx';
import { baseRecord, mergeStrategies, partitionScript, reconcile, replicaAt } from './models.js';

const reconnect = 120;
const clockText = minute => `${String(8 + Math.floor(minute / 60)).padStart(2, '0')}:${String(Math.floor(minute % 60)).padStart(2, '0')}`;
const flagNames = { icing: 'icing', 'sensor-cleaned': 'cleaned', 'turbidity-spike': 'spike' };
const thousands = value => value.toLocaleString('en-GB');
const sideTone = { gateway: tone.observation, cloud: tone.compute };

/** The record of one copy: offset, number of readings and flags. `lost` values are dashed. Entries that do not fit go to a second row. */
function RecordCard({ x, y, w, h = 166, title, color, offsets, counts, flags, strong = false }) {
  const place = entries => {
    let left = 0;
    let row = 0;
    return entries.map(entry => {
      const wide = entry.text.length * 7.4 + 8;
      if (left > 0 && left + wide > w - 14) { left = 0; row += 1; }
      const placed = { ...entry, wide, left: x + 10 + left, down: row * 26 };
      left += wide + 8;
      return placed;
    });
  };
  const line = (at, name, entries) => <g>
    <Note x={x + 10} y={at} anchor="start" weight={500} tone={c.muted}>{name}</Note>
    {place(entries).map(({ text, lost, held, wide, left, down }, index) => <g key={text + index}><rect x={left} y={at + 6 + down} width={wide} height="21" rx="3" fill={lost ? tone.fault : held ? tone.wait : color} fillOpacity=".16" stroke={lost ? tone.fault : held ? tone.wait : color} strokeWidth="1.3" strokeDasharray={lost || held ? '3 2' : undefined} />
        <Note x={left + wide / 2} y={at + 21 + down} halo="none" tone={lost ? tone.fault : c.ink}>{text}</Note></g>)}
  </g>;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={c.plot} stroke={color} strokeWidth={strong ? 2.6 : 1.6} /><Label x={x + 10} y={y + 20} anchor="start">{title}</Label>
    {line(y + 40, 'offset', offsets)}{line(y + 82, 'readings', counts)}{line(y + 124, 'flags', flags.length ? flags : [{ text: 'none' }])}
  </g>;
}

const cardOf = state => ({ offsets: [{ text: `${state.offset > 0 ? '+' : ''}${state.offset} mm` }], counts: [{ text: thousands(baseRecord.count + state.count) }], flags: [...state.flags].sort().map(flag => ({ text: flagNames[flag] })) });

function mergedCard({ merged, gateway, cloud, lostFlags, countError }) {
  const held = values => values.map(text => ({ text, held: true }));
  if (merged.held) return { offsets: held(['+12 mm', '+9 mm']), counts: held(['+360', '+40']), flags: held(['icing?', 'cleaned?', 'spike?']) };
  const offsets = [gateway.offset, cloud.offset].map(value => ({ text: `+${value} mm`, lost: !merged.offsetSiblings && value !== merged.offset, held: Boolean(merged.offsetSiblings) && value !== merged.offset }));
  return { offsets, counts: [{ text: thousands(merged.count) }, ...(countError ? [{ text: `${thousands(-countError)} lost`, lost: true }] : [])], flags: [...merged.flags.map(flag => ({ text: flagNames[flag] })), ...lostFlags.map(flag => ({ text: flagNames[flag], lost: true }))] };
}

/** Extra height for three flags in a half-width card: two more rows on a small phone, one on a larger one. */
const flagRoom = width => width < 300 ? 52 : width < 520 ? 26 : 0;

function EditDrawing({ now, skew, result, showMerge }) {
  const range = skew === null ? [0, 130] : [-60, 160];
  const linked = now >= reconnect;
  const merged = mergedCard(result);
  return <Drawing height={width => 152 + 178 + (showMerge ? (width < 520 ? 180 : 0) : flagRoom(width))} maxWidth={720}
    label={`At ${clockText(now)} the two copies are ${linked ? 'joined' : 'apart'}. ${partitionScript.filter(edit => edit.minute <= now).map(edit => edit.label).join('. ')}`}>
    {width => {
      const x = minute => 78 + (minute - range[0]) * (width - 96) / (range[1] - range[0]);
      const lane = { gateway: 40, cloud: 92 };
      const three = showMerge && width >= 520;
      const cardWidth = three ? (width - 28 - 20) / 3 : (width - 28 - 10) / 2;
      const cardHeight = 166 + (showMerge ? 0 : flagRoom(width));
      const cards = ['gateway', 'cloud'].map(side => linked && !showMerge ? { offsets: merged.offsets.filter(entry => !entry.held), counts: merged.counts, flags: merged.flags } : cardOf(replicaAt(side, now)));
      return <>
        <Note x={14} y={16} anchor="start">Edits, by the time they were made</Note>
        <Note x={14} y={45} anchor="start">Gateway</Note><Note x={14} y={97} anchor="start">Cloud</Note>
        <path d={`M${x(range[0])} 40H${x(range[1])}M${x(range[0])} 92H${x(range[1])}`} stroke={c.axis} strokeWidth="1.8" />
        <rect x={x(0)} y="56" width={x(reconnect) - x(0)} height="20" fill={tone.fault} fillOpacity=".12" /><Note x={x(60)} y={71} tone={tone.fault} halo="none">link down</Note>
        <path d={`M${x(reconnect)} 40V92`} stroke={linked ? tone.decision : tone.idle} strokeWidth={linked ? 3 : 1.6} strokeDasharray={linked ? undefined : '3 3'} />
        {partitionScript.map((edit, index) => {
          const made = edit.minute <= now;
          const y = lane[edit.replica];
          const moved = skew && edit.replica === 'gateway';
          return <g key={index}>
            {moved ? <><path d={`M${x(edit.minute)} ${y}Q${x(edit.minute + skew / 2)} ${y - 26} ${x(edit.minute + skew)} ${y}`} fill="none" stroke={tone.fault} strokeWidth="1.3" strokeDasharray="3 3" /><circle cx={x(edit.minute + skew)} cy={y} r="5" fill={c.plot} stroke={tone.fault} strokeWidth="2.2" /></> : null}
            <circle cx={x(edit.minute)} cy={y} r="5.5" fill={made ? sideTone[edit.replica] : c.plot} stroke={made ? sideTone[edit.replica] : tone.idle} strokeWidth="2" />
          </g>;
        })}
        {!showMerge && <path d={`M${x(now)} 26V106`} stroke={c.ink} strokeWidth="2" />}
        <Axis x={x} y={108} ticks={skew === null ? [0, 60, 120] : [-60, 0, 60, 120]} from={range[0]} to={range[1]} format={clockText} />
        <RecordCard x={14} y={148} w={cardWidth} h={cardHeight} title="Gateway copy" color={linked && !showMerge ? tone.decision : sideTone.gateway} {...cards[0]} /><RecordCard x={24 + cardWidth} y={148} w={cardWidth} h={cardHeight} title="Cloud copy" color={linked && !showMerge ? tone.decision : sideTone.cloud} {...cards[1]} />
        {showMerge && <RecordCard x={three ? 34 + 2 * cardWidth : 14} y={three ? 148 : 328} w={three ? cardWidth : width - 28} title="After the merge" color={result.merged.held ? tone.wait : tone.decision} strong {...merged} />}
      </>;
    }}
  </Drawing>;
}

/** Before the merge rules are taught, the learner only moves through time and both copies keep everything. */
function TwoCopies() {
  const clock = usePlayhead({ duration: 130, rate: 14, step: 10, initial: 70 });
  const now = Math.round(clock.time);
  const linked = now >= reconnect;
  const unseen = side => partitionScript.filter(edit => edit.replica === side && edit.minute <= now).length;
  return <>
    <PlotStage formula="one record, two copies" status={linked ? 'Both agree' : 'They differ'} tone={linked ? 'success' : 'danger'}>
      <EditDrawing now={now} skew={null} result={reconcile({ strategy: 'crdt' })} showMerge={false} />
    </PlotStage>
    <Legend items={[['Edit on the ridge', sideTone.gateway, 'dot'], ['Edit in the cloud', sideTone.cloud, 'dot'], ['Not yet made', tone.idle, 'dot'], ...(linked ? [['Same record', tone.decision, 'band']] : [])]} />
    <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next step" readout={`Time ${clockText(now)}`} />
    <div aria-live={clock.playing ? 'off' : 'polite'}>
      <p className="edge-event">{linked ? 'All edits have crossed the link, and both copies have applied the same rules. They show the same record.' : unseen('gateway') + unseen('cloud') === 0 ? 'The link has just failed. Both copies are still the same.' : 'Each person sees their own edits at once. Neither sees the edits of the other.'}</p>
      <Metrics items={[['Ridge edits the cloud lacks', linked ? 0 : unseen('gateway')], ['Cloud edits the ridge lacks', linked ? 0 : unseen('cloud')], ['Age of the other side’s view', linked ? 'up to date' : `${now} min`]]} />
    </div>
    <p className="lab-caption">The rule used here keeps both sides’ readings and flags. For the offset, it uses the measured value. Other rules lose something, as the next lesson shows.</p>
  </>;
}

const verdict = {
  'record-lww': result => `The ${result.merged.winner} copy has the later stamp and replaces the other one completely.`,
  'field-lww': () => 'Each field goes to the later stamp. The edits of the other side to that field are gone.',
  'version-vector': () => 'Both sides changed every field without seeing the other. The system keeps all values and waits for a person.',
  crdt: () => 'All readings and flags are kept. The measured offset is used, and the estimate stays as evidence.',
};

function MergeRules(options) {
  const [settings, set] = useSettings({ strategy: 'crdt', skewMinutes: 0 }, options);
  const usesClock = settings.strategy.endsWith('lww');
  const result = reconcile({ strategy: settings.strategy, skewMinutes: usesClock ? settings.skewMinutes : 0 });
  const lostOffset = usesClock ? 1 : 0;
  return <>
    <PlotStage formula="two copies meet at 10:00" status={result.merged.held ? 'Waits for review' : usesClock ? 'Something is lost' : 'Nothing is lost'} tone={result.merged.held ? 'warning' : usesClock ? 'danger' : 'success'}>
      <EditDrawing now={125} skew={usesClock ? settings.skewMinutes : null} result={result} showMerge />
    </PlotStage>
    <Legend items={[['Gateway', sideTone.gateway, 'dot'], ['Cloud', sideTone.cloud, 'dot'], ['Merged', tone.decision, 'band'], ...(usesClock ? [['Lost', tone.fault, 'dashed']] : [['Kept for review', tone.wait, 'dashed']])]} />
    <ControlGroup title="Merge rule">
      <Select name="Rule" options={mergeStrategies} value={settings.strategy} onChange={value => set('strategy', value)} />
      {usesClock && <Slider name="Gateway clock is wrong by" min={-60} max={60} step={5} value={settings.skewMinutes} format={value => `${value > 0 ? '+' : ''}${value} min`.replace('-', '−')} onChange={value => set('skewMinutes', value)} />}
    </ControlGroup>
    <div aria-live="polite">
      <p className="edge-event">{verdict[settings.strategy](result)}</p>
      <Metrics items={result.merged.held ? [['Fields to decide', result.conflicts.length], ['Readings', 'not merged yet']] : [['Readings lost', -result.countError], ['Flags lost', result.lostFlags.length], ['Offset values lost', lostOffset]]} />
    </div>
    <Ledger label="Read every edit" columns={['Time', 'Side', 'Edit']} rows={partitionScript.map(edit => [clockText(edit.minute), edit.replica === 'gateway' ? 'Gateway' : 'Cloud', edit.label])} />
    <p className="lab-caption">{usesClock ? 'A ring marks the time that a wrong gateway clock writes on an edit. If both stamps are equal, the gateway wins.' : 'This rule does not use the clocks, so a wrong clock cannot change the result.'}</p>
  </>;
}

export default function ReconciliationLab({ view = 'rules', ...options }) {
  return <LabInstrument className="system-lab edge-lab">{view === 'copies' ? <TwoCopies /> : <MergeRules {...options} />}</LabInstrument>;
}
