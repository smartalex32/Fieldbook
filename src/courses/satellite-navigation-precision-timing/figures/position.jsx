import React from 'react';
import { Arrow, c, Dot, Label, Line, Span, Sticks } from './parts.jsx';
import { positionEstimate, rangeRow, referenceStateM } from '../labs/models.js';
import { markHeight, northProjection, ringRadius, skyPoint } from '../labs/observations.js';

function Shells({ values: [distance] }) {
  const r = ringRadius(distance);
  const half = 8 * distance;
  return (
    <>
      {[-1, 1].map((side, i) => (
        <g key={side}>
          <circle
            cx={200 + side * half}
            cy={111}
            r={80}
            fill="none"
            stroke={i ? c.secondary : c.primary}
            strokeWidth="3"
            strokeDasharray={i ? '7 3' : undefined}
          />
          <Dot at={[200 + side * half, 111]} color={i ? c.secondary : c.primary} />
        </g>
      ))}
      <Line from={[200 - half, 111]} to={[200 + half, 111]} />
      {r !== null && (
        <>
          <Line from={[200 - half, 111]} to={[200, 111 - r * 16]} color={c.primary} width={2} />
          <Line from={[200, 111]} to={[200, 111 - r * 16]} color={c.accent} width={3} />
          {r>0 && <>
            <Line from={[110,27]} to={[200-half/2,111-r*8]} color={c.primary} />
            <Line from={[278,27]} to={[200,111-r*8]} color={c.accent} />
            <Label x={110} y={20} fill={c.primary}>5 km</Label>
            <Label x={278} y={20} fill={c.accent}>{r.toFixed(2)} km</Label>
            <Label x={200} y={254}>Half · {distance/2} km</Label>
          </>}
          {[-1, 1].map((side) => (
            <Dot key={side} at={[200, 111 + side * 16 * r]} color={c.accent} r={6} />
          ))}
        </>
      )}
      <Span x1={200 - half} x2={200 + half} y={209} />
      <Label x={200} y={231}>
        Centres · {distance} km
      </Label>
      {[-1, 1].map((side, i) => (
        <circle
          key={side}
          cx={96 + side * distance * 3.6}
          cy={299}
          r="40"
          fill="none"
          stroke={i ? c.secondary : c.primary}
          strokeWidth="2"
          strokeDasharray={i ? '5 3' : undefined}
        />
      ))}
      {r > 0 && (
        <ellipse
          cx="96"
          cy="299"
          rx={r * 8 * Math.sqrt(0.19)}
          ry={r * 8}
          stroke={c.accent}
          strokeWidth="3"
          fill={c.accent}
          fillOpacity=".12"
        />
      )}
      {r === 0 && <Dot at={[96, 299]} color={c.accent} />}
      <Label x={286} y={285}>
        Oblique view
      </Label>
      <Label x={286} y={317}>
        {r === null ? 'No intersection' : r === 0 ? 'One point' : 'Radius · ' + r.toFixed(2) + ' km'}
      </Label>
    </>
  );
}

function ShiftedArcs() {
  const length = 117;
  const extra = 36;
  return <>
    {[-90,30,150].map((angle,i)=>{
      const a = angle*Math.PI/180;
      const centre = [200+length*Math.cos(a),165+length*Math.sin(a)];
      const at = (r,turn=0)=>[centre[0]-r*Math.cos(a+turn),centre[1]-r*Math.sin(a+turn)];
      const arc = r=>'M'+at(r,-0.54)+'A'+r+' '+r+' 0 0 1 '+at(r,0.54);
      const color = [c.primary,c.secondary,c.violet][i];
      const [x,y]=centre;
      return <g key={angle}>
        <Dot at={centre} color={color} />
        <Label x={x} y={y+(i?27:-17)}>{'ABC'[i]}</Label>
        <Line from={centre} to={at(length,0.4)} color={c.muted} />
        <path d={arc(length)} stroke={color} strokeWidth={2.5} strokeDasharray="6 4" fill="none" />
        <path d={arc(length+extra)} stroke={color} strokeWidth={3} fill="none" />
        <Line from={at(length,0.4)} to={at(length+extra,0.4)} color={c.accent} width={6} />
      </g>;
    })}
    <Dot at={[200,165]} color={c.ink} r={5} />
    <Line from={[77,303]} to={[113,303]} color={c.accent} width={6} />
    <Label x={125} y={308} anchor="start">+29.98 m on each ray</Label>
  </>;
}

function SquaredMisses({ values:[level] }) {
  const y = value => 150-20*value;
  return <>
    {[[4,'North and south'],[0,'East and west']].map(([mean,label],i)=>{
      const x=20+i*194;
      const side=Math.abs(level-mean)*20;
      const color=i?c.secondary:c.primary;
      return <g key={label}>
        <Label x={x+82} y={23} fill={color}>{label}</Label>
        <Line from={[x,y(mean)]} to={[x+164,y(mean)]} color={color} width={3} />
        {[0,1].map(n=><rect key={n} x={x+1+82*n} y={Math.min(y(mean),y(level))} width={side} height={side}
          stroke={color} fill={color} strokeWidth="2" fillOpacity=".25" />)}
        <Label x={x+82} y={201}>2 × {(level-mean)**2} m²</Label>
      </g>;
    })}
    <Line from={[14,y(level)]} to={[386,y(level)]} dash="5 4" color={c.accent} width={3} />
    <Label x={200} y={239}>Total · {2*(level**2+(4-level)**2)} m²</Label>
  </>;
}

function Coordinates() {
  return (
    <>
      <circle cx="129" cy="149" r="96" stroke={c.axis} strokeWidth="2" fill={c.secondary} fillOpacity=".06" />
      <ellipse cx="129" cy="149" rx="96" ry="29" stroke={c.axis} strokeDasharray="5 4" fill="none" />
      <ellipse cx="129" cy="149" rx="46" ry="96" stroke={c.axis} strokeDasharray="5 4" fill="none" />
      {[
        [129, 149, 129, 27, 'Z', 129, 20],
        [129, 149, 40, 210, 'X', 26, 224],
        [129, 149, 254, 160, 'Y', 269, 165],
        [205, 91, 281, 33, 'Up', 304, 34],
        [205, 91, 162, 34, 'North', 183, 24],
        [205, 91, 291, 111, 'East', 323, 117],
      ].map(([x1, y1, x2, y2, name, x, y], i) => (
        <g key={name}>
          <Arrow {...{ x1, y1, x2, y2 }} color={i < 3 ? c.primary : c.secondary} width={3} head={11} />
          <Label x={x} y={y}>
            {name}
          </Label>
        </g>
      ))}
      <Line from={[129, 149]} to={[205, 91]} dash="5 4" />
      <Dot at={[129, 149]} />
      <Dot at={[205, 91]} color={c.secondary} r={7} />
      <Label x={100} y={277}>
        Earth centre
      </Label>
      <Label x={309} y={277}>
        Local mark
      </Label>
      <Dot at={[29, 272]} />
      <Dot at={[244, 272]} color={c.secondary} />
    </>
  );
}

export function HeightStack({ separation = 27.5 }) {
  const y = (h) => 243 - h * 1.55;
  return (
    <>
      <Label x={200} y={29}>
        Survey mark
      </Label>
      <Line from={[42, 57]} to={[358, 57]} />
      <Dot at={[200, 57]} color={c.ink} r={6} />
      <Line from={[32, 243]} to={[368, 243]} color={c.primary} width={4} />
      <Line from={[32, y(separation)]} to={[368, y(separation)]} color={c.secondary} width={4} dash="8 4" />
      <Arrow x1={84} x2={84} y1={57} y2={243} doubleEnded color={c.primary} head={10} />
      <Arrow x1={319} x2={319} y1={57} y2={y(separation)} doubleEnded color={c.secondary} head={10} />
      <Label x={98} y={122} anchor="start" fill={c.primary}>
        120.0 m
      </Label>
      <Label x={305} y={122} anchor="end" fill={c.secondary}>
        {markHeight(separation).toFixed(1)} m
      </Label>
      <Line from={[28, 349]} to={[66, 349]} color={c.primary} width={4} />
      <Label x={74} y={354} anchor="start">
        Ellipsoid
      </Label>
      <Line from={[193, 349]} to={[231, 349]} color={c.secondary} width={4} dash="8 4" />
      <Label x={239} y={354} anchor="start">
        Geoid · {separation > 0 ? '+' : ''}
        {separation} m
      </Label>
    </>
  );
}

function Logs() {
  return (
    <>
      {['GPS Time', 'UTC'].map((name, i) => (
        <g key={name}>
          <Label x={18} y={53 + 77 * i} anchor="start">
            {name}
          </Label>
          <Line from={[124, 48 + 77 * i]} to={[367, 48 + 77 * i]} />
          <Dot at={[i ? 279 : 207, 48 + 77 * i]} color={i ? c.secondary : c.primary} />
          <Label x={i ? 279 : 207} y={31 + 77 * i}>
            12:00
          </Label>
        </g>
      ))}
      <Label x={200} y={173}>
        Dated conversion · ?
      </Label>
    </>
  );
}

function Local() {
  return (
    <>
      <Arrow x1={49} y1={62} x2={229} y2={62} head={12} width={3} />
      <Arrow x1={229} y1={62} x2={229} y2={182} head={12} width={3} />
      <Arrow x1={49} y1={62} x2={229} y2={182} dashed="6 4" color={c.secondary} head={12} />
      <Label x={139} y={44}>
        East +12 m
      </Label>
      <Label x={240} y={124} anchor="start">
        −8 m
      </Label>
      <Label x={102} y={166}>
        14.42 m
      </Label>
      <Label x={229} y={211}>
        South
      </Label>
      <Arrow x1={347} y1={165} x2={347} y2={90} head={11} width={3} color={c.accent} />
      <Label x={347} y={70}>
        Up
      </Label>
      <Label x={347} y={193}>
        +5 m
      </Label>
    </>
  );
}

function Projection({ values: [step, elevation] }) {
  const { north, up, along } = northProjection(step, elevation);
  const span = Math.abs(step) <= 2 ? 2 : 10;
  const scale = 135 / span;
  const p = (t) => [200 + scale * t * north, 185 - scale * t * up];
  const end = [200 + step * scale, 185];
  return (
    <>
      <Label x={200} y={24}>
        Sightline · {elevation}° above north
      </Label>
      <Line from={[45, 185]} to={[355, 185]} />
      <Line from={p(-76 / scale)} to={p(150 / scale)} dash="6 4" />
      <Arrow x1={200} y1={185} x2={200 + 150 * north} y2={185 - 150 * up} dashed="5 4" color={c.muted} head={12} />
      <Line from={end} to={p(along)} dash="4 4" color={c.accent} />
      <Line from={[200, 185]} to={end} width={6} color={c.primary} />
      <Line from={[200, 185]} to={p(along)} width={4} color={c.secondary} />
      <Dot at={end} r={7} />
      <Dot at={p(along)} color={c.secondary} />
      <Dot at={[200, 185]} color={c.ink} r={3} />
      <Label x={46} y={250}>
        South
      </Label>
      <Label x={353} y={250}>
        North
      </Label>
      <Line from={[23, 280]} to={[58, 280]} width={5} color={c.primary} />
      <Label x={66} y={285} anchor="start">
        Step · {step} m
      </Label>
      <Line from={[23, 313]} to={[58, 313]} width={4} color={c.secondary} />
      <Label x={66} y={318} anchor="start">
        Along ray · {along.toFixed(3)} m
      </Label>
      <Span x1={240} x2={375} y={280} />
      <Label x={308} y={308}>
        {span} m
      </Label>
    </>
  );
}

export function FitSky({ elevation = 90, minimum = false, compact = false }) {
  const { observations } = positionEstimate(elevation, minimum ? 'minimum' : 'redundant', 0);
  return (
    <>
      {[100, (100 * 2) / 3].map((r) => (
        <circle
          key={r}
          cx={196}
          cy={132}
          r={r}
          fill="none"
          stroke={c.axis}
          strokeWidth="1.5"
          strokeDasharray={r === 100 ? undefined : '5 5'}
        />
      ))}
      {observations.map(({ azimuthDeg, elevationDeg, id }) => {
        const p = skyPoint(196, 132, 100, azimuthDeg, elevationDeg);
        const [x, y] = skyPoint(196, 132, 117, azimuthDeg, 0);
        const h = id === 'H';
        return (
          <g key={id}>
            <Line from={[196, 132]} to={p} color={h ? c.accent : c.primary} width={3} dash={h ? '6 4' : undefined} />
            {h ? (
              <path d={`M${p[0]} ${p[1] - 10}l10 10-10 10-10-10Z`} stroke={c.accent} strokeWidth="3" fill="none" />
            ) : (
              <Dot at={p} r={6} />
            )}
            <Label size={compact ? 21 : 16} x={h ? p[0] + 22 : x} y={h ? p[1] - 13 : y + 5}>
              {id}
            </Label>
          </g>
        );
      })}
    </>
  );
}

const clean = positionEstimate(90, 'redundant', 0);
const mismatch = positionEstimate(90, 'redundant', 8);
const mean = clean.observations.slice(0, 4).reduce((sum, o) => sum + o.observedM / 4, 0);
const row = rangeRow({ azimuthDeg: 0, elevationDeg: 30 });
const axes = ['East', 'North', 'Up', 'Clock'];
export default {
  'shell-intersection': [
    360,
    Shells,
    'Two shells of radius 5 km',
    (d) => {
      const radius = ringRadius(d);
      return radius === null
        ? 'The centres are more than 10 km apart. No point is 5 km from both.'
        : radius === 0
          ? 'The shells just touch. The ring has shrunk to one point.'
          : 'The two dots in the slice lie on a ring of radius ' +
            radius.toFixed(2) +
            ' km. Move the centres farther apart to see the ring shrink. Both clocks agree.';
    },
    [{ name: 'Centre separation', min: 2, max: 12, initial: 6, unit: ' km' }],
  ],
  'all-shells': [
    328, ShiftedArcs, 'One fast clock stretches every range',
    'The solid arcs miss a common point. Remove the same 29.98 m from each radius and the dashed arcs meet. A flat map needs three ranges to find two coordinates and a clock offset. Space needs four.',
  ],
  'squared-misses': [
    263, SquaredMisses, 'Find the smallest total area',
    level=>'After adding 8 m to north, the pair means differ by 4 m. The dashed fit sits '+level+' m above the east–west mean. Each square shows one miss squared. Halfway gives the smallest total, 16 m².',
    [{name:'Fit above east–west mean', min:0, max:4, initial:2, unit:' m'}],
  ],
  'local-global': [
    300,
    Coordinates,
    'Two origins for one survey',
    'Three axes start at Earth’s centre. Three local directions start at the mark. A local step needs the mark’s global coordinates to place it on Earth.',
  ],
  'height-stack': [
    378,
    HeightStack,
    'One mark above two surfaces',
    'The geoid lies 27.5 m above the ellipsoid here. Subtracting 27.5 m from 120 m leaves 92.5 m. Both heights share one vertical scale. The surfaces are drawn flat here.',
  ],
  'time-labels': [
    193,
    Logs,
    'Two separate clock rulers',
    'The ruler origins are arbitrary. Two noon labels alone tell us neither the time difference nor whether the events coincided.',
  ],
  'local-step': [
    233,
    Local,
    'A horizontal step and a rise',
    'The horizontal distance is the square root of 12² + 8², or 14.42 m. The 5 m rise belongs to a separate axis.',
  ],
  'negative-slope': [
    346,
    Projection,
    'A step and its shadow on the ray',
    (step, e) => {
      const { change } = northProjection(step, e);
      return (
        'Range change is ' +
        (change > 0 ? '+' : '') +
        change.toFixed(3) +
        ' m. Compare +1 m with −1 m. The view widens beyond 2 m. The ray stays fixed for this small move.'
      );
    },
    [
      { name: 'North step', min: -10, max: 10, initial: 1, unit: ' m' },
      { name: 'Elevation', min: 0, max: 90, initial: 30, unit: '°' },
    ],
  ],
  'north-row': [
    237,
    () => (
      <Sticks
        rows={axes.map((name, i) => [name, row[i] * referenceStateM[i]])}
        digits={4}
        ticks={[-5, 0, 10, 20, 30]}
        unit="North row effect (m)"
      />
    ),
    'Four contributions to one reading',
    'The step south adds 6.9282 m. The rise removes 2.5 m. With 29.9792 m from the clock, the change is 34.4074 m.',
  ],
  'cardinal-dots': [
    275,
    () => (
      <Sticks
        rows={clean.observations.map((o) => [o.id, o.observedM])}
        digits={4}
        ticks={[0, 10, 20, 30, 40]}
        unit="Prefit difference (m)"
        left={56}
      />
    ),
    'Opposite directions isolate the step',
    'West minus east cancels the clock and height. Dividing the 20.7846 m difference by twice the cosine of 30° gives 12 m east.',
  ],
  'vertical-clock': [
    169,
    () => (
      <Sticks
        rows={[
          ['Mean', mean],
          ['H', clean.observations[4].observedM, c.secondary],
        ]}
        digits={4}
        ticks={[0, 10, 20, 30]}
        unit="Difference (m)"
        left={84}
      />
    ),
    'The overhead ray sees the full rise',
    'The four compass readings average 2.5 m more than H. Twice the gap gives 5 m Up. Adding that to H gives 29.9792 m of clock range.',
  ],
  'fit-residual': [
    275,
    () => (
      <Sticks
        rows={mismatch.observations.map((o) => [o.id, o.residualM])}
        ticks={[-2, -1, 0, 1, 2]}
        unit="Residual (m)"
        left={65}
      />
    ),
    'One changed reading moves four residuals',
    'Adding 8 m to N leaves four residuals of magnitude 2 m and one zero. Their squares sum to 16 m².',
  ],
  'rank-pair': [
    275,
    () => <FitSky elevation={30} />,
    'Five satellites at one elevation',
    'H surrounds N at 30°. Every ray loses 1 m for a 2 m rise. Adding 1 m of clock range cancels that change on every ray. Moving H to another bearing at 30° would not help.',
  ],
  'dop-bars': [
    239,
    () => (
      <Sticks
        rows={axes.map((name, i) => [name, clean.covarianceDiagonal[i]])}
        digits={2}
        ticks={[0, 1, 2, 3, 4, 5]}
        unit="Variance multiplier"
        signed={false}
      />
    ),
    'Up contributes most to the spread',
    'The two horizontal factors are each two thirds. Adding 5 for Up and taking the square root gives 2.517. Including the clock factor of 2 gives 2.887.',
  ],
  'scatter-scale': [
    165,
    () => (
      <Sticks
        rows={[
          ['1 m input', clean.pdop],
          ['2 m input', 2 * clean.pdop, c.secondary],
        ]}
        digits={2}
        ticks={[0, 2, 4, 6]}
        unit="Position spread (m)"
        signed={false}
      />
    ),
    'Double the range scatter',
    'The predicted position spread doubles. Rounded to centimetres, it rises from 2.52 to 5.03 m. The geometry stays the same.',
  ],
};
