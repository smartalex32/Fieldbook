import React, { useState } from 'react';
import { denserWater, freshwater, floodedPontoon, loadingDefaults, pontoonLoading } from './models.js';
import { ExactValues, fixed, ink, Label, Limits, Metrics, Scope, Schematic, Select, Slider, unit } from './views.jsx';

const waterOptions = [[freshwater, 'Fresh water · 1,000 kg/m³'], [denserWater, 'Denser water · 1,025 kg/m³']];
const tanks = [['fixed', 'Fixed ballast'], ['slack', 'One broad slack tank'], ['split', 'Two isolated half-width tanks']];

function Profile({ hullDepth, draft, intactDraft, bowDraft, sternDraft, floodedLength = 0 }) {
  // Fixed hull reference. Vertical scale is enlarged so small draft changes remain visible.
  const height = depth => 160 - depth * 80;
  const deck = height(hullDepth);
  const left = height(Math.min(sternDraft ?? draft ?? hullDepth, hullDepth));
  const right = height(Math.min(bowDraft ?? draft ?? hullDepth, hullDepth));
  const comparison = height(intactDraft ?? draft ?? hullDepth);
  const floodedWidth = floodedLength * 42;
  return <Schematic label="Longitudinal pontoon profile, stern left and bow right, with model and reference waterlines">
    <rect x="44" y={deck} width="252" height={160 - deck} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
    {floodedWidth > 0 && <>
      <rect x={170 - floodedWidth / 2} y={deck} width={floodedWidth} height={160 - deck}
        fill={ink.flood} fillOpacity=".17" stroke={ink.flood} strokeDasharray="3 3" />
      <Label x="170" y="148" textAnchor="middle">Flooded space</Label>
    </>}
    <polygon points={'44,' + left + ' 296,' + right + ' 296,160 44,160'} fill={ink.water} fillOpacity=".15" />
    <line x1="20" y1={comparison} x2="320" y2={comparison} stroke={ink.water} strokeWidth="2" />
    <line x1="44" y1={left} x2="296" y2={right} stroke={ink.model} strokeWidth="2" strokeDasharray="6 4" />
    <Label x="44" y="184">Stern</Label>
    <Label x="296" y="184" textAnchor="end">Bow</Label>
    <Label x="170" y="207" textAnchor="middle">Vertical scale enlarged</Label>
  </Schematic>;
}

function UprightSection({ result, hullDepth, beam, tank }) {
  const scale = 54;
  const bottom = 166;
  const left = 170 - beam * scale / 2;
  const width = beam * scale;
  const upright = result.status === 'floating';
  const deck = bottom - hullDepth * scale;
  const water = bottom - (upright ? result.draft : hullDepth) * scale;
  const gX = 170 + result.gravityPoint.x * scale;
  const gY = bottom - result.gravityPoint.z * scale;
  const mY = upright ? bottom - (result.kb + result.bm) * scale : null;
  const hasTank = upright && tank !== 'fixed' && result.freeSurfaceCorrection > 0;
  return <Schematic label="Upright pontoon section with keel, gravity, buoyancy and metacentre markers">
    <rect x={left} y={deck} width={width} height={bottom - deck} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
    <rect x={left} y={water} width={width} height={bottom - water} fill={ink.water} fillOpacity=".17" />
    <line x1="18" y1={water} x2="322" y2={water} stroke={ink.water} strokeWidth="2" />
    {hasTank && <path d={'M116 158V141H224V158' + (tank === 'split' ? 'M170 141V158' : '')}
      fill="none" stroke={ink.pressure} strokeWidth="2" strokeDasharray="4 3" />}
    <line x1="170" x2="170" y1="19" y2={bottom} stroke={ink.hull} strokeDasharray="2 4" />
    {upright && <>
      <circle cx="170" cy={bottom - result.kb * scale} r="4" fill={ink.water} />
      <Label x="153" y={bottom - result.kb * scale + 4}>B</Label>
      {mY >= 15 && <>
        <path d={'M165 ' + mY + 'h10m-5 -5v10'} stroke={ink.exact} strokeWidth="2" />
        <Label x="183" y={mY + 4}>M</Label>
      </>}
    </>}
    <rect x={gX - 4} y={gY - 4} width="8" height="8" transform={'rotate(45 ' + gX + ' ' + gY + ')'} fill={ink.model} />
    <Label x={gX + 12} y={gY + 4}>G</Label>
    <Label x="175" y="185">K</Label>
    <Label x="18" y="207">Upright geometry</Label>
  </Schematic>;
}

const metres = unit('m', 3);
const draftLabel = draft => draft === null ? 'Outside local estimate' : metres(draft);

function FloodingView() {
  const [density, setDensity] = useState(freshwater);
  const [hullDepth, setDepth] = useState(1.2);
  const [floodedLength, setLength] = useState(1.5);
  const [permeability, setPermeability] = useState(0.95);
  const result = floodedPontoon({ density, hullDepth, floodedLength, permeability });
  const floating = result.status === 'floating';
  return <div className="extra-lab hydro-lab">
    <Scope><strong>Synthetic inputs.</strong> A level 9,000 kg rectangular pontoon with one full-width, centred compartment in free communication with still water. Use the result as a lost-buoyancy illustration.</Scope>
    <div className="lab-controls">
      <Select name="Ambient liquid" value={density} onChange={value => setDensity(Number(value))} options={waterOptions} />
      <Slider name="Flooded length" value={floodedLength} onChange={setLength} min={0} max={6} step={0.15} format={unit('m')} />
      <Slider name="Hull depth" value={hullDepth} onChange={setDepth} min={0.75} max={1.5} step={0.05} format={unit('m')} />
      <Slider name="Compartment permeability" value={permeability} onChange={setPermeability} min={0} max={1} step={0.05} format={value => Math.round(value * 100) + '%'} />
    </div>
    <Profile hullDepth={hullDepth} draft={result.draft} intactDraft={result.intactDraft} floodedLength={permeability > 0 ? floodedLength : 0} />
    <Metrics items={[
      ['Intact draft', metres(result.intactDraft)],
      ['Flooded draft', floating ? metres(result.draft) : 'Deck limit reached'],
      ['Freeboard', floating ? metres(result.freeboard) : 'No below-deck balance'],
      ['Effective buoyant waterplane', fixed(result.effectiveArea, 3) + ' m²'],
    ]} />
    <Limits>Solid line marks intact draft. The dashed line follows the flooded balance or stops at the deck. The compartment is symmetric, so this example uses parallel sinkage with no heel or trim. A reach to the deck ends this below-deck model. Real ingress, closures and progressive flooding require vessel-specific analysis.</Limits>
    <ExactValues title="Inspect flooding and sinkage values" columns={['Quantity', 'Value']} rows={[
      ['Intact draft (m)', fixed(result.intactDraft, 4)],
      ...(floating ? [['Flooded draft (m)', fixed(result.draft, 4)], ['Increase in draft (m)', fixed(result.draft - result.intactDraft, 4)]] : []),
      ['Volume lost at intact draft (m³)', fixed(result.lostAtIntactDraft, 4)],
      ['Effective waterplane (m²)', fixed(result.effectiveArea, 4)],
    ]} />
  </div>;
}

function LoadView({ mode, initialBallast }) {
  const [settings, setSettings] = useState(() => ({ ...loadingDefaults, ballastMass: initialBallast }));
  const { density, hullDepth, payloadHeight, transverse, longitudinal, ballastMass, tank } = settings;
  const change = key => value => setSettings(current => ({ ...current, [key]: value }));
  const result = pontoonLoading(settings);
  const floating = result.status === 'floating';
  const trim = mode === 'trim';
  const shifts = mode === 'weights' || trim;
  const stabilityStatus = !floating ? (result.status === 'overloaded' ? 'No surface balance' : 'Zero reserve') :
    Math.abs(result.effectiveGM) < 1e-10 ? 'Zero initial stiffness' :
      result.effectiveGM > 0 ? 'Positive initial stiffness' : 'Negative initial stiffness';
  return <div className="extra-lab hydro-lab">
    <Scope><strong>Synthetic inputs.</strong> A 6 m × 3 m box, its 600 kg movable package and a fixed or slack ballast comparison. The model estimates upright geometry and local restoring response.</Scope>
    <div className="lab-controls">
      <Select name="Ambient liquid" value={density} onChange={value => change('density')(Number(value))} options={waterOptions} />
      {shifts ? <>
        <Slider name="Package height above keel" value={payloadHeight} onChange={change('payloadHeight')} min={0.05} max={16.05} step={0.05} format={unit('m')} />
        <Slider name="Package sideways" value={transverse} onChange={change('transverse')} min={-1.5} max={1.5} step={0.05} format={unit('m')} />
        {trim && <Slider name="Package towards bow" value={longitudinal} onChange={change('longitudinal')} min={-3} max={3} step={0.05} format={unit('m')} />}
      </> : <>
        <Slider name="Hull depth" value={hullDepth} onChange={change('hullDepth')} min={0.75} max={1.5} step={0.05} format={unit('m')} />
        <Slider name="Ballast mass" value={ballastMass} onChange={change('ballastMass')} min={0} max={9000} step={50} format={unit('kg', 0)} />
        {mode === 'ballast' && ballastMass >= 1000 && <Select name="Ballast arrangement" value={tank} onChange={change('tank')} options={tanks} />}
      </>}
    </div>
    {trim ? <Profile hullDepth={hullDepth} draft={result.draft} bowDraft={result.bowDraft} sternDraft={result.sternDraft} /> :
      <UprightSection result={result} hullDepth={hullDepth} beam={settings.beam} tank={tank} />}
    <Metrics items={[
      ['Displacement mass', fixed(result.mass, 0) + ' kg'],
      ['Upright draft', floating ? metres(result.draft) : 'No partly emerged state'],
      ['Initial response', stabilityStatus],
      ...(floating ? [
        [trim ? 'Estimated bow draft' : 'Centre of gravity height', trim ? draftLabel(result.bowDraft) : metres(result.gravityPoint.z)],
        [trim ? 'Estimated stern draft' : 'Effective metacentric height', trim ? draftLabel(result.sternDraft) : metres(result.effectiveGM)],
      ] : []),
    ]} />
    <Limits>{trim ? 'Solid line is the mean draft, dashed line shows the trim estimate. Tilt estimates describe the small-angle model near level.' : 'K marks the keel, B buoyancy, G gravity and M the initial metacentre. The diagram shows the upright reference geometry.'} The slack comparison uses 1,000 kg of the ballast as water in a 2 m × 2 m surface at the same upright centre as fixed ballast. More ballast is fixed. The correction applies near upright while the liquid surface is clear of the tank top and bottom. The table reports angle estimates within 10° when initial stiffness is positive.</Limits>
    <ExactValues title="Inspect the mass and stability ledger" columns={['Quantity', 'Value']} rows={[
      ['Target displaced volume (m³)', fixed(result.targetVolume, 4)],
      ['Centre of gravity right of centreline (m)', fixed(result.gravityPoint.x, 4)],
      ['Centre of gravity towards bow (m)', fixed(result.gravityPoint.y, 4)],
      ['Centre of gravity above keel (m)', fixed(result.gravityPoint.z, 4)],
      ...(floating ? [
        ['Upright draft (m)', fixed(result.draft, 4)],
        ['Upright freeboard (m)', fixed(result.freeboard, 4)],
        ['Reserve enclosed volume (m³)', fixed(result.reserve, 4)],
        ['Buoyancy centre above keel (m)', fixed(result.kb, 4)],
        ['Transverse waterplane moment (m⁴)', fixed(result.transverseMoment, 4)],
        ['Longitudinal waterplane moment (m⁴)', fixed(result.longitudinalMoment, 4)],
        ['Metacentric radius (m)', fixed(result.bm, 4)],
        ['Fixed-load metacentric height (m)', fixed(result.gm, 4)],
        ['Free-surface correction (m)', fixed(result.freeSurfaceCorrection, 4)],
        ['Effective transverse metacentric height (m)', fixed(result.effectiveGM, 4)],
        ['Effective longitudinal metacentric height (m)', fixed(result.effectiveLongitudinalGM, 4)],
      ] : []),
      ...(floating && result.list !== null ? [['Estimated list (° right down)', fixed(result.list, 3)]] : []),
      ...(floating && result.trimAngle !== null ? [['Estimated trim angle (° bow down)', fixed(result.trimAngle, 3)]] : []),
    ]} />
  </div>;
}

export default function LoadingLab({ mode = 'draft', initialBallast = 0 }) {
  return mode === 'flooding' ? <FloodingView /> : <LoadView mode={mode} initialBallast={initialBallast} />;
}
