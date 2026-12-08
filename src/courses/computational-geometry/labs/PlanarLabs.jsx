import React, { useState } from 'react';
import { Axes } from '../../../components/lab/PlotKit.jsx';
import { Lab, Mark, Plane, Segment, Select, Slider, color, polygonPoints } from './GeometryLab.jsx';
import { convexHull, orientation, polygonContainment, segmentIntersection, triangulateEars, twiceArea } from './planar.js';

const extent = 1_000_000_000;
const baselineStart = [0, 0];
const baselineEnd = [extent, extent - 1];

export function PredicateLab() {
  const [offset, setOffset] = useState(1);
  const [band, setBand] = useState(0);
  const point = [extent - 1, extent - 2 + offset];
  const result = orientation(baselineStart, baselineEnd, point, band * 1e-9);
  const nearScale = offset === 0;
  const value = result.distance * (nearScale ? 1e9 : 1);
  const bandWidth = band * (nearScale ? 1 : 1e-9);
  const domain = nearScale ? [-4, 4] : [-2, 2];
  const turn = result.sign > 0 ? 'Counterclockwise' : result.sign < 0 ? 'Clockwise' : 'Collinear';
  return <Lab
    controls={<>
      <Slider name="Offset step (m)" value={offset} min={-2} max={2} onChange={setOffset} />
      <Slider name="Near band (nm)" value={band} min={0} max={3} onChange={setBand} />
    </>}
    items={[
      ['Exact determinant', result.exact.toString() + ' m²'],
      ['Number determinant', result.ordinary.toString() + ' m²'],
      ['Exact turn', turn],
      ['Signed distance', (result.distance * 1e9).toPrecision(4) + ' nm'],
      ['Distance report', result.near ? 'Near' : 'Outside band'],
    ]}
    note="The baseline and query are integer coordinates; the turn uses exact products. The distance and near-band comparison use approximate metre values. The axis switches to nanometres for the near-boundary case."
  >
    <Axes label={'Signed line distance. ' + turn + ', ' + (result.near ? 'within' : 'outside') + ' the near band.'}
      square xDomain={domain} yDomain={[0, 4]} xTicks={nearScale ? [-4, -2, 0, 2, 4] : [-2, -1, 0, 1, 2]}
      yTicks={[]} xLabel={nearScale ? 'Signed distance (nm)' : 'Signed distance (m)'} yLabel="Turn comparison">
      {(x, y) => <g>
        <rect x={x(-bandWidth)} y={y(2.7)} width={x(bandWidth) - x(-bandWidth)} height={y(1.3) - y(2.7)}
          fill={color.amber} fillOpacity=".2" />
        <Segment points={[[0, 0], [0, 3.4]]} x={x} y={y} tone={color.muted} dashed />
        <Segment points={[[0, 2], [value, 2]]} x={x} y={y} tone={color.teal} />
        <Mark point={[value, 2]} x={x} y={y} label="C" square />
      </g>}
    </Axes>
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
  return <Lab
    controls={<>
      <Select name="Moving segment" value={mode} onChange={setMode}
        options={ [['crossing', 'Vertical'], ['collinear', 'Collinear'], ['point', 'Point segment']] } />
      <Slider name="Centre x (m)" value={position} min={-5} max={5} onChange={setPosition} />
    </>}
    items={[
      ['Exact classification', result.kind],
      ['Intersection coordinates (m)', result.points.length ? result.points.map(p => '(' + p.join(', ') + ')').join(' to ') : 'None'],
    ]}
    note="Both segments include their endpoints. In this preset grid the exact decision uses integers. A general proper crossing can have rational coordinates; those plot coordinates are constructed in binary64."
  >
    <Plane label={'Segment intersection: ' + result.kind} domain={[-7, 7]} ticks={[-6, -3, 0, 3, 6]}>
      {(x, y) => <g>
        <Segment points={fixed} x={x} y={y} />
        <Segment points={moving} x={x} y={y} tone={color.teal} dashed width={3} />
        <Mark point={fixed[0]} x={x} y={y} label="A" />
        <Mark point={fixed[1]} x={x} y={y} label="B" />
        <Mark point={moving[0]} x={x} y={y} label={mode === 'point' ? 'C = D' : 'C'} tone={color.teal} square />
        {mode !== 'point' && <Mark point={moving[1]} x={x} y={y} label="D" tone={color.teal} square />}
        {result.points.length === 2
          ? <Segment points={result.points} x={x} y={y} tone={color.amber} width={5} />
          : result.points[0] && <circle cx={x(result.points[0][0])} cy={y(result.points[0][1])}
            r="8" fill="none" stroke={color.amber} strokeWidth="2" />}
      </g>}
    </Plane>
  </Lab>;
}

const square = [[-3, -3], [3, -3], [3, 3], [-3, 3]];
const hole = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const notch = [[-3, -3], [3, -3], [3, 0], [0, 0], [0, 3], [-3, 3]];
const bowTie = [[-3, -3], [3, 3], [-3, 3], [3, -3]];

export function ContainmentLab() {
  const [mode, setMode] = useState('notch');
  const [px, setX] = useState(-1);
  const [py, setY] = useState(0);
  const outer = { notch, hole: square, invalid: bowTie }[mode];
  const result = polygonContainment([px, py], outer, mode === 'hole' ? [hole] : []);
  const strict = result === 'inside';
  return <Lab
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
    note="Classification first validates integer rings and checks boundaries. The dashed rightward ray illustrates the parity direction. Hole interiors are outside the parcel."
  >
    <Plane label={'Point Q is ' + result} domain={[-5, 5]} ticks={[-4, -2, 0, 2, 4]}>
      {(x, y) => <g>
        <polygon points={polygonPoints(outer, x, y)} fill={mode === 'invalid' ? 'none' : color.lime}
          fillOpacity=".14" stroke={mode === 'invalid' ? color.amber : color.lime} strokeWidth="2" />
        {mode === 'hole' && <polygon points={polygonPoints(hole, x, y)} fill="var(--surface)"
          stroke={color.lime} strokeWidth="2" strokeDasharray="4 3" />}
        <Segment points={[[px, py], [4.5, py]]} x={x} y={y} tone={color.muted} dashed />
        <Mark point={[px, py]} x={x} y={y} label="Q" tone={color.teal} square />
      </g>}
    </Plane>
  </Lab>;
}

export function HullLab() {
  const [mode, setMode] = useState('normal');
  const [px, setX] = useState(0);
  const variants = {
    normal: [[-3, -2], [3, -2], [3, 2], [-3, 2], [-1, 0], [px, 1]],
    duplicates: [[-3, -2], [3, -2], [3, 2], [-3, 2], [-1, 0], [3, 2], [px, 1]],
    collinear: [[-3, 0], [-1, 0], [2, 0], [px, 0], [2, 0]],
  };
  const points = variants[mode];
  const hull = convexHull(points);
  return <Lab
    controls={<>
      <Select name="Site set" value={mode} onChange={setMode}
        options={ [['normal', 'Typical sites'], ['duplicates', 'Duplicate site'], ['collinear', 'Collinear sites']] } />
      <Slider name="Free site x (m)" value={px} min={-4} max={4} onChange={setX} />
    </>}
    items={[
      ['Input records', points.length], ['Hull vertices', hull.length],
      ['Hull footprint', hull.length < 3 ? '0 m²' : Number(twiceArea(hull)) / 2 + ' m²'],
    ]}
    note="Monotone chain omits duplicate coordinates and interior collinear edge points. The square marker is the movable site."
  >
    <Plane label={'Convex hull with ' + hull.length + ' extreme vertices'} domain={[-5, 5]} ticks={[-4, -2, 0, 2, 4]}>
      {(x, y) => <g>
        {hull.length > 2
          ? <polygon points={polygonPoints(hull, x, y)} fill={color.lime} fillOpacity=".18" stroke={color.lime} strokeWidth="2" />
          : <Segment points={hull} x={x} y={y} />}
        {points.map((point, i) => <Mark key={i} point={point} x={x} y={y} tone={color.muted} />)}
        <Mark point={[px, mode === 'collinear' ? 0 : 1]} x={x} y={y} label="P" tone={color.teal} square />
      </g>}
    </Plane>
  </Lab>;
}

const floor = [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]];
const floorPresets = { forward: floor, reverse: [...floor].reverse(), invalid: [[0, 0], [4, 4], [0, 4], [4, 0]] };

export function EarsLab() {
  const [mode, setMode] = useState('forward');
  const [step, setStep] = useState(1);
  const outline = floorPresets[mode];
  const triangles = triangulateEars(outline);
  const visible = triangles?.slice(0, step) ?? [];
  const coveredArea = visible.reduce((total, face) => total + Number(twiceArea(face)) / 2, 0);
  return <Lab
    controls={<>
      <Select name="Floor winding" value={mode} onChange={value => { setMode(value); setStep(1); }}
        options={ [['forward', 'Counterclockwise'], ['reverse', 'Clockwise'], ['invalid', 'Invalid bow tie']] } />
      {triangles && <Slider name="Triangles emitted" value={step} min={0} max={triangles.length} onChange={setStep} />}
    </>}
    items={[
      ['Ring', triangles ? 'Valid' : 'Invalid'],
      ['Triangles emitted', visible.length],
      ['Area covered', triangles ? coveredArea + ' / ' + Math.abs(Number(twiceArea(outline)) / 2) + ' m²' : 'Unavailable'],
    ]}
    note="The model normalises winding, then clips the first admissible ear. Use a simple integer ring without holes or consecutive collinear vertices. The last step emits the remaining triangle."
  >
    <Plane label={'Floor plan with ' + visible.length + ' emitted triangles'} domain={[-1, 5]} ticks={[0, 1, 2, 3, 4]}>
      {(x, y) => <g>
        <polygon points={polygonPoints(outline, x, y)} fill="none" stroke={triangles ? color.muted : color.amber} strokeWidth="2" />
        {visible.map((triangle, i) => <polygon key={i} points={polygonPoints(triangle, x, y)} fill={color.teal}
          fillOpacity=".2" stroke={color.teal} strokeWidth="2" />)}
      </g>}
    </Plane>
  </Lab>;
}
