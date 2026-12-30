import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { MechLab, PlotStage, Schematic, Select } from './LabParts.jsx';
import { reactions, rotor, impact, column, solder, clipForce, ply, expansion, quote } from './experiments.js';
import { plank, spin } from '../figures/loads.jsx';
import { fall } from '../figures/stress.jsx';
import { comparison, strut } from '../figures/beams.jsx';
import { lever, relaxation, fibres } from '../figures/matter.jsx';
import { rail, costs } from '../figures/service.jsx';

function Bench({ title, height, children, controls, rows, result, note }) {
  return (
    <MechLab
      controls={controls}
      metrics={rows}
      takeaway={result}
      notes={[note]}
      table={{ summary: 'Inspect the readings', caption: title, columns: ['Quantity', 'Reading'], rows }}
    >
      <PlotStage formula={title} status={rows[0][1]} statusLive>
        <Schematic height={height} label={title + '. ' + rows.map((row) => row.join(' ')).join('. ')}>
          {children}
        </Schematic>
      </PlotStage>
    </MechLab>
  );
}

export function PlankLab() {
  const [x, set] = useState(1.5);
  const { left, right } = reactions(x);
  return (
    <Bench
      title="Reaction at A"
      height={255}
      controls={
        <Slider
          name="Load position from A"
          min={0}
          max={4}
          step={0.05}
          value={x}
          onChange={set}
          format={(v) => v.toFixed(2) + ' m'}
        />
      }
      rows={[
        ['Pin A', left.toFixed(2) + ' kN'],
        ['Roller B', right.toFixed(2) + ' kN'],
        ['Total', (left + right).toFixed(2) + ' kN'],
      ]}
      result={
        x === 2
          ? 'The load sits midway between the supports. Each carries half.'
          : (x < 2 ? 'A' : 'B') +
            ' is nearer and carries ' +
            (x === 0 || x === 4 ? 'the whole load.' : 'more of the load.')
      }
      note="The force at B times 4 m balances the turning effect of the load about A. The supports stay level and the plank has negligible weight."
    >
      {plank(x)}
    </Bench>
  );
}

export function SpinLab() {
  const [speed, set] = useState(1500),
    [ms, seek] = useState(0);
  const { force, horizontal } = rotor(speed, ms);
  return (
    <Bench
      title="Peak bearing pull"
      height={225}
      controls={
        <>
          <Slider
            name="Shaft speed"
            min={0}
            max={3000}
            step={50}
            value={speed}
            onChange={set}
            format={(v) => v + ' rpm'}
          />
          <Slider
            name="Time since start"
            min={0}
            max={40}
            step={0.5}
            value={ms}
            onChange={seek}
            format={(v) => v + ' ms'}
          />
        </>
      }
      rows={[
        ['Peak', force.toFixed(1) + ' N'],
        ['Horizontal pull', (Math.abs(horizontal) < 0.05 ? 0 : horizontal).toFixed(1) + ' N'],
        ['Turns per second', (speed / 60).toFixed(2)],
      ]}
      result={
        !speed
          ? 'At rest the mass produces no rotating force.'
          : Math.abs(horizontal) < 0.05
            ? 'The mass is above or below the axis. The bearing feels a vertical pull.'
            : 'The mass pulls the bearing to the ' + (horizontal > 0 ? 'right.' : 'left.')
      }
      note="Move time to turn the blue mass. The arrow points towards the axle. The trace shows the opposite force on the bearing, measured horizontally with right positive. One kilonewton is 1000 N. The rigid rotor starts each comparison with the mass on the right."
    >
      {spin(speed, ms)}
    </Bench>
  );
}

export function ImpactLab() {
  const [gap, set] = useState(10);
  const peak = impact(gap);
  return (
    <Bench
      title="Peak travel"
      height={240}
      controls={
        <Slider
          name="Drop gap"
          min={0}
          max={50}
          step={1}
          value={gap}
          onChange={set}
          format={(v) => v + ' mm'}
        />
      }
      rows={[
        ['Peak sag', peak.toFixed(2) + ' mm'],
        ['Gentle sag', '2 mm'],
        ['Impact factor', (peak / 2).toFixed(2)],
      ]}
      result={
        gap
          ? 'The box gains speed before contact. The peak exceeds twice the gentle sag.'
          : 'Without a gap the weight still arrives suddenly. The first peak is twice the gentle sag.'
      }
      note="Solid outlines show the release. At the first peak the dashed box presses on the shelf through its central foot. The dashed line on the graph marks 2 mm. This energy balance ignores losses and shelf mass."
    >
      {fall(gap)}
    </Bench>
  );
}

export function ColumnLab() {
  const [length, set] = useState(3);
  const [ends, setEnds] = useState('1');
  const k = Number(ends);
  const { buckling, yieldLoad } = column(length, k);
  return (
    <Bench
      title="Euler load"
      height={490}
      controls={
        <>
          <Select
            name="End supports"
            value={ends}
            onChange={setEnds}
            choices={[
              ['1', 'Pin and pin'],
              ['0.7', 'Fixed and pin'],
              ['0.5', 'Both fixed'],
              ['2', 'Fixed and free'],
            ]}
          />
          <Slider
            name="Column length"
            min={2}
            max={6}
            step={0.05}
            value={length}
            onChange={set}
            format={(v) => v.toFixed(2) + ' m'}
          />
        </>
      }
      rows={[
        ['Buckling', buckling.toFixed(1) + ' kN'],
        ['Yield', yieldLoad + ' kN'],
      ]}
      result={
        buckling > yieldLoad
          ? 'The tube would yield before it reached the elastic buckling load.'
          : 'Sideways buckling gives the lower ideal limit.'
      }
      note="Height follows length. Sideways motion is enlarged. The vertical scale changes with the supports. The round marker follows the Euler curve. The square stays at the yield load for 1900 mm² of steel at 250 MPa. Real columns may fail below both limits."
    >
      {strut(length, k, buckling < yieldLoad)}
      <g transform="translate(0 246)">{comparison(length, k)}</g>
    </Bench>
  );
}

export function SolderLab() {
  const [tin, set] = useState(40),
    alpha = solder(tin);
  return (
    <Bench
      title="Primary alpha"
      height={225}
      controls={
        <Slider
          name="Tin by mass"
          value={tin}
          min={18.3}
          max={61.9}
          step={0.1}
          onChange={set}
          format={(v) => v.toFixed(1) + '%'}
        />
      }
      rows={[
        ['Solid alpha', (100 * alpha).toFixed(1) + '%'],
        ['Liquid', (100 * (1 - alpha)).toFixed(1) + '%'],
      ]}
      result={
        tin === 18.3
          ? 'The liquid fraction falls to zero at the alpha end.'
          : tin === 61.9
            ? 'At the liquid end no primary alpha remains.'
            : tin === 40.1
              ? 'The two arms are equal, so the phases have equal mass.'
              : tin < 40.1
                ? 'The arm towards the liquid end is longer. More than half the mass is solid alpha.'
                : 'The arm towards the alpha end is longer. More than half the mass is liquid.'
      }
      note="The triangle marks the composition of the whole alloy. The part of the line to its right sets the fraction of solid alpha just above the eutectic temperature."
    >
      {lever(tin)}
    </Bench>
  );
}

export function ClipLab() {
  const [hours, set] = useState(500),
    part = clipForce(hours);
  return (
    <Bench
      title="Grip remaining"
      height={230}
      controls={
        <Slider
          name="Time held open"
          value={hours}
          min={0}
          max={3000}
          step={50}
          onChange={set}
          format={(v) => v + ' h'}
        />
      }
      rows={[
        ['Force left', (100 * part).toFixed(1) + '%'],
        ['Force lost', (100 * (1 - part)).toFixed(1) + '%'],
      ]}
      result={
        hours
          ? 'The jaws stay the same distance apart while the force falls.'
          : 'At the instant of opening, the clip still supplies its full initial force.'
      }
      note="For each 1000 hours at the same temperature, the force falls to about 37% of what it was at the beginning of those hours."
    >
      {relaxation(hours)}
    </Bench>
  );
}

export function FibreLab() {
  const [share, set] = useState(60),
    { along, across } = ply(share);
  return (
    <Bench
      title="Ply modulus · along first"
      height={316}
      controls={
        <Slider
          name="Fibre volume fraction"
          value={share}
          min={0}
          max={80}
          step={1}
          onChange={set}
          format={(v) => v + '%'}
        />
      }
      rows={[
        ['Along', along.toFixed(2) + ' GPa'],
        ['Across', across.toFixed(2) + ' GPa'],
      ]}
      result={
        share
          ? 'Along the fibres, both materials stretch by the same fraction. Across them, the softer matrix contributes most of the stretch in this model.'
          : 'Without fibres, both rules give the matrix modulus.'
      }
      note="The blue strips run vertically. Arrows show the pull. Both bars use the same scale. The model assumes perfect bonding and the same fibre modulus in both directions."
    >
      {fibres(share)}
    </Bench>
  );
}

export function RailLab() {
  const [temperature, set] = useState(40),
    [support, lock] = useState('free');
  const fixed = support === 'fixed';
  const { movement, stress } = expansion(temperature, fixed);
  const movementRow = ['Extension', movement.toFixed(2) + ' mm'];
  const stressRow = ['Stress', stress.toFixed(1) + ' MPa'];
  return (
    <Bench
      title={fixed ? 'Ends locked' : 'One end free'}
      height={204}
      controls={
        <>
          <Select
            name="End condition"
            value={support}
            onChange={lock}
            choices={[
              ['free', 'Free to expand'],
              ['fixed', 'Lock both ends'],
            ]}
          />
          <Slider
            name="Temperature rise"
            min={0}
            max={60}
            step={1}
            value={temperature}
            onChange={set}
            format={(v) => v + ' K'}
          />
        </>
      }
      rows={fixed ? [stressRow, movementRow] : [movementRow, stressRow]}
      result={
        !temperature
          ? 'There is no expansion to resist.'
          : fixed
            ? 'The ends cannot move apart. The supports squeeze the rail.'
            : 'The rail expands into the gap without building up stress.'
      }
      note="Movement is enlarged. The dashed line marks the original end. The calculation assumes uniform heating and perfectly rigid stops when locked."
    >
      {rail(temperature, fixed)}
    </Bench>
  );
}

export function CostLab() {
  const [batch, set] = useState(500);
  const { machine, cast, difference } = quote(batch);
  return (
    <Bench
      title="Machining cost"
      height={247}
      controls={
        <Slider
          name="Batch size"
          min={1}
          max={2000}
          step={1}
          value={batch}
          onChange={set}
          format={(v) => (v === 1 ? '1 part' : v + ' parts')}
        />
      }
      rows={[
        ['Machining', machine + ' units'],
        ['Casting', cast + ' units'],
        ['Machining minus casting', difference + ' units'],
      ]}
      result={
        (difference < 0 ? 'Machining' : 'Casting') +
        ' costs ' +
        Math.abs(difference) +
        ' units less for this batch.'
      }
      note="The circle shows machining at 50 units per part. The square shows casting at 5 units per part plus 40 000 for the tool. At the crossing the markers nearly coincide."
    >
      {costs(batch)}
    </Bench>
  );
}
