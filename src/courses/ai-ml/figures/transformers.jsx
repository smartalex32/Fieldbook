import React from 'react';
import { Arrow, Box, c, Cross, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { scalingLoss, scalingOptimum } from '../labs/advanced/generative-models.js';
import { softmax } from '../labs/advanced/numerics.js';
import { Case, Chart, Curve, NumberGrid, sample, tone } from '../drawing.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);

function Word({ x, y, w, colour = tone.data, strong = false, children }) {
  return <g>
    <rect x={x} y={y} width={w} height="28" rx="4" fill={colour} fillOpacity={strong ? 0.3 : 0.1} stroke={colour} strokeWidth={strong ? 2.2 : 1.4} />
    <Label x={x + w / 2} y={y + 19} size={13} halo="none">{children}</Label>
  </g>;
}

function TwoHeads() {
  const words = [['sensor', 8, 62], ['drifted', 78, 64], ['because', 150, 70], ['it', 228, 36], ['got', 272, 46], ['hot', 326, 50]];
  const middle = index => words[index][1] + words[index][2] / 2;
  const looks = [[[0, 0.7], [1, 0.2], [2, 0.1]], [[2, 0.8], [1, 0.1], [0, 0.1]]];
  return <>
    {looks.flatMap((links, head) => links.map(([to, share]) => {
      const [from, end, base] = [middle(3), middle(to), head ? 134 : 100];
      const bend = (from - end) * 0.55 + 14;
      return <path key={`${head}:${to}`} d={`M${from} ${base}Q${(from + end) / 2} ${base + (head ? 1 : -1) * bend} ${end} ${base}`} fill="none" stroke={head ? tone.check : tone.model} strokeWidth={1 + share * 8} strokeDasharray={head ? '8 4' : undefined} />;
    }))}
    {words.map(([word, x, w], index) => <Word key={word} x={x} y={103} w={w} colour={index === 3 ? tone.positive : tone.data} strong={index === 3}>{word}</Word>)}
    <Label x={264} y={54} anchor="start" size={13} tone={tone.model}>head 1: what is</Label><Label x={264} y={71} anchor="start" size={13} tone={tone.model}>“it”? 70% sensor</Label>
    <Label x={264} y={172} anchor="start" size={13} tone={tone.check}>head 2: the word</Label><Label x={264} y={189} anchor="start" size={13} tone={tone.check}>before, 80%</Label>
  </>;
}

const scores = [[0, 2, 1], [1, 1, 5], [0, 1, 1]];
function CausalMask() {
  const words = ['pump', 'runs', 'hot'];
  return <>
    {[0, 1].map(side => {
      const left = side ? 256 : 52;
      return <g key={side}>
        <Label x={left + 66} y={18} size={13}>{side ? 'shares after softmax' : 'scores'}</Label>
        {words.map((word, index) => <g key={word}>
          <Label x={left + 22 + index * 44} y={40} size={13} tone={c.muted}>{word}</Label>
          {side === 0 && <Label x={left - 6} y={70 + index * 38} anchor="end" size={13} tone={tone.positive}>{word}</Label>}
        </g>)}
        <NumberGrid x={left} y={46} w={44} h={38} rows={side ? scores.map((row, index) => softmax(row.map((value, column) => column > index ? -Infinity : value))) : scores}
          look={(row, column, value) => column > row ? { tone: c.axis, fill: 0, dash: '4 3', text: side ? '0' : '' }
            : side ? { tone: tone.model, fill: value * 0.6, text: Math.round(value * 100) + '%' } : { tone: tone.data }} />
        {side === 0 && scores.flatMap((row, i) => row.map((value, j) => j > i && <g key={`${i}:${j}`}>
          <Label x={left + 22 + j * 44} y={61 + i * 38} size={13} mono halo="none" tone={c.muted}>{value}</Label>
          <Label x={left + 22 + j * 44} y={78 + i * 38} size={13} mono halo="none">−∞</Label>
        </g>))}
      </g>;
    })}
    <Arrow x1={194} y1={103} x2={246} y2={103} color={tone.model} width={2.4} />
    <Label x={118} y={182} size={13}>dashed: replaced by −∞</Label>
    <Label x={322} y={182} size={13}>each row adds to 100%</Label>
  </>;
}

function OrderLost() {
  const rows = [['heater', 'warms', 'sensor'], ['sensor', 'warms', 'heater']];
  return <>{rows.map((words, row) => {
    const y = 26 + row * 58;
    return <g key={row}>
      {words.map((word, index) => <Word key={word} x={8 + index * 72} y={y} w={66} colour={word === 'heater' ? tone.positive : word === 'warms' ? tone.model : tone.data}>{word}</Word>)}
      <Arrow x1={226} y1={y + 14} x2={262} y2={y + 14 + (row ? -18 : 18)} color={c.axis} />
    </g>;
  })}
  <rect x="268" y="16" width="124" height="96" rx="8" fill={c.plot} stroke={c.axis} strokeDasharray="5 3" strokeWidth="1.6" />
  <Word x={278} y={26} w={58} colour={tone.positive}>heater</Word><Word x={326} y={76} w={58} colour={tone.data}>sensor</Word><Word x={300} y={51} w={56} colour={tone.model}>warms</Word>
  <Label x={330} y={134} size={13}>same bag of words</Label><Label x={108} y={134} size={13}>opposite meanings</Label></>;
}

function Dial({ x, y, r = 28, hands, name }) {
  return <g>
    <circle cx={x} cy={y} r={r} fill={c.plot} stroke={c.axis} strokeWidth="1.5" />
    {hands.map(([degrees, colour, dash], index) => {
      const angle = degrees * Math.PI / 180;
      return <Arrow key={index} x1={x} y1={y} x2={x + Math.cos(angle) * (r - 2)} y2={y - Math.sin(angle) * (r - 2)} color={colour} width={2.8} dashed={dash} />;
    })}
    {name && <Label x={x} y={y + r + 17} size={13}>{name}</Label>}
  </g>;
}

const Gap = ({ x, y, from, to, r = 14 }) => {
  const at = degrees => [x + Math.cos(degrees * Math.PI / 180) * r, y - Math.sin(degrees * Math.PI / 180) * r];
  return <path d={`M${at(from).join(' ')}A${r} ${r} 0 0 0 ${at(to).join(' ')}`} fill="none" stroke={tone.check} strokeWidth="3.4" />;
};

function TurningArrows() {
  return <>
    <Label x={8} y={18} anchor="start" size={13}>each place in the text turns the arrow by 30°</Label>
    {range(6).map(index => <Dial key={index} x={38 + index * 65} y={60} hands={[[index * 30, tone.data]]} name={String(index)} />)}
    <Label x={200} y={124} size={13} tone={c.muted}>place in the text</Label>
    {[[1, 3], [6, 8]].map(([a, b], index) => {
      const x = 58 + index * 196;
      return <g key={a}>
        <Dial x={x} y={178} r={38} hands={[[a * 30, tone.data, '5 3'], [b * 30, tone.positive]]} />
        <Gap x={x} y={178} from={a * 30} to={b * 30} r={20} />
        <Label x={x + 50} y={168} anchor="start" size={13}>places {a} and {b}</Label><Label x={x + 50} y={188} anchor="start" size={13} tone={tone.check}>60° apart</Label>
      </g>;
    })}
  </>;
}

function FastAndSlowDials() {
  const speeds = [['fast pair', 1], ['slower', 0.1], ['slowest', 0.01]];
  return <>
    {[1, 4, 8].map((place, column) => <Label key={place} x={156 + column * 72} y={18} size={13} tone={c.muted}>place {place}</Label>)}
    <Label x={362} y={18} size={13} tone={c.muted}>per place</Label>
    {speeds.map(([name, speed], row) => <g key={name}>
      <Label x={108} y={61 + row * 64} anchor="end" size={13}>{name}</Label>
      {[1, 4, 8].map((place, column) => <Dial key={place} x={156 + column * 72} y={56 + row * 64} r={26} hands={[[place * speed * 180 / Math.PI, tone.data]]} />)}
      <Label x={362} y={61 + row * 64} size={13} mono>{(speed * 180 / Math.PI).toFixed(row ? 1 : 0)}°</Label>
    </g>)}
  </>;
}

function DecoderBlock() {
  const plus = x => <g><circle cx={x} cy="96" r="14" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Label x={x} y={102} size={18}>+</Label></g>;
  return <>
    <Wire d="M6 96H30M78 96H88M158 96H168" tone={tone.model} width={2.4} />
    <Box x={30} y={76} w={48} h={40} lines={['norm']} tone={tone.limit} />
    <Box x={88} y={70} w={76} h={52} lines={['attention', 'mix words']} size={13} tone={tone.model} />
    <Wire d="M194 96H214M262 96H272M348 96H354" tone={tone.model} width={2.4} />
    <Box x={214} y={76} w={48} h={40} lines={['norm']} tone={tone.limit} />
    <Box x={272} y={70} w={76} h={52} lines={['SwiGLU', 'each word']} size={13} tone={tone.positive} />
    {plus(180)}{plus(367)}
    <Wire d="M16 96V40H180V70" tone={tone.check} width={3.4} /><Arrow x1={180} y1={62} x2={180} y2={80} color={tone.check} width={3.4} />
    <Wire d="M202 96V40H367V70" tone={tone.check} width={3.4} /><Arrow x1={367} y1={62} x2={367} y2={80} color={tone.check} width={3.4} />
    <Label x={98} y={30} size={13} tone={tone.check}>shortcut</Label><Label x={285} y={30} size={13} tone={tone.check}>shortcut</Label>
    <Arrow x1={381} y1={96} x2={396} y2={96} color={tone.model} width={2.4} />
    <Label x={98} y={148} size={13}>1. read other words</Label><Label x={300} y={148} size={13}>2. work on each word alone</Label>
  </>;
}

function CacheReuse() {
  return <>{[0, 1].map(cached => {
    const left = 44 + cached * 200;
    return <g key={cached}>
      <Label x={left + 72} y={18} size={13}>{cached ? 'with a cache' : 'without a cache'}</Label>
      {range(6).map(step => <g key={step}>
        {cached === 0 && <Label x={left - 8} y={46 + step * 24} anchor="end" size={13} mono tone={c.muted}>{step + 1}</Label>}
        {range(step + 1).map(word => {
          const fresh = !cached || word === step;
          return <rect key={word} x={left + word * 24} y={30 + step * 24} width="21" height="21" rx="2" fill={fresh ? tone.positive : tone.check} fillOpacity={fresh ? 0.5 : 0.14} stroke={fresh ? tone.positive : tone.check} strokeWidth="1.4" />;
        })}
      </g>)}
      <Label x={left + 72} y={194} size={14}>{cached ? '6 calculated' : '21 calculated'}</Label>
    </g>;
  })}<Label x={8} y={18} anchor="start" size={13} tone={c.muted}>step</Label></>;
}

function SharedHeads() {
  return <>{[8, 2].map((count, side) => {
    const left = 12 + side * 200;
    return <g key={count}>
      <Label x={left + 88} y={18} size={13}>{side ? 'four share one' : 'one each'}</Label>
      {range(8).map(index => <Wire key={index} d={`M${left + 11 + index * 22} 58L${left + (Math.floor(index * count / 8) + 0.5) * 176 / count} 104`} tone={c.axis} width={1.6} />)}
      {range(8).map(index => <circle key={index} cx={left + 11 + index * 22} cy="48" r="9" fill={tone.positive} fillOpacity=".4" stroke={tone.positive} strokeWidth="1.6" />)}
      {range(count).map(index => <rect key={index} x={left + (index + 0.5) * 176 / count - 9} y="104" width="18" height="30" rx="3" fill={tone.check} fillOpacity=".4" stroke={tone.check} strokeWidth="1.6" />)}
      <Label x={left + 88} y={158} size={13} tone={tone.check}>{count} sets to store</Label>
    </g>;
  })}<Label x={200} y={184} size={13} tone={tone.positive}>eight query heads in both</Label></>;
}

function SplitWidth() {
  return <>{[1, 4].map((heads, side) => {
    const left = 40 + side * 194;
    return <g key={heads}>
      <Label x={left + 66} y={18} size={13}>{heads === 1 ? 'one head' : 'four heads'}</Label>
      {range(64).map(index => {
        const [row, column] = [Math.floor(index / 8), index % 8];
        const head = Math.floor(column * heads / 8);
        return <rect key={index} x={left + column * 16 + (heads > 1 ? head * 5 : 8)} y={30 + row * 16} width="14" height="14" rx="1.5" fill={[tone.model, tone.check, tone.data, tone.limit][head]} fillOpacity=".4" stroke={[tone.model, tone.check, tone.data, tone.limit][head]} />;
      })}
      <Label x={left + 72} y={180} size={14}>{heads === 1 ? '8 × 8 = 64' : '4 × (8 × 2) = 64'}</Label>
    </g>;
  })}<Label x={200} y={202} size={13} tone={c.muted}>weights in one projection of width 8</Label></>;
}

const merges = [
  [['p', 'u', 'm', 'p'], ['p', 'u', 'm', 'p', 's'], ['p', 'u', 'm', 'p', 'i', 'n', 'g']],
  [['pu', 'm', 'p'], ['pu', 'm', 'p', 's'], ['pu', 'm', 'p', 'i', 'n', 'g']],
  [['pum', 'p'], ['pum', 'p', 's'], ['pum', 'p', 'i', 'n', 'g']],
  [['pump'], ['pump', 's'], ['pump', 'i', 'n', 'g']],
];
function PairMerges() {
  const notes = ['start', 'join p + u', 'join pu + m', 'join pum + p'];
  return <>{merges.map((words, row) => {
    const y = 14 + row * 48;
    let x = 96;
    return <g key={row}>
      <Label x={88} y={y + 19} anchor="end" size={13} tone={row ? tone.model : c.muted}>{notes[row]}</Label>
      {words.map((pieces, word) => {
        x += word ? 10 : 0;
        return pieces.map((piece, index) => {
          const w = 5 + piece.length * 10;
          const left = x;
          x += w + 1;
          return <g key={`${word}:${index}`}>
            <rect x={left} y={y} width={w} height="28" rx="2.5" fill={piece.length > 1 ? tone.model : tone.data} fillOpacity={piece.length > 1 ? 0.32 : 0.1} stroke={piece.length > 1 ? tone.model : tone.data} strokeWidth="1.2" />
            <Label x={left + w / 2} y={y + 19} size={13} mono halo="none">{piece}</Label>
          </g>;
        });
      })}
      <Label x={392} y={y + 19} anchor="end" size={13} mono>{words.flat().length}</Label>
    </g>;
  })}<Label x={392} y={208} anchor="end" size={13} tone={c.muted}>pieces in total</Label></>;
}

function NextPiece() {
  const words = ['The', 'pump', 'is', 'hot'];
  const chances = ['1/2', '1/4', '1/8'];
  return <>
    <Label x={8} y={20} anchor="start" size={13}>text the model has seen</Label><Label x={196} y={20} anchor="start" size={13}>real next word and its chance</Label>
    {chances.map((chance, row) => {
      const y = 32 + row * 44;
      const share = 1 / 2 ** (row + 1);
      return <g key={chance}>
        {words.slice(0, row + 1).map((word, index) => <Word key={word} x={[8, 50, 106][index]} y={y} w={[38, 52, 28][index]}>{word}</Word>)}
        <Arrow x1={142} y1={y + 14} x2={190} y2={y + 14} color={tone.model} />
        <Word x={196} y={y} w={54} colour={tone.check} strong>{words[row + 1]}</Word>
        <rect x="260" y={y + 4} width="90" height="20" rx="3" fill="none" stroke={c.grid} strokeWidth="1.5" /><rect x="260" y={y + 4} width={90 * share} height="20" rx="3" fill={tone.model} fillOpacity=".5" stroke={tone.model} />
        <Label x={374} y={y + 19} size={13} mono>{chance}</Label>
      </g>;
    })}
    <Label x={200} y={186} size={13}>typical chance 1/4, so perplexity is 4</Label>
  </>;
}

function OneSideOrBoth() {
  const words = [['The', 38], ['pump', 54], ['?', 42], ['hot', 42], ['today', 56]];
  return <>{['next-word model: reads the left side', 'masked model: reads both sides'].map((name, row) => {
    const y = 40 + row * 82;
    let x = 40;
    const places = words.map(([word, w]) => { const left = x; x += w + 18; return [word, left, w]; });
    return <g key={name}>
      <Label x={8} y={y - 14} anchor="start" size={13}>{name}</Label>
      {places.map(([word, left, w], index) => {
        const hidden = row === 0 && index > 2;
        return hidden ? <g key={word}><rect x={left} y={y} width={w} height="28" rx="4" fill="none" stroke={c.axis} strokeDasharray="4 3" /><Cross x={left + w / 2} y={y + 14} size={5} tone={c.axis} /></g>
          : <Word key={word} x={left} y={y} w={w} colour={index === 2 ? tone.check : tone.data} strong={index === 2}>{word}</Word>;
      })}
      <Arrow x1={places[0][1]} y1={y + 40} x2={places[2][1] - 2} y2={y + 40} color={tone.model} width={2.4} />
      {row === 1 && <Arrow x1={places[4][1] + 56} y1={y + 40} x2={places[2][1] + 44} y2={y + 40} color={tone.model} width={2.4} />}
    </g>;
  })}</>;
}

const budget = 1.2e21;
function SameBudgetCurve() {
  const log = Math.log10;
  // The optimum for this budget is 1.98 billion, so 2 billion stands for it.
  const best = 2;
  const tokens = size => budget / 6 / (size * 1e9) / 1e9;
  const plans = [[0.5, '0.5 billion', 'start', 12, -20], [best, '2 billion', 'start', 12, -20], [10, '10 billion', 'end', -12, 22]];
  return <Chart box={[58, 34, 386, 206]} xDomain={[-0.7, 1.7]} yDomain={[0.5, 3.1]} xTicks={[[0, '1'], [1, '10']]} yTicks={[[1, '10'], [2, '100'], [3, '1,000']]} xLabel="model size (billions of parameters)" yLabel="training tokens (billions)"
    over={(x, y) => plans.map(([size, name, anchor, dx, dy]) => <g key={name}>
      <Label x={x(log(size)) + dx} y={y(log(tokens(size))) + dy} anchor={anchor} size={13}>{name}, {Math.round(tokens(size)).toLocaleString('en-GB')} billion tokens</Label>
      <Label x={x(log(size)) + dx} y={y(log(tokens(size))) + dy + 17} anchor={anchor} size={13} tone={size === best ? tone.check : tone.error}>loss {scalingLoss(size * 1e9, budget).loss.toFixed(2)}{size === best ? ', the lowest' : ''}</Label>
    </g>)}>
    {(x, y) => <>
      <Curve points={[-0.7, 1.7].map(power => [power, log(tokens(10 ** power))])} x={x} y={y} width={2.8} />
      {plans.map(([size]) => <Case key={size} x={x(log(size))} y={y(log(tokens(size)))} r={7} fill={size === best ? tone.check : tone.model} />)}
    </>}
  </Chart>;
}

const silu = value => value / (1 + Math.exp(-value));
function SwigluGate() {
  const [signal, gate] = [[2, -1, 1], [1.5, 2, 0]];
  const bent = signal.map(silu);
  const passed = bent.map((value, index) => value * gate[index]);
  const show = (value, digits) => value.toFixed(digits).replace('-', '−');
  const cells = (x, y, values, colour, digits) => <NumberGrid x={x} y={y} w={52} h={30} rows={[values]} look={(_, column, value) => ({ tone: colour, fill: Math.min(0.55, Math.abs(value) * 0.18), text: show(value, digits) })} />;
  return <>
    <Box x={116} y={8} w={168} h={30} lines={['numbers for one token']} tone={tone.data} size={13} />
    <Arrow x1={160} y1={40} x2={112} y2={62} color={tone.data} /><Arrow x1={240} y1={40} x2={288} y2={62} color={tone.data} />
    <Label x={102} y={52} anchor="end" size={13}>× W₁</Label><Label x={298} y={52} anchor="start" size={13}>× W₃</Label>
    {cells(22, 66, signal, tone.model, 0)}{cells(222, 66, gate, tone.positive, 1)}
    <Arrow x1={100} y1={98} x2={100} y2={122} color={tone.model} /><Label x={110} y={115} anchor="start" size={13} tone={tone.model}>SiLU bend</Label>
    {cells(22, 126, bent, tone.model, 2)}
    <Label x={300} y={118} size={13} tone={tone.positive}>gate: up, up, shut</Label>
    <Wire d="M178 141H186M300 126V141H214" /><circle cx="200" cy="141" r="13" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Label x={200} y={147} size={16}>×</Label>
    <Arrow x1={200} y1={155} x2={200} y2={174} color={c.ink} />
    {cells(122, 178, passed, tone.check, 2)}
    <Arrow x1={200} y1={210} x2={200} y2={228} color={c.axis} /><Label x={200} y={246} size={13}>× W₂, back to the token’s usual width</Label>
  </>;
}

function BudgetSplit() {
  const best = scalingOptimum(budget) / 1e9;
  const loss = size => scalingLoss(size * 1e9, budget);
  const small = size => 1.69 + 406.4 / (size * 1e9) ** 0.34;
  const few = size => 1.69 + 410.7 / loss(size).tokens ** 0.28;
  const log = Math.log10;
  const line = fn => sample(power => fn(10 ** power), -1, 1.7, 90);
  return <Chart box={[42, 34, 386, 188]} xDomain={[-1, 1.7]} yDomain={[1.6, 2.7]} xTicks={[[-1, '0.1'], [0, '1'], [1, '10']]} yTicks={[1.8, 2.2, 2.6]} xLabel="model size (billions of parameters)" yLabel="predicted loss (nats)"
    over={(x, y) => <>
      <Label x={x(log(best))} y={y(loss(best).loss) - 13} size={13} tone={tone.check}>best about {best.toFixed(1)}</Label>
      <Label x={x(1.66)} y={y(2.06)} anchor="end" size={13} tone={tone.limit}>too little data</Label>
      <Label x={x(1.66)} y={y(1.66)} anchor="end" size={13} tone={tone.data}>too small a model</Label>
    </>}>
    {(x, y) => <>
      <Curve points={line(small)} x={x} y={y} stroke={tone.data} dash="7 4" /><Curve points={line(few)} x={x} y={y} stroke={tone.limit} dash="2 4" />
      <Curve points={line(size => loss(size).loss)} x={x} y={y} width={3} />
      <Case x={x(log(best))} y={y(loss(best).loss)} r={6} fill={tone.check} />
    </>}
  </Chart>;
}

function TokeniserTrap() {
  const rows = [['small pieces', ['over', 'heat', 'ed', 'pump'], '1/4', 'perplexity 4'], ['large pieces', ['overheated', 'pump'], '1/16', 'perplexity 16']];
  return <>{rows.map(([name, pieces, chance, result], row) => {
    const y = 44 + row * 86;
    const w = 256 / pieces.length;
    return <g key={name}>
      <Label x={8} y={y - 12} anchor="start" size={13}>{name}</Label>
      {pieces.map((piece, index) => <g key={piece}>
        <Word x={8 + index * w} y={y} w={w - 6}>{piece}</Word>
        <Label x={8 + index * w + (w - 6) / 2} y={y + 46} size={13} mono tone={tone.model}>{chance}</Label>
      </g>)}
      <Label x={334} y={y + 12} size={13} tone={tone.error}>{result}</Label><Label x={334} y={y + 34} size={13} tone={tone.check}>text: 1/256</Label>
    </g>;
  })}</>;
}

export default {
  'two-heads': [202, TwoHeads],
  'causal-mask': [194, CausalMask],
  'order-lost': [146, OrderLost],
  'turning-arrows': [226, TurningArrows],
  'fast-and-slow-dials': [220, FastAndSlowDials],
  'genai-tf-arch': [160, DecoderBlock],
  'swiglu-gate': [256, SwigluGate],
  'cache-reuse': [204, CacheReuse],
  'shared-heads': [194, SharedHeads],
  'split-width': [212, SplitWidth],
  'pair-merges': [218, PairMerges],
  'next-piece': [198, NextPiece],
  'one-side-or-both': [174, OneSideOrBoth],
  'same-budget-shapes': [248, SameBudgetCurve],
  'genai-tf-scaling': [230, BudgetSplit],
  'tokeniser-trap': [186, TokeniserTrap],
};
