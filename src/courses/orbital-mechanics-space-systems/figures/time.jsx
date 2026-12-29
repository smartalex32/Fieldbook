import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, Sector, Track, view } from './parts.jsx';
import Clock from './clock.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { ellipseReading, orbitElements, sweptArc } from '../labs/orbit-geometry.js';
import { orbitPath, perifocalToInertial, RAD, TAU } from '../labs/orbit-model.js';

function Plane() {
  return <>
    <ellipse cx="178" cy="152" rx="133" ry={133 * Math.sqrt(0.99)} fill="none" stroke={c.primary} strokeWidth="2.5" />
    <Line from={[191.3, 152]} to={[311, 152]} />
    <Line from={[191.3, 152]} to={[191.3, 20.33]} dash="5 3" />
    <Dot at={[191.3, 152]} color={c.ink} />
    <Arrow x1={311} y1={152} x2={311} y2={41} color={c.accent} />
    <Craft at={[311, 152]} />
    <Label x={181} y={179} anchor="end">Earth</Label>
    <Label x={250} y={175}>7000 km</Label>
    <Label x={179} y={90} anchor="end">7700 km</Label>
    <Label x={316} y={27} fill={c.accent}>7.914 km/s</Label>
  </>;
}

function Rotations() {
  const project = view(197, 147, 124, 25, 42);
  const [x1, y1] = project([0, 0, 0]);
  const steps = [{}, { argument: 60 }, { argument: 60, inclination: 30 }, { argument: 60, inclination: 30, raan: 90 }];
  return <>
    {[[1.35,0,0],[0,1.52,0],[0,0,1.25]].map((v,i)=>{
      const [x,y]=project(v);
      return <g key={i}>
        <Line from={[x1,y1]} to={[x,y]} color={c.muted} dash="4 4" />
        <Label x={x+[13,0,-13][i]} y={y+[4,-9,3][i]}>{'xyz'[i]}</Label>
      </g>;
    })}
    {steps.map(({ argument = 0, inclination = 0, raan = 0 }, i) => {
      const [x2, y2] = project(perifocalToInertial([1, 0, 0], { argument: argument * RAD, inclination: inclination * RAD, raan: raan * RAD }));
      const color = [c.muted, c.secondary, c.violet, c.primary][i];
      return <g key={i}>
        <Arrow {...{ x1, y1, x2, y2, color }} width={3} />
        <Label x={x2 + [2, 39, 18, -8][i]} y={y2 + [21, 8, -12, -12][i]} fill={color}>{['Start', '1 · 60°', '2 · 30°', '3 · 90°'][i]}</Label>
      </g>;
    })}
    <Dot at={[x1, y1]} color={c.ink} />
    <Label x={183} y={177} anchor="end">Earth</Label>
    <Label x={200} y={243}>Final (−5250, 3500, 3031) km</Label>
  </>;
}

function Inverse() {
  return <>{[30, 0].map((i, k) => {
    const x = 98 + 203 * k;
    return <g key={i}>
      <Label x={x} y={25}>Tilt {i}°</Label>
      <Line from={[x - 80, 151]} to={[x + 80, 151]} />
      <Line from={[x, 151]} to={[x, 41]} dash="4 3" />
      <Arrow x1={x} y1={151} x2={x + 100 * Math.sin(i * RAD)} y2={151 - 100 * Math.cos(i * RAD)} color={c.primary} width={3} />
      <Label x={x - 9} y={58} anchor="end">North</Label>
      <Label x={x + (i ? 59 : 44)} y={i ? 47 : 80} fill={c.primary}>Normal</Label>
      <Line from={[x-74,151-74*Math.tan(i*RAD)]} to={[x+74,151+74*Math.tan(i*RAD)]} color={c.secondary} width={2.5} />
      <Label x={x-51} y={i ? 93 : 131} fill={c.secondary}>Orbit</Label>
      <Label x={x-42} y={176}>Equator</Label>
      {i > 0 && <>
        <Line from={[x+50,65]} to={[x+50,151]} dash="4 3" />
        <Line from={[x,151]} to={[x+50,151]} color={c.accent} width={4} />
        <circle cx={x} cy="151" r="9" fill={c.plot} stroke={c.ink} strokeWidth="2" />
        <path d={'M'+(x-5)+' 146l10 10m0-10l-10 10'} stroke={c.ink} strokeWidth="2" />
      </>}
      <Label x={x} y={225}>{i ? 'Horizontal part 0.5' : 'No node'}</Label>
    </g>;
  })}</>;
}

function Sweep() {
  const orbit = orbitElements(7500, 0.25), project = view(236, 154, 144 / 1e7);
  return <>
    <Track elements={orbit} project={project} />
    {[0, Math.PI].map((a, i) => <Sector key={a} arc={sweptArc(orbit, a, -1/16, 1/16)} project={project} color={i ? c.secondary : c.accent} />)}
    <Dot at={[236,154]} color={c.ink} />
    <Label x={236} y={128}>Earth</Label>
    <Label x={293} y={160}>75°</Label>
    <Label x={108} y={160}>28°</Label>
    <Label x={200} y={241}>⅛ of a lap each</Label>
  </>;
}

function Solve() {
  const plot = axes([1.5, 1.6, 1.7, 1.8, 1.9], [1.2, 1.4, 1.6, 1.8]);
  const { E, mean } = ellipseReading(0.25, 0.25);
  return <>
    <Grid plot={plot} horizontal="Helper angle E (rad)" vertical="E − 0.25 sin E (rad)" />
    <Curve plot={plot} fn={t => t - 0.25 * Math.sin(t)} />
    <Line from={plot.point([1.5, mean])} to={plot.point([E, mean])} color={c.accent} width={2.5} />
    <Line from={plot.point([E, mean])} to={plot.point([E, 1.2])} dash="4 3" />
    <Dot at={plot.point([E, mean])} color={c.accent} />
    <Label x={112} y={89} fill={c.accent}>π/2</Label>
    <Label x={plot.x(E) - 10} y={180} anchor="end">1.8135</Label>
  </>;
}

function OpenClocks() {
  return <>{[0.25, 1, 1.4].map((e, i) => {
    const x = 84 + i * 126;
    const vectors = orbitPath(orbitElements(7500, e));
    const project = view(x, 126, 24 / 75e5);
    return <g key={e}>
      <Label x={x - 10} y={22}>e = {e}</Label>
      <Track vectors={vectors} project={project} />
      <Dot at={[x,126]} color={c.ink} r={3.5} />
      {e < 1 ? <Line from={[x + 15,126]} to={[x + 33,126]} color={c.accent} width={4} /> :
        [[0, 4], [-5, -1]].map(([a,b]) => {
          const [x1,y1] = project(vectors.at(a)), [x2,y2] = project(vectors.at(b));
          return <Arrow key={a} {...{ x1,y1,x2,y2 }} color={c.primary} head={12} width={3} />;
        })}
      <Label x={x - 10} y={245}>{e < 1 ? 'Returns' : 'Open'}</Label>
    </g>;
  })}</>;
}

export default {
  'plane-state': [304, Plane], 'rotate-state': [264, Rotations], 'inverse-state': [246, Inverse],
  'sweep-clock': [311, Sweep],
  'auxiliary-circle': [350, () => <Clock auxiliary reading={ellipseReading((Math.PI / 2 - 0.25) / TAU, 0.25)} />],
  'orbital-time-of-flight': [374, () => <Clock reading={ellipseReading(0.25, 0.25)} />],
  'solve-clock': [268, Solve], 'open-clock': [263, OpenClocks],
};
