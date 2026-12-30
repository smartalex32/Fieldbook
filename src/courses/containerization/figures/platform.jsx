import React from 'react';
import { Cross, exchangeTone } from '../../../components/lab/SystemFigure.jsx';
import {
  Bar,
  Box,
  c,
  data,
  Dot,
  Drum,
  Events,
  fault,
  Frame,
  image,
  kernel,
  Label,
  Lock,
  Mark,
  neutral,
  Route,
  run,
  Sheet,
} from './parts.jsx';
import { attempts, drift, evidence, firstRequest, queue, restore } from '../models.js';

export function Delivery() {
  return (
    <>
      <Sheet x={10} y={19} w={175}>
        Commit a1b2c3d
      </Sheet>
      <Route
        points={[
          [185, 41],
          [241, 41],
        ]}
      />
      <Label x={213} y={30} size={14}>
        Build
      </Label>
      <Drum x={242} y={5} w={148} h={72} lines={['Registry', '4f9a…c21']} />
      <Route
        points={[
          [316, 78],
          [316, 106],
        ]}
      />
      {['Staging', 'Production'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 155})`}>
          <Frame x={12} y={108} w={376} h={93} label={s} />
          <Label x={25} y={156} anchor="start">
            4f9a…c21
          </Label>
          <Label x={25} y={184} anchor="start">
            {i ? 'Live' : 'Test'} database
          </Label>
          {Array.from({ length: i ? 3 : 1 }, (_, j) => (
            <g key={j}>
              <rect
                x={191 + 62 * j}
                y={135}
                width={54}
                height={44}
                rx={14}
                fill={run}
                fillOpacity={0.1}
                stroke={run}
              />
              <Label x={218 + 62 * j} y={162} size={14}>
                Pages
              </Label>
            </g>
          ))}
        </g>
      ))}
      <Route
        points={[
          [200, 202],
          [200, 262],
        ]}
        tone={run}
      />
      <Mark x={200} y={231} kind="ok" />
      <Label x={219} y={236} anchor="start">
        Tests pass
      </Label>
    </>
  );
}
export function Release() {
  return <Events steps={['Push', 'Update', 'Ready', 'Request']} rows={[['Known', [true, true, null, null]]]} />;
}
export function Advisory() {
  return (
    <>
      <Label x={200} y={20}>
        Same packages · A, B and C
      </Label>
      {['1 June', '8 June'].map((day, i) => (
        <g key={day} transform={`translate(0 ${44 + i * 73})`}>
          <Label x={10} y={27} anchor="start">
            {day}
          </Label>
          {['A', 'B', 'C'].map((s, j) => (
            <Sheet key={s} x={86 + j * 70} y={0} w={62}>
              {s}
            </Sheet>
          ))}
          {i === 1 && <Cross x={201} y={10} />}
          <Label x={390} y={26} anchor="end">
            {i ? '1 match' : '0 matches'}
          </Label>
        </g>
      ))}
    </>
  );
}
export function Evidence({ model = evidence('D', 'D', 'E') }) {
  return (
    <>
      {['Inventory', 'Signature', 'Build record'].map((s, i) => {
        const ref = model.records[i],
          x = 70 + 130 * i;
        const matches = ref === 'D' && (i !== 1 || model.trusted);
        return (
          <g key={s}>
            <Label x={x} y={20}>
              {s}
            </Label>
            <Label x={x} y={47} tone={matches ? run : fault}>
              {ref}
            </Label>
            {i === 1 && ref !== 'Missing' && (
              <Label x={x} y={70} size={14} tone={model.trusted ? run : fault}>
                by {model.signer}
              </Label>
            )}
            {ref === 'Missing' ? (
              <Dot x={x} y={97} open tone={neutral} />
            ) : (
              <Route
                points={[
                  [x, 82],
                  [x, 100],
                  [ref === 'D' ? 102 : 300, 157],
                ]}
                tone={matches ? run : fault}
                dash={ref === 'E' ? '6 4' : undefined}
              />
            )}
          </g>
        );
      })}
      <Sheet x={16} y={156} w={170} tone={run}>
        Candidate D
      </Sheet>
      <Sheet x={214} y={156} w={170} tone={fault}>
        Other image E
      </Sheet>
      <Mark x={116} y={224} kind={model.allowed ? 'ok' : 'no'} />
      <Label x={136} y={229} anchor="start">
        {model.allowed ? 'Release D' : !model.trusted ? 'Block D · unexpected signer' : 'Block D · check records'}
      </Label>
    </>
  );
}
export function Grants() {
  return (
    <>
      <Frame x={9} y={8} w={382} h={247} label="Namespace · pages" />
      <Box x={22} y={45} w={142} h={58} lines={['Pages', 'Service account']} tone={kernel} />
      <Box x={233} y={45} w={141} h={58} lines={['Role', 'Read config']} />
      <Route
        points={[
          [165, 74],
          [232, 74],
        ]}
        tone={kernel}
      />
      <Label x={200} y={128}>
        RoleBinding
      </Label>
      <path d="M200 78V109" stroke={kernel} strokeWidth={1.5} />
      <Route
        points={[
          [93, 104],
          [93, 157],
        ]}
        tone={run}
      />
      <Route
        points={[
          [93, 139],
          [303, 139],
          [303, 157],
        ]}
        tone={fault}
        dash="4 3"
      />
      <Sheet x={26} y={155} w={151} tone={run}>
        ConfigMap
      </Sheet>
      <Sheet x={234} y={155} w={151} tone={fault}>
        Secret
      </Sheet>
      <Mark x={54} y={223} kind="ok" />
      <Label x={115} y={228}>
        Read allowed
      </Label>
      <Mark x={254} y={223} kind="no" />
      <Label x={318} y={228}>
        Read denied
      </Label>
    </>
  );
}
export function Write() {
  return (
    <>
      <Label x={200} y={20}>
        Viewer process · two writes
      </Label>
      <Route
        points={[
          [156, 32],
          [102, 85],
        ]}
        tone={exchangeTone.request}
      />
      <Route
        points={[
          [244, 32],
          [300, 85],
        ]}
        tone={exchangeTone.request}
      />
      <Cross x={102} y={94} />
      <Mark x={300} y={94} kind="ok" />
      <Label x={102} y={122}>
        Application
      </Label>
      <Drum x={222} y={109} w={156} h={54} lines={['Scratch files']} />
      <Sheet y={170}>Read-only root filesystem</Sheet>
    </>
  );
}
export function Policy() {
  return (
    <>
      <Label x={108} y={20}>
        Outgoing allowed
      </Label>
      <Label x={302} y={20}>
        Incoming rules
      </Label>
      <Frame x={250} y={38} w={139} h={143} label="Database" />
      <Drum x={274} y={82} w={90} h={56} />
      {['Pages', 'Other worker'].map((s, i) => (
        <g key={s}>
          <Box x={10} y={44 + i * 84} w={135} h={42} lines={[s]} />
          <Route
            points={[
              [145, 65 + i * 84],
              [237, 65 + i * 84],
              [i ? 242 : 273, i ? 149 : 103],
            ]}
            tone={exchangeTone.request}
          />
          {i === 1 && <Cross x={250} y={149} />}
        </g>
      ))}
    </>
  );
}
export function Drift({ model = drift(3, 2, true) }) {
  const { desired, manual, after } = model;
  const y = (v) => 184 - 30 * v;
  return (
    <>
      <Label x={12} y={18} anchor="start">
        Copies · dashed target {desired}
      </Label>
      <Label x={388} y={18} anchor="end">
        Repair {model.repair ? 'on' : 'off'}
      </Label>
      {[1, 2, 3, 4, 5].map((n) => (
        <g key={n}>
          <Label x={17} y={y(n) + 5}>
            {n}
          </Label>
          <path d={`M39 ${y(n)}h338`} stroke={c.grid} />
        </g>
      ))}
      <path d={`M189 ${y(desired)}H351V${y(manual)}H189Z`} fill={data} fillOpacity=".17" />
      <path d={`M60 ${y(desired)}H189V${y(manual)}H351V${y(after)}`} fill="none" stroke={image} strokeWidth="3" />
      <path d={`M39 ${y(desired)}h338`} stroke={c.ink} strokeDasharray="4 4" strokeWidth="2" />
      <Dot x={189} y={y(manual)} tone={image} />
      <Dot x={351} y={y(after)} tone={image} />
      {manual !== after && <Dot x={351} y={y(manual)} tone={neutral} open />}
      <Label x={61} y={190}>
        Start
      </Label>
      <Label x={189} y={190}>
        Manual edit
      </Label>
      <Label x={343} y={190}>
        Recheck
      </Label>
    </>
  );
}
export function Loops() {
  return (
    <>
      <Sheet x={64} y={6} w={284}>
        Git · approved commit asks for 3
      </Sheet>
      <Route
        points={[
          [200, 48],
          [200, 86],
        ]}
      />
      <Label x={213} y={72} anchor="start">
        Pull
      </Label>
      <Box x={113} y={87} w={174} h={40} lines={['Delivery agent']} />
      <Route
        points={[
          [112, 107],
          [34, 107],
          [34, 197],
          [104, 197],
        ]}
        dash="5 4"
      />
      <Label x={46} y={153} anchor="start">
        Set 3
      </Label>
      <Route
        points={[
          [296, 197],
          [366, 197],
          [366, 107],
          [288, 107],
        ]}
        tone={run}
      />
      <Label x={353} y={153} anchor="end">
        Read
      </Label>
      <Box x={105} y={176} w={190} h={62} lines={['Database object', '3 wanted · 2 live']} />
      <Route
        points={[
          [200, 239],
          [200, 290],
        ]}
      />
      <Label x={212} y={268} anchor="start">
        Observe
      </Label>
      <Box x={114} y={291} w={172} h={42} lines={['Operator']} />
      <Route
        points={[
          [113, 312],
          [34, 312],
          [34, 224],
          [104, 224],
        ]}
        tone={run}
      />
      <Label x={46} y={272} anchor="start">
        Status
      </Label>
      <Route
        points={[
          [275, 334],
          [275, 366],
        ]}
        dash="5 4"
      />
      <Route
        points={[
          [230, 391],
          [245, 391],
        ]}
        tone={data}
        size={6}
      />
      {[125, 200, 275].map((x, i) => (
        <Drum
          key={x}
          x={x - 29}
          y={367}
          w={58}
          h={48}
          tone={i === 2 ? data : run}
          lines={[i === 2 ? 'New' : 'Live']}
        />
      ))}
      <Label x={200} y={442}>
        Copy data, then join as standby
      </Label>
    </>
  );
}
export function Trace() {
  return (
    <>
      <Label x={200} y={20}>
        One request · 1,000 milliseconds
      </Label>
      {['Pages', 'Renderer', 'Database'].map((s, i) => (
        <g key={s}>
          <Label x={9} y={61 + 47 * i} anchor="start">
            {s}
          </Label>
          <Bar x={100 + 28 * i} y={42 + 47 * i} w={280 - 56 * i} h={28} tone={[image, kernel, data][i]} />
          <Label x={240} y={61 + 47 * i}>
            {1000 - 200 * i} ms
          </Label>
          {i < 2 && (
            <>
              <Route
                points={[
                  [128 + 28 * i, 71 + i * 47],
                  [128 + 28 * i, 88 + i * 47],
                ]}
              />
              <Route
                points={[
                  [352 - 28 * i, 88 + i * 47],
                  [352 - 28 * i, 71 + i * 47],
                ]}
                tone={run}
              />
            </>
          )}
        </g>
      ))}
      <path d="M100 190H380" stroke={neutral} strokeWidth={2} />
      {[0, 200, 400, 600, 800, 1000].map((v) => (
        <g key={v}>
          <path d={`M${100 + v * 0.28} 183v12`} stroke={neutral} />
          <Label x={100 + v * 0.28} y={212} size={13}>
            {v}
          </Label>
        </g>
      ))}
      <Label x={240} y={235}>
        Milliseconds since start
      </Label>
      <Label x={9} y={269} anchor="start" size={14}>
        Critical path
      </Label>
      {[image, kernel, data, kernel, image].map((tone, i) => (
        <Bar key={i} x={[100, 128, 156, 324, 352][i]} y={253} w={i === 2 ? 168 : 28} h={23} tone={tone} />
      ))}
      <Label x={240} y={270} size={14}>
        Database · 600 ms
      </Label>
    </>
  );
}
export function PendingSplit() {
  return (
    <>
      <Events
        steps={['Create', 'Assign', 'Pull', 'Start']}
        rows={[
          ['A', [true, false, null, null]],
          ['B', [true, true, false, null]],
        ]}
      />
      <Label x={12} y={148} anchor="start">
        A · FailedScheduling
      </Label>
      <Label x={12} y={175} anchor="start">
        B · image pull failed
      </Label>
    </>
  );
}
export function Errors() {
  return (
    <>
      <Label x={12} y={21} anchor="start">
        Failures per 500 requests
      </Label>
      {[0, 10, 30, 10].map((v, i) => (
        <g key={i}>
          <Bar x={41 + 91 * i} y={156 - v * 3} w={48} h={v * 3} tone={fault} />
          <Label x={65 + 91 * i} y={145 - v * 3}>
            {v}
          </Label>
          <Label x={65 + i * 91} y={181}>
            Batch {i + 1}
          </Label>
        </g>
      ))}
      <path d="M12 157H388" stroke={neutral} />
      <path d="M110 46V159" stroke={kernel} strokeDasharray="4 4" strokeWidth="2" />
      <Label x={110} y={44}>
        Release
      </Label>
    </>
  );
}
export function Retry({ model = attempts(1, 1) }) {
  const { clients, sends, total } = model;
  return (
    <>
      <Label x={52} y={20}>
        Request
      </Label>
      <Label x={171} y={20}>
        Client tries
      </Label>
      <Label x={326} y={20}>
        Mesh sends
      </Label>
      {Array.from({ length: clients }, (_, i) => {
        const y = 40 + (236 * (i + 0.5)) / clients;
        return (
          <g key={i}>
            <Route
              points={[
                [44, 158],
                [158, y],
              ]}
              tone={exchangeTone.request}
            />
            <Dot x={169} y={y} tone={image} />
            {Array.from({ length: sends }, (_, j) => {
              const end = 40 + (236 * (i * sends + j + 0.5)) / total;
              return (
                <g key={j}>
                  <Route
                    points={[
                      [181, y],
                      [313, end],
                    ]}
                    tone={exchangeTone.request}
                    size={6}
                  />
                  <Cross x={329} y={end} size={5} />
                </g>
              );
            })}
          </g>
        );
      })}
      <Dot x={36} y={158} tone={exchangeTone.request} />
    </>
  );
}
function Loss({ hosts }) {
  return (
    <>
      {hosts.map((counts, i) => (
        <g key={i} transform={`translate(0 ${i * 110})`}>
          {counts.map((n, j) => {
            const w = 368 / counts.length;
            return (
              <g key={j} transform={`translate(${10 + j * (w + 6)} 0)`}>
                <Frame
                  x={0}
                  y={10}
                  w={w}
                  h={82}
                  label={j ? 'Host ' + String.fromCharCode(65 + j) : 'A lost'}
                  tone={j ? run : fault}
                />
                {Array.from({ length: n }, (_, k) => (
                  <g key={k}>
                    <Dot x={(w * (k + 1)) / (n + 1)} y={60} r={13} open={!j} tone={j ? run : neutral} />
                    {!j && <Cross x={(w * (k + 1)) / (n + 1)} y={60} />}
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}
export function Spread() {
  return (
    <Loss
      hosts={[
        [3, 0],
        [2, 1],
      ]}
    />
  );
}
export function Supervisor() {
  return (
    <>
      <Frame x={10} y={6} w={380} h={98} label="One host · A lost" tone={fault} />
      <Box x={26} y={42} w={145} lines={['Supervisor']} tone={neutral} />
      <Cross x={165} y={47} />
      {[224, 284, 344].map((x) => (
        <g key={x}>
          <Dot x={x} y={64} r={16} open tone={neutral} />
          <Cross x={x} y={64} />
        </g>
      ))}
      <Box x={29} y={130} w={176} h={58} lines={['Cluster manager', 'Sees 2 of 3 running']} tone={kernel} />
      <Route
        points={[
          [206, 159],
          [238, 159],
          [238, 203],
          [228, 203],
          [228, 267],
        ]}
        tone={run}
        dash="4 4"
      />
      <Label x={250} y={165} anchor="start">
        Replace
      </Label>
      {['A lost', 'B', 'C'].map((s, i) => (
        <g key={s} transform={`translate(${130 * i} 0)`}>
          <Frame x={10} y={218} w={118} h={104} label={'Host ' + s} tone={i ? run : fault} />
          <Dot x={i === 1 ? 43 : 69} y={285} r={15} open={!i} tone={i ? run : neutral} />
          {!i && <Cross x={69} y={285} />}
          {i === 1 && (
            <circle cx={98} cy={285} r={15} stroke={run} strokeDasharray="4 3" strokeWidth={2} fill="none" />
          )}
        </g>
      ))}
    </>
  );
}
export function Recovery({ model = restore(30, 20, 12) }) {
  const { age, provision, load, time } = model;
  return (
    <>
      <Label x={200} y={19}>
        Minutes before and after loss
      </Label>
      <Label x={155} y={48} tone={fault}>
        RPO 15
      </Label>
      <Label x={290} y={48} tone={fault}>
        RTO 30
      </Label>
      <Bar x={200 - 3 * age} y={72} w={3 * age} tone={data} />
      <Bar x={200} y={72} w={3 * provision} />
      <Bar x={200 + 3 * provision} y={72} w={3 * load} tone={run} />
      {[-15, 30].map((v) => (
        <path key={v} d={`M${200 + v * 3} 56v53`} stroke={fault} strokeWidth={2} strokeDasharray="4 3" />
      ))}
      <path d="M200 56V109" stroke={c.ink} strokeWidth={2} />
      {[-60, -15, 0, 30, 60].map((t) => (
        <Label key={t} x={200 + 3 * t} y={129} size={14}>
          {t}
        </Label>
      ))}
      <Bar x={14} y={148} w={18} h={16} tone={data} />
      <Label x={40} y={161} anchor="start">
        Oldest backup age · {age} min
      </Label>
      <Bar x={14} y={178} w={18} h={16} />
      <Label x={40} y={191} anchor="start">
        Provision · {provision} min
      </Label>
      <Bar x={212} y={178} w={18} h={16} tone={run} />
      <Label x={238} y={191} anchor="start">
        Restore · {load} min
      </Label>
      <Label x={200} y={222}>
        Return in at least {time} min
      </Label>
    </>
  );
}
export function Isolation() {
  return (
    <>
      {['Shared', 'Mediated', 'Guest'].map((s, i) => (
        <g key={s} transform={`translate(${131 * i} 0)`}>
          <Label x={69} y={21}>
            {s}
          </Label>
          <Box x={12} y={38} w={114} h={36} tone={run} lines={['App']} />
          <Route
            points={[
              [69, 75],
              [69, i ? 102 : 265],
            ]}
            tone={exchangeTone.request}
          />
          {i > 0 && (
            <Box x={10} y={103} w={118} h={42} lines={[i === 1 ? 'gVisor kernel' : 'Guest kernel']} tone={kernel} />
          )}
          {i === 1 && (
            <>
              <Route
                points={[
                  [29, 146],
                  [29, 265],
                ]}
                dash="5 4"
                tone={kernel}
              />
              <Label x={39} y={201} size={14} anchor="start">
                Own calls
              </Label>
            </>
          )}
          {i === 2 && (
            <>
              <Route
                points={[
                  [69, 146],
                  [69, 175],
                ]}
              />
              <Box x={8} y={176} w={122} h={54} lines={['Virtual device', 'VM monitor']} tone={data} />
              <Route
                points={[
                  [69, 231],
                  [69, 265],
                ]}
              />
            </>
          )}
        </g>
      ))}
      <Box x={10} y={266} w={380} h={38} lines={['Host kernel']} tone={neutral} />
    </>
  );
}
export function Module() {
  return (
    <>
      <Frame x={10} y={9} w={380} h={130} label="WebAssembly engine" />
      <Sheet x={73} y={43} w={254}>
        WebAssembly module
      </Sheet>
      <Label x={81} y={113}>
        Read file
      </Label>
      <Label x={319} y={113}>
        Open socket
      </Label>
      <Route
        points={[
          [38, 121],
          [38, 208],
        ]}
      />
      <Route
        points={[
          [362, 121],
          [362, 178],
        ]}
      />
      <path d="M9 180H22M54 180H390" stroke={kernel} strokeWidth={3} />
      <Label x={200} y={166}>
        Interfaces the host supplies (WASI)
      </Label>
      <Cross x={362} y={180} />
      <Label x={200} y={205}>
        Host
      </Label>
      <Label x={89} y={232}>
        File supplied
      </Label>
      <Label x={295} y={232}>
        Socket not supplied
      </Label>
    </>
  );
}
export function Move() {
  return (
    <>
      <Label x={83} y={20}>
        ECS
      </Label>
      <Label x={309} y={20}>
        Kubernetes
      </Label>
      <Sheet x={12} y={37} w={147}>
        Image
      </Sheet>
      <Route
        points={[
          [160, 62],
          [228, 62],
        ]}
      />
      <Sheet x={230} y={37} w={158}>
        Same image
      </Sheet>
      {['Load balancer', 'Task role', 'Task volume'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 66})`}>
          <Box x={9} y={105} w={136} h={51} lines={i ? [s] : [s, 'target']} />
          <Route
            points={[
              [146, 137],
              [222, 137],
            ]}
            dash="4 3"
            tone={kernel}
          />
          <Label x={184} y={126} size={14}>
            Rebuild
          </Label>
          <Box
            x={223}
            y={105}
            w={168}
            h={51}
            lines={
              i === 0
                ? ['Service']
                : i === 1
                  ? ['Service account', '+ cloud permissions']
                  : ['Storage claim', 'PVC']
            }
            tone={kernel}
          />
        </g>
      ))}
    </>
  );
}
export function Owners() {
  const rows = [
    ['App and data', 'Team', 'Team', 'Team'],
    ['Permissions', 'Team', 'Team', 'Team'],
    ['Add-ons', 'Team', 'Varies', 'N/A'],
    ['Node patches', 'Team', 'Varies', 'Provider'],
    ['Control plane', 'Team', 'Provider', 'Provider'],
  ];
  return (
    <>
      {['Self-run', 'Managed', 'Managed'].map((s, i) => (
        <g key={i}>
          <Label x={160 + i * 93} y={20} size={14}>
            {s}
          </Label>
          <Label x={160 + i * 93} y={39} size={14}>
            {['cluster', 'cluster', 'execution'][i]}
          </Label>
        </g>
      ))}
      {rows.map(([name, ...owners], i) => (
        <g key={name} transform={`translate(0 ${i * 42})`}>
          <Label x={7} y={74} anchor="start" size={14}>
            {name}
          </Label>
          {owners.map((s, j) => (
            <g key={j}>
              <Bar
                x={116 + 93 * j}
                y={51}
                w={88}
                h={36}
                tone={s === 'Team' ? image : s === 'Provider' ? run : s === 'Varies' ? data : neutral}
              />
              <Label x={160 + 93 * j} y={74} size={14}>
                {s}
              </Label>
            </g>
          ))}
        </g>
      ))}
      <Label x={200} y={282}>
        Varies by mode · N/A means no cluster add-ons
      </Label>
    </>
  );
}
export function Cold({ model }) {
  const { delay, start, work, total, warm } = model ?? firstRequest(false, 7, 1);
  return (
    <>
      <Label x={12} y={20} anchor="start">
        First request · {total} s
      </Label>
      <Label x={388} y={20} anchor="end">
        Limit 2 s
      </Label>
      {[
        [delay, model ? 'Your setting' : 'No warm copy'],
        [0, model ? 'Warm copy' : 'One warm copy'],
      ].map(([v, s], i) => (
        <g key={s} transform={`translate(0 ${48 + 55 * i})`}>
          <Label x={8} y={16} anchor="start" size={14}>
            {s}
          </Label>
          <Bar x={129} y={0} w={18 * v} tone={data} hatched />
          <Bar x={129 + 18 * v} y={0} w={18 * work} tone={run} />
        </g>
      ))}
      <path d="M165 34V139" stroke={fault} strokeWidth={2} strokeDasharray="4 3" />
      {[0, 2, 5, 10, 14].map((t) => (
        <Label key={t} x={129 + 18 * t} y={156}>
          {t}
        </Label>
      ))}
      <Label x={256} y={181}>
        Seconds after the request
      </Label>
      <Label x={200} y={214}>
        {warm ? 'Skipped cold start' : 'Cold start'} {start} s · work {work} s
      </Label>
    </>
  );
}
export function Pilot() {
  return (
    <>
      <Frame x={10} y={45} w={380} h={203} tone={fault} />
      <Label x={55} y={24}>
        Release
      </Label>
      <Label x={162} y={24}>
        Request
      </Label>
      <Route
        points={[
          [55, 31],
          [55, 78],
        ]}
        dash="4 4"
      />
      <Route
        points={[
          [162, 31],
          [162, 62],
          [104, 62],
          [104, 78],
        ]}
        tone={exchangeTone.request}
      />
      <Box x={22} y={79} w={119} lines={['Web']} />
      <Route
        points={[
          [142, 101],
          [235, 101],
        ]}
      />
      <Box x={236} y={79} w={137} lines={['Renderer']} />
      <Route
        points={[
          [81, 124],
          [81, 161],
        ]}
        tone={data}
      />
      <Drum x={20} y={162} w={156} h={65} lines={['Named volume']} />
      <Label x={294} y={201} tone={fault}>
        Pilot host · lost
      </Label>
      <Route
        points={[
          [99, 229],
          [99, 314],
        ]}
        tone={data}
      />
      <Label x={112} y={286} anchor="start">
        Copy · at most 4 h old
      </Label>
      <Drum x={20} y={315} w={163} h={63} lines={['Separate backup']} />
      <Route
        points={[
          [184, 348],
          [286, 348],
        ]}
        tone={run}
      />
      <Label x={235} y={336}>
        Restore
      </Label>
      <Frame x={287} y={317} w={105} h={60} tone={run} />
      <Label x={339} y={353}>
        New host
      </Label>
    </>
  );
}
export function Options() {
  return (
    <>
      {['Pilot · one host', 'Public · managed services'].map((label, i) => (
        <g key={label} transform={`translate(0 ${i * 190})`}>
          <Frame x={8} y={6} w={250} h={144} label={label} labelAnchor="middle" />
          <Box x={17} y={36} w={106} h={48} lines={i ? ['Web', 'Endpoint'] : ['Web']} tone={run} />
          <Box x={133} y={36} w={116} h={48} lines={i ? ['Renderer', 'Queue worker'] : ['Renderer']} tone={run} />
          <Drum x={18} y={93} w={230} h={48} lines={[i ? 'Managed database' : 'Local volume']} />
          <Route
            points={[
              [249, 117],
              [288, 117],
            ]}
            tone={data}
          />
          <Drum x={290} y={77} w={102} h={73} lines={[i ? 'Separate' : 'Off-host', 'backup']} />
          <Label x={200} y={172}>
            {i ? 'Worker lost · platform replaces it' : 'Host lost · restore from backup'}
          </Label>
        </g>
      ))}
      <g transform="translate(0 380)">
        <Label x={8} y={17} anchor="start">
          Regulated · two zones
        </Label>
        {['Zone A', 'Zone B'].map((label, i) => (
          <g key={label} transform={`translate(${i * 136} 0)`}>
            <Frame x={8} y={28} w={114} h={147} label={label} labelAnchor="middle" />
            <Box x={15} y={56} w={100} h={51} lines={['Web', 'Renderer']} tone={run} />
            <Drum x={15} y={116} w={100} h={50} lines={['Data replica']} />
          </g>
        ))}
        <Route
          points={[
            [116, 141],
            [150, 141],
          ]}
          tone={data}
          start
        />
        <Route
          points={[
            [252, 141],
            [288, 141],
          ]}
          tone={data}
        />
        <Drum x={290} y={101} w={102} h={73} lines={['Separate', 'backup']} />
        <Label x={200} y={198}>
          Zone lost · other zone and backup remain
        </Label>
      </g>
    </>
  );
}
export function Queue({ model }) {
  const reference = queue(model?.workers ?? 3, 15);
  const lines = model ? [model, ...(model.arrivals === 15 ? [] : [reference])] : [queue(3, 0), reference];
  const max = model?.maximum ?? 300;
  const y = (n) => 190 - (n * 150) / max;
  return (
    <>
      <Label x={12} y={19} anchor="start">
        Documents waiting
      </Label>
      {model && (
        <Label x={388} y={19} anchor="end">
          Scale · 0 to {max}
        </Label>
      )}
      {(max === 1800 ? [0, 300, 900, 1800] : [0, max / 2, max]).map((v) => (
        <g key={v}>
          <Label x={49} y={y(v) + 5} anchor="end" size={14}>
            {v}
          </Label>
          <path d={`M60 ${y(v)}h315`} stroke={c.grid} />
        </g>
      ))}
      {lines.map(({ finish, remaining }, i) => {
        const end = Math.min(finish ?? 30, 30);
        const tone = i ? run : image;
        return (
          <g key={i}>
            <path
              d={`M60 ${y(300)}L${60 + 10.5 * end} ${y(remaining(end))}`}
              fill="none"
              stroke={tone}
              strokeDasharray={i ? '6 4' : undefined}
              strokeWidth={3}
              opacity={i && model ? 0.7 : 1}
            />
            <Dot x={60 + 10.5 * end} y={y(remaining(end))} tone={tone} />
          </g>
        );
      })}
      {!model && (
        <>
          <Label x={205} y={84} tone={run}>
            15 arrive/min
          </Label>
          <Route
            points={[
              [195, 90],
              [164, 112],
            ]}
            tone={run}
            size={6}
          />
          <Label x={42} y={168} anchor="start" size={13} tone={image}>
            No new work
          </Label>
          <Route
            points={[
              [107, 151],
              [118, 128],
            ]}
            size={6}
          />
        </>
      )}
      {[0, 10, 20, 30].map((v) => (
        <Label key={v} x={60 + v * 10.5} y={216}>
          {v}
        </Label>
      ))}
      <Label x={216} y={241}>
        Minutes after delivery
      </Label>
      {model && (
        <Label x={200} y={270} size={14}>
          {model.workers} {model.workers === 1 ? 'worker' : 'workers'} · {model.arrivals} arrive/min
          {lines.length > 1 ? ' · dashed 15/min' : ''}
        </Label>
      )}
    </>
  );
}
export function ServiceMesh() {
  return (
    <>
      <Box
        x={80}
        y={10}
        w={240}
        h={48}
        lines={['Mesh control plane', 'certificates · routing rules']}
        tone={kernel}
        strong
      />
      <Route
        points={[
          [150, 58],
          [150, 80],
          [96, 80],
          [96, 124],
        ]}
        tone={kernel}
        dash="4 3"
        size={7}
      />
      <Route
        points={[
          [250, 58],
          [250, 80],
          [326, 80],
          [326, 124],
        ]}
        tone={kernel}
        dash="4 3"
        size={7}
      />
      <Label x={200} y={94} size={13} tone={c.muted} weight={550}>
        config + certs
      </Label>
      <Frame x={6} y={100} w={166} h={174} tone={image} label="PAGES" />
      <Frame x={228} y={100} w={166} h={174} tone={run} label="RENDERER" />
      <Box x={18} y={126} w={142} h={50} lines={['Sidecar proxy', 'identity, policy']} tone={kernel} />
      <Box x={240} y={126} w={142} h={50} lines={['Sidecar proxy', 'identity, policy']} tone={kernel} />
      <Box x={18} y={216} w={142} h={44} lines={['pages app', 'calls renderer']} strong />
      <Box x={240} y={216} w={142} h={44} lines={['renderer app']} tone={run} strong />
      <Route
        points={[
          [96, 216],
          [96, 178],
        ]}
      />
      <Label x={90} y={200} anchor="end" size={13} tone={c.muted}>
        outbound
      </Label>
      <Route
        points={[
          [161, 151],
          [239, 151],
        ]}
        tone={run}
        width={3}
        size={8}
      />
      <Lock x={200} y={134} />
      <Label x={200} y={174} size={13} mono tone={run} weight={700}>
        mTLS
      </Label>
      <Route
        points={[
          [304, 176],
          [304, 214],
        ]}
        tone={run}
      />
      <Label x={312} y={200} anchor="start" size={13} tone={c.muted}>
        inbound
      </Label>
      <Label x={200} y={298} size={13.5} tone={c.muted} weight={550}>
        First leg · outbound call captured
      </Label>
      <Label x={200} y={316} size={13.5} tone={c.muted} weight={550}>
        Last leg · inbound call delivered
      </Label>
    </>
  );
}
