import React, { useMemo, useState } from 'react';
import { deckContactAngle, heeledPontoon, loadingDefaults, pontoonLoading, wallSidedArm } from './models.js';
import {
  Arrow, Controls, Curve, degrees, ExactValues, fixed, HydroLab, ink, Label, Limits, Metrics, PlaybackBar, Plot, PlotStage, Scope, Schematic, Slider,
  Takeaway, unit, useSweep,
} from './views.jsx';

function Section({ point, angle, loading }) {
  const { hull, wetHull, waterline, centreOfGravity, buoyancy } = point;
  const maxX = Math.max(...hull.map(([x]) => Math.abs(x)), Math.abs(centreOfGravity[0]));
  const maxZ = Math.max(...hull.map(([, z]) => Math.abs(z - waterline)), Math.abs(centreOfGravity[1] - waterline));
  const scale = Math.min(55, 122 / maxX, 66 / maxZ);
  const draw = ([x, z]) => [170 + x * scale, 113 - (z - waterline) * scale];
  const path = points => points.map(point => draw(point).join(',')).join(' ');
  const [gX, gY] = draw(centreOfGravity);
  const [bX, bY] = draw(buoyancy);
  const [kX, kY] = draw([0, 0]);
  const phase = angle * Math.PI / 180;
  const km = loading.kb + loading.bm;
  const [mX, mY] = draw([km * Math.sin(phase), km * Math.cos(phase)]);
  const armY = 188;
  const keelLabelY = Math.min(181, Math.max(kY + 21, gY + 24, bY + 19));
  const labelWaterOnRight = gX + bX <= 340;
  return <Schematic label="To-scale heeled hull section with submerged region, horizontal waterline and vertical weight and buoyancy force lines">
    <polygon points={path(hull)} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
    <polygon points={path(wetHull)} fill={ink.pressure} fillOpacity=".18" stroke={ink.pressure} strokeWidth="1.5" strokeDasharray="4 3" />
    <line x1="18" x2="322" y1="113" y2="113" stroke={ink.water} strokeWidth="2" />
    <Label x={labelWaterOnRight ? 322 : 18} y="26" textAnchor={labelWaterOnRight ? 'end' : 'start'}>Waterline</Label>
    <path d={'M' + gX + ' ' + gY + 'V' + armY + 'M' + bX + ' ' + bY + 'V' + armY}
      stroke={ink.hull} fill="none" strokeDasharray="2 4" />
    {Math.abs(bX - gX) >= 2 && <path d={'M' + gX + ' ' + armY + 'H' + bX}
      stroke={ink.model} strokeWidth="2.5" />}
    <Arrow from={[bX, bY]} to={[bX, bY - 27]} tone={ink.water} />
    <Arrow from={[gX, gY]} to={[gX, gY + 27]} tone={ink.model} />
    <circle cx={bX} cy={bY} r="4" fill={ink.water} />
    <rect x={gX - 3.5} y={gY - 3.5} width="7" height="7" transform={'rotate(45 ' + gX + ' ' + gY + ')'} fill={ink.model} />
    <Label x={bX + (bX > gX ? 10 : -10)} y={bY - 4} textAnchor={bX > gX ? 'start' : 'end'}>B</Label>
    <Label x={gX + (bX > gX ? -10 : 10)} y={gY + 1} textAnchor={bX > gX ? 'end' : 'start'}>G</Label>
    <path d={`M${kX} ${kY}l8 ${keelLabelY - kY - 5}`} stroke={ink.hull} />
    <Label x={kX + 10} y={keelLabelY}>K</Label>
    {Math.abs(angle) <= 10 && mY >= 20 && mY < 163 && <>
      <path d={'M' + (mX - 8) + ' ' + mY + 'h16m-8 -8v16'} stroke={ink.exact} strokeWidth="2" />
      <Label x={mX - 9} y={mY - 10} textAnchor="end">M</Label>
    </>}
    <Label x={(bX + gX) / 2} y="207" textAnchor="middle">GZ</Label>
  </Schematic>;
}

const degreesToRadians = Math.PI / 180;
const plotAngles = Array.from({ length: 73 }, (_, i) => i * 2.5 - 90);

function StabilityCurve({ study, selected, angle }) {
  const { samples, wall, deckAngle, bilgeAngle } = study;
  const arms = samples.map(([heel, point]) => [heel, point.rightingArm]);
  const guide = samples.filter(([heel]) => Math.abs(heel) <= 20).map(([heel, point]) => [heel, point.initialArm]);
  const wallPoints = samples.filter(([heel]) => Math.abs(heel) < wall).map(([heel]) => [heel, wallSidedArm(study.loading, heel)]);
  wallPoints.unshift([-wall, wallSidedArm(study.loading, -wall)]);
  wallPoints.push([wall, wallSidedArm(study.loading, wall)]);
  const extent = Math.max(0.25, Math.ceil(4 * Math.max(Math.abs(selected.rightingArm),
    ...[...arms, ...guide, ...wallPoints].map(([, arm]) => Math.abs(arm)))) / 4);
  return <Plot label={'Signed righting-arm curve with initial slope guide, wall-sided reference and hull corner thresholds. Selected heel ' +
    degrees(angle) + ', righting arm ' + fixed(selected.rightingArm, 5) + ' m'}
    xLabel="Heel (° right down)" yLabel="Righting arm GZ (m)" xDomain={[-90, 90]} yDomain={[-extent, extent]}
    xTicks={[-90, -60, -30, 0, 30, 60, 90]} compactXTicks={[-90, -45, 0, 45, 90]} yTicks={[-extent, 0, extent]}>
    {(x, y, top, bottom) => <>
      <line x1={x(-90)} x2={x(90)} y1={y(0)} y2={y(0)} stroke={ink.hull} />
      {[-deckAngle, deckAngle].map((limit, index) => (
        <line key={index} x1={x(limit)} x2={x(limit)} y1={top} y2={bottom} stroke={ink.limit} strokeDasharray="8 3 2 3" />
      ))}
      {[-bilgeAngle, bilgeAngle].map((limit, index) => (
        <line key={index} x1={x(limit)} x2={x(limit)} y1={top} y2={bottom} stroke={ink.hull} strokeDasharray="2 4" />
      ))}
      <Curve points={guide} x={x} y={y} stroke={ink.guide} dash="6 4" />
      <Curve points={wallPoints} x={x} y={y} stroke={ink.exact} width={4} dash="2 3" />
      <Curve points={arms} x={x} y={y} stroke={ink.model} />
      <circle cx={x(angle)} cy={y(selected.rightingArm)} r="4.5" fill={ink.model} stroke="var(--plot)"
        data-point-label={degrees(angle) + ' at ' + fixed(selected.rightingArm, 5) + ' m'} />
    </>}
  </Plot>;
}

function buildStudy(settings) {
  const loading = pontoonLoading(settings);
  if (loading.status !== 'floating') return { loading };
  const deckAngle = deckContactAngle(loading.draft, settings.hullDepth, settings.beam);
  const bilgeAngle = deckContactAngle(settings.hullDepth - loading.draft, settings.hullDepth, settings.beam);
  return {
    loading, deckAngle, bilgeAngle, wall: Math.min(deckAngle, bilgeAngle),
    samples: plotAngles.map(angle => [angle, heeledPontoon(settings, angle, loading)]),
  };
}

function StabilityResults({ study, settings, angle, controls, sweep, onReset }) {
  const { loading, deckAngle, bilgeAngle, wall, samples } = study;
  const selected = heeledPontoon(settings, angle, loading);
  if (!selected) return <>
    {controls}
    <Metrics items={[
      ['Target displacement volume', fixed(loading.targetVolume, 3) + ' m³'],
      ['Surface float', loading.status === 'immersed' ? 'Zero reserve at full immersion' : 'Insufficient sealed volume'],
    ]} />
    <Limits>The waterline solution requires a partly emerged box. At the immersion limit no righting curve or initial waterplane estimate is shown.</Limits>
    <ExactValues title="Inspect the displacement limit" columns={['Quantity', 'Value']} rows={[
      ['Target displacement volume (m³)', fixed(loading.targetVolume, 4)],
      ['Enclosed hull volume (m³)', fixed(loading.targetVolume + loading.reserve, 4)],
    ]} />
  </>;
  const response = Math.abs(loading.gm) < 1e-10 ? 'Zero initial stiffness' :
    loading.gm < 0 ? 'Negative initial stiffness' : 'Positive initial stiffness';
  const initialResponse = loading.gravityPoint.x === 0 ? response : 'Off-centre load · upright is held';
  const contact = selected.lowDeckClearance > 1e-9 ? 'Low deck edge clear' : 'Low deck edge at or below water';
  const comparisonAngles = new Map(samples.filter(([heel]) => heel % 5 === 0));
  comparisonAngles.set(angle, selected);
  const table = [...comparisonAngles.entries()].sort(([first], [second]) => first - second);
  let area = 0;
  const rows = table.map(([heel, point], index) => {
    if (heel === 0) area = 0;
    if (heel > 0) {
      const [previousHeel, previous] = table[index - 1];
      area += (heel - previousHeel) * degreesToRadians * (point.rightingArm + previous.rightingArm) / 2;
    }
    return [
      fixed(heel, 0), fixed(point.rightingArm, 5),
      Math.abs(heel) <= wall ? fixed(wallSidedArm(loading, heel), 5) : 'Edge crossed',
      fixed(point.initialArm, 5), fixed(point.rightingArm - point.initialArm, 5),
      heel >= 0 ? fixed(area, 5) : '—',
    ];
  });
  const wet = selected.lowDeckClearance <= 1e-9;
  return <>
    <div className="hydro-visuals">
      <PlotStage formula="GZ = gap from G to buoyancy line" status={wet ? 'DECK EDGE WET' : 'DECK EDGE CLEAR'} tone={wet ? 'signal' : 'success'}>
        <Section point={selected} angle={angle} loading={loading} />
        <div className="hydro-stage-foot">
          <PlaybackBar playing={sweep.playing} onTogglePlay={sweep.toggle} onReset={onReset}
            readout={'Sweep heel from −90° to +90° · now ' + degrees(angle)} />
        </div>
      </PlotStage>
      <PlotStage formula="moment = W · GZ" status={'GZ ' + fixed(selected.rightingArm, 3) + ' m'}
        tone={selected.rightingArm * angle < 0 ? 'danger' : 'primary'}>
        <StabilityCurve study={study} selected={selected} angle={angle} />
      </PlotStage>
    </div>
    {controls}
    <p className="lab-caption">Solid curve and dot show the sealed model and its selected point. The dashed guide uses the initial slope near level. Dots along the solid curve denote the exact wall-sided check before first corner contact. Dash-dot lines mark deck contact. Fine dotted vertical lines mark bottom-corner emergence.</p>
    <Metrics items={[
      ['Initial metacentric height', fixed(loading.gm) + ' m'],
      ['Sealed righting arm', fixed(selected.rightingArm, 5) + ' m'],
      ['Righting moment', fixed(selected.rightingMoment / 1000, 2) + ' kN·m'],
      ['First deck-edge contact', fixed(deckAngle, 2) + '°'],
      ['Geometry at selected heel', contact],
    ]} />
    <Takeaway>{Math.abs(selected.rightingArm) < 1e-8 ? 'The vertical force lines coincide. The two forces exert no net turning moment at this angle.' :
      angle === 0 ? 'The weight is off centre. Even at zero heel there is a turning moment.' :
      selected.rightingArm * angle > 0 ? 'Buoyancy and weight tend to turn the hull back towards level.' : 'Buoyancy and weight tend to increase this tilt.'}
      {wet && ' The low deck edge is at or below water. This calculation assumes it stays sealed.'}</Takeaway>
    <Limits>{initialResponse}. M marks the upright initial metacentre where visible near level. The drawing fits the section and the graph fits the arm range. Read the axis values when comparing loads. Fixed-load hydrostatics estimates moment at a held angle from −90° to +90°. The sealed model continues through deck contact. Water entry, tank liquid shifts and waves require other models. The 16.05 m maximum package height is exaggerated so the 600 kg package can take the baseline through zero initial stiffness without changing displacement. The table extends the initial guide for comparison. The guide is GM sin θ − x<sub>G,0</sub> cos θ, where GM is initial metacentric height, θ is held heel and x<sub>G,0</sub> is the upright sideways offset of the centre of gravity. The table estimates signed cumulative area from upright by trapezoids in radians.</Limits>
    <ExactValues title="Inspect the selected section" columns={['Quantity', 'Value']} rows={[
      ['Wet area (m²)', fixed(selected.area, 5)],
      ['Displaced volume (m³)', fixed(loading.targetVolume + selected.volumeResidual, 5)],
      ['Volume residual (m³)', selected.volumeResidual.toExponential(2)],
      ['Gravity line x (m)', fixed(selected.centreOfGravity[0], 5)],
      ['Buoyancy line x (m)', fixed(selected.buoyancy[0], 5)],
      ['Low deck clearance (m)', fixed(selected.lowDeckClearance, 5)],
      ['First bottom-corner emergence (°)', fixed(bilgeAngle, 2)],
    ]} />
    <ExactValues title="Inspect arms and curve area" columns={[
      'Heel (°)', 'Sealed arm (m)', 'Wall-sided arm (m)', 'Initial guide (m)', 'Difference from initial (m)', 'Area (m·rad)',
    ]} rows={rows} />
  </>;
}

export default function StabilityLab({ initialAngle = 0 }) {
  const [angle, setAngle] = useState(initialAngle);
  const [settings, setSettings] = useState(loadingDefaults);
  const { beam, hullDepth, payloadHeight, transverse, ballastMass } = settings;
  const study = useMemo(() => buildStudy(settings), [settings]);
  const change = key => value => {
    sweep.stop();
    setSettings(current => ({ ...current, [key]: value }));
  };
  const sweep = useSweep({ value: angle, onChange: setAngle, min: -90, max: 90, rate: 30, round: Math.round });
  const controls = <Controls>
    <Slider name="Held heel · right down" value={angle} onChange={value => { sweep.stop(); setAngle(value); }} min={-90} max={90} format={degrees} />
    <Slider name="Beam" value={beam} onChange={change('beam')} min={2} max={5} step={0.1} format={unit('m')} />
    <Slider name="Hull depth" value={hullDepth} onChange={change('hullDepth')} min={0.75} max={1.5} step={0.05} format={unit('m')} />
    <Slider name="Package sideways" value={transverse} onChange={change('transverse')} min={-1.5} max={1.5} step={0.05} format={unit('m')} />
    <Slider name="Package height above keel" value={payloadHeight} onChange={change('payloadHeight')} min={0.05} max={16.05} step={0.05} format={unit('m')} />
    <Slider name="Fixed ballast mass" value={ballastMass} onChange={change('ballastMass')} min={0} max={9000} step={50} format={unit('kg', 0)} />
  </Controls>;
  return <HydroLab>
    <Scope><strong>Synthetic inputs.</strong> Six-metre hull in fresh water with movable fixed loads. Compare a local estimate, an exact wall-sided check and the clipped sealed-box model for teaching.</Scope>
    <StabilityResults study={study} settings={settings} angle={angle} controls={controls} sweep={sweep}
      onReset={() => { sweep.stop(); setAngle(-90); }} />
  </HydroLab>;
}
