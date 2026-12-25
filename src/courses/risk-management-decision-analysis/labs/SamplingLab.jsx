import React, { useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Guide, LabData, Mark, Note, percent, PlotStage, ProjectLab, Select, Slider, tone } from './parts.jsx';
import { simulateOutages } from './sampling-model.js';

const trialCounts = [20, 100, 500, 2000];
const benchHours = value => value.toFixed(2) + ' bench h';
const colors = [tone.proof, tone.limit, tone.fault];

export default function SamplingLab() {
  const [seed, setSeed] = useState(37);
  const [trials, setTrials] = useState(20);
  const [severe, setSevere] = useState(5);
  const { sample, model, rows, firstDraws } = simulateOutages(seed, trials, severe / 100);
  const hits = rows[2].count;
  const share = hits / trials * 100;

  return <ProjectLab
    result={severe === 0 ? 'A 12 h loss is impossible in this model, so no number of windows can show one.'
      : hits === 0 ? `No 12 h loss turned up in ${trials} windows, yet the model gives it a ${severe}% chance in every one.`
        : `A 12 h loss turned up in ${hits} of ${trials} windows, or ${Number(share.toFixed(2))}%. The model says ${severe}%.`}
    items={[
      ['Mean loss · sample / exact', benchHours(sample.mean) + ' / ' + benchHours(model.mean)],
      ['Sample P10 to P90', sample.p10 + '–' + sample.p90 + ' bench h'],
      ['Exact P10 to P90', model.p10 + '–' + model.p90 + ' bench h'],
      ['Above 8 h · sample / exact', percent(sample.exceedance, 2) + ' / ' + percent(model.exceedance, 2)],
      ['Severe samples', hits + ' of ' + trials + ' windows'],
    ]}
    caption="One draw stands for one operating window. A 4 h loss always has a 20% chance. Raising the 12 h chance takes the same amount away from the 0 h chance. The seed is the starting number of the sequence, so the same seed always gives the same draws.">
    <PlotStage formula="The first eight draws land on the line">
      <Drawing height={158} maxWidth={680} label={'First eight draws: ' + firstDraws.map(({ u, loss }) => `${u.toFixed(2)} gives ${loss} h`).join(', ') + '.'}>{width => {
        const x = u => 14 + u * (width - 28);
        const edges = [0, rows[0].exact, 1 - severe / 100, 1];
        const severeWidth = x(1) - x(edges[2]);
        return <>{severeWidth > 0 && severeWidth <= 38 && <Mark x={x(1)} y={115} anchor="end" color={colors[2]}>12 h</Mark>}{rows.map((row, index) => <g key={row.loss}><rect x={x(edges[index])} y="70" width={Math.max(0, x(edges[index + 1]) - x(edges[index]))} height="30" fill={colors[index]} fillOpacity=".28" stroke={colors[index]} strokeWidth={row.exact ? 1.6 : 0} />{x(edges[index + 1]) - x(edges[index]) > 38 && <Mark x={(x(edges[index]) + x(edges[index + 1])) / 2} y={90} halo="none">{row.loss + ' h'}</Mark>}</g>)}
          {firstDraws.map(({ trial, u, loss }) => { const color = colors[[0, 4, 12].indexOf(loss)]; const y = 18 + (trial - 1) % 4 * 13; return <g key={trial}><path d={`M${x(u)} ${y}V70`} stroke={color} strokeWidth="1.6" /><circle cx={x(u)} cy={y} r="5" fill={color} /></g>; })}
          {[0, 0.25, 0.5, 0.75, 1].map(at => <Note key={at} x={x(at)} y={134} anchor={at === 0 ? 'start' : at === 1 ? 'end' : 'middle'} mono>{at}</Note>)}<Note x={width / 2} y={153}>draw between 0 and 1</Note></>;
      }}</Drawing>
    </PlotStage>
    <PlotStage formula="All the windows together" status={`${trials} windows`}>
      <Drawing height={264} maxWidth={680} label={'Sample frequency bars and dashed exact probabilities at 0, 4 and 12 bench hours. ' + hits + ' severe samples in ' + trials + ' windows.'}>{width =>
        <FigurePlot x={50} y={28} w={width - 66} h={180} xDomain={[-2, 14]} yDomain={[0, 100]} xTicks={[[0, '0 h'], [4, '4 h'], [12, '12 h']]} yTicks={[[0, '0'], [25, '25%'], [50, '50%'], [75, '75%'], [100, '100%']]} xLabel="bench time lost in the window" yLabel="share of windows">{(px, py) => rows.map((row, index) => <g key={row.loss}>
          <rect x={px(row.loss) - 16} y={py(row.observed * 100)} width="32" height={py(0) - py(row.observed * 100)} fill={colors[index]} fillOpacity=".34" stroke={colors[index]} strokeWidth="1.8" /><Guide d={`M${px(row.loss) - 25} ${py(row.exact * 100)}H${px(row.loss) + 25}`} color={c.ink} dash="6 3" width={2.6} /><Mark x={px(row.loss)} y={py(Math.max(row.observed, row.exact) * 100) - 8} mono>{row.count}</Mark>
        </g>)}</FigurePlot>}</Drawing>
      <div className="project-key project-note">Bars: simulated share, with the count above. Dashes: exact chance.</div>
    </PlotStage>
    <ControlGroup title="Run it again">
      <Select name="Trial count" value={String(trials)} onChange={value => setTrials(Number(value))} options={trialCounts.map(count => [String(count), count + ' windows'])} />
      <Slider name="Replay seed" value={seed} min={1} max={9999} onChange={setSeed} format={value => 'Seed ' + value} />
      <Slider name="Severe-loss probability" value={severe} min={0} max={20} onChange={setSevere} format={value => value + '%'} />
    </ControlGroup>
    <LabData label="Inspect frequency ledger" columns={['Loss (bench h)', 'Sample count', 'Sample share', 'Exact share']}
      rows={rows.map(({ loss, count, observed, exact }) => [loss, count, percent(observed, 2), percent(exact, 2)])} />
    <LabData label="Inspect the first eight draws" columns={['Trial', 'Uniform draw (rounded)', 'Mapped loss (bench h)']}
      rows={firstDraws.map(({ trial, u, loss }) => [trial, u.toFixed(10), loss])} />
  </ProjectLab>;
}
