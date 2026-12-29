import React, { useState } from 'react';
import { PlotStage, Segmented, Slider, inUnit } from '../../../components/lab/LabParts.jsx';
import { Bench, Schematic } from '../../../components/lab/Apparatus.jsx';
import { label, bar, guide, blue, teal, warm } from '../figures/parts.jsx';
import { Arm } from '../figures/rotation.jsx';
import { liftPower, tieForces } from './models.js';

function Trial({ title, height=240, children, controls, metrics, takeaway, notes }) {
  const reading=metrics.map(([key,value])=>key+' '+value).join(', ');
  return <Bench {...{controls,metrics,takeaway,notes}}>
    <PlotStage formula={title} status={metrics[0].join(' · ')} statusLive>
      <Schematic height={height} label={title+'. '+reading+'. '+takeaway}>{children}</Schematic>
    </PlotStage>
  </Bench>;
}

export function LiftLab(){
  const [time,setTime]=useState(4), [eff,setEff]=useState(75);
  const {input,useful,waste}=liftPower(time,eff), watts=inUnit('W',2);
  return <Trial title="Motor power" height={203}
    controls={<><Slider name="Lift time" value={time} min={2} max={8} step={.5} format={inUnit('s',1)} onChange={setTime}/>
    <Slider name="Efficiency" value={eff} min={50} max={100} format={inUnit('%',0)} onChange={setEff}/></>}
    metrics={[[ 'Input',watts(input)],['Useful',watts(useful)],['Lost',watts(waste)]]}
    takeaway={waste?'The motor draws enough power for the lift and the losses. Only the useful part raises the load.':'All input power raises the load at this ideal setting.'}
    notes="Average power for a 15 kg load rising 2 m at constant speed. Efficiency is the useful share of the input. Starting surges are omitted.">
    {label(29,30,'Input · '+watts(input),blue,'start')}{bar(29,43,input*1.12,26)}
    {label(29,101,'Useful',teal,'start')}{label(363,101,'Lost',warm,'end')}
    {bar(29,112,useful*1.12,26,teal)}{bar(29+useful*1.12,112,waste*1.12,26,warm)}
    {guide(`M${29+input*1.12} 43V144`)}
    {[0,100,200,300].map(w=><g key={w}>{guide(`M${29+1.12*w} 141v8`)}{label(29+1.12*w,171,w)}</g>)}
    {label(200,195,'Power (W)')}
  </Trial>
}
export function TieLab(){
 const [arm,set]=useState(.4),{tension,pivot}=tieForces(arm);
 return <Trial title="Bracket in balance" controls={<Slider name="Tie distance from pin" value={arm} min={.2} max={1} step={.05} format={inUnit('m')} onChange={set}/>}
 metrics={[[ 'Tie',inUnit('N',1)(tension)],['Pin downwards',inUnit('N',1)(-pivot)]]}
 takeaway={'The tie gives '+arm.toFixed(2)+' m × '+tension.toFixed(1)+' N ≈ 40 N·m anticlockwise. The pin takes the remaining downward force.'}
 notes="The arm has negligible weight. The load acts downwards 1.25 m from the pin. All force arrows use the same fixed scale.">
 <Arm distance={arm}/></Trial>
}
