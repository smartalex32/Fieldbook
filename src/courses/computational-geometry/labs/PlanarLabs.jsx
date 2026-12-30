import React, { useRef, useState } from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { PlaybackBar, usePlayback } from '../../../components/lab/LabBench.jsx';
import { Label, Schematic } from '../../../components/lab/Apparatus.jsx';
import { Lab, Mark, Plane, Segment, Select, Slider, polygonPoints } from './GeometryLab.jsx';
import { minus } from '../figures/parts.jsx';
import { floor, hole, square } from './constructions.js';
import { containmentTrace, hullFixture, orientation, segmentIntersection, triangulateEars, twiceArea } from './planar.js';

const extent = 1_000_000_000;
const baselineStart = [0, 0];
const baselineEnd = [extent, extent - 1];

export function PredicateLab() {
  const [offset, setOffset] = useState(1);
  const [band, setBand] = useState(0);
  const point = [extent - 1, extent - 2 + offset];
  const result = orientation(baselineStart, baselineEnd, point, band * 1e-9);
  const nearScale = Math.abs(result.distance) < 4e-9;
  const value = result.distance * (nearScale ? 1e9 : 1);
  const unit = nearScale ? 'nm' : 'm';
  const distance = minus(value.toFixed(3)) + ' ' + unit;
  const exact = minus(result.exact) + ' m²';
  const scale = nearScale ? 4 : 2;
  const y = d => 130 - 80 * d / scale;
  const ticks = [-1, -0.5, 0, 0.5, 1].map(t => t * scale);
  const turn = result.sign > 0 ? 'Counterclockwise' : result.sign < 0 ? 'Clockwise' : 'Collinear';
  return <Lab formula="d = det / |AB|" status={result.near ? 'Near' : 'Outside band'}
    finding={nearScale
      ? 'The rounded products cancel. The exact determinant is ' + exact + '. '
        + (result.near ? 'C lies inside the band but the turn is still clockwise.' : 'Widen the band to include C without changing the clockwise turn.')
      : 'The sign puts C on the ' + turn.toLowerCase() + ' side of AB. Set Move C north to 0 m, then compare Near band at 0 and 1 nm.'}
    controls={<>
      <Slider name="Move C north (m)" format={minus} value={offset} min={-2} max={2} onChange={setOffset} />
      <Slider name="Near band (nm)" value={band} min={0} max={3} onChange={setBand} />
    </>}
    items={[
      ['Band on each side', band + ' nm'],
      ['Exact determinant', exact],
      ['Number determinant', minus(result.ordinary) + ' m²'],
      ['Exact turn', turn],
      ['Signed distance', distance],
      ['Distance report', result.near ? 'Near' : 'Outside band'],
    ]}
    note="The baseline and query use integer coordinates. Exact products determine the turn. The distance and near-band comparison use approximate metre values. AB is rotated and shortened. Only the perpendicular distance is to scale. The nanometre band is too thin to see on the metre scale."
  >
    <Schematic width={340} height={266} label={turn + ' turn. C lies ' + distance + ' along the signed normal.'}>
      <Label x={12} y={21} anchor="start">Signed distance ({unit})</Label>
      <Label x={324} y={21} anchor="end">Band ±{band} nm</Label>
      {ticks.map(d => <g key={d}>
        <line x1={44} x2={316} y1={y(d)} y2={y(d)} stroke={c.grid} />
        <Label x={35} y={y(d) + 5} anchor="end" mono>{minus(d)}</Label>
      </g>)}
      {band > 0 && nearScale && <rect x={44} y={y(band)} width={272} height={y(-band) - y(band)}
        fill={c.secondary} fillOpacity=".15" stroke={c.secondary} strokeDasharray="5 4" />}
      <Arrow x1={44} y1={130} x2={316} y2={130} color={c.primary} width={2.5} head={12} />
      <Label x={58} y={122}>A</Label><Label x={300} y={122}>B</Label>
      <path d={`M189 130V${y(value)}`} stroke={c.accent} strokeWidth={2.5} strokeDasharray="5 3" />
      <rect x={184} y={y(value) - 5} width={10} height={10} fill={c.accent} />
      <Label x={203} y={y(value) + 4} anchor="start">C</Label>
      <Label x={170} y={246}>{nearScale ? 'Normal enlarged · nm scale' : 'AB shortened · metre scale'}</Label>
    </Schematic>
  </Lab>;
}

export function IntersectionLab() {
  const [mode, setMode] = useState('crossing');
  const [position, setPosition] = useState(0);
  const fixed = [[-3, 0], [3, 0]];
  const variants = {
    crossing: [[position, -2], [position, 2]],
    collinear: [[position - 2, 0], [position + 2, 0]],
    point: [[position, 0], [position, 0]],
  };
  const moving = variants[mode];
  const result = segmentIntersection(...fixed, ...moving);
  const explanations = {
    disjoint: 'There is no point on both finite segments.',
    crossing: 'Each segment crosses the interior of the other at the ring.',
    touch: mode === 'point' ? 'The point lies on AB, so it is the only shared point.' : 'One endpoint lies on the other segment. Only the ringed point is shared.',
    overlap: 'The thick interval belongs to both segments, including its endpoints.',
  };
  return <Lab formula="AB ∩ CD" status={result.kind} finding={explanations[result.kind]}
    legend={[['Fixed AB', c.primary, 'solid'], mode === 'point' ? ['Point CD (square)', c.secondary] : ['Moving CD', c.secondary, 'dashed']]}
    controls={<>
      <Select name="Moving segment" value={mode} onChange={setMode}
        options={ [['crossing', 'Vertical'], ['collinear', 'Collinear'], ['point', 'Point segment']] } />
      <Slider name="Centre x (m)" value={position} min={-5} max={5} onChange={setPosition} />
    </>}
    items={[
      ['Turns about AB', moving.map(p => String(orientation(...fixed, p).exact)).join(', ') + ' m²'],
      ['Turns about CD', fixed.map(p => String(orientation(...moving, p).exact)).join(', ') + ' m²'],
      ['Exact classification', result.kind],
      ['Shared length', (result.points.length === 2 ? result.points[1][0] - result.points[0][0] : 0) + ' m'],
      ['Intersection coordinates', result.points.length ? result.points.map(p => '(' + p.join(', ') + ')').join(' to ') + ' m' : 'None'],
    ]}
    note="Both segments include their endpoints. In this preset grid the exact decision uses integers. General proper crossings can have rational coordinates, drawn using binary64."
  >
    <Plane label={'Segment intersection: ' + result.kind} domain={[-7, 7]} ticks={[-6, -3, 0, 3, 6]}>
      {(x, y) => <g>
        <Segment points={fixed} x={x} y={y} />
        <Segment points={moving} x={x} y={y} tone={c.secondary} dashed width={3} />
        <Mark point={fixed[0]} x={x} y={y} label="A" dx={-12} below />
        <Mark point={fixed[1]} x={x} y={y} label="B" dx={12} below />
        <Mark point={moving[0]} x={x} y={y} below={mode === 'crossing'} label={mode === 'point' ? 'C = D' : 'C'} tone={c.secondary} square />
        {mode !== 'point' && <Mark point={moving[1]} x={x} y={y} label="D" tone={c.secondary} square />}
        {result.points.length === 2
          ? <Segment points={result.points} x={x} y={y} tone={c.accent} width={5} />
          : result.points[0] && <circle cx={x(result.points[0][0])} cy={y(result.points[0][1])}
            r="8" fill="none" stroke={c.accent} strokeWidth="2" />}
      </g>}
    </Plane>
  </Lab>;
}

const notch = [[-3, -3], [3, -3], [3, 0], [0, 0], [0, 3], [-3, 3]];
const bowTie = [[-3, -3], [3, 3], [-3, 3], [3, -3]];

export function ContainmentLab() {
  const [mode, setMode] = useState('notch');
  const [px, setX] = useState(-1);
  const [py, setY] = useState(-1);
  const outer = { notch, hole: square, invalid: bowTie }[mode];
  const { kind: result, crossings } = containmentTrace([px, py], outer, mode === 'hole' ? [hole] : []);
  const strict = result === 'inside';
  const showRay = result !== 'invalid' && result !== 'boundary';
  return <Lab formula="Ray crossings" status={result} tone={result === 'invalid' ? 'signal' : 'primary'}
    finding={result === 'invalid' ? 'The outline crosses itself. Neither policy can classify this parcel.'
      : result === 'boundary' ? 'Q is on an edge or vertex. The closed policy includes Q and the strict policy excludes it.'
        : mode === 'notch' && py === 0 && px < 0
          ? 'The upright edge at x = 0 starts on the ray, so it counts. The flat edge and the edge ending at (3, 0) do not. ' + (strict ? 'One crossing puts Q inside.' : 'Two crossings put Q outside.')
        : 'The ray crosses ' + crossings.length + (crossings.length === 1 ? ' edge.' : ' edges.') + ' An ' + (strict ? 'odd count puts Q inside.' : 'even count puts Q outside.')}
    legend={showRay ? [['Ray', c.muted, 'dashed'], ['Counted crossing', c.accent, 'dot']] : null}
    controls={<>
      <Select name="Parcel outline" value={mode} onChange={setMode}
        options={ [['notch', 'L-shaped parcel'], ['hole', 'Holed parcel'], ['invalid', 'Invalid bow tie']] } />
      <Slider name="Query x (m)" value={px} min={-4} max={4} onChange={setX} />
      <Slider name="Query y (m)" value={py} min={-4} max={4} onChange={setY} />
    </>}
    items={[
      ['Exact point classification', result],
      ['Strict policy', result === 'invalid' ? 'Unavailable' : strict ? 'Accept' : 'Reject'],
      ['Closed policy', result === 'invalid' ? 'Unavailable' : strict || result === 'boundary' ? 'Accept' : 'Reject'],
    ]}
    note="Classification first validates integer rings and checks boundaries. A ray counts a non-horizontal edge from its lower endpoint up to, but excluding, its upper endpoint. Hole interiors are outside the parcel."
  >
    <Plane label={'Point Q is ' + result} domain={[-5, 5]} ticks={[-4, -2, 0, 2, 4]}>
      {(x, y) => <g>
        <polygon points={polygonPoints(outer, x, y)} fill={mode === 'invalid' ? 'none' : c.primary}
          fillOpacity=".14" stroke={mode === 'invalid' ? c.accent : c.primary} strokeWidth="2" />
        {mode === 'hole' && <polygon points={polygonPoints(hole, x, y)} fill={c.plot}
          stroke={c.primary} strokeWidth="2" strokeDasharray="4 3" />}
        {showRay && <Arrow x1={x(px)} y1={y(py)} x2={x(4.9)} y2={y(py)} color={c.muted} dashed="4 3" head={8} />}
        {crossings.map((hit, i) => <Mark key={i} point={hit} x={x} y={y} tone={c.accent} />)}
        {result === 'boundary' && <circle cx={x(px)} cy={y(py)} r={8} fill="none" stroke={c.accent} strokeWidth={2} />}
        <Mark point={[px, py]} x={x} y={y} label="Q" tone={c.secondary} square />
      </g>}
    </Plane>
  </Lab>;
}

export function HullLab() {
  const [mode, setMode] = useState('normal');
  const [px, setX] = useState(0);
  const { points, hull, movable, extreme } = hullFixture(mode, px);
  return <Lab formula="Convex hull" status={extreme ? 'P is extreme' : 'P omitted'}
    finding={hull.length === 2 ? 'All sites lie on one line. Its two extremes enclose no area.'
      : extreme ? 'Moving P beyond the rectangle adds an extreme vertex and increases the enclosed area.'
        : 'The existing corners already enclose P. A point on a straight edge adds no new corner.'}
    legend={[['Hull vertex', c.primary, 'dot'], ['Other site', c.muted, 'dot']]}
    controls={<>
      <Select name="Site set" value={mode} onChange={setMode}
        options={ [['normal', 'Typical sites'], ['duplicates', 'Duplicate site'], ['collinear', 'Collinear sites']] } />
      <Slider name="Free site x (m)" value={px} min={-4} max={4} onChange={setX} />
    </>}
    items={[
      ['Input records', points.length], ['Hull vertices', hull.length], ['Distinct sites', new Set(points.map(p => p.join())).size],
      ['Hull footprint', hull.length < 3 ? '0 m²' : Number(twiceArea(hull)) / 2 + ' m²'],
    ]}
    note="Monotone chain omits duplicate coordinates and interior collinear edge points. The square marker is the movable site. In the duplicate preset, a dashed ring marks the repeated corner."
  >
    <Plane label={`Convex hull with ${hull.length} extreme vertices. P at (${movable.join(', ')}) m is ${extreme ? 'an extreme point' : 'inside the hull or along an edge'}.`} domain={[-5, 5]} ticks={[-4, -2, 0, 2, 4]}>
      {(x, y) => <g>
        {hull.length > 2
          ? <polygon points={polygonPoints(hull, x, y)} fill={c.primary} fillOpacity=".18" stroke={c.primary} strokeWidth="2" />
          : <Segment points={hull} x={x} y={y} />}
        {points.map((point, i) => <Mark key={i} point={point} x={x} y={y} tone={c.muted} />)}
        {mode === 'duplicates' && <circle cx={x(3)} cy={y(2)} r="9" fill="none" stroke={c.muted} strokeDasharray="3 2" />}
        {hull.map((point, i) => <Mark point={point} key={i} x={x} y={y} />)}
        {extreme && <circle cx={x(movable[0])} cy={y(movable[1])} r={8} fill="none" stroke={c.primary} strokeWidth={2} />}
        <Mark point={movable} x={x} y={y} label="P" tone={c.secondary} square />
      </g>}
    </Plane>
  </Lab>;
}

const floorPresets = { forward: floor, reverse: [...floor].reverse(), invalid: [[0, 0], [4, 4], [0, 4], [4, 0]] };

export function EarsLab() {
  const [mode, setMode] = useState('forward');
  const [step, setStep] = useState(1);
  const outline = floorPresets[mode];
  const triangles = triangulateEars(outline);
  const visible = triangles?.slice(0, step) ?? [];
  const coveredArea = visible.reduce((total, face) => total + Number(twiceArea(face)) / 2, 0);
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const seek = value => {
    elapsed.current = 0;
    setPlaying(false);
    setStep(value);
  };
  const complete = step === triangles?.length;
  usePlayback({ playing, onTick: dt => {
    if (!triangles) return;
    elapsed.current += dt;
    if (elapsed.current < 0.9) return;
    elapsed.current = 0;
    if (step + 1 >= triangles.length) setPlaying(false);
    setStep(step + 1);
  } });
  const signedArea = Number(twiceArea(outline)) / 2;
  return <Lab formula="n − 2 triangles" status={!triangles ? 'Invalid ring' : step + ' / ' + triangles.length}
    tone={triangles ? 'primary' : 'signal'}
    finding={!triangles ? 'The ring crosses itself, so there is no valid ear sequence.'
      : step === 0 ? 'The corner at (0, 0) is not an ear. The ringed notch corner lies on the dashed cut.'
      : 'The signed input area is ' + minus(signedArea) + ' m². After winding is normalised, the triangles cover ' + coveredArea + ' of ' + Math.abs(signedArea) + ' m².'}
    controls={<>
      <Select name="Floor winding" value={mode} onChange={value => { setMode(value); seek(1); }}
        options={ [['forward', 'Counterclockwise'], ['reverse', 'Clockwise'], ['invalid', 'Invalid bow tie']] } />
      {triangles && <Slider name="Triangles emitted" value={step} min={0} max={triangles.length} onChange={seek} />}
    </>}
    items={[
      ['Ring', triangles ? 'Valid' : 'Invalid'],
      ['Triangles emitted', visible.length],
      ['Area covered', triangles ? coveredArea + ' / ' + Math.abs(signedArea) + ' m²' : 'Unavailable'],
    ]}
    note="The model normalises winding, then clips the first admissible ear. Use a simple integer ring without holes or consecutive collinear vertices. The last step emits the remaining triangle."
  >
    <Plane label={'Floor plan with ' + visible.length + ' emitted triangles'} domain={[-1, 5]} ticks={[0, 1, 2, 3, 4]}>
      {(x, y) => <g>
        <polygon points={polygonPoints(outline, x, y)} fill="none" stroke={triangles ? c.muted : c.accent} strokeWidth="2" />
        {triangles && step === 0 && <>
          <polygon points={polygonPoints([[0,4],[0,0],[4,0]],x,y)} fill="none" stroke={c.accent} strokeDasharray="5 4" strokeWidth="2.5"/>
          <Mark point={[0, 0]} x={x} y={y} square tone={c.accent} />
          <circle cx={x(2)} cy={y(2)} r="8" stroke={c.accent} strokeWidth="2" fill="none"/>
        </>}
        {visible.map((triangle, i) => {
          const latest = i === step - 1;
          const tone = latest ? c.accent : c.secondary;
          const centroid = axis => triangle.reduce((sum, point) => sum + point[axis], 0) / 3;
          return <g key={i}>
            <polygon points={polygonPoints(triangle, x, y)} fill={tone} fillOpacity={latest ? .24 : .12} stroke={tone} strokeWidth="2" />
            <HaloLabel x={x(centroid(0))} y={y(centroid(1)) + 4} className="geometry-label">{i + 1}</HaloLabel>
          </g>;
        })}
      </g>}
    </Plane>
    {triangles && <PlaybackBar playing={playing} readout={complete ? 'Complete' : 'Ear ' + step + ' / ' + triangles.length}
      onTogglePlay={() => {
        if (complete) setStep(0);
        setPlaying(!playing);
      }}
      onStep={() => seek(complete ? 1 : step + 1)} onReset={() => seek(0)} />}
  </Lab>;
}
