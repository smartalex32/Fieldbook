import React, { useState } from 'react';
import { residualTolerancePu, twoBusFlow, voltageRoots } from './power-flow.js';
import { Busbar, c, Coil, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Machine, Mark, Metrics, Note, Phasor, PlotStage, samples, signed, Slider, StagePair, tone, Wire, within, Workshop } from './LabParts.jsx';

const wording = {
  solvers: 'Both methods start from 1.00 at an angle of 0° and stop when no power mismatch is above the tolerance. Newton uses slopes, so its mismatch falls faster with each step.',
  angle: 'The DC estimate follows a straight line. The AC angle bends away from it as the load approaches the point where no solution is left.',
  limit: 'The solid line is the voltage at which the grid runs. It meets the dashed line at the fold, the largest load that has any solution. The voltage limit of 0.90 is usually reached long before that.',
};

function Buses({ result, percent, reactance, view }) {
  const { roots } = result;
  const angle = roots?.highAngleDegrees ?? 0;
  return <Drawing height={262} maxWidth={440} label={roots ? `The load bus has a voltage of ${roots.highPu.toFixed(3)} per unit and lags the source by ${Math.abs(angle).toFixed(1)} degrees.` : 'There is no voltage at which this line can serve the load.'}>
    {width => {
      const [b1, b2, y] = [66, width - 78, 56];
      const [cx, cy, r] = [24, 156, Math.min(150, width - 118)];
      const [vx, vy] = [cx + r * (roots?.highPu ?? 0) * Math.cos(angle * Math.PI / 180), cy - r * (roots?.highPu ?? 0) * Math.sin(angle * Math.PI / 180)];
      return <>
        <Wire d={`M24 ${y}H${width / 2 - 30}M${width / 2 + 30} ${y}H${width - 59}`} tone={c.ink} width={2.4} /><Machine x={24} y={y} r={16} /><Busbar x={b1} y1={30} y2={82} /><Coil x1={width / 2 - 30} x2={width / 2 + 30} y={y} /><Busbar x={b2} y1={30} y2={82} /><Workshop x={width - 34} y={y + 14} w={50} tone={roots ? tone.voltage : tone.fault} />
        <Mark x={b1} y={20}>1.00</Mark><Mark x={b2} y={20} color={!roots || roots.highPu < 0.9 ? tone.fault : c.ink}>{roots ? roots.highPu.toFixed(3) : 'none'}</Mark><Mark x={width / 2} y={y + 24}>{`X ${reactance.toFixed(2)}`}</Mark><Mark x={width - 32} y={96}>{`${percent}%`}</Mark>
        {roots ? <>
          <path d={`M${cx} ${cy - r * 0.02}m${r} 0A${r} ${r} 0 0 1 ${cx + r * Math.cos(0.7)} ${cy + r * Math.sin(0.7)}`} fill="none" stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.4" />
          <Phasor cx={cx} cy={cy} r={r} deg={0} color={tone.voltage} width={3.6} /><Mark x={cx + r + 8} y={cy + 5} anchor="start" color={tone.voltage}>source</Mark>
          {view === 'angle' && <Phasor cx={cx} cy={cy} r={r} deg={result.dcAngleDegrees} color={tone.current} width={2.6} dash="6 4" />}
          {roots.highPu > 0 && <Phasor cx={cx} cy={cy} r={r * roots.highPu} deg={angle} color={c.ink} width={4} />}
          <Mark x={within(cx + 70, vx + 10, width - 60)} y={Math.max(vy + 20, cy + 24)} anchor="start">load bus</Mark>
        </> : <><Mark x={width / 2} y={152} color={tone.fault}>no steady voltage</Mark><Note x={width / 2} y={174}>the line cannot carry this load</Note></>}
      </>;
    }}
  </Drawing>;
}

const superscript = value => String(value).replace(/[-0-9]/g, digit => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(digit)]);

function Race({ result }) {
  const { gaussSeidel, newton } = result;
  if (!gaussSeidel) return <Drawing height={262} maxWidth={440} label="Nothing to solve.">{width => <><Mark x={width / 2} y={122}>no answer to search for</Mark><Note x={width / 2} y={144}>more steps would not help</Note></>}</Drawing>;
  const longest = Math.max(gaussSeidel.iterations, newton.iterations);
  const end = longest <= 10 ? 10 : longest <= 40 ? 40 : longest <= 100 ? 100 : 200;
  const points = history => history.map((value, k) => [k, Math.max(-12, Math.log10(Math.max(value, 1e-12)))]);
  return <Drawing height={262} maxWidth={440} label={`Largest power mismatch after each step. Gauss–Seidel takes ${gaussSeidel.iterations} sweeps and Newton takes ${newton.iterations} steps.`}>
    {width => <FigurePlot x={52} y={34} w={width - 70} h={170} xDomain={[0, end]} yDomain={[-12, 0.5]} xTicks={[0, end / 2, end]} yTicks={[0, -4, -8, -12].map(value => [value, value ? `10${superscript(value)}` : '1'])} xLabel="Sweeps or steps" yLabel="Mismatch (p.u.)">{(px, py) => <>
      <path d={`M${px(0)} ${py(Math.log10(residualTolerancePu))}H${px(end)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="7 4" />
      {gaussSeidel.iterations > 0 ? <>
        <Curve points={points(gaussSeidel.history)} px={px} py={py} tone={tone.voltage} width={3} dash="7 4" /><Curve points={points(newton.history)} px={px} py={py} tone={tone.current} width={3} />
        {points(newton.history).map(([k, value]) => <circle key={k} cx={px(k)} cy={py(value)} r="4" fill={tone.current} />)}
      </> : <Mark x={px(end / 2)} y={py(-4) - 8}>no load: right from the start</Mark>}
    </>}</FigurePlot>}
  </Drawing>;
}

function Bend({ result, percent, reactance }) {
  const end = Math.min(160, result.foldMultiplier * 100);
  const low = Math.min(-40, Math.floor(-0.96 * reactance * 180 / Math.PI / 10) * 10, end < 160 ? -50 : 0);
  return <Drawing height={262} maxWidth={440} label="Angle of the load bus against load, from the AC solution and the DC estimate.">
    {width => <FigurePlot x={52} y={34} w={width - 70} h={170} xDomain={[0, 160]} yDomain={[low, 0]} xTicks={[0, 50, 100, 150].map(v => [v, `${v}%`])} yTicks={[0, -20, -40].map(v => [v, `${signed(v)}°`])} xLabel="Load" yLabel="Angle of the load bus">{(px, py) => <>
      <Curve points={[[0, 0], [160, twoBusFlow(1.6, reactance).dcAngleDegrees]]} px={px} py={py} tone={tone.current} width={3} dash="7 4" />
      <Curve points={samples(value => voltageRoots(value / 100, reactance).highAngleDegrees, 0, end - 1e-6, 120)} px={px} py={py} tone={c.ink} width={3.2} />
      <path d={`M${px(percent)} ${py(0)}V${py(low)}`} stroke={c.axis} strokeWidth="1.4" strokeDasharray="4 4" /><circle cx={px(percent)} cy={py(result.dcAngleDegrees)} r="5" fill={tone.current} />{result.roots && <circle cx={px(percent)} cy={py(result.roots.highAngleDegrees)} r="6" fill={c.ink} />}
    </>}</FigurePlot>}
  </Drawing>;
}

function Nose({ result, percent, reactance }) {
  const end = Math.min(200, result.foldMultiplier * 100);
  const branch = name => samples(value => voltageRoots(value / 100, reactance)[name], 0, end - 1e-6, 160);
  return <Drawing height={262} maxWidth={440} label="Voltage at the load against load, with the running branch, the unused branch and the fold.">
    {width => <FigurePlot x={48} y={34} w={width - 66} h={170} xDomain={[0, 200]} yDomain={[0, 1.05]} xTicks={[0, 100, 200].map(v => [v, `${v}%`])} yTicks={[0, 0.5, 0.9]} xLabel="Load" yLabel="Voltage (p.u.)">{(px, py) => <>
      {end < 200 && <rect x={px(end)} y={py(1.05)} width={px(200) - px(end)} height={py(0) - py(1.05)} fill={tone.fault} fillOpacity=".08" />}
      <path d={`M${px(0)} ${py(0.9)}H${px(200)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" />
      <Curve points={branch('highPu')} px={px} py={py} tone={tone.voltage} width={3.4} /><Curve points={branch('lowPu')} px={px} py={py} tone={c.axis} width={2.4} dash="6 4" />
      <path d={`M${px(percent)} ${py(0)}V${py(1.05)}`} stroke={c.axis} strokeWidth="1.4" strokeDasharray="4 4" />
      {result.roots && <circle cx={px(percent)} cy={py(result.roots.highPu)} r="6" fill={result.roots.highPu < 0.9 ? tone.fault : tone.active} />}
      {end < 200 && <circle cx={px(end)} cy={py(voltageRoots(end / 100 - 1e-8, reactance)?.highPu ?? 0)} r="5" fill={c.plot} stroke={c.ink} strokeWidth="2.6" />}
    </>}</FigurePlot>}
  </Drawing>;
}

const stages = { solvers: ['mismatch after each step', Race], angle: ['angle against load', Bend], limit: ['voltage against load', Nose] };
const legends = {
  solvers: [['Newton', tone.current], ['Gauss–Seidel (dashed)', tone.voltage], ['Tolerance', tone.limit]],
  angle: [['AC solution', c.ink], ['DC estimate (dashed)', tone.current]],
  limit: [['Voltage in use', tone.voltage], ['Second solution, not used', c.axis], ['Lowest allowed, 0.90', tone.limit]],
};

const steps = solved => !solved ? 'Nothing to solve' : solved.converged ? `${solved.iterations}` : `Not done after ${solved.iterations}`;

export default function FlowLab({ initialReactance = 0.5, view = 'solvers' }) {
  const [percent, setPercent] = useState(100);
  const [reactance, setReactance] = useState(initialReactance);
  const result = twoBusFlow(percent / 100, reactance);
  const { roots } = result;
  const [formula, Second] = stages[view];
  const voltage = ['Voltage at the load', roots ? `${roots.highPu.toFixed(4)} p.u.` : 'No solution'];
  const metrics = {
    solvers: [voltage, ['Newton steps', steps(result.newton)], ['Gauss–Seidel sweeps', steps(result.gaussSeidel)]],
    angle: [['DC angle', `${signed(result.dcAngleDegrees, 1)}°`], ['AC angle', roots ? `${signed(roots.highAngleDegrees, 1)}°` : 'No solution'], voltage],
    limit: [voltage, ['Load at the fold', `${(100 * result.foldMultiplier).toFixed(1)}%`], ['Above 0.90', roots ? roots.highPu >= 0.9 ? 'Yes' : 'No' : 'No solution']],
  };
  return <Lab caption={wording[view]}>
    <StagePair>
      <PlotStage formula="source, line, load"><Buses {...{ result, percent, reactance, view }} /></PlotStage>
      <PlotStage formula={formula}><Second {...{ result, percent, reactance }} /></PlotStage>
    </StagePair>
    <Legend items={legends[view]} />
    <ControlGroup title="Load and line">
      <Slider name="Load" value={percent} min={0} max={160} step={5} format={value => `${value}%`} onChange={setPercent} />
      <Slider name="Line reactance" value={reactance} min={0.3} max={0.65} step={0.05} format={value => `${value.toFixed(2)} p.u.`} onChange={setReactance} />
    </ControlGroup>
    <Metrics items={metrics[view]} />
  </Lab>;
}
