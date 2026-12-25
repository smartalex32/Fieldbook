import React, { useState } from 'react';
import { burstTrial, crcEncode, crcRemainder, viterbi } from './coding-model.js';
import { c, ChipToggle, ControlGroup, Drawing, Key, Lab, Legend, Mark, Metrics, PlotStage, Segmented, Slider, showIn, StagePair, tone } from './LabParts.jsx';

const bitTone = { sent: tone.sent, wrong: tone.fault, check: tone.limit, plain: c.axis };

/** One bit in a box. A wrong bit also has a thicker outline and a bar under it. */
function Bit({ x, y, w, h = 30, kind = 'plain', dash, children }) {
  const color = bitTone[kind];
  const wrong = kind === 'wrong';
  return <g><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={wrong ? 0.36 : 0.12} stroke={color} strokeWidth={wrong ? 2.6 : 1.4} strokeDasharray={dash} /><Mark x={x + w / 2} y={y + h / 2 + 5} mono>{children}</Mark>{wrong && <path d={`M${x + 3} ${y + h + 5}h${w - 6}`} stroke={color} strokeWidth="3" />}</g>;
}

const codeword = crcEncode([1, 1, 0, 1]);
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function DetectLab() {
  const [flips, setFlips] = useState([false, false, false, false, true, true, false]);
  const received = codeword.map((bit, k) => bit ^ Number(flips[k]));
  const changed = flips.filter(Boolean).length;
  const ones = received.reduce((sum, bit) => sum + bit, 0);
  // The valid word has an even number of ones, so the same word also carries even parity.
  const parityCaught = ones % 2 === 1;
  const remainder = crcRemainder(received);
  const crcCaught = remainder.some(Boolean);
  const verdict = caught => changed === 0 ? 'passes' : caught ? 'caught' : 'missed';
  const toggle = k => setFlips(old => old.map((on, j) => j === k ? !on : on));

  return <Lab caption="Both checks look at the same seven bits. Parity only asks whether the number of ones is even. The cyclic redundancy check divides the word by 1011 and asks whether anything is left over. A check catches damage only when the damaged word breaks its rule.">
    <StagePair>
      <PlotStage formula="Damage on the way" status={`${count(changed, 'bit')} flipped`}><Drawing height={210} maxWidth={440} label={`Sent ${codeword.join('')}, received ${received.join('')}.`}>{width => { const step = Math.min(44, (width - 24) / 7); const x = (width - 7 * step) / 2; return <>
        <Mark x={x} y={26} anchor="start">sent</Mark>{codeword.map((bit, k) => <Bit key={k} x={x + step * k + 2} y={36} w={step - 4} kind={k > 3 ? 'check' : 'sent'}>{bit}</Bit>)}<Mark x={x} y={112} anchor="start">received</Mark>{received.map((bit, k) => <Bit key={k} x={x + step * k + 2} y={122} w={step - 4} kind={flips[k] ? 'wrong' : 'plain'}>{bit}</Bit>)}<Mark x={x + step * 2} y={186} color={c.muted}>report</Mark><Mark x={x + step * 5.5} y={186} color={c.muted}>check bits</Mark></>; }}</Drawing><Key><Legend items={[['flipped on the way', tone.fault, 'band'], ['check bits', tone.limit, 'band']]} /></Key></PlotStage>
      <PlotStage formula="What each check sees" status={changed === 0 ? 'no damage' : crcCaught && parityCaught ? 'both catch it' : crcCaught ? 'only the CRC catches it' : parityCaught ? 'only parity catches it' : 'both miss it'} statusLive><Drawing height={210} maxWidth={440} label={`Parity counts ${ones} ones and ${changed ? parityCaught ? 'catches the damage' : 'misses the damage' : 'accepts the word'}. The division leaves ${remainder.join('')} and ${changed ? crcCaught ? 'catches the damage' : 'misses the damage' : 'accepts the word'}.`}>{width => <>{[['Parity', `${count(ones, 'one')}: ${ones % 2 ? 'odd' : 'even'}`, parityCaught], ['CRC, generator 1011', `remainder ${remainder.join('')}`, crcCaught]].map(([name, text, caught], k) => <g key={name}><rect x={12} y={18 + 92 * k} width={width - 24} height="76" rx="6" fill={caught ? tone.back : c.axis} fillOpacity={caught ? 0.18 : 0.08} stroke={caught ? tone.back : c.axis} strokeWidth={caught ? 2.4 : 1.4} /><Mark x={26} y={46 + 92 * k} anchor="start">{name}</Mark><Mark x={26} y={74 + 92 * k} anchor="start" mono>{text}</Mark><Mark x={width - 26} y={46 + 92 * k} anchor="end" color={changed && !caught ? tone.fault : c.ink}>{verdict(caught)}</Mark></g>)}</>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Flip a received bit">{flips.map((on, k) => <ChipToggle key={k} label={`Bit ${k + 1}`} checked={on} onChange={() => toggle(k)} />)}</ControlGroup>
    <Metrics items={[['Received word', received.join('')], ['Parity check', verdict(parityCaught)], ['Cyclic redundancy check', verdict(crcCaught)], ['Remainder', remainder.join('')]]} />
  </Lab>;
}

const wordNames = ['A', 'B'];

export function BurstLab({ initialBurstLength = 1 }) {
  const [start, setStart] = useState(1);
  const [length, setLength] = useState(initialBurstLength);
  const [order, setOrder] = useState('words');
  const interleaved = order === 'turns';
  const { transmitted, received, results } = burstTrial({ startBit: start, burstLength: length, interleaved });
  const last = Math.min(14, start + length - 1);
  const home = index => interleaved ? [index % 2, Math.floor(index / 2)] : [Math.floor(index / 7), index % 7];
  const wrongIn = [Array(7).fill(false), Array(7).fill(false)];
  const words = [Array(7).fill(0), Array(7).fill(0)];
  received.forEach((bit, index) => { const [word, place] = home(index); words[word][place] = bit; wrongIn[word][place] = bit !== transmitted[index]; });
  const lost = results.filter(({ payloadErrors }) => payloadErrors > 0).length;
  const fate = ({ syndrome, payloadErrors }) => payloadErrors ? `${count(payloadErrors, 'payload bit')} wrong` : syndrome ? 'repaired' : 'untouched';

  return <Lab caption="Fourteen bits cross the channel in the top row. The receiver puts them back into words A and B and checks each one. A word survives one wrong bit. With two or more, the checks usually point to the wrong place and the repair adds damage.">
    <StagePair>
      <PlotStage formula="On the channel" status={length === 0 ? 'no burst' : last === start ? `bit ${start} is hit` : `bits ${start} to ${last} are hit`}><Drawing height={150} maxWidth={440} label={`Received sequence ${received.join('')}. ${length ? `Bits ${start} to ${last} are wrong.` : 'No bit is wrong.'}`}>{width => { const step = (width - 20) / 7; return <>{received.map((bit, k) => { const [word] = home(k); const [x, y] = [10 + step * (k % 7), k < 7 ? 34 : 96]; return <g key={k}><Bit x={x + 2} y={y} w={step - 4} kind={bit === transmitted[k] ? 'plain' : 'wrong'} dash={word ? '4 3' : undefined}>{bit}</Bit><Mark x={x + step / 2} y={y - 7} color={c.muted}>{wordNames[word]}</Mark></g>; })}</>; }}</Drawing><Key><Legend items={[['hit by the burst', tone.fault, 'band'], ['word A', c.axis], ['word B', c.axis, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Back in their words" status={lost ? `${count(lost, 'word')} damaged` : 'both words recovered'} statusLive><Drawing height={216} maxWidth={440} label={results.map(({ syndrome, payloadErrors }, k) => `Word ${wordNames[k]}: the checks give ${syndrome}, ${payloadErrors ? payloadErrors + ' payload bits stay wrong' : 'and the payload is right'}.`).join(' ')}>{width => { const step = (width - 40) / 7; return <>{results.map((result, k) => { const y = 34 + 104 * k; return <g key={k}><Mark x={10} y={y + 20} anchor="start">{wordNames[k]}</Mark>{words[k].map((bit, place) => <g key={place}><Mark x={30 + step * (place + 0.5)} y={y - 7} color={c.muted} mono>{place + 1}</Mark><Bit x={32 + step * place} y={y} w={step - 4} kind={wrongIn[k][place] ? 'wrong' : [0, 1, 3].includes(place) ? 'check' : 'sent'}>{bit}</Bit>{result.syndrome === place + 1 && <path d={`M${30 + step * (place + 0.5)} ${y + 40}l-6 9h12z`} fill={c.ink} />}</g>)}<Mark x={30} y={y + 66} anchor="start">{result.syndrome ? `checks point to position ${result.syndrome}` : 'every check passes'}</Mark></g>; })}</>; }}</Drawing><Key><Legend items={[['report bit', tone.sent, 'band'], ['parity bit', tone.limit, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Burst"><Slider name="First bit hit" min={1} max={14} value={start} onChange={setStart} format={showIn('')} /><Slider name="Burst length" min={0} max={6} value={length} onChange={setLength} format={value => count(value, 'bit')} /></ControlGroup>
    <ControlGroup title="Sending order"><Segmented label="Order" value={order} options={[['words', 'Word by word'], ['turns', 'Interleaved']]} onChange={setOrder} /></ControlGroup>
    <Metrics items={[['Syndrome of word A', String(results[0].syndrome)], ['Syndrome of word B', String(results[1].syndrome)], ['Fate of word A', fate(results[0])], ['Fate of word B', fate(results[1])]]} />
  </Lab>;
}

const shown = value => Number.isFinite(value) ? String(value) : '–';

export function ViterbiLab() {
  const [bits, setBits] = useState([1, 1, 0, 0, 0, 0]);
  const [seen, setSeen] = useState(3);
  const received = [0, 2, 4].map(k => bits.slice(k, k + 2));
  const { steps, path, data, cost, unique } = viterbi(received);
  const done = seen === 3;
  const flip = k => setBits(old => old.map((bit, j) => j === k ? 1 - bit : bit));

  return <Lab caption="Each circle is what the encoder could remember at that time. The number inside counts how many received bits disagree with the best path to it. When two paths meet, only the cheaper one is kept, because anything that follows costs both the same. The last step must return to state 0.">
    <PlotStage formula="Paths through the trellis" status={done ? unique ? `message ${data.slice(0, 2).join('')}, ${count(cost, 'disagreement')}` : `${count(cost, 'disagreement')}, more than one best path` : `${seen} of 3 pairs read`} statusLive><Drawing height={270} maxWidth={560} label={`Received pairs ${received.map(pair => pair.join('')).join(', ')}. ${steps.slice(0, seen).map(({ costs }, k) => `After pair ${k + 1} the costs are ${shown(costs[0])} for state 0 and ${shown(costs[1])} for state 1.`).join(' ')}`}>{width => { const x = k => 62 + (width - 90) * k / 3; const y = [92, 206]; return <>
      {steps.map((step, k) => k < seen && <g key={k}>{step.branches.filter(b => Number.isFinite(b.total)).map(b => { const kept = step.kept[b.to] === b; const won = done && path[k] === b; const [x1, x2] = [x(k) + 18, x(k + 1) - 18]; return <g key={`${b.from}${b.to}`}><path d={`M${x1} ${y[b.from]}L${x2} ${y[b.to]}`} stroke={won ? tone.total : kept ? tone.sent : c.axis} strokeWidth={won ? 5 : kept ? 2.8 : 1.8} strokeDasharray={kept ? undefined : '3 4'} />{b.from === b.to && <Mark x={(x1 + x2) / 2} y={y[b.from] + (b.from ? 20 : -9)} color={c.muted} mono>{b.output.join('')}</Mark>}</g>; })}</g>)}
      {[0, 1, 2, 3].flatMap(k => [0, 1].map(state => { const value = k === 0 ? (state ? Infinity : 0) : k <= seen ? steps[k - 1].costs[state] : null; return <g key={`${k}${state}`}><circle cx={x(k)} cy={y[state]} r="17" fill={c.plot} stroke={value === null ? c.axis : c.ink} strokeWidth="2.2" /><Mark x={x(k)} y={y[state] + 5} mono>{value === null ? '' : shown(value)}</Mark></g>; }))}
      <Mark x={8} y={34} anchor="start" color={c.muted}>received</Mark>{received.map((pair, k) => <Mark key={k} x={Math.max(96, (x(k) + x(k + 1)) / 2)} y={34} mono>{pair.join('')}</Mark>)}<Mark x={8} y={64} anchor="start" color={c.muted}>state 0</Mark><Mark x={8} y={252} anchor="start" color={c.muted}>state 1</Mark></>; }}</Drawing><Key><Legend items={[['best path at the end', tone.total], ['kept', tone.sent], ['dropped', c.axis, 'dotted']]} /></Key></PlotStage>
    <ControlGroup title="Received bits (on means 1)">{bits.map((bit, k) => <ChipToggle key={k} label={`Bit ${k + 1}`} checked={bit === 1} onChange={() => flip(k)} />)}</ControlGroup>
    <ControlGroup title="Decoder"><Slider name="Pairs read" min={0} max={3} value={seen} onChange={setSeen} format={showIn('')} /></ControlGroup>
    <Metrics items={[['Decoded message', done ? unique ? data.slice(0, 2).join('') : 'tied' : 'not yet'], ['Lowest cost', done ? String(cost) : 'not yet'], ['Costs now, states 0 and 1', seen ? steps[seen - 1].costs.map(shown).join(' and ') : '0 and –']]} />
  </Lab>;
}
