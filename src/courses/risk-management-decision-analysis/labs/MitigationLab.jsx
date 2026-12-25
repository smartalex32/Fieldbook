import React, { useState } from 'react';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Guide, LabData, Mark, Note, percent, PlotStage, ProjectLab, Slider, StagePair, tone } from './parts.jsx';
import { mitigationTrade, optionValue, riskGate } from './mitigation-model.js';

const score = value => (Math.abs(value) < 1e-10 ? 0 : value).toFixed(4);
const colors = { baseline: c.axis, pumps: tone.work, feed: tone.change };

export default function MitigationLab() {
  const [shared, setShared] = useState(2);
  const [weight, setWeight] = useState(60);
  const { options, winners, margin, switchWeight } = mitigationTrade(shared / 100, weight / 100);
  const [current, pumps, feed] = options;
  const drawn = current.eligible ? options : [pumps, feed];
  const tieLabel = switchWeight === null ? 'No tie from 0–100%' : percent(switchWeight, 2);
  const passing = options.filter(option => option.eligible);
  const weights = [...new Set([0, weight / 100, switchWeight, 1].filter(value => value !== null))].sort((a, b) => a - b);

  return <ProjectLab
    result={!winners.length ? 'Every option is over the limit. No weight can fix that, so the design has to change.'
      : passing.length === 1 ? `One option is within the limit: ${passing[0].label.toLowerCase()}. The weight does not matter here.`
        : `${passing.length} options are within the limit. At this weight the highest score ${winners.length > 1 ? 'is shared by' : 'goes to'} ${winners.map(option => option.label.toLowerCase()).join(' and ')}.`}
    items={[
      ['Highest eligible value at this estimate', winners.length ? winners.map(option => option.label).join(' / ') : 'No option passes'],
      ['Hard gate', 'At most ' + percent(riskGate, 1) + ' per shift'],
      ['Risk + labour weights', weight + '% + ' + (100 - weight) + '% = 100%'],
      ['Split feed − better pumps', score(margin)],
      ['Pumps and split feed tie at', tieLabel],
    ]}
    caption="Better pumps cut each pump’s chance of failing from 10% to 5%. Split feed leaves the pumps alone and is assumed to cut the shared loss to a quarter. The risk value runs from 1 at 0% to 0 at 5% and stays at 0 above that. The labour value runs from 1 at 20 h to 0 at 60 h.">
    <StagePair>
      <PlotStage formula="First the limit" status={`${passing.length} of 3 pass`} tone={passing.length ? undefined : 'danger'}>
        <Drawing height={262} maxWidth={460} label={options.map(option => `${option.label}: ${percent(option.risk, 2)}, ${option.eligible ? 'within' : 'over'} the 2.5% limit`).join('. ') + '.'}>{width =>
          <FigurePlot x={44} y={28} w={width - 58} h={184} xDomain={[0, 3]} yDomain={[0, 12]} xTicks={[[0.5, 'current'], [1.5, 'pumps'], [2.5, 'split feed']]} yTicks={[[0, '0'], [2.5, '2.5%'], [5, '5%'], [10, '10%']]} yLabel="chance of losing circulation">{(px, py) => <>
            {options.map((option, index) => { const x = px(index + 0.5) - 22; const [low, high] = [option.shared * 100, option.risk * 100]; return <g key={option.id}><rect x={x} y={py(low)} width="44" height={py(0) - py(low)} fill={tone.limit} fillOpacity=".4" stroke={tone.limit} strokeWidth="1.6" /><rect x={x} y={py(high)} width="44" height={py(low) - py(high)} fill={tone.work} fillOpacity=".34" stroke={tone.work} strokeWidth="1.6" /><Mark x={x + 22} y={py(Math.max(high, 2.5)) - 8} mono color={option.eligible ? tone.proof : tone.fault}>{percent(option.risk, 2)}</Mark></g>; })}
            <Guide d={`M${px(0)} ${py(2.5)}H${px(3)}`} color={tone.fault} width={2.4} /></>}</FigurePlot>}</Drawing>
        <div className="project-key project-note">Amber: the shared feed. Blue: both pumps. Dashed line: the limit.</div>
      </PlotStage>
      <PlotStage formula="Then the preference" status={`weight ${weight}%`}>
        <Drawing height={262} maxWidth={460} label={`Scores against risk weight. At ${weight}%: ${drawn.map(option => `${option.label.toLowerCase()} ${score(option.value)}${option.eligible ? '' : ', over the limit'}`).join('; ')}. Better pumps and split feed tie: ${tieLabel}.`}>{width =>
          <FigurePlot x={44} y={28} w={width - 62} h={184} xDomain={[-4, 100]} yDomain={[0, 1]} xTicks={[[0, '0'], [50, '50%'], [100, '100%']]} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1.0']]} xLabel="weight given to risk" yLabel="total score">{(px, py) => <>
            <Guide d={`M${px(weight)} ${py(0)}V${py(1)}`} color={c.axis} />
            {drawn.map(option => <g key={option.id}><Curve points={[[0, optionValue(option, 0)], [100, optionValue(option, 1)]]} px={px} py={py} tone={colors[option.id]} width={option.eligible ? 3 : 1.8} dash={!option.eligible ? '3 5' : option === current ? '11 5' : undefined} /><circle cx={px(weight)} cy={py(option.value)} r="5.5" fill={option.eligible ? colors[option.id] : c.plot} stroke={colors[option.id]} strokeWidth="2.2" /></g>)}
            {switchWeight !== null && <circle cx={px(switchWeight * 100)} cy={py(optionValue(pumps, switchWeight))} r="9" fill="none" stroke={c.ink} strokeWidth="2" />}
          </>}</FigurePlot>}</Drawing>
        <div className="project-key project-note">Blue: better pumps. Violet: split feed. Grey long dashes: current pumps, drawn only when they are within the limit. A dotted line is over the limit. The ring marks a tie between better pumps and split feed.</div>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Change an estimate, then a preference">
      <Slider name="Baseline shared interruption probability" value={shared} min={0} max={10} step={0.25}
        onChange={setShared} format={value => value.toFixed(2) + '% per shift'} />
      <Slider name="Residual risk weight" value={weight} min={0} max={100} step={0.5}
        onChange={setWeight} format={value => value + '%'} />
    </ControlGroup>
    <LabData label="Inspect the mitigation decision table"
      columns={['Option', 'Campaign labour (h)', 'Shared chance per shift', 'Local chance with intact feed', 'Residual risk per shift', 'Gate', 'Labour value', 'Risk value', 'Weighted value']}
      rows={options.map(option => [
        option.label, option.labour, percent(option.shared, 3), percent(option.local, 1), percent(option.risk, 4),
        option.eligible ? 'Eligible' : 'Over limit', score(option.labourValue), score(option.riskValue), score(option.value),
      ])} />
    <LabData label="Inspect the score margin by weight" columns={['Risk weight', 'Labour weight', 'Split feed − better pumps']}
      rows={weights.map(value => [percent(value, 4), percent(1 - value, 4), score(optionValue(feed, value) - optionValue(pumps, value))])} />
  </ProjectLab>;
}
