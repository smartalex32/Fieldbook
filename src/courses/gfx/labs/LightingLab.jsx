import React, { useCallback, useState } from 'react';
import { Metrics, Raster, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Choice, Toggle } from './controls.jsx';
import { decodeSrgb, encodeSrgb, lightingDefaults, lightDirection, lobeSlice, shadeSphere } from './lighting.js';

export default function LightingLab({ initialModel = 'pbr' }) {
  const [state, setState] = useState(() => ({
    ...lightingDefaults, model: initialModel, encodedError: false, bands: false,
  }));
  const update = name => value => setState(previous => ({ ...previous, [name]: value }));
  const light = lightDirection(state.azimuth, state.elevation);
  const slice = lobeSlice(state, light);
  const peak = Math.max(...slice.map(d => d.value));
  const halfPeakSamples = peak > 0 ? slice.filter(({ value }) => value >= peak / 2).length : 0;
  // With a fixed orthographic view, the mirror point has normal H = normalize(L + V).
  const halfLength = Math.hypot(light[0], light[1], light[2] + 1);
  const mirrorPoint = light.slice(0, 2).map(value => (value / halfLength).toFixed(2)).join(', ');
  const draw = useCallback((column, row) => {
    const x = (column - 47.5) / 43;
    const y = (47.5 - row) / 43;
    const radius = x * x + y * y;
    return radius >= 1 ? [15, 24, 28] :
      shadeSphere([x, y, Math.sqrt(1 - radius)], lightDirection(state.azimuth, state.elevation), state);
  }, [state]);
  const polar = slice.map(({ angle, value }, i) => {
    const radius = peak > 0 ? 77 * value / peak : 0;
    return (i ? 'L' : 'M') + (105 + radius * Math.sin(angle)) + ' ' + (107 - radius * Math.cos(angle));
  }).join(' ');
  return <div className="extra-lab">
    <div className="gfx-pair">
      <Raster width={96} height={96} label="Orthographic sphere with the selected lighting and colour workflow" draw={draw} />
      <figure className="extra-plot">
        <svg viewBox="0 0 210 135" role="img" aria-label="Polar BRDF slice normalised to its current peak">
          {[25, 50, 77].map(r => <path key={r} d={'M' + (105 - r) + ' 107 a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0'}
            fill="none" stroke={color.muted} strokeOpacity="0.45" />)}
          <path d="M105 30V107M28 107H182" stroke={color.muted} fill="none" />
          <path d={polar} fill="none" stroke={color.lime} strokeWidth="2.5" />
          <text x="105" y="19" textAnchor="middle">0° · surface normal</text>
          <text x="28" y="126" textAnchor="middle">−90°</text>
          <text x="182" y="126" textAnchor="middle">+90°</text>
        </svg>
      </figure>
    </div>
    <Metrics items={[
      ['Peak of plotted slice', peak.toFixed(3) + (state.model === 'pbr' ? ' sr⁻¹' : ' (relative)')],
      ['Slice samples at or above half peak', `${halfPeakSamples} of ${slice.length} (1° spacing)`],
      ['Ideal mirror point (right, up; sphere radii)', mirrorPoint],
      ['Stored sRGB 0.5 in linear light', decodeSrgb(0.5).toFixed(6)],
      ['Black/white 50% blend, displayed sRGB', (state.encodedError ? 0.5 : encodeSrgb(0.5)).toFixed(6)],
      ['Sphere centre RGB (8-bit)', draw(47, 47).map(Math.round).join(', ')],
    ]} />
    <div className="gfx-controls">
      <Choice label="Lighting model" value={state.model} onChange={update('model')}
        options={[[ 'pbr', 'Metallic–roughness GGX' ], [ 'blinn-phong', 'Blinn–Phong' ]]} />
      <Slider name="Roughness (0–1)" value={state.roughness} min={0.1} max={1} step={0.01} onChange={update('roughness')} />
      <Slider name="Metalness (0–1, GGX only)" value={state.metalness} min={0} max={1} step={0.05} onChange={update('metalness')} />
      <Slider name="Light azimuth (°)" value={state.azimuth} min={-180} max={180} onChange={update('azimuth')} />
      <Slider name="Light elevation toward viewer (°)" value={state.elevation} min={10} max={90} onChange={update('elevation')} />
      <Toggle label="Simulate encoded-space error" value={state.encodedError} onChange={update('encodedError')} />
      <Toggle label="Elevation bands" value={state.bands} onChange={update('bands')} />
    </div>
    <p className="lab-caption">A CPU model evaluates one directional light, heuristic fill and a clamped display. The toggle treats encoded base colour as linear and skips output encoding. Its overall brightness effect depends on the light and pixel. The polar panel shows the red specular component in the incidence plane, scaled to the current peak. Compare the peak and half-peak sample count for intensity and spread. The mirror point marks the ideal reflection direction on the sphere. The brightest rendered pixel can differ.</p>
  </div>;
}
