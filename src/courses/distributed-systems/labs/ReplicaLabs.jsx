import React, { useState } from 'react';
import {
  Arrow, c, Cell, ChipToggle, ControlGroup, Cross, Device, Drawing, Label, LaneLab, LanePlayback, Lanes, lanesHeight, Legend, Note, Outcome, PlotStage, Segmented,
  Select, Slider, tone, useMoments,
} from './kit.jsx';
import { electionHistory, fencingHistory, quorumOverlap, replicaHistory, voterGroups } from './models.js';

const tones = { copy: tone.stored, ask: tone.request, request: tone.request, append: tone.stored, reply: tone.reply, answer: tone.reply };

/** Arrow between two nodes of a row. Neighbours get a straight arrow and the outer pair an arc over the middle one. */
function Hop({ xs, y, from, to, kind, lost, lift = 46 }) {
  const [x1, x2] = [xs[from], xs[to]];
  const sign = Math.sign(x2 - x1);
  const colour = lost ? tone.fault : tones[kind];
  if (Math.abs(from - to) === 1) {
    const end = lost ? x1 + (x2 - x1) * 0.42 : x2 - sign * 24;
    return <g><Arrow x1={x1 + sign * 24} y1={y} x2={end} y2={y} color={colour} width={2.4} dashed={lost ? '5 4' : undefined} />{lost && <Cross x={x1 + (x2 - x1) * 0.52} y={y} />}</g>;
  }
  const top = y - lift;
  const middle = (x1 + x2) / 2;
  const [start, end] = lift > 50 ? [x1 - sign * 4, x2 + sign * 4] : [x1 + sign * 8, x2 - sign * 8];
  return lost ? <g><path d={`M${x1 + sign * 8} ${y - 22}Q${x1 + sign * 16} ${top} ${middle - sign * 10} ${top}`} fill="none" stroke={colour} strokeWidth="2.4" strokeDasharray="5 4" /><Cross x={middle + sign * 4} y={top} /></g>
    : <g><path d={`M${start} ${y - 22}Q${start + sign * 8} ${top} ${middle} ${top}Q${end - sign * 8} ${top} ${end - sign * 2} ${y - 32}`} fill="none" stroke={colour} strokeWidth="2.4" />
      <Arrow x1={end - sign * 3} y1={y - 36} x2={end} y2={y - 22} color={colour} width={2.4} /></g>;
}

const columns = width => [Math.max(52, width * 0.17), width / 2, width - Math.max(52, width * 0.17)];

export function QuorumLab() {
  const [replicas, setReplicas] = useState(3);
  const [written, setWritten] = useState(2);
  const [read, setRead] = useState(2);
  const w = Math.min(written, replicas);
  const r = Math.min(read, replicas);
  const shared = quorumOverlap(replicas, w, r);
  const change = value => { setReplicas(value); setWritten(Math.min(written, value)); setRead(Math.min(read, value)); };
  return <LaneLab caption="Each circle is one replica. The solid ring holds the replicas that stored the write. The dashed ring holds the replicas that answer the read.">
    <PlotStage formula={`${w} + ${r} ${w + r > replicas ? '>' : w + r === replicas ? '=' : '<'} ${replicas}`} status={shared ? 'Must overlap' : 'Can miss'} tone={shared ? 'success' : 'danger'}>
      <Drawing height={176} maxWidth={620} label={`${w} of ${replicas} replicas stored the write and ${r} answer the read. At least ${shared} are in both sets.`}>
        {width => {
          const step = Math.min(72, (width - 56) / Math.max(1, replicas - 1));
          const x = index => width / 2 + (index - (replicas - 1) / 2) * step;
          const size = Math.min(15, step / 2 - 5);
          return <>
            <Label x={Math.max(60, (x(0) + x(w - 1)) / 2)} y={28} size={13} tone={tone.request}>stored the write</Label>
            <Label x={Math.min(width - 60, (x(replicas - r) + x(replicas - 1)) / 2)} y={158} size={13} tone={tone.reply}>answer the read</Label>
            {Array.from({ length: replicas }, (_, index) => {
              const [has, asked] = [index < w, index >= replicas - r];
              return <g key={index}><circle cx={x(index)} cy={90} r={size} fill={has ? tone.stored : c.plot} fillOpacity={has ? 0.35 : 1} stroke={has && asked ? tone.stored : tone.machine} strokeWidth={has && asked ? 3.4 : 2} />
                <Label x={x(index)} y={95} size={13} mono halo="none">{has ? 'v2' : 'v1'}</Label></g>;
            })}
            <rect x={x(0) - size - 8} y={90 - size - 14} width={x(w - 1) - x(0) + size * 2 + 16} height={size * 2 + 28} rx="24" fill="none" stroke={tone.request} strokeWidth="2.4" />
            <rect x={x(replicas - r) - size - 5} y={90 - size - 10} width={x(replicas - 1) - x(replicas - r) + size * 2 + 10} height={size * 2 + 20} rx="21" fill="none" stroke={tone.reply} strokeWidth="2.4" strokeDasharray="6 4" />
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Sets">
      <Slider name="Replicas" value={replicas} min={3} max={7} onChange={change} />
      <Slider name="Copies that stored the write" value={w} min={1} max={replicas} onChange={setWritten} />
      <Slider name="Replicas that answer the read" value={r} min={1} max={replicas} onChange={setRead} />
    </ControlGroup>
    <Outcome items={[['Shared in the worst case', shared], ['Smallest safe read set', replicas - w + 1], ['Replicas that may be down during a write', replicas - w], ['Stored copies that may fail', w - 1]]}>
      {shared ? `However the sets are chosen, at least ${shared === 1 ? 'one replica' : shared + ' replicas'} in the read set ${shared === 1 ? 'has' : 'have'} the new version v2.`
        : 'All replicas in the read set can still hold the old version v1.'}
    </Outcome>
  </LaneLab>;
}

export function ReplicaLab() {
  const [links, setLinks] = useState('healthy');
  const [two, setTwo] = useState(false);
  const frames = replicaHistory(links === 'partition', two);
  const clock = useMoments(frames.map((_, index) => index + 1), { rate: 0.7, initial: 3 });
  const step = Math.max(1, Math.floor(clock.time + 1e-6));
  const frame = frames[step - 1];
  const reading = frame.readVersion === undefined ? 'not asked' : frame.readVersion === null ? 'no answer' : 'version ' + frame.readVersion;
  const stale = frame.readVersion !== undefined && frame.readVersion !== null && frame.readVersion < Math.max(...frame.copies);
  const change = setter => value => { setter(value); clock.reset(); };
  return <LaneLab caption="A is the only writer and needs two saved copies before it confirms. The reader is connected to C. Repair copies the newest version in one step.">
    <ControlGroup title="Links and reads">
      <Select name="Replica links" value={links} onChange={change(setLinks)} options={[['healthy', 'All reachable'], ['partition', 'C isolated']]} />
      <ChipToggle label="Require two replicas for reads" checked={two} onChange={change(setTwo)} />
    </ControlGroup>
    <PlotStage formula="three copies, one reader" status={frame.readVersion === undefined ? frame.partitioned ? 'C cut off' : 'Links up' : frame.readVersion === null ? 'No answer' : stale ? 'Old value' : 'Current value'} tone={frame.readVersion === null || frame.partitioned ? 'signal' : 'success'}>
      <Drawing height={252} maxWidth={620} label={`${frame.label} A has version ${frame.copies[0]}, B version ${frame.copies[1]} and C version ${frame.copies[2]}. The reader has ${reading}.`}>
        {width => {
          const xs = columns(width);
          const y = 92;
          return <>
            {frame.partitioned && <><path d={`M${(xs[1] + xs[2]) / 2} 16V150`} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 5" /><Label x={width - 8} y={18} anchor="end" size={13} tone={tone.fault}>no link</Label></>}
            {xs.map((x, index) => <Device key={index} kind="database" x={x} y={y} tone={frame.copies[index] === Math.max(...frame.copies) ? tone.stored : tone.fault} label={['Writer A', 'Replica B', 'Replica C'][index]} size={13} />)}
            {xs.map((x, index) => <Label key={index} x={x} y={y + 6} size={13} mono halo="none">{'v' + frame.copies[index]}</Label>)}
            {(frame.messages ?? []).filter(({ from }) => from !== 3).map(message => <Hop key={message.from + '-' + message.to} xs={xs} y={y} {...message} />)}
            {frame.readVersion !== undefined && <Arrow x1={xs[2] - 9} y1={198} x2={xs[2] - 9} y2={136} color={tone.request} width={2.4} />}
            {typeof frame.readVersion === 'number' && <Arrow x1={xs[2] + 9} y1={136} x2={xs[2] + 9} y2={198} color={stale ? tone.fault : tone.reply} width={2.4} />}
            <Cell x={xs[2] - 44} y={202} w={88} h={34} tone={frame.readVersion === null ? tone.limit : stale ? tone.fault : typeof frame.readVersion === 'number' ? tone.reply : tone.machine} strong={frame.readVersion !== undefined}>{reading}</Cell>
            <Label x={xs[2] - 54} y={224} anchor="end" size={13} weight={700}>Reader</Label>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`Step ${step} of ${frames.length}`} />
    <Outcome quiet={clock.playing} items={[['Write copies', frame.writeCopies], ['Write confirmed', frame.writeCopies >= 2 ? 'Yes' : 'Not yet'], ['Read at C', reading]]}>{frame.label}{stale ? ' That version is already out of date.' : ''}</Outcome>
  </LaneLab>;
}

export function VoterLab() {
  const [voters, setVoters] = useState(5);
  const [cutOff, setCutOff] = useState(2);
  const [stopped, setStopped] = useState(0);
  const cut = Math.min(cutOff, Math.floor(voters / 2));
  const lost = Math.min(stopped, voters);
  const { need, canLose, groups } = voterGroups({ voters, cutOff: cut, stopped: lost });
  const winner = groups.find(({ canDecide }) => canDecide);
  return <LaneLab caption="Voters in one frame can reach each other. A cross marks a stopped voter. Voters stop on the larger side first.">
    <PlotStage formula={`majority of ${voters} is ${need}`} status={winner ? 'One side can decide' : 'No side can decide'} tone={winner ? 'success' : 'danger'}>
      <Drawing height={148} maxWidth={620} label={groups.map(({ size, live, canDecide }) => `A group of ${size} with ${live} running voters ${canDecide ? 'can' : 'cannot'} decide.`).join(' ')}>
        {width => {
          const gap = groups.length > 1 ? 30 : 0;
          const step = Math.min(64, (width - 24 - gap) / voters);
          let x = (width - step * voters - gap) / 2;
          return groups.map(({ size, live, canDecide }, group) => {
            const left = x;
            x += size * step + gap;
            const colour = canDecide ? tone.reply : tone.machine;
            const middle = left + size * step / 2;
            return <g key={group}>
              <rect x={left} y="34" width={size * step} height="64" rx="12" fill={colour} fillOpacity=".1" stroke={colour} strokeWidth="2" strokeDasharray={canDecide ? undefined : '5 4'} />
              {Array.from({ length: size }, (_, index) => <g key={index}>
                <circle cx={left + (index + 0.5) * step} cy="66" r={Math.min(14, step / 2 - 4)} fill={index < live ? colour : c.plot} fillOpacity={index < live ? 0.35 : 1} stroke={index < live ? colour : tone.fault} strokeWidth="2.2" strokeDasharray={index < live ? undefined : '3 3'} />
                {index >= live && <Cross x={left + (index + 0.5) * step} y={66} size={5} />}
              </g>)}
              <Label x={middle} y={22} size={13} weight={700}>{live}</Label>
              <Label x={middle} y={120} size={13} tone={canDecide ? tone.reply : c.muted}>{canDecide ? 'decides' : 'waits'}</Label>
            </g>;
          });
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The group">
      <Slider name="Voters" value={voters} min={3} max={7} onChange={setVoters} />
      <Slider name="Voters cut off" value={cut} min={0} max={Math.floor(voters / 2)} onChange={setCutOff} />
      <Slider name="Voters stopped" value={lost} min={0} max={voters} onChange={setStopped} />
    </ControlGroup>
    <Outcome items={[['Votes needed', need], ['Voters it can lose without a split', canLose], ['Running voters on each side', groups.map(({ live }) => live).join(' and ')]]}>
      {winner ? `The side with ${winner.live} running voters has the ${need} it needs. ${groups.length > 1 ? 'The other side must wait.' : ''}`
        : `Neither side has ${need} running voters that can reach each other, so nothing new is decided. Earlier decisions stay safe.`.replace('Neither side has', groups.length > 1 ? 'Neither side has' : 'The group does not have')}
    </Outcome>
  </LaneLab>;
}

export function ElectionLab() {
  const [scenario, setScenario] = useState('healthy');
  const frames = electionHistory(scenario);
  const clock = useMoments(frames.map((_, index) => index + 1), { rate: 0.7 });
  const step = Math.max(1, Math.floor(clock.time + 1e-6));
  const frame = frames[step - 1];
  const candidate = scenario === 'healthy' ? 0 : 1;
  const election = scenario === 'healthy' || step > 2;
  // The model counts copies. The first is always the leader's own, and the reachable voters follow.
  const holders = scenario === 'healthy' ? [0, 1, 2] : [1, 2];
  const entry = index => {
    const old = scenario !== 'healthy' && index === 0 && step >= 2;
    if (old) return { text: '1/1', colour: tone.fault };
    if (election && holders.slice(0, frame.copies).includes(index)) return { text: '1/' + frame.term, colour: frame.committed ? tone.reply : tone.stored };
    return null;
  };
  const messages = frame.messages ?? [];
  return <LaneLab caption="Each server has a role, a term and one place in its log. An entry is written as index/term. Dashed arrows with a cross are messages that never arrive.">
    <ControlGroup title="Who can be reached"><Select name="Voter reachability" value={scenario} onChange={value => { setScenario(value); clock.reset(); }}
      options={[['healthy', 'All reachable'], ['partition', 'Old leader isolated'], ['unavailable', 'A isolated; C down']]} /></ControlGroup>
    <PlotStage formula="two votes of three" status={frame.committed ? 'Committed' : frame.roles[candidate] === 'Leader' ? 'New leader' : election && frame.votes ? `${frame.votes} vote${frame.votes === 1 ? '' : 's'}` : 'Before the election'} tone={frame.committed ? 'success' : frame.roles[candidate] === 'Leader' ? 'primary' : 'signal'}>
      <Drawing height={236} maxWidth={620} label={`${frame.label} ${frame.roles.map((role, index) => `Voter ${'ABC'[index]}: ${role}.`).join(' ')}`}>
        {width => {
          const xs = columns(width);
          return <>
            {frame.isolated && <><path d={`M${(xs[0] + xs[1]) / 2} 18V226`} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 5" /><Label x={8} y={20} anchor="start" size={13} tone={tone.fault}>no link</Label></>}
            {messages.map(message => <Hop key={message.from + '-' + message.to} xs={xs} y={86} lift={48} {...message} />)}
            {frame.roles.map((role, index) => {
              const off = role === 'Unavailable';
              const leads = role.startsWith('Leader');
              const colour = off ? tone.fault : leads ? tone.reply : role === 'Candidate' ? tone.request : tone.machine;
              const stored = entry(index);
              const term = off ? null : scenario === 'healthy' ? frame.term : index === 0 ? 1 : election ? frame.term : 1;
              return <g key={index}>
                <circle cx={xs[index]} cy="86" r="19" fill={c.plot} stroke={colour} strokeWidth={leads ? 4 : 2.4} strokeDasharray={off ? '4 4' : undefined} />
                {off ? <Cross x={xs[index]} y={86} /> : <Label x={xs[index]} y={91} size={14} weight={700} halo="none">{'ABC'[index]}</Label>}
                <Label x={xs[index]} y={126} size={13}>{off ? 'C is down' : leads ? 'Leader' : role}</Label>
                {term !== null && <Note x={xs[index]} y={144} mono>{'term ' + term}</Note>}
                <Cell x={xs[index] - 26} y={158} w={52} h={30} mono tone={stored ? stored.colour : tone.machine} strong={Boolean(stored)} dash={stored ? undefined : '3 3'}>{stored?.text}</Cell>
                {stored && <Note x={xs[index]} y={206}>{stored.colour === tone.fault ? 'old' : frame.committed ? 'safe' : 'saved'}</Note>}
              </g>;
            })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <LanePlayback clock={clock} readout={`Step ${step} of ${frames.length}`} />
    <Outcome quiet={clock.playing} items={[['Term in focus', frame.term], ['Votes', frame.votes],
      [frame.term ? 'Copies of term ' + frame.term + ', index 1' : 'Entry copies', frame.copies], ['Committed', frame.committed ? 'Yes' : 'No']]}>
      {frame.label}{frame.isolated && frame.term === 2 ? ' A still holds its uncommitted term 1 entry at index 1.' : ''}
    </Outcome>
  </LaneLab>;
}

export function FencingLab() {
  const [pause, setPause] = useState(30);
  const [check, setCheck] = useState(true);
  const { wakes, leaseEnds, writes } = fencingHistory({ pause, check });
  const late = writes.find(({ worker }) => worker === 'A');
  const last = writes.at(-1);
  const damage = late.accepted && late.at > 25;
  return <LaneLab caption="The store keeps the highest token it has seen. Tokens 14 and 15 are numbers from the lease service, which gives a larger one to every new owner.">
    <PlotStage formula="who may write?" status={!late.accepted ? 'Late write refused' : damage ? 'Newer work overwritten' : late.lateOwner ? 'Late write slipped in' : 'A was in time'} tone={damage ? 'danger' : late.lateOwner && late.accepted ? 'signal' : 'success'}>
      <Drawing height={lanesHeight(3, { y: 36, gap: 72, foot: 54 })} maxWidth={660} label={`Worker A wakes at ${wakes} seconds and writes at ${late.at} seconds with token 14. The store ${late.accepted ? 'accepts' : 'refuses'} it. The store ends with the work of ${last.accepted ? last.worker : 'B'}.`}>
        {width => <Lanes x={70} w={width - 84} y={36} gap={72} foot={54} lanes={[{ name: 'Worker A' }, { name: 'Worker B' }, { name: 'Store' }]} domain={[0, 60]} ticks={[0, 20, 40, 60]} unit="seconds"
          spans={[{ lane: 0, from: 0, to: 5, tone: tone.work }, ...(pause ? [{ lane: 0, from: 5, to: wakes, tone: tone.fault, dash: '3 3', label: pause >= 10 ? 'paused' : undefined }] : [])]}
          marks={[{ at: leaseEnds, label: 'A’s lease ends', lanes: [0, 1] }]}
          messages={writes.map(({ worker, token, at, accepted }) => ({ from: worker === 'A' ? 0 : 1, to: 2, at, arrive: at + 3, tone: accepted ? tone.request : tone.fault, label: String(token), along: worker === 'A' ? 0.25 : 0.5, side: worker === 'A' ? 'right' : 'left' }))}
          events={[{ lane: 1, at: leaseEnds, tone: tone.reply }]}>
          {(px, laneY) => writes.map(({ worker, at, accepted, highest }) => <g key={worker}>
            {accepted ? <circle cx={px(at + 3)} cy={laneY(2)} r="6" fill={tone.stored} stroke={c.plot} strokeWidth="1.6" /> : <Cross x={px(at + 3)} y={laneY(2)} size={7} />}
            <Label x={px(at + 3) + (at > 45 ? 8 : 0)} anchor={at > 45 ? 'end' : 'middle'} y={laneY(2) + (worker === 'A' ? 22 : 40)} size={13} tone={accepted ? tone.stored : tone.fault}>{accepted ? `${worker}, max ${highest}` : 'refused'}</Label>
          </g>)}
        </Lanes>}
      </Drawing>
    </PlotStage>
    <ControlGroup title="The pause and the check">
      <Slider name="Worker A pauses for" value={pause} min={0} max={45} step={5} format={value => value + ' s'} onChange={setPause} />
      <ChipToggle label="Store checks the token" checked={check} onChange={setCheck} />
    </ControlGroup>
    <Outcome items={[['A writes at', late.at + ' s'], ['A’s write is', late.accepted ? 'accepted' : 'refused'], ['Store ends with', damage ? 'A’s old work' : 'B’s work']]}>
      {!late.accepted ? 'The store had already seen token 15, so token 14 is too old.'
        : damage ? 'Nobody compared the tokens. A’s old work replaced the newer work of B.'
          : late.lateOwner ? 'A no longer owned the lease, but B had not written yet. The store could not know about token 15. B’s write then replaced A’s.'
            : 'A finished while it still owned the lease. B wrote later with token 15.'}
    </Outcome>
  </LaneLab>;
}
