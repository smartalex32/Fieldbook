import { GravityCallout, Package, UprightSection } from './LoadSections.jsx';
import React, { useState } from 'react';
import { denserWater, freshwater, floodedPontoon, loadingDefaults, pontoonLoading } from './models.js';
import {
  Legend, Controls, Curve, ExactValues, fixed, HydroLab, ink, Label, Limits, Metrics, Plot, PlotStage, Scope, Schematic, Select, Slider, Takeaway, unit,
} from './views.jsx';

const waterOptions = [[freshwater, 'Fresh · 1,000 kg/m³'], [denserWater, 'Denser · 1,025 kg/m³']];
const tanks = [['fixed', 'Fixed ballast'], ['slack', 'One slack tank'], ['split', 'Two half-width tanks']];

function Profile({ settings, result, hullDepth, draft, intactDraft, bowDraft, sternDraft, floodedLength = 0, showEstimate = true }) {
  // Fixed hull reference. Vertical scale is enlarged so small draft changes remain visible.
  const height = depth => 160 - depth * (settings ? 54 : 80);
  const deck = height(hullDepth);
  const left = height(Math.min(sternDraft ?? draft ?? hullDepth, hullDepth));
  const right = height(Math.min(bowDraft ?? draft ?? hullDepth, hullDepth));
  const comparison = height(intactDraft ?? draft ?? hullDepth);
  const floodedWidth = floodedLength * 42;
  const prior = settings && pontoonLoading({ ...settings, payloadHeight: loadingDefaults.payloadHeight, longitudinal: 0 });
  return <Schematic label="Longitudinal pontoon profile, stern left and bow right, with model and reference waterlines">
    <rect x="44" y={deck} width="252" height={160 - deck} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
    {floodedWidth > 0 && <>
      <rect x={170 - floodedWidth / 2} y={deck} width={floodedWidth} height={160 - deck}
        fill={ink.flood} fillOpacity=".17" stroke={ink.flood} strokeDasharray="3 3" />
      <path d={'M170 30V'+(deck+7)} stroke={ink.flood}/>
      <Label x="170" y="22" textAnchor="middle">Flooded space</Label>
    </>}
    <polygon points={'44,' + left + ' 296,' + right + ' 296,160 44,160'} fill={ink.water} fillOpacity=".15" />
    <line x1="20" y1={comparison} x2="320" y2={comparison} stroke={ink.water} strokeWidth="2" />
    {showEstimate && <line x1="44" y1={left} x2="296" y2={right} stroke={ink.model} strokeWidth="2" strokeDasharray="6 4" />}
    {settings && <>
      <Package x={170+42*settings.longitudinal} y={height(settings.payloadHeight)} height={settings.payloadHeight}
        startX={170} startY={height(1.55)}/>
      <circle cx="170" cy={height(prior.gravityPoint.z)} r="7" stroke={ink.hull} strokeDasharray="3 2" fill="none"/>
      <circle cx={170+42*result.gravityPoint.y} cy={height(result.gravityPoint.z)} r="4" fill={ink.model}/>
      <GravityCallout x={170+42*result.gravityPoint.y} y={height(result.gravityPoint.z)}/>
    </>}
    <Label x="44" y="184">Stern</Label>
    <Label x="296" y="184" textAnchor="end">Bow</Label>
    <Label x="170" y="207" textAnchor="middle">Vertical scale enlarged</Label>
  </Schematic>;
}

const metres = unit('m', 3);

function tiltReason(result, trim) {
  const limits = trim ? result.trimLimits : result.listLimits;
  const axis = trim ? 'Trim' : 'List';
  if (limits.stiffness) return axis + ' needs positive initial stiffness. It is ' + limits.stiffness + '.';
  const positive = (trim ? result.gravityPoint.y : result.gravityPoint.x) >= 0;
  const sides = trim ? ['bow','stern'] : ['right side','left side'];
  const down = sides[positive ? 0 : 1];
  const up = sides[positive ? 1 : 0];
  const reasons = [];
  if (limits.deck) reasons.push('The ' + down + ' would need to sink ' + fixed(limits.shift,2) +
    ' m but only ' + fixed(result.freeboard,2) + ' m is dry. The deck reaches water before balance.');
  if (limits.emerges) reasons.push('The ' + up + ' would lift clear of the water.');
  if (limits.steep) reasons.push(axis + ' exceeds the 10° teaching limit.');
  return reasons.join(' ') || (limits.shift ? 'The ' + down + ' sinks by ' + fixed(limits.shift,3) + ' m.' :
    (trim ? 'Both ends draw equally.' : 'The load is centred across the beam.'));
}

function notice(mode, result, settings) {
  if (mode === 'trim') return tiltReason(result,true)+' '+tiltReason(result,false);
  if (mode === 'weights') return 'The package carries one fifteenth of the mass. G moves one fifteenth as far along each axis. Its sideways offset is ' + fixed(result.gravityPoint.x) + ' m, with right positive.';
  if (mode === 'metacentre') return Math.abs(result.gm)<1e-10 ? 'G and M coincide. The initial restoring slope is zero.' :
    result.gm>0 ? 'G is below M. A small tilt produces a restoring moment.' : 'G is above M. A small tilt grows instead of returning.';
  if (mode === 'ballast') return settings.tank === 'fixed' ?
    (settings.ballastMass<1000 ? 'Only fixed ballast is available below 1,000 kg.' : 'Fixed ballast stays put. There is no reduction in stiffness.') :
    'The real G stays put. Liquid moving towards the low side reduces GM by ' + fixed(result.freeSurfaceCorrection,4) + ' m.' +
    (settings.tank === 'split' ? ' The divider cuts the correction to a quarter.' : ' The liquid can move across the full 2 m width.');
  return 'The load needs ' + fixed(result.targetVolume) + ' m³ of displacement. The remaining dry volume is ' + fixed(result.reserve) + ' m³.';
}
const tiltDegrees = value => fixed(value, 2) + '°';
const localEstimate = (value, format) => value === null ? 'Outside local estimate' : format(value);
const syntheticLever = 'The package height reaches an exaggerated 16.05 m so the 600 kg package can take the baseline through zero initial stiffness without changing displacement.';

function FloodingView() {
  const [density, setDensity] = useState(freshwater);
  const [hullDepth, setDepth] = useState(1.2);
  const [floodedLength, setLength] = useState(1.5);
  const [permeability, setPermeability] = useState(0.95);
  const result = floodedPontoon({ density, hullDepth, floodedLength, permeability });
  const floating = result.status === 'floating';
  const lengths = Array.from({ length: 41 }, (_, i) => i * 0.15);
  const sweep = lengths.map(length => [length, floodedPontoon({ density, hullDepth, floodedLength: length, permeability })])
    .filter(([, run]) => run.status === 'floating').map(([length, run]) => [length, run.draft]);
  return <HydroLab>
    <Scope><strong>Synthetic inputs.</strong> A level 9,000 kg rectangular pontoon with one full-width, centred compartment in free communication with still water. Use the result as a lost-buoyancy illustration.</Scope>
    <div className="hydro-visuals">
      <PlotStage formula="Draft after flooding" status={floating ? 'FREEBOARD ' + fixed(result.freeboard, 2) + ' m' : 'DECK LIMIT'} tone={floating ? 'primary' : 'danger'}>
        <Profile showEstimate={floating} hullDepth={hullDepth} draft={result.draft} intactDraft={result.intactDraft} floodedLength={permeability > 0 ? floodedLength : 0} />
      </PlotStage>
      <PlotStage formula="sinkage grows with lost waterplane" status={'INTACT DRAFT ' + fixed(result.intactDraft, 2) + ' m'}>
        <Plot label="Flooded draft versus flooded length with the deck height as the limit" xLabel="Flooded length (m)" yLabel="Draft (m)"
          xDomain={[0, 6]} yDomain={[0, 1.6]} xTicks={[0, 1, 2, 3, 4, 5, 6]} compactXTicks={[0, 2, 4, 6]} yTicks={[0, 0.4, 0.8, 1.2, 1.6]}>
          {(x, y, top, bottom) => <>
            <Curve points={[[0, hullDepth], [6, hullDepth]]} x={x} y={y} stroke={ink.limit} dash="8 3 2 3" />
            <Curve points={[[0, result.intactDraft], [6, result.intactDraft]]} x={x} y={y} stroke={ink.water} />
            <Curve points={sweep} x={x} y={y} stroke={ink.model} dash="6 4" width={2.4} />
            <line x1={x(floodedLength)} x2={x(floodedLength)} y1={top} y2={bottom} stroke={ink.text} strokeOpacity="0.45" strokeDasharray="4 3" />
            {floating && <circle cx={x(floodedLength)} cy={y(result.draft)} r="5" fill={ink.model} stroke="var(--plot)" strokeWidth="2" />}
          </>}
        </Plot>
        <Legend items={[['Intact',ink.water],['Flooded',ink.model,'dashed'],['Deck',ink.limit,'dashdot']]}/>
      </PlotStage>
    </div>
    <Controls>
      <Select name="Ambient liquid" value={density} onChange={value => setDensity(Number(value))} options={waterOptions} />
      <Slider name="Flooded length" value={floodedLength} onChange={setLength} min={0} max={6} step={0.15} format={unit('m')} />
      <Slider name="Hull depth" value={hullDepth} onChange={setDepth} min={0.75} max={1.5} step={0.05} format={unit('m')} />
      <Slider name="Compartment permeability" value={permeability} onChange={setPermeability} min={0} max={1} step={0.05} format={value => Math.round(value * 100) + '%'} />
    </Controls>
    <Metrics items={[
      ['Intact draft', metres(result.intactDraft)],
      ['Flooded draft', floating ? metres(result.draft) : 'Deck limit reached'],
      ['Freeboard', floating ? metres(result.freeboard) : 'No below-deck balance'],
      ['Effective buoyant waterplane', fixed(result.effectiveArea, 3) + ' m²'],
    ]} />
    <Takeaway>{!floating ? 'Too little waterplane remains to balance the load below deck.' :
      !floodedLength || !permeability ? 'No space is open to the water. Both draft lines coincide.' :
      'The remaining ' + fixed(result.effectiveArea) + ' m² supports the load. Counting the same floodwater as ' +
      fixed((18-result.effectiveArea)*result.draft*density,0) + ' kg aboard on the full 18 m² gives the same draft.'}</Takeaway>
    <Limits>The compartment is symmetric, so this example uses parallel sinkage with no heel or trim. A reach to the deck ends this below-deck model. Real ingress, closures and progressive flooding require vessel-specific analysis.</Limits>
    <ExactValues title="Inspect flooding and sinkage values" columns={['Quantity', 'Value']} rows={[
      ['Intact draft (m)', fixed(result.intactDraft, 4)],
      ...(floating ? [['Flooded draft (m)', fixed(result.draft, 4)], ['Increase in draft (m)', fixed(result.draft - result.intactDraft, 4)]] : []),
      ['Volume lost at intact draft (m³)', fixed(result.lostAtIntactDraft, 4)],
      ['Effective waterplane (m²)', fixed(result.effectiveArea, 4)],
    ]} />
  </HydroLab>;
}

const range = (start, end, count) => Array.from({ length: count + 1 }, (_, i) => start + (end - start) * i / count);
const runs = (settings, key, values) => values.map(value => [value, pontoonLoading({ ...settings, [key]: value })]);
const afloat = rows => rows.filter(([, run]) => run.status === 'floating');

/** A sweep of the control this lesson is about, drawn from the same model as the section. */
function LoadChart({ mode, settings, result }) {
  const { hullDepth, payloadHeight, longitudinal, ballastMass } = settings;
  const cursor = (x, top, bottom, value) => <line x1={x(value)} x2={x(value)} y1={top} y2={bottom}
    stroke={ink.text} strokeOpacity="0.45" strokeDasharray="4 3" />;
  const dot = (cx, cy) => <circle cx={cx} cy={cy} r="5" fill={ink.model} stroke="var(--plot)" strokeWidth="2" />;
  const floating = result.status === 'floating';
  if (mode === 'weights' || mode === 'metacentre') {
    const sweep = afloat(runs(settings, 'payloadHeight', range(0.05, 16.05, 64)));
    const pick = run => mode === 'weights' ? run.gravityPoint.z : run.effectiveGM;
    const values = sweep.map(([, run]) => pick(run));
    const lo = Math.floor(Math.min(0, ...values) * 2) / 2;
    const hi = Math.ceil(Math.max(1, ...values) * 2) / 2;
    return <PlotStage formula={mode === 'weights' ? 'Height of G' : 'Height of M above G'}
      status={floating ? (mode === 'weights' ? 'G height ' : 'GM ') + fixed(pick(result), 3) + ' m' : 'NO BALANCE'}
      tone={mode === 'metacentre' && floating && result.effectiveGM < 0 ? 'danger' : 'primary'}>
      <Plot label={mode === 'weights' ? 'Combined centre of gravity height versus package height' : 'Initial stiffness versus package height with the zero line'}
        xLabel="Package height above keel (m)" yLabel={mode === 'weights' ? 'Gravity above keel (m)' : 'Initial GM (m)'}
        xDomain={[0, 16.05]} yDomain={[lo, hi]} xTicks={[0, 4, 8, 12, 16]} yTicks={range(lo, hi, Math.round((hi - lo) * 2)).map(value => Number(value.toFixed(2)))}>
        {(x, y, top, bottom) => <>
          {mode === 'metacentre' && <Curve points={[[0, 0], [16.05, 0]]} x={x} y={y} stroke={ink.limit} dash="8 3 2 3" />}
          <Curve points={sweep.map(([value, run]) => [value, pick(run)])} x={x} y={y} stroke={ink.model} dash="6 4" width={2.4} />
          {cursor(x, top, bottom, payloadHeight)}
          {floating && dot(x(payloadHeight), y(pick(result)))}
        </>}
      </Plot>
      <Legend items={[[mode === 'weights' ? 'G height' : 'Initial GM',ink.model,'dashed'],['Selected',ink.model,'dot'],
        ...(mode === 'metacentre' ? [['Zero',ink.limit,'dashdot']] : [])]}/>
    </PlotStage>;
  }
  if (mode === 'trim') {
    const sweep = runs(settings, 'longitudinal', range(-3, 3, 48)).filter(([, run]) => run.status === 'floating' && run.bowDraft !== null);
    const deck = Math.max(1.6, hullDepth);
    return <PlotStage formula="Near-level trim" status={floating && result.trimAngle !== null ? 'TRIM ' + fixed(result.trimAngle, 2) + '°' : 'OUTSIDE ESTIMATE'}
      tone={floating && result.trimAngle !== null ? 'primary' : 'signal'}>
      <Plot label="Estimated bow and stern drafts versus package position along the hull" xLabel="Package towards bow (m)" yLabel="End draft (m)"
        xDomain={[-3, 3]} yDomain={[0, deck]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} compactXTicks={[-3, 0, 3]} yTicks={[0, 0.4, 0.8, 1.2, 1.6]}>
        {(x, y, top, bottom) => <>
          <Curve points={[[-3, hullDepth], [3, hullDepth]]} x={x} y={y} stroke={ink.limit} dash="8 3 2 3" />
          <Curve points={sweep.map(([value, run]) => [value, run.bowDraft])} x={x} y={y} stroke={ink.model} width={2.4} />
          <Curve points={sweep.map(([value, run]) => [value, run.sternDraft])} x={x} y={y} stroke={ink.water} dash="6 4" width={2.4} />
          {cursor(x, top, bottom, longitudinal)}
        </>}
      </Plot>
      <Legend items={[['Bow',ink.model],['Stern',ink.water,'dashed'],['Deck',ink.limit,'dashdot']]}/>
    </PlotStage>;
  }
  const masses = range(0, 9000, 180);
  if (mode === 'ballast') {
    const arrangements = [['fixed', ink.model, undefined], ['slack', ink.flood, '6 4'], ['split', ink.pressure, '2 3']];
    const curves = arrangements.map(([tank, stroke, dash]) =>
      [tank, stroke, dash, afloat(runs({ ...settings, tank }, 'ballastMass', masses.filter(m => tank === 'fixed' || m >= 1000))).map(([mass, run]) => [mass, run.effectiveGM])]);
    return <PlotStage formula="Height after liquid correction" status={floating ? 'Effective GM ' + fixed(result.effectiveGM, 3) + ' m' : 'NO BALANCE'}>
      <Plot label="Effective initial stiffness versus ballast mass for fixed, slack and split tanks" xLabel="Ballast mass (kg)" yLabel="Effective GM (m)"
        xDomain={[0, 9000]} yDomain={[0, 1.5]} xTicks={[0, 3000, 6000, 9000]} yTicks={[0, 0.5, 1, 1.5]}>
        {(x, y, top, bottom) => <>
          {curves.map(([tank, stroke, dash, points]) => <Curve key={tank} points={points} x={x} y={y} stroke={stroke} dash={dash} width={2.4} />)}
          {cursor(x, top, bottom, ballastMass)}
          {floating && dot(x(ballastMass), y(result.effectiveGM))}
        </>}
      </Plot>
      <Legend items={[['Fixed',ink.model],['One tank',ink.flood,'dashed'],['Split tank',ink.pressure,'dotted']]}/>
    </PlotStage>;
  }
  const sweep = afloat(runs(settings, 'ballastMass', masses));
  const deck = Math.max(1.6, hullDepth);
  return <PlotStage formula="Draft from mass and density" status={floating ? 'FREEBOARD ' + fixed(result.freeboard, 2) + ' m' : 'NO FREEBOARD'} tone={floating ? 'primary' : 'danger'}>
    <Plot label="Upright draft versus ballast mass with the deck height as the limit" xLabel="Ballast mass (kg)" yLabel="Upright draft (m)"
      xDomain={[0, 9000]} yDomain={[0, deck]} xTicks={[0, 3000, 6000, 9000]} yTicks={[0, 0.4, 0.8, 1.2, 1.6]}>
      {(x, y, top, bottom) => <>
        <Curve points={[[0, hullDepth], [9000, hullDepth]]} x={x} y={y} stroke={ink.limit} dash="8 3 2 3" />
        <Curve points={sweep.map(([mass, run]) => [mass, run.draft])} x={x} y={y} stroke={ink.model} dash="6 4" width={2.4} />
        {cursor(x, top, bottom, ballastMass)}
        {floating && dot(x(ballastMass), y(result.draft))}
      </>}
    </Plot>
    <Legend items={[['Draft',ink.model,'dashed'],['Deck',ink.limit,'dashdot']]}/>
  </PlotStage>;
}

function LoadView({ mode, initialBallast }) {
  const [settings, setSettings] = useState(() => ({ ...loadingDefaults, ballastMass: initialBallast }));
  const { density, hullDepth, payloadHeight, transverse, longitudinal, ballastMass, tank } = settings;
  const change = key => value => setSettings(current => ({
    ...current, [key]: value, ...(key === 'ballastMass' && value < 1000 && { tank: 'fixed' }),
  }));
  const result = pontoonLoading(settings);
  const floating = result.status === 'floating';
  const draft = mode === 'draft';
  const weights = mode === 'weights';
  const metacentre = mode === 'metacentre';
  const trim = mode === 'trim';
  const ballast = mode === 'ballast';
  const showMetacentre = metacentre || ballast;
  const stabilityStatus = !floating ? (result.status === 'overloaded' ? 'No surface balance' : 'Zero reserve') :
    Math.abs(result.effectiveGM) < 1e-10 ? 'Zero initial stiffness' :
      result.effectiveGM > 0 ? 'Positive initial stiffness' : 'Negative initial stiffness';
  return <HydroLab>
    <Scope><strong>Synthetic inputs.</strong> A 6 m × 3 m box in still water with a 600 kg package.
      {weights && ' Move the package sideways or change its height to see how the combined centre of gravity moves.'}
      {trim && ' Move the package fore and aft or sideways to compare separate estimates near level.'}
      {ballast && ' Compare fixed ballast with the same mass carried partly as water in slack tanks.'}
    </Scope>
    <div className="hydro-visuals">
      <PlotStage formula={trim ? 'Side and end views' : ballast && floating ? 'Ballast · effective GM' : 'K keel · B buoyancy · G gravity'}
        status={floating ? 'DRAFT ' + fixed(result.draft, 3) + ' m' : result.status === 'immersed' ? 'ZERO RESERVE' : 'OVERLOADED'} tone={floating ? 'primary' : 'danger'}>
        {trim && <Profile result={result} settings={settings} hullDepth={hullDepth} draft={result.draft} bowDraft={result.bowDraft} sternDraft={result.sternDraft}
          showEstimate={floating && result.trimAngle !== null} />}
        <UprightSection result={result} settings={settings} mode={mode}/>
        {(trim || weights || metacentre) && <p className="hydro-key">Dashed box and ring mark the starting package and G. Double chevrons mean the package is above the frame.</p>}
      </PlotStage>
      <LoadChart mode={mode} settings={settings} result={result} />
    </div>
    <Controls>
      <Select name="Ambient liquid" value={density} onChange={value => change('density')(Number(value))} options={waterOptions} />
      {(weights || metacentre || trim) &&
        <Slider name="Package height above keel" value={payloadHeight} onChange={change('payloadHeight')} min={0.05} max={16.05} step={0.05} format={unit('m')} />}
      {(weights || trim) && <Slider name="Package sideways" value={transverse} onChange={change('transverse')} min={-1.5} max={1.5} step={0.05} format={unit('m')} />}
      {trim && <Slider name="Package towards bow" value={longitudinal} onChange={change('longitudinal')} min={-3} max={3} step={0.05} format={unit('m')} />}
      {(draft || trim || ballast) && <>
        <Slider name="Hull depth" value={hullDepth} onChange={change('hullDepth')} min={0.75} max={1.5} step={0.05} format={unit('m')} />
        <Slider name="Ballast mass" value={ballastMass} onChange={change('ballastMass')} min={0} max={9000} step={50} format={unit('kg', 0)} />
      </>}
      {ballast && ballastMass >= 1000 && <Select name="Ballast arrangement" value={tank} onChange={change('tank')} options={tanks} />}
    </Controls>
    <Metrics items={[
      ['Displacement mass', fixed(result.mass, 0) + ' kg'],
      ['Upright draft', floating ? metres(result.draft) : 'No partly emerged state'],
      ...(draft ? [
        ['Upright freeboard', floating ? metres(result.freeboard) : 'No freeboard'],
        ['Reserve enclosed volume', fixed(Math.max(result.reserve, 0), 3) + ' m³'],
      ] : []),
      ...(weights || showMetacentre ? [['Centre of gravity above keel', metres(result.gravityPoint.z)]] : []),
      ...(weights ? [['Centre of gravity offset (right positive)', metres(result.gravityPoint.x)]] : []),
      ...(showMetacentre ? [['Initial response', stabilityStatus]] : []),
      ...(showMetacentre && floating ? [
        [ballast ? 'Effective metacentric height' : 'Initial metacentric height', metres(result.effectiveGM)],
      ] : []),
      ...(trim && floating ? [
        ['Estimated list (right down positive)', localEstimate(result.list, tiltDegrees)],
        ['Estimated trim angle (bow down positive)', localEstimate(result.trimAngle, tiltDegrees)],
        ['Estimated bow draft', localEstimate(result.bowDraft, metres)],
        ['Estimated stern draft', localEstimate(result.sternDraft, metres)],
      ] : []),
    ]} />
    <Takeaway>{result.status === 'overloaded' ? 'The whole sealed box displaces too little water to carry this mass. The deck line marks full immersion, with no equilibrium at the surface.' :
      result.status === 'immersed' ? 'The water just reaches the deck. Weight and buoyancy balance at full immersion with no dry volume left.' : notice(mode,result,settings)}</Takeaway>
    <Limits>
      {trim ? 'The solid line gives the upright draft. The dashed line shows trim in the side view and list in the end view. The waterline must meet both ends or both sides between keel and deck. We check each tilt separately and stop at contact, above 10° or if stiffness is zero or negative.' :
        'K marks the keel, B the centre of buoyancy and G the centre of gravity. The diagram holds the hull upright.'}
      {showMetacentre && ' M marks the initial metacentre when it fits in the diagram.'}
      {weights && ' The 16.05 m maximum package height exaggerates the lever so the change in the combined height is easier to see.'}
      {(metacentre || trim) && ' ' + syntheticLever}
      {ballast && ' The square marks the height used to calculate stiffness. It sits behind the G dot for fixed ballast. The slack comparison uses 1,000 kg of ballast as water with a 2 m × 2 m surface and the same upright centre as fixed ballast. More ballast is fixed. The correction applies near upright while the liquid surface is clear of the tank top and bottom.'}
    </Limits>
    <ExactValues title={weights || draft ? 'Inspect the mass and draft ledger' : 'Inspect the mass and stability ledger'}
      columns={['Quantity', 'Value']} rows={[
        ['Target displaced volume (m³)', fixed(result.targetVolume, 4)],
        ...(weights || trim ? [['Centre of gravity right of centreline (m)', fixed(result.gravityPoint.x, 4)]] : []),
        ...(trim ? [['Centre of gravity towards bow (m)', fixed(result.gravityPoint.y, 4)]] : []),
        ['Centre of gravity above keel (m)', fixed(result.gravityPoint.z, 4)],
        ...(floating ? [
          ['Upright draft (m)', fixed(result.draft, 4)],
          ['Upright freeboard (m)', fixed(result.freeboard, 4)],
          ['Reserve enclosed volume (m³)', fixed(result.reserve, 4)],
          ['Buoyancy centre above keel (m)', fixed(result.kb, 4)],
        ] : []),
        ...(floating && showMetacentre ? [
          ['Transverse waterplane moment (m⁴)', fixed(result.transverseMoment, 4)],
          ['Metacentric radius (m)', fixed(result.bm, 4)],
          ['Fixed-load metacentric height (m)', fixed(result.gm, 4)],
        ] : []),
        ...(floating && trim ? [
          ['Longitudinal waterplane moment (m⁴)', fixed(result.longitudinalMoment, 4)],
          ['Longitudinal metacentric height (m)', fixed(result.longitudinalGM, 4)],
        ] : []),
        ...(floating && ballast ? [
          ['Free-surface correction (m)', fixed(result.freeSurfaceCorrection, 4)],
          ['Effective transverse metacentric height (m)', fixed(result.effectiveGM, 4)],
          ['Effective longitudinal metacentric height (m)', fixed(result.effectiveLongitudinalGM, 4)],
        ] : []),
      ]} />
  </HydroLab>;
}

export default function LoadingLab({ mode = 'draft', initialBallast = 0 }) {
  return mode === 'flooding' ? <FloodingView /> : <LoadView mode={mode} initialBallast={initialBallast} />;
}
