import React, { useState } from 'react';
import {
  Action, Actions, Arrow, Bench, c, Cell, ChipToggle, ControlGroup, Cross, Device, Disc, Drawing, Head, KeyShape, Label, Legend, Note, Page, Person, plural, PlotStage,
  Result, Segmented, Select, Slider, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import {
  denialRange, digestOf, mapBytes, mapCounts, orderFindings, surveyValidator, validators, workerReach,
} from './lab-models.js';
import { advisoryLimitSeconds, evidenceCases, releaseCandidate, reviewRelease } from './models.js';

export function ReachLab() {
  const [credentials, setCredentials] = useState('shared');
  const [network, setNetwork] = useState(false);
  const separate = credentials === 'separate';
  const targets = workerReach({ separate, network });
  const reached = targets.filter(target => !target.blocked);
  const extra = reached.filter(target => target.owner !== 'worker').length;
  return <Bench caption="The worker needs the queue and the archive. Everything else is reach that it does not need.">
    <PlotStage formula={separate ? 'own credential' : 'shared credential'} status={`${reached.length} of 5 can be reached`} tone={extra ? 'danger' : 'success'}>
      <Drawing height={252} maxWidth={560} label={`A taken-over worker reaches ${reached.map(target => target.name).join(', ')}.`}>
        {width => {
          const left = width - 112;
          const wall = left - 58;
          return <>
            <Device kind="server" x={34} y={118} tone={tone.bad} label="worker" size={13} /><Note x={34} y={170} tone={tone.bad}>taken over</Note>
            {separate ? <KeyShape x={36} y={76} s={0.9} /> : <><KeyShape x={30} y={70} s={0.9} /><KeyShape x={40} y={84} s={0.9} /></>}<Note x={34} y={50}>{separate ? 'own key' : 'both keys'}</Note>
            <path d={`M${wall} 12V228`} stroke={network ? tone.sealed : tone.idle} strokeWidth={network ? 4 : 1.6} strokeDasharray={network ? undefined : '2 8'} />
            {targets.map((target, index) => {
              const y = 28 + index * 46;
              const own = target.owner === 'worker';
              const colour = target.blocked ? tone.idle : own ? tone.good : tone.bad;
              const lineY = x => 118 + (y - 118) * (x - 58) / (left - 4 - 58);
              const stopX = target.blocked === 'network' ? wall - 7 : target.blocked ? left - 22 : left - 4;
              return <g key={target.id}>
                {network && !target.blocked && <path d={`M${wall} ${lineY(wall) - 9}v18`} stroke={c.plot} strokeWidth="6" />}
                {target.blocked ? <path d={`M58 118L${stopX} ${lineY(stopX)}`} stroke={tone.bad} strokeWidth="1.6" strokeDasharray="4 4" /> : <Arrow x1={58} y1={118} x2={stopX} y2={lineY(stopX)} color={colour} width={2.6} />}
                {target.blocked && <Cross x={stopX} y={lineY(stopX)} size={5} />}
                <Cell x={left} y={y - 16} w={104} h={32} tone={colour} strong={!target.blocked && !own} dash={target.blocked ? '4 3' : undefined}>{target.name}</Cell>
              </g>;
            })}
            <Note x={wall} y={246} tone={network ? c.ink : c.muted}>{network ? 'network rules' : 'no network rules'}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Limits">
      <Segmented label="Credentials" value={credentials} onChange={setCredentials} options={[['shared', 'One for both services'], ['separate', 'One for each service']]} />
      <ChipToggle label="Network rules" checked={network} onChange={setNetwork} />
    </ControlGroup>
    <Result items={[['Needed', 2], ['Not needed, but open', extra]]}>
      {network ? separate ? 'The wall stops all three unneeded routes. For the readings and the login service, the key would not fit either. Other addresses are stopped only by the wall.' : 'The wall stops the unneeded routes. But the worker still holds a key that fits the readings.' : separate ? 'The key no longer opens the readings or the login service. Data can still be sent to any other address.' : 'One stolen credential opens the data of both services.'}
    </Result>
  </Bench>;
}

const buildParts = chart => ['app 42', `chart ${chart}`, 'tools 9'];

export function DigestLab() {
  const [chart, setChart] = useState('2.1');
  const [recorded, setRecorded] = useState('2.1');
  const digest = digestOf(buildParts(chart));
  const inRecords = digestOf(buildParts(recorded));
  const fits = digest === inRecords;
  return <Bench caption="The three inputs and their versions are invented.">
    <PlotStage formula={`digest ${digest}`} status={fits ? '3 of 3 records fit' : '0 of 3 records fit'} tone={fits ? 'success' : 'danger'}>
      <Drawing height={272} maxWidth={520} label={`The build has digest ${digest}. The records name ${inRecords}.`}>
        {width => {
          const third = (width - 32) / 3;
          const middle = width / 2;
          const x = index => 8 + index * (third + 8);
          return <>
            {buildParts(chart).map((part, index) => <g key={index}><Cell x={x(index)} y={8} w={third} h={30} tone={index === 1 && chart !== '2.1' ? tone.open : tone.sealed} strong={index === 1 && chart !== '2.1'}>{part}</Cell><path d={`M${x(index) + third / 2} 40V54H${middle}`} fill="none" stroke={tone.sealed} strokeWidth="2" /></g>)}
            <Arrow x1={middle} y1={54} x2={middle} y2={76} /><Cell x={middle - 78} y={80} w={156} h={36} tone={tone.good} strong mono>{`build ${digest}`}</Cell>
            {['SBOM', 'Scan', 'Origin'].map((title, index) => <g key={title}>
              <path d={`M${middle} 118V134H${x(index) + third / 2}V170`} fill="none" stroke={fits ? tone.good : tone.bad} strokeWidth="2" strokeDasharray={fits ? undefined : '4 4'} /><Verdict x={x(index) + third / 2} y={156} r={10} ok={fits} />
              <Page x={x(index)} y={174} w={third} h={62} tone={fits ? tone.good : tone.bad} title={title}><Label x={x(index) + third / 2} y={224} size={13} mono halo="none">{inRecords}</Label></Page></g>)}
            <Note x={middle} y={260}>{fits ? 'All records are about this build.' : 'These records are about another build.'}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Build">
      <Segmented label="Chart package" value={chart} onChange={setChart} options={[['2.1', 'Version 2.1'], ['2.2', 'Version 2.2']]} />
      <Actions><Action primary disabled={fits} onClick={() => setRecorded(chart)}>Make the records again</Action></Actions>
    </ControlGroup>
    <Result items={[['Build', digest], ['Records', inRecords]]}>
      {fits ? chart === '2.1' ? 'Every record names the digest of the build in front of you.' : 'The new records describe the new build. Now they can support a decision about it.' : 'One changed package gives another digest. The old records may be correct, but they describe a different build.'}
    </Result>
  </Bench>;
}

const recordNames = { policy: 'access rules', provenance: 'provenance', dependencies: 'dependencies', runtime: 'running service' };
const issueText = {
  'Missing evidence': 'record is missing', 'Artifact mismatch': 'belongs to another build', 'Stale advisory snapshot': 'list is too old',
};

export function ReleaseLab() {
  const [caseId, setCaseId] = useState(evidenceCases[0].id);
  const packet = evidenceCases.find(item => item.id === caseId);
  const review = reviewRelease(releaseCandidate, packet.records);
  const age = packet.records.find(item => item.scope === 'dependencies').advisoryAgeSeconds;
  const held = review.scopes.filter(scope => scope.issue);
  return <Bench caption="A record counts only if it belongs to build R42.">
    <PlotStage formula="candidate R42 for production" status={review.eligible ? 'May be released' : 'Hold the release'} tone={review.eligible ? 'success' : 'danger'}>
      <Drawing height={290} maxWidth={560} label={review.eligible ? 'All four records fit candidate R42.' : `Hold: ${held.map(scope => `${recordNames[scope.id]}, ${issueText[scope.issue]}`).join('. ')}.`}>
        {width => {
          const target = width - 62;
          const scale = seconds => 12 + seconds / 100000 * (width - 24);
          return <>
            <Cell x={target} y={58} w={54} h={70} tone={review.eligible ? tone.good : tone.idle} strong>R42</Cell>
            {review.scopes.map((scope, index) => {
              const y = 8 + index * 44;
              const record = packet.records.find(item => item.scope === scope.id);
              const colour = scope.issue ? tone.bad : tone.good;
              return <g key={scope.id}>
                <Cell x={8} y={y} w={106} h={32} tone={record ? tone.sealed : tone.bad} dash={record ? undefined : '5 4'}>{recordNames[scope.id]}</Cell>{record && <Cell x={114} y={y} w={38} h={32} tone={record.digest === releaseCandidate.digest ? tone.good : tone.bad} strong>{record.digest.slice(-3)}</Cell>}
                {scope.issue ? <Cross x={164} y={y + 16} size={5} /> : <path d={`M154 ${y + 16}C${target - 20} ${y + 16} ${target - 24} 93 ${target - 3} 93`} fill="none" stroke={colour} strokeWidth="2.2" />}
              </g>;
            })}
            <Head x={12} y={206}>Age of the list of known problems</Head>
            <rect x={12} y={216} width={scale(advisoryLimitSeconds) - 12} height="18" fill={tone.good} fillOpacity=".15" stroke={tone.good} /><rect x={scale(advisoryLimitSeconds)} y={216} width={scale(100000) - scale(advisoryLimitSeconds)} height="18" fill={tone.bad} fillOpacity=".15" stroke={tone.bad} />
            <path d={`M${scale(advisoryLimitSeconds)} 210V240`} stroke={tone.limit} strokeWidth="2.6" /><circle cx={scale(age)} cy="225" r="6" fill={age > advisoryLimitSeconds ? tone.bad : tone.good} />
            <Note x={width - 12} y={256} anchor="end" tone={tone.limit}>limit: 86,400 s</Note><Note x={12} y={278} anchor="start" tone={age > advisoryLimitSeconds ? tone.bad : c.ink}>{age.toLocaleString('en-GB')} s old</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Evidence">
      <Select name="Release evidence packet" value={caseId} onChange={setCaseId} options={evidenceCases.map(item => [item.id, item.id === 'sealed' ? 'All four fit' : item.label])} />
    </ControlGroup>
    <Result items={[['Records that fit', `${4 - held.length} of 4`], ['Who can fix it', held[0]?.owner ?? 'nobody needed']]}>
      {review.eligible ? 'All four records belong to R42, passed, and are recent enough.' : `Hold the release because of the record “${recordNames[held[0].id]}”: ${{ 'Missing evidence': 'nobody has checked it yet.', 'Artifact mismatch': 'the check was good, but it looked at R41.', 'Stale advisory snapshot': `the list is ${(age - advisoryLimitSeconds).toLocaleString('en-GB')} seconds over the limit.` }[held[0].issue]}`}
    </Result>
  </Bench>;
}

export function ValidatorLab() {
  const [id, setId] = useState('correct');
  const { accepted, wrong, tried } = surveyValidator(id);
  return <Bench caption="Counts from 0 to 33 across, sizes from 0 to 128 bytes upwards.">
    <PlotStage formula={`${tried.toLocaleString('en-GB')} pairs tried`} status={wrong.length ? `${plural(wrong.length, 'wrong answer')}` : 'Every answer is right'} tone={wrong.length ? 'danger' : 'success'}>
      <Legend items={[['Accepted, right', tone.good], ['Wrong answer', tone.bad]]} />
      <Drawing height={328} maxWidth={420} label={`${validators[id].label}: ${accepted.length} pairs accepted, ${wrong.length} wrong.`}>
        {width => {
          const left = 38;
          const cell = (width - left - 8) / mapCounts;
          const x = count => left + count * cell;
          const y = bytes => 12 + (mapBytes - 1 - bytes) * 2.2;
          const mark = pairs => pairs.map(([count, bytes]) => `M${x(count).toFixed(2)} ${y(bytes).toFixed(2)}h${(cell - 0.6).toFixed(2)}v2h-${(cell - 0.6).toFixed(2)}Z`).join('');
          const bad = new Set(wrong.map(pair => pair.join()));
          const single = wrong.length === 1 ? wrong[0] : null;
          return <>
            <rect x={left} y="12" width={cell * mapCounts} height={mapBytes * 2.2} fill={c.plot} stroke={c.axis} />
            {wrong.length > 0 && <path d={mark(wrong)} fill={tone.bad} fillOpacity=".7" />}<path d={mark(accepted.filter(pair => !bad.has(pair.join())))} fill={tone.good} />
            {single && <><circle cx={x(single[0]) + cell / 2} cy={y(single[1]) + 1} r="8" fill="none" stroke={tone.bad} strokeWidth="2.4" /><Note x={x(single[0]) - 8} y={y(single[1]) + 14} anchor="end" tone={tone.bad}>32 with 128 is refused</Note></>}
            {[0, 64, 128].map(bytes => <Note key={bytes} x={left - 5} y={y(bytes) + 6} anchor="end" mono>{bytes}</Note>)}{[0, 16, 32].map(count => <Note key={count} x={x(count) + cell / 2} y={312} mono>{count}</Note>)}
            <Note x={x(8) + cell / 2} y={325}>samples</Note><Note x={left + 6} y={y(118)} anchor="start">bytes</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Rule under test">
      <Segmented label="Validator" value={id} onChange={setId} options={Object.entries(validators).map(([key, item]) => [key, item.label])} />
    </ControlGroup>
    <Result items={[['Accepted', accepted.length.toLocaleString('en-GB')], ['Wrong', wrong.length.toLocaleString('en-GB')]]}>
      {id === 'correct' ? 'Only 32 pairs are accepted: one size for each count from 1 to 32.' : id === 'limit' ? 'One wrong answer in 4,386. A test of 8 samples would never find it, a test at the limit does.' : 'Each count accepts every size. A test with only correct batches would not notice.'}
    </Result>
  </Bench>;
}

export function FindingLab() {
  const [aPresent, setAPresent] = useState(false);
  const [bExploited, setBExploited] = useState(false);
  const findings = orderFindings([
    { id: 'A', score: 9.1, present: aPresent, reachable: true, exploited: false },
    { id: 'B', score: 6.4, present: true, reachable: true, exploited: bExploited },
  ]);
  const first = findings[0].id;
  return <Bench caption="The bar shows the severity score from 0 to 10. Both findings are invented.">
    <PlotStage formula="which one first?" status={`Finding ${first} first`} tone="signal">
      <Drawing height={250} maxWidth={520} label={`Finding ${first} comes first. Finding A is ${aPresent ? 'in' : 'not in'} the image. Finding B is ${bExploited ? '' : 'not '}known to be exploited.`}>
        {width => findings.map((finding, index) => {
          const y = 6 + index * 122;
          const live = finding.present;
          const colour = live ? tone.bad : tone.idle;
          return <g key={finding.id}>
            <rect x="8" y={y} width={width - 16} height="112" rx="6" fill={index === 0 ? tone.bad : tone.idle} fillOpacity={index === 0 ? 0.08 : 0.04} stroke={index === 0 ? tone.bad : tone.idle} strokeWidth={index === 0 ? 2.2 : 1.4} />
            <Disc x={28} y={y + 24} r={12} tone={tone.limit} strong>{index + 1}</Disc><Head x={48} y={y + 29}>Finding {finding.id}</Head>
            <rect x={width - 118} y={y + 16} width="100" height="14" fill={tone.limit} fillOpacity=".1" stroke={tone.limit} /><rect x={width - 118} y={y + 16} width={finding.score * 10} height="14" fill={tone.limit} fillOpacity=".5" /><Note x={width - 18} y={y + 46} anchor="end">score {finding.score}</Note>
            <Person x={34} y={y + 72} tone={tone.open} />{live ? <Arrow x1={56} y1={y + 72} x2={width - 130} y2={y + 72} color={tone.bad} width={2.8} /> : <path d={`M56 ${y + 72}H${width - 132}`} stroke={c.axis} strokeWidth="1.8" strokeDasharray="4 4" />}
            <Cell x={width - 122} y={y + 56} w={104} h={32} tone={colour} strong={live} dash={live ? undefined : '4 3'}>{live ? 'in the image' : 'not there'}</Cell>
            <Note x={18} y={y + 104} anchor="start" tone={finding.exploited ? tone.bad : c.muted}>{finding.exploited ? 'already used in real attacks' : live ? 'can be reached' : 'nothing to reach'}</Note>
          </g>;
        })}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Facts">
      <ChipToggle label="A’s component is in the image" checked={aPresent} onChange={setAPresent} />
      <ChipToggle label="B is known to be exploited" checked={bExploited} onChange={setBExploited} />
    </ControlGroup>
    <Result>
      {!aPresent ? 'A has the higher score, but there is nothing here to repair. B is in use and can be reached.' : bExploited ? 'Both can be reached. B has the lower score, but it is already being used in attacks.' : 'Now both can be reached and neither is known to be exploited. The higher score decides.'}
    </Result>
  </Bench>;
}

const percent = value => `${value.toLocaleString('en-GB', { maximumFractionDigits: 1 })}%`;

export function DenialLab() {
  const [denied, setDenied] = useState(12);
  const [attempts, setAttempts] = useState(40);
  const [lost, setLost] = useState(0);
  const { low, high } = denialRange({ denied, attempts, lost });
  const range = lost ? `${percent(low)} to ${percent(high)}` : percent(low);
  return <Bench caption="One square is one export attempt. A lost event was an attempt whose result nobody knows.">
    <PlotStage formula={`${denied} of ${attempts} refused`} status={range} tone={low > 7.5 ? 'signal' : 'primary'}>
      <Legend items={[['Refused', tone.bad], ['Allowed', tone.good], ['Lost', tone.limit]]} />
      <Drawing height={228} maxWidth={520} label={`This hour ${range} of attempts were refused. Before it was 7.5%.`}>
        {width => {
          const step = (width - 16) / 20;
          const grid = (y, total, refused, unknown) => Array.from({ length: total }, (_, index) => { const colour = index < refused ? tone.bad : index < refused + unknown ? tone.limit : tone.good; return <rect key={index} x={8 + (index % 20) * step} y={y + Math.floor(index / 20) * 17} width={step - 2} height="14" rx="2" fill={colour} fillOpacity={index < refused ? 0.75 : index < refused + unknown ? 0.12 : 0.16} stroke={colour} strokeDasharray={index >= refused && index < refused + unknown ? '3 2' : undefined} />; });
          const x = value => 14 + value / 100 * (width - 38);
          return <>
            <Head y={16}>Before: 3 of 40</Head>{grid(24, 40, 3, 0)}<Head y={80}>This hour</Head>{grid(88, attempts, denied, lost)}
            <path d={`M${x(0)} 190H${x(100)}`} stroke={c.axis} strokeWidth="1.8" />{[0, 25, 50, 75, 100].map(value => <g key={value}><path d={`M${x(value)} 185v10`} stroke={c.axis} strokeWidth="1.6" /><Note x={x(value)} y={212} mono>{value}%</Note></g>)}
            <path d={`M${x(7.5)} 174V196`} stroke={c.ink} strokeWidth="2.6" /><Note x={x(7.5)} y={170} tone={c.ink}>before</Note>
            {lost > 0 && <path d={`M${x(low)} 190H${x(high)}`} stroke={tone.limit} strokeWidth="9" strokeOpacity=".7" />}<circle cx={x(low)} cy="190" r="6" fill={tone.bad} />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="This hour">
      <Slider name="Refused" min={0} max={30} value={denied} onChange={setDenied} />
      <Slider name="Attempts" min={40} max={80} step={5} value={attempts} onChange={setAttempts} />
      <Slider name="Lost events" min={0} max={10} value={lost} onChange={setLost} />
    </ControlGroup>
    <Result items={[['Before', '7.5%'], ['This hour', range]]}>
      {lost ? `The result of ${plural(lost, 'attempt')} is unknown. If all of them were refused, the rate is ${percent(high)}.` : low > 7.5 ? 'The rate is higher than before. Look for the reason: a wrong setting, a changed rule, or something else.' : 'The rate is not higher than before.'}
    </Result>
  </Bench>;
}
