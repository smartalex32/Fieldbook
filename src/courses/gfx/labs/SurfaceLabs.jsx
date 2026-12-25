import React, { useCallback, useMemo, useState } from 'react';
import { Raster } from '../../../components/lab/PlotKit.jsx';
import { depthStep, signOnWall } from './depth.js';
import { decodeSrgb, encodeSrgb, lightDirection, lightingDefaults, lobeSlice, shadeSphere } from './lighting.js';
import { toCss } from './scene.js';
import { difference, floorPicture, floorPoint, footprint } from './texture.js';
import { Dot, Line, Ray, Render, Shape, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Curve, degrees, Drawing, FigurePlot, Legend, path, Playback, PlotStage, samples, Segmented, Slider, StagePair, usePlayhead } from './bench.jsx';

const nearChoices = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2];
const far = 500;
const small = value => value >= 1 ? value.toFixed(1) + ' m' : value >= 0.01 ? (100 * value).toFixed(1) + ' cm' : (1000 * value).toFixed(value < 0.0001 ? 3 : 2) + ' mm';
export function DepthLab() {
  const [near, setNear] = useState(1);
  const [bits, setBits] = useState(16);
  const [gap, setGap] = useState(20);
  const nearest = nearChoices[near];
  const metres = gap / 100;
  const picture = useMemo(() => signOnWall({ near: nearest, far, bits, gap: metres, columns: 60, rows: 14 }), [nearest, bits, metres]);
  const cells = picture.flat();
  const lost = cells.filter(({ sign }) => !sign).length / cells.length;
  const safe = Math.sqrt(metres * far * nearest * 2 ** bits / (far - nearest));
  const [low, high] = [-6, 2];
  const clampLog = value => Math.min(high, Math.max(low, Math.log10(value)));
  return <Bench caption="A painted sign hangs in front of a long wall that leads from 5 m to 100 m away. The far plane is at 500 m. Depth is rounded to evenly spaced steps. Buffers with floating-point numbers and reversed depth behave differently."
    items={[['One depth step at 5 m', small(depthStep(5, nearest, far, bits))], ['One depth step at 100 m', small(depthStep(100, nearest, far, bits))], ['Sign pixels lost', `${Math.round(100 * lost)}%`]]}
    result={lost === 0 ? 'The gap covers at least one depth step along the whole wall, so the sign is complete.' : safe < 5 ? 'Even at the near end the gap is smaller than one depth step. Both surfaces often round to the same depth, and the wall shows through.' : `From about ${safe.toFixed(0)} m on, the gap is smaller than one depth step. There the two surfaces can round to the same depth.`}>
    <PlotStage formula="The sign as it is drawn" status={lost ? 'flickers' : 'solid'} tone={lost ? 'danger' : 'success'}>
      <Drawing height={width => (width - 16) / 60 * 14 + 38} label={`Sign on a wall from 5 to 100 metres away. ${Math.round(100 * lost)}% of its pixels are lost.`}>
        {width => <><Render x={8} y={8} cell={(width - 16) / 60} rows={picture.map(row => row.map(({ sign }) => sign))} css={sign => sign ? toCss([0.62, 0.1, 0.06]) : toCss([0.55, 0.42, 0.28])} />
          <Text x={8} y={(width - 16) / 60 * 14 + 28} anchor="start" tone={c.muted}>5 m away</Text><Text x={width - 8} y={(width - 16) / 60 * 14 + 28} anchor="end" tone={c.muted}>100 m away</Text></>}
      </Drawing>
    </PlotStage>
    <PlotStage formula="Size of one depth step" status={`${bits} bits`}>
      <Drawing height={236} label={`One depth step grows from ${small(depthStep(5, nearest, far, bits))} at 5 m to ${small(depthStep(100, nearest, far, bits))} at 100 m. The gap is ${gap} cm.`}>
        {width => <FigurePlot x={66} y={30} w={width - 84} h={150} xDomain={[0, 100]} yDomain={[low, high]} xTicks={[0, 25, 50, 75, 100]} yTicks={[[-6, '1 µm'], [-3, '1 mm'], [0, '1 m'], [2, '100 m']]} xLabel="Distance (m)" yLabel="Depth step (logarithmic scale)">{(px, py) => <>
          <path d={`M${px(0)} ${py(clampLog(metres))}H${px(100)}`} stroke={tone.view} strokeWidth="2.4" strokeDasharray="7 5" />
          <Curve points={samples(d => clampLog(depthStep(d, nearest, far, bits)), 5, 100)} px={px} py={py} tone={tone.shape} width={3} />
          {safe > 5 && safe < 100 && <Dot x={px(safe)} y={py(clampLog(metres))} r={6} tone={tone.bad} />}</>}</FigurePlot>}
      </Drawing>
    </PlotStage>
    <Legend items={[['One depth step', tone.shape], ['Gap between the surfaces', tone.view, 'dashed'], ['Gap equals one step', tone.bad, 'dot']]} />
    <ControlGroup title="Camera and buffer">
      <Slider name="Near plane" min={0} max={nearChoices.length - 1} value={near} format={index => nearChoices[index] < 1 ? 100 * nearChoices[index] + ' cm' : nearChoices[index] + ' m'} onChange={setNear} />
      <Segmented label="Bits of depth" value={bits} onChange={setBits} options={[[16, '16'], [24, '24']]} />
      <Slider name="Gap between sign and wall" min={1} max={50} value={gap} format={value => value + ' cm'} onChange={setGap} />
    </ControlGroup>
  </Bench>;
}

const size = { width: 80, height: 60 };
const filters = [['point', 'One sample'], ['mip', 'Square average'], ['aniso', 'Along the patch'], ['best', '100 samples']];
export function FilterLab() {
  const [filter, setFilter] = useState('point');
  const [pitch, setPitch] = useState(14);
  const [row, setRow] = useState(20);
  const clock = usePlayhead({ duration: 2, rate: 0.4, step: 0.1 });
  const shift = Math.round(clock.time * 20) / 20;
  const rows = useMemo(() => floorPicture({ ...size, pitch, filter, shift }), [pitch, filter, shift]);
  const best = useMemo(() => floorPicture({ ...size, pitch, filter: 'best', shift }), [pitch, shift]);
  const view = { ...size, pitch };
  const off = difference(rows, best);
  const seen = floorPoint(40.5, row + 0.5, view);
  const [long, short] = footprint(40.5, row + 0.5, view);
  const tiles = value => value > 99 ? 'over 99 tiles' : value.toFixed(value < 0.1 ? 2 : 1) + ' tiles';
  return <Bench live={clock.playing ? 'off' : 'polite'} caption="The camera stands 1.5 m above a floor of tiles that are 1 m wide. The square average is as long as the patch of floor behind the pixel, like a small mip level. The third filter takes up to eight smaller averages along the patch. All colours are averaged as light."
    items={[['Patch behind the pixel, length', seen ? tiles(long) : 'sky'], ['Patch behind the pixel, width', seen ? tiles(short) : 'sky'], ['Mean error against 100 samples', off.toFixed(1) + '%']]}
    result={!seen ? 'This pixel looks at the sky. Choose a lower row to see the floor.' : filter === 'point' ? long > 1 ? 'The patch is longer than a tile, but one sample reads only a single place in it. Far tiles break up and flicker.' : 'The patch is smaller than one tile, so a single sample is enough here.'
      : filter === 'mip' ? long > 3 * short ? 'The patch is long and narrow. A square of that length also blurs sideways, across tiles the pixel does not see.' : 'The patch is nearly square, so a square average suits it.'
        : filter === 'aniso' ? 'Several small averages follow the patch. Far tiles fade gently and keep their sideways detail for longer.' : 'A hundred samples in every pixel come close to the true average, at a hundred times the work.'}>
    <StagePair>
      <PlotStage formula="Picture of the floor" status={`error ${off.toFixed(1)}%`} tone={off > 8 ? 'danger' : 'success'}>
        <Drawing height={width => (Math.min(420, width) - 16) * 0.75 + 16} maxWidth={420} label={`Tiled floor drawn with the filter “${filters.find(([id]) => id === filter)[1]}”. Mean error ${off.toFixed(1)}%.`}>
          {width => { const cell = (width - 16) / size.width; return <><Render x={8} y={8} cell={cell} rows={rows} /><rect x={8 + 39 * cell} y={8 + (row - 1) * cell} width={3 * cell} height={3 * cell} fill="none" stroke={tone.view} strokeWidth="3" /></>; }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="What the marked pixel sees" status={seen ? `${seen[1].toFixed(0)} m away` : 'sky'}>
        <Drawing height={width => (Math.min(420, width) - 16) * 0.75 + 16} maxWidth={420} label={seen ? `The pixel covers a patch ${tiles(long)} long and ${tiles(short)} wide.` : 'The pixel looks at the sky.'}>
          {(width, height) => {
            if (!seen) return <Text x={width / 2} y={height / 2} size={15}>only sky behind this pixel</Text>;
            const [w, h] = [width - 16, height - 16];
            const corners = [[0, 1], [1, 1], [1, 0], [0, 0]].map(([dx, dy]) => floorPoint(40 + dx, row + dy, view)).map(p => p ?? [seen[0], seen[1] + 1000]);
            const span = Math.max(4, Math.min(24, 1.3 * Math.min(long, 1000)));
            const scale = h / span;
            const start = seen[1] - span / 2 + shift;
            const at = ([a, b]) => [8 + w / 2 + (a - seen[0]) * scale, 8 + h / 2 - (b - seen[1]) * scale];
            const half = w / scale / 2;
            const cells = [];
            for (let a = Math.floor(seen[0] - half); a < seen[0] + half; a += 1) for (let b = Math.floor(start); b < start + span; b += 1) if ((a + b) % 2 === 0) cells.push([a, b - shift]);
            return <><defs><clipPath id="gfx-patch"><rect x="8" y="8" width={w} height={h} /></clipPath></defs><g clipPath="url(#gfx-patch)">
              {cells.map(([a, b]) => <rect key={a + ' ' + b} x={at([a, b + 1])[0]} y={at([a, b + 1])[1]} width={scale} height={scale} fill={tone.rest} fillOpacity=".25" />)}
              {filter === 'mip' && long < 1000 && <rect x={8 + w / 2 - long * scale / 2} y={8 + h / 2 - long * scale / 2} width={long * scale} height={long * scale} fill={tone.bad} fillOpacity=".12" stroke={tone.bad} strokeWidth="2" strokeDasharray="6 4" />}
              <Shape points={corners.map(at)} tone={tone.view} opacity={0.45} width={2.4} />{filter === 'point' && <Dot x={8 + w / 2} y={8 + h / 2} r={5} tone={tone.bad} />}
            </g><rect x="8" y="8" width={w} height={h} fill="none" stroke={c.axis} /></>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Walk forward" readout={`${clock.time.toFixed(1)} m walked`} />
    <Legend items={[['Marked pixel and its patch', tone.view], ['Place that is read', tone.bad, filter === 'mip' ? 'dashed' : 'dot']]} />
    <ControlGroup title="Filter and view">
      <Segmented label="Filter" value={filter} onChange={setFilter} options={filters} />
      <Slider name="Camera tilted down" min={5} max={60} value={pitch} format={degrees} onChange={setPitch} />
      <Slider name="Row of the marked pixel" min={2} max={57} value={row} onChange={setRow} />
    </ControlGroup>
  </Bench>;
}

export function LightingLab({ initialModel = 'pbr' }) {
  const [state, setState] = useState(() => ({ ...lightingDefaults, model: initialModel, encodedError: false, bands: false }));
  const update = name => value => setState(previous => ({ ...previous, [name]: value }));
  const light = lightDirection(state.azimuth, state.elevation);
  const slice = lobeSlice(state, light);
  const peak = Math.max(...slice.map(d => d.value));
  const wide = peak > 0 ? slice.filter(({ value }) => value >= peak / 2).length : 0;
  // With a fixed orthographic view, the mirror point has normal H = normalize(L + V).
  const halfLength = Math.hypot(light[0], light[1], light[2] + 1);
  const mirror = light.slice(0, 2).map(value => value / halfLength);
  const pbr = state.model === 'pbr';
  const draw = useCallback((column, row) => {
    const [x, y] = [(column - 63.5) / 58, (63.5 - row) / 58];
    const radius = x * x + y * y;
    return radius >= 1 ? [15, 24, 28] : shadeSphere([x, y, Math.sqrt(1 - radius)], lightDirection(state.azimuth, state.elevation), state);
  }, [state]);
  const tilt = (90 - state.elevation) * Math.PI / 180;
  return <Bench caption="One distant light, a little even fill light, and a picture that is cut off at full brightness. The switch for the error uses the stored base colour as if it were light and leaves out the final encoding. The second drawing shows only the shiny part of the reflection, in the plane of the light. It is always scaled to its own peak."
    items={[['Peak of plotted slice', peak.toFixed(3) + (pbr ? ' sr⁻¹' : ' (relative)')], ['Slice samples at or above half peak', `${wide} of ${slice.length} (1° spacing)`], ['Ideal mirror point (right, up; sphere radii)', mirror.map(value => value.toFixed(2)).join(', ')], ['Stored sRGB 0.5 in linear light', decodeSrgb(0.5).toFixed(6)], ['Black/white 50% blend, displayed sRGB', (state.encodedError ? 0.5 : encodeSrgb(0.5)).toFixed(6)], ['Sphere centre RGB (8-bit)', draw(63, 63).map(Math.round).join(', ')]]}
    result={state.encodedError ? 'The colour workflow is wrong now: stored numbers are used as if they were light. The shape of the highlight stays, but the shading changes.' : `The highlight is ${wide < 25 ? 'narrow' : wide < 70 ? 'of medium width' : 'wide'}. Light is sent to ${wide} of the 181 directions with at least half the peak strength.${pbr && state.metalness === 1 ? ' A pure metal has no diffuse part, so the rest of the sphere stays dark.' : ''}`}>
    <StagePair>
      <PlotStage formula="Sphere, lit pixel by pixel" status={pbr ? 'GGX' : 'Blinn–Phong'}>
        <Raster width={128} height={128} label="Orthographic sphere with the selected lighting and colour workflow" draw={draw}>
          <svg viewBox="0 0 128 128" aria-hidden="true"><circle cx={64 + 58 * mirror[0]} cy={64 - 58 * mirror[1]} r="5" fill="none" stroke="#15191e" strokeWidth="2.4" /><circle cx={64 + 58 * mirror[0]} cy={64 - 58 * mirror[1]} r="5" fill="none" stroke="#fff" strokeWidth="1.1" /></svg>
        </Raster>
      </PlotStage>
      <PlotStage formula="Where the shine goes" status={`${wide}° wide`}>
        <Drawing height={width => Math.min(360, width) * 0.62 + 26} maxWidth={360} label={`Polar BRDF slice normalised to its current peak. ${wide} of 181 directions reach half of it.`}>
          {width => {
            const [x, y, r] = [width / 2, width * 0.5 + 24, width * 0.5 - 34];
            const at = (angle, length) => [x + length * Math.sin(angle), y - length * Math.cos(angle)];
            return <>
              {[0.5, 1].map(part => <path key={part} d={`M${x - r * part} ${y}A${r * part} ${r * part} 0 0 1 ${x + r * part} ${y}`} fill="none" stroke={c.grid} strokeWidth="1.4" />)}
              <Line from={[x - r - 14, y]} to={[x + r + 14, y]} tone={tone.shape} width={4} />
              <path d={path(slice.map(({ angle, value }) => at(angle, peak > 0 ? r * value / peak : 0))) + 'Z'} fill={tone.good} fillOpacity=".2" stroke={tone.good} strokeWidth="2.8" />
              <Line from={[x, y]} to={at(0, r + 8)} tone={tone.normal} dash="4 4" width={1.8} /><Ray from={at(tilt, r + 12)} to={at(tilt, 6)} tone={tone.light} width={3} />
              <Text x={x} y={13} tone={tone.normal}>straight up from the surface</Text></>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Arriving light', tone.light], ['Strength in each direction', tone.good, 'band'], ['Surface normal', tone.normal, 'dashed'], ['Mirror point on the sphere', c.ink, 'open']]} />
    <ControlGroup title="Surface">
      <Segmented label="Lighting model" value={state.model} onChange={update('model')} options={[['pbr', 'Metallic–roughness'], ['blinn-phong', 'Blinn–Phong']]} />
      <Slider name="Roughness (0–1)" value={state.roughness} min={0.1} max={1} step={0.01} format={value => value.toFixed(2)} onChange={update('roughness')} />
      {pbr && <Slider name="Metalness (0–1)" value={state.metalness} min={0} max={1} step={0.05} format={value => value.toFixed(2)} onChange={update('metalness')} />}
      <ChipToggle label="Elevation bands" checked={state.bands} onChange={update('bands')} />
    </ControlGroup>
    <ControlGroup title="Light and colour">
      <Slider name="Light azimuth (°)" value={state.azimuth} min={-180} max={180} format={degrees} onChange={update('azimuth')} />
      <Slider name="Light elevation toward viewer (°)" value={state.elevation} min={10} max={90} format={degrees} onChange={update('elevation')} />
      <ChipToggle label="Simulate encoded-space error" checked={state.encodedError} onChange={update('encodedError')} />
    </ControlGroup>
  </Bench>;
}
