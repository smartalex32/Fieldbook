import React, { useState } from 'react';
import {
  Action, Actions, Arrow, Barrier, Bench, c, Cell, ChipToggle, ControlGroup, Dial, Disc, Drawing, Envelope, Head, Label, Note, plural, PlotStage, Result,
  Segmented, Slider, Strip, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import { caesarShift, modularTrace } from './models.js';
import { admitReading, letterCounts, loadedSource, messageLayout, multiplyMap } from './toy-models.js';

const deliveries = {
  fresh: last => ({ name: 'New reading', sequence: last + 1, value: '294 K', tagFits: true }),
  // A repeat is a copy of the last delivery that was stored, with its value and its tag.
  repeat: (last, stored) => ({ name: 'Repeat', sequence: last, value: stored.value, tagFits: stored.tagFits }),
  changed: last => ({ name: 'Changed reading', sequence: last + 1, value: '394 K', tagFits: false }),
};

function GateDrawing({ delivery, last, checks, result, log }) {
  const stopped = result?.reason;
  return <Drawing height={258} maxWidth={620} label={`${delivery.name}, number ${delivery.sequence}. ${result ? result.stored ? 'It was stored.' : 'It was refused.' : 'Waiting to be delivered.'} ${plural(log.length, 'reading')} in the record.`}>
    {width => {
      const x = [40, width * 0.42, width * 0.72];
      const at = !result ? x[0] : stopped === 'tag' ? x[1] - 46 : stopped === 'repeat' ? x[2] - 46 : width - 36;
      const refused = result && !result.stored;
      return <>
        <path d={`M8 62H${width - 8}`} stroke={c.axis} strokeWidth="1.6" strokeDasharray="3 5" />
        {[['tag', x[1], 'tag fits?', delivery.tagFits], ['sequence', x[2], `above ${result && !stopped ? last - 1 : last}?`, true]].map(([id, gx, name]) => {
          const bad = id === 'tag' ? stopped === 'tag' : stopped === 'repeat';
          return <g key={id}><Barrier x={gx} y={62} h={54} open={!bad} tone={checks[id] ? bad ? tone.bad : tone.good : tone.idle} />
            <Note x={gx} y={108} tone={checks[id] ? c.ink : c.muted}>{checks[id] ? name : 'not checked'}</Note></g>;
        })}
        <Envelope x={Math.max(36, at)} y={62} w={58} h={40} tone={refused ? tone.bad : result ? tone.good : tone.open} broken={refused}>no. {delivery.sequence}</Envelope>
        <Label x={Math.max(36, at)} y={32} size={13} tone={refused ? tone.bad : c.ink}>{delivery.value}</Label>
        <Head x={8} y={140}>The collector’s record</Head>
        {log.slice(-4).map((entry, index) => <g key={index}><Cell x={8} y={148 + index * 27} w={Math.min(220, width - 40)} h={24} tone={entry.wrong ? tone.bad : tone.good} strong={index === Math.min(3, log.length - 1)}>{`no. ${entry.sequence} · ${entry.value}`}</Cell>{entry.wrong && <Verdict x={Math.min(220, width - 40) + 22} y={160 + index * 27} ok={false} r={9} />}</g>)}
      </>;
    }}
  </Drawing>;
}

const start = { last: 12, log: [{ sequence: 12, value: '294 K', tagFits: true }], result: null, sent: null };

export function AcceptanceLab() {
  const [kind, setKind] = useState('fresh');
  const [checks, setChecks] = useState({ tag: true, sequence: true });
  const [state, setState] = useState(start);
  const waiting = deliveries[kind](state.last, state.log.at(-1));
  const delivery = state.sent ?? waiting;
  const mistakes = state.log.filter(entry => entry.wrong).length;
  const clear = change => { change(); setState(value => ({ ...value, result: null, sent: null })); };
  function deliver() {
    const result = admitReading(state.last, waiting, checks);
    setState({
      result, sent: waiting, last: result.stored ? Math.max(state.last, waiting.sequence) : state.last,
      log: result.stored ? [...state.log, { sequence: waiting.sequence, value: waiting.value, tagFits: waiting.tagFits, wrong: kind !== 'fresh' }] : state.log,
    });
  }
  const { result } = state;
  const text = !result ? `Number ${delivery.sequence} is waiting. The last number stored is ${state.last}. Predict where it will stop.`
    : result.reason === 'tag' ? 'The tag does not fit the changed bytes, so the reading stops at the first check.'
      : result.reason === 'repeat' ? `${checks.tag ? 'The tag fits' : 'Nobody checked the tag'}, but number ${delivery.sequence} is already in the record. The second check stops it.`
        : kind === 'fresh' ? 'The reading passed every check that is switched on, and it was stored.'
          : kind === 'repeat' ? `The repeat was stored a second time. ${delivery.tagFits ? 'Its tag is correct, so only the number could have shown the problem.' : 'Its tag does not fit either, but no check was switched on.'}`
            : 'The changed reading was stored, because nobody checked the tag.';
  return <Bench caption="Three invented deliveries. The number on the envelope is the reading’s place in the station’s series.">
    <PlotStage formula="check first, then store" status={!result ? 'Waiting' : result.stored ? kind === 'fresh' ? 'Stored' : 'Stored by mistake' : 'Refused'} tone={!result ? 'primary' : result.stored ? kind === 'fresh' ? 'success' : 'danger' : 'signal'}>
      <GateDrawing delivery={delivery} last={state.last} checks={checks} result={result} log={state.log} />
    </PlotStage>
    <ControlGroup title="Next delivery">
      <Segmented label="What arrives" value={kind} onChange={value => clear(() => setKind(value))} options={[['fresh', 'New reading'], ['repeat', 'Repeat'], ['changed', 'Changed reading']]} />
      <ChipToggle label="Check the tag" checked={checks.tag} onChange={value => clear(() => setChecks({ ...checks, tag: value }))} />
      <ChipToggle label="Compare the number" checked={checks.sequence} onChange={value => clear(() => setChecks({ ...checks, sequence: value }))} />
    </ControlGroup>
    <Actions><Action primary onClick={deliver}>Deliver</Action></Actions>
    <Result items={[['Readings stored', state.log.length], ['Stored by mistake', mistakes]]}>{text}</Result>
  </Bench>;
}

export function ModularLab() {
  const [dividend, setDividend] = useState(7);
  const [modulus, setModulus] = useState(26);
  const [exponent, setExponent] = useState(5);
  const result = modularTrace(dividend, modulus, exponent);
  const { residue, gcd, inverse, power, divisions } = result;
  const [x, y] = result.coefficients;
  const stops = Array.from({ length: inverse ?? modulus / gcd }, (_, index) => ((index + 1) * residue) % modulus);
  const visited = Object.fromEntries(stops.map(value => [value, tone.open]));
  const signed = value => (value < 0 ? `(−${-value})` : value);
  return <Bench caption="Small public numbers, for learning only. A real program leaves this to a maintained library.">
    <PlotStage formula={`jumps of ${residue} on ${modulus} places`} status={inverse ? `Reaches 1 after ${plural(inverse, 'jump')}` : 'Never reaches 1'} tone={inverse ? 'success' : 'signal'}>
      <Drawing height={width => (width < 480 ? 420 : 250)} maxWidth={620} label={`Jumps of ${residue} on a dial with ${modulus} places visit ${plural(stops.length, 'place')}. ${inverse ? `Jump ${inverse} lands on 1.` : 'None of them is 1.'}`}>
        {width => {
          const wide = width >= 480;
          const cx = wide ? 126 : width / 2;
          const r = 88;
          const at = value => { const a = value / modulus * 2 * Math.PI - Math.PI / 2; return [cx + r * Math.cos(a), 124 + r * Math.sin(a)]; };
          const path = [0, ...stops].map((value, index) => (index ? 'L' : 'M') + at(value).map(n => n.toFixed(1)).join(' ')).join('');
          const left = wide ? 262 : 16;
          const top = wide ? 30 : 258;
          return <>
            {residue > 0 && <path d={path} fill="none" stroke={tone.open} strokeWidth="1.4" strokeOpacity=".75" />}
            <Dial x={cx} y={124} r={r} fill="none" count={modulus} dots={{ ...visited, 0: visited[0] ?? c.ink, 1: inverse ? tone.good : tone.bad, ...(residue > 1 && { [residue]: tone.key }) }} labels={[...new Set([0, 1, residue])].filter(value => modulus > 6 || value < 2)} tone={tone.idle} />
            <Head x={left} y={top}>Divide until nothing is left</Head>
            {divisions.map(({ a, b, quotient, remainder }, index) => <Note key={index} x={left} y={top + 22 + index * 19} anchor="start" mono tone={b === gcd ? tone.good : c.ink}>{`${a} = ${quotient} × ${b} + ${remainder}`}</Note>)}
            {!divisions.length && <Note x={left} y={top + 22} anchor="start">The residue is already 0.</Note>}
            <Note x={left} y={top + 34 + Math.max(1, divisions.length) * 19} anchor="start" tone={tone.good}>GCD = {gcd}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Numbers">
      <Slider name="Dividend" min={-12} max={32} value={dividend} format={value => String(value).replace('-', '−')} onChange={setDividend} />
      <Slider name="Modulus" min={2} max={31} value={modulus} onChange={setModulus} />
      <Slider name="Exponent" min={0} max={12} value={exponent} onChange={setExponent} />
    </ControlGroup>
    <Result items={[['Canonical residue', residue], ['Greatest common divisor', gcd], ['Inverse', inverse ?? 'None'], ['Modular power', power]]}>
      {inverse ? `${plural(inverse, 'jump')} of ${residue} ${inverse === 1 ? 'ends' : 'end'} on place 1, so ${inverse} undoes multiplication by ${residue}.` : residue ? `All jumps land on multiples of ${gcd}. Place 1 is not one of them, so there is no inverse.` : 'Jumps of 0 never leave the start, so there is no inverse.'}
    </Result>
    <p className="lab-caption">{`${signed(x)} × ${signed(dividend)} + ${signed(y)} × ${modulus} = ${gcd}. The exponent changes only the modular power.`}</p>
  </Bench>;
}

export function MultiplyLab() {
  const [modulus, setModulus] = useState(7);
  const [multiplier, setMultiplier] = useState(2);
  const { targets, reached, inverse } = multiplyMap(modulus, multiplier);
  const hits = value => targets.filter(target => target === value).length;
  return <Bench caption="Every arrow is calculated: multiply, divide by the number of places and keep the remainder.">
    <PlotStage formula={`× ${multiplier} modulo ${modulus}`} status={inverse ? 'Can be undone' : 'Cannot be undone'} tone={inverse ? 'success' : 'danger'}>
      <Drawing height={modulus * 25 + 44} maxWidth={440} label={`Multiplying by ${multiplier} modulo ${modulus} reaches ${reached} of ${modulus} places.`}>
        {width => {
          const left = width / 2 - 92;
          const right = width / 2 + 92;
          const y = value => 44 + value * 25;
          return <>
            <Head x={left} y={20} anchor="middle">before</Head><Head x={right} y={20} anchor="middle">after</Head>
            {targets.map((target, value) => <path key={value} d={`M${left + 11} ${y(value)}L${right - 11} ${y(target)}`} stroke={hits(target) > 1 ? tone.bad : tone.good} strokeWidth="1.8" strokeDasharray={hits(target) > 1 ? '5 3' : undefined} />)}
            {targets.map((_, value) => <g key={value}><Disc x={left} y={y(value)} r={10.5}>{value}</Disc><Disc x={right} y={y(value)} r={10.5} tone={hits(value) === 1 ? tone.good : hits(value) ? tone.bad : tone.idle} dash={hits(value) ? undefined : '3 3'}>{value}</Disc></g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Multiplication">
      <Slider name="Places on the dial" min={2} max={13} value={modulus} onChange={setModulus} />
      <Slider name="Multiply by" min={1} max={12} value={multiplier} onChange={setMultiplier} />
    </ControlGroup>
    <Result items={[['Places reached', `${reached} of ${modulus}`], ['Undo by multiplying by', inverse ?? 'nothing works']]}>
      {inverse ? `Every place on the right has exactly one arrow. Multiplying by ${inverse} follows the arrows back.` : 'Some arrows end at the same place. From there you cannot tell which place you came from.'}
    </Result>
  </Bench>;
}

const plaintext = 'SENSOR';
const letters = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));

export function CaesarLab() {
  const [shift, setShift] = useState(3);
  const coded = caesarShift(plaintext, shift);
  return <Bench caption="A fixed teaching word and the 26 capital letters. The lab shows an old method and cannot protect anything.">
    <PlotStage formula="add the shift, wrap after Z" status={shift ? `Shift ${shift}` : 'Nothing changes'} tone={shift ? 'primary' : 'signal'}>
      <Drawing height={312} maxWidth={620} label={`${plaintext} becomes ${coded} at shift ${shift}.`}>
        {width => {
          const cell = Math.min(44, (width - 60) / 6);
          const x0 = 52;
          const bar = (width - 16) / 26;
          const panel = (y, text, colour, name) => {
            const counts = letterCounts(text);
            return <g><Note x={8} y={y - 46} anchor="start">{name}</Note><path d={`M8 ${y}H${width - 8}`} stroke={c.axis} />
              {counts.map((count, index) => count > 0 && <rect key={index} x={9 + index * bar} y={y - count * 17} width={bar - 2} height={count * 17} fill={colour} fillOpacity=".4" stroke={colour} />)}
              {[0, 5, 10, 15, 20, 25].map(index => <Note key={index} x={8 + (index + 0.5) * bar} y={y + 16}>{letters[index]}</Note>)}</g>;
          };
          return <>
            <Note x={8} y={30} anchor="start">plain</Note><Note x={8} y={106} anchor="start">coded</Note>
            <Strip x={x0} y={12} w={cell * 6} h={28} values={[...plaintext]} tone={tone.open} mark={value => ({ strong: value === 'S' })} />
            {[...plaintext].map((letter, index) => <Arrow key={index} x1={x0 + (index + 0.5) * cell} y1={44} x2={x0 + (index + 0.5) * cell} y2={84} color={letter === 'S' ? tone.key : tone.idle} />)}
            <Strip x={x0} y={88} w={cell * 6} h={28} values={[...coded]} mark={(_, index) => ({ strong: plaintext[index] === 'S' })} />
            {panel(194, plaintext, tone.open, 'letters in the plain word')}{panel(280, coded, tone.sealed, 'letters in the coded word')}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Rule"><Slider name="Shift" min={0} max={25} value={shift} onChange={setShift} /></ControlGroup>
    <Result items={[['Plaintext', plaintext], ['Shifted text', coded], ['Recovered text', caesarShift(coded, -shift)], ['Z maps to', caesarShift('Z', shift)]]}>
      {shift ? 'Both letters S still become the same letter, and the tallest bar has only moved. A pattern in the message is still a pattern in the code.' : 'Shift 0 leaves the word as it is, so this key hides nothing.'}
    </Result>
  </Bench>;
}

export function GuessLab() {
  const [percent, setPercent] = useState(50);
  const [guesses, setGuesses] = useState(1);
  const { shares, minEntropy, hit } = loadedSource(percent / 100, 16, guesses);
  const ways = 100 / percent;
  return <Bench caption="A source with 16 possible values. The other 15 share the rest evenly. The scale runs from 0 to 100%.">
    <PlotStage formula="16 possible values" status={`${minEntropy.toFixed(1)} bits`} tone={minEntropy > 3.9 ? 'success' : minEntropy < 1.01 ? 'danger' : 'signal'}>
      <Drawing height={226} maxWidth={620} label={`The most likely value has a chance of ${percent}%. ${plural(guesses, 'guess', 'guesses')} ${guesses === 1 ? 'succeeds' : 'succeed'} with a chance of ${(hit * 100).toFixed(1)}%.`}>
        {width => {
          const left = 44;
          const step = (width - left - 8) / 16;
          const y = value => 188 - value * 156;
          return <>
            {[0, 0.5, 1].map(value => <g key={value}><path d={`M${left} ${y(value)}H${width - 8}`} stroke={c.grid} /><Note x={left - 6} y={y(value) + 5} anchor="end" mono>{value * 100}%</Note></g>)}
            <Note x={left} y={18} anchor="start">chance of each value</Note>
            {shares.map((share, index) => <rect key={index} x={left + index * step + 1.5} y={y(share)} width={step - 3} height={share * 156} fill={index < guesses ? tone.bad : tone.sealed} fillOpacity={index < guesses ? 0.5 : 0.25} stroke={index < guesses ? tone.bad : tone.sealed} strokeWidth="1.5" />)}
            <Note x={left + (width - left - 8) / 2} y={208}>most likely value first · red: tried</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Source and guesser">
      <Slider name="Share of the most likely value" min={6.25} max={100} step={6.25} value={percent} format={value => value + '%'} onChange={setPercent} />
      <Slider name="Guesses allowed" min={1} max={16} value={guesses} onChange={setGuesses} />
    </ControlGroup>
    <Result items={[['Min-entropy', `${minEntropy.toFixed(2)} bits`], ['Chance of a hit', `${(hit * 100).toFixed(1)}%`]]}>
      {percent === 6.25 ? 'All values are equally likely. A first guess is right once in 16 tries, which is 4 bits.' : percent === 100 ? 'The value is always the same, so the first guess is always right.' : `The first guess is right about once in ${ways.toFixed(1)} tries. The other 15 values do not help against that guess.`}
    </Result>
  </Bench>;
}

export function LayoutLab() {
  const [bytes, setBytes] = useState(17);
  const { blocks, paddedBytes, padding, streamBlocks } = messageLayout(bytes);
  return <Bench caption="One square is one byte. The nonce, the IV and the tag are not counted here.">
    <PlotStage formula={`${plural(bytes, 'byte')} to protect`} status={plural(padding, 'padding byte')} tone={padding === 16 ? 'signal' : 'primary'}>
      <Drawing height={width => 8 * (Math.min(14, (width - 20) / 32) + 5) + 134} maxWidth={620} label={`${plural(bytes, 'byte')} ${bytes === 1 ? 'fills' : 'fill'} ${plural(blocks, 'padded block')}, ${plural(paddedBytes, 'byte')}. The stream needs ${plural(streamBlocks, 'block')} of keystream and sends ${plural(bytes, 'byte')}.`}>
        {width => {
          const size = Math.min(14, (width - 20) / 32);
          const left = (width - size * 32) / 2;
          const square = (index, top, colour, filled, dash) => <rect key={index} x={left + (index % 32) * size + 0.7} y={top + Math.floor(index / 32) * (size + 5)} width={size - 1.4} height={size} rx="1" fill={colour} fillOpacity={filled ? 0.5 : 0.08} stroke={colour} strokeWidth="1" strokeDasharray={dash ? '2 2' : undefined} />;
          const second = 32 + 4 * (size + 5) + 42;
          return <>
            <Head x={left} y={20}>AES in padded blocks of 16</Head>
            {Array.from({ length: paddedBytes }, (_, index) => square(index, 32, index < bytes ? tone.open : tone.limit, index < bytes))}
            {Array.from({ length: blocks }, (_, index) => <path key={index} d={`M${left + (index % 2) * 16 * size + 1} ${32 + Math.floor(index / 2) * (size + 5) + size + 2.5}h${16 * size - 2}`} stroke={tone.sealed} strokeWidth="1.8" />)}
            <Note x={left} y={second - 26} anchor="start" tone={tone.limit}>{plural(padding, 'byte')} of padding, {paddedBytes} bytes sent</Note>
            <Head x={left} y={second + 6}>ChaCha20 keystream, 64 at a time</Head>
            {Array.from({ length: streamBlocks * 64 }, (_, index) => square(index, second + 18, index < bytes ? tone.open : tone.key, index < bytes, index >= bytes))}
            <Note x={left} y={second + 18 + 4 * (size + 5) + 16} anchor="start" tone={tone.key}>{streamBlocks * 64 - bytes} unused, {plural(bytes, 'byte')} sent</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Message"><Slider name="Message length" min={1} max={120} value={bytes} format={value => plural(value, 'byte')} onChange={setBytes} /></ControlGroup>
    <Result items={[['Sent in padded blocks', `${paddedBytes} bytes`], ['Sent with a stream', plural(bytes, 'byte')], ['AES blocks', blocks], ['Keystream blocks', streamBlocks]]}>
      {padding === 16 ? `The message fills ${bytes / 16 === 1 ? 'its block' : 'its blocks'} exactly. Padding adds a whole block, so that the receiver can always tell where the message ends.` : `The last block holds ${plural(16 - padding, 'message byte')} and ${plural(padding, 'padding byte')}. The stream cipher needs no padding.`}
    </Result>
  </Bench>;
}
