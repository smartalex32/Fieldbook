import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  DualStage,
  Lab,
  ModelPlot,
  PlaybackBar,
  PlotStage,
  Schematic,
  Tag,
  Text,
  format,
  secondary,
  tone,
  usePlayhead,
} from './LabParts.jsx';
import { cubeScaling } from './models.js';

const subdivisions = [1, 2, 3, 4, 5, 6];
const axes = {
  label: 'Separated surface area increases linearly with the number of pieces along each edge',
  xLabel: 'Pieces along each edge',
  yLabel: 'Area gain (×)',
  xDomain: [1, 6],
  yDomain: [0, 6],
  xTicks: subdivisions,
  compactXTicks: [1, 2, 3, 4, 5, 6],
  yTicks: [0, 2, 4, 6],
};
const scientific = (value) => value.toExponential(3);
const outer = 'var(--chart-secondary)';
const cut = 'var(--chart-warning)';

/** Isometric view of the cube cut into n × n × n pieces, pulled apart by `spread` (0 touching, 1 separated). */
function CubeCuts({ edge, divisions, spread }) {
  const base = 76;
  const piece = base / divisions;
  const gap = 0.4 * piece * spread;
  const extent = base + (divisions - 1) * gap;
  // Isometric projection centred on the cube centre, so the assembly grows evenly as it separates.
  const p = (x, y, z) => [170 + (x - y) * 0.866, 142 + (x + y) * 0.5 - z];
  const poly = (points) => points.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  const pieces = [];
  for (let i = 0; i < divisions; i++)
    for (let j = 0; j < divisions; j++) for (let k = 0; k < divisions; k++) pieces.push([i, j, k]);
  pieces.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const last = divisions - 1;
  const step = piece + gap;
  const centre = extent / 2;
  const shown = spread > 0;
  const corner = p(centre, centre, -centre);
  const left = p(-centre, centre, -centre);
  return (
    <Schematic
      width={360}
      height={300}
      label={
        divisions === 1
          ? `Intact cube of edge ${edge} nanometres`
          : `Cube of edge ${edge} nanometres cut into ${divisions ** 3} pieces of edge ${(edge / divisions).toFixed(2)} nanometres, ${shown ? 'pulled apart so every cut face is exposed' : 'still touching'}`
      }
    >
      {pieces.map(([i, j, k]) => {
        const x = i * step - centre;
        const y = j * step - centre;
        const z = k * step - centre;
        const s = piece;
        const faces = [
          ['top', k === last, [p(x, y, z + s), p(x + s, y, z + s), p(x + s, y + s, z + s), p(x, y + s, z + s)], 0.16],
          ['right', i === last, [p(x + s, y, z), p(x + s, y + s, z), p(x + s, y + s, z + s), p(x + s, y, z + s)], 0.36],
          ['left', j === last, [p(x, y + s, z), p(x + s, y + s, z), p(x + s, y + s, z + s), p(x, y + s, z + s)], 0.26],
        ];
        return (
          <g key={i + '-' + j + '-' + k}>
            {faces.map(([name, original, points, opacity]) => {
              if (!original && !shown) return null;
              const fill = original ? outer : cut;
              return (
                <g key={name}>
                  <polygon points={poly(points)} fill={tone.plot} />
                  <polygon
                    points={poly(points)}
                    fill={fill}
                    fillOpacity={opacity + (original ? 0 : 0.18)}
                    stroke={fill}
                    strokeWidth={divisions > 4 ? 0.8 : 1.3}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}
          </g>
        );
      })}
      <line
        x1={left[0] - 10}
        y1={left[1] + 6}
        x2={corner[0] - 10}
        y2={corner[1] + 6}
        stroke={tone.muted}
        strokeWidth={1.3}
      />
      <Text
        x={(left[0] + corner[0]) / 2 - 16}
        y={(left[1] + corner[1]) / 2 + 30}
        anchor="end"
        size={13}
        mono
        fill={tone.muted}
      >
        {divisions === 1 ? edge + ' nm edge' : (edge / divisions).toFixed(2) + ' nm × ' + divisions}
      </Text>
      <Text x={16} y={24} anchor="start" size={13.5}>
        {divisions ** 3 + (divisions === 1 ? ' piece' : ' pieces') + ' · same total volume'}
      </Text>
      <rect x={16} y={276} width={12} height={12} fill={outer} fillOpacity={0.4} stroke={outer} />
      <Text x={34} y={287} anchor="start" size={13} weight={500}>
        original faces
      </Text>
      <rect x={164} y={276} width={12} height={12} fill={cut} fillOpacity={0.5} stroke={cut} />
      <Text x={182} y={287} anchor="start" size={13} weight={500}>
        new cut faces
      </Text>
    </Schematic>
  );
}

export default function SurfaceScaling() {
  const [edge, setEdge] = useState(100);
  const [divisions, setDivisions] = useState(2);
  const clock = usePlayhead({ duration: 1, rate: 0.6, step: 0.25, startAtEnd: true, disabled: divisions === 1 });
  const separated = divisions > 1 && clock.time > 0;
  const result = cubeScaling(edge, divisions, separated);
  const gain = separated ? divisions : 1;
  const series = [
    {
      label: 'After separation, solid',
      tone: secondary,
      dash: 'none',
      values: [
        [1, 1],
        [6, 6],
      ],
    },
  ];
  return (
    <Lab
      controls={
        <>
          <Slider
            name="Original cube edge"
            value={edge}
            onChange={setEdge}
            min={10}
            max={10000}
            step={10}
            format={format('nm')}
          />
          <Slider name="Pieces along each edge" value={divisions} onChange={setDivisions} min={1} max={6} />
          {divisions > 1 && (
            <Slider
              name="Separation"
              value={Math.round(clock.time * 100)}
              onChange={(value) => clock.seek(value / 100)}
              min={0}
              max={100}
              step={1}
              format={(v) => v + '%'}
            />
          )}
        </>
      }
      scope="L is the original edge, n the number of pieces along each edge and A the area of all separated pieces. The total volume stays fixed. Touching faces are hidden. Any gap exposes all the cut faces in this model. The ring shows the current gain. The line and table predict the result after separation. The area gain after separation depends only on the pieces along each edge, while area per volume also depends on the piece edge."
      metrics={[
        ['Pieces', result.pieces],
        ['Exposed area now', scientific(result.exposedArea) + ' nm²'],
        ['Piece edge', format('nm', 2)(result.edge)],
        ['Area per volume after separation', scientific(result.ratio) + ' m⁻¹'],
        ['Gain now', gain + '×'],
      ]}
      headers={[
        'Pieces along each edge',
        'Pieces',
        'Edge (nm)',
        'Separated area (nm²)',
        'Total volume (nm³)',
        'Area per volume (m⁻¹)',
      ]}
      rows={subdivisions.map((count) => {
        const state = cubeScaling(edge, count);
        return [
          count,
          state.pieces,
          state.edge.toFixed(3),
          scientific(state.totalArea),
          scientific(state.volume),
          scientific(state.ratio),
        ];
      })}
    >
      <DualStage>
        <PlotStage
          formula="After separation: A = 6 L² × n"
          status={divisions === 1 ? 'Intact cube' : separated ? 'Cut faces exposed' : 'Pieces touching'}
          tone={separated ? 'success' : 'signal'}
          captionLeft="Isometric view, not to scale"
        >
          <CubeCuts edge={edge} divisions={divisions} spread={clock.time} />
          {divisions > 1 && (
            <div className="materials-stage-foot">
              <PlaybackBar
                playing={clock.playing}
                onTogglePlay={clock.toggle}
                onReset={clock.reset}
                onStep={clock.step}
                stepLabel="Separate"
                readout={'Separation ' + Math.round(clock.time * 100) + '%'}
              />
            </div>
          )}
        </PlotStage>
        <PlotStage formula="Separated area / intact area = n" status={gain + ' × the intact area'}>
          <ModelPlot
            axes={axes}
            series={series}
            height={262}
            active={[
              {
                label: 'Selected area gain ' + gain + ' times',
                x: divisions,
                y: gain,
                legend: 'Gain now at selected pieces along each edge',
              },
            ]}
            overlay={(x, y) => (
              <>
                {subdivisions.map((count) => (
                  <rect
                    key={count}
                    x={x(count) - 3}
                    y={y(count) - 3}
                    width={6}
                    height={6}
                    fill={secondary}
                    fillOpacity={0.6}
                  />
                ))}
                <Tag x={x(1) + 8} y={y(1) + 16}>
                  intact cube
                </Tag>
              </>
            )}
          />
        </PlotStage>
      </DualStage>
    </Lab>
  );
}
