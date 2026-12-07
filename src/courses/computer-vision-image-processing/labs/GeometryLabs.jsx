import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { PixelSlider, decimal } from './Controls.jsx';
import { flowFixture, matchFixture, projectPoint, solveFlow, stereoDepth, translationConsensus } from './geometry-models.js';

export function CameraLab({ initialDepth = 2, initialDistortion = 0 }) {
  const [depth, setDepth] = useState(initialDepth);
  const [distortion, setDistortion] = useState(initialDistortion);
  const [focal, setFocal] = useState(400);
  const xyz = [0.4, 0.2, depth];
  const ideal = projectPoint(xyz, { fx: focal });
  const distorted = projectPoint(xyz, { fx: focal, k1: distortion });
  // Keep off-image locations visible in the coordinate plot.
  const maxX = Math.max(640, Math.ceil(Math.max(ideal?.u ?? 0, distorted?.u ?? 0) / 320) * 320);
  const maxY = Math.max(480, Math.ceil(Math.max(ideal?.v ?? 0, distorted?.v ?? 0) / 240) * 240);
  return <div className="extra-lab">
    <Slider name="Camera depth" value={depth} min={0} max={6} step={0.5} onChange={setDepth}
      format={value => value.toFixed(1) + ' m'} />
    <PixelSlider name="Focal scale" value={focal} min={200} max={800} step={25} onChange={setFocal} />
    <Slider name="Radial coefficient k₁" value={distortion} min={-0.4} max={0.4} step={0.05} onChange={setDistortion}
      format={value => value.toFixed(2) + ' (unitless)'} />
    <Metrics items={[
      ['Ideal horizontal offset', decimal(ideal ? ideal.u - 320 : null, ' px')],
      ['Distorted horizontal offset', decimal(distorted ? distorted.u - 320 : null, ' px')],
      ['Distorted pixel (u, v)', distorted ? decimal(distorted.u, ' px') + ', ' + decimal(distorted.v, ' px') : 'No forward point'],
    ]} />
    <Axes responsive label="Ideal and radial-distorted pixel coordinates with down-positive rows"
      xLabel="Column u (px)" yLabel="Row v (px, down)" xDomain={[0, maxX]} yDomain={[maxY, 0]}
      xTicks={[0, 320, maxX]} yTicks={[0, 240, maxY]}>
      {(x, y) => <>
        <circle cx={x(320)} cy={y(240)} r="4" fill={color.muted} />
        {ideal && <circle cx={x(ideal.u)} cy={y(ideal.v)} r="7" fill="none" stroke={color.lime} strokeWidth="2.5" />}
        {distorted && <rect x={x(distorted.u) - 3} y={y(distorted.v) - 3} width="6" height="6" fill={color.teal} />}
      </>}
    </Axes>
    <Legend items={ [['Ideal (ring)', color.lime], ['Distorted (square)', color.teal], ['Principal point', color.muted]] } />
    <p className="lab-caption">Camera X and Y are fixed at 0.4 m and 0.2 m. The principal point is (320, 240) px. The plot extends to show off-image coordinates if needed. The radial term is evaluated in normalised camera coordinates.</p>
  </div>;
}

export function MatchingLab({ initialRatio = 0.75, initialTolerance = 0.5 }) {
  const [ratio, setRatio] = useState(initialRatio);
  const [tolerance, setTolerance] = useState(initialTolerance);
  const { candidates, inliers, translation } = translationConsensus(matchFixture, ratio, tolerance);
  return <div className="extra-lab">
    <Slider name="Descriptor ratio cutoff" value={ratio} min={0.1} max={1} step={0.05} onChange={setRatio}
      format={value => value.toFixed(2) + ' (unitless)'} />
    <PixelSlider name="Geometric residual tolerance" value={tolerance} min={0} max={7} step={0.1} onChange={setTolerance} />
    <Metrics items={[
      ['Tentative matches', candidates.length], ['Consensus inliers', inliers.length],
      ['Winning shift (x, y)', translation ? translation.map(value => decimal(value, ' px', 1)).join(', ') : 'No hypothesis'],
    ]} />
    <Axes responsive label="Tentative match lines from source circles to destination squares"
      xLabel="Column (px)" yLabel="Row (px, down)" xDomain={[-0.3, 7.5]} yDomain={[5.6, -0.4]}
      xTicks={[0, 2, 4, 6]} yTicks={[0, 2, 4]}>
      {(x, y) => candidates.map(pair => {
        const tone = inliers.includes(pair) ? color.lime : color.amber;
        const [u, v] = pair.from;
        const [p, q] = pair.to;
        return <g key={u + ',' + v} stroke={tone}>
          <line x1={x(u)} y1={y(v)} x2={x(p)} y2={y(q)} strokeWidth="2" strokeDasharray={inliers.includes(pair) ? undefined : '4 3'} />
          <circle cx={x(u)} cy={y(v)} r="4" fill="var(--plot)" />
          <rect x={x(p) - 3} y={y(q) - 3} width="6" height="6" fill={tone} />
        </g>;
      })}
    </Axes>
    <Legend items={ [['Consensus (solid)', color.lime], ['Outlier (dashed)', color.amber]] } />
    <p className="lab-caption">Source and destination positions share a common plot. Every accepted pair proposes a translation. Consensus is scored within the pixel tolerance, with ties broken by smaller squared error and then input order. The plot shows the winning sampled shift before any refit.</p>
  </div>;
}

export function StereoLab() {
  const [disparity, setDisparity] = useState(10);
  const [baseline, setBaseline] = useState(0.1);
  const estimate = stereoDepth(400, baseline, disparity);
  const curve = Array.from({ length: 30 }, (_, i) => [i + 1, stereoDepth(400, baseline, i + 1).depth]);
  const top = Math.ceil(curve[0][1] / 20) * 20;
  return <div className="extra-lab">
    <PixelSlider name="Signed left-minus-right disparity" value={disparity} min={-2} max={30} onChange={setDisparity} />
    <Slider name="Camera baseline" value={baseline} min={0.05} max={0.3} step={0.01} onChange={setBaseline}
      format={value => value.toFixed(2) + ' m'} />
    <Metrics items={[
      ['Estimated depth', estimate ? decimal(estimate.depth, ' m') : 'Invalid disparity'],
      ['Near bound at +1 px', decimal(estimate?.near ?? null, ' m')],
      ['Far bound at −1 px', estimate && estimate.far === null ? 'Unbounded' : decimal(estimate?.far ?? null, ' m')],
    ]} />
    <Axes responsive label="Stereo depth versus positive disparity, with current estimate marked"
      xLabel="Disparity (px)" yLabel="Depth (m)" xDomain={[0, 30]} yDomain={[0, top]}
      xTicks={[0, 5, 10, 20, 30]} yTicks={[0, top / 2, top]}>
      {(x, y) => <>
        <polyline points={curve.map(([d, z]) => x(d) + ',' + y(z)).join(' ')} fill="none" stroke={color.lime} strokeWidth="2.5" />
        {estimate && <circle cx={x(disparity)} cy={y(estimate.depth)} r="5" fill={color.teal} />}
      </>}
    </Axes>
    <p className="lab-caption">Equal rectified pinhole views use 400 px focal scale. The ±1 px range varies disparity only, and is unbounded on the far side when the interval reaches zero.</p>
  </div>;
}

export function FlowLab() {
  const [du, setDu] = useState(2);
  const [dv, setDv] = useState(-1);
  const [texture, setTexture] = useState(true);
  const constraints = flowFixture(du, dv, texture);
  const fit = solveFlow(constraints);
  const [[horizontalGradient, , temporalGradient]] = constraints;
  const horizontalFit = fit?.du ?? -temporalGradient / horizontalGradient;
  return <div className="extra-lab">
    <PixelSlider name="True horizontal displacement" value={du} min={-3} max={3} step={0.25} onChange={setDu} />
    <PixelSlider name="True vertical displacement" value={dv} min={-3} max={3} step={0.25} onChange={setDv} />
    <label className="lab-toggle">
      <input type="checkbox" checked={texture} onChange={event => setTexture(event.target.checked)} />
      Include a second gradient direction
    </label>
    <Metrics items={[
      ['Fitted horizontal displacement', decimal(horizontalFit, ' px')],
      ['Fitted vertical displacement', decimal(fit?.dv ?? null, ' px')],
      ['Local model status', fit ? 'Two dimensions constrained' : 'Aperture ambiguity'],
    ]} />
    <Axes responsive label="Constraint lines and displacement estimate on the motion plane"
      xLabel="Horizontal displacement (px)" yLabel="Vertical displacement (px)" xDomain={[-3.5, 3.5]}
      yDomain={[-3.5, 3.5]} xTicks={[-3, -1, 0, 1, 3]} yTicks={[-3, 0, 3]}>
      {(x, y) => <>
        <line x1={x(du)} x2={x(du)} y1={y(-3.5)} y2={y(3.5)} stroke={color.lime} strokeWidth="2" />
        {texture && <line x1={x(-3.5)} x2={x(3.5)} y1={y(dv)} y2={y(dv)} stroke={color.teal} strokeWidth="2" strokeDasharray="5 3" />}
        {fit && <circle cx={x(fit.du)} cy={y(fit.dv)} r="5" fill="var(--text)" />}
      </>}
    </Axes>
    <p className="lab-caption">The lines show the axis-aligned constraints for a noiseless local linear model. With one gradient direction, the horizontal component still has evidence and the two-dimensional fit is undefined.</p>
  </div>;
}
