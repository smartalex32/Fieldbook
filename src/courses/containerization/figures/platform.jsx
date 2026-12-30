import React from 'react';
import { Cross, Device, exchangeTone } from '../../../components/lab/SystemFigure.jsx';
import {
  Bar,
  Box,
  c,
  Copies,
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
      <Label x={200} y={22}>
        Source commit a1b2c3d
      </Label>
      <Route
        points={[
          [200, 30],
          [200, 58],
        ]}
        dash="4 3"
      />
      <Sheet x={73} w={254} y={55}>
        Built once · 4f9a…c21
      </Sheet>
      {['Staging', 'Production'].map((n, i) => (
        <g key={n}>
          <Route
            points={[
              [200, 98],
              [100 + i * 200, 132],
            ]}
          />
          <Frame x={8 + i * 200} y={136} w={184} h={117} label={n} />
          <Copies x={i ? 235 : 83} y={166} n={i ? 3 : 1} step={47} />
          <Label x={100 + i * 200} y={233}>
            {i ? 'Live database' : 'Test database'}
          </Label>
        </g>
      ))}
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
      {['Inventory', 'Signer', 'Build record'].map((s, i) => {
        const ref = model.records[i];
        const x = 70 + i * 130;
        return (
          <g key={s}>
            <Label x={x} y={22}>
              {s}
            </Label>
            <Label x={x} y={48} tone={ref === 'D' ? run : fault}>
              {ref}
            </Label>
            {ref === 'Missing' ? (
              <Dot x={x} y={72} open tone={neutral} />
            ) : (
              <Route
                points={[
                  [x, 62],
                  [x, 88],
                  [ref === 'D' ? 102 : 300, 142],
                ]}
                tone={ref === 'D' ? run : fault}
                dash={ref === 'E' ? '6 4' : undefined}
              />
            )}
          </g>
        );
      })}
      <Sheet x={16} y={137} w={170} tone={run}>
        Candidate D
      </Sheet>
      <Sheet x={214} y={137} w={170} tone={fault}>
        Other image E
      </Sheet>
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
        Copies · dotted target {desired}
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
      <Box x={113} y={12} w={174} h={40} lines={['Delivery agent']} />
      <Route
        points={[
          [132, 53],
          [65, 53],
          [65, 119],
          [104, 119],
        ]}
        dash="5 4"
      />
      <Label x={78} y={89}>
        Set 3
      </Label>
      <Route
        points={[
          [295, 119],
          [337, 119],
          [337, 52],
          [288, 52],
        ]}
        tone={run}
      />
      <Label x={329} y={89}>
        Read
      </Label>
      <Box x={105} y={99} w={190} h={56} lines={['Database object', '3 wanted · 2 live']} />
      <Route
        points={[
          [214, 156],
          [214, 208],
        ]}
      />
      <Label x={221} y={184} anchor="start">
        Observe
      </Label>
      <Box x={114} y={209} w={172} h={42} lines={['Operator']} />
      <Route
        points={[
          [113, 230],
          [52, 230],
          [52, 143],
          [104, 143],
        ]}
        tone={run}
      />
      <Label x={58} y={194}>
        Status
      </Label>
      <Route
        points={[
          [200, 252],
          [200, 286],
        ]}
        dash="5 4"
      />
      <Copies x={136} y={287} n={3} filled={2} />
      <Label x={273} y={310} anchor="start">
        Add 1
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
    <Loss
      hosts={[
        [3, 0, 0],
        [1, 1, 1],
      ]}
    />
  );
}
export function Recovery({ model = restore(30, 20, 12) }) {
  const { age, provision, load, time } = model;
  return (
    <>
      <Label x={200} y={19}>
        Minutes before and after loss
      </Label>
      <Bar x={200 - 3 * age} y={49} w={3 * age} tone={data} />
      <Bar x={200} y={49} w={3 * provision} />
      <Bar x={200 + 3 * provision} y={49} w={3 * load} tone={run} />
      {[-15, 30].map((v) => (
        <path key={v} d={`M${200 + v * 3} 34v51`} stroke={fault} strokeWidth="2" strokeDasharray="4 3" />
      ))}
      <path d="M200 32V86" stroke={c.ink} strokeWidth="2" />
      {[-60, -15, 0, 30, 60].map((t) => (
        <Label key={t} x={200 + t * 3} y={104} size={14}>
          {t}
        </Label>
      ))}
      <Label x={12} y={136} anchor="start" tone={c.ink}>
        Backup age · {age} min
      </Label>
      <Label x={388} y={136} anchor="end">
        Return ≥ {time} min
      </Label>
      <Label x={200} y={166}>
        Provision {provision} min + restore {load} min
      </Label>
    </>
  );
}
export function Isolation() {
  return (
    <>
      {['Shared', 'Mediated', 'Guest'].map((s, i) => (
        <g key={s} transform={`translate(${i * 131} 0)`}>
          <Label x={69} y={21}>
            {s}
          </Label>
          <Box x={12} y={38} w={114} h={36} tone={run} lines={['App']} />
          <Route
            points={[
              [69, 75],
              [69, i ? 102 : 196],
            ]}
            tone={exchangeTone.request}
          />
          {i > 0 && (
            <>
              <Box x={10} y={103} w={118} h={42} lines={[i === 1 ? 'Mediator' : 'Guest kernel']} tone={kernel} />
              <Route
                points={[
                  [69, 146],
                  [69, 196],
                ]}
                tone={exchangeTone.request}
              />
            </>
          )}
          <Box x={10} y={197} w={118} h={38} lines={[i === 2 ? 'Virtual device' : 'Host kernel']} tone={neutral} />
          <Label x={69} y={267} size={14}>
            {i === 2 ? '1 guest kernel' : '0 guest kernels'}
          </Label>
        </g>
      ))}
    </>
  );
}
export function Module() {
  return (
    <>
      <Label x={200} y={21}>
        WebAssembly module
      </Label>
      {['Read file', 'Open socket'].map((s, i) => (
        <g key={s}>
          <Label x={100 + i * 200} y={57}>
            {s}
          </Label>
          <Route
            points={[
              [100 + i * 200, 67],
              [100 + i * 200, i ? 111 : 149],
            ]}
            tone={exchangeTone.request}
          />
        </g>
      ))}
      <path d="M9 112H84M116 112H390" stroke={kernel} strokeWidth="3" />
      <Cross x={300} y={112} />
      <Label x={100} y={173}>
        File supplied
      </Label>
      <Label x={300} y={173}>
        No interface
      </Label>
    </>
  );
}
export function Move() {
  return (
    <>
      <Label x={80} y={20}>
        Scheduler A
      </Label>
      <Label x={320} y={20}>
        Scheduler B
      </Label>
      <Sheet x={9} y={38} w={147}>
        Image
      </Sheet>
      <Route
        points={[
          [157, 65],
          [239, 65],
        ]}
      />
      <Sheet x={241} y={38} w={147}>
        Same image
      </Sheet>
      {['Discovery', 'Credentials', 'Storage'].map((s, i) => (
        <g key={s}>
          <path
            d={`M314 81V106H${67 + i * 133}V135`}
            stroke={neutral}
            strokeWidth="2"
            fill="none"
            strokeDasharray="5 4"
          />
          <Dot x={67 + i * 133} y={141} open tone={neutral} />
          <Label x={67 + i * 133} y={176}>
            {s}
          </Label>
        </g>
      ))}
    </>
  );
}
export function Owners() {
  return (
    <>
      <Bar y={12} w={376} h={44} tone={kernel} hatched />
      <Label x={200} y={40}>
        Provider · cluster control plane
      </Label>
      {[69, 200, 331].map((x, i) => (
        <g key={x}>
          <Route
            points={[
              [x, 56],
              [x, 97],
            ]}
            dash="5 4"
            tone={kernel}
          />
          <Device kind="server" x={x} y={123} label={`Node ${i + 1}`} />
          <Label x={x} y={180} size={13.5} tone={c.muted}>
            Patches?
          </Label>
        </g>
      ))}
    </>
  );
}
export function Cold({ model = firstRequest(false, 7, 1) }) {
  const { delay, start, work, total } = model;
  return (
    <>
      <Label x={12} y={20} anchor="start">
        First request · {total} s
      </Label>
      <Label x={388} y={20} anchor="end">
        Limit 2 s
      </Label>
      {[
        [delay, 'Selected'],
        [0, 'Warm'],
      ].map(([v, s], i) => (
        <g key={s} transform={`translate(0 ${48 + 55 * i})`}>
          <Label x={10} y={16} anchor="start">
            {s}
          </Label>
          <Bar x={95} y={0} w={20 * v} tone={data} hatched />
          <Bar x={95 + 20 * v} y={0} w={20 * work} tone={run} />
        </g>
      ))}
      <path d="M135 34V139" stroke={fault} strokeWidth="2" strokeDasharray="4 3" />
      {[0, 2, 5, 10, 14].map((t) => (
        <Label key={t} x={95 + t * 20} y={156}>
          {t}
        </Label>
      ))}
      <Label x={200} y={187}>
        Cold start {start} s · work {work} s
      </Label>
    </>
  );
}
export function Pilot() {
  return (
    <>
      <Frame x={10} y={64} w={240} h={216} label="Pilot host · lost" tone={fault} />
      <Label x={71} y={21}>
        Release
      </Label>
      <Route
        points={[
          [71, 31],
          [71, 103],
        ]}
        dash="4 4"
      />
      <Label x={192} y={21}>
        Request
      </Label>
      <Route
        points={[
          [192, 31],
          [192, 91],
          [108, 91],
          [108, 103],
        ]}
        tone={exchangeTone.request}
      />
      <Box x={23} y={105} w={102} h={45} lines={['Web']} />
      <Cross x={116} y={113} />
      <Box x={136} y={105} w={103} h={45} lines={['Renderer']} />
      <Cross x={230} y={113} />
      <Drum x={43} y={188} w={173} h={64} lines={['Named volume']} />
      <Cross x={198} y={206} />
      <Drum x={270} y={85} w={120} h={66} lines={['Separate', 'backup']} />
      <Route
        points={[
          [330, 151],
          [330, 215],
        ]}
        tone={run}
      />
      <Label x={331} y={186}>
        Restore
      </Label>
      <Label x={330} y={241}>
        New host
      </Label>
    </>
  );
}
export function Queue({ model }) {
  const lines = model ? [model] : [queue(3, 0), queue(3, 15)];
  const max = model ? 1800 : 300;
  return (
    <>
      <Label x={12} y={19} anchor="start">
        Documents waiting
      </Label>
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <Label x={49} y={195 - (v * 150) / max} anchor="end" size={14}>
            {v}
          </Label>
          <path d={`M60 ${190 - (v * 150) / max}h315`} stroke={c.grid} />
        </g>
      ))}
      {lines.map(({ arrivals, finish, remaining }, i) => {
        const end = Math.min(finish ?? 30, 30);
        return (
          <g key={i}>
            <path
              d={`M60 ${190 - (300 * 150) / max}L${60 + 10.5 * end} ${190 - (remaining(end) * 150) / max}H375`}
              fill="none"
              stroke={i ? run : image}
              strokeDasharray={i ? '6 4' : undefined}
              strokeWidth="3"
            />
            <Dot x={60 + 10.5 * end} y={190 - (remaining(end) * 150) / max} tone={i ? run : image} />
            {!model && (
              <Label x={i ? 210 : 90} y={i ? 89 : 141}>
                {arrivals}/min
              </Label>
            )}
          </g>
        );
      })}
      {[0, 10, 20, 30].map((v) => (
        <Label key={v} x={60 + v * 10.5} y={216}>
          {v}
        </Label>
      ))}
      <Label x={216} y={242}>
        Minutes after delivery
      </Label>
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
          [304, 80],
          [304, 124],
        ]}
        tone={kernel}
        dash="4 3"
        size={7}
      />
      <Label x={200} y={94} size={13} tone={c.muted} weight={550}>
        config + certs
      </Label>
      <Frame x={6} y={100} w={180} h={174} tone={image} label="PAGES POD" />
      <Frame x={214} y={100} w={180} h={174} tone={run} label="RENDERER POD" />
      <Box x={18} y={126} w={156} h={50} lines={['Sidecar proxy', 'identity, policy']} tone={kernel} />
      <Box x={226} y={126} w={156} h={50} lines={['Sidecar proxy', 'identity, policy']} tone={kernel} />
      <Box x={18} y={216} w={156} h={44} lines={['pages app', 'calls renderer']} strong />
      <Box x={226} y={216} w={156} h={44} lines={['renderer app']} tone={run} strong />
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
          [174, 151],
          [226, 151],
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
