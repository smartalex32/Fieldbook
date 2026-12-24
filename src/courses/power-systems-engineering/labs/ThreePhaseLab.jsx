import React, { useState } from 'react';
import { threePhaseCase } from './steady-state.js';
import { Arrow, c, Curve, Drawing, FigurePlot, headFor, House, Lab, Legend, Mark, Metrics, Note, phases, PlotStage, samples, Slider, StagePair, Wire } from './LabParts.jsx';

function Street({ study }) {
  return <Drawing height={256} maxWidth={440} label={`Three houses, one on each phase, share a neutral wire that carries ${study.neutralAmps.toFixed(1)} amperes.`}>
    {width => {
      const [end, house] = [width - 18, width - 66];
      const flow = (y, amps, back) => amps > 0.05 && <Arrow x1={back ? 142 : 54} y1={y} x2={back ? 54 : 142} y2={y} color={c.accent} width={1.6 + amps / 4} head={headFor(1.6 + amps / 4)} />;
      return <>
        {study.phases.map((phase, k) => {
          const y = 48 + k * 52;
          return <g key={phase.name}><Wire d={`M28 ${y}H${house - 18}`} tone={phases[k].color} width={3} dash={phases[k].dash} /><Wire d={`M${house + 18} ${y}H${end}`} tone={c.ink} width={2.4} />
            <House x={house} y={y + 11} w={36} tone={phases[k].color} /><Mark x={14} y={y + 5} color={phases[k].color}>{phases[k].name}</Mark>{flow(y - 11, phase.rmsAmps)}<Mark x={98} y={y - 18}>{`${phase.rmsAmps} A`}</Mark></g>;
        })}
        <Wire d={`M${end} 48V206H28`} tone={c.ink} width={3} /><Mark x={14} y={211}>n</Mark>{flow(218, study.neutralAmps, true)}
        <Mark x={98} y={242}>{study.neutralAmps < 0.005 ? 'nothing returns here' : `${study.neutralAmps.toFixed(1)} A back`}</Mark>
      </>;
    }}
  </Drawing>;
}

function TipToTail({ study }) {
  return <Drawing height={256} maxWidth={440} label="The three current arrows drawn tip to tail. Any gap back to the start is the neutral current.">
    {width => {
      const scale = 9;
      const [x0, y0] = [width / 2 - 45, 78];
      let at = [x0, y0];
      const arrows = study.phases.map(phase => { const from = at; at = [at[0] + scale * phase.realAmps, at[1] - scale * phase.imaginaryAmps]; return [from, at]; });
      const gap = study.neutralAmps > 0.05;
      return <>
        {arrows.map(([from, to], k) => study.phases[k].rmsAmps > 0 && <Arrow key={k} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={phases[k].color} width={3.6} head={headFor(3.6)} dashed={phases[k].dash} />)}
        {gap && <Arrow x1={x0} y1={y0} x2={at[0]} y2={at[1]} color={c.ink} width={4.4} head={headFor(4.4)} />}
        <circle cx={x0} cy={y0} r="5" fill={c.ink} /><Mark x={x0 - 10} y={y0 + 5} anchor="end">start</Mark>
        <Mark x={x0 + 45} y={y0 - 12} color={phases[0].color}>a</Mark><Mark x={x0 + 78} y={y0 + 50} color={phases[1].color}>b</Mark>{study.phases[2].rmsAmps > 2 && <Mark x={x0 + 4} y={y0 + 54} color={phases[2].color}>c</Mark>}
        <Note x={width / 2} y={222}>add the arrows one after another</Note><Mark x={width / 2} y={242}>{gap ? `thick arrow: ${study.neutralAmps.toFixed(1)} A left over` : 'they end where they began: 0 A'}</Mark>
      </>;
    }}
  </Drawing>;
}

function Waves({ study }) {
  const sum = t => study.phases.reduce((total, phase) => total + study.sampleAmps(phase, t), 0);
  return <Drawing height={240} label="The current in each phase over one cycle, with their sum as the thick line.">
    {width => <FigurePlot x={48} y={32} w={width - 62} h={146} xDomain={[0, study.periodMs]} yDomain={[-22, 22]} xTicks={[0, 4, 8, 12, 16]} yTicks={[-20, 0, 20]} xLabel="Time (ms)" yLabel="Current (A)">{(px, py) => <>
      {study.phases.map((phase, k) => <Curve key={k} points={samples(t => study.sampleAmps(phase, t), 0, study.periodMs, 100)} px={px} py={py} tone={phases[k].color} dash={phases[k].dash} width={2.8} />)}
      <Curve points={samples(sum, 0, study.periodMs, 100)} px={px} py={py} tone={c.ink} width={4} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function ThreePhaseLab() {
  const [phaseCAmps, setPhaseCAmps] = useState(10);
  const study = threePhaseCase(phaseCAmps);
  return <Lab caption="Phases a and b each feed 10 A at 120 V. The neutral wire carries whatever the three currents do not cancel. It works the same way whether you add the arrows or add the waves moment by moment.">
    <StagePair>
      <PlotStage formula="wires and houses"><Street study={study} /></PlotStage>
      <PlotStage formula="phasor sum"><TipToTail study={study} /></PlotStage>
    </StagePair>
    <PlotStage formula="moment by moment"><Waves study={study} /></PlotStage>
    <Legend items={[['a (solid)', phases[0].color], ['b (dashes)', phases[1].color], ['c (dots)', phases[2].color], ['Sum, carried by the neutral', c.ink]]} />
    <Slider name="Phase c current" value={phaseCAmps} min={0} max={15} format={value => `${value} A`} onChange={setPhaseCAmps} />
    <Metrics items={[['Neutral current', `${study.neutralAmps.toFixed(2)} A`], ['Total active power', `${study.totalKw.toFixed(2)} kW`], ['Line-to-line voltage', `${study.lineVolts.toFixed(0)} V`]]} />
  </Lab>;
}
