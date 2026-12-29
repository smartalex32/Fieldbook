import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { MechLab, PlotStage, Schematic } from './LabParts.jsx';
import { reactions, rotor } from './experiments.js';
import { plank, spin } from '../figures/loads.jsx';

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
    [ms, seek] = useState(5);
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
        ['Horizontal pull', horizontal.toFixed(1) + ' N'],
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

import { fall } from '../figures/stress.jsx';
import { impact } from './experiments.js';

export function ImpactLab(){
 const [gap,set]=useState(10);
 const peak=impact(gap);
 return <Bench title="Peak travel" height={240}
 controls={<Slider name="Drop gap" min={0} max={50} step={1} value={gap} onChange={set} format={v=>v+' mm'}/>}
 rows={[['Peak sag',peak.toFixed(2)+' mm'],['Gentle sag','2 mm'],['Impact factor',(peak/2).toFixed(2)]]}
 result={gap?'The box gains speed before contact. The peak exceeds twice the gentle sag.':'Without a gap the weight still arrives suddenly. The first peak is twice the gentle sag.'}
 note="The straight dashed shelf marks first contact. The dashed line on the graph marks 2 mm. This energy balance ignores losses and shelf mass.">{fall(gap)}</Bench>
}

import { comparison } from '../figures/beams.jsx';
import { column } from './experiments.js';

export function ColumnLab(){
 const [length,set]=useState(3);
 const {buckling,yieldLoad}=column(length);
 return <Bench title="Euler load" height={245}
 controls={<Slider name="Pinned length" min={2} max={6} step={0.05} value={length} onChange={set} format={v=>v.toFixed(2)+' m'}/>}
 rows={[['Buckling',buckling.toFixed(1)+' kN'],['Yield',yieldLoad+' kN']]}
 result={buckling>yieldLoad?'The tube would yield before it reached the elastic buckling load.':'Sideways buckling gives the lower ideal limit.'}
 note="The round marker follows the Euler curve. The square stays at the yield load for 1900 mm² of steel at 250 MPa. Real columns may fail below both limits.">{comparison(length)}</Bench>
}
