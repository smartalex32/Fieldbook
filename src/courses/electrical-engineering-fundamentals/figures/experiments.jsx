import React from 'react';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { fork, transformer, limiter, sampledTone, switchDrive } from '../labs/models.js';
import { Source, Resistor, Inductor, Joint, Diode, Scope, label, line, dot, arrow, repeat, curve, blue, green, amber, axis } from './parts.jsx';

const fmt = n => +n.toFixed(3);

export function Fork({ state: { first, second, total, kilohms } = fork(2) }) {
  return <>
    <Source from={[43,202]} to={[43,55]} />
    {line('M43 55H296M43 202H296')}
    <Resistor from={[170,55]} to={[170,202]} />
    <Resistor from={[296,55]} to={[296,202]} />
    <Joint x={170} y={55} /><Joint x={170} y={202} />
    {label(79,170,'6 V')}{label(105,22,fmt(total)+' mA',blue)}<Arrow x1={53} y1={39} x2={148} y2={39} color={blue} width={total} head={14} />
    {label(179,41,'X')}{label(171,230,'0 V return')}
    {repeat(2,i=>{
      const x=i?296:170, current=i?second:first;
      return <>
        {label(x-46,133,(i?kilohms:1)+' kΩ')}
        <Arrow x1={x+20} y1={71} x2={x+20} y2={146} color={green} width={current} head={12} />{label(x+47,171,fmt(current)+' mA',green)}
      </>;
    })}
  </>;
}

export function Windings({ state: { secondary, turns, outputCurrent, inputCurrent } = transformer(3), currents = false }) {
  return <>
    <Source from={[46,190]} to={[46,57]} ac />
    {line('M46 57H166M46 190H166M234 57H348M234 190H348')}
    <Inductor from={[166,190]} to={[166,57]} turns={turns} radius={5} color={blue} />
    <Inductor from={[234,57]} to={[234,190]} turns={2} radius={5} color={green} />
    {line('M194 48V201M206 48V201',axis,4)}{label(200,32,'Core')}
    <Joint x={150} y={70} color={blue} /><Joint x={250} y={70} color={green} />
    <Resistor from={[348,57]} to={[348,190]} />
    {label(105,128,'12 V')}{label(292,128,fmt(secondary)+' V')}{label(348,222,'4 Ω')}
    {label(110,222,turns+' turns',blue)}{label(248,222,'2 turns',green)}
    {currents && <>
      {arrow(61,42,79,0,blue)}{arrow(249,42,79,0,green)}
      {label(100,25,fmt(inputCurrent)+' A',blue)}{label(292,25,fmt(outputCurrent)+' A',green)}
    </>}
  </>;
}

export function Clip({ state: { input, output, milliamps } = limiter(3.3) }) {
  return <>
    <Source from={[51,171]} to={[51,54]} />
    <Resistor from={[51,54]} to={[252,54]} />
    {line('M51 171H252M252 54H352')}{label(159,29,'1 kΩ')}
    <Diode x={252} top={54} bottom={171} color={milliamps>0?green:axis} />
    <Joint x={252} y={54} />
    {label(91,150,input.toFixed(1)+' V')}{label(318,35,output.toFixed(1)+' V out',green)}
    {label(327,100,'Anode')}{label(327,141,'Cathode')}
    {arrow(92,90,48*milliamps)}{label(157,124,milliamps.toFixed(1)+' mA',blue)}
    {label(152,199,'0 V return')}
  </>;
}

export function Samples({ state: { apparent, samples, wave } = sampledTone(80) }) {
  return <Scope yName="Voltage (V)" xMax={50} yMin={-1} yMax={1} xs={[0,12.5,25,37.5,50]} ys={[-1,0,1]}>
    {(x,y)=><>
      {line(curve(180,t=>[x(50*t),y(wave(50*t))]),blue,2.8)}
      {apparent!==50 && line(curve(180,t=>[x(50*t),y(wave(50*t,apparent))]),green,2.6,'7 4')}
      {samples.map(([ms,v])=><circle key={ms} cx={x(ms)} cy={y(v)} r="5.5" fill={amber} />)}
      {label(185,23,'50 Hz',blue)}
      {label(310,23,apparent===50?'Same wave':apparent+' Hz alias',green)}
    </>}
  </Scope>;
}

export function Drive({ state: { average, duty } = switchDrive(.66) }) {
  return <Scope yName="Switch node (V)" xName="Time (cycles)" xMax={2} yMax={5} xs={[0,1,2]}>
    {(x,y)=><>
      {repeat(2,i=>line('M'+x(i)+' 182V42H'+x(i+duty)+'V182H'+x(i+1),blue,3,null,blue))}
      {line('M67 '+y(average)+'H369',green,3,'7 4')}
      {label(302,24,'Mean '+average.toFixed(2)+' V',green)}
    </>}
  </Scope>;
}
