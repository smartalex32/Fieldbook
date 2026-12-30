import React, { useId, useMemo, useState } from 'react';
import { deckContactAngle, heeledPontoon, loadingDefaults, pontoonLoading, wallSidedArm } from './models.js';
import {
  Arrow, Controls, Curve, degrees, ExactValues, fixed, HydroLab, ink, Label, Legend, Limits, Metrics, PlaybackBar, Plot, PlotStage, Scope, Schematic, Slider,
  Takeaway, unit, useSweep,
} from './views.jsx';

function Section({ point, angle, loading, settings }) {
  const { hull, wetHull, waterline, centreOfGravity, buoyancy } = point;
  const maxX = Math.max(...hull.map(([x]) => Math.abs(x)), Math.abs(centreOfGravity[0]));
  const maxZ = Math.max(...hull.map(([, z]) => Math.abs(z - waterline)), Math.abs(centreOfGravity[1] - waterline));
  const scale = Math.min(48, 122 / maxX, 73 / maxZ);
  const draw = ([x, z]) => [170 + x * scale, 113 - (z - waterline) * scale];
  const path = points => points.map(point => draw(point).join(',')).join(' ');
  const [gX, gY] = draw(centreOfGravity);
  const [bX, bY] = draw(buoyancy);
  const [kX, kY] = draw([0, 0]);
  const phase = angle * Math.PI / 180;
  const km = loading.kb + loading.bm;
  const [mX, mY] = draw([km * Math.sin(phase), km * Math.cos(phase)]);
  const armY = 225;
  const labelX = kX+(angle < 0 ? 52 : -52);
  const load = (x,z) => draw([x*Math.cos(phase)+z*Math.sin(phase),z*Math.cos(phase)-x*Math.sin(phase)]);
  const [px,py] = load(settings.transverse,settings.payloadHeight);
  const [oldX,oldY] = load(0,1.55);
  const ratio = Math.max(1,Math.abs(px-170)/146,Math.abs(py-113)/94);
  const packageX = 170 + (px - 170) / ratio;
  const labelWaterOnRight = packageX <= 170;
  const waterEnd = labelWaterOnRight ? 334 : 6;
  const gravityOnLeft = bX > gX + 0.01;
  const gLabel = gravityOnLeft ? 18 : 322;
  const bLabel = gravityOnLeft ? 322 : 18;
  return <Schematic viewBox="0 0 340 283" label="To-scale heeled hull section with submerged region, horizontal waterline and vertical weight and buoyancy force lines">
    <polygon points={path(hull)} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
    <polygon points={path(wetHull)} fill={ink.pressure} fillOpacity=".18" stroke={ink.pressure} strokeWidth="1.5" strokeDasharray="4 3" />
    <line x1="6" x2="334" y1="113" y2="113" stroke={ink.water} strokeWidth="2" />
    <rect x={oldX-10} y={oldY-7} width="20" height="14" stroke={ink.hull} strokeDasharray="3 3" fill="none"/>
    <rect x={packageX-9} y={107+(py-113)/ratio} width="18" height="12" stroke={ink.text} fill={ink.limit} fillOpacity=".75"/>
    <path d={'M'+waterEnd+' 113V34'} stroke={ink.water} strokeDasharray="3 3"/>
    <Label x={labelWaterOnRight ? 333 : 7} y="25" style={{fontSize:13}} textAnchor={labelWaterOnRight ? 'end' : 'start'}>Waterline</Label>
    <path d={'M' + gX + ' ' + gY + 'V' + armY + 'M' + bX + ' ' + bY + 'V' + armY}
      stroke={ink.hull} fill="none" strokeDasharray="2 4" />
    {Math.abs(bX - gX) >= 2 && <path d={'M' + gX + ' ' + armY + 'H' + bX}
      stroke={ink.model} strokeWidth="2.5" />}
    <Arrow from={[bX, bY]} to={[bX, bY - 27]} tone={ink.water} />
    <Arrow from={[gX, gY]} to={[gX, gY + 27]} tone={ink.model} />
    <circle cx={bX} cy={bY} r="4" fill={ink.water} />
    <rect x={gX - 3.5} y={gY - 3.5} width="7" height="7" transform={'rotate(45 ' + gX + ' ' + gY + ')'} fill={ink.model} />
    <path d={'M'+bX+' '+bY+'L'+(gravityOnLeft ? 308 : 32)+' 154'} stroke={ink.water}/>
    <path d={'M'+gX+' '+gY+'L'+(gravityOnLeft ? 32 : 308)+' 73'} stroke={ink.model}/>
    <Label x={bLabel} y="159" textAnchor="middle">B</Label>
    <Label x={gLabel} y="78" textAnchor="middle">G</Label>
    <path d={'M'+kX+' '+kY+'L'+labelX+' 188'} stroke={ink.hull} />
    <Label x={labelX} y="207" textAnchor="middle">K</Label>
    {Math.abs(angle) <= 10 && mY >= 20 && mY < 163 && <>
      <path d={'M'+kX+' '+kY+'L'+mX+' '+mY+'M'+bX+' '+bY+'V'+mY} stroke={ink.exact} strokeDasharray="3 3" fill="none"/>
      <path d={'M' + (mX - 8) + ' ' + mY + 'h16m-8 -8v16'} stroke={ink.exact} strokeWidth="2" />
      <Label x={mX - 9} y={mY - 10} textAnchor="end">M</Label>
    </>}
    <Label x={(bX + gX) / 2} y="246" textAnchor="middle">GZ</Label>
    <Label x="170" y="271" textAnchor="middle">600 kg · {fixed(settings.payloadHeight,2)} m{ratio>1 ? ' · beyond frame' : ' above keel'}</Label>
  </Schematic>;
}

const degreesToRadians = Math.PI / 180;
const plotAngles = Array.from({ length: 73 }, (_, i) => i * 2.5 - 90);

const original = plotAngles.map(a => [a,heeledPontoon(loadingDefaults,a).rightingArm]);

function StabilityCurve({ study, selected, angle, mode }) {
  const clip = useId();
  const moment = mode === 'review';
  const factor = moment ? study.loading.weight / 1000 : 1;
  const prior = moment ? original.map(([a,gz]) => [a,gz*88.29]) : original;
  const compare = mode !== 'geometry';
  const showArea = mode === 'curves' && angle !== 0;

  const { samples, wall, deckAngle, bilgeAngle } = study;
  const arms = samples.map(([heel, point]) => [heel, point.rightingArm]);
  const guide = samples.filter(([heel]) => Math.abs(heel) <= 40).map(([heel, point]) => [heel, point.initialArm]);
  const wallPoints = samples.filter(([heel]) => Math.abs(heel) < wall).map(([heel]) => [heel, wallSidedArm(study.loading, heel)]);
  wallPoints.unshift([-wall, wallSidedArm(study.loading, -wall)]);
  wallPoints.push([wall, wallSidedArm(study.loading, wall)]);
  const minimum = moment ? 70 : mode === 'offshore' ? 1 : .75;
  const extent = Math.max(minimum, Math.ceil(4 * factor * Math.max(Math.abs(selected.rightingArm),
    ...[...arms, ...wallPoints].map(([, arm]) => Math.abs(arm)))) / 4);
  const reference = heeledPontoon(loadingDefaults,angle);
  const baselineY = reference.rightingArm * (moment ? 88.29 : 1);
  return <>
    <Plot label={(moment ? 'Signed righting moment' : 'Signed righting-arm curve') + '. Selected heel ' +
    degrees(angle) + ', righting arm ' + fixed(selected.rightingArm, 5) + ' m'}
    xLabel="Heel (° right down)" yLabel={moment ? 'Righting moment (kN·m)' : 'Righting arm GZ (m)'} xDomain={[-90, 90]} yDomain={[-extent, extent]}
    xTicks={[-90, -60, -30, 0, 30, 60, 90]} compactXTicks={[-90, -45, 0, 45, 90]} yTicks={[-extent, 0, extent]}>
    {(x, y, top, bottom) => <>
      <line x1={x(-90)} x2={x(90)} y1={y(0)} y2={y(0)} stroke={ink.hull} />
      {[-deckAngle, deckAngle].map((limit, index) => (
        <line key={index} x1={x(limit)} x2={x(limit)} y1={top} y2={bottom} stroke={ink.limit} strokeDasharray="8 3 2 3" />
      ))}
      {[-bilgeAngle, bilgeAngle].map((limit, index) => (
        <line key={index} x1={x(limit)} x2={x(limit)} y1={top} y2={bottom} stroke={ink.hull} strokeDasharray="2 4" />
      ))}
      {showArea && <polygon fill={ink.model} fillOpacity=".14"
        points={[[0,0], ...arms.filter(([a])=>a*angle>0 && Math.abs(a)<Math.abs(angle))
          .sort(([a],[b])=>Math.abs(a)-Math.abs(b)), [angle, selected.rightingArm], [angle,0]]
          .map(([a,gz])=>x(a)+','+y(gz)).join(' ')}/>}
      {compare && <>
        <Curve points={prior} x={x} y={y} stroke={ink.hull} dash="9 5"/>
        <circle cx={x(angle)} cy={y(baselineY)} r="6" fill="none" stroke={ink.hull} strokeWidth="2"/>
      </>}
      <clipPath id={clip}><rect x={x(-90)} y={top} width={x(90)-x(-90)} height={bottom-top}/></clipPath>
      <g clipPath={'url(#'+clip+')'}>
        <Curve points={guide} x={x} y={v=>y(v*factor)} stroke={ink.guide} dash="6 4" />
      </g>
      <Curve points={wallPoints} x={x} y={v=>y(v*factor)} stroke={ink.exact} width={4} dash="2 3" />
      <Curve points={arms} x={x} y={v=>y(v*factor)} stroke={ink.model} />
      <circle cx={x(angle)} cy={y(selected.rightingArm*factor)} r="4.5" fill={ink.model} stroke="var(--plot)"
        data-point-label={degrees(angle) + ' at ' + fixed(selected.rightingArm, 5) + ' m'} />
    </>}
  </Plot>
  <Legend items={[[ 'Sealed hull',ink.model],['Sine guide',ink.guide,'dashed'],['Straight sides',ink.exact,'dotted'],
    ...(showArea ? [['Area from level',ink.model,'band']] : []),['Deck touches',ink.limit,'dashdot'],['Bottom lifts',ink.hull,'dotted'],...(compare ? [['Starting load',ink.hull,'dashed']] : [])]}/>
  {extent>minimum && <p className="hydro-key">Scale changed · ±{extent} {moment ? 'kN·m' : 'm'}</p>}
  </>;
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

function WaterplaneComparison({ mode, settings, study, selected, angle }) {
  if (mode === 'geometry') return <PlotStage formula="Wet area stays fixed" status={fixed(selected.area,2)+' m²'}>
    <Plot label="Wet section area at each held heel" xLabel="Heel (° right down)" yLabel="Wet area (m²)"
      xDomain={[-90,90]} xTicks={[-90,-45,0,45,90]} yDomain={[0,3.2]} yTicks={[0,1,2,3]}>
      {(x,y)=><>
        <Curve points={study.samples.map(([a,p])=>[a,p.area])} x={x} y={y} stroke={ink.exact}/>
        <circle cx={x(angle)} cy={y(selected.area)} r="5" fill={ink.model}/>
      </>}
    </Plot>
    <Legend items={[[ 'Wet area',ink.exact],['Selected heel',ink.model,'dot']]}/>
  </PlotStage>;
  if (mode !== 'offshore') return null;
  const widths = Array.from({length:31},(_,i)=>2+i/10).map(beam=>{
    const hull={...settings,beam};
    const loading=pontoonLoading(hull);
    return loading.status==='floating' ? [beam,loading.gm,heeledPontoon(hull,angle,loading).rightingArm] : null;
  }).filter(Boolean);
  return <PlotStage formula="Widen the waterplane" status={fixed(settings.beam,1)+' m beam'}>
    <Plot label="Initial height and selected arm as beam increases with the current load" xLabel="Beam (m)" yLabel="Height or arm (m)"
      xDomain={[2,5]} xTicks={[2,3,4,5]} yDomain={[-3,8]} yTicks={[-3,0,3,6,8]}>
      {(x,y)=><>
        <Curve points={widths.map(([b,gm])=>[b,gm])} x={x} y={y} stroke={ink.exact}/>
        <Curve points={widths.map(([b,,arm])=>[b,arm])} x={x} y={y} stroke={ink.model} dash="6 4"/>
        <circle cx={x(settings.beam)} cy={y(study.loading.gm)} r="4" fill={ink.exact}/>
        <circle cx={x(settings.beam)} cy={y(selected.rightingArm)} r="4" fill={ink.model}/>
      </>}
    </Plot>
    <Legend items={[[ 'Initial GM',ink.exact],['Arm at '+degrees(angle),ink.model,'dashed']]}/>
  </PlotStage>;
}

function StabilityResults({ mode, study, settings, angle, controls, sweep, onReset }) {
  const { loading, deckAngle, bilgeAngle, wall, samples } = study;
  const selected = heeledPontoon(settings, angle, loading);
  if (!selected) return <>
    {controls}
    <Metrics items={[
      ['Target displacement volume', fixed(loading.targetVolume, 3) + ' m³'],
      ['Surface float', loading.status === 'immersed' ? 'Zero reserve at full immersion' : 'Insufficient sealed volume'],
    ]} />
    <Takeaway>{loading.reserve < 0 ? "The required volume exceeds the whole box." : "The deck just meets the water. There is no dry side left."}</Takeaway>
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
      <PlotStage formula={mode === 'geometry' ? 'Wet area · '+fixed(selected.area)+' m²' : 'GZ · gap between force lines'} status={wet ? 'DECK EDGE WET' : 'DECK EDGE CLEAR'} tone={wet ? 'signal' : 'success'}>
        <Section settings={settings} point={selected} angle={angle} loading={loading} />
        <div className="hydro-stage-foot">
          <PlaybackBar playing={sweep.playing} onTogglePlay={sweep.toggle} onReset={onReset}
            readout={'Sweep heel from −90° to +90° · now ' + degrees(angle)} />
        </div>
      </PlotStage>
      <PlotStage formula={mode === 'review' ? 'Righting moment at each heel' : 'Righting arm at each heel'} status={mode === 'review' ? fixed(selected.rightingMoment/1000,2)+' kN·m at '+degrees(angle) : 'GZ ' + fixed(selected.rightingArm, 3) + ' m'}
        tone={selected.rightingArm * angle < 0 ? 'danger' : 'primary'}>
        <StabilityCurve mode={mode} study={study} selected={selected} angle={angle} />
      </PlotStage>
    </div>
    <WaterplaneComparison mode={mode} settings={settings} study={study} selected={selected} angle={angle}/>
    {controls}
    <p className="lab-caption">The dashed box marks the original package. The sine guide uses the initial geometry and extends to 40° each way for comparison. The straight-side check ends at the first corner crossing.</p>
    <Metrics items={[
      ['Initial metacentric height', fixed(loading.gm) + ' m'],
      ['Sealed righting arm', fixed(selected.rightingArm, 5) + ' m'],
      ['Righting moment', fixed(selected.rightingMoment / 1000, 2) + ' kN·m'],
      ['First deck-edge contact', fixed(deckAngle, 2) + '°'],
      ['Geometry at selected heel', contact],
    ]} />
    <Takeaway>{mode === 'geometry' ? 'The outline changes with heel. The weight still needs '+fixed(loading.targetVolume)+' m³, so the wet area stays at '+fixed(selected.area)+' m² along this 6 m hull. ' :
      mode === 'curves' ? 'At this angle the guide gives '+fixed(selected.initialArm)+' m and the wet outline gives '+fixed(selected.rightingArm)+' m. ' :
      mode === 'offshore' ? 'A beam of '+fixed(settings.beam,1)+' m gives '+fixed(6*settings.beam,1)+' m² of upright waterplane. The package puts G at '+fixed(loading.gravityPoint.z)+' m above the keel. '+(settings.payloadHeight<1.55 ? 'Lowering the package increases initial GM for this beam. ' : settings.beam>3 ? 'The broader waterplane increases its second moment and reduces draft. ' : '') :
      mode === 'review' ? 'The starting moment here is '+fixed(heeledPontoon(loadingDefaults,angle).rightingMoment/1000,2)+' kN·m. The present load displaces '+fixed(loading.targetVolume)+' m³. ' :
      'Moving the package at fixed mass and heel moves the weight line while the buoyancy line stays put. '}
      {Math.abs(selected.rightingArm) < 1e-8 ? 'The vertical force lines coincide. The two forces exert no net turning moment at this angle.' :
      angle === 0 ? 'The weight is off centre. Even at zero heel there is a turning moment.' :
      selected.rightingArm * angle > 0 ? 'Buoyancy and weight tend to reduce this tilt.' : 'Buoyancy and weight tend to increase this tilt.'}
      {loading.gravityPoint.x !== 0 && ' With the load off centre the hull cannot balance at level.'}
      {settings.transverse === 1.5 && settings.payloadHeight === 1.55 && settings.beam === 3 && settings.hullDepth === 1.2 && settings.ballastMass === 0 && ' With damping, this box settles near 6.28° right down when released near level.'}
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

export default function StabilityLab({ initialAngle = 0, mode = 'arm' }) {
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
    <StabilityResults mode={mode} study={study} settings={settings} angle={angle} controls={controls} sweep={sweep}
      onReset={() => { sweep.stop(); setAngle(-90); }} />
  </HydroLab>;
}
