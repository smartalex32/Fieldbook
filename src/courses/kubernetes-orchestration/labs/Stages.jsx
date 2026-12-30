import React from 'react';
import { Playback, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { PlotStage } from '../../../components/lab/LabBench.jsx';
import { Arrow, Block, Label, LegendStrip, Pod, Station, Zone, c } from '../Diagram.jsx';
import { ReaderTracks } from '../figures/workloads.jsx';
import { occupiedSlots, replicaCounts, rolloutSurge } from './steps.js';

function Stage({ height, label, children, ...props }) {
  return <PlotStage {...props} grid>
    <svg className="cedar-diagram" role="img" aria-label={label} viewBox={`0 0 400 ${height}`}>
      {children}
    </svg>
  </PlotStage>;
}

const reconciliationStages = ['missing', 'created', 'assigned', 'running', 'available'];
const actions = ['Create', 'Assign', 'Start', 'Check readiness'];
const actors = ['Controller', 'Scheduler', 'Kubelet', 'Kubelet'];

export function ReconciliationStage({ state, apiReachable }) {
  const { stage, available, desired } = state;
  const { existing, missing, shortfall } = replicaCounts(state);
  const matched = available === desired;
  const next = matched ? actions.length : reconciliationStages.indexOf(stage);
  const flow = apiReachable ? c.primary : c.muted;
  return <Stage height={594} formula="Desired − existing = missing"
    status={apiReachable ? matched ? 'Target met' : 'Reconciling' : 'API unavailable'}
    tone={!apiReachable ? 'danger' : matched ? 'success' : 'primary'}
    label={`Target ${desired}, ${existing} Pods exist, ${missing} missing. ${available} available, shortfall ${shortfall}. ${!apiReachable ? 'The API is unreachable.' : matched ? 'No action needed.' : 'Next action: ' + actions[next] + '.'}`}
    captionLeft={apiReachable ? 'The outline marks the current counts. Faded columns show steps still to come.' : 'The loop pauses. Faded steps have not happened. Running Pods keep serving.'}>
    <Station x={10} y={12} w={150} name="Desired" detail={desired + ' Pods'} color={c.violet} />
    <Station x={240} y={12} w={150} name="Existing" detail={existing + ' Pods'} color={flow} />
    <Arrow x1={85} y1={67} x2={151} y2={104} color={flow} />
    <Arrow x1={315} y1={67} x2={249} y2={104} color={flow} />
    <Station x={114} y={106} w={172} name="Controller" detail={apiReachable ? 'Create ' + missing : 'Paused'} color={flow} />
    <Zone x={14} y={190} w={372} h={34} color={apiReachable ? c.violet : c.danger} />
    <Label x={200} y={212}>API server</Label>
    <g opacity={missing ? 1 : .36}>
      <Arrow x1={130} y1={161} x2={apiReachable ? 66 : 101} y2={apiReachable ? 243 : 198} color={flow} />
      <Label x={49} y={177} color={flow}>Act</Label>
    </g>
    <Arrow x1={337} y1={243} x2={337} y2={apiReachable ? 67 : 218} color={flow} dashed="5 3" />
    <Label x={329} y={180} color={flow} anchor="end">Observe</Label>
    {!apiReachable && <>
      <path d="M87 216L66 243M337 196V67" stroke={c.axis} strokeDasharray="3 4" strokeWidth={2} />
      <Block x={94} y={207} />
      <Block x={337} y={207} />
    </>}
    <g transform="translate(0 120)">
    <Zone x={18} y={124} w={364} h={80} color={c.axis} />
    {[0, 1, 2].map(index => {
      const x = 200 + (index - (desired - 1) / 2) * 120;
      const ready = index < available;
      return index < desired && <g key={index}>
        <Pod x={x} y={154} dashed={!ready && ['missing', 'created'].includes(stage)} color={ready ? c.secondary : c.warning} mark={ready ? '✓' : '?'} />
        <Label x={x} y={195}>{ready ? 'available' : stage}</Label>
      </g>;
    })}
    <Label x={200} y={228} color={flow} size={17}>
      {!apiReachable ? 'Waiting for the API' : matched ? 'No further action' : actors[next] + ' → ' + actions[next]}
    </Label>
    <Label x={200} y={250} size={14} color={c.muted}>{`${available} available · ${shortfall} short of availability target`}</Label>
    </g>
    <g transform="translate(0 381)"><ReaderTracks cursor={desired === 2 ? 0 : next} history={desired === 2 ? [[2,2,2,2]] : undefined} /></g>
  </Stage>;
}

function ResourceBar({ y, unit, total, spare, request }) {
  const used = total - spare;
  // Keep both nodes on the same scale through the largest request.
  const scale = 354 / (unit === 'mCPU' ? 2750 : 2816);
  const edge = 23 + total * scale;
  const short = request > spare;
  return <g>
    <Label x={23} y={y} anchor="start" size={14}>{unit + ' · ' + spare + ' free'}</Label>
    <Label x={377} y={y} anchor="end" size={14} color={short ? c.danger : c.secondary}>
      {short ? (request - spare) + ' short' : (spare - request) + ' left'}
    </Label>
    <rect x={23} y={y + 9} width={scale * total} height={15} fill={c.plot} stroke={c.axis} />
    <rect x={23} y={y + 9} width={scale * used} height={15} fill={c.primary} fillOpacity=".66" />
    <rect x={23 + used * scale} y={y + 9} width={request * scale} height={15} fill={c.secondary} fillOpacity=".32"
      stroke={c.secondary} strokeWidth="2" strokeDasharray="5 3" />
    {short && <rect x={edge} y={y + 9} width={(request - spare) * scale} height={15} fill={c.danger} fillOpacity=".68" />}
    <line x1={edge} x2={edge} y1={y + 4} y2={y + 29} stroke={c.ink} strokeWidth="2.5" />
  </g>;
}

export function SchedulingStage({ placement, cpu, memory, location }) {
  return <Stage height={358} formula="Free = allocatable − requested" status={placement.selected || 'Pending'}
    tone={placement.selected ? 'success' : 'danger'}
    label={placement.nodes.map(node => `${node.name}: ${node.spareCpu} mCPU and ${node.spareMemory} MiB free. ${node.exclusions.join(' ') || 'Eligible.'}`).join(' ')}
    captionLeft="Each vertical tick marks what the worker can give to Pods. Both requests must fit on the same eligible worker.">
    {placement.nodes.map((node, index) => {
      const why = location !== 'any' && node.name !== location ? 'Location excluded'
        : node.exclusions.length ? 'Does not fit' : placement.selected === node.name ? 'Selected' : 'Also fits';
      const tone = node.exclusions.length ? c.danger : c.secondary;
      return <g key={node.name} transform={`translate(0 ${index * 160})`}>
        <Zone x={9} y={9} w={382} h={149} color={tone} dashed={placement.selected !== node.name} />
        <Label x={23} y={34} anchor="start" size={17}>{node.name + ' worker'}</Label>
        <Label x={377} y={34} anchor="end" color={tone}>{why}</Label>
        <ResourceBar y={65} unit="mCPU" total={node.cpu} spare={node.spareCpu} request={cpu} />
        <ResourceBar y={118} unit="MiB" total={node.memory} spare={node.spareMemory} request={memory} />
      </g>;
    })}
    <LegendStrip x={20} y={345} gap={129} size={14} items={[
      { label: 'Residents', color: c.primary, pattern: 'band' },
      { label: 'New Pod', color: c.secondary, pattern: 'dashed' },
      { label: 'Excess', color: c.danger, pattern: 'band' },
    ]} />
  </Stage>;
}

export function NetworkStage({ route }) {
  const { matched, ready } = route;
  // DNS returns an address to the client. Only then does the client send the request.
  const playhead = usePlayhead({ duration: ready ? 4 : 3, rate: 0.6, step: 1 });
  const t = playhead.time;
  const leg = Math.min(Math.floor(t), ready ? 3 : 2);
  const progress = leg === 0 ? (t < 0.5 ? t * 2 : (t - 0.5) * 2) : t - leg;
  const [startX, startY, endX, endY] = [
    t < .5 ? [94, 31, 141, 31] : [141, 54, 94, 54], [53, 72, 53, 106], [95, 160, 218, 221], [305, 248, 147, 286],
  ][leg];
  const distance = progress * (endY - startY + Math.abs(endX - startX));
  const x = startX + Math.sign(endX - startX) * Math.max(0, distance - (endY - startY));
  const y = Math.min(endY, startY + distance);
  const readout = t < 1 ? 'Look up cedar' : t < 2 ? 'DNS answer at client'
    : t < 3 ? 'Service address · port 80' : !ready ? 'Stopped at forwarding'
    : t === 4 ? 'Pod B · port 8080' : 'Forward to Pod B';
  return <>
    <Stage height={318} formula="Service port 80 → Pod port 8080"
      status={ready ? 'Ready route' : 'No ready backend'} tone={ready ? 'success' : 'danger'}
      label={readout + '. ' + (ready ? 'The Service can forward to one of two ready Pods.' : route.firstFailedCheck + ' failed. Neither Pod receives traffic.')}
      captionLeft="The client asks cluster DNS for the address of the cedar Service. Dashed arrows carry answers and settings. Solid arrows show the request path.">
      <Station x={6} y={15} w={86} name="Client" detail="Lookup" />
      <Station x={143} y={15} w={105} name="Cluster DNS" detail="Address" color={c.violet} />
      <Arrow x1={94} y1={31} x2={141} y2={31} color={c.violet} dashed="5 4" />
      <Arrow x1={141} y1={54} x2={94} y2={54} color={c.violet} dashed="5 4" />
      <Station x={265} y={15} w={129} name="Selector" detail={matched ? 'app=cedar' : 'app=cedr'} color={matched ? c.violet : c.danger} />
      <Arrow x1={53} y1={70} x2={53} y2={104} color={c.accent} width={3} />
      <Arrow x1={330} y1={70} x2={330} y2={matched ? 104 : 78} color={c.violet} dashed="5 4" />
      {!matched && <><Block x={330} y={87} /><path d="M330 98V104" stroke={c.axis} strokeDasharray="2 2" /></>}
      <Station x={10} y={106} w={170} name="Service · cedar" detail="ClusterIP · 80" />
      <Station x={220} y={106} w={170} name="EndpointSlice" detail={`${matched} matched · ${ready} ready`} color={ready ? c.violet : c.danger} />
      <Arrow x1={305} y1={162} x2={305} y2={192} color={c.violet} dashed="5 4" />
      <Station x={220} y={194} w={170} name="Forwarding" detail={ready ? 'Pick a ready Pod' : 'No eligible Pod'} color={ready ? c.secondary : c.danger} />
      <path d="M95 160V222" stroke={c.accent} strokeWidth="3" />
      <Arrow x1={95} y1={221} x2={218} y2={221} color={c.accent} width={3} />
      <path d="M305 248V286H170" fill="none" stroke={ready ? c.accent : c.axis} strokeWidth="2.5" strokeDasharray={ready ? undefined : '3 4'} />
      {ready ? <Arrow x1={170} y1={286} x2={147} y2={286} color={c.accent} width={3} /> : <Block x={305} y={266} />}
      {[0, 1].map(i => <Pod key={i} x={52 + i * 74} y={286} dashed={!matched} color={ready ? c.secondary : matched ? c.danger : c.muted} mark={i ? 'B' : 'A'} />)}
      <Label x={227} y={309} size={14} color={ready ? c.primary : c.muted}>{ready ? '8080 · one reply' : 'No request'}</Label>
      <circle cx={x} cy={y} r={7} fill={ready || t < 3 ? c.accent : c.danger} stroke={c.plot} strokeWidth="2" />
    </Stage>
    <Playback playhead={playhead} readout={readout} stepLabel="Next hop" />
  </>;
}

export function RolloutStage({ state, options }) {
  const { desired, available, old, updated, candidate } = state;
  const floor = desired - options.unavailable;
  const capacity = desired + options.spare;
  const assigned = candidate === 'Assigned' || candidate === 'Unready';
  const occupied = occupiedSlots(state);
  const blocked = candidate === 'Unready' || (candidate === 'Pending' && occupied === capacity && available === floor);
  const ceiling = desired + rolloutSurge;
  return <Stage height={316} formula={`Floor ${floor} available · ceiling ${ceiling} Pods`}
    status={blocked ? 'Blocked' : updated === desired && !old ? 'Complete' : 'Updating'} tone={blocked ? 'danger' : 'primary'}
    label={`${old} available v1, ${updated} available v2. Candidate: ${candidate || 'none'}. ${occupied} of ${capacity} physical slots occupied.`}
    captionLeft="A pending candidate counts against the surge budget before it occupies a worker slot.">
    <Label x={200} y={306} color={options.passesReadiness ? c.secondary : c.danger}>{options.passesReadiness ? 'Readiness check set to pass' : 'Readiness check set to fail'}</Label>
    <Label x={16} y={27} anchor="start">Pod objects</Label>
    <Label x={384} y={27} anchor="end" color={c.muted}>{old + updated + Number(Boolean(candidate))} / {ceiling}</Label>
    {Array.from({ length: ceiling }, (_, i) => {
      const x = 56 + i * 96;
      const present = i < old + updated;
      const pending = i === old + updated && candidate;
      const tone = present ? i < old ? c.violet : c.secondary : pending ? c.warning : c.axis;
      return <g key={i}>
        <Pod x={x} y={68} mark={present ? i < old ? 'v1' : 'v2' : pending ? 'v2' : '–'} dashed={!present && !(pending && assigned)} color={tone} />
        <Label x={x} y={112} color={tone} size={14}>{present ? 'Ready' : pending || 'Unused'}</Label>
      </g>;
    })}
    <Label x={16} y={149} anchor="start">Worker slots</Label>
    <Label x={384} y={149} anchor="end">{occupied} / {capacity} occupied</Label>
    {Array.from({ length: capacity }, (_, i) => <rect key={i} x={16 + i * 74} y={160} width={66} height={25} rx={4}
      stroke={i < occupied ? c.primary : c.axis} strokeDasharray={i < occupied ? undefined : '4 3'} strokeWidth={2}
      fill={i < occupied ? c.primary : c.plot} fillOpacity={i < occupied ? 0.5 : 1} />)}
    <Label x={16} y={219} anchor="start">Available replicas</Label>
    <Label x={384} y={219} anchor="end" color={c.secondary}>{available} serving</Label>
    <rect x={16} y={232} width={368} height={18} fill={c.plot} stroke={c.axis} />
    <rect x={16} y={232} width={368 * available / ceiling} height={18} fill={c.secondary} fillOpacity=".6" />
    <line x1={16 + 368 * floor / ceiling} x2={16 + 368 * floor / ceiling} y1={225} y2={260} stroke={c.ink} strokeWidth={2} strokeDasharray="5 3" />
    <Label x={16 + 368 * floor / ceiling} y={280}>floor {floor}</Label>
  </Stage>;
}

export function RecoveryStage({ state, repair, sample }) {
  const { repaired, diagnosed, response, endpoints, available, desired, release } = state;
  const failed = state.attempt && !repaired;
  const attemptLabel = state.attempt === 'revert' ? 'Tried revert' : 'Tried capacity';
  const status = failed ? 'Still blocked' : response ? response.passed ? 'Verified' : 'Stale index' : repaired ? 'Awaiting test' : diagnosed ? 'Choose repair' : 'Gather evidence';
  return <Stage height={447} formula={`${release.revision} · ${available} of ${desired} available`} status={status}
    tone={failed ? 'danger' : response ? response.passed ? 'success' : 'danger' : 'signal'}
    label={`${available} ready endpoints. ${status}. ${state.event}`}
    captionLeft="Readiness restores the backend count. The index check tells you whether readers have the right data.">
    {['Fault', 'Inspect', 'Repair', 'Verify'].map((name, i) => {
      const done = [true, diagnosed, repaired, response][i];
      const color = !done ? c.muted : !i || (i === 3 && !response.passed) ? c.danger : c.secondary;
      const x = 50 + 100 * i;
      return <g key={name}>
        {i > 0 && <Arrow x1={x - 85} x2={x - 15} y1={29} y2={29} color={color} dashed={done ? undefined : '5 4'} />}
        <circle cx={x} cy={29} r={11} fill={color} fillOpacity={done ? .8 : .08} stroke={color} strokeWidth="2" />
        {i === 2 && failed && <Block x={x} y={29} />}
        <Label x={x} y={61} color={i === 2 && failed ? c.danger : color}>{name}</Label>
      </g>;
    })}
    <Zone x={10} y={80} w={380} h={92} color={c.axis} />
    {Array.from({ length: desired }, (_, i) => {
      const endpoint = endpoints[i];
      const x = 76 + 124 * i;
      return <g key={i}>
        <Pod x={x} y={116} dashed={!endpoint} color={endpoint?.ready ? c.secondary : c.danger} mark={!endpoint ? '?' : !endpoint.ready ? 'C' : release.version} />
        <Label x={x} y={158} size={14}>{!endpoint ? 'Unassigned' : endpoint.ready ? 'Ready' : 'Unready'}</Label>
      </g>;
    })}
    {state.fault === 'worker' ? <>
      <Zone x={12} y={183} w={226} h={65} color={c.primary} />
      <Label x={125} y={207}>East · free</Label>
      <Label x={125} y={232}>{state.room.cpu} mCPU · {state.room.memory} MiB</Label>
      <Zone x={249} y={183} w={140} h={65} dashed={!repaired} color={repaired ? c.secondary : c.danger} />
      <Label x={319} y={207}>{repaired ? 'West-R' : 'West lost'}</Label>
      {repaired ? <Label x={319} y={232}>C placed</Label> : <Block x={319} y={230} />}
      <Label x={200} y={274}>C needs {state.room.needCpu} mCPU · {state.room.needMemory} MiB</Label>
    </> : <>
      <Zone x={12} y={183} w={376} h={65} color={repaired ? c.secondary : c.danger} />
      <Label x={200} y={207}>{repaired ? 'v1 restored · checks pass' : 'v2-c · readiness failed'}</Label>
      <Label x={200} y={232}>{!diagnosed ? 'Inspect the log' : repaired ? 'Compatible setting restored' : 'New setting fails on restart'}</Label>
      <Label x={200} y={274}>Worker healthy</Label>
    </>}
    <Label x={200} y={299} color={failed ? c.danger : c.primary}>
      {failed ? attemptLabel + ' · blocked' : repaired ? 'Repair applied' : diagnosed ? 'Choose a repair' : 'Check the cause first'}
    </Label>
    <Label x={200} y={323}>{response ? 'Reply from ' + response.backend : repaired ? 'Next test · ' + sample + ' index' : diagnosed ? 'Selected · ' + (repair === 'revert' ? 'revert template' : 'add capacity') : 'No reply sampled'}</Label>
    <g transform="translate(0 156)">
    <Station x={10} y={196} w={160} name="Edge request" detail={response ? 'HTTP ' + response.status : 'Untested'} />
    <Arrow x1={172} y1={223} x2={228} y2={223} color={response ? c.primary : c.muted} dashed={response ? undefined : '5 3'} />
    <Station x={230} y={196} w={160} name="Index" detail={response ? response.index : 'Awaiting result'} color={!response ? c.muted : response.passed ? c.secondary : c.danger} />
    </g>
  </Stage>;
}
