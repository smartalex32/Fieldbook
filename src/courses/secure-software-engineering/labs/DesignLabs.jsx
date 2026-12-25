import React, { useState } from 'react';
import {
  Arrow, Barrier, Bench, c, Cell, ChipToggle, ControlGroup, Device, Disc, Drawing, Lines, Note, Page, Person, PlotStage, Result, Segmented, tone, Verdict,
} from '../../../components/lab/SecurityBench.jsx';
import { describeFlow, flowViews } from './flows.js';
import { exposurePaths, readAsNorth, requirementReport } from './lab-models.js';

const stationNames = { north: 'North', south: 'South' };

export function RequirementLab() {
  const [station, setStation] = useState('north');
  const [rule, setRule] = useState(true);
  const value = readAsNorth(station, rule);
  const report = requirementReport(rule);
  const leaked = station === 'south' && value !== null;
  const failed = report.filter(item => !item.passed).length;
  return <Bench caption="The report always runs both cases, whichever request you send.">
    <PlotStage formula={`North viewer asks for ${stationNames[station]}`} status={leaked ? 'Private value given out' : value ? 'Allowed' : 'Denied'} tone={leaked ? 'danger' : 'success'}>
      <Drawing height={232} maxWidth={520} label={`The North viewer asks for the ${stationNames[station]} reading and receives ${value ?? 'nothing'}. ${failed} of 2 test cases failed.`}>
        {width => {
          const gate = width * 0.5;
          const passed = value !== null;
          return <>
            <Person x={44} y={46} label="North viewer" /><Note x={(62 + gate) / 2} y={36} tone={tone.open}>{stationNames[station]}?</Note><Arrow x1={64} y1={46} x2={gate - 12} y2={46} color={tone.open} />
            {rule ? <Barrier x={gate} y={46} open={passed} h={50} /> : <path d={`M${gate} 21V71`} stroke={tone.idle} strokeWidth="2" strokeDasharray="2 8" />}
            <Note x={gate} y={92} tone={rule ? c.ink : tone.bad}>{rule ? 'tenant rule' : 'no rule'}</Note>
            <Arrow x1={gate + 12} y1={46} x2={width - 78} y2={46} color={leaked ? tone.bad : passed ? tone.good : tone.idle} dashed={passed ? undefined : '4 4'} />
            <Cell x={width - 72} y={30} w={64} h={32} tone={leaked ? tone.bad : passed ? tone.good : tone.idle} strong={passed} dash={passed ? undefined : '4 3'} mono={passed}>{value ?? 'nothing'}</Cell>
            <Page x={8} y={112} w={width - 16} h={110} tone={failed ? tone.bad : tone.good} title="Test report of rule CW-01">
              {report.map((item, index) => <g key={item.station}>
                <Lines x={18} y={150 + index * 38} anchor="start" gap={15} lines={[`asks for ${stationNames[item.station]}: ${item.got ?? 'nothing'}`, `promised: ${item.expected ?? 'nothing'}`]} tone={c.ink} />
                <Verdict x={width - 32} y={153 + index * 38} ok={item.passed} />
              </g>)}
            </Page>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Request and rule">
      <Segmented label="Reading asked for" value={station} onChange={setStation} options={[['north', 'North'], ['south', 'South']]} />
      <ChipToggle label="Tenant rule" checked={rule} onChange={setRule} />
    </ControlGroup>
    <Result items={[['Answer', value ?? 'nothing'], ['Cases passed', `${2 - failed} of 2`]]}>
      {rule ? station === 'north' ? 'The viewer belongs to North, so the value is returned.' : 'The viewer does not belong to South. The answer contains no value and no detail about it.' : station === 'north' ? 'This answer is still correct. Only the second case of the report shows that the rule is missing.' : 'A North viewer now reads a South value. The denial case of the test finds it.'}
    </Result>
  </Bench>;
}

export function AttackTreeLab() {
  const [answerProtected, setAnswer] = useState(false);
  const [keptOutOfLog, setKept] = useState(false);
  const [logRestricted, setRestricted] = useState(false);
  const paths = exposurePaths({ answerProtected, keptOutOfLog, logRestricted });
  const open = Number(paths.answer) + Number(paths.log);
  return <Bench caption="Red and solid: this condition holds. Green and dashed: it is closed.">
    <PlotStage formula="answer OR (written AND readable)" status={open ? `${open} of 2 paths open` : 'No path left'} tone={open ? 'danger' : 'success'}>
      <Drawing height={246} maxWidth={520} label={`Attack tree. The answer path is ${paths.answer ? 'open' : 'closed'}. The log path is ${paths.log ? 'open' : 'closed'}. Readings ${paths.exposed ? 'can' : 'cannot'} get out.`}>
        {width => {
          const half = (width - 24) / 2;
          const left = 8 + half / 2;
          const right = width - 8 - half / 2;
          const node = (x, y, w, text, live) => <Cell x={x - w / 2} y={y} w={w} h={34} tone={live ? tone.bad : tone.good} strong={live} dash={live ? undefined : '5 4'}>{text}</Cell>;
          const wire = (d, live) => <path d={d} fill="none" stroke={live ? tone.bad : tone.good} strokeWidth={live ? 3 : 1.8} strokeDasharray={live ? undefined : '4 4'} />;
          const middle = width / 2;
          return <>
            {wire(`M${left} 92V70H${middle}`, paths.answer)}{wire(`M${right} 92V70H${middle}`, paths.log)}{wire(`M${middle} 70V42`, paths.exposed)}
            {node(middle, 8, Math.min(190, width - 16), paths.exposed ? 'readings can get out' : 'readings stay private', paths.exposed)}<Disc x={middle} y={68} r={16} tone={tone.limit} strong>OR</Disc>
            {node(left, 92, half, 'in the answer', paths.answer)}{node(right, 92, half, 'through the log', paths.log)}
            {wire(`M${left} 190V158H${right}`, paths.written)}{wire(`M${right} 190V158`, paths.readable)}{wire(`M${right} 158V126`, paths.log)}<Disc x={right} y={156} r={18} tone={tone.limit} strong>AND</Disc>
            {node(left, 190, half, 'value is written', paths.written)}{node(right, 190, half, 'many can read', paths.readable)}
            <Note x={left} y={240}>first condition</Note><Note x={right} y={240}>second condition</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Protections">
      <ChipToggle label="Protect the answer" checked={answerProtected} onChange={setAnswer} />
      <ChipToggle label="Keep readings out of the log" checked={keptOutOfLog} onChange={setKept} />
      <ChipToggle label="Restrict who reads the log" checked={logRestricted} onChange={setRestricted} />
    </ControlGroup>
    <Result>
      {!paths.exposed ? keptOutOfLog && logRestricted ? 'Both paths are closed. The log branch has two protections, so one may fail.' : 'Both paths are closed. The log branch depends on one protection only.' : paths.answer && paths.log ? 'Either path is enough at the OR node. You need to close both.' : paths.log ? 'The answer is safe, but the log still gives the readings away.' : 'The log is safe, but the answer still gives the readings away.'}
    </Result>
  </Bench>;
}

const kinds = { browser: 'laptop', api: 'server', store: 'database', queue: 'database', worker: 'server', archive: 'cloud' };
const shortNames = { browser: 'Browser', api: 'API', store: 'Store', queue: 'Queue', worker: 'Worker', archive: 'Archive' };
const zoneNames = { Destination: 'Outside' };

export function FlowLab() {
  const [viewId, setViewId] = useState('dashboard');
  const [flowId, setFlowId] = useState('request');
  const view = flowViews[viewId];
  const flow = describeFlow(viewId, flowId);
  const { carries } = view.flows.find(item => item.id === flowId);
  const changeView = next => { setViewId(next); setFlowId(flowViews[next].flows[0].id); };
  return <Bench caption="Dashed lines are trust boundaries. The post shows which side makes the check.">
    <PlotStage formula={`${flow.origin.label} to ${flow.destination.label}`} status={flow.crossesBoundary ? 'Crosses a trust boundary' : 'Stays in one zone'} tone={flow.crossesBoundary ? 'signal' : 'primary'}>
      <Drawing height={170} maxWidth={620} label={`${view.label}: ${carries} goes from ${flow.origin.label} to ${flow.destination.label}. The check is made by the ${flow.checkAt === flow.origin.id ? flow.origin.label : flow.destination.label}.`}>
        {width => {
          const { nodes } = view;
          const step = (width - 60) / (nodes.length - 1);
          const xOf = id => 30 + nodes.findIndex(node => node.id === id) * step;
          const zones = [...new Set(nodes.map(node => node.zone))];
          return <>
            {zones.map(zone => { const inside = nodes.filter(node => node.zone === zone); return <Note key={zone} x={(xOf(inside[0].id) + xOf(inside.at(-1).id)) / 2} y={18} anchor="middle" tone={[flow.origin.zone, flow.destination.zone].includes(zone) ? c.ink : c.muted}>{zoneNames[zone] ?? zone}</Note>; })}
            {nodes.slice(1).map((node, index) => node.zone !== nodes[index].zone && <path key={node.id} d={`M${xOf(node.id) - step / 2} 28V134`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 5" />)}
            {nodes.map(node => <Device key={node.id} kind={kinds[node.id]} x={xOf(node.id)} y={92} tone={[flow.origin.id, flow.destination.id].includes(node.id) ? tone.sealed : tone.idle} label={shortNames[node.id]} size={13} labelY={38} scale={0.9} />)}
            {view.flows.map(item => {
              const chosen = item.id === flowId;
              const direction = Math.sign(xOf(item.to) - xOf(item.from));
              const y = 92 + (item.lane ?? 0) * 11;
              // An arrow keeps clear of the post, which may stand at either of its ends.
              const other = flow.checkAt === flow.origin.id ? flow.destination.id : flow.origin.id;
              const gap = (id, end) => id === flow.checkAt && end === other ? 27 : 22;
              return <Arrow key={item.id} x1={xOf(item.from) + gap(item.from, item.to) * direction} y1={y} x2={xOf(item.to) - gap(item.to, item.from) * direction} y2={y} color={chosen ? tone.open : tone.idle} width={chosen ? 3.4 : 1.6} />;
            })}
            {(() => { const from = xOf(flow.origin.id); const to = xOf(flow.destination.id); const direction = Math.sign(to - from); const middle = (from + to) / 2; return <>
              <Barrier x={flow.checkAt === flow.origin.id ? from + 22 * direction : to - 22 * direction} y={92} h={42} />
              <Cell x={Math.max(4, Math.min(width - 92, middle - 44))} y={36} w={88} h={26} tone={tone.open} strong>{carries}</Cell>
            </>; })()}
            <Note x={width / 2} y={160}>on the arrow: what is sent</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Diagram">
      <Segmented label="Monitoring view" value={viewId} onChange={changeView} options={Object.entries(flowViews).map(([id, item]) => [id, item.label])} />
      <Segmented label="Directed flow" value={flowId} onChange={setFlowId} options={view.flows.map(item => [item.id, item.label])} />
    </ControlGroup>
    <Result>{flow.crossesBoundary ? 'Trust changes on this way.' : 'Both ends are in the same zone, and there is still something to check.'} {flow.check}</Result>
  </Bench>;
}
