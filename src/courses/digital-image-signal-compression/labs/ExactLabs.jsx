import React, { useState } from 'react';
import { huffmanCode, nestedIntervals, predictionLoop, shortestCode, decodeInterval, warmingRecord } from './codec-models.js';
import { exactRepresentations, symbolSequences } from './representations.js';
import {
  asOptions, Bracket, c, Cells, ChipToggle, CodeTree, ControlGroup, Cross, Curve, Drawing, FigurePlot, Lab, Label, Legend, Letters, letterTone, Mark, Metrics, num, plural, PlotStage, Segmented, Select, signed, Slider, StagePair, tone,
} from './LabParts.jsx';

const perRow = 16;
/** Items 1 to 4 letters wide laid out in rows of 16. */
function layOut(items) {
  let [row, col] = [0, 0];
  return items.map(item => {
    if (col + item.size > perRow) { row++; col = 0; }
    const placed = { ...item, row, col };
    col += item.size;
    return placed;
  });
}
const views = {
  runs: { name: 'Run pairs', note: 'letter, then how many', items: result => result.runs.map(({ symbol, count }) => ({ size: count > 9 ? 3 : 2, letter: symbol, cells: [symbol, String(count)] })) },
  prefix: { name: 'Prefix codes', note: 'one cell for each bit', items: (result, sequence) => { const code = { A: '0', B: '10', C: '110', D: '111' }; return [...sequence].map(letter => ({ size: code[letter].length, letter, cells: [...code[letter]] })); } },
  copies: { name: 'Copies', note: 'letters, and copies as “back, how many”', items: result => result.tokens.map(token => token.literal ? { size: 1, letter: token.literal, cells: [token.literal] } : { size: 4, cells: [`${token.distance}, ${token.length}`] }) },
};

export function ExactCodingLab() {
  const [name, setName] = useState('Long runs');
  const [view, setView] = useState('runs');
  const sequence = symbolSequences[name];
  const result = exactRepresentations(sequence);
  const sizes = [['one byte each', result.rawBits], ['2 bits each', result.fixedBits], ['run pairs', result.runBits], ['prefix codes', result.prefixBits.length], ['copies', result.referenceBits]];
  const chosen = { runs: 2, prefix: 3, copies: 4 }[view];
  const items = layOut(views[view].items(result, sequence));
  return <Lab caption="The 32 letters come back exactly from every form. Runs help only when a letter repeats, prefix codes when some letters are common, and copies when a stretch comes round again. The counts leave out headers and tables.">
    <PlotStage formula={views[view].name} status={sizes[chosen][1] < result.fixedBits ? 'beats 2 bits a letter' : undefined} tone="success">
      <Drawing height={300} label={`${sequence} written as ${views[view].name.toLowerCase()} takes ${sizes[chosen][1]} bits.`}>{width => { const w = Math.min(30, (width - 16) / perRow); const left = (width - perRow * w) / 2; return <>
        <Mark x={left} y={18} anchor="start">32 letters to store</Mark><Letters x={left} y={26} w={w} values={sequence.slice(0, perRow)} /><Letters x={left} y={54} w={w} values={sequence.slice(perRow)} />
        <Mark x={left} y={112} anchor="start">{views[view].note}</Mark>{items.map((item, k) => item.size === 4 ? <Cells key={k} x={left + item.col * w} y={122 + 34 * item.row} w={4 * w} h={28} values={item.cells} color={tone.model} strong /> : <g key={k}><Cells x={left + item.col * w} y={122 + 34 * item.row} w={item.size * w / item.cells.length} h={28} gap={0} values={item.cells} color={letterTone[item.letter]} /><rect x={left + item.col * w} y={122 + 34 * item.row} width={item.size * w - 2} height="28" rx="3" fill="none" stroke={letterTone[item.letter]} strokeWidth="2.2" /></g>)}</>; }}</Drawing></PlotStage>
    <PlotStage formula="bits stored"><Drawing height={180} label={sizes.map(([label, bits]) => `${label}: ${bits} bits`).join(', ')}>{width => { const s = (width - 148) / 512; return <>{sizes.map(([label, bits], k) => <g key={label}><Mark x={98} y={34 + 30 * k} anchor="end">{label}</Mark><rect x="104" y={19 + 30 * k} width={bits * s} height="21" fill={k === chosen ? tone.model : c.muted} fillOpacity={k === chosen ? 0.55 : 0.25} stroke={k === chosen ? tone.model : c.muted} strokeWidth="1.6" /><Mark x={110 + (bits < result.fixedBits ? result.fixedBits : bits) * s} y={34 + 30 * k} anchor="start" mono>{bits}</Mark></g>)}<path d={`M${104 + result.fixedBits * s} 10V170`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /></>; }}</Drawing></PlotStage>
    <Legend items={[['Letter A', letterTone.A], ['B', letterTone.B], ['C', letterTone.C], ['D', letterTone.D], ['Two bits a letter', tone.limit, 'dashed']]} />
    <ControlGroup title="Message and method"><Select name="Input sequence" value={name} options={asOptions(Object.keys(symbolSequences))} onChange={setName} /><Segmented label="Draw as" value={view} options={Object.entries(views).map(([id, { name: text }]) => [id, text])} onChange={setView} /></ControlGroup>
    <Metrics items={[['Byte-packed input', `${result.rawBits} bits`], ['2-bit fixed width', `${result.fixedBits} bits`], ['Run pairs, 16 bits each', `${result.runBits} bits`], ['Prefix payload', `${result.prefixBits.length} bits`], ['Copies, 9 bits a token', `${result.referenceBits} bits`]]} />
  </Lab>;
}

const message = 'ADBAC';
export function PrefixTreeLab() {
  const [counts, setCounts] = useState({ A: 4, B: 2, C: 1, D: 1 });
  const [read, setRead] = useState(3);
  const { root, codes, mean, entropy } = huffmanCode(counts);
  const bits = [...message].flatMap(letter => [...codes[letter]].map((bit, k) => ({ bit, letter, last: k === codes[letter].length - 1 })));
  const at = Math.min(read, bits.length);
  const from = bits.slice(0, at - 1).findLastIndex(({ last }) => last) + 1;
  const path = bits.slice(from, at).map(({ bit }) => bit).join('');
  const decoded = bits.slice(0, at).filter(({ last }) => last).map(({ letter }) => letter).join('');
  return <Lab caption="The bits lead down from the top of the tree. Each time the path reaches a letter, the decoder writes it down and starts again at the top. No code begins another code, so it never has to guess where one ends.">
    <PlotStage formula="code tree and stream" status={at > 0 && bits[at - 1].last ? `found ${bits[at - 1].letter}` : undefined} tone="success">
      <Drawing height={312} maxWidth={560} label={`Codes ${Object.entries(codes).map(([letter, code]) => `${letter} ${code}`).join(', ')}. After ${at} of ${bits.length} bits the decoder has ${decoded || 'no letters'}.`}>{width => { const w = Math.min(28, (width - 12) / bits.length); const left = (width - w * bits.length) / 2; return <>
        <CodeTree root={root} x={4} y={18} w={width - 8} level={54} path={path} />
        <Mark x={left} y={232} anchor="start">stream of bits</Mark>{bits.map(({ bit }, k) => <Cells key={k} x={left + k * w} y={240} w={w} values={[bit]} color={k < at ? tone.exact : c.muted} strong={k >= from && k < at} />)}
        {bits.map(({ letter, last }, k) => { const start = k - codes[letter].length + 1; return last && k < at && <g key={k}><Bracket x1={left + start * w + 1} x2={left + (k + 1) * w - 3} y={270} /><Mark x={left + (start + k + 1) * w / 2 - 1} y={294} mono color={letterTone[letter]}>{letter}</Mark></g>; })}</>; }}</Drawing></PlotStage>
    <Legend items={[['Path of the current bits', tone.exact], ['Branch', tone.model]]} />
    <ControlGroup title="How often each letter occurs">{Object.keys(counts).map(letter => <Slider key={letter} name={`Count of ${letter}`} value={counts[letter]} min={1} max={16} onChange={value => setCounts({ ...counts, [letter]: value })} />)}</ControlGroup>
    <ControlGroup title="Decoder"><Slider name="Bits read" value={at} min={0} max={bits.length} format={value => `${value} of ${bits.length}`} onChange={setRead} /></ControlGroup>
    <Metrics items={[['Codes', Object.entries(codes).map(([letter, code]) => `${letter} ${code}`).join(', ')], ['Mean length', `${num(mean, 3)} bits/symbol`], ['Entropy', `${num(entropy, 3)} bits/symbol`], ['Decoded so far', decoded || 'nothing yet']]} />
  </Lab>;
}

const messages = ['AB', 'BA', 'AAAA', 'ABA', 'BBBB'];
export function IntervalLab() {
  const [word, setWord] = useState('AB');
  const [share, setShare] = useState(0.75);
  const steps = nestedIntervals(word, share);
  const { low, high } = steps.at(-1);
  const code = shortestCode(low, high);
  const text = value => num(value, 6);
  return <Lab caption="Each row zooms into the part chosen in the row above and splits it again in the same proportions. A code is long enough when every number that starts with its digits lies in the final part, so a narrow part needs more digits. A message made of likely letters keeps the part wide.">
    <PlotStage formula="zoom into the chosen part" status={`${plural(code.bits.length, 'digit')}`}>
      <Drawing height={62 * steps.length + 34} label={`${word} ends in the interval from ${text(low)} to ${text(high)}. The shortest code is ${code.bits}.`}>{width => { const [left, w] = [10, width - 20]; return steps.map((step, k) => { const y = 24 + 62 * k; const next = word[k]; const split = left + w * share; const part = next === 'A' ? [left, split] : [split, left + w]; return <g key={k}>
        <Label x={left} y={y - 6} anchor="start" size={13} mono>{text(step.low)}</Label><Label x={left + w} y={y - 6} anchor="end" size={13} mono>{text(step.high)}</Label>
        {next ? <>{['A', 'B'].map(letter => { const x = letter === 'A' ? left : split; const span = letter === 'A' ? split - left : left + w - split; return <g key={letter}><rect x={x} y={y} width={span} height="28" fill={letterTone[letter]} fillOpacity={letter === next ? 0.45 : 0.12} stroke={letterTone[letter]} strokeWidth="1.8" />{span > 16 && <Mark x={x + span / 2} y={y + 19}>{letter}</Mark>}</g>; })}
          <path d={`M${part[0]} ${y + 29}L${left} ${y + 37}M${part[1]} ${y + 29}L${left + w} ${y + 37}`} stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" /></>
          : <><rect x={left} y={y} width={w} height="28" fill={tone.exact} fillOpacity=".2" stroke={tone.exact} strokeWidth="1.8" /><rect x={left + w * (code.value - low) / (high - low)} y={y} width={w / 2 ** code.bits.length / (high - low)} height="28" fill={tone.exact} fillOpacity=".5" stroke={tone.exact} strokeWidth="1.8" /><Mark x={width / 2} y={y + 50} color={tone.exact}>{`numbers that start with the code`}</Mark></>}</g>; }); }}</Drawing></PlotStage>
    <Legend items={[['Part for A', letterTone.A], ['Part for B', letterTone.B], ['Final part', tone.exact, 'band'], ['Covered by the code', tone.exact]]} />
    <ControlGroup title="Message and model"><Segmented label="Message" value={word} options={messages.map(name => [name, name])} onChange={setWord} /><Slider name="Share given to A" value={share} min={0.05} max={0.95} step={0.05} format={value => num(value)} onChange={setShare} /></ControlGroup>
    <Metrics items={[['Final interval', `${text(low)} to ${text(high)}`], ['Width', text(high - low)], ['Information, −log₂ width', `${num(-Math.log2(high - low))} bits`], ['Shortest binary code', code.bits], [`Read back, ${word.length} symbols`, decodeInterval(code.value, share, word.length)]]} />
  </Lab>;
}

export function ResidualLab() {
  const [step, setStep] = useState(4);
  const [closed, setClosed] = useState(true);
  const [restart, setRestart] = useState(0);
  const [damage, setDamage] = useState(false);
  const { rows, errors, maxError } = predictionLoop(warmingRecord, { step, closed, restart, damaged: damage ? 2 : -1 });
  const degrees = tenths => `${num(tenths / 10, 1)} °C`;
  const ticks = [0, 3, 6, 9, 11];
  return <Lab caption="The encoder sends the lower chart, and the decoder adds those differences up. When both ends guess from the decoded copy, rounding errors do not add up, and no reading is off by more than half a step. When the encoder guesses from the original, it cannot see that the decoder is drifting away.">
    <PlotStage formula="recorded and decoded" status={maxError ? `off by up to ${degrees(maxError)}` : 'exact'} tone={maxError > step / 2 ? 'danger' : 'success'}>
      <Drawing height={250} label={`The largest error in the decoded record is ${degrees(maxError)}.`}>{width => <FigurePlot x={42} y={32} w={width - 60} h={172} xDomain={[-0.4, 11.4]} yDomain={[19.5, 26]} xTicks={ticks} yTicks={[20, 22, 24, 26]} xLabel="Reading" yLabel="Temperature (°C)">{(px, py) => <>
        {rows.map((row, k) => Math.abs(errors[k]) > 0 && <path key={k} d={`M${px(k)} ${py(row.sample / 10)}V${py(row.decoded / 10)}`} stroke={tone.error} strokeWidth="2.4" />)}
        <Curve points={rows.map((row, k) => [k, row.decoded / 10])} px={px} py={py} tone={tone.decoded} dash="6 4" />{rows.map((row, k) => <circle key={k} cx={px(k)} cy={py(row.sample / 10)} r="4.4" fill={tone.original} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    <PlotStage formula="what is sent (tenths of a degree)"><Drawing height={118} label={`Sent: ${rows.map(row => row.fresh ? row.sample : signed(row.sent)).join(', ')}.`}>{width => { const s = (width - 60) / 11.8; const x = k => 42 + (k + 0.4) * s; return <><path d={`M42 60H${width - 18}`} stroke={c.axis} strokeWidth="1.4" />{rows.map((row, k) => { const lost = damage && k === 2 && !row.fresh; return <g key={k}>{row.fresh ? <><rect x={x(k) - 7} y="22" width="14" height="38" fill={tone.original} fillOpacity=".4" stroke={tone.original} strokeWidth="1.8" /></> : row.sent ? <rect x={x(k) - 7} y={row.sent > 0 ? 60 - 4 * row.sent : 60} width="14" height={4 * Math.abs(row.sent)} fill={tone.model} fillOpacity=".5" stroke={tone.model} strokeWidth="1.6" /> : <path d={`M${x(k) - 7} 60h14`} stroke={tone.model} strokeWidth="3" />}{lost && <Cross x={x(k)} y={12} size={5} />}{(width > 420 || !(k % 2)) && !row.fresh && <Label x={x(k)} y={108} size={13} mono>{signed(row.sent)}</Label>}</g>; })}</>; }}</Drawing></PlotStage>
    <Legend items={[['Recorded', tone.original, 'marker'], ['Decoded', tone.decoded, 'dashed'], ['Error', tone.error], ['Difference sent', tone.model], ['Whole reading sent', tone.original]]} />
    <ControlGroup title="Encoder"><Slider name="Rounding step" value={step} min={1} max={8} format={degrees} onChange={setStep} /><Segmented label="Guess from" value={closed} options={[[true, 'Decoded copy'], [false, 'Original']]} onChange={setClosed} /><Segmented label="Fresh starts" value={restart} options={[[0, 'First only'], [6, 'Every 6'], [3, 'Every 3']]} onChange={setRestart} /></ControlGroup>
    <ControlGroup title="On the way"><ChipToggle label="Lose the difference for reading 2" checked={damage} onChange={setDamage} /></ControlGroup>
    <Metrics items={[['Largest error', degrees(maxError)], ['Half a step', degrees(step / 2).replace(/^([\d.]+)/, () => num(step / 20))], ['Wrong readings', `${errors.filter(Boolean).length} of ${rows.length}`], ['Whole readings sent', String(rows.filter(row => row.fresh).length)]]} />
  </Lab>;
}
