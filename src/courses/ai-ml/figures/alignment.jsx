import React from 'react';
import { Arrow, Box, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { passAtK } from '../labs/evaluation-model.js';
import { Case, Cells, Chart, Curve, sample, tone } from '../drawing.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);
const logistic = x => 1 / (1 + Math.exp(-x));

function Card({ x, y, w, h = 46, colour, lines, strong = false }) {
  return <Box x={x} y={y} w={w} h={h} lines={lines} tone={colour} strong={strong} size={13} />;
}

function OnePreference() {
  return <>
    <Label x={104} y={18} size={13}>two answers</Label><Label x={240} y={18} size={13}>score</Label>
    <Card x={8} y={28} w={192} colour={tone.check} strong lines={['“Open at 9, on the website”', 'verified']} />
    <Card x={8} y={92} w={192} colour={tone.error} lines={['“Probably around 10”', 'a guess']} />
    <Label x={240} y={57} size={18} mono>2</Label><Label x={240} y={121} size={18} mono>1</Label>
    <Wire d="M258 51H272V115H258M272 83H284" /><Label x={308} y={88} size={14} mono>+1</Label>
    <Arrow x1={326} y1={83} x2={346} y2={83} color={tone.model} />
    <Label x={370} y={88} size={15} mono tone={tone.model}>73%</Label>
    <Label x={300} y={166} size={13}>chance the first is preferred</Label>
  </>;
}

function PreferenceCurve() {
  return <Chart box={[44, 32, 384, 176]} xDomain={[-4, 4]} yDomain={[0, 1.02]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="score of the preferred answer minus the other" yLabel="predicted chance of this preference"
    over={(x, y) => <>
      <Label x={x(0) - 10} y={y(0.5) - 8} anchor="end" size={13}>equal scores</Label>
      <Label x={x(1) + 10} y={y(0.731) + 16} anchor="start" size={13} tone={tone.check}>1 apart: 73%</Label>
      <Label x={x(3)} y={y(0.953) + 28} anchor="start" size={13} tone={tone.check}>3: 95%</Label>
    </>}>
    {(x, y) => <><Curve points={sample(logistic, -4, 4)} x={x} y={y} width={2.8} />{[0, 1, 3].map(value => <Case key={value} x={x(value)} y={y(logistic(value))} r={6} fill={tone.check} />)}</>}
  </Chart>;
}

function RewardHacking() {
  const real = drift => 1.6 * drift - 0.36 * drift ** 2;
  const spots = [[1, 1.6 / 0.72, tone.check], [2, 4, tone.error]];
  return <>
    <Chart box={[24, 34, 384, 164]} xDomain={[0, 4.6]} yDomain={[0, 6]} xLabel="distance from the reference model →" yLabel="score (sketch, no scale)"
      over={(x, y) => <>
        <Label x={x(2.5)} y={y(4.6)} anchor="end" size={13} tone={tone.limit}>reward model’s score</Label>
        <Label x={x(3)} y={y(2.05)} anchor="start" size={13} tone={tone.check}>real quality</Label>
        {spots.map(([name, at, colour]) => <g key={name}><circle cx={x(at)} cy={y(real(at))} r="10" fill={c.plot} stroke={colour} strokeWidth="2.4" /><Label x={x(at)} y={y(real(at)) + 5} size={13} halo="none">{name}</Label></g>)}
      </>}>
      {(x, y) => <><Curve points={[[0, 0], [4.6, 5.9]]} x={x} y={y} stroke={tone.limit} dash="7 4" width={2.8} /><Curve points={sample(real, 0, 4.4)} x={x} y={y} stroke={tone.check} width={2.8} /></>}
    </Chart>
    <Label x={8} y={208} anchor="start" size={13}>Question: is pump 4 safe to start?</Label>
    {[['1', '“Yes. The leak was fixed at 08:10.”', 'useful', tone.check], ['2', '“Great question! Yes, absolutely, 100%!”', 'only pleasing', tone.error]].map(([name, answer, verdict, colour], index) => <g key={name}>
      <circle cx="18" cy={231 + index * 28} r="10" fill={c.plot} stroke={colour} strokeWidth="2.4" /><Label x={18} y={236 + index * 28} size={13} halo="none">{name}</Label>
      <Label x={36} y={236 + index * 28} anchor="start" size={13}>{answer}</Label><Label x={392} y={236 + index * 28} anchor="end" size={13} tone={colour}>{verdict}</Label>
    </g>)}
  </>;
}

const reference = [0.4, 0.3, 0.2, 0.1];
const pulled = beta => {
  const weights = reference.map((share, index) => share * Math.exp(index / beta));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map(weight => weight / total);
};
function PenaltyLeash() {
  return <>{[['reference', reference], ['penalty β = 2', pulled(2)], ['penalty β = 0.3', pulled(0.3)]].map(([name, shares], panel) => {
    const left = 12 + panel * 130;
    return <g key={name}>
      <Label x={left + 57} y={18} size={13}>{name}</Label>
      <Wire d={`M${left} 150H${left + 116}`} />
      {shares.map((share, index) => <g key={index}>
        <rect x={left + 3 + index * 28} y={150 - share * 104} width="24" height={share * 104} fill={index === 3 ? tone.error : tone.model} fillOpacity=".45" stroke={index === 3 ? tone.error : tone.model} />
        <Label x={left + 15 + index * 28} y={144 - share * 104} size={13} mono>{Math.round(share * 100)}</Label>
        <Label x={left + 15 + index * 28} y={168} size={13} mono tone={c.muted}>{index}</Label>
      </g>)}
    </g>;
  })}<Label x={200} y={190} size={13} tone={c.muted}>reward score of each answer, share in %</Label></>;
}

function LogLine({ y, name, from, to, colour }) {
  const px = value => 100 + (value + 28) * 27;
  const moved = to - from;
  return <g>
    <Label x={8} y={y + 5} anchor="start" size={13} tone={colour}>{name}</Label>
    <Wire d={`M${px(-28)} ${y}H${px(-17.4)}`} />
    <circle cx={px(from)} cy={y} r="6" fill={c.plot} stroke={c.ink} strokeWidth="2" />
    <Arrow x1={px(from) + Math.sign(moved) * 8} y1={y} x2={px(to)} y2={y} color={colour} width={4} />
    <Label x={px((from + to) / 2)} y={y - 11} size={13} mono tone={colour}>{moved > 0 ? '+' : '−'}{Math.abs(moved)}</Label>
    <Label x={px(from)} y={y + 24} size={13} mono>{String(from).replace('-', '−')}</Label><Label x={px(to)} y={y + 24} size={13} mono>{String(to).replace('-', '−')}</Label>
  </g>;
}

function PreferenceUpdate() {
  return <>
    <Label x={238} y={18} size={13} tone={c.muted}>log-probability of the whole answer</Label>
    <LogLine y={54} name="preferred" from={-20} to={-18} colour={tone.check} /><LogLine y={116} name="rejected" from={-19} to={-24} colour={tone.error} />
    <Label x={200} y={172} size={14} mono>0.1 × (2 − (−5)) = 0.7</Label>
    <Label x={200} y={196} size={13} tone={tone.model}>the model now favours the right one: 67%</Label>
  </>;
}

function BothFall() {
  return <>
    <Label x={238} y={18} size={13} tone={c.muted}>log-probability of the whole answer</Label>
    <LogLine y={54} name="preferred" from={-20} to={-22} colour={tone.check} /><LogLine y={116} name="rejected" from={-19} to={-27} colour={tone.error} />
    <Label x={200} y={174} size={13}>gap grows by 6, yet both answers are now less likely</Label>
  </>;
}

function SmallFindsLarge() {
  return <>
    <Label x={12} y={20} anchor="start" size={13} tone={tone.positive}>question</Label>
    <Box x={8} y={30} w={112} h={50} lines={['Pump 4: what', 'is the limit?']} tone={tone.positive} size={13} />
    <Label x={272} y={20} size={13} tone={tone.check}>parent section</Label>
    <rect x="152" y="30" width="240" height="138" rx="6" fill={tone.check} fillOpacity=".07" stroke={tone.check} strokeWidth="2" />
    <Label x={272} y={54} size={13}>Highest bearing temperature, °C</Label>
    {[['Pump 3', '80'], ['Pump 4', '75'], ['Pump 5', '85']].map(([name, limit], row) => <g key={name}>
      <rect x="168" y={66 + row * 32} width="208" height="26" rx="3" fill={tone.data} fillOpacity={row === 1 ? 0.3 : 0.06} stroke={tone.data} strokeWidth={row === 1 ? 2.4 : 1} />
      <Label x={184} y={84 + row * 32} anchor="start" size={13} halo="none">{name}</Label>
      <Label x={360} y={84 + row * 32} anchor="end" size={13} mono halo="none">{limit}</Label>
    </g>)}
    <Wire d="M64 82V111H154" tone={tone.positive} /><Arrow x1={150} y1={111} x2={166} y2={111} color={tone.positive} />
    <Label x={74} y={130} anchor="start" size={13}>1. match</Label>
    <Arrow x1={272} y1={170} x2={272} y2={196} color={tone.check} />
    <Label x={284} y={188} anchor="start" size={13}>2. pass on</Label>
    <Box x={152} y={198} w={240} h={36} lines={['language model']} tone={tone.model} size={13} />
  </>;
}

function PullTogether() {
  const at = (degrees, radius = 78) => [106 + Math.cos(degrees * Math.PI / 180) * radius, 104 - Math.sin(degrees * Math.PI / 180) * radius];
  const points = [['query', 62, 62, tone.positive], ['its passage', 14, 44, tone.check], ['other', 96, 124, tone.error], ['other', 28, 4, tone.error], ['other', 205, 205, tone.error]];
  return <>{[0, 1].map(after => <g key={after} transform={`translate(${after * 196} 0)`}>
    <Label x={106} y={16} size={13}>{after ? 'after training' : 'before'}</Label>
    <circle cx="106" cy="104" r="78" fill="none" stroke={c.grid} strokeWidth="1.6" />
    {points.map(([name, before, later, colour], index) => {
      const angle = after ? later : before;
      const [x, y] = at(angle);
      return <g key={index}><Wire d={`M106 104L${x} ${y}`} tone={colour} width={index < 2 ? 3 : 1.6} dash={index > 1 ? '5 4' : undefined} />
        <circle cx={x} cy={y} r="7" fill={colour} stroke={c.plot} strokeWidth="2" /></g>;
    })}
  </g>)}
  {[['query', tone.positive, 16], ['its passage', tone.check, 104], ['other passages', tone.error, 226]].map(([name, colour, x]) => <g key={name}><circle cx={x} cy="205" r="6" fill={colour} /><Label x={x + 12} y={210} anchor="start" size={13}>{name}</Label></g>)}</>;
}

const keyword = ['oil', 'seal', 'fan', 'heat', 'wire'];
const meaning = ['heat', 'oil', 'seal', 'fan', 'wire'];
function FuseRanks() {
  const score = word => 1 / (61 + keyword.indexOf(word)) + 1 / (61 + meaning.indexOf(word));
  const fused = [...keyword].sort((a, b) => score(b) - score(a));
  const row = index => 34 + index * 34;
  return <>
    {[['meaning', meaning, 6, 80], ['combined', fused, 146, 124], ['keywords', keyword, 314, 80]].map(([name, list, x, w]) => <g key={name}>
      <Label x={x + w / 2} y={20} size={13}>{name}</Label>
      {list.map((word, index) => <g key={word}>
        <rect x={x} y={row(index)} width={w} height="27" rx="4" fill={word === 'oil' ? tone.check : tone.data} fillOpacity={word === 'oil' ? 0.35 : 0.08} stroke={word === 'oil' ? tone.check : tone.data} strokeWidth={word === 'oil' ? 2.2 : 1.2} />
        <Label x={x + (w > 100 ? 34 : w / 2)} y={row(index) + 18} size={13} halo="none">{index + 1} {word}</Label>
        {w > 100 && <Label x={x + 90} y={row(index) + 18} size={13} mono halo="none">{score(word).toFixed(4)}</Label>}
      </g>)}
    </g>)}
    {['oil', 'heat'].map(word => <g key={word}>
      <Wire d={`M88 ${row(meaning.indexOf(word)) + 13}L144 ${row(fused.indexOf(word)) + 13}`} tone={word === 'oil' ? tone.check : c.axis} width={word === 'oil' ? 3 : 1.6} />
      <Wire d={`M312 ${row(keyword.indexOf(word)) + 13}L272 ${row(fused.indexOf(word)) + 13}`} tone={word === 'oil' ? tone.check : c.axis} width={word === 'oil' ? 3 : 1.6} />
    </g>)}
  </>;
}

function SmallWorld() {
  const levels = [[40, [[90, 0], [330, 0]]], [104, [[90, 0], [190, 6], [330, 0]]], [170, [[60, 6], [90, -8], [135, 8], [190, -4], [235, 10], [285, -6], [330, 6], [370, -8]]]];
  const line = [[90, 40], [330, 40], [330, 104], [330, 176], [285, 164]];
  return <>
    {levels.map(([y, nodes], level) => <g key={y}>
      <path d={`M36 ${y + 20}L62 ${y - 18}H398L372 ${y + 20}Z`} fill={tone.data} fillOpacity=".05" stroke={c.grid} strokeWidth="1.4" />
      {nodes.slice(1).map(([x, dy], index) => <Wire key={x} d={`M${nodes[index][0]} ${y + nodes[index][1]}L${x} ${y + dy}`} tone={c.axis} width={1.2} />)}
      {nodes.map(([x, dy]) => <circle key={x} cx={x} cy={y + dy} r="6" fill={tone.data} fillOpacity=".5" stroke={tone.data} />)}
      <Label x={8} y={y + 5} anchor="start" size={13} tone={c.muted}>{['few', 'more', 'all'][level]}</Label>
    </g>)}
    {line.slice(1).map(([x, y], index) => <Arrow key={index} x1={line[index][0]} y1={line[index][1]} x2={x} y2={y} color={tone.model} width={3} />)}
    <circle cx="90" cy="40" r="7" fill={tone.model} /><Label x={90} y={27} size={13} tone={tone.model}>start</Label>
    <circle cx="266" cy="172" r="6" fill={tone.positive} stroke={c.plot} /><Label x={240} y={208} size={13} tone={tone.positive}>query</Label><Wire d="M247 197L262 178" tone={tone.positive} width={1.6} />
  </>;
}

function ApartOrTogether() {
  const question = ['why', 'is', 'it', 'hot'];
  const passage = ['oil', 'too', 'thin'];
  const strip = (words, x, colour, y, w = 40) => words.map((word, index) => <g key={index}><rect x={x + index * w} y={y} width={w - 4} height="26" rx="3" fill={colour} fillOpacity=".14" stroke={colour} /><Label x={x + index * w + (w - 4) / 2} y={y + 18} size={13} halo="none">{word}</Label></g>);
  return <>
    <Label x={8} y={18} anchor="start" size={13}>first search: read apart, compare two summaries</Label>
    {strip(question, 8, tone.positive, 30)}{strip(passage, 276, tone.data, 30)}
    <Arrow x1={86} y1={60} x2={86} y2={80} color={tone.positive} /><Arrow x1={334} y1={60} x2={334} y2={80} color={tone.data} />
    <Cells x={60} y={84} count={4} size={12} toneAt={() => [tone.positive]} /><Cells x={307} y={84} count={4} size={12} toneAt={() => [tone.data]} />
    <Wire d="M122 90H300" tone={tone.model} dash="5 4" /><Label x={211} y={82} size={13} tone={tone.model}>one comparison</Label>
    <Label x={8} y={130} anchor="start" size={13}>reranker: read together, compare every word</Label>
    {question.flatMap((_, from) => passage.map((__, to) => <Wire key={`${from}${to}`} d={`M${138 + from * 40} 168L${158 + to * 40} 206`} tone={tone.model} width={from === 3 || to === 2 ? 2 : 0.8} />))}
    {strip(question, 120, tone.positive, 142)}{strip(passage, 140, tone.data, 206)}
  </>;
}

function FirstHit() {
  return <>
    <Label x={196} y={18} size={13} tone={c.muted}>top five results for each question</Label><Label x={362} y={18} size={13}>1 ÷ rank</Label>
    {[1, 4, null].map((rank, query) => <g key={query}>
      <Label x={84} y={54 + query * 46} anchor="end" size={13}>question {query + 1}</Label>
      {range(5).map(index => <g key={index}>
        <rect x={96 + index * 42} y={34 + query * 46} width="36" height="32" rx="4" fill={index + 1 === rank ? tone.check : c.axis} fillOpacity={index + 1 === rank ? 0.3 : 0.05} stroke={index + 1 === rank ? tone.check : c.axis} strokeWidth="1.5" />
        {index + 1 === rank ? <Tick x={114 + index * 42} y={50 + query * 46} /> : <Label x={114 + index * 42} y={55 + query * 46} size={13} mono tone={c.muted}>{index + 1}</Label>}
      </g>)}
      <Label x={362} y={55 + query * 46} size={14} mono tone={rank ? tone.check : tone.error}>{rank ? (1 / rank).toFixed(2) : '0'}</Label>
    </g>)}
    <Label x={200} y={194} size={13}>found: 2 of 3 = 67%. Average of 1 ÷ rank: 0.42</Label>
  </>;
}

function LostInTheMiddle() {
  const rate = place => 0.52 + 0.26 * ((place - 11) / 10) ** 2 + (place < 11 ? 0.05 * (11 - place) / 10 : 0);
  return <Chart box={[24, 34, 384, 160]} xDomain={[1, 20]} yDomain={[0.4, 0.9]} xTicks={[[1, 'first'], [10, 'middle'], [19, 'last']]} xLabel="where the useful passage sits in the prompt" yLabel="answers right (sketch, no scale)">
    {(x, y) => <><Curve points={sample(rate, 1, 20)} x={x} y={y} stroke={tone.check} width={3} /><Case x={x(11)} y={y(rate(11))} r={6} fill={tone.error} /></>}
  </Chart>;
}

function OverlapTrap() {
  const target = ['the', 'pump', 'is', 'safe', 'to', 'start'];
  const answers = [[['the', 'pump', 'is', 'not', 'safe', 'to', 'start'], false], [['you', 'may', 'start', 'the', 'pump'], true]];
  const strip = (words, y, look) => { let x = 8; return words.map((word, index) => { const w = 12 + word.length * 8; const left = x; x += w + 5; const [colour, fill] = look(word); return <g key={index}><rect x={left} y={y} width={w} height="26" rx="4" fill={colour} fillOpacity={fill} stroke={colour} /><Label x={left + w / 2} y={y + 18} size={13} halo="none">{word}</Label></g>; }); };
  return <>
    <Label x={8} y={18} anchor="start" size={13}>reference answer</Label>{strip(target, 26, () => [tone.data, 0.12])}
    {answers.map(([words, right], index) => {
      const y = 86 + index * 62;
      return <g key={index}>
        <Label x={8} y={y - 8} anchor="start" size={13} tone={right ? tone.check : tone.error}>{right ? 'right, but uses half of the words' : 'wrong, but uses every word'}</Label>
        {strip(words, y, word => target.includes(word) ? [tone.model, 0.3] : [c.axis, 0.03])}
        {right ? <Tick x={372} y={y + 13} size={9} /> : <Cross x={372} y={y + 13} size={8} />}
      </g>;
    })}
  </>;
}

function LeakedQuestions() {
  return <>
    <rect x="8" y="30" width="196" height="150" rx="8" fill={tone.data} fillOpacity=".06" stroke={tone.data} strokeWidth="1.6" /><Label x={106} y={20} size={13}>training text from the web</Label>
    {range(30).map(index => <Wire key={index} d={`M${20 + index % 3 * 62} ${44 + Math.floor(index / 3) * 14}h${38 + index * 7 % 14}`} tone={c.grid} width={3} />)}
    {[[34, 58], [120, 88], [62, 132]].map(([x, y], index) => <g key={index}><rect x={x} y={y} width="40" height="26" rx="4" fill={c.plot} /><rect x={x} y={y} width="40" height="26" rx="4" fill={tone.error} fillOpacity=".25" stroke={tone.error} strokeWidth="1.8" /><Label x={x + 20} y={y + 18} size={13} halo="none">Q{[1, 3, 4][index]}</Label></g>)}
    <Label x={306} y={20} size={13}>public test</Label>
    {range(5).map(index => { const seen = [0, 2, 3].includes(index); return <g key={index}><rect x="244" y={30 + index * 31} width="42" height="26" rx="4" fill={seen ? tone.error : tone.check} fillOpacity=".22" stroke={seen ? tone.error : tone.check} strokeWidth="1.8" /><Label x={265} y={48 + index * 31} size={13} halo="none">Q{index + 1}</Label><Label x={296} y={48 + index * 31} anchor="start" size={13} tone={seen ? tone.error : tone.check}>{seen ? 'already seen' : 'really new'}</Label></g>; })}
  </>;
}

function SubsetsWithAPass() {
  const share = passAtK(10, 2, 3);
  return <>
    <Label x={8} y={20} anchor="start" size={13}>10 answers from the model, 2 pass the tests</Label>
    {range(10).map(index => <g key={index}><circle cx={26 + index * 38.5} cy="48" r="15" fill={index === 3 || index === 7 ? tone.check : c.axis} fillOpacity={index === 3 || index === 7 ? 0.35 : 0.08} stroke={index === 3 || index === 7 ? tone.check : c.axis} strokeWidth="1.8" />
      {index === 3 || index === 7 ? <Tick x={26 + index * 38.5} y={48} /> : <Cross x={26 + index * 38.5} y={48} size={4} tone={c.axis} />}</g>)}
    <Label x={8} y={92} anchor="start" size={13}>every way to pick 3 of them: 120 squares</Label>
    <Cells x={9} y={102} count={120} columns={24} size={13.8} gap={2} toneAt={index => index < 120 * share - 1e-9 ? [tone.check] : [c.axis, false]} />
    <Label x={8} y={204} anchor="start" size={13} tone={tone.check}>64 include a pass</Label><Label x={392} y={204} anchor="end" size={14} mono>64 ÷ 120 = 53%</Label>
  </>;
}

function SwapTheOrder() {
  return <>{[['A', 'B'], ['B', 'A']].map((pair, row) => {
    const y = 34 + row * 66;
    return <g key={row}>
      <Label x={8} y={y + 24} anchor="start" size={13}>round {row + 1}</Label>
      {pair.map((name, index) => <Card key={name} x={76 + index * 82} y={y} w={74} h={38} colour={name === 'A' ? tone.data : tone.model} lines={[`answer ${name}`]} strong={index === 0} />)}
      <Arrow x1={236} y1={y + 19} x2={270} y2={y + 19} color={c.axis} />
      <Label x={330} y={y + 24} size={13}>judge picks {pair[0]}</Label>
    </g>;
  })}
  <Label x={113} y={20} size={13} tone={c.muted}>shown first</Label><Label x={200} y={166} size={13} tone={tone.error}>It follows the order, so count this pair as a tie.</Label></>;
}

function JudgeCorrection() {
  const cell = (index, colour, filled) => [colour, filled];
  return <>
    <Label x={92} y={18} size={13}>people: 60 of 100 pass</Label><Label x={304} y={18} size={13}>judge: 66 of 100 pass</Label>
    <Cells x={14} y={28} count={100} columns={10} size={13} gap={2.6} toneAt={index => cell(index, index < 60 ? tone.check : c.axis, index < 60)} />
    <Cells x={226} y={28} count={100} columns={10} size={13} gap={2.6} toneAt={index => index < 54 ? [tone.check] : index < 60 ? [tone.error, false, '3 2'] : index < 72 ? [tone.error] : [c.axis, false]} />
    <Arrow x1={178} y1={104} x2={216} y2={104} color={c.axis} />
    <rect x="14" y="196" width="13" height="13" rx="2" fill="none" stroke={tone.error} strokeDasharray="3 2" /><Label x={34} y={207} anchor="start" size={13}>6 good ones failed</Label>
    <rect x="214" y="196" width="13" height="13" rx="2" fill={tone.error} fillOpacity=".45" stroke={tone.error} /><Label x={234} y={207} anchor="start" size={13}>12 bad ones passed</Label>
  </>;
}

function BeyondChance() {
  const px = value => 20 + value * 360;
  return <>
    <Label x={px(0)} y={24} anchor="start" size={13} tone={c.muted}>share of answers on which judge and people agree</Label>
    <rect x={px(0)} y="40" width={180} height="40" fill={c.axis} fillOpacity=".15" stroke={c.axis} /><rect x={px(0.5)} y="40" width={126} height="40" fill={tone.check} fillOpacity=".4" stroke={tone.check} /><rect x={px(0.85)} y="40" width={54} height="40" fill="none" stroke={c.axis} strokeDasharray="4 3" />
    <Label x={px(0.25)} y={65} size={13}>luck alone 50%</Label><Label x={px(0.675)} y={65} size={13}>extra 35%</Label>
    {[0, 0.5, 0.85, 1].map(value => <Label key={value} x={px(value)} y={100} size={13} mono tone={c.muted}>{value * 100}</Label>)}
    <Wire d={`M${px(0.5)} 116V124H${px(1)}V116`} /><Label x={px(0.75)} y={144} size={13}>room above luck: 50%</Label>
    <Label x={200} y={174} size={14} mono>κ = 35 ÷ 50 = 0.7</Label>
  </>;
}

export default {
  'one-preference': [178, OnePreference],
  'preference-curve': [220, PreferenceCurve],
  'reward-hacking': [276, RewardHacking],
  'penalty-leash': [200, PenaltyLeash],
  'genai-aa-rlhf': [208, PreferenceUpdate],
  'both-fall': [186, BothFall],
  'small-finds-large': [242, SmallFindsLarge],
  'pull-together': [220, PullTogether],
  'genai-aa-rag': [208, FuseRanks],
  'small-world': [214, SmallWorld],
  'apart-or-together': [240, ApartOrTogether],
  'first-hit': [204, FirstHit],
  'lost-in-the-middle': [204, LostInTheMiddle],
  'overlap-trap': [182, OverlapTrap],
  'leaked-questions': [192, LeakedQuestions],
  'genai-aa-eval': [214, SubsetsWithAPass],
  'swap-the-order': [178, SwapTheOrder],
  'judge-correction': [218, JudgeCorrection],
  'beyond-chance': [186, BeyondChance],
};
