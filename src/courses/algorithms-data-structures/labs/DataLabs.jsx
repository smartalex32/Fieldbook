import React, { useState } from 'react';
import { prefixTable, traceMatch } from './matching.js';
import { bloomPositions, bloomState, falseAlarms, idealFalseAlarms, sensorKeys } from './summaries.js';
import { Arrow, Brace, Mark, Note, Segmented, Slider, Slot, Slots, StepLab, tone, useSteps } from './StepLab.jsx';

const texts = { lesson: ['ABABABCABABC', 'ABABC'], stubborn: ['AAAAAAAAAAAB', 'AAAAB'], plain: ['CBDCABDBCABC', 'ABC'] };

export function MatchLab() {
  const [method, setMethod] = useState('kmp');
  const [sample, setSample] = useState('lesson');
  const { at, setIndex } = useSteps(5);
  const [text, pattern] = texts[sample];
  const steps = [{ start: 0, at: -1, compared: 0, found: [], message: 'The pattern lies under the start of the text. No letters have been compared.' }, ...traceMatch(text, pattern, method)];
  const index = at(steps);
  const { start, at: place, same, compared, found } = steps[index];
  const table = prefixTable(pattern);
  const keep = method === 'kmp' && place > 0 && !same ? table[place - 1] : 0;
  return <StepLab title={method === 'kmp' ? 'Keep what still matches' : 'Start again at the next place'} status={`${compared} ${compared === 1 ? 'comparison' : 'comparisons'}`} height={236} steps={steps} index={index} onStep={setIndex}
    label={`Text ${text}, pattern ${pattern} at place ${start}. ${steps[index].message}`}
    draw={w => {
      const cell = Math.min(40, (w - 16) / text.length);
      const x0 = (w - cell * text.length) / 2;
      return <>
        <Mark x={x0} y={18} anchor="start">Text</Mark>
        <Slots x={x0} y={28} w={cell} items={[...text].map((v, k) => ({ v, tone: k === start + place ? tone.now : found.some(f => k >= f && k < f + pattern.length) ? tone.done : tone.data, strong: k === start + place }))} />
        <Mark x={x0} y={86} anchor="start">Pattern</Mark>
        <Slots x={x0 + start * cell} y={96} w={cell} items={[...pattern].map((v, k) => ({ v, tone: k === place ? same ? tone.done : tone.wrong : k < place ? k >= place - keep ? tone.aid : tone.done : tone.data, strong: k === place || k < place && k >= place - keep }))} />
        {keep > 0 && <Brace x1={x0 + (start + place - keep) * cell} x2={x0 + (start + place) * cell} y={132} />}
        <Note x={w / 2} y={156}>{keep > 0 ? `${keep} ${keep === 1 ? 'letter is' : 'letters are'} kept for the next try` : index === 0 ? 'nothing compared yet' : same ? 'these letters match' : 'nothing is kept'}</Note>
        {method === 'kmp' && <><Mark x={x0} y={186} anchor="start">Kept after each length</Mark><Slots x={x0} y={196} w={cell} items={table.map((v, k) => ({ v, tone: place > 0 && !same && k === place - 1 ? tone.aid : tone.rest, strong: place > 0 && !same && k === place - 1 }))} /></>}
        {method === 'restart' && <Note x={w / 2} y={210}>earlier letters are read again</Note>}
      </>;
    }}
    legend={[['compared now', tone.now], ['match', tone.done], ['mismatch', tone.wrong], ...(method === 'kmp' ? [['kept', tone.aid]] : [])]}
    metrics={[['Comparisons, keeping letters', traceMatch(text, pattern, 'kmp').length], ['Comparisons, starting again', traceMatch(text, pattern, 'restart').length], ['Places found', traceMatch(text, pattern, 'kmp').at(-1).found.join(', ') || 'none']]}
    caption="Both methods find the same places. Keeping the matched letters means that the search never goes back in the text. The gain is large when the text nearly matches in many places.">
    <Segmented label="After a mismatch" value={method} onChange={setMethod} options={[['kmp', 'Keep matched letters'], ['restart', 'Start again']]} />
    <Segmented label="Text" value={sample} onChange={setSample} options={[['lesson', 'ABABAB…'], ['stubborn', 'AAAAAA…'], ['plain', 'CBDCAB…']]} />
  </StepLab>;
}

const size = 32;

export function BloomLab() {
  const [count, setCount] = useState(6);
  const [hashes, setHashes] = useState(2);
  const [probe, setProbe] = useState(9);
  const stored = sensorKeys.slice(0, count);
  const key = sensorKeys[probe - 1];
  const { bits, checked, maybe, inserted, full } = bloomState(stored, hashes, size, key);
  const newest = count ? bloomPositions(stored.at(-1), hashes, size) : [];
  const said = maybe ? inserted ? `Every bit for ${key} is on. It was stored, so this is right.` : `Every bit for ${key} is on, but it was never stored. Other keys turned the bits on. This is a false positive.` : `At least one bit for ${key} is off, so it was certainly never stored.`;
  const percent = v => `${(100 * v).toFixed(v < 0.1 ? 1 : 0)}%`;
  return <StepLab inset={0.04} title="A set that remembers only bits" status={`${full} of ${size} bits on`} height={274}
    label={`Bloom filter of ${size} bits holding ${count} key${count === 1 ? '' : 's'}. ${said}`}
    draw={w => {
      const cell = Math.min(34, (w - 16) / 16);
      const x0 = (w - cell * 16) / 2;
      const spot = k => [x0 + (k % 16 + 0.5) * cell, 82 + Math.floor(k / 16) * 58];
      return <>
        <Slot x={w / 2 - 36} y={6} w={72} h={30} tone={tone.now} strong>{key}</Slot>
        {[...new Set(checked)].map(k => { const [x, y] = spot(k); return <Arrow key={k} x1={w / 2} y1={36} x2={x} y2={y - 2} color={bits[k] ? tone.now : tone.wrong} width={2} />; })}
        {bits.map((bit, k) => { const [x, y] = spot(k); const asked = checked.includes(k); return <Slot key={k} x={x - cell / 2} y={y} w={cell} h={28} tone={asked ? bit ? tone.now : tone.wrong : bit ? tone.aid : tone.rest} strong={asked} dash={!bit && !asked}>{bit}</Slot>; })}
        <Mark x={w / 2} y={192} color={maybe ? inserted ? tone.done : tone.wrong : tone.done}>{maybe ? inserted ? 'may be stored: right' : 'may be stored: wrong' : 'never stored: certain'}</Mark>
        <Note x={w / 2} y={222}>{count ? `${count} ${count === 1 ? 'key is' : 'keys are'} stored: e11${count > 1 ? ` to ${stored.at(-1)}` : ''}` : 'no keys are stored'}</Note>
        <Note x={w / 2} y={244}>{newest.length ? `bits of the last one: ${[...new Set(newest)].sort((a, b) => a - b).join(', ')}` : 'every bit is off'}</Note>
      </>;
    }}
    legend={[['key being checked', tone.now], ['turned on by stored keys', tone.aid], ['checked and off', tone.wrong]]}
    metrics={[['False positives, tried on 400 other keys', percent(falseAlarms(stored, hashes, size))], ['False positives, from the formula', percent(idealFalseAlarms(count, hashes, size))]]}
    caption="Bits are numbered from 0 at the top left to 31 at the bottom right. Storing a key turns its bits on. The filter never says that a stored key is missing. It can say that a missing key may be stored, and does so more often as it fills up. The formula gives the average over many filters, and one small filter can differ from it.">
    <p className="step-kit-said" role="status">{said}</p>
    <Slider name="Stored keys" min={0} max={24} value={count} onChange={setCount} />
    <Slider name="Bits for each key" min={1} max={4} value={hashes} onChange={setHashes} />
    <Slider name="Key to check" min={1} max={24} value={probe} onChange={setProbe} format={v => `${sensorKeys[v - 1]}, ${v <= count ? 'stored' : 'not stored'}`} />
  </StepLab>;
}
