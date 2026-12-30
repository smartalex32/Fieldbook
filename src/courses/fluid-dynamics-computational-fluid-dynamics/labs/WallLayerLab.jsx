import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow, CfdLab, Chart, Controls, DualStage, ExactValues, LabSelect, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink, samples,
} from './LabParts.jsx';
import { blasiusSpeed, boundaryLayer, stagnationRatios } from './flow-models.js';

const fluids = { water: 1e-6, air: 1.5e-5 };
const fluidChoices = [['water', 'Teaching water'], ['air', 'Standard dry air']];
const plateStations = samples(0, 0.5, 41);

export default function WallLayerLab({ initialView = 'plate' }) {
  return <CfdLab>{initialView === 'gas' ? <GasRatios /> : <PlateProfile />}</CfdLab>;
}

/** Plate in side view. The layer edge is drawn to its own exaggerated vertical scale. */
function PlateBench({ fluid, speed, distance }) {
  const nu = fluids[fluid];
  const left = 40;
  const right = 336;
  const wall = 196;
  const px = value => left + (right - left) * value / 0.5;
  const deepest = 5 * Math.sqrt(nu * 0.5 / 0.25);
  const lift = 112 / deepest;
  const edge = x => wall - lift * 5 * Math.sqrt(nu * Math.max(x, 0) / speed);
  const station = px(distance);
  const thickness = wall - edge(distance);
  // Keep adjacent arrowheads distinct even at the thinnest upstream station.
  const count = Math.max(2, Math.min(8, Math.floor(thickness / 7)));
  const probeHeights = samples(1 / count, 1, count);
  const transitionAt = 5e5 * nu / speed;
  // Keep the entire reading above the sloping edge and to one side of the transition line.
  const screen = transitionAt <= .5 ? px(transitionAt) : Infinity;
  let leftEdge = station > 250 ? station - 103 : station + 6;
  if (screen >= leftEdge - 5 && screen < leftEdge + 105) {
    leftEdge = screen > 210 ? screen - 108 : screen + 9;
  }
  const labelY = edge(Math.min(.5, (leftEdge + 99 - left) * .5 / (right - left))) - 17;
  const exaggeration = lift / ((right - left) / 0.5);
  return <Schematic height={250} label={'Side view of a smooth plate with the 99 percent layer edge growing downstream and the velocity profile at ' +
    distance.toFixed(2) + ' m'}>
    {[70, 102, 134].map(y => <Arrow key={y} x1={8} y1={y - 54} x2={56} y2={y - 54} color={ink.fluid} width={1.8} head={6.5} />)}
    <Tag x={8} y={102} anchor="start" size={13} fill={ink.muted}>U</Tag>
    <path d={'M' + plateStations.map(x => px(x) + ' ' + edge(x)).join('L')} fill="none" stroke={ink.tracer} strokeWidth="2.2" strokeDasharray="6 4" />
    <path d={'M' + plateStations.map(x => px(x) + ' ' + edge(x)).join('L') + `L${right} ${wall}L${left} ${wall}Z`} fill={ink.tracer} fillOpacity="0.1" />
    {transitionAt <= 0.5 && <>
      <path d={`M${px(transitionAt)} ${wall}V44`} stroke={ink.limit} strokeWidth="2" strokeDasharray="8 3 2 3" />
      <Tag x={Math.min(px(transitionAt), 300)} y={36} size={13} fill={ink.limit}>Transition screen</Tag>
    </>}
    <path d={`M${station} ${wall}V${wall - thickness - 14}`} stroke={ink.muted} strokeDasharray="2 3" />
    {probeHeights.map(fraction => {
      const height = thickness * fraction;
      const u = blasiusSpeed(5 * fraction);
      return <Arrow key={fraction} x1={station} y1={wall - height} x2={station + 48 * u} y2={wall - height}
        color={ink.reference} width={1.4} head={Math.min(5.5, 24 * u)} />;
    })}
    <rect x={left} y={wall} width={right - left} height="7" fill={ink.wall} />
    <path d={`M${left} ${wall}l-6 7h6`} fill={ink.wall} />
    <Tag x={station} y={wall + 26}>{'x ' + distance.toFixed(2) + ' m'}</Tag>
    <Tag x={leftEdge} y={labelY} anchor="start" size={14} mono fill={ink.tracer}>{'δ₉₉ ' + (1000 * thickness / lift).toFixed(2) + ' mm'}</Tag>
    <Tag x={left} y={wall + 46} anchor="start" size={13} fill={ink.muted}>{'Leading edge · heights × ' + exaggeration.toFixed(0)}</Tag>

  </Schematic>;
}

function PlateProfile() {
  const [fluid, setFluid] = useState('water');
  const [speed, setSpeed] = useState(0.5);
  const [distance, setDistance] = useState(0.2);
  const { reynolds, scale, thickness, skinFriction } = boundaryLayer(speed, distance, fluids[fluid]);
  const maxHeight = fluid === 'water' ? 8 : 32;
  const thicknessMm = thickness * 1000;
  const thicknessTick = Number(thicknessMm.toPrecision(2));
  const sampleSpeed = heightMm => speed * blasiusSpeed(heightMm / (1000 * scale));
  const screened = reynolds >= 500000;
  return <>
    <DualStage>
      <PlotStage formula="δ₉₉ ≈ 5 √(ν x / U)" status={screened ? 'TRANSITION SCREEN' : 'LAMINAR REFERENCE'} tone={screened ? 'signal' : 'success'}>
        <PlateBench fluid={fluid} speed={speed} distance={distance} />
      </PlotStage>
      <PlotStage formula="u/U depends only on η = y / √(νx/U)" status={'δ ' + thicknessMm.toFixed(2) + ' mm'} tone={screened ? 'signal' : 'primary'}>
        <Chart label="Laminar Blasius velocity versus height and its approximate 99 percent thickness"
          xLabel="Speed fraction u/U" yLabel="Height (mm)" xDomain={[0, 1]} yDomain={[0, maxHeight]}
          xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={thicknessTick < 0.12 * maxHeight ? [0, maxHeight] : [0, thicknessTick, maxHeight]}>
          {(x, y) => <>
            <PlotLine name="Approximate 99% thickness" x={x} y={y} tone="limit" points={[[0, thicknessMm], [1, thicknessMm]]} />
            <PlotLine name="Blasius similarity" x={x} y={y} points={samples(0, maxHeight, 161)
              .map(height => [sampleSpeed(height) / speed, height])} />
          </>}
        </Chart>
        <SeriesKey entries={[['Blasius similarity reference', 'reference'], ['Approximate 99% thickness', 'limit']]} />
      </PlotStage>
    </DualStage>
    <Controls>
      <LabSelect name="Reference fluid" value={fluid} onChange={setFluid} choices={fluidChoices} />
      <Slider name="Freestream speed (m/s)" min={0.25} max={4} step={0.25} value={speed}
        onChange={setSpeed} format={value => value.toFixed(2) + ' m/s'} />
      <Slider name="Plate station (m)" min={0.05} max={0.5} step={0.05} value={distance}
        onChange={setDistance} format={value => value.toFixed(2) + ' m'} />
    </Controls>
    <p className="cfd-status" data-warning={screened}>{screened
      ? 'Transition screen reached · establish the flow regime before using this estimate'
      : 'Laminar reference · check surface and inlet conditions'}</p>
    <Metrics items={[
      ['Local Reynolds number', reynolds.toLocaleString('en-GB', { maximumFractionDigits: 0 })],
      ['Approximate 99% thickness', thicknessMm.toFixed(3) + ' mm'],
      ['Local skin-friction coefficient', skinFriction.toFixed(6)],
    ]} />
    <Takeaway>The slowed layer thickens with the square root of distance and thins as speed rises. Air has about 15 times the kinematic viscosity of water, so its layer is roughly four times thicker at the same speed and station.</Takeaway>
    <p className="lab-caption">Arrow length shows local speed relative to the incoming stream. Fewer arrows fit inside a thin layer. The chart covers 0 to {maxHeight} mm for this fluid. Switching fluid changes the vertical scale in both views. Beyond eight similarity lengths the plot holds the outer speed at its last calculated value. This teaching profile assumes a steady laminar layer on a smooth aligned plate, with zero pressure gradient. A separated or turbulent layer requires different physics.</p>
    <ExactValues label="Velocity samples in the plate model" columns={['Height (mm)', 'Speed (m/s)', 'Speed fraction u/U']}
      rows={[['Wall', 0], ['2 mm probe', 2], ['Approximate thickness', thicknessMm]].map(([name, height]) =>
        [name + ' · ' + height.toFixed(3), sampleSpeed(height).toFixed(5), (sampleSpeed(height) / speed).toFixed(5)])} />
  </>;
}

/** A probe nose brings the stream to rest. Bars compare stagnation with static values. */
function StagnationBench({ mach, ratio }) {
  const bars = [['Temperature', ratio.temperature, ink.limit], ['Pressure', ratio.pressure, ink.reference], ['Density', ratio.density, ink.tracer]];
  const base = 214;
  const unitHeight = 70;
  return <Schematic height={250} label={'Pitot probe facing a stream at Mach ' + mach.toFixed(2) + ' with bars comparing stagnation and static temperature, pressure and density'}>
    {mach > 0 && [30, 46, 62].map(y => <Arrow key={y} x1={14} y1={y} x2={58 + 26 * mach} y2={y} color={ink.fluid} width={1.8} head={6.5} />)}
    <path d="M150 46a12 12 0 0 1 12 -12H226v24H162a12 12 0 0 1 -12 -12Z" fill={ink.surface} stroke={ink.text} strokeWidth="2" />
    <circle cx="150" cy="46" r="4.5" fill={ink.limit} />
    <Tag x={150} y={22} size={13}>Stagnation point</Tag>
    <Tag x={232} y={51} anchor="start" size={13} fill={ink.muted}>{'M ' + mach.toFixed(2)}</Tag>
    <path d={`M14 ${base - unitHeight}H380`} stroke={ink.muted} strokeDasharray="3 3" />
    <Tag x={14} y={base - unitHeight - 6} anchor="start" size={14} fill={ink.muted}>Static</Tag>
    <Tag x={14} y={base - unitHeight + 18} anchor="start" size={14} mono fill={ink.muted}>1.0</Tag>
    {bars.map(([name, value, fill], index) => {
      const x = 70 + index * 110;
      const height = unitHeight * value;
      return <g key={name}>
        <rect x={x} y={base - height} width="56" height={height} fill={fill} fillOpacity="0.28" stroke={fill} strokeWidth="1.6" />
        <Tag x={x + 28} y={base - height - 6} size={13} mono>{value.toFixed(3)}</Tag>
        <Tag x={x + 28} y={base + 20} size={13}>{name}</Tag>
      </g>;
    })}
    <path d={`M40 ${base}H380`} stroke={ink.text} strokeWidth="1.6" />
  </Schematic>;
}

function GasRatios() {
  const [mach, setMach] = useState(0.8);
  const ratio = stagnationRatios(mach);
  const screened = mach >= 0.3;
  return <>
    <DualStage>
      <PlotStage formula="T₀/T = 1 + (γ−1) M²/2" status={screened ? 'COMPRESSIBLE' : 'LOW MACH'} tone={screened ? 'signal' : 'success'}>
        <StagnationBench mach={mach} ratio={ratio} />
      </PlotStage>
      <PlotStage formula="p₀/p = (T₀/T)^(γ/(γ−1))" status={'p₀/p ' + ratio.pressure.toFixed(3)} tone={screened ? 'signal' : 'primary'}>
        <Chart label="Isentropic stagnation pressure and density ratios versus Mach number" xLabel="Mach number"
          yLabel="Stagnation ratio" xDomain={[0, 1]} yDomain={[1, 2]} xTicks={[0, 0.3, 0.5, 0.8, 1]}
          compactXTicks={[0, 0.3, 0.8, 1]} yTicks={[1, 1.5, 2]}>
          {(x, y) => <>
            <PlotLine tone="limit" name="Low Mach screen" x={x} y={y} points={[[0.3, 1], [0.3, 2]]} />
            {['pressure', 'density'].map(key => <PlotLine key={key} name={key} tone={key === 'pressure' ? 'reference' : 'secondary'}
              x={x} y={y} points={samples(0, 1, 51).map(value => [value, stagnationRatios(value)[key]])} />)}
            <circle data-reading="Stagnation pressure" cx={x(mach)} cy={y(ratio.pressure)} r="5" fill="var(--text)" stroke={ink.plot} strokeWidth="2" />
          </>}
        </Chart>
        <SeriesKey entries={[['Pressure ratio', 'reference'], ['Density ratio', 'secondary'], ['Mach 0.3 screen', 'limit']]} />
      </PlotStage>
    </DualStage>
    <Controls>
      <Slider name="Mach number (dimensionless)" min={0} max={1} step={0.05} value={mach} onChange={setMach}
        format={value => value.toFixed(2)} />
    </Controls>
    <p className="cfd-status" data-warning={screened}>{mach < 0.3
      ? 'Low-Mach screen · check allowable density error' : 'Compressibility screen reached · consider density changes'}</p>
    <Metrics items={[
      ['Sound speed', ratio.soundSpeed.toFixed(2) + ' m/s'],
      ['Static to stagnation density increase', ((ratio.density - 1) * 100).toFixed(2) + '%'],
    ]} />
    <Takeaway>At Mach 0.3 the air becomes about 4.6% denser as it stops at the probe nose. How much error can you allow? Check local speeds, heating and pressure changes before assuming constant density.</Takeaway>
    <p className="lab-caption">Analytical teaching reference for dry air at 288.15 K. Stagnation ratios assume reversible adiabatic deceleration in a perfect gas. They cannot represent loss through shocks or heating in a real duct.</p>
    <ExactValues label="Stagnation values at the chosen Mach number" columns={['Mach', 'Temperature ratio', 'Pressure ratio', 'Density ratio']}
      rows={[[mach.toFixed(2), ratio.temperature.toFixed(4), ratio.pressure.toFixed(4), ratio.density.toFixed(4)]]} />
  </>;
}
