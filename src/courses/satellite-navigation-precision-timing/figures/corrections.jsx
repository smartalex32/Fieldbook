import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, Ruler, Span, Station, Sticks } from './parts.jsx';
import { correctionBudget } from '../labs/models.js';
import { phaseReading } from '../labs/observations.js';

export function Pair({ timing = false }) {
  const shorter = timing ? 19 : 6;
  const longer = timing ? 52 : 8;
  const split = 100 + 234 * shorter / longer;
  return (
    <>
      <Craft at={[200, 30]} />
      {[75, 325].map((x, i) => (
        <g key={x}>
          <Arrow x1={195 + 10 * i} y1={42} x2={x} y2={156} width={3} head={11} />
          <Station x={x} y={168} />
          <Label x={x} y={212}>
            {(timing ? ['A · +52 ns', 'B · +19 ns'] : ['Base · +6 m', 'Rover · +8 m'])[i]}
          </Label>
        </g>
      ))}
      {(timing ? ['A','B'] : ['Base','Rover']).map((name,i) => {
        const y = 248 + 35*i;
        const extra = i === (timing ? 0 : 1);
        return <g key={name}>
          <Label x={87} y={y+5} anchor="end">{name}</Label>
          <Line from={[100,y]} to={[split,y]} color={c.primary} width={14} />
          {extra && <Line from={[split,y]} to={[334,y]} color={c.accent} width={14} />}
        </g>;
      })}
      {timing && <>
        <Line from={[298,248]} to={[334,248]} color={c.violet} width={14} />
        <Label x={377} y={307} anchor="end" fill={c.violet}>Equipment · 8 ns</Label>
        <Label x={198} y={329} fill={c.accent}>Result · 25 ns</Label>
        <Span x1={split} x2={334} y={350} />
        <Label x={260} y={377}>33 ns before calibration</Label>
      </>}
      <Line from={[split,228]} to={[split,304]} dash="4 3" />
      {!timing && <Label x={(split+334)/2} y={324}>2 m left</Label>}
    </>
  );
}

export function Dial({ x, y, fraction, r = 62 }) {
  const angle = (phaseReading(0, fraction).degrees * Math.PI) / 180;
  const p = (a, d) => [x + d * Math.sin(a), y - d * Math.cos(a)];
  const tip = p(angle, r - 6);
  return (
    <>
      <circle cx={x} cy={y} r={r} stroke={c.axis} strokeWidth="2" fill="none" />
      {Array.from({ length: 20 }, (_, i) => (
        <Line
          key={i}
          from={p((i * Math.PI) / 10, r)}
          to={p((i * Math.PI) / 10, r - (i % 5 ? 5 : 12))}
          color={i % 5 ? c.axis : c.ink}
        />
      ))}
      {fraction > 0 && (
        <path
          d={`M${x} ${y}v${-r + 14}A${r - 14} ${r - 14} 0 ${fraction > 0.5 ? 1 : 0} 1 ${p(angle, r - 14)}Z`}
          fill={c.primary}
          fillOpacity=".17"
        />
      )}
      <Arrow x1={x} y1={y} x2={tip[0]} y2={tip[1]} width={4} head={12} />
      <Dot at={[x, y]} />
      <Label x={x} y={y - r - 12}>
        0
      </Label>
    </>
  );
}

function Comparison({ distance = false, step = false }) {
  return [120, step ? 120 : 121].map((whole, i) => {
    const f = step && i ? 0.35 : 0.25;
    const x = i ? 297 : 103;
    return (
      <g key={x}>
        <Dial x={x} y={105} fraction={f} />
        <Label x={x} y={197}>
          {whole + f} turns
        </Label>
        {distance ? (
          <Label x={x} y={229}>
            {phaseReading(whole, f).path.toFixed(4)} m
          </Label>
        ) : (
          <>
          <polyline
            points={Array.from({ length: 51 + 40 * i }, (_, j) => [
              x - 70 + j * 1.6,
              232 - 12 * Math.sin((j * Math.PI) / 20),
            ]).join(' ')}
            stroke={c.secondary}
            strokeWidth="3"
            fill="none"
          />
          <Dot at={[x+10+64*i,220]} />
          <path d={'M'+(x-82)+' 240l5-16m0 16l5-16'} stroke={c.ink} strokeWidth="2" />
          {i===1 && <>
            <Span x1={x+10} x2={x+74} y={258} />
            <Label x={x} y={286}>One extra wave</Label>
          </>}
          </>
        )}
      </g>
    );
  });
}

function Network() {
  return <>
    <rect x={15} y={132} width={276} height={168} rx={32} stroke={c.secondary} strokeDasharray="6 4" strokeWidth={2} fill={c.secondary} fillOpacity=".05" />
    <Craft at={[168,32]} />
    <Label x={199} y={36} anchor="start">Augmentation</Label>
    <Arrow x1={88} y1={142} x2={153} y2={47} width={3} />
    <Label x={65} y={91}>Upload</Label>
    <Arrow x1={183} y1={46} x2={240} y2={208} width={3} color={c.accent} />
    <Label x={300} y={86}>Corrections</Label>
    <Label x={300} y={109}>+ alerts</Label>
    <Label x={86} y={164}>Processing</Label>
    {[42,92,142].map(x=><g key={x}>
      <Station x={x} y={231} />
      <Arrow x1={x} y1={221} x2={86+(x-92)/2} y2={176} head={9} />
    </g>)}
    <Label x={92} y={278}>Monitors</Label>
    {[246,346].map((x,i)=><g key={x}>
      <Station x={x} y={224} color={c.primary} />
      <Label x={x} y={270}>Rover</Label>
      <Label x={x} y={291}>{i?'outside':'inside'}</Label>
    </g>)}
  </>;
}

function Stale() {
  return <>
    <Label x={25} y={24} anchor="start">Range error (m)</Label>
    <Line from={[64,56]} to={[64,205]} />
    <Line from={[64,205]} to={[348,205]} />
    {[6,12].map(n=><Label key={n} x={50} y={210-12*n} anchor="end">+{n}</Label>)}
    <Line from={[64,61]} to={[336,61]} color={c.accent} dash="6 4" width={3} />
    <Label x={230} y={48}>Held estimate</Label>
    <Line from={[64,61]} to={[336,133]} color={c.primary} width={3} />
    <Dot at={[64,61]} /><Dot at={[336,133]} />
    <Label x={173} y={145}>Shared error</Label>
    <Line from={[336,71]} to={[336,123]} />
    <Label x={346} y={101} anchor="start">6 m</Label>
    <Label x={64} y={229}>Earlier</Label><Label x={336} y={229}>Now</Label>
  </>;
}

function Slip() {
  return <>
    <Label x={24} y={25} anchor="start">Phase change (cycles)</Label>
    <Line from={[68,52]} to={[68,186]} /><Line from={[68,186]} to={[370,186]} />
    <rect x="146" y="45" width="80" height="140" fill={c.muted} fillOpacity=".12" />
    <Label x={186} y={102}>Gap</Label>
    {[0,1].map(n=><g key={n}>
      <Label x={53} y={161-90*n}>{n}</Label>
      <Line from={[68+n*158,156-n*90]} to={[146+n*200,156-n*90]} color={c.primary} width={4} />
    </g>)}
    <Line from={[146,156]} to={[350,156]} dash="5 4" />
    <Arrow x1={346} y1={156} x2={346} y2={71} color={c.accent} />
    <Label x={327} y={116} anchor="end">+0.19 m</Label>
    <Label x={210} y={216}>Time</Label>
  </>;
}

export function Lanes({ rows, label = 'Elapsed time (min)', ticks = [0, 2, 4, 6, 8, 10] }) {
  const x = (t) => 113 + (260 * t) / ticks.at(-1);
  return (
    <>
      {rows.map(([name, intervals, color = c.primary], i) => {
        const y = 43 + 54 * i;
        return (
          <g key={name}>
            <Label x={101} y={y + 5} anchor="end">
              {name}
            </Label>
            <Line from={[113, y]} to={[373, y]} color={c.axis} dash="4 3" />
            {intervals.map(([a, b]) => (
              <Line key={a} from={[x(a), y]} to={[x(b), y]} color={color} width={16} />
            ))}
          </g>
        );
      })}
      <Ruler x={x} ticks={ticks} label={label} y={28 + 54 * rows.length} />
    </>
  );
}

const base = correctionBudget(6, true);
export default {
  'base-pair': [
    344,
    Pair,
    'One satellite, two receivers',
    'The base measures a 6 m excess. Subtract it from the rover’s 8 m excess and 2 m remains at the rover.',
  ],
  'phase-entry': [
    304,
    Comparison,
    'A full wave leaves the pointer unchanged',
    'The two traces show the final turns. The extra whole wave on the right ends at the same quarter turn.',
  ],
  'reference-bars': [
    238,
    () => (
      <Sticks
        rows={[
          ['Raw', base.rawM],
          ['Estimate', 6],
          ['Applied', base.appliedM, c.accent],
          ['Remaining', base.correctedM, c.secondary],
        ]}
        ticks={[-8, -4, 0, 4, 8]}
        unit="Range effect (m)"
      />
    ),
    'The adjustment has the opposite sign',
    'The base estimates +6 m. Applying −6 m once leaves +2 m at the rover.',
  ],
  'stale-shift': [
    248,
    Stale,
    'An estimate can overshoot',
    'The shared error falls to +6 m. The local +2 m makes +8 m at the rover. Subtracting the old +12 m estimate leaves −4 m.',
  ],
  'regional-net': [
    324,
    Network,
    'From monitors to a rover',
    'Three monitors send readings to a processing site. It uploads corrections and alerts, and the satellite broadcasts them. The rover inside the dashed boundary can use the service. The second rover is outside it.',
  ],
  'cycle-slip': [
    238, Slip, 'One lost cycle',
    'Hold the path fixed. The receiver loses tracking in the gap and resumes one whole cycle higher. For this wavelength the jump is 0.19 m.',
  ],
  'phase-dial': [
    251,
    () => <Comparison distance />,
    'One wavelength between candidates',
    'The pointer gives the same fraction on both paths. The extra whole turn adds 0.19 m.',
  ],
  'fraction-step': [
    251,
    () => <Comparison distance step />,
    'A tenth of a turn more',
    'The pointer advances 36°. With a 0.19 m wavelength, the extra distance is 0.019 m.',
  ],
  'rtk-gap': [
    207,
    () => (
      <Lanes
        rows={[
          ['Rover', [[0, 10]]],
          [
            'Base link',
            [
              [0, 4],
              [6, 10],
            ],
            c.secondary,
          ],
        ]}
      />
    ),
    'Two stretches of usable link',
    'For two minutes the rover has no fresh base data, so the live answer ages. The rover keeps tracking. Losing the satellite signal could also restart the cycle count.',
  ],
  'ppp-span': [
    207,
    () => (
      <Lanes
        rows={[
          ['Station', [[0, 5]]],
          ['Products', [[0, 4]], c.secondary],
        ]} label="Elapsed time (h)" ticks={[0,1,2,3,4,5]}
      />
    ),
    'A recording outlasts its products',
    'Precise orbit and clock data stop after four hours. The final hour lacks coverage even if the earlier fit had settled.',
  ],
};
