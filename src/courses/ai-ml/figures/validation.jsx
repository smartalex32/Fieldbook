import React from 'react';
import { Arrow, c, Cross, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Cells, Chart, Curve, tone } from '../drawing.jsx';
import { polynomialStudy } from '../labs/foundations/foundation-models.js';
import { bootstrapAccuracies, conformalRadius, winnerStudy } from '../labs/foundations/selection-models.js';

const degrees = [1, 3, 12].map(degree => [degree, polynomialStudy(degree, 60)]);
const short = value => value.toFixed(value < 0.1 ? 3 : 2);

function FitsAcrossSamples() {
  return <>{degrees.map(([degree, study], index) => {
    const left = 22 + index * 127;
    return <g key={degree}>
      <Label x={left + 58} y={18} size={13}>{'degree ' + degree}</Label>
      <Chart box={[left, 28, left + 117, 158]} xDomain={[-1, 1]} yDomain={[-2, 2]} xTicks={index < 2 ? [-1, 0] : [-1, 0, 1]} yTicks={index ? [] : [-1, 0, 1]}>
        {(x, y) => <>
          {study.fits.map((fit, draw) => <Curve key={draw} points={fit} x={x} y={y} width={1.1} opacity={0.65} />)}
          <Curve points={study.truth} x={x} y={y} stroke={tone.check} width={3} dash="6 4" />
        </>}
      </Chart>
      <Label x={left + 58} y={198} size={13}>{'bias² ' + short(study.bias)}</Label>
      <Label x={left + 58} y={216} size={13}>{'variance ' + short(study.variance)}</Label>
    </g>;
  })}</>;
}

function ErrorAddsUp() {
  const px = value => 20 + value * 70;
  return <>{[['Model A', [1.5, 2.25, 0.25], '4.00', 48], ['Model B', [1.5, 0.04, 2.8], '4.34', 116]].map(([name, parts, total, y]) => {
    let start = 0;
    return <g key={name}>
      <Label x={20} y={y - 9} anchor="start">{name}</Label>
      {parts.map((part, index) => {
        const at = start;
        start += part;
        const fill = [c.axis, tone.error, tone.model][index];
        return <g key={index}>
          <rect x={px(at)} y={y} width={px(part) - px(0)} height="32" fill={fill} fillOpacity=".28" stroke={fill} strokeWidth="1.4" />
          {part > 0.2 && <Label x={px(at + part / 2)} y={part < 1 ? y - 7 : y + 21} size={13} mono halo="none">{part.toFixed(2)}</Label>}
        </g>;
      })}
      <Label x={px(start) + 8} y={y + 21} anchor="start" size={13} mono>{'= ' + total}</Label>
    </g>;
  })}
  {[['noise', c.axis, 20], ['bias²', tone.error, 110], ['variance', tone.model, 200]].map(([name, fill, x]) => <g key={name}>
    <rect x={x} y="172" width="14" height="14" fill={fill} fillOpacity=".28" stroke={fill} strokeWidth="1.4" />
    <Label x={x + 21} y={184} anchor="start" size={13}>{name}</Label>
  </g>)}
  <Label x={px(2.2) - 10} y={210} size={13} tone={c.muted}>B has bias² of only 0.04 and still loses</Label></>;
}

function Blocks({ x, y, w, h = 26, kinds }) {
  const width = w / kinds.length;
  return <g>{kinds.map((kind, index) => {
    const fill = { train: tone.data, held: tone.check, pick: tone.limit, unused: c.axis }[kind];
    return <rect key={index} x={x + index * width} y={y} width={width - 4} height={h} rx="3" fill={fill} fillOpacity={kind === 'train' ? 0.14 : kind === 'unused' ? 0 : 0.5}
      stroke={fill} strokeWidth={kind === 'train' ? 1.3 : 2} strokeDasharray={kind === 'unused' ? '4 3' : undefined} />;
  })}</g>;
}

function Key({ y, items }) {
  return <g>{items.map(([name, kind, x]) => <g key={name}>
    <Blocks x={x} y={y - 11} w={18} h={14} kinds={[kind]} />
    <Label x={x + 20} y={y + 1} anchor="start" size={13}>{name}</Label>
  </g>)}</g>;
}

function FoldStrips() {
  return <>
    {[0, 1, 2, 3, 4].map(round => <g key={round}>
      <Label x={8} y={35 + round * 34} anchor="start" size={13}>{'round ' + (round + 1)}</Label>
      <Blocks x={72} y={17 + round * 34} w={240} kinds={[0, 1, 2, 3, 4].map(fold => fold === round ? 'held' : 'train')} />
      <Arrow x1={314} y1={30 + round * 34} x2={334} y2={30 + round * 34} color={tone.check} width={1.8} />
      <Label x={340} y={35 + round * 34} anchor="start" size={13} tone={tone.check}>{'score ' + (round + 1)}</Label>
    </g>)}
    <Label x={392} y={208} anchor="end" size={13}>report the average of the five</Label>
    <Key y={208} items={[['train', 'train', 8], ['held out', 'held', 72]]} />
  </>;
}

function GroupedFolds() {
  const mixed = [[1, 4], [0, 3], [2], [0, 5]];
  return <>
    <Label x={132} y={20} size={13}>rows shuffled</Label>
    <Label x={312} y={20} size={13}>whole pumps held out</Label>
    {mixed.map((held, pump) => <g key={pump}>
      <Label x={8} y={48 + pump * 34} anchor="start" size={13}>{'pump ' + 'ABCD'[pump]}</Label>
      <Blocks x={66} y={31 + pump * 34} w={138} h={24} kinds={Array.from({ length: 6 }, (_, row) => held.includes(row) ? 'held' : 'train')} />
      <Blocks x={246} y={31 + pump * 34} w={138} h={24} kinds={Array(6).fill(pump === 1 ? 'held' : 'train')} />
    </g>)}
    <Label x={132} y={184} size={13} tone={tone.error}>every pump on both sides</Label>
    <Label x={312} y={184} size={13} tone={tone.check}>pump B is truly new</Label>
    <Key y={212} items={[['training reading', 'train', 66], ['held-out reading', 'held', 246]]} />
  </>;
}

function ForwardFolds() {
  return <>
    {[2, 3, 4].map((cut, row) => <g key={cut}>
      <Label x={8} y={44 + row * 38} anchor="start" size={13}>{'round ' + (row + 1)}</Label>
      <Blocks x={76} y={26 + row * 38} w={312} kinds={Array.from({ length: 6 }, (_, month) => month < cut ? 'train' : month === cut ? 'held' : 'unused')} />
    </g>)}
    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, index) => <Label key={month} x={100 + index * 52} y={18} size={13} tone={c.muted}>{month}</Label>)}
    <Arrow x1={76} y1={146} x2={384} y2={146} color={c.axis} />
    <Label x={230} y={166} size={13} tone={c.muted}>time</Label>
    <Key y={190} items={[['train', 'train', 76], ['score', 'held', 156], ['not used yet', 'unused', 236]]} />
  </>;
}

function ScalerLeak() {
  const row = (y, leaking) => <g>
    <Blocks x={16} y={y} w={250} kinds={['train', 'train', 'train', 'train', 'held']} />
    <path d={`M18 ${y + 34}v7H${leaking ? 260 : 210}v-7`} fill="none" stroke={leaking ? tone.error : tone.model} strokeWidth="2.2" />
    <Arrow x1={leaking ? 139 : 114} y1={y + 41} x2={leaking ? 139 : 114} y2={y + 62} color={leaking ? tone.error : tone.model} />
    <Label x={leaking ? 139 : 114} y={y + 80} size={13} tone={leaking ? tone.error : tone.model}>mean and spread</Label>
  </g>;
  return <>
    <Label x={16} y={20} anchor="start" size={13}>Learned from every row</Label>
    {row(28, true)}
    <Cross x={296} y={42} /><Label x={312} y={47} anchor="start" size={13} tone={tone.error}>held-out</Label>
    <Label x={286} y={66} anchor="start" size={13} tone={tone.error}>rows help train</Label>
    <Label x={16} y={140} anchor="start" size={13}>Learned inside the training folds</Label>
    {row(148, false)}
    <Tick x={296} y={162} /><Label x={312} y={167} anchor="start" size={13} tone={tone.check}>held-out</Label>
    <Label x={286} y={186} anchor="start" size={13} tone={tone.check}>rows stay new</Label>
  </>;
}

function NestedFolds() {
  return <>
    <Label x={8} y={20} anchor="start" size={13}>Outer round 1</Label>
    <Blocks x={8} y={30} w={320} h={30} kinds={['train', 'train', 'train', 'train', 'held']} />
    <path d="M10 66L10 88M258 66L258 88" stroke={c.axis} strokeDasharray="4 3" />
    <Label x={8} y={108} anchor="start" size={13}>Inner rounds: try every setting</Label>
    {[0, 1, 2, 3].map(round => <Blocks key={round} x={8} y={118 + round * 26} w={252} h={20} kinds={[0, 1, 2, 3].map(fold => fold === round ? 'pick' : 'train')} />)}
    <Arrow x1={268} y1={168} x2={316} y2={168} color={tone.limit} />
    <Label x={322} y={164} anchor="start" size={13} tone={tone.limit}>best</Label>
    <Label x={322} y={181} anchor="start" size={13} tone={tone.limit}>setting</Label>
    <Arrow x1={294} y1={150} x2={294} y2={66} color={tone.check} />
    <Label x={302} y={98} anchor="start" size={13} tone={tone.check}>score once</Label>
    <Label x={302} y={115} anchor="start" size={13} tone={tone.check}>on unseen rows</Label>
    <Key y={246} items={[['outer test', 'held', 8], ['inner validation', 'pick', 104], ['train', 'train', 240]]} />
  </>;
}

const usefulness = x => Math.exp(-(((x - 0.68) / 0.09) ** 2));
const gridTrials = [1 / 6, 1 / 2, 5 / 6].flatMap(x => [1 / 6, 1 / 2, 5 / 6].map(y => [x, y]));
const randomTrials = [[0.07, 0.62], [0.18, 0.28], [0.29, 0.86], [0.38, 0.12], [0.47, 0.55], [0.58, 0.33], [0.7, 0.74], [0.81, 0.2], [0.94, 0.9]];

function GridAndRandom() {
  return <>{[['Grid', gridTrials, '3 values tried'], ['Random', randomTrials, '9 values tried']].map(([name, trials, note], index) => {
    const left = 18 + index * 200;
    const best = Math.max(...trials.map(([x]) => usefulness(x)));
    return <g key={name}>
      <Label x={left + 80} y={18}>{name + ', 9 runs'}</Label>
      <Chart box={[left, 30, left + 164, 86]} xDomain={[0, 1]} yDomain={[0, 1.15]}>
        {(x, y) => <>
          <Curve points={Array.from({ length: 81 }, (_, i) => [i / 80, usefulness(i / 80)])} x={x} y={y} stroke={tone.check} />
          {trials.map(([a], trial) => <circle key={trial} cx={x(a)} cy={y(usefulness(a))} r="4.5" fill={usefulness(a) === best ? tone.model : tone.data} stroke={c.plot} />)}
        </>}
      </Chart>
      <Chart box={[left, 100, left + 164, 206]} xDomain={[0, 1]} yDomain={[0, 1]}>
        {(x, y) => trials.map(([a, b], trial) => <g key={trial}>
          <Wire d={`M${x(a)} ${y(b)}V${y(1)}`} tone={tone.data} width={1} dash="3 3" />
          <circle cx={x(a)} cy={y(b)} r="5" fill={usefulness(a) === best ? tone.model : tone.data} stroke={c.plot} />
        </g>)}
      </Chart>
      <Label x={left + 82} y={226} size={13} tone={c.muted}>setting that matters</Label>
      <Label x={left + 82} y={246} size={13}>{note}</Label>
    </g>;
  })}</>;
}

const bootstrap = bootstrapAccuracies(882, 1000, 1000).toSorted((a, b) => a - b);
function BootstrapSpread() {
  const bins = Array.from({ length: 20 }, (_, index) => {
    const from = 0.845 + index * 0.004;
    return [from, bootstrap.filter(value => value >= from - 1e-9 && value < from + 0.004 - 1e-9).length];
  });
  const [low, high] = [bootstrap[25], bootstrap[974]];
  return <Chart box={[44, 60, 384, 190]} xDomain={[0.845, 0.925]} yDomain={[0, 180]} xTicks={[[0.85, '85%'], [0.87, '87%'], [0.89, '89%'], [0.91, '91%']]} yTicks={[0, 80, 160]}
    xLabel="accuracy on one resampled test set" over={(x, y) => <>
      <Label x={8} y={20} anchor="start" size={13} tone={c.muted}>resamples (of 1,000)</Label>
      <path d={`M${x(low)} 50v-7H${x(high)}v7`} fill="none" stroke={tone.model} strokeWidth="2" />
      <Label x={x((low + high) / 2)} y={37} size={13} tone={tone.model}>{`middle 95%: ${(low * 100).toFixed(1)} to ${(high * 100).toFixed(1)}%`}</Label>
      <Wire d={`M${x(0.875)} 60V${y(0)}`} tone={tone.positive} width={2.4} dash="5 4" />
      <Label x={x(0.875) - 6} y={76} anchor="end" size={13} tone={tone.positive}>Model B 87.5%</Label>
    </>}>
    {(x, y) => bins.map(([from, count]) => {
      const inside = from >= low - 0.002 && from + 0.002 <= high;
      return <rect key={from} x={x(from) + 0.5} y={y(count)} width={x(0.849) - x(0.845) - 1} height={y(0) - y(count)} fill={tone.data} fillOpacity={inside ? 0.45 : 0.15} stroke={tone.data} strokeWidth=".8" />;
    })}
  </Chart>;
}

function DiscordantCases() {
  return <>
    <Label x={16} y={20} anchor="start" size={13}>440 cases: both models agree, so no evidence</Label>
    <Cells x={16} y={30} count={440} columns={55} size={5} gap={1.7} toneAt={() => [c.axis, false]} />
    <Label x={16} y={112} anchor="start" size={13} tone={tone.model}>only A is right: 42</Label>
    <Cells x={16} y={121} count={42} columns={21} size={11} gap={4} toneAt={() => [tone.model]} />
    <Label x={16} y={174} anchor="start" size={13} tone={tone.positive}>only B is right: 18</Label>
    <Cells x={16} y={183} count={18} columns={21} size={11} gap={4} toneAt={() => [tone.positive]} />
    <Label x={16} y={222} anchor="start" size={13} tone={c.muted}>luck alone would give about 30 each</Label>
  </>;
}

const residuals = [0.1, 0.3, 0.4, 0.6, 0.7, 0.9, 1, 1.2, 1.9];
function ConformalWidth() {
  const radius = conformalRadius(residuals, 0.2);
  const px = value => 30 + value * 170;
  const reading = value => 200 + (value - 30) * 70;
  return <>
    <Label x={16} y={20} anchor="start" size={13}>Nine calibration errors, smallest first</Label>
    <Wire d={`M${px(0)} 58H${px(2)}`} />
    {[0, 1, 2].map(value => <Label key={value} x={px(value)} y={84} size={13} mono tone={c.muted}>{value}</Label>)}
    {residuals.map((value, index) => <circle key={value} cx={px(value)} cy="58" r={index === 7 ? 7 : 5} fill={index === 7 ? tone.model : tone.error} stroke={c.plot} strokeWidth="1.4" />)}
    <Label x={px(radius)} y={44} size={13} tone={tone.model}>8th: 1.2</Label>
    <Label x={16} y={122} anchor="start" size={13}>New prediction 30, made this wide on each side</Label>
    <rect x={reading(30 - radius)} y="136" width={2 * radius * 70} height="26" rx="4" fill={tone.model} fillOpacity=".2" stroke={tone.model} strokeWidth="2" />
    <circle cx={reading(30)} cy="149" r="6" fill={tone.model} stroke={c.plot} />
    <Wire d="M40 172H360" />
    {[28.8, 30, 31.2].map(value => <Label key={value} x={reading(value)} y={192} size={13} mono>{value}</Label>)}
  </>;
}

function PooledRecall() {
  return <>
    <Label x={16} y={20} anchor="start" size={13}>Day shift: 92 of 95 faults caught</Label>
    <Cells x={16} y={30} count={95} columns={24} size={11} gap={4} toneAt={index => index < 92 ? [tone.positive] : [tone.error, false, '3 2']} />
    <Label x={16} y={116} anchor="start" size={13}>Night shift: 1 of 5 faults caught</Label>
    <Cells x={16} y={126} count={5} columns={24} size={11} gap={4} toneAt={index => index < 1 ? [tone.positive] : [tone.error, false, '3 2']} />
    <Label x={16} y={168} anchor="start" size={13}>Together: 93 of 100, which looks fine</Label>
    <Cells x={16} y={186} count={1} size={11} toneAt={() => [tone.positive]} /><Label x={34} y={196} anchor="start" size={13}>caught</Label>
    <Cells x={106} y={186} count={1} size={11} toneAt={() => [tone.error, false, '3 2']} /><Label x={124} y={196} anchor="start" size={13}>missed</Label>
  </>;
}

function BaseRates() {
  const height = 116;
  return <>{[['Group A', 100, 6.67], ['Group B', 300, 25.71]].map(([name, positives, falseRate], index) => {
    const left = 12 + index * 200;
    const split = positives / 1000 * 176;
    const base = 158;
    return <g key={name}>
      <Label x={left + 88} y={18}>{name}</Label>
      <rect x={left} y={base - height} width={split} height={height} fill={tone.positive} fillOpacity=".08" stroke={tone.positive} strokeWidth="1.4" />
      <rect x={left + split} y={base - height} width={176 - split} height={height} fill={tone.data} fillOpacity=".06" stroke={tone.data} strokeWidth="1.4" />
      <rect x={left} y={base - height * 0.6} width={split} height={height * 0.6} fill={tone.positive} fillOpacity=".55" />
      <rect x={left + split} y={base - height * falseRate / 100} width={176 - split} height={height * falseRate / 100} fill={tone.error} fillOpacity=".5" />
      <Label x={left + split + (176 - split) / 2} y={base - height * falseRate / 100 - 9} size={13} tone={tone.error}>{`${falseRate}% flagged`}</Label>
      <Label x={left} y={36} anchor="start" size={13} tone={tone.positive}>{positives}</Label>
      <Label x={left + 176} y={36} anchor="end" size={13} tone={tone.data}>{1000 - positives}</Label>
      <Label x={left + 88} y={178} size={13}>{index ? '180 right, 180 wrong flags' : '60 right, 60 wrong flags'}</Label>
    </g>;
  })}
  <rect x="12" y="194" width="13" height="13" fill={tone.positive} fillOpacity=".55" /><Label x={31} y={205} anchor="start" size={13}>faulty, flagged</Label>
  <rect x="212" y="194" width="13" height="13" fill={tone.error} fillOpacity=".5" /><Label x={231} y={205} anchor="start" size={13}>healthy, flagged</Label></>;
}

const searchSizes = [1, 2, 5, 10, 20, 40];
const searches = searchSizes.map(count => winnerStudy(count, 100));
function InnerOuterGap() {
  const last = searches.at(-1);
  return <Chart box={[48, 34, 330, 186]} xDomain={[-0.2, 5.2]} yDomain={[0.75, 0.92]} xTicks={searchSizes.map((count, index) => [index, String(count)])} yTicks={[[0.8, '80%'], [0.85, '85%'], [0.9, '90%']]} xLabel="settings tried" yLabel="average score of the chosen setting"
    over={(x, y) => <>
      <Label x={x(2.6)} y={y(0.9)} anchor="end" size={13} tone={tone.limit}>inner score</Label>
      <Label x={x(2.6)} y={y(0.765)} size={13} tone={tone.check}>outer score, new cases</Label>
      <Label x={342} y={(y(last.averageWinner) + y(last.averageFresh)) / 2 + 1} anchor="start" size={13} tone={tone.error}>luck:</Label>
      <Label x={342} y={(y(last.averageWinner) + y(last.averageFresh)) / 2 + 18} anchor="start" size={13} tone={tone.error}>{Math.round(100 * (last.averageWinner - last.averageFresh))} points</Label>
    </>}>
    {(x, y) => <>
      <Wire d={`M${x(5)} ${y(last.averageWinner)}V${y(last.averageFresh)}`} tone={tone.error} width={5} />
      <Curve points={searches.map((search, index) => [index, search.averageWinner])} x={x} y={y} stroke={tone.limit} width={2.8} />
      <Curve points={searches.map((search, index) => [index, search.averageFresh])} x={x} y={y} stroke={tone.check} width={2.8} dash="7 4" />
      {searches.map((search, index) => <g key={index}><circle cx={x(index)} cy={y(search.averageWinner)} r="5" fill={tone.limit} /><circle cx={x(index)} cy={y(search.averageFresh)} r="5" fill={tone.check} /></g>)}
    </>}
  </Chart>;
}

export default {
  'foundations-sup-gen': [226, FitsAcrossSamples],
  'error-adds-up': [220, ErrorAddsUp],
  'fold-strips': [220, FoldStrips],
  'grouped-folds': [224, GroupedFolds],
  'forward-folds': [202, ForwardFolds],
  'scaler-leak': [240, ScalerLeak],
  'nested-folds': [258, NestedFolds],
  'inner-outer-gap': [230, InnerOuterGap],
  'grid-and-random': [256, GridAndRandom],
  'bootstrap-spread': [236, BootstrapSpread],
  'discordant-cases': [232, DiscordantCases],
  'conformal-width': [202, ConformalWidth],
  'pooled-recall': [206, PooledRecall],
  'foundations-sup-eval': [214, BaseRates],
};
