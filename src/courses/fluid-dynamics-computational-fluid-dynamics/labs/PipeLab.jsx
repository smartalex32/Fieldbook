import React, { useId, useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Dimension } from '../../../components/lab/FigureKit.jsx';
import {
  Arrow, CfdLab, Chart, Controls, DualStage, ExactValues, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink, samples,
} from './LabParts.jsx';
import { haalandFactor, laminarSpeed, pipeFlow, pipe, water } from './flow-models.js';

const exact = 'Laminar · exact relation';
const correlation = 'Turbulent · Haaland estimate';
const gap = 'Transition · no single friction value';
const profileRows = samples(-1, 1, 11);

/** Side view of the developed span: two taps, their water columns and the velocity profile. */
function PipeBench({ regime, meanSpeed, diameterMm, pressureLoss }) {
  const top = 120;
  const bottom = 196;
  const mid = (top + bottom) / 2;
  const half = (bottom - top) / 2;
  const profileX = 168;
  const laminar = regime === 'Laminar';
  const transition = regime === 'Transition';
  // Shape only: the exact parabola for laminar flow, a 1/7-power sketch for turbulent flow.
  const shape = fraction => laminar ? 1 - fraction ** 2 : Math.max(0, 1 - Math.abs(fraction)) ** (1 / 7);
  const reach = 92;
  const envelope = samples(-1, 1, 41).map(f => [profileX + reach * shape(f), mid + f * half]);
  const known = pressureLoss !== null;
  const headB = 34;
  const lift = known ? 62 * pressureLoss / (pressureLoss + 40) : 0;
  const headA = headB + lift;
  const headMm = known ? pressureLoss / (water.density * 9.81) * 1000 : null;
  return <Schematic height={250} label={'Side view of the pipe span with taps A and B, their water columns and the ' +
    (laminar ? 'exact parabolic' : transition ? 'undetermined' : 'sketched flatter turbulent') + ' velocity profile'}>
    <rect x="16" y={top} width="368" height={bottom - top} fill={ink.fluid} fillOpacity="0.08" />
    <path d={`M16 ${top}H384M16 ${bottom}H384`} stroke={ink.text} strokeWidth="3" />
    {[64, 312].map((tapX, index) => {
      const head = index === 0 ? headA : headB;
      return <g key={tapX}>
        <rect x={tapX - 7} y={top - 104} width="14" height="104" fill={ink.surface} stroke={ink.wall} strokeWidth="1.6" />
        {known && <rect x={tapX - 5.5} y={top - head} width="11" height={head} fill={ink.fluid} fillOpacity="0.35" />}
        {known && <path d={`M${tapX - 11} ${top - head}h22`} stroke={ink.fluid} strokeWidth="2.4" />}
        <Tag x={tapX} y={bottom + 22}>{index === 0 ? 'Tap A' : 'Tap B'}</Tag>
      </g>;
    })}
    {known
      ? <>
        <path d={`M76 ${top - headA}H300`} stroke={ink.muted} strokeDasharray="3 3" />
        <Arrow x1={290} y1={top - headB} x2={290} y2={top - headA} color={ink.limit} width={1.6} head={6} doubleEnded />
        <Tag x={282} y={30} anchor="end" size={14} mono fill={ink.text}>
          {'Δp ' + pressureLoss.toFixed(pressureLoss < 100 ? 2 : 0) + ' Pa'}
        </Tag>
        <Tag x={282} y={47} anchor="end" size={13} mono fill={ink.muted}>
          {'≈ ' + headMm.toFixed(headMm < 10 ? 2 : 0) + ' mm of water'}
        </Tag>
      </>
      : <Tag x={188} y={40} size={14} fill={ink.limit}>Tap difference not determined</Tag>}
    <path d={`M${profileX} ${top + 2}V${bottom - 2}`} stroke={ink.muted} strokeDasharray="2 3" />
    {profileRows.map(f => {
      const length = reach * shape(f);
      return length > 6 && <Arrow key={f} x1={profileX} y1={mid + f * half * 0.92} x2={profileX + length} y2={mid + f * half * 0.92}
        color={transition ? ink.limit : laminar ? ink.reference : ink.model} width={1.4} head={6} />;
    })}
    <polyline points={envelope.map(point => point.join(',')).join(' ')} fill="none"
      stroke={transition ? ink.limit : laminar ? ink.reference : ink.model} strokeWidth="2"
      strokeDasharray={laminar ? undefined : transition ? '8 3 2 3' : '6 4'} />
    <Arrow x1={24} y1={mid} x2={70} y2={mid} color={ink.fluid} width={2.4} />
    <Tag x={24} y={mid - 10} anchor="start" size={13} fill={ink.muted}>Flow</Tag>
    <Dimension x1={384} y1={bottom} x2={384} y2={top} offset={-14} label="" />
    <Tag x={360} y={mid + 5} anchor="end" size={13} mono fill={ink.muted}>{'D ' + diameterMm + ' mm'}</Tag>
    <Tag x={profileX + 6} y={bottom + 44} anchor="middle" size={13} fill={ink.muted}>
      {laminar ? 'Exact parabola · centre ' + (2 * meanSpeed).toFixed(3) + ' m/s' : transition ? 'Profile switches unpredictably' : 'Flatter turbulent shape · sketch'}
    </Tag>
  </Schematic>;
}

export default function PipeLab() {
  const [meanSpeed, setSpeed] = useState(0.02);
  const [diameterMm, setDiameter] = useState(10);
  const [roughness, setRoughness] = useState(0.001);
  const { regime, reynolds, pressureLoss, friction } = pipeFlow(meanSpeed, roughness, diameterMm / 1000);
  const hatch = useId().replace(/:/g, '');
  const laminar = regime === 'Laminar';
  const transition = regime === 'Transition';
  const pressureText = pressureLoss === null ? 'Undetermined in transition' : pressureLoss.toFixed(2) + ' Pa';
  const flowText = friction === null ? 'Undetermined in transition' : friction.toFixed(4);
  const yMax = Math.max(0.10, Number((2 * meanSpeed).toFixed(2)));
  const pressureMax = Math.max(25, Math.ceil(pressureLoss / 25) * 25);
  const tone = transition ? 'signal' : laminar ? 'success' : 'primary';
  return <CfdLab>
    <DualStage>
      <PlotStage formula={laminar ? 'Δp = 32 μ L V / D²' : 'Δp = f (L/D) ρV²/2'} status={regime.toUpperCase() + ' · Re ' + reynolds.toFixed(0)} tone={tone}>
        <PipeBench regime={regime} meanSpeed={meanSpeed} diameterMm={diameterMm} pressureLoss={pressureLoss} />
      </PlotStage>
      <PlotStage formula="f = 64 / Re  ·  Haaland" status={friction === null ? 'f UNDETERMINED' : 'f ' + friction.toFixed(4)} tone={tone}>
        <Chart label="Darcy friction factor across laminar, transition and turbulent Reynolds numbers"
          xLabel="log₁₀ Reynolds number" yLabel="log₁₀ Darcy factor" xDomain={[1.65, 4.25]} yDomain={[-1.8, 0.2]}
          xTicks={[2, 3, 4]} yTicks={[-1.5, -1, -0.5, 0]}>
          {(x, y, top, bottom) => {
            const transitionStart = x(Math.log10(2300));
            const transitionEnd = x(Math.log10(4000));
            return <>
              <defs><pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line y2="7" stroke="var(--chart-warning)" strokeWidth="2" />
              </pattern></defs>
              <rect x={transitionStart} y={top} width={transitionEnd - transitionStart} height={bottom - top} fill={'url(#' + hatch + ')'} opacity="0.55" />
              <PlotLine name="Laminar factor" x={x} y={y} points={samples(1.7, Math.log10(2300), 32).map(log => [log, Math.log10(64) - log])} />
              <PlotLine name="Turbulent factor" tone="model" x={x} y={y} points={samples(Math.log10(4000), 4.25, 32).map(log => [log, Math.log10(haalandFactor(10 ** log, roughness))])} />
              <line x1={x(Math.log10(Math.max(reynolds, 45)))} x2={x(Math.log10(Math.max(reynolds, 45)))} y1={top} y2={bottom}
                stroke={ink.text} strokeOpacity="0.5" strokeDasharray="4 3" />
              {friction !== null && <circle data-reading="Darcy factor" cx={x(Math.log10(reynolds))} cy={y(Math.log10(friction))} r="5.5" fill="var(--text)" stroke={ink.plot} strokeWidth="2" />}
            </>;
          }}
        </Chart>
        <SeriesKey entries={[[exact, 'reference'], [correlation, 'model'], [gap, 'limit']]} />
      </PlotStage>
    </DualStage>
    <Controls>
      <Slider name="Mean pipe speed (m/s)" min={0.01} max={0.8} step={0.01} value={meanSpeed}
        onChange={setSpeed} format={value => value.toFixed(2) + ' m/s'} />
      <Slider name="Bore diameter (mm)" min={5} max={20} step={1} value={diameterMm}
        onChange={setDiameter} format={value => value + ' mm'} />
      <Slider name="Relative roughness (dimensionless)" min={0} max={0.01} step={0.001} value={roughness}
        onChange={setRoughness} format={value => value.toFixed(3)} />
    </Controls>
    <p className="cfd-status" data-warning={transition}>{regime}{transition ? ' · friction and loss undetermined' : ''}</p>
    <Metrics items={[
      ['Reynolds number', reynolds.toFixed(0)],
      ['Darcy friction factor', flowText],
      ['Pressure loss', pressureText],
      ...(laminar ? [['Centre speed', (2 * meanSpeed).toFixed(3) + ' m/s']] : []),
    ]} />
    {!transition && <DualStage>
      {laminar && <PlotStage formula="u = 2V (1 − r²/R²)" status={'CENTRE ' + (2 * meanSpeed).toFixed(3) + ' m/s'} tone="success">
        <Chart label="Exact parabolic pipe velocity profile" xLabel="Radius fraction r/R" yLabel="Speed (m/s)"
          xDomain={[0, 1]} yDomain={[0, yMax]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, yMax / 2, yMax].map(value => Number(value.toFixed(3)))} height={240}>
          {(x, y) => <>
            <PlotLine name="Poiseuille velocity" x={x} y={y}
              points={samples(0, 1, 41).map(fraction => [fraction, laminarSpeed(meanSpeed, fraction)])} />
            <PlotLine name="Mean speed" tone="limit" x={x} y={y} points={[[0, meanSpeed], [1, meanSpeed]]} width={1.6} />
          </>}
        </Chart>
        <SeriesKey entries={[['Exact laminar speed', 'reference'], ['Mean speed V', 'limit']]} />
      </PlotStage>}
      <PlotStage formula="p(x) falls linearly" status={'Δp ' + pressureText} tone="success">
        <Chart label="Pipe pressure relative to the downstream tap" xLabel="Distance from tap A (m)" yLabel="Pressure above tap B (Pa)"
          xDomain={[0, pipe.tapSpan]} yDomain={[0, pressureMax]}
          xTicks={[0, 1, 2, 3]} yTicks={[0, pressureMax / 2, pressureMax]} height={240}>
          {(x, y) => <PlotLine name={laminar ? "Poiseuille pressure" : "Haaland pressure"} x={x} y={y} points={[[0, pressureLoss], [pipe.tapSpan, 0]]} />}
        </Chart>
      </PlotStage>
    </DualStage>}
    <Takeaway>{laminar
      ? 'In laminar flow the centre moves at twice the mean speed and the tap difference grows in direct proportion to speed. Halve the bore and the loss rises fourfold at the same speed.'
      : transition
        ? 'Between Reynolds numbers 2300 and 4000 the flow can switch between regimes, so no single friction factor or loss is reported. Measure it or move the design away from this band.'
        : 'In turbulent flow mixing flattens the profile, and the loss grows roughly with speed squared. Roughness now matters, so the Haaland estimate rises as the wall gets rougher.'}</Takeaway>
    <p className="lab-caption">Water reference: 1000 kg/m³, 0.001 Pa·s and {pipe.tapSpan} m between taps. This model assumes steady, fully developed flow in a straight circular bore. It gives an exact laminar reference or a turbulent friction estimate. Entry and fitting losses require separate evidence. The profile and pressure axes expand to fit large readings. Water columns show direction only. Roughness moves the turbulent curve at every setting but affects the selected loss only above Reynolds number 4000.</p>
    <ExactValues label="Pipe loss and laminar profile samples" columns={['Quantity', 'Value', 'Evidence']}
      rows={[
        ['Reynolds number', reynolds.toFixed(2), 'Calculated from inputs'],
        ['Darcy friction factor', flowText, laminar ? exact : transition ? gap : correlation],
        ['Pressure loss', pressureText, laminar ? exact : transition ? gap : correlation],
        ...(laminar ? [
          ['Pressure at 0 m', pressureText, 'Tap pressure relative to outlet'],
          ['Pressure at ' + pipe.tapSpan + ' m', '0 Pa', 'Outlet reference'],
          ...[0, 0.5, 1].map(fraction => ['Speed at r/R = ' + fraction, laminarSpeed(meanSpeed, fraction).toFixed(4) + ' m/s', 'Poiseuille reference']),
        ] : []),
      ]} />
  </CfdLab>;
}
