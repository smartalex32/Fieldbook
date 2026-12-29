import React from 'react';
import { conicState, perifocalToInertial, period, RAD } from '../labs/orbit-model.js';
import { orbitElements, sweptArc } from '../labs/orbit-geometry.js';
import { Arrow, c, Dot, Label, Line, polar, Span, Track, Turn, view } from './parts.jsx';
import { RadiusPlot } from './gravity.jsx';

function Family() {
  const project = view(182, 172, 39 / 7e6);
  const paths = [
    [0, c.primary], [0.6, c.secondary, '9 4'], [1, c.accent, '3 3'], [1.4, c.violet, '12 4 2 4'],
  ];
  return <>
    {paths.map(([e, color, dash], i) => {
      const elements = orbitElements(7000, e);
      const y = 89 + 52 * i;
      return <g key={e}>
        <Track elements={elements} project={project} color={color} dash={dash} width={2.8} />
        <Line from={[252, y]} to={[296, y]} color={color} dash={dash} width={3} />
        <Label x={308} y={y + 5} anchor="start">e = {e}</Label>
      </g>;
    })}
    <Dot at={[182, 172]} color={c.ink} />
    <Dot at={[221, 172]} />
    <Label x={99} y={178}>Focus</Label>
    <Line from={[130, 172]} to={[174, 172]} color={c.muted} />
  </>;
}

function Apsides() {
  const elements = orbitElements(7000, 0.125);
  const project = view(220, 184, 160 / 8e6);
  const centre = [200, 184];
  const focus = [220, 184];
  return <>
    <Track elements={elements} project={project} />
    <Line from={[40, 184]} to={[360, 184]} dash="5 4" />
    <Line from={[200, 62]} to={centre} dash="3 4" />
    <Line from={[220, 62]} to={focus} color={c.secondary} dash="3 4" />
    <Span x1={200} x2={220} y={80} />
    <Label x={210} y={57}>1000 km</Label>
    <Label x={188} y={116} anchor="end">Middle</Label>
    <Label x={232} y={116} anchor="start">Focus</Label>
    <Dot at={centre} color={c.muted} /><Dot at={focus} color={c.secondary} />
    <Dot at={[40, 184]} /><Dot at={[360, 184]} />
    <Label x={126} y={171}>9000 km</Label><Label x={290} y={171}>7000 km</Label>
    <Span x1={40} x2={220} y={205} /><Span x1={220} x2={360} y={205} color={c.secondary} />
    <Span x1={200} x2={360} y={230} color={c.primary} />
    <Label x={270} y={255}>8000 km</Label>
  </>;
}

function Hinge() {
  const project = view(200, 157, 1 / 1000, -10, 18);
  return <>
    {[0, 55].map(tilt => {
      const elements = orbitElements(82, 0.28, tilt);
      const corners = [[-155000, -118000], [124000, -118000], [124000, 118000], [-155000, 118000]];
      const color = tilt ? c.primary : c.secondary;
      const dash = tilt ? undefined : '6 4';
      return <g key={tilt}>
        <polygon points={corners.map(([x, y]) => project(perifocalToInertial([x, y, 0], elements))).join(' ')}
          fill={color} fillOpacity=".07" stroke={color} strokeWidth="1.5" strokeDasharray={dash} />
        <Track elements={elements} project={project} color={color} dash={dash} width={3} />
      </g>;
    })}
    <Line from={project([-185000, 0, 0])} to={project([185000, 0, 0])} color={c.ink} width={2.5} />
    <Dot at={[200, 157]} color={c.ink} />
    <Label x={284} y={23}>Tilted 55°</Label>
    <Label x={365} y={126}>Hinge</Label>
    <Label x={365} y={218}>Flat 0°</Label>
  </>;
}

function DateDot() {
  const elements = orbitElements(7000, 0);
  const project = view(192, 139, 102 / 7e6);
  const arc = sweptArc(elements, 0, 0, 0.25);
  return <>
    <Track elements={elements} project={project} width={2} dash="5 5" color={c.axis} />
    <Track vectors={arc} project={project} width={4} />
    <Line from={[192, 37]} to={[192, 139]} /><Line from={[192, 139]} to={[294, 139]} />
    <Turn centre={[192, 139]} r={61} start={0} end={90} />
    <Dot at={project(arc[0])} color={c.accent} r={7} /><Dot at={project(arc.at(-1))} r={7} />
    <Dot at={[192, 139]} color={c.ink} />
    <Label x={192} y={167}>Earth’s centre</Label>
    <Label x={314} y={145} anchor="start">0 s</Label>
    <Label x={192} y={20}>{Math.round(period(elements.periapsis) / 4)} s</Label>
  </>;
}

function NodeAngles() {
  // Look along the hinge to see the true tilt, then face the orbit to read both angles.
  const top = [81, 114];
  const side = [276, 114];
  const face = [178, 399];
  const elements = orbitElements(7000, 0.18, 0, 0, 35);
  const project = view(...face, 112 / 7e6);
  const at = angle => project(conicState(elements, angle * RAD).position);
  return <>
    <Label x={99} y={22}>Above the equator</Label>
    <Label x={300} y={22}>Along the hinge</Label>
    <circle cx={top[0]} cy={top[1]} r="62" stroke={c.secondary} strokeWidth="2" strokeDasharray="5 4" fill={c.secondary} fillOpacity=".06" />
    <Line from={top} to={[175, 114]} /><Label x={165} y={135}>+x</Label>
    <Line from={top} to={polar(top, 84, 60)} color={c.primary} width={2.5} />
    <Turn centre={top} r={46} start={0} end={60} />
    <Dot at={polar(top, 62, 60)} /><Dot at={top} color={c.ink} />
    <Label x={66} y={84}>Ω 60°</Label>
    <Label x={99} y={201}>Node direction</Label>

    <Line from={[212, 114]} to={[386, 114]} dash="5 4" color={c.secondary} width={2.3} />
    <Line from={polar(side,70,235)} to={polar(side,82,55)} color={c.primary} width={3} />
    <Line from={side} to={[276,63]} dash="4 3" />
    <Arrow x1={276} y1={114} x2={217} y2={73} color={c.accent} width={3} />
    <Turn centre={side} r={41} start={90} end={145} color={c.accent} />
    <Dot at={side} color={c.ink} />
    <Label x={225} y={59} fill={c.accent}>h</Label>
    <Label x={276} y={57}>North</Label>
    <Label x={363} y={62}>Orbit</Label>
    <Label x={348} y={137}>Equator</Label>
    <Label x={274} y={191}>Tilt i = 55°</Label>

    <Line from={[12, 216]} to={[388, 216]} color={c.grid} />
    <Label x={200} y={241}>Facing the orbit</Label>
    <Track elements={elements} project={project} />
    <Line from={face} to={at(-35)} color={c.secondary} width={2} dash="5 3" />
    <Line from={face} to={at(0)} /><Line from={face} to={at(70)} />
    <Turn centre={face} r={57} start={0} end={35} />
    <Turn centre={face} r={64} start={35} end={105} color={c.violet} />
    <Dot at={face} color={c.ink} /><Dot at={at(0)} color={c.accent} />
    <Dot at={at(-35)} color={c.secondary} /><Dot at={at(70)} r={6} />
    <Label x={266} y={383}>ω 35°</Label><Label x={209} y={319}>ν 70°</Label>
    <Label x={304} y={405} anchor="start">Node</Label>
    <Label x={282} y={335} anchor="start">Periapsis</Label>
    <Label x={103} y={281} anchor="end">Craft</Label>
  </>;
}

function CircleOrigin() {
  const centre = [165, 202];
  return <>
    <circle cx="165" cy="202" r="137" fill="none" stroke={c.axis} strokeWidth="2" />
    {[0, 35, 105].map(angle => <Line key={angle} from={centre} to={polar(centre, 137, angle)} dash={angle === 35 ? '4 4' : undefined} />)}
    <Turn centre={centre} r={111} start={0} end={35} />
    <Turn centre={centre} r={111} start={35} end={105} color={c.violet} />
    <Turn centre={centre} r={61} start={0} end={105} color={c.primary} dash="5 3" />
    <Dot at={centre} color={c.ink} />
    <Dot at={polar(centre, 137, 105)} r={7} />
    <Dot at={[302, 202]} color={c.secondary} />
    <Label x={128} y={49}>Craft</Label><Label x={319} y={208} anchor="start">Node</Label>
    <Label x={315} y={161}>35°</Label><Label x={223} y={54}>70°</Label><Label x={179} y={174}>105°</Label>
    <Label x={165} y={254}>35° + 70°</Label>
    <Label x={165} y={282}>0° + 105°</Label>
  </>;
}

export default {
  'focus-family': [344, Family],
  'apsis-rule': [362, Apsides],
  'period-rail': [264, () => <RadiusPlot timing />],
  'hinged-card': [306, Hinge],
  'date-dot': [260, DateDot],
  'node-angles': [568, NodeAngles],
  'circle-origin': [355, CircleOrigin],
};
