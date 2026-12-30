import React, { useState } from 'react';
import { PlotStage, Segmented, Slider, inUnit } from '../../../components/lab/LabParts.jsx';
import { Bench, Schematic } from '../../../components/lab/Apparatus.jsx';
import { label, bar, guide, blue, teal, warm } from '../figures/parts.jsx';
import { Arm } from '../figures/rotation.jsx';
import { Gauge, Speeds } from '../figures/fluids.jsx';
import { Fridge } from '../figures/thermal.jsx';
import { Modes } from '../figures/waves.jsx';
import { Cooling, Limits } from '../figures/evidence.jsx';
import { stationScreen } from './screen.js';
import {
  liftPower,
  tieForces,
  probePressure,
  modelSpeeds,
  cooler,
  pipeModes,
  coolingSteps,
  exactCooling,
} from './models.js';

function Trial({ title, height = 240, children, controls, metrics, takeaway, notes }) {
  const reading = metrics.map(([key, value]) => key + ' ' + value).join(', ');
  return (
    <Bench {...{ controls, metrics, takeaway, notes }}>
      <PlotStage formula={title} status={metrics[0].join(' · ')} statusLive>
        <Schematic height={height} label={title + '. ' + reading + '. ' + takeaway}>
          {children}
        </Schematic>
      </PlotStage>
    </Bench>
  );
}

export function LiftLab() {
  const [time, setTime] = useState(4),
    [eff, setEff] = useState(75);
  const { input, useful, waste } = liftPower(time, eff),
    watts = inUnit('W', 2);
  return (
    <Trial
      title="Motor power"
      height={203}
      controls={
        <>
          <Slider name="Lift time" value={time} min={2} max={8} step={0.5} format={inUnit('s', 1)} onChange={setTime} />
          <Slider name="Efficiency" value={eff} min={50} max={100} format={inUnit('%', 0)} onChange={setEff} />
        </>
      }
      metrics={[
        ['Input', watts(input)],
        ['Useful', watts(useful)],
        ['Lost', watts(waste)],
      ]}
      takeaway={
        waste
          ? 'The motor draws enough power for the lift and the losses. Only the useful part raises the load. The lost part mostly warms the motor and gears.'
          : 'All input power raises the load at this ideal setting.'
      }
      notes="Average power for a 15 kg load rising 2 m at constant speed. Efficiency is the useful share of the input. Starting surges are omitted."
    >
      {label(29, 30, 'Input · ' + watts(input), blue, 'start')}
      {bar(29, 43, input * 1.12, 26)}
      {label(29, 101, 'Useful', teal, 'start')}
      {waste > 0 && label(Math.max(95, 29 + useful * 1.12), 101, 'Lost', warm, 'start')}
      {bar(29, 112, useful * 1.12, 26, teal)}
      {bar(29 + useful * 1.12, 112, waste * 1.12, 26, warm)}
      {guide(`M${29 + input * 1.12} 43V72M${29 + input * 1.12} 108V144`)}
      {[0, 100, 200, 300].map((w) => (
        <g key={w}>
          {guide(`M${29 + 1.12 * w} 141v8`)}
          {label(29 + 1.12 * w, 171, w)}
        </g>
      ))}
      {label(200, 195, 'Power (W)')}
    </Trial>
  );
}
export function TieLab() {
  const [arm, set] = useState(0.4),
    { tension, pivot } = tieForces(arm);
  return (
    <Trial
      title="Bracket in balance"
      controls={
        <Slider
          name="Tie distance from pin"
          value={arm}
          min={0.2}
          max={1}
          step={0.05}
          format={inUnit('m')}
          onChange={set}
        />
      }
      metrics={[
        ['Tie', inUnit('N', 1)(tension)],
        ['Pin downwards', inUnit('N', 1)(-pivot)],
      ]}
      takeaway={
        'The tie gives ' +
        arm.toFixed(2) +
        ' m × ' +
        tension.toFixed(1) +
        ' N ≈ 40 N·m anticlockwise. The pin pushes down to balance the vertical forces.'
      }
      notes="The arm has negligible weight. The load acts downwards 1.25 m from the pin. All force arrows use the same fixed scale."
    >
      <Arm distance={arm} />
    </Trial>
  );
}

export function ProbeLab() {
  const [depth, setDepth] = useState(0.8),
    [air, setAir] = useState(100);
  const { absolute, excess } = probePressure(depth, air);
  return (
    <Trial
      title="Pressure at the probe"
      height={256}
      controls={
        <>
          <Slider
            name="Water depth above probe"
            min={0}
            max={2}
            step={0.05}
            value={depth}
            onChange={setDepth}
            format={inUnit('m')}
          />
          <Slider name="Air pressure" min={95} max={105} value={air} onChange={setAir} format={inUnit('kPa', 0)} />
        </>
      }
      metrics={[
        ['Absolute', inUnit('kPa')(absolute)],
        ['Above air', inUnit('kPa')(excess)],
      ]}
      takeaway={
        depth
          ? 'Subtract ' +
            air +
            ' kPa from the absolute reading. The remaining ' +
            excess.toFixed(2) +
            ' kPa comes from water alone.'
          : 'At the surface the probe reads air pressure alone.'
      }
      notes="Still fresh water at 1,000 kg/m³. Both dials run clockwise from 0 to 130 kPa. The extra water pressure is 9.8 kPa per metre."
    >
      <Gauge depth={depth} air={air} />
    </Trial>
  );
}

export function ScaleLab() {
  const [fraction, set] = useState(0.5),
    { reynolds, froude } = modelSpeeds(fraction);
  return (
    <Trial
      title="Speed relative to full size"
      controls={
        <Slider
          name="Length fraction"
          min={0.25}
          max={1}
          step={0.05}
          value={fraction}
          onChange={set}
          format={(v) => v.toFixed(2)}
        />
      }
      metrics={[
        ['Reynolds', reynolds.toFixed(3) + '×'],
        ['Froude', froude.toFixed(3) + '×'],
      ]}
      takeaway={
        fraction === 1
          ? 'At full length both markers meet at the original speed.'
          : 'The ring moves above full speed to match viscous effects. The solid dot moves below it to match waves.'
      }
      notes="The fluid and gravity stay the same. Surface tension is ignored. Each speed matches one ratio."
    >
      <Speeds fraction={fraction} />
    </Trial>
  );
}
export function CoolerLab() {
  const [hot, set] = useState(310),
    { work, rejected } = cooler(hot);
  return (
    <Trial
      title="Reversible refrigerator"
      controls={<Slider name="Hot side" min={300} max={330} value={hot} onChange={set} format={inUnit('K', 0)} />}
      metrics={[
        ['Minimum work rate', inUnit('W', 1)(work)],
        ['Heat to room', inUnit('W', 1)(rejected)],
        ['Best possible cooling COP', (58 / work).toFixed(2)],
      ]}
      takeaway={
        'Moving 58 W across a ' +
        (hot - 290) +
        ' K gap needs at least ' +
        work.toFixed(1) +
        ' W. That power also reaches the room.'
      }
      notes="Only the length of the work arrow measures power. The horizontal arrows show direction. Real machines need more work than this reversible limit."
    >
      <Fridge hot={hot} />
    </Trial>
  );
}

export function PipeLab() {
  const [length, setLength] = useState(0.85),
    [closed, setClosed] = useState(false);
  const modes = pipeModes(length, closed);
  return (
    <Trial
      title="Pressure along the pipe"
      height={302}
      controls={
        <>
          <Slider
            name="Pipe length"
            min={0.425}
            max={1.7}
            step={0.025}
            value={length}
            format={inUnit('m', 3)}
            onChange={setLength}
          />
          <Segmented
            label="Right end"
            value={closed}
            options={[
              [false, 'Open'],
              [true, 'Closed'],
            ]}
            onChange={setClosed}
          />
        </>
      }
      metrics={modes.map(({ frequency }, i) => ['Mode ' + (i + 1), inUnit('Hz')(frequency)])}
      takeaway={
        closed
          ? 'The closed end has the largest pressure swing. The second frequency is three times the first.'
          : 'Both open ends stay at zero pressure change. The second frequency is twice the first.'
      }
      notes="Each line is a snapshot at peak vibration, scaled to its own maximum. Length has a fixed scale. Air carries sound at 340 m/s. The model ignores end corrections."
    >
      <Modes length={length} closed={closed} />
    </Trial>
  );
}

export function CoolingLab() {
  const [n, set] = useState(2),
    end = coolingSteps(n).at(-1)[1],
    exact = exactCooling(600);
  return (
    <Trial
      title="Excess after 600 s"
      controls={
        <Segmented label="Euler steps" value={n} options={[1, 2, 4, 8].map((v) => [v, String(v)])} onChange={set} />
      }
      metrics={[
        ['Euler', inUnit('K', 3)(end)],
        ['Exact', inUnit('K', 3)(exact)],
        ['Shortfall', inUnit('K', 3)(exact - end)],
      ]}
      takeaway={
        'Each step holds the slope for ' +
        600 / n +
        ' s. The estimate finishes ' +
        (exact - end).toFixed(3) +
        ' K below the exact curve.'
      }
      notes="Cooling starts 10 K above the room. The time constant is 600 s. Only the size of the calculation step changes. There is no measurement noise."
    >
      <Cooling count={n} />
    </Trial>
  );
}

export function StationLab() {
  const [name, set] = useState('A'),
    { checks } = stationScreen(name);
  const failed = checks.filter((check) => !check.pass);
  return (
    <Trial
      title="Twenty-minute station check"
      height={389}
      controls={
        <Segmented
          label="Housing and intake"
          value={name}
          options={['A', 'B'].map((v) => [v, 'Option ' + v])}
          onChange={set}
        />
      }
      metrics={[['Outside limits', failed.length + ' of 4']]}
      takeaway={
        failed.length
          ? 'Option ' + name + ' misses these limits. ' + failed.map((check) => check.label).join(', ') + '.'
          : 'Option B clears all four calculated limits. Check it in a field trial.'
      }
      notes="Each scale starts at zero and ends at 140% of its limit. The shaded part is allowed. The flow and heating duty stay fixed. Sunlight and field uncertainty are excluded."
    >
      <Limits checks={checks} />
    </Trial>
  );
}
