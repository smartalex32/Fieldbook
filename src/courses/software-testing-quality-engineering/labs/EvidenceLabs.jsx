import React, { useState } from 'react';
import { Actions, Bench, Result } from '../../../components/lab/Bench.jsx';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, tone } from '../parts.jsx';
import { toggled } from './DesignLabs.jsx';
import { buildChanges, closeness, detection, envelopeResult, evidenceClaims, evidenceStatuses, foundBefore, holdout, laterFaults, measuredUpTo, modelUses, releaseDecision, traceResult } from './models.js';

const mm = value => value >= 0.1 || value === 0 ? value.toFixed(value % 0.1 < 1e-9 ? 1 : 3) : value.toFixed(4);

export function Closeness() {
  const [expected, setExpected] = useState(1);
  const [difference, setDifference] = useState(0.4);
  const [floor, setFloor] = useState(true);
  const [relative, setRelative] = useState(true);
  const result = closeness({ expected, difference, floor: floor ? 0.5 : 0, relative: relative ? 0.001 : 0 });
  const curve = depth => Math.max(floor ? 0.5 : 0, relative ? depth : 0);
  return <Bench caption="The amber line is the allowance. A difference on the line or below it passes.">
    <PlotStage formula={`${expected.toFixed(1)} m, ${difference.toFixed(1)} mm apart`} status={result.passes ? 'Close enough' : 'Too far apart'} tone={result.passes ? 'success' : 'danger'}>
      <Drawing height={252} maxWidth={620} label={`The difference is ${difference.toFixed(1)} millimetres and the allowance ${mm(result.allowance)} millimetres.`}>
        {width => <FigurePlot x={44} y={34} w={width - 62} h={166} xDomain={[0, 3.1]} yDomain={[0, 4.2]} xTicks={[0, 1, 2, 3]} yTicks={[0, 1, 2, 3, 4]} xLabel="larger of the two depths, m" yLabel="difference, mm">
          {(px, py) => <>
            <path d={`M${px(0)} ${py(0)}V${py(curve(0))}L${px(0.5)} ${py(curve(0.5))}L${px(3.1)} ${py(curve(3.1))}V${py(0)}Z`} fill={tone.pass} fillOpacity=".15" /><Curve points={[0, 0.5, 3.1].map(depth => [depth, curve(depth)])} px={px} py={py} tone={tone.limit} width={3} />
            <path d={`M${px(result.larger)} ${py(0)}V${py(difference)}`} stroke={result.passes ? tone.pass : tone.fail} strokeWidth="2" strokeDasharray="4 3" /><circle cx={px(result.larger)} cy={py(difference)} r="7" fill={result.passes ? tone.pass : tone.fail} stroke={c.plot} strokeWidth="1.5" />
          </>}
        </FigurePlot>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Comparison">
      <Slider name="Expected depth" value={expected} min={0} max={3} step={0.1} format={value => value + ' m'} onChange={setExpected} />
      <Slider name="Difference" value={difference} min={0} max={4} step={0.1} format={value => value + ' mm'} onChange={setDifference} />
      <ChipToggle label="Floor of 0.5 mm" checked={floor} onChange={setFloor} />
      <ChipToggle label="Share of 0.1%" checked={relative} onChange={setRelative} />
    </ControlGroup>
    <Result items={[['Difference', difference.toFixed(1) + ' mm'], ['0.1% of the depth', relative ? mm(result.share) + ' mm' : 'not used'], ['Allowance', mm(result.allowance) + ' mm']]}>
      {!floor && !relative ? 'Without any allowance only an exact match passes. Rounding alone would break this test.'
        : !floor && result.share < 0.05 ? 'Near zero, 0.1% of the depth is almost nothing. Without the floor even a tiny difference fails.'
          : !relative ? 'Only the floor is used. It is the same at every depth.' : result.decides === 'floor' ? 'The floor is the larger allowance here, so the floor decides.' : 'The share is the larger allowance here, so the size of the depth decides.'}
    </Result>
  </Bench>;
}

export function TraceRetest() {
  const [change, setChange] = useState('clock');
  const [rerun, setRerun] = useState([]);
  const [checked, setChecked] = useState(false);
  const { rows, outdated, extra } = traceResult(change, rerun);
  const old = rows.filter(row => !row.valid).map(row => row.id).join(' and ');
  const lastPass = row => !checked ? 'B7' : row.rerun ? 'B8' : row.valid ? 'B7, valid' : 'B7, old';
  return <Bench caption="Each row links a claim to its test and to the build of its last result. The small words are the parts that the test uses. The framed part has changed. All tests passed on B7. Checking the plan runs the selected tests on B8. In this example they all pass.">
    <PlotStage formula={`${buildChanges[change].toLowerCase()} changed`} status={!checked ? 'Not checked yet' : outdated ? `${outdated} outdated` : 'All results apply'} tone={!checked ? 'primary' : outdated ? 'danger' : 'success'}>
      <Drawing height={278} maxWidth={600} label={rows.map(row => `${row.id}, ${row.claim}, uses ${row.parts.join(', ')}: ${!checked ? 'last pass on B7' : row.rerun ? 'passed on B8' : row.valid ? 'result from B7 still applies' : 'outdated'}`).join('. ') + '.'}>
        {width => {
          const claim = Math.max(112, width * 0.38); const last = Math.min(150, width * 0.3); const id = Math.min(100, width - claim - last - 40);
          const testX = (8 + claim + width - 8 - last - id) / 2; const lastX = width - 8 - last;
          return <>
            {[['claim', 8 + claim / 2], ['test', testX + id / 2], ['last pass', lastX + last / 2]].map(([name, x]) => <Label key={name} x={x} y={18} size={13} weight={700}>{name}</Label>)}
            {rows.map((row, index) => { const y = 28 + index * 58; const colour = !checked ? tone.rest : !row.valid ? tone.fail : row.rerun ? tone.pass : tone.rest; return <g key={row.id}>
              <path d={`M8 ${y + 15}H${width - 8}`} stroke={checked && row.affected ? tone.limit : c.grid} strokeWidth={checked && row.affected ? 5 : 2} />
              <Cell x={8} y={y} w={claim} h={30} tone={checked && row.affected ? tone.limit : tone.spec} strong={checked && row.affected}>{row.claim}</Cell><Cell x={testX} y={y} w={id} h={30} tone={tone.product}>{row.id}</Cell>
              <Cell x={lastX} y={y} w={last} h={30} tone={colour} strong={checked && row.rerun} dash={checked && !row.valid ? '5 4' : undefined}>{lastPass(row)}</Cell>
              {row.parts.map((part, slot) => { const x = Math.max(14, width * 0.05) + slot % 2 * 88; const at = y + 47 + Math.floor(slot / 2) * 21; const hit = part === change; return <g key={part}>{hit && <rect x={x - 5} y={at - 14} width={part.length * 7.4 + 10} height="19" rx="4" fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeWidth="1.8" />}<Label x={x} y={at} anchor="start" size={13} weight={hit ? 700 : 500} halo="none">{part}</Label></g>; })}
            </g>; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Actions><button type="button" className="button button-primary" onClick={() => setChecked(true)}>Check the plan</button></Actions>
    <ControlGroup title="Change and retest">
      <Select name="Changed in B8" value={change} onChange={value => { setChange(value); setRerun([]); setChecked(false); }} options={Object.entries(buildChanges)} />
      {rows.map(row => <ChipToggle key={row.id} label={'Run ' + row.id} checked={row.rerun} onChange={on => { setRerun(toggled(rerun, row.id, on)); setChecked(false); }} />)}
    </ControlGroup>
    <Result items={[['Outdated results', checked ? String(outdated) : 'not checked'], [checked ? 'Tests run again' : 'Tests selected', String(rerun.length)], ['Not needed', checked ? String(extra) : 'not checked']]}>
      {!checked ? 'Tick every test that uses the changed part. Then check your plan.'
        : outdated ? <>A result from B7 no longer counts if its test uses the changed part. Still outdated: <span style={{ whiteSpace: 'nowrap' }}>{old}.</span></>
          : extra ? 'Nothing is outdated, but you also ran a test that does not use the changed part.' : 'You ran exactly the tests that use the changed part. The other results still apply.'}
    </Result>
  </Bench>;
}

const statusTone = { pass: tone.pass, fail: tone.fail, missing: tone.rest, stale: tone.limit };

export function ReleaseEvidence() {
  const [statuses, setStatuses] = useState(() => Object.fromEntries(evidenceClaims.map(({ id, initial }) => [id, initial])));
  const { results, satisfied, canPromote } = releaseDecision(statuses);
  const blocking = results.filter(({ status }) => status !== 'pass');
  return <Bench caption="Build B8 can pass only when all three claims have a pass on B8 itself.">
    <PlotStage formula="candidate B8" status={canPromote ? 'Gate open' : 'Gate closed'} tone={canPromote ? 'success' : 'danger'}>
      <Drawing height={200} maxWidth={600} label={results.map(({ label, status }) => `${label}: ${evidenceStatuses[status]}`).join('. ') + `. The gate is ${canPromote ? 'open' : 'closed'}.`}>
        {width => { const wall = width - 56; return <>
          {results.map(({ id, label, status }, row) => { const y = 10 + row * 62; const colour = statusTone[status]; return <g key={id}><rect x="8" y={y} width={wall - 18} height="52" rx="7" fill={colour} fillOpacity={status === 'missing' ? 0.03 : 0.15} stroke={colour} strokeWidth="1.8" strokeDasharray={status === 'missing' ? '5 4' : undefined} /><Label x={18} y={y + 22} anchor="start" size={13} weight={700} halo="none">{label}</Label><Label x={18} y={y + 42} anchor="start" size={13} weight={500} halo="none">{evidenceStatuses[status]}</Label>{status === 'pass' ? <Tick x={wall - 24} y={y + 26} size={8} /> : status === 'fail' ? <Cross x={wall - 24} y={y + 26} size={7} /> : <Label x={wall - 24} y={y + 33} size={20} weight={700} halo="none" tone={colour}>?</Label>}</g>; })}
          <circle cx={wall} cy="12" r="6" fill={c.axis} /><path d={canPromote ? `M${wall} 12L${wall + 44} 60` : `M${wall} 12V190`} stroke={canPromote ? tone.pass : tone.fail} strokeWidth="7" strokeLinecap="round" /><Label x={wall + 28} y={canPromote ? 130 : 106} size={13} weight={700}>{canPromote ? 'open' : 'closed'}</Label>
        </>; }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Evidence">
      {evidenceClaims.map(({ id, label }) => <Select key={id} name={label} value={statuses[id]} onChange={value => setStatuses({ ...statuses, [id]: value })} options={Object.entries(evidenceStatuses)} />)}
    </ControlGroup>
    <Result items={[['Claims with a valid pass', satisfied + ' of ' + results.length], ['Decision', canPromote ? 'may go on' : 'hold B8']]}>
      {canPromote ? 'All three claims have a pass on this build. The gate opens.' : `Next: ${blocking.map(({ label, action }) => `${label}: ${action.toLowerCase()}`).join('. ')}.`}
    </Result>
  </Bench>;
}

export function DefectWindow() {
  const [weeks, setWeeks] = useState(4);
  const [half, setHalf] = useState(false);
  const { seen, fraction } = detection(weeks, half);
  const percent = (fraction * 100).toFixed(1).replace('.0', '') + '%';
  return <Bench caption="A cross is a fault that somebody has found after release. A dashed circle has not been found yet. In real life nobody could draw those.">
    <PlotStage formula={`${foundBefore} / (${foundBefore} + ${seen})`} status={percent}>
      <Drawing height={176} maxWidth={640} label={`After ${weeks} weeks ${seen} faults have been found. The detection fraction is ${percent}.`}>
        {width => {
          const x = week => 24 + week * (width - 48) / 40; const rows = [];
          return <>
            <rect x={x(0)} y="20" width={x(weeks) - x(0)} height="98" fill={tone.spec} fillOpacity=".12" /><path d={`M${x(weeks)} 14V124`} stroke={tone.spec} strokeWidth="2.4" /><path d={`M${x(0)} 118H${x(40)}`} stroke={c.axis} strokeWidth="1.8" />
            {laterFaults.map((week, index) => { const at = week * (half ? 2 : 1); const free = rows.findIndex(last => x(at) - last >= 15); const level = free < 0 ? rows.length : free; rows[level] = x(at); const y = 106 - level * 17; const found = at <= weeks; return <g key={index}>{found ? <Cross x={x(at)} y={y} size={6} /> : <circle cx={x(at)} cy={y} r="6" fill="none" stroke={c.muted} strokeWidth="1.6" strokeDasharray="3 2" />}</g>; })}
            {[0, 10, 20, 30, 40].map(tick => <Label key={tick} x={x(tick)} y={140} size={13} mono weight={500}>{tick}</Label>)}<Label x={x(20)} y={162} size={13} weight={500}>weeks after release</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="How long and how much">
      <Slider name="Weeks since release" value={weeks} min={0} max={40} step={1} onChange={setWeeks} />
      <Segmented label="Use of the product" value={half ? 'half' : 'full'} onChange={value => setHalf(value === 'half')} options={[['full', 'Full'], ['half', 'Half']]} />
    </ControlGroup>
    <Result items={[['Found before', String(foundBefore)], ['Found after', String(seen)], ['Detection fraction', percent]]}>
      {!seen ? 'No fault has been reported yet, so the fraction is 100%. That says little about the product.'
        : seen === laterFaults.length ? 'All ten have come up. The software is the same as in week 4, and the fraction has fallen to 70.6%.'
          : half ? 'With half the use, the same faults take longer to appear. The fraction looks better, and the software is no better.' : weeks === 4 ? 'Six reports in four weeks give the 80% of the worked example.' : 'The fraction moves with the time that you wait. Name the period whenever you report it.'}
    </Result>
  </Bench>;
}

export function UseEnvelope() {
  const [use, setUse] = useState('exercise');
  const [rise, setRise] = useState(1);
  const [limit, setLimit] = useState(20);
  const { within, measured, errorOk, supported } = envelopeResult(use, rise, limit);
  const { name, upTo } = modelUses[use];
  const status = !measured ? 'No evidence here' : errorOk ? 'Evidence fits' : 'Error too large';
  return <Bench caption="Dots compare the model with measurements. The blue bar under the chart shows the speeds that the chosen use needs.">
    <PlotStage formula={`${name.toLowerCase()}, up to ${upTo} mm/min`} status={status} tone={measured && errorOk ? 'success' : 'danger'}>
      <Drawing height={284} maxWidth={640} label={`At ${rise} millimetres per minute: ${status.toLowerCase()}. ${within} of 8 measurements lie within ${limit} millimetres.`}>
        {width => <FigurePlot x={44} y={34} w={width - 60} h={170} xDomain={[0, 10]} yDomain={[-32, 32]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[-20, 0, 20]} xLabel="rise of the water, mm per minute" yLabel="error, mm">
          {(px, py) => <>
            <rect x={px(0)} y={py(limit)} width={px(measuredUpTo) - px(0)} height={py(-limit) - py(limit)} fill={errorOk ? tone.pass : tone.fail} fillOpacity=".14" /><path d={`M${px(0)} ${py(limit)}H${px(10)}M${px(0)} ${py(-limit)}H${px(10)}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" /><path d={`M${px(0)} ${py(0)}H${px(10)}`} stroke={c.axis} />
            {holdout.map(([speed, error]) => <circle key={speed} cx={px(speed)} cy={py(error)} r="5" fill={Math.abs(error) <= limit ? tone.pass : tone.fail} />)}
            <path d={`M${px(rise)} 34V204`} stroke={tone.person} strokeWidth="2.6" /><Label x={px(6.6)} y={py(limit < 14 ? 20 : 0) - 10} size={13} weight={500} tone={c.muted}>no measurements</Label><path d={`M${px(0)} 259H${px(upTo)}`} stroke={tone.spec} strokeWidth="9" /><Label x={px(upTo / 2)} y={280} size={13} tone={tone.spec}>needed</Label>
          </>}
        </FigurePlot>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Use and conditions">
      <Segmented label="Intended use" value={use} onChange={setUse} options={Object.entries(modelUses).map(([id, item]) => [id, item.name])} />
      <Slider name="Rise of the water" value={rise} min={0} max={10} step={0.5} format={value => value + ' mm/min'} onChange={setRise} />
      <Slider name="Largest error allowed" value={limit} min={5} max={30} step={1} format={value => value + ' mm'} onChange={setLimit} />
    </ControlGroup>
    <Result items={[['Measurements within the limit', `${within} of 8`], ['Measured up to', measuredUpTo + ' mm/min'], ['Evidence for this use', supported ? 'complete' : 'incomplete']]}>
      {!measured ? 'Nobody has compared the model with water that rises this fast. A good result for slow water does not help here.'
        : !errorOk ? 'Some measured errors are larger than this use allows.'
          : supported ? 'The measurements cover this use and meet its limit. The authority can now decide.' : 'The evidence fits at this speed, but the public warning also needs faster water. No limit on the error can replace those measurements.'}
    </Result>
  </Bench>;
}
