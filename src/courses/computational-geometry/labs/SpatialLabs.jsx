import React, { useState } from 'react';
import { HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { Axes } from '../../../components/lab/PlotKit.jsx';
import { SectionPlot, T } from '../../../components/lab/SystemPlot.jsx';
import { Lab, Mark, Plane, Segment, Select, Slider, polygonPoints } from './GeometryLab.jsx';
import { minus } from '../figures/parts.jsx';
import { sitesAt } from './constructions.js';
import { cellJunctions, minimumMeshAngle, quadrilateralDelaunay, voronoiCells } from './planar.js';
import { scanSensors, buildPointTree, collisionFixture, queryPointTree } from './spatial.js';

const names = ['A', 'B', 'C', 'D'];
const diagonalName = (diagonal) => diagonal.map((id) => names[id]).join('–');

export function ProximityLab({ initialView = 'both' }) {
  const [view, setView] = useState(initialView);
  const [height, setHeight] = useState(1);
  const sites = sitesAt(height);
  const squared = 4 + height ** 2;
  const owners = squared < 8 ? 'D' : squared === 8 ? 'A, B, C, D' : 'A, B, C';
  const cellsOnly = view === 'cells';
  const cells = voronoiCells(sites, -4, 4);
  const result = quadrilateralDelaunay(sites);
  const tie = result.choices.length > 1;
  const chosen = diagonalName(result.diagonal);
  return (
    <Lab
      formula={view === 'cells' ? 'Voronoi cells' : 'Delaunay mesh'}
      status={cellsOnly ? (squared < 8 ? 'D nearest' : 'Centre tie') : tie ? 'Four-site tie' : 'Unique diagonal'}
      finding={
        cellsOnly
          ? 'At the origin A, B and C each give 8 m². D gives ' +
            squared +
            ' m². Closest at the centre: ' +
            owners +
            '.'
          : tie
            ? 'The four sites lie on one empty circle. The cells meet at its centre. Either diagonal works, but only ' +
              chosen +
              ' enters the mesh.'
            : squared < 8
              ? 'D is inside the circle through A, B and C (' + squared + ' m² < 8 m²), so B–D is used.'
              : 'D is outside the circle through A, B and C (13 m² > 8 m²), so A–C stays.'
      }
      legend={
        view === 'cells'
          ? [
              ['Origin', c.ink, 'open'],
              ['Cell junction', c.accent, 'dot'],
            ]
          : [
              ['Chosen ' + chosen, c.primary, 'solid'],
              ['Circle through A, B and C', c.muted, 'solid'],
              ['Centre', c.ink, 'open'],
              ...(view === 'both' ? [['Cell junction', c.accent, 'dot']] : []),
              ...(tie ? [['Alternative ' + diagonalName(result.choices[1]), c.accent, 'dashed']] : []),
            ]
      }
      controls={
        <>
          <Select
            name="Diagram layers"
            value={view}
            onChange={setView}
            options={[
              ['cells', 'Voronoi cells'],
              ['triangles', 'Delaunay edges'],
              ['both', 'Both'],
            ]}
          />
          <Slider name="Site D y (m)" value={height} min={0} max={3} onChange={setHeight} />
        </>
      }
      items={[
        ['Squared distance to D from centre', squared + ' m²'],
        ['Closest at centre', owners],
        ...(!cellsOnly
          ? [
              ['Chosen diagonal', diagonalName(result.diagonal)],
              ['Exact admissible diagonals', result.choices.map(diagonalName).join(', ')],
              ['Triangles in chosen mesh', result.faces.length],
              ['Smallest angle with AC', minimumMeshAngle(sites, [0, 2]).toFixed(1) + '°'],
              ['Smallest angle with BD', minimumMeshAngle(sites, [1, 3]).toFixed(1) + '°'],
            ]
          : []),
        ['Cell clipping window', '−4 to 4 m'],
      ]}
      note="The four sites have whole-number coordinates, so the circle test is exact. In a tie the lab picks the diagonal from the leftmost site, and the lowest one if two are equally far left. Cell edges are cut off at the window."
    >
      <Plane
        label={cellsOnly ? 'Nearest to the origin: ' + owners : 'Chosen diagonal ' + chosen}
        domain={[-4, 4]}
        ticks={[-4, -2, 0, 2, 4]}
      >
        {(x, y) => (
          <g>
            {view !== 'triangles' &&
              cells.map((cell, id) => (
                <polygon
                  key={id}
                  points={polygonPoints(cell, x, y)}
                  fill={c.secondary}
                  fillOpacity={id % 2 ? 0.17 : 0.04}
                  stroke={c.secondary}
                  strokeWidth="1.5"
                />
              ))}
            {!cellsOnly && (
              <>
                <circle
                  cx={x(0)}
                  cy={y(0)}
                  r={x(Math.hypot(...sites[0])) - x(0)}
                  fill="none"
                  stroke={c.muted}
                  strokeWidth="1.5"
                />
                <circle cx={x(0)} cy={y(0)} r="6" fill="none" stroke={c.ink} strokeWidth="2" />
              </>
            )}
            {view !== 'cells' && (
              <>
                <polygon
                  points={polygonPoints(
                    result.hull.map((id) => sites[id]),
                    x,
                    y,
                  )}
                  fill="none"
                  stroke={c.primary}
                  strokeWidth="2"
                />
                {tie && (
                  <polyline
                    points={polygonPoints(
                      result.choices[1].map((id) => sites[id]),
                      x,
                      y,
                    )}
                    fill="none"
                    stroke={c.accent}
                    strokeWidth="2.5"
                    strokeDasharray="5 3"
                  />
                )}
                <Segment points={result.diagonal.map((id) => sites[id])} x={x} y={y} width={3} />
              </>
            )}
            {cellsOnly && <circle cx={x(0)} cy={y(0)} r="6" stroke={c.ink} strokeWidth="2" fill="none" />}
            {view !== 'triangles' &&
              cellJunctions(cells, 4).map((point, i) => <Mark key={i} point={point} x={x} y={y} tone={c.accent} />)}
            {sites.map((site, i) => (
              <Mark
                key={i}
                point={site}
                x={x}
                y={y}
                label={names[i]}
                below={i < 2}
                dx={i === 0 || (i === 3 && height >= 2) ? -11 : 11}
                square={i === 3}
              />
            ))}
          </g>
        )}
      </Plane>
    </Lab>
  );
}

const sensorPoints = [
  [-2, 0],
  [2, 0],
  [-3, 2],
  [3, 3],
  [0, -3],
  [-4, -4],
  [4, -3],
  [1, 4],
];
const tree = buildPointTree(sensorPoints);

export function QueryLab() {
  const [mode, setMode] = useState('nearest');
  const [px, setX] = useState(0);
  const [py, setY] = useState(0);
  const [halfWidth, setHalfWidth] = useState(2);
  const point = [px, py];
  const result = queryPointTree(tree, point, halfWidth);
  const nearest = mode === 'nearest';
  const matches = nearest ? result.nearest : result.hits;
  const visited = nearest ? result.nearestVisited : result.rangeVisited;
  const skipped = nearest ? result.nearestSkipped : result.rangeSkipped;
  const direct = scanSensors(sensorPoints, point, nearest ? null : halfWidth);
  const tied = nearest && matches.length > 1;
  // Keep distant labels still. Close to the query, put each label on the opposite side of its dot.
  const labelBelow = ([x, y], id) => {
    if (py !== y && Math.abs(px - x) <= 2 && Math.abs(py - y) <= 2) return y < py;
    return id === 5 || id === 6;
  };
  return (
    <Lab
      formula={nearest ? 'Nearest sensors' : 'Closed range'}
      status={tied ? 'Nearest tie' : matches.length + ' found'}
      finding={
        'S8 is tested first because it sits at the top of the tree. ' +
        (tied
          ? 'The dashed distances are equal. A nearest search must keep every sensor at that distance.'
          : nearest
            ? result.squaredDistance === 0
              ? 'The square query lies directly on the nearest sensor.'
              : 'The nearest sensor is joined to the square query by a dashed line.'
            : 'Every sensor on or inside the square counts. ' +
              (matches.length ? 'Rings show the returned sensors.' : 'The search found no matches.'))
      }
      legend={[
        ['Tested', c.primary, 'dot'],
        ['Skipped', c.muted, 'open'],
        ['Match', c.accent, 'open'],
      ]}
      controls={
        <>
          <Select
            name="Query type"
            value={mode}
            onChange={setMode}
            options={[
              ['nearest', 'Nearest'],
              ['range', 'Closed range'],
            ]}
          />
          <Slider name="Query x (m)" value={px} min={-4} max={4} onChange={setX} />
          <Slider name="Query y (m)" value={py} min={-4} max={4} onChange={setY} />
          {!nearest && <Slider name="Range half-width (m)" value={halfWidth} min={0} max={3} onChange={setHalfWidth} />}
        </>
      }
      items={[
        ['Matching sensors', matches.map((id) => 'S' + (id + 1)).join(', ') || 'None'],
        ...skipped.map(({ node, lower, best }) => [
          'Skip S' + (node.id + 1) + ' box',
          nearest ? lower + ' m² > ' + best + ' m²' : 'Outside the square',
        ]),
        ['Tested nodes', visited.length + ' / ' + sensorPoints.length],
        ['Direct scan of all eight', direct.map((id) => 'S' + (id + 1)).join(', ') || 'None'],
        ...(nearest ? [['Nearest squared distance', result.squaredDistance + ' m²']] : []),
      ]}
      note={
        nearest
          ? 'The square marks the query. Dashed boxes have padding so you can see single points. The search skips a box when its squared distance exceeds the best squared distance so far. It keeps ties.'
          : 'The range includes its edges. Dashed boxes show groups outside the square. Each has padding so you can see single points.'
      }
    >
      <Plane
        label={(nearest ? 'Nearest query' : 'Closed range query') + ' returns ' + matches.length + ' sensors'}
        domain={[-7, 7]}
        ticks={[-6, -3, 0, 3, 6]}
      >
        {(x, y) => (
          <g>
            {!nearest && (
              <rect
                x={x(px - halfWidth)}
                y={y(py + halfWidth)}
                width={x(px + halfWidth) - x(px - halfWidth)}
                height={y(py - halfWidth) - y(py + halfWidth)}
                fill={c.secondary}
                fillOpacity=".15"
                stroke={c.secondary}
                strokeWidth="2"
              />
            )}
            {nearest &&
              matches.map((id) => (
                <Segment key={id} points={[point, sensorPoints[id]]} x={x} y={y} tone={c.secondary} dashed />
              ))}
            {skipped.map(({ node }) => (
              <rect
                key={node.id}
                x={x(node.min[0]) - 6}
                y={y(node.max[1]) - 6}
                width={x(node.max[0]) - x(node.min[0]) + 12}
                height={y(node.min[1]) - y(node.max[1]) + 12}
                stroke={c.muted}
                strokeDasharray="3 2"
                fill={c.muted}
                fillOpacity=".05"
              />
            ))}
            {sensorPoints.map((sensor, id) => (
              <g key={id}>
                <Mark
                  point={sensor}
                  x={x}
                  y={y}
                  label={'S' + (id + 1)}
                  below={labelBelow(sensor, id)}
                  dx={id === 0 ? 12 : id === 1 ? -12 : 0}
                  hollow={!visited.includes(id)}
                  tone={visited.includes(id) ? c.primary : c.muted}
                />
                {matches.includes(id) && (
                  <circle cx={x(sensor[0])} cy={y(sensor[1])} r="8" fill="none" stroke={c.accent} strokeWidth="2" />
                )}
              </g>
            ))}
            <rect
              x={x(px) - 5}
              y={y(py) - 5}
              width={10}
              height={10}
              fill={c.plot}
              fillOpacity=".3"
              stroke={c.secondary}
              strokeWidth="2.5"
            />
          </g>
        )}
      </Plane>
    </Lab>
  );
}

function Envelope({ points, x, y }) {
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const left = x(Math.min(...xs));
  const top = y(Math.max(...ys));
  return (
    <rect
      x={left}
      y={top}
      width={x(Math.max(...xs)) - left}
      height={y(Math.min(...ys)) - top}
      fill="none"
      stroke={c.muted}
      strokeDasharray="4 3"
    />
  );
}

function Projection({ result }) {
  const [a, b] = result.intervalsMetres;
  const gap = result.gapMetres;
  const title =
    result.axis + ' · ' + (gap === 0 ? 'contact' : Math.abs(gap).toFixed(2) + (gap > 0 ? ' m gap' : ' m overlap'));
  return (
    <SectionPlot height={108} label={'Box projections on the ' + title}>
      {(width) => {
        // One fixed scale covers both fixtures and the entire offset slider.
        const x = (value) => 30 + ((value + 1) * (width - 48)) / 5.5;
        return (
          <>
            <T x={12} y={16} tone={c.ink} weight={650}>
              {title}
            </T>
            {result.intervalsMetres.map(([start, end], i) => (
              <g key={i}>
                <T x={10} y={41 + i * 24}>
                  {i ? 'B' : 'A'}
                </T>
                <rect
                  x={x(start)}
                  y={30 + i * 24}
                  width={x(end) - x(start)}
                  height={14}
                  fill={i ? c.secondary : c.primary}
                  fillOpacity=".25"
                  stroke={i ? c.secondary : c.primary}
                  strokeWidth="2"
                />
              </g>
            ))}
            <path d={`M${x(a[1])} 26V76M${x(b[0])} 26V76`} stroke={c.accent} strokeWidth={1.5} />
            <line x1={x(-1)} x2={x(4.5)} y1={78} y2={78} stroke={c.muted} />
            {[-1, 0, 1, 2, 3, 4].map((t) => (
              <T key={t} x={x(t)} y={96} anchor="middle">
                {minus(t)}
              </T>
            ))}
            <T x={width - 9} y={96} anchor="end">
              m
            </T>
          </>
        );
      }}
    </SectionPlot>
  );
}

function TestAxis({ result, offset, x, y }) {
  const rotated = result.axis === 'Short axis';
  const along = (d) => (rotated ? [-0.8 * d, 0.6 * d] : [d, 0]);
  const [a, b] = result.intervalsMetres;
  return (
    <>
      <Segment points={[along(-1.45), along(4.55)]} x={x} y={y} tone={c.ink} width={1.25} />
      {[a[1], b[0]].map((d, i) => (
        <Mark key={i} point={along(d)} x={x} y={y} tone={c.accent} />
      ))}
      <HaloLabel x={x(rotated ? -2.1 : -1)} y={rotated ? y(3.55) : y(1.65)} className="geometry-label">
        {result.axis}
      </HaloLabel>
      {[0, offset].map((d, i) => {
        const [u, v] = along(d);
        const shift = i ? 1 : -1;
        return (
          <HaloLabel
            key={i}
            x={x(u + (rotated ? 0.32 * shift : 0))}
            y={y(v + (rotated ? 0.44 : 0.56) * shift) + 4}
            className="geometry-label"
          >
            {i ? 'B' : 'A'}
          </HaloLabel>
        );
      })}
    </>
  );
}

export function CollisionLab() {
  const [mode, setMode] = useState('aligned');
  const [offset, setOffset] = useState(14);
  const result = collisionFixture(mode, offset);
  // Each preset keeps the same viewport at all offsets, with equal spans in x and y.
  const axes =
    mode === 'aligned'
      ? { xDomain: [-2, 5], yDomain: [-3.5, 3.5], xTicks: [-2, 0, 2, 4], yTicks: [-3, -2, -1, 0, 1, 2, 3] }
      : { xDomain: [-4, 2], yDomain: [-2, 4], xTicks: [-4, -2, 0, 2], yTicks: [-2, 0, 2, 4] };
  return (
    <Lab
      formula="Separating axis"
      status={result.kind}
      finding={
        !result.candidate
          ? mode === 'aligned'
            ? 'The bounds coincide with the boxes. The gap along x keeps the boxes apart.'
            : 'The dashed bounds are already disjoint. The boxes cannot meet.'
          : result.kind === 'separated'
            ? 'The dashed bounds overlap, but the short-axis projections leave a gap. The boxes are separate.'
            : result.kind === 'touch'
              ? 'The projection endpoints coincide on one axis. The boxes touch with no overlap in area.'
              : 'The projected intervals overlap on both box axes. The rectangles share some area.'
      }
      controls={
        <>
          <Select
            name="Box preset"
            value={mode}
            onChange={(value) => {
              setMode(value);
              setOffset(value === 'rotated' ? 10 : 14);
            }}
            options={[
              ['aligned', 'Aligned boxes'],
              ['rotated', 'Rotated boxes'],
            ]}
          />
          <Slider
            name="Centre offset (m)"
            value={offset}
            min={0}
            max={35}
            format={(value) => (value / 10).toFixed(1)}
            onChange={setOffset}
          />
        </>
      }
      items={[
        ['AABB candidate', result.candidate ? 'Yes' : 'No'],
        ['Exact narrow phase', result.kind],
        [result.gapMetres < 0 ? 'Overlap' : 'Gap', Math.abs(result.gapMetres).toFixed(2) + ' m'],
        ['Axis shown', result.axis],
      ]}
      note="Box A stays fixed and box B moves. The thin solid line is the test axis. Orange marks show the interval ends used below. For aligned boxes the bounds coincide with the boxes. For rotated boxes the dashed rectangles show their axis-aligned bounds (AABBs). Each preset has its own fixed scale. The separating-axis test (SAT) uses integer centimetres and shared box axes in each preset. A positive gap proves separation. Zero with no positive gap means contact. The offset is along x or, for rotated boxes, along their short axis."
    >
      <Axes
        square
        fitContainer
        {...axes}
        xLabel="x (m)"
        yUnit="y (m)"
        label={
          'Box comparison. Broad-phase candidate: ' +
          (result.candidate ? 'yes' : 'no') +
          '. Narrow phase: ' +
          result.kind
        }
      >
        {(x, y) => (
          <g>
            {mode === 'rotated' && (
              <>
                <Envelope points={result.first} x={x} y={y} />
                <Envelope points={result.second} x={x} y={y} />
              </>
            )}
            <polygon
              points={polygonPoints(result.first, x, y)}
              fill={c.primary}
              fillOpacity=".16"
              stroke={c.primary}
              strokeWidth="2"
            />
            <polygon
              points={polygonPoints(result.second, x, y)}
              fill={c.secondary}
              fillOpacity=".16"
              stroke={c.secondary}
              strokeWidth="2"
            />
            <TestAxis result={result} offset={offset / 10} x={x} y={y} />
          </g>
        )}
      </Axes>
      <Projection result={result} />
    </Lab>
  );
}
