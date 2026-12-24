import React from 'react';
import { Arrow, Box, c, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { clipWindow, reusedRatios } from '../labs/advanced/operations-models.js';
import { Case, Cells, Chart, Curve, groupTones, sample, tone } from '../drawing.jsx';

const range = count => Array.from({ length: count }, (_, index) => index);
const signed = (value, digits = 0) => (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value).toFixed(digits);

function Bar({ x, base, w, value, scale, colour, text, dash }) {
  const h = Math.abs(value) * scale;
  const top = value < 0 ? base : base - h;
  return <g>
    <rect x={x} y={top} width={w} height={h} rx="2" fill={colour} fillOpacity={dash ? 0 : 0.4} stroke={colour} strokeWidth="1.5" strokeDasharray={dash} />
    {text && <Label x={x + w / 2} y={value < 0 ? top + h + 16 : top - 7} size={13} mono>{text}</Label>}
  </g>;
}

function DiscountedRun() {
  const rewards = [2, 1, 4];
  return <>
    {['now', 'one step later', 'two steps later'].map((when, index) => {
      const x = 12 + index * 104;
      const share = 0.5 ** index;
      return <g key={when}>
        <Label x={x + 44} y={18} size={13}>{when}</Label>
        <Bar x={x + 6} base={124} w={34} value={rewards[index]} scale={20} colour={tone.data} dash="4 3" text={String(rewards[index])} />
        <Bar x={x + 48} base={124} w={34} value={rewards[index] * share} scale={20} colour={tone.model} text={String(rewards[index] * share)} />
        <Label x={x + 44} y={146} size={13} mono tone={c.muted}>× {share}</Label>
      </g>;
    })}
    <Wire d="M8 124H316" />
    <Label x={360} y={86} size={13}>return</Label><Label x={360} y={112} size={20} mono tone={tone.model}>3.5</Label>
    <Label x={200} y={174} size={13} mono>2 + 0.5 + 1 = 3.5</Label>
  </>;
}

function AgentLoop() {
  return <>
    <Box x={20} y={70} w={130} h={64} lines={['Controller', 'the agent']} tone={tone.model} strong />
    <Box x={250} y={70} w={130} h={64} lines={['Battery and grid', 'the environment']} tone={tone.data} size={13} strong />
    <Wire d="M85 70V34H315" tone={tone.model} width={2.4} /><Arrow x1={315} y1={34} x2={315} y2={68} color={tone.model} width={2.4} />
    <Label x={200} y={24} size={13} tone={tone.model}>action: release energy</Label>
    <Wire d="M315 134V170H85" tone={tone.data} width={2.4} /><Arrow x1={85} y1={170} x2={85} y2={136} color={tone.data} width={2.4} />
    <Label x={200} y={164} size={13} tone={tone.check}>reward: +2</Label>
    <Label x={200} y={190} size={13} tone={tone.data}>new state: charge 60% → 40%</Label>
  </>;
}

function DiscountFade() {
  return <Chart box={[46, 32, 384, 170]} xDomain={[0, 30]} yDomain={[0, 1.04]} xTicks={[0, 10, 20, 30]} yTicks={[0, 0.5, 1]} xLabel="steps until the reward arrives" yLabel="value today of a reward of 1"
    over={(x, y) => <>
      <Label x={x(24)} y={y(0.786) - 14} size={13} tone={groupTones[0]}>γ = 0.99</Label>
      <Label x={x(9)} y={y(0.44)} anchor="start" size={13} tone={groupTones[3]}>γ = 0.9</Label>
      <Label x={x(4)} y={y(0.12)} anchor="start" size={13} tone={groupTones[1]}>γ = 0.5</Label>
    </>}>
    {(x, y) => [[0.99, 0], [0.9, 3], [0.5, 1]].map(([gamma, index]) => <Curve key={gamma} points={sample(step => gamma ** step, 0, 30)} x={x} y={y} stroke={groupTones[index]} dash={[undefined, '3 4', undefined, '8 4'][index]} />)}
  </Chart>;
}

function OneStepAhead() {
  return <>
    <Box x={6} y={76} w={84} h={48} lines={['state', 'low charge']} tone={tone.data} />
    <Arrow x1={90} y1={100} x2={120} y2={100} color={tone.model} /><circle cx="134" cy="100" r="11" fill={tone.model} fillOpacity=".3" stroke={tone.model} strokeWidth="2" /><Label x={134} y={138} size={13} tone={tone.model}>charge</Label>
    {[[44, '80%', 'price is low', '1', 10, 8], [156, '20%', 'price jumps', '−1', 5, 0.7]].map(([y, chance, name, reward, next, share]) => <g key={y}>
      <Arrow x1={145} y1={100} x2={196} y2={y} color={c.axis} />
      <Label x={160} y={y === 44 ? 56 : 158} size={13} mono>{chance}</Label>
      <Box x={200} y={y - 26} w={118} h={52} lines={[name, `${reward} + 0.9 × ${next}`]} tone={tone.data} size={13} />
      <Label x={360} y={y + 5} size={14} mono>{share.toFixed(1)}</Label>
    </g>)}
    <Label x={360} y={100} size={13} tone={c.muted}>+</Label>
    <Wire d="M334 192H386" /><Label x={360} y={210} size={16} mono tone={tone.model}>8.7</Label>
    <Label x={322} y={210} anchor="end" size={13}>value of choosing “charge” here</Label>
  </>;
}

function ValuesSpreadBack() {
  const rounds = [[0, 0, 0, 1], [0, 0, 0.9, 1], [0, 0.81, 0.9, 1], [0.73, 0.81, 0.9, 1]];
  return <>{rounds.map((values, row) => <g key={row}>
    <Label x={8} y={48 + row * 42} anchor="start" size={13}>round {row + 1}</Label>
    {values.map((value, index) => <g key={index}>
      <rect x={82 + index * 56} y={26 + row * 42} width="52" height="34" rx="3" fill={tone.model} fillOpacity={value * 0.5} stroke={value ? tone.model : c.axis} strokeWidth="1.3" />
      <Label x={108 + index * 56} y={48 + row * 42} size={13} mono halo="none">{value}</Label>
    </g>)}
    <rect x="310" y={26 + row * 42} width="76" height="34" rx="3" fill={tone.check} fillOpacity=".3" stroke={tone.check} strokeWidth="1.6" /><Label x={348} y={48 + row * 42} size={13} halo="none">goal +1</Label>
  </g>)}</>;
}

function HalfwayUpdate() {
  const px = value => 40 + (value - 3.5) * 104;
  return <>
    <Wire d={`M${px(3.5)} 92H${px(6.8)}`} width={2.4} />
    {[4, 5, 6].map(value => <g key={value}><Wire d={`M${px(value)} 86V98`} /><Label x={px(value)} y={116} size={13} mono tone={c.muted}>{value}</Label></g>)}
    <Wire d={`M${px(4)} 62V52H${px(6.2)}V62`} tone={tone.error} /><Label x={px(5.1)} y={42} size={13} tone={tone.error}>surprise: +2.2</Label>
    <Arrow x1={px(4) + 9} y1={76} x2={px(5.1) - 9} y2={76} color={tone.model} width={3} />
    <Case x={px(4)} y={76} r={7} fill={c.axis} /><Case x={px(5.1)} y={76} r={7} fill={tone.model} /><Case x={px(6.2)} y={76} r={7} fill={tone.check} />
    <Label x={px(4)} y={142} size={13}>old guess 4.0</Label><Label x={px(5.1)} y={164} size={13} tone={tone.model}>new guess 5.1</Label><Label x={px(6.2)} y={142} size={13} tone={tone.check}>target 6.2</Label>
    <Wire d={`M${px(5.1)} 98V148`} tone={tone.model} dash="3 3" />
  </>;
}

function TryOrTrust() {
  const random = new Set([7, 18, 23, 36, 41, 52, 68, 74, 85, 91]);
  return <>
    <Cells x={16} y={16} count={100} columns={10} size={14} gap={2} toneAt={index => random.has(index) ? [tone.positive] : [tone.model, true]} />
    <rect x="206" y="44" width="14" height="14" rx="2" fill={tone.model} fillOpacity=".45" stroke={tone.model} /><Label x={230} y={56} anchor="start" size={13}>90 moves: best so far</Label>
    <rect x="206" y="84" width="14" height="14" rx="2" fill={tone.positive} fillOpacity=".45" stroke={tone.positive} /><Label x={230} y={96} anchor="start" size={13}>10 moves: any action</Label>
    <Label x={206} y={136} anchor="start" size={14} mono>ε = 0.1</Label>
  </>;
}

function EndlessSum() {
  return <Chart box={[46, 32, 384, 170]} xDomain={[0, 40]} yDomain={[0, 30]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 10, 20, 30]} xLabel="steps so far, each with a reward of 1" yLabel="total so far"
    over={(x, y) => <><Label x={x(22)} y={y(26)} anchor="end" size={13} tone={tone.error}>γ = 1 never stops</Label><Label x={x(39)} y={y(10) - 9} anchor="end" size={13} tone={tone.model}>γ = 0.9 settles at 10</Label></>}>
    {(x, y) => <><Curve points={[[0, 0], [40, 40]]} x={x} y={y} stroke={tone.error} dash="7 4" /><Curve points={sample(step => 10 * (1 - 0.9 ** step), 0, 40)} x={x} y={y} width={2.8} /></>}
  </Chart>;
}

function NudgeUp() {
  const actions = [['hold', 0.5, 0.65], ['release', 0.3, 0.21], ['charge', 0.2, 0.14]];
  return <>
    {actions.map(([name, before, after], index) => {
      const x = 16 + index * 92;
      return <g key={name}>
        <Bar x={x} base={150} w={34} value={before} scale={180} colour={c.axis} dash="4 3" text={String(Math.round(before * 100))} />
        <Bar x={x + 38} base={150} w={34} value={after} scale={180} colour={tone.model} text={String(Math.round(after * 100))} />
        <Label x={x + 36} y={170} size={13}>{name}</Label>
      </g>;
    })}
    <Wire d="M10 150H284" /><Label x={142} y={192} size={13} tone={c.muted}>chance of each action, in %</Label>
    <Label x={342} y={44} size={13}>expected 3</Label><Label x={342} y={66} size={13}>got 4</Label><Label x={342} y={92} size={14} tone={tone.check}>advantage +1</Label>
    <Wire d="M296 108H388" /><Label x={342} y={132} size={13}>ratio for “hold”</Label><Label x={342} y={154} size={13} mono>65 ÷ 50 = 1.3</Label>
  </>;
}

function PushFromOneSample() {
  const policy = [0.5, 0.3, 0.2];
  return <>{[1, -1].map((advantage, panel) => {
    const left = 14 + panel * 200;
    return <g key={advantage}>
      <Label x={left + 86} y={18} size={13} tone={advantage > 0 ? tone.check : tone.error}>{advantage > 0 ? 'better than expected' : 'worse than expected'}</Label>
      <Wire d={`M${left} 104H${left + 172}`} />
      {policy.map((share, index) => {
        const push = advantage * (Number(index === 0) - share);
        return <g key={index}><Bar x={left + 12 + index * 56} base={104} w={36} value={push} scale={100} colour={index === 0 ? tone.model : c.axis} text={signed(push, 1)} />
          <Label x={left + 30 + index * 56} y={196} size={13} tone={index === 0 ? tone.model : c.ink}>{['tried', 'other', 'other'][index]}</Label></g>;
      })}
    </g>;
  })}</>;
}

function SubtractBaseline() {
  return <>{[['raw returns push everything up', [9, 10, 11], 9], ['minus the usual 10', [-1, 0, 1], 44]].map(([name, values, scale], panel) => {
    const left = 14 + panel * 200;
    const base = panel ? 96 : 142;
    return <g key={name}>
      <Label x={left + 86} y={18} size={13}>{name}</Label><Wire d={`M${left} ${base}H${left + 172}`} />
      {values.map((value, index) => <g key={index}>
        <Bar x={left + 12 + index * 56} base={base} w={36} value={value} scale={scale} colour={value < 0 ? tone.error : tone.check} text={panel ? signed(value) : String(value)} />
        <Label x={left + 30 + index * 56} y={184} size={13} tone={c.muted}>try {index + 1}</Label>
      </g>)}
    </g>;
  })}</>;
}

function ActorAndCritic() {
  return <>
    <Box x={6} y={76} w={72} h={46} lines={['state']} tone={tone.data} />
    <Wire d="M78 99H92M92 44V154" /><Arrow x1={92} y1={44} x2={112} y2={44} color={c.axis} /><Arrow x1={92} y1={154} x2={112} y2={154} color={c.axis} />
    <Box x={114} y={20} w={116} h={48} lines={['Actor', 'chooses “hold”']} tone={tone.model} strong />
    <Box x={114} y={130} w={116} h={48} lines={['Critic', 'expects 3']} tone={tone.check} strong />
    <Arrow x1={230} y1={44} x2={276} y2={44} color={tone.model} /><Label x={330} y={49} size={13}>result is 4</Label>
    <Arrow x1={330} y1={60} x2={330} y2={84} color={c.axis} /><Wire d="M230 154H262V101" tone={tone.check} /><Arrow x1={262} y1={101} x2={278} y2={101} color={tone.check} />
    <Box x={280} y={86} w={104} h={32} lines={['4 − 3 = +1']} tone={tone.check} />
    <Wire d="M330 118V198H172" tone={tone.error} dash="5 4" /><Arrow x1={172} y1={198} x2={172} y2={181} color={tone.error} />
    <Label x={296} y={216} size={13}>expect more next time</Label>
    <Wire d="M280 94H172" tone={tone.error} dash="5 4" /><Arrow x1={172} y1={94} x2={172} y2={71} color={tone.error} />
    <Label x={186} y={114} size={13}>do it more</Label>
  </>;
}

function BlendOfSurprises() {
  return <>{[0, 0.5, 0.95].map((lambda, panel) => {
    const left = 12 + panel * 130;
    return <g key={lambda}>
      <Label x={left + 57} y={18} size={13} mono>λ = {lambda}</Label><Wire d={`M${left} 132H${left + 116}`} />
      {range(6).map(step => {
        const weight = (0.99 * lambda) ** step;
        return <rect key={step} x={left + 3 + step * 19} y={132 - weight * 96} width="15" height={weight * 96} fill={tone.model} fillOpacity=".4" stroke={weight > 0.004 ? tone.model : 'none'} strokeWidth="1.4" />;
      })}
      <Label x={left + 57} y={152} size={13}>{['next step only', 'a short look', 'a long look'][panel]}</Label>
    </g>;
  })}<Label x={200} y={178} size={13} tone={c.muted}>weight of the surprise 0, 1, 2 … 5 steps ahead</Label></>;
}

function ClippedGain() {
  const clip = ratio => Math.min(1.2, Math.max(0.8, ratio));
  return <>{[[2, [0, 3.4], [0, 1, 2, 3], 1.35, '2.40'], [-2, [-3.4, 0], [-3, -2, -1, 0], 0.65, '−1.60']].map(([advantage, domain, ticks, at, text], panel) => <g key={advantage} transform={`translate(${panel * 200} 0)`}>
    <Chart box={[30, 52, 188, 166]} xDomain={[0.5, 1.6]} yDomain={domain} xTicks={[[0.8, '0.8'], [1.2, '1.2']]} yTicks={ticks} xLabel="new chance ÷ old"
      over={(x, y) => <Label x={x(at) + (panel ? 6 : 0)} y={y(Math.min(at * advantage, clip(at) * advantage)) + (panel ? 32 : 24)} size={13} mono>{text}</Label>}>
      {(x, y) => <>
        <Curve points={[[0.5, 0.5 * advantage], [1.6, 1.6 * advantage]]} x={x} y={y} stroke={c.axis} dash="4 4" width={1.8} />
        <Curve points={sample(ratio => Math.min(ratio * advantage, clip(ratio) * advantage), 0.5, 1.6, 110)} x={x} y={y} width={2.8} />
        <Case x={x(at)} y={y(Math.min(at * advantage, clip(at) * advantage))} r={6} fill={tone.model} />
      </>}
    </Chart>
    <Label x={108} y={18} size={13} tone={panel ? tone.error : tone.check}>{panel ? 'bad action (−2)' : 'good action (+2)'}</Label>
    <Label x={108} y={38} size={13} tone={c.muted}>{panel ? 'flat below 0.8' : 'flat above 1.2'}</Label>
  </g>)}</>;
}

function FreshRuns() {
  const px = ratio => 24 + (ratio - 0.4) / 1.2 * 352;
  return <>{[2, 20].map((updates, row) => {
    const base = 104 + row * 118;
    const ratios = reusedRatios(updates);
    const outside = ratios.filter(ratio => ratio < clipWindow[0] || ratio > clipWindow[1]).length;
    const stacked = {};
    return <g key={updates}>
      <Label x={8} y={base - 82} anchor="start" size={13}>after {updates} updates</Label>
      <Label x={392} y={base - 82} anchor="end" size={13} tone={outside ? tone.error : tone.check}>{outside} of {ratios.length} outside</Label>
      <rect x={px(clipWindow[0])} y={base - 72} width={px(clipWindow[1]) - px(clipWindow[0])} height="72" fill={tone.limit} fillOpacity=".12" />
      <Wire d={`M${px(clipWindow[0])} ${base - 72}V${base}M${px(clipWindow[1])} ${base - 72}V${base}`} tone={tone.limit} dash="5 4" />
      <Wire d={`M16 ${base}H384`} />
      {ratios.map((ratio, index) => {
        const column = Math.round(px(ratio) / 9);
        stacked[column] = (stacked[column] ?? 0) + 1;
        const inside = ratio >= clipWindow[0] && ratio <= clipWindow[1];
        return <circle key={index} cx={column * 9} cy={base - stacked[column] * 7.4 + 2} r="3.6" fill={inside ? tone.model : tone.error} />;
      })}
      {[0.6, 0.8, 1, 1.2, 1.4].map(ratio => <Label key={ratio} x={px(ratio)} y={base + 18} size={13} mono tone={c.muted}>{ratio}</Label>)}
    </g>;
  })}<Label x={200} y={262} size={13} tone={c.muted}>new chance ÷ old chance, one dot for each recorded action</Label></>;
}

export default {
  'discounted-run': [188, DiscountedRun],
  'rlprod-rl-mdp': [204, AgentLoop],
  'discount-fade': [212, DiscountFade],
  'one-step-ahead': [220, OneStepAhead],
  'values-spread-back': [196, ValuesSpreadBack],
  'halfway-update': [176, HalfwayUpdate],
  'try-or-trust': [188, TryOrTrust],
  'endless-sum': [212, EndlessSum],
  'nudge-up': [202, NudgeUp],
  'rlprod-rl-pg': [206, PushFromOneSample],
  'subtract-baseline': [194, SubtractBaseline],
  'actor-and-critic': [224, ActorAndCritic],
  'blend-of-surprises': [188, BlendOfSurprises],
  'clipped-gain': [208, ClippedGain],
  'fresh-runs': [272, FreshRuns],
};
