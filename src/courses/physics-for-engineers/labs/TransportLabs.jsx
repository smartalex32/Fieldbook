import React, { useRef, useState } from 'react';
import { StagePair, PlotStage, usePlayback, PlaybackBar } from '../../../components/lab/LabBench.jsx';
import { Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Bench, Label, Playback, Schematic, Select, Trace, sampleCurve, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { enclosureHeating, gasExpansion, idealWaterFlow } from './models.js';

/* ───────────────────────── Section speed and pressure ───────────────────────── */

const waterGravity = 9.8;
const drawnInletHead = 6;
const pxPerMetre = 22;
const inletRadius = 20;
const pipeStations = { inletEnd: 150, outletStart: 214, end: 372, start: 26 };

/** Pipe radius and centreline (in px) along the drawing. */
function pipeAt(x, ratio, elevation) {
  const { inletEnd, outletStart } = pipeStations;
  const f = Math.min(1, Math.max(0, (x - inletEnd) / (outletStart - inletEnd)));
  const smooth = f * f * (3 - 2 * f);
  return {
    radius: inletRadius * (1 + (ratio - 1) * smooth),
    centre: 200 - pxPerMetre * elevation * smooth,
  };
}

/** Equal-volume parcel positions: spacing widens where the pipe narrows, as continuity requires. */
function parcelPositions(ratio, elevation, offset) {
  const xs = [];
  const step = 2;
  const cumulative = [0];
  for (let x = pipeStations.start; x <= pipeStations.end; x += step) {
    xs.push(x);
    if (xs.length > 1) cumulative.push(cumulative.at(-1) + (pipeAt(x, ratio, elevation).radius / inletRadius) ** 2 * step);
  }
  const total = cumulative.at(-1);
  const spacing = 24;
  const positions = [];
  for (let q = (offset % spacing + spacing) % spacing; q < total; q += spacing) {
    let index = cumulative.findIndex(value => value >= q);
    if (index < 1) index = 1;
    const f = (q - cumulative[index - 1]) / (cumulative[index] - cumulative[index - 1] || 1);
    positions.push(xs[index - 1] + f * step);
  }
  return positions;
}

function PipeScene({ speed, ratio, elevation, result, offset }) {
  const outletSpeed = result.outletSpeed;
  const velocityHead1 = speed ** 2 / (2 * waterGravity);
  const velocityHead2 = outletSpeed ** 2 / (2 * waterGravity);
  const energyLine = 200 - pxPerMetre * (drawnInletHead + velocityHead1);
  const top1 = 200 - pxPerMetre * drawnInletHead;
  const top2 = 200 - pxPerMetre * (drawnInletHead + velocityHead1 - velocityHead2);
  const wallPoints = side => Array.from({ length: 88 }, (_, index) => {
    const x = pipeStations.start + index * (pipeStations.end - pipeStations.start) / 87;
    const { radius, centre } = pipeAt(x, ratio, elevation);
    return `${x.toFixed(1)},${(centre + side * radius).toFixed(1)}`;
  });
  const wall = side => 'M' + wallPoints(side).join('L');
  const tubes = [[92, top1, 'Section 1'], [300, top2, 'Section 2']];
  const parcels = parcelPositions(ratio, elevation, offset);
  return <Schematic height={304}
    label={`Pipe with an outlet ${fixed(ratio, 2)} times the inlet diameter, raised ${fixed(elevation, 1)} metres. Piezometer tubes show the outlet pressure head ${fixed(result.pressureChange / 1000 / 9.8, 2)} metres relative to the inlet. Dots mark equal volumes of water.`}>
    <Label x={12} y={22} anchor="start" size={15}>Head scale fixed</Label>
    <line x1={20} x2={392} y1={energyLine} y2={energyLine} stroke={tone.amber} strokeWidth="1.8" strokeDasharray="8 3 2 3" />
    <Label x={390} y={energyLine - 8} anchor="end" size={14} fill={tone.amber}>total head</Label>
    <polygon points={[...wallPoints(-1), ...wallPoints(1).reverse()].join(' ')} fill={tone.blue} fillOpacity="0.14" />
    <path d={wall(-1)} fill="none" stroke={tone.ink} strokeWidth="2.2" />
    <path d={wall(1)} fill="none" stroke={tone.ink} strokeWidth="2.2" />
    {parcels.map(x => {
      const { radius, centre } = pipeAt(x, ratio, elevation);
      return <g key={x.toFixed(2)}>
        {[-0.5, 0, 0.5].map(row => <circle key={row} cx={x} cy={centre + row * radius} r="2.6" fill={tone.blue} />)}
      </g>;
    })}
    {tubes.map(([x, columnTop, name], index) => {
      const { radius, centre } = pipeAt(x, ratio, elevation);
      const pipeTop = centre - radius;
      const vHead = index ? velocityHead2 : velocityHead1;
      return <g key={name}>
        <rect x={x - 5} y={Math.min(columnTop, pipeTop) - 14} width="10" height={pipeTop - Math.min(columnTop, pipeTop) + 14}
          fill="none" stroke={tone.muted} strokeWidth="1.4" />
        <rect x={x - 4} y={columnTop} width="8" height={Math.max(0, pipeTop - columnTop)} fill={tone.blue} fillOpacity="0.55" />
        <line x1={x - 9} x2={x + 9} y1={columnTop} y2={columnTop} stroke={tone.blue} strokeWidth="2" />
        {vHead * pxPerMetre > 7 && <Arrow x1={x + 14} y1={columnTop} x2={x + 14} y2={energyLine} color={tone.violet} width={1.4} head={6} doubleEnded />}
        <Label x={x} y={268} size={14.5}>{name}</Label>
        <Label x={x} y={288} size={14} weight={500} fill={tone.muted} mono>{`${fixed(index ? outletSpeed : speed, 2)} m/s`}</Label>
      </g>;
    })}
    {velocityHead2 * pxPerMetre > 22 && <Label x={282} y={(top2 + energyLine) / 2 + 5} anchor="end" size={14} fill={tone.violet}>speed head</Label>}
    {elevation !== 0 && <>
      <line x1={228} x2={386} y1={200} y2={200} stroke={tone.muted} strokeDasharray="3 3" />
      <Arrow x1={380} y1={200} x2={380} y2={200 - pxPerMetre * elevation} color={tone.muted} width={1.4} head={6} />
      <Label x={390} y={22} anchor="end" size={14} weight={500} fill={tone.muted}>{`Outlet height ${elevation > 0 ? '+' : ''}${fixed(elevation, 1)} m`}</Label>
    </>}
  </Schematic>;
}

export function FluidLab() {
  const [speed, setSpeed] = useState(1);
  const [diameter, setDiameter] = useState(0.75);
  const [elevation, setElevation] = useState(0);
  const result = idealWaterFlow(speed, diameter, elevation);
  const deltaKPa = result.pressureChange / 1000;
  const playhead = usePlayhead({ duration: 24, rate: 24 * Math.max(speed, 0) / 1.2, step: 6, loop: true });
  const hydrostatic = -1000 * waterGravity * elevation / 1000;
  return <Bench
    controls={<>
      <Slider name="Inlet speed" value={speed} min={0} max={2} step={0.1} onChange={setSpeed} format={value => `${value} m/s`} />
      <Slider name="Outlet to inlet diameter ratio" value={diameter} min={0.5} max={1.5} step={0.05}
        onChange={setDiameter} format={value => value.toFixed(2)} />
      <Slider name="Outlet elevation relative to inlet" value={elevation} min={-1} max={1} step={0.1}
        onChange={setElevation} format={value => `${value} m`} />
    </>}
    metrics={[
      ['Outlet speed', `${result.outletSpeed.toFixed(2)} m/s`],
      ['Outlet minus inlet pressure', `${deltaKPa.toFixed(2)} kPa`, deltaKPa < 0 ? 'signal' : undefined],
      ['Outlet to inlet area ratio', (diameter ** 2).toFixed(3)],
    ]}
    takeaway={speed===0 ? 'With the water at rest, only elevation changes the pressure difference.' : "The same volume passes every section each second, so a narrower outlet runs faster. Faster water and a higher outlet both take head away from pressure, while the total head line stays level."}
    notes="Uniform section speeds for 1,000 kg/m³ water and steady ideal flow without losses or a pump. The inlet column height is arbitrary because only differences matter. Absolute pressure and vapour margin require a measured inlet pressure.">
    <StagePair>
      <PlotStage formula="A₁v₁ = A₂v₂" status={`OUTLET ${fixed(result.outletSpeed, 2)} m/s`}>
        <PipeScene speed={speed} ratio={diameter} elevation={elevation} result={result} offset={playhead.time} />
        <Playback playhead={playhead}
          readout={speed === 0 ? 'Water at rest · hydrostatic only' : 'Dots mark equal volumes · slowed'} />
      </PlotStage>
      <PlotStage formula="p₂ − p₁ = ½ρ(v₁² − v₂²) − ρgΔz" status={deltaKPa < 0 ? 'LOWER AT OUTLET' : deltaKPa > 0 ? 'HIGHER AT OUTLET' : 'EQUAL PRESSURE'}
        tone={deltaKPa < 0 ? 'signal' : 'success'} captionLeft={`Δp ${fixed(deltaKPa, 2)} kPa`} captionRight="Dot: selected ratio">
        <Trace label="Outlet minus inlet pressure against the outlet to inlet diameter ratio, with the elevation-only part shown"
          xLabel="Outlet to inlet diameter ratio" yLabel="Outlet − inlet (kPa)" xRange={[0.5, 1.5]} yRange={[-40, 20]}
          xTicks={[0.5, 0.75, 1, 1.25, 1.5]} compactXTicks={[0.5, 1, 1.5]} yTicks={[-40, -20, 0, 20]}
          lines={[
            { name: 'Flow and elevation', data: sampleCurve(0.5, 1.5, ratio => idealWaterFlow(speed, ratio, elevation).pressureChange / 1000), tone: tone.blue },
            { name: 'Elevation only', data: [[0.5, hydrostatic], [1.5, hydrostatic]], tone: tone.muted, pattern: 'dashed', width: 1.8 },
          ]}
          limits={[{ value: 0, tone: tone.axis, pattern: 'solid' }]}
          cursor={diameter}
          markers={[{ at: [diameter, deltaKPa], tone: tone.amber }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

/* ───────────────────────── Expansion paths and boundary work ───────────────────────── */

// Low-discrepancy positions so the same molecules spread evenly through any volume.
const gasParticles = Array.from({ length: 36 }, (_, index) => [
  (0.5 + (index + 1) * 0.7548776662) % 1,
  (0.5 + (index + 1) * 0.5698402910) % 1,
]);

function CylinderScene({ volume, process, state, maxVolume = 4 }) {
  const x0 = 34;
  const perLitre = 72;
  const top = 72;
  const bottom = 156;
  const piston = x0 + volume * perLitre;
  const barrelEnd = x0 + maxVolume * perLitre + 18;
  const insulated = process === 'adiabatic';
  return <Schematic height={262}
    label={`Piston and cylinder holding ${fixed(volume, 2)} litres of gas at ${fixed(state.pressure / 1000, 1)} kilopascals and ${fixed(state.temperature, 2)} kelvin. ${insulated ? 'The walls are insulated, so no heat crosses.' : 'The reservoir stays at 293.15 kelvin.'}`}>
    <Label x={12} y={22} anchor="start" size={15}>{insulated ? 'Insulated cylinder' : 'Cylinder on a 293.15 K reservoir'}</Label>
    <Label x={12} y={48} anchor="start" size={14.5} mono>{`p ${fixed(state.pressure / 1000, 1)} kPa`}</Label>
    <Label x={150} y={48} anchor="start" size={14.5} mono>{`T ${fixed(state.temperature, 2)} K`}</Label>
    <Label x={340} y={22} size={13.5}>0 to 300 K</Label>
    <rect x="295" y="33" width="93" height="12" fill="none" stroke={tone.ink}/>
    <rect x="296" y="34" width={91*state.temperature/300} height="10" fill={tone.rose}/>
    {insulated && <path d={`M${x0 - 9} ${top - 9}H${barrelEnd}M${x0 - 9} ${bottom + 9}H${barrelEnd}M${x0 - 9} ${top - 9}V${bottom + 9}`}
      stroke={tone.muted} strokeWidth="7" strokeDasharray="3 3" fill="none" />}
    <rect x={x0} y={top} width={piston - x0} height={bottom - top} fill={tone.blue} fillOpacity={0.06 + 0.16 * Math.min(1, state.pressure / 150000)} />
    {gasParticles.map(([u, v], index) => <circle key={index} cx={x0 + 6 + u * (piston - x0 - 12)} cy={top + 6 + v * (bottom - top - 12)}
      r="2.6" fill={tone.blue} />)}
    <path d={`M${barrelEnd} ${top}H${x0}V${bottom}H${barrelEnd}`} fill="none" stroke={tone.ink} strokeWidth="2.6" />
    <rect x={piston} y={top + 2} width="12" height={bottom - top - 4} fill={tone.card} stroke={tone.ink} strokeWidth="2" />
    <line x1={piston + 12} x2={Math.min(396, piston + 46)} y1={(top + bottom) / 2} y2={(top + bottom) / 2} stroke={tone.ink} strokeWidth="4" />
    {volume > 1 && <Arrow x1={piston + 20} y1={(top + bottom) / 2 - 16} x2={piston + 48} y2={(top + bottom) / 2 - 16} color={tone.violet} width={2.4} head={9} />}
    {[1, 2, 3, 4].map(litres => <g key={litres}>
      <line x1={x0 + litres * perLitre} x2={x0 + litres * perLitre} y1={bottom + 12} y2={bottom + 19} stroke={tone.muted} strokeWidth="1.5" />
      <Label x={x0 + litres * perLitre} y={bottom + 35} size={14} weight={500} fill={tone.muted} mono>{litres + ' L'}</Label>
    </g>)}
    {volume === 1 ? <Label x={200} y={232}>Initial state · no work yet</Label> : insulated
      ? <Label x={200} y={232} size={14} fill={tone.muted}>No heat crosses: the gas cools as it works</Label>
      : <>
        {[0.5, 1.5, 2.5, 3.5].filter(litres => litres < volume).map(litres => <Arrow key={litres} x1={x0 + litres * perLitre} y1={218} x2={x0 + litres * perLitre} y2={bottom + 4}
          color={tone.amber} width={2.2} head={8} />)}
        <rect x={x0} y={220} width={maxVolume * perLitre} height="22" rx="3" fill={tone.amber} fillOpacity="0.2" stroke={tone.amber} />
        <Label x={x0 + maxVolume * perLitre / 2} y={236} size={14} fill={tone.ink}>heat in from the reservoir</Label>
      </>}
  </Schematic>;
}

export function GasLab() {
  const [ratio, setRatio] = useState(2);
  const [pressure, setPressure] = useState(100);
  const [process, setProcess] = useState('isothermal');
  const state = (volume, path) => gasExpansion(pressure * 1000, volume, path);
  const isothermal = sampleCurve(1, 4, volume => state(volume, 'isothermal').pressure / 1000);
  const adiabatic = sampleCurve(1, 4, volume => state(volume, 'adiabatic').pressure / 1000);
  const result = state(ratio, process);
  const playhead = usePlayhead({ duration: 1, rate: 0.4, step: 0.1, startAtEnd: true, disabled: ratio === 1 });
  const volume = 1 + (ratio - 1) * playhead.time;
  const now = state(volume, process);
  const selectedTone = process === 'isothermal' ? tone.blue : tone.teal;
  const otherWork = state(ratio, process === 'isothermal' ? 'adiabatic' : 'isothermal').work;
  return <Bench
    controls={<>
      <Select name="Selected expansion path" value={process} onChange={setProcess}
        choices={[['isothermal', 'Isothermal'], ['adiabatic', 'Reversible adiabatic']]} />
      <Slider name="Final to starting volume ratio" value={ratio} min={1} max={4} step={0.05}
        onChange={setRatio} format={value => value.toFixed(2)} />
      <Slider name="Starting pressure" value={pressure} min={50} max={150} onChange={setPressure} format={value => `${value} kPa`} />
    </>}
    metrics={[
      ['Final absolute pressure', `${(result.pressure / 1000).toFixed(2)} kPa`],
      ['Final temperature', `${result.temperature.toFixed(2)} K`],
      ['Work done by the gas', `${result.work.toFixed(2)} J`],
      ['Work on the other path', `${otherWork.toFixed(2)} J`],
    ]}
    takeaway={ratio===1 ? 'With no change of volume both paths give zero work and unchanged temperature.' : "Work done by the gas is the area under its pressure–volume curve. Held at constant temperature, heat flows in during expansion and keeps the pressure higher, so the isothermal path does more work than the insulated one."}
    notes="A fixed amount of monatomic ideal gas starts at 1 L and 293.15 K in each run. The paths are quasi-static. The adiabatic path is reversible and exchanges no heat. Playback replays the expansion from 1 L to the selected final volume.">
    <StagePair>
      <PlotStage formula={process === 'isothermal' ? 'pV = constant' : 'pV^γ = constant, γ = 5/3'}
        status={ratio === 1 ? 'NO EXPANSION' : process === 'isothermal' ? 'HEAT IN = WORK OUT' : 'NO HEAT · GAS COOLS'} tone={process === 'isothermal' ? 'signal' : 'primary'}>
        <CylinderScene volume={volume} process={process} state={now} />
        <Playback playhead={playhead}
          readout={`V ${fixed(volume, 2)} L · W ${fixed(now.work, 1)} J so far`} />
      </PlotStage>
      <PlotStage formula="W = ∫ p dV" status={`W ${fixed(result.work, 1)} J`}
        captionLeft={`Shaded: work on the ${process === 'isothermal' ? 'isothermal' : 'adiabatic'} path`} captionRight="Dot: current state">
        <Trace label="Pressure–volume curves for isothermal and reversible adiabatic expansion with the work area under the selected path shaded"
          xLabel="Volume (L)" yLabel="Absolute pressure (kPa)" xRange={[1, 4]} yRange={[0, 150]}
          xTicks={[1, 2, 3, 4]} yTicks={[0, 50, 100, 150]}
          lines={[
            { data: sampleCurve(1, volume, v => state(v, process).pressure / 1000, 80), tone: selectedTone, width: 0.01, fill: { base: 0 } },
            { name: 'Isothermal', data: isothermal, tone: tone.blue, width: process === 'isothermal' ? 3 : 1.8 },
            { name: 'Reversible adiabatic', data: adiabatic, tone: tone.teal, pattern: 'dashed', width: process === 'adiabatic' ? 3 : 1.8 },
          ]}
          limits={[{ name: 'Final volume', value: ratio, vertical: true, tone: tone.muted, pattern: 'dotted' }]}
          markers={[{ at: [volume, now.pressure / 1000], tone: tone.amber }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

/* ───────────────────────── Enclosure warm-up ───────────────────────── */

function ThermalScene({ power, resistance, capacity, state }) {
  const flowOut = state.rise / resistance;
  const stored = Math.max(0, power - flowOut);
  const maxRise = 50;
  const fill = Math.min(1, state.rise / maxRise);
  const target = Math.min(1, state.steadyRise / maxRise);
  const widthFor = watts => 1.5 + 4.5 * watts / 15;
  const tube = { x: 338, top: 62, height: 150 };
  const level = fraction => tube.top + 4 + (tube.height - 8) * (1 - fraction);
  return <Schematic height={300}
    label={`Enclosure with a ${power} watt heater. Temperature rise ${fixed(state.rise, 1)} kelvin of a steady ${fixed(state.steadyRise, 1)} kelvin. ${fixed(flowOut, 2)} watts leave through the wall and ${fixed(stored, 2)} watts are being stored.`}>
    <Label x={12} y={22} anchor="start" size={15}>Where the heater power goes</Label>
    <rect x={20} y={40} width={214} height={130} rx="10" fill={tone.card} stroke={tone.ink} strokeWidth="2.4" />
    <Label x={127} y={62} size={14} weight={500} fill={tone.muted}>{`enclosure · ${capacity} J/K`}</Label>
    <path d="M40 140h10l5-10 10 20 10-20 10 20 10-20 5 10h10" fill="none" stroke={tone.rose} strokeWidth="2.6" />
    <Label x={75} y={162} size={14} fill={tone.rose}>{`heater ${power} W`}</Label>
    {stored > 0.05 && <Arrow x1={104} y1={138} x2={130} y2={102} color={tone.amber} width={widthFor(stored)} head={10} />}
    <Label x={226} y={96} anchor="end" size={14} fill={tone.amber}>{`stored ${fixed(stored, 1)} W`}</Label>
    {flowOut > 0.05 && <Arrow x1={236} y1={124} x2={312} y2={124} color={tone.blue} width={widthFor(flowOut)} head={11} />}
    <Label x={274} y={112} size={14} fill={tone.blue}>{`lost ${fixed(flowOut, 1)} W`}</Label>
    <Label x={274} y={148} size={13.5} weight={500} fill={tone.muted} mono>{`${fixed(resistance, 1)} K/W`}</Label>
    <Label x={tube.x} y={52} size={14}>rise</Label>
    <rect x={tube.x - 12} y={tube.top} width="24" height={tube.height} rx="12" fill="none" stroke={tone.ink} strokeWidth="2" />
    <rect x={tube.x - 7} y={level(fill)} width="14" height={tube.top + tube.height - 4 - level(fill)} rx="6" fill={tone.rose} fillOpacity="0.75" />
    <line x1={tube.x - 18} x2={tube.x + 18} y1={level(target)} y2={level(target)} stroke={tone.amber} strokeWidth="2.2" strokeDasharray="5 3" />
    <Label x={tube.x + 22} y={level(target) + 5} anchor="start" size={13.5} fill={tone.amber}>end</Label>
    <Label x={tube.x} y={234} size={14.5} mono>{`+${fixed(state.rise, 1)} K`}</Label>

    <Label x={12} y={204} anchor="start" size={14} weight={500} fill={tone.muted}>Equivalent thermal circuit</Label>
    <path d="M50 222H250M50 282H250M50 222V236M50 268V282M130 222V246M130 258V282M210 222V232M210 272V282" stroke={tone.ink} strokeWidth="1.8" fill="none" />
    <circle cx="50" cy="252" r="16" fill={tone.plot} stroke={tone.rose} strokeWidth="2" />
    <Arrow x1={50} y1={262} x2={50} y2={242} color={tone.rose} width={2} head={7} />
    <path d="M116 246H144M116 258H144" stroke={tone.amber} strokeWidth="3" />
    <path d="M210 232l-7 4 14 8-14 8 14 8-14 8 7 4" fill="none" stroke={tone.blue} strokeWidth="2" />
    <Label x={74} y={257} anchor="start" size={14} fill={tone.rose}>P</Label>
    <Label x={152} y={257} anchor="start" size={14} fill={tone.amber}>C</Label>
    <Label x={226} y={257} anchor="start" size={14} fill={tone.blue}>R</Label>
    <Label x={262} y={226} anchor="start" size={13.5} weight={500} fill={tone.muted}>node</Label>
    <Label x={262} y={286} anchor="start" size={13.5} weight={500} fill={tone.muted}>ambient</Label>
  </Schematic>;
}

export function HeatLab() {
  const [power, setPower] = useState(10);
  const [resistance, setResistance] = useState(2);
  const [capacity, setCapacity] = useState(300);
  const [minutes, setMinutes] = useState(10);
  const [playing, setPlaying] = useState(false);
  const clock = useRef(minutes);
  clock.current = playing ? clock.current : minutes;
  usePlayback({
    playing,
    onTick: dt => {
      const next = Math.min(60, clock.current + dt * 6);
      clock.current = next;
      setMinutes(Math.round(next));
      if (next >= 60) setPlaying(false);
    },
  });
  const state = time => enclosureHeating(power, resistance, capacity, time * 60);
  const current = state(minutes);
  const { rise, steadyRise, timeConstant } = current;
  const tauMinutes = timeConstant / 60;
  const doubled = time => enclosureHeating(power, resistance, capacity * 2, time * 60).rise;
  const fraction = steadyRise > 0 ? rise / steadyRise : 0;
  return <Bench
    controls={<>
      <Slider name="Input power" value={power} min={0} max={15} onChange={setPower} format={value => `${value} W`} />
      <Slider name="Thermal resistance" value={resistance} min={0.5} max={3} step={0.1}
        onChange={setResistance} format={value => `${value.toFixed(1)} K/W`} />
      <Slider name="Heat capacity" value={capacity} min={100} max={1000} step={50}
        onChange={setCapacity} format={value => `${value} J/K`} />
      <Slider name="Time after switch-on" value={minutes} min={0} max={60} onChange={value => {
        setPlaying(false);
        setMinutes(value);
      }} format={value => `${value} min`} />
    </>}
    metrics={[
      ['Rise at selected time', `${rise.toFixed(2)} K`],
      ['Steady rise above ambient', `${steadyRise.toFixed(2)} K`],
      ['Thermal time constant', `${tauMinutes.toFixed(2)} min`],
      ['Temperature at selected time', `${(20+rise).toFixed(2)} °C`],
      ['Share of steady rise reached', !power ? 'No rise' : `${(100 * fraction).toFixed(1)}%`],
    ]}
    takeaway="Power times thermal resistance gives the final temperature rise. Resistance times heat capacity gives the time constant. After one time constant the rise reaches about 63% of its final value."
    notes="A single uniform node starts at room temperature (20 °C). Input power, ambient temperature and thermal resistance stay constant. The dashed comparison curve doubles the heat capacity at the same power and resistance.">
    <StagePair>
      <PlotStage formula="P = C dT/dt + ΔT / R" status={!power ? 'NO HEATING' : fraction > 0.99 ? 'WITHIN 1% OF TARGET' : `${fixed(100 * fraction, 0)}% OF STEADY RISE`}
        tone={fraction > 0.99 ? 'success' : 'primary'}>
        <ThermalScene power={power} resistance={resistance} capacity={capacity} state={current} />
        <div className="apparatus-stage-foot">
          <PlaybackBar playing={playing} readout={`t ${minutes} min · ${fixed(minutes / tauMinutes, 2)} τ`}
            onTogglePlay={() => {
              if (!playing && minutes >= 60) {
                clock.current = 0;
                setMinutes(0);
              }
              setPlaying(value => !value);
            }}
            onStep={() => {
              setPlaying(false);
              setMinutes(value => Math.min(60, value + 5));
            }}
            stepLabel="+5 min"
            onReset={() => {
              setPlaying(false);
              setMinutes(0);
            }} />
        </div>
      </PlotStage>
      <PlotStage formula="ΔT = PR (1 − e^(−t/RC))" status={`τ ${fixed(tauMinutes, 1)} min`}
        captionLeft={`Steady ${fixed(steadyRise, 1)} K above ambient`} captionRight="Cursor: selected time">
        <Trace label="Enclosure temperature rise after switch-on, with the steady target, one time constant and a doubled heat capacity for comparison"
          xLabel="Time (min)" yLabel="Temperature rise (K)" xRange={[0, 60]} yRange={[0, 50]}
          xTicks={[0, 15, 30, 45, 60]} yTicks={[0, 10, 20, 30, 40, 50]}
          lines={[
            { name: 'Transient rise', data: sampleCurve(0, 60, time => state(time).rise), tone: tone.rose },
            { name: 'Twice the heat capacity', data: sampleCurve(0, 60, doubled), tone: tone.muted, pattern: 'dashed', width: 1.8 },
          ]}
          limits={[
            { name: 'Steady target', value: steadyRise, tone: tone.amber },
            { name: 'One time constant', value: tauMinutes, vertical: true, tone: tone.muted, pattern: 'dotted' },
          ]}
          cursor={minutes}
          markers={[{ at: [minutes, rise], tone: tone.rose }, { at: [tauMinutes, state(tauMinutes).rise], tone: tone.teal, r: 4.5 }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
