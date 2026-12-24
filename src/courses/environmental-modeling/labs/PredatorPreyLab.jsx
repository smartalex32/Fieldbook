import React, { useMemo, useState } from 'react';
import { coexistence, interactionRates, predatorPrey } from './dynamics-models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Playback, PlotStage, signed, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const months = 48;
const steps = [[60, [0, 20, 40, 60]], [90, [0, 30, 60, 90]], [150, [0, 50, 100, 150]], [240, [0, 80, 160, 240]]];
/** The smallest axis that holds the whole run with a little room to spare. */
const axisFor = highest => steps.find(([top]) => highest < top * 0.97) ?? steps.at(-1);
const readable = value => value > 10_000 ? 'over 10,000' : count(value);

function Together({ inside, now, rates, preyAxis, predatorAxis }) {
  const [preyTop, preyTicks] = preyAxis; const [predatorTop, predatorTicks] = predatorAxis; const off = now.prey > preyTop;
  return <Drawing height={260} maxWidth={440} label={`There are ${readable(now.prey)} prey and ${count(now.predators)} predators.`}>{width => <FigurePlot x={42} y={34} w={width - 60} h={170} xDomain={[0, preyTop]} yDomain={[0, predatorTop]} xTicks={preyTicks} yTicks={predatorTicks} xLabel="Prey" yLabel="Predators">{(px, py) => {
    const [x, y] = [px(now.prey), py(now.predators)]; const [dx, dy] = [px(now.prey + rates.prey) - x, py(now.predators + rates.predators) - y];
    const room = [dx > 0 ? (px(preyTop) - x) / dx : dx < 0 ? (px(0) - x) / dx : Infinity, dy > 0 ? (py(0) - y) / dy : dy < 0 ? (py(predatorTop) - y) / dy : Infinity];
    const size = Math.hypot(dx, dy); const part = Math.min(30 / size, ...room); const moving = Math.hypot(rates.prey, rates.predators) > 0.05 && part * size > 10;
    return <><path d={`M${px(coexistence.prey)} ${py(0)}V${py(predatorTop)}M${px(0)} ${py(coexistence.predators)}H${px(preyTop)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="5 4" /><Curve points={inside.map(p => [p.prey, p.predators])} px={px} py={py} tone={tone.store} width={2.4} />{off ? <Mark x={px(preyTop) - 6} y={py(predatorTop / 2)} anchor="end">off the chart</Mark> : <>{moving && <Arrow x1={x} y1={y} x2={x + part * dx} y2={y + part * dy} color={c.ink} width={2.8} />}<circle cx={x} cy={y} r="6" fill={tone.store} /></>}</>;
  }}</FigurePlot>}</Drawing>;
}

function OverTime({ inside, now, axis: [top, ticks] }) {
  const off = now.prey > top; const cut = inside.at(-1).month < months;
  return <Drawing height={260} maxWidth={440} label={cut ? 'The prey grow without limit and leave the chart.' : 'Prey and predators through four years.'}>{width => <FigurePlot x={42} y={34} w={width - 60} h={170} xDomain={[0, months]} yDomain={[0, top]} xTicks={[0, 12, 24, 36, 48]} yTicks={ticks} xLabel="Months" yLabel="Animals">{(px, py) => <><Curve points={inside.map(p => [p.month, p.prey])} px={px} py={py} tone={tone.life} width={3} /><Curve points={cut ? [[0, 0], [months, 0]] : inside.map(p => [p.month, p.predators])} px={px} py={py} tone={tone.load} width={3} dash="7 4" /><path d={`M${px(now.month)} ${py(0)}V${py(top)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" />{cut && <Mark x={px(inside.at(-1).month) + 10} y={py(top * 0.8)} anchor="start">off the chart</Mark>}{!off && <circle cx={px(now.month)} cy={py(now.prey)} r="5.5" fill={tone.life} />}<circle cx={px(now.month)} cy={py(now.predators)} r="5.5" fill={tone.load} /></>}</FigurePlot>}</Drawing>;
}

export default function PredatorPreyLab() {
  const [initialPrey, setPrey] = useState(40);
  const [initialPredators, setPredators] = useState(15);
  const time = usePlayhead({ duration: months, rate: 4, step: 1, initial: 3 });
  const points = useMemo(() => predatorPrey({ initialPrey, initialPredators, months }), [initialPrey, initialPredators]);
  const now = points[Math.min(points.length - 1, Math.round(time.time * 20))];
  const rates = interactionRates(now.prey, now.predators);
  const unlimited = initialPredators === 0 && initialPrey > 0;
  const preyAxis = unlimited ? steps.at(-1) : axisFor(Math.max(...points.map(p => p.prey))); const predatorAxis = axisFor(Math.max(...points.map(p => p.predators)));
  const inside = points.filter((p, k) => k % 4 === 0 && p.prey <= preyAxis[0]);
  return <Lab caption={`The dashed lines cross at ${coexistence.prey} prey and ${coexistence.predators} predators, where neither count changes. The arrow in the first chart shows where the pair of counts goes next. The axes change to fit each run.${unlimited ? ' Without predators the prey grow without limit in this model.' : ''}`}>
    <StagePair>
      <PlotStage formula="both counts together"><Together {...{ inside, now, rates, preyAxis, predatorAxis }} /></PlotStage>
      <PlotStage formula="each count over four years"><OverTime inside={inside} now={now} axis={preyAxis[0] > predatorAxis[0] ? preyAxis : predatorAxis} /></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 month" readout={`month ${count(time.time)}`} />
    <Legend items={[['Prey', tone.life], ['Predators', tone.load], ['The pair of counts', tone.store]]} />
    <ControlGroup title="Counts at the start">
      <Slider name="Prey at the start" value={initialPrey} min={0} max={60} format={value => String(value)} onChange={setPrey} />
      <Slider name="Predators at the start" value={initialPredators} min={0} max={35} format={value => String(value)} onChange={setPredators} />
    </ControlGroup>
    <Metrics items={[['Prey now', readable(now.prey)], ['Prey change', rates.prey > 10_000 ? 'over 10,000 per month' : `${signed(rates.prey, 1)} per month`], ['Predators now', count(now.predators)], ['Predator change', `${signed(rates.predators, 1)} per month`]]} />
  </Lab>;
}
