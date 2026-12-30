import React from 'react';
import { Tracks, Cross, Device, exchangeTone } from '../../../components/lab/SystemFigure.jsx';
import {
  Box,
  c,
  data,
  Drum,
  Frame,
  image,
  kernel,
  Label,
  Mark,
  neutral,
  Route,
  run,
  fault,
  Bar,
  Sheet,
  Events,
  Dot,
  Copies,
} from './parts.jsx';
import { checkPlacement, packing, waves, setting, endpoints, scale } from '../models.js';

export function Gap() {
  return (
    <>
      <Label x={200} y={21}>
        Requested · 3 copies of v1
      </Label>
      {['A', 'B', 'C'].map((n, i) => (
        <g key={n} transform={`translate(${i * 131} 0)`}>
          <Frame x={12} y={39} w={112} h={86} label={'Host ' + n} labelAnchor="middle" />
          <Copies x={51} y={74} n={1} filled={i === 2 ? 0 : 1} />
          {i === 2 && <path d="M46 71L90 113M90 71L46 113" stroke={fault} strokeWidth={3} />}
        </g>
      ))}
      <Label x={200} y={149}>
        2 left · 1 missing
      </Label>
    </>
  );
}
export function Reconcile() {
  return (
    <>
      <Frame x={120} y={115} w={160} h={141} label="API server" labelAnchor="middle" tone={image} />
      <Drum x={143} y={163} w={114} h={70} lines={['etcd', 'Stored state']} />
      <Label x={200} y={18}>
        1 · Submit target
      </Label>
      <Route
        points={[
          [200, 25],
          [200, 113],
        ]}
      />
      <Box x={8} y={40} w={128} lines={['Controller']} />
      <Box x={264} y={40} w={128} lines={['Scheduler']} />
      <Route
        points={[
          [149, 114],
          [149, 62],
          [138, 62],
        ]}
        dash="4 4"
      />
      <Route
        points={[
          [251, 114],
          [251, 62],
          [262, 62],
        ]}
        dash="4 4"
      />
      <Route
        points={[
          [35, 85],
          [35, 150],
          [118, 150],
        ]}
        tone={run}
      />
      <Route
        points={[
          [365, 85],
          [365, 150],
          [282, 150],
        ]}
        tone={run}
      />
      <Label x={62} y={177}>
        2 · Create
      </Label>
      <Label x={62} y={197}>
        Pod
      </Label>
      <Label x={340} y={177}>
        3 · Bind
      </Label>
      <Label x={340} y={197}>
        to A
      </Label>
      <Frame x={10} y={307} w={380} h={121} label="Node A" />
      <Route
        points={[
          [165, 257],
          [165, 333],
        ]}
        dash="4 4"
      />
      <Route
        points={[
          [235, 334],
          [235, 257],
        ]}
        tone={run}
      />
      <Label x={151} y={282} anchor="end">
        4 · See assignment
      </Label>
      <Label x={248} y={282} anchor="start">
        5 · Report status
      </Label>
      <Box x={130} y={335} w={140} h={34} lines={['Kubelet']} />
      <Route
        points={[
          [200, 370],
          [200, 388],
        ]}
        tone={kernel}
      />
      <Label x={210} y={386} size={13} anchor="start">
        CRI
      </Label>
      <Label x={200} y={410}>
        Manager starts the container
      </Label>
    </>
  );
}
export function ControlLoop() {
  return (
    <Events
      steps={['Submit', 'Create', 'Assign', 'Start', 'Check']}
      rows={[
        ['Target', ['1', '1', '1', '1', '1']],
        ['Pod', [null, true, true, true, true]],
        ['Node A', [null, null, true, true, true]],
        ['Started', [null, null, null, true, true]],
        ['Ready', ['0/1', '0/1', '0/1', '0/1', '1/1']],
      ]}
    />
  );
}
export function Majority() {
  return (
    <>
      {[3, 4, 5].map((n, i) => {
        const need = Math.floor(n / 2) + 1;
        return (
          <g key={n} transform={`translate(${70 + i * 130} 85)`}>
            <Label x={0} y={-62}>
              {n} voters
            </Label>
            <circle r={40} fill="none" stroke={neutral} strokeDasharray="4 4" />
            {Array.from({ length: n }, (_, j) => (
              <Dot
                key={j}
                x={40 * Math.sin((j * 2 * Math.PI) / n)}
                y={-40 * Math.cos((j * 2 * Math.PI) / n)}
                r={9}
                open={j >= need}
              />
            ))}
            <Label x={0} y={5}>
              {need}
            </Label>
            <Label x={0} y={76}>
              {n - need} spare
            </Label>
          </g>
        );
      })}
    </>
  );
}
export function Socket() {
  return (
    <>
      <Frame x={9} y={8} w={382} h={165} tone={image} label="One Pod · 10.244.1.7" />
      <Box x={23} y={52} w={126} h={59} lines={['Pages', 'port 80']} />
      <Box x={251} y={52} w={126} h={59} lines={['Helper', 'port 81']} />
      <path
        d="M86 111V132Q86 151 106 151H294Q314 151 314 132"
        stroke={exchangeTone.request}
        strokeWidth="2"
        fill="none"
      />
      <Route
        points={[
          [314, 133],
          [314, 112],
        ]}
        tone={exchangeTone.request}
      />
      <Label x={200} y={142}>
        localhost:81
      </Label>
      <rect x={259} y={11} width={114} height={34} rx={6} stroke={fault} strokeDasharray="4 3" fill="none" />
      <Cross x={354} y={28} />
      <Label x={302} y={33} size={13}>
        80 busy
      </Label>
    </>
  );
}
export function ProbeTracks() {
  return (
    <Tracks
      x={90}
      w={285}
      domain={[0, 25]}
      ticks={[0, 5, 10, 15, 20, 25]}
      unit="Seconds from launch"
      tracks={[
        { label: 'Starting', spans: [{ from: 0, to: 10, tone: data }] },
        { label: 'Ready', spans: [{ from: 15, to: 20, tone: run }], marks: [{ at: 20 }] },
        { label: 'Alive', spans: [{ from: 0, to: 25 }] },
      ]}
    />
  );
}
export function ProbeGate({ model }) {
  const { fault: failed, tested, eligible, restarts } = model;
  return (
    <>
      <Events
        steps={['1', '2', '3', '4']}
        rows={['Ready', 'Alive'].map((n, i) => [
          n,
          Array.from({ length: 4 }, (_, j) => (j >= tested ? null : failed !== (i ? 'Liveness' : 'Readiness'))),
        ])}
      />
      <Label x={200} y={145}>
        {eligible
          ? 'Still serving'
          : restarts
            ? model.count === 4
              ? 'Restart · fourth check skipped'
              : 'Restart requested'
            : model.count === 4
              ? 'Still out · check 4 failed'
              : 'Remove from traffic'}
      </Label>
    </>
  );
}
export function Cpu() {
  return (
    <Tracks
      x={92}
      w={282}
      domain={[0, 100]}
      ticks={[0, 50, 100]}
      unit="Milliseconds in one period"
      tracks={[
        {
          label: 'Thread',
          spans: [
            { from: 0, to: 50, tone: run, label: 'Running' },
            { from: 50, to: 100, dash: '4 3', tone: data, label: 'Waiting' },
          ],
        },
      ]}
    />
  );
}
export function Packing({ model = packing(250, 512) }) {
  const { cpu, memory, count } = model;
  return (
    <>
      {[
        [cpu, 2000, 'm', 'Processor'],
        [memory, 2048, 'MiB', 'Memory'],
      ].map(([size, total, unit, name], i) => (
        <g key={name} transform={`translate(0 ${95 * i})`}>
          <Label x={12} y={22} anchor="start">
            {name} · {size} {unit} each
          </Label>
          <Label x={388} y={22} anchor="end">
            {total} {unit}
          </Label>
          <Bar y={35} w={376} h={36} tone={neutral} dash="3 4" />
          {Array.from({ length: Math.floor(total / size) }, (_, j) => (
            <Bar
              key={j}
              x={12 + (j * 376 * size) / total}
              y={35}
              w={(376 * size) / total}
              h={36}
              tone={j < count ? run : neutral}
              hatched={j < count}
            />
          ))}
        </g>
      ))}
      <Label x={200} y={201}>
        Striped space · {count} Pods
      </Label>
    </>
  );
}
export function Placement() {
  return (
    <>
      <Label x={200} y={20}>
        Dashed requests · 500 m and 256 MiB
      </Label>
      {checkPlacement(500, 256, '').map(({ name, cpu, memory, reasons }, i) => (
        <g key={name} transform={`translate(0 ${50 + 80 * i})`}>
          <Label x={10} y={20} anchor="start">
            {name}
          </Label>
          <Mark x={40} y={44} kind={reasons.length ? 'no' : 'ok'} />
          {[
            [cpu, 1000, 500, 'm'],
            [memory, 1024, 256, 'MiB'],
          ].map(([free, total, request, u], j) => (
            <g key={u} transform={`translate(0 ${j * 32})`}>
              <Bar x={82} y={0} w={(210 * free) / total} tone={j ? kernel : image} />
              <path
                d={`M${82 + (210 * request) / total} -6v33`}
                stroke={c.ink}
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <Label x={390} y={16} anchor="end">
                {free} {u}
              </Label>
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
export function Fragment() {
  return (
    <>
      {['A', 'B'].map((n, i) => (
        <g key={n} transform={`translate(0 ${90 * i})`}>
          <Label x={12} y={21} anchor="start">
            Node {n} · 900 m needed
          </Label>
          <Bar y={32} w={250} h={35} tone={run} />
          <Bar x={262} y={32} w={125} h={35} tone={fault} hatched />
          <Label x={133} y={55}>
            600 m free
          </Label>
          <Label x={324} y={55}>
            300 m short
          </Label>
        </g>
      ))}
    </>
  );
}
export function Version() {
  return (
    <>
      <Frame x={6} y={7} w={388} h={221} label="Deployment · target 4" labelAnchor="middle" />
      {['Old ReplicaSet · v1', 'New ReplicaSet · v2'].map((s, i) => (
        <g key={s} transform={`translate(${i * 188} 0)`}>
          <Frame x={16} y={41} w={180} h={174} tone={i ? run : image} label={s} labelAnchor="middle" />
          <Label x={106} y={91}>
            Before · {i ? 0 : 4}
          </Label>
          {!i && <Copies n={4} x={27} y={100} step={41} />}
          <Label x={106} y={159}>
            After · {i ? 1 : 3}
          </Label>
          <Copies n={i ? 1 : 3} fresh={i} x={i ? 89 : 48} y={169} step={41} />
        </g>
      ))}
    </>
  );
}
export function Band() {
  return (
    <>
      <Label x={200} y={19}>
        Target 4 · floor 3 · ceiling 5
      </Label>
      <Label x={10} y={60} anchor="start">
        Active
      </Label>
      <Copies x={132} y={36} n={5} fresh={1} step={50} />
      <Label x={10} y={123} anchor="start">
        Available
      </Label>
      <Copies x={132} y={99} n={5} filled={4} step={50} />
      <path d="M274 90v55M374 29v50" stroke={fault} strokeWidth="2" strokeDasharray="4 3" />
      <Label x={348} y={162}>
        Starting
      </Label>
    </>
  );
}
export function Canary() {
  return (
    <>
      {['Trial · one to v2', 'Full switch · all to v2'].map((s, i) => (
        <g key={s} transform={`translate(0 ${82 * i})`}>
          <Label x={12} y={22} anchor="start">
            {s}
          </Label>
          {Array.from({ length: 20 }, (_, j) =>
            i || j === 19 ? (
              <path key={j} d={`M${18 + j * 19} 40l8 8-8 8-8-8Z`} fill={run} />
            ) : (
              <Dot key={j} x={18 + j * 19} y={48} tone={image} />
            ),
          )}
        </g>
      ))}
    </>
  );
}
export function Waves({ model = waves(12, 3) }) {
  const { jobs, rounds, workers, seconds, referenceRounds } = model;
  const width = 320 / Math.max(rounds, referenceRounds);
  const refX = 54 + width * referenceRounds;
  return (
    <>
      <Label x={200} y={20}>
        {rounds} {rounds === 1 ? 'wave' : 'waves'} · 30 seconds each
      </Label>
      {Array.from({ length: workers }, (_, i) => (
        <g key={i} transform={`translate(0 ${34 + i * 31})`}>
          <Label x={23} y={18}>
            {i + 1}
          </Label>
          {Array.from({ length: rounds }, (_, j) => {
            const n = j * workers + i + 1;
            return (
              <g key={j}>
                <Bar
                  x={54 + j * width}
                  y={0}
                  w={width - 3}
                  h={23}
                  tone={n <= jobs ? image : neutral}
                  dash={n <= jobs ? undefined : '3 3'}
                />
                {width >= 28 && n <= jobs && (
                  <Label x={53 + j * width + width / 2} y={17} size={14}>
                    {n}
                  </Label>
                )}
              </g>
            );
          })}
        </g>
      ))}
      <path d={`M${refX} 29v${workers * 31 + 2}`} stroke={data} strokeWidth={2} strokeDasharray="4 3" />
      <Label x={refX} y={77 + workers * 31} anchor={refX > 228 ? 'end' : 'start'} size={14}>
        3 workers · {referenceRounds * 30} s
      </Label>
      <Label x={54} y={54 + workers * 31} anchor="start">
        0 s
      </Label>
      <Label x={54 + width * rounds} y={54 + workers * 31} anchor="end">
        {seconds} s
      </Label>
    </>
  );
}
export function Cleanup() {
  return (
    <>
      <Tracks
        x={88}
        w={280}
        domain={[0, 135]}
        ticks={[0, 30, 60, 75, 105, 135]}
        unit="Minutes from first start"
        tracks={[
          { label: 'First', spans: [{ from: 0, to: 75 }] },
          { label: 'Allow', spans: [{ from: 60, to: 135, tone: run }] },
          { label: 'Forbid', spans: [] },
          {
            label: 'Replace',
            spans: [
              { from: 0, to: 60 },
              { from: 60, to: 135, tone: run },
            ],
          },
        ]}
      />
      <Cross x={88 + (280 * 60) / 135} y={112} />
    </>
  );
}
export function Coverage() {
  return (
    <>
      {['Three nodes', 'Fourth joins'].map((s, i) => (
        <g key={s} transform={`translate(0 ${i * 110})`}>
          <Label x={12} y={22} anchor="start">
            {s}
          </Label>
          {Array.from({ length: 3 + i }, (_, j) => (
            <g key={j} transform={`translate(${13 + j * 96} 35)`}>
              <Frame x={0} y={0} w={81} h={61} dash="0" />
              <Label x={40} y={21} size={14}>
                Agent
              </Label>
              {j < 3 && <Box x={8} y={28} w={65} h={26} lines={['Pages']} tone={run} />}
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
export function Claim() {
  return (
    <>
      <Box x={110} y={10} w={180} h={36} lines={['Claim · 10 GiB']} />
      <Route
        points={[
          [200, 46],
          [200, 63],
          [102, 63],
          [102, 109],
        ]}
        tone={data}
      />
      <Frame x={10} y={80} w={180} h={111} label="Zone A" />
      <Frame x={210} y={80} w={180} h={111} label="Zone B" />
      <Drum x={32} y={112} w={136} h={60} lines={['10 GiB']} />
      <Box x={236} y={120} w={132} h={44} lines={['Candidate']} />
      <Route
        points={[
          [235, 142],
          [203, 142],
        ]}
        tone={fault}
      />
      <Cross x={194} y={142} />
    </>
  );
}
export function Stateful() {
  return (
    <>
      <Label x={200} y={19}>
        StatefulSet db · headless Service db
      </Label>
      <Label x={200} y={47}>
        Replication
      </Label>
      <Route
        points={[
          [139, 101],
          [139, 58],
          [261, 58],
          [261, 101],
        ]}
        start
        tone={run}
        dash="4 3"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${210 * i} 0)`}>
          <Frame x={8} y={73} w={174} h={213} />
          <Label x={i ? 143 : 47} y={93}>
            Zone {i ? 'B' : 'A'}
          </Label>
          <Box x={22} y={102} w={146} h={34} lines={['db-' + i]} tone={run} />
          <Route
            points={[
              [95, 137],
              [95, 158],
            ]}
            tone={data}
          />
          <Box x={22} y={159} w={146} h={34} lines={['data-db-' + i]} tone={data} />
          <Route
            points={[
              [95, 194],
              [95, 216],
            ]}
            tone={data}
          />
          <Drum x={28} y={217} w={134} h={53} lines={['10 GiB']} />
        </g>
      ))}
    </>
  );
}
export function Settings({ model = setting('File', 2) }) {
  const { source, minute } = model;
  const states = [0, 1, 2, 3].map((t) => setting(source, t));
  return (
    <>
      <Events
        steps={['0 min', '1 min', '2 min', '3 min']}
        active={minute}
        rows={[
          ['Source', states.map(() => 'v2')],
          ['Input', states.map((s) => s.input)],
          ['App', states.map((s) => s.app)],
          ['Env.', ['v1', 'v1', 'v1', 'v2']],
        ]}
      />
      <Label x={200} y={238}>
        {source} · minute {minute}
      </Label>
    </>
  );
}
export function Identities() {
  return (
    <>
      <Frame x={6} y={6} w={130} h={252} label="Worker node" />
      <Box x={16} y={46} w={110} h={58} lines={['Kubelet', 'and runtime']} />
      <Frame x={16} y={126} w={110} h={113} label="Pages Pod" tone={run} />
      <rect x={28} y={157} width={86} height={58} rx={23} stroke={run} fill={run} fillOpacity={0.1} />
      <Label x={71} y={191}>
        Pages
      </Label>
      {['Registry', 'Database', 'Cluster API'].map((s, i) => (
        <g key={s}>
          <Route
            points={[
              [i ? 114 : 127, [75, 169, 204][i]],
              [148, 75 + 74 * i],
              [280, 75 + 74 * i],
            ]}
            tone={[image, data, kernel][i]}
          />
          <Label x={209} y={64 + 74 * i} size={14}>
            {['Pull credential', 'Database key', 'Service account'][i]}
          </Label>
          <Box x={281} y={53 + 74 * i} w={111} lines={[s]} tone={[image, data, kernel][i]} />
        </g>
      ))}
    </>
  );
}

export function Service({ model }) {
  const n = model ? 2 : 3;
  const { selector, listed, ready } = model ?? { selector: 'pages', listed: 3, ready: 2 };
  return (
    <>
      <Label x={200} y={20}>
        pages:8080 → 10.96.0.15
      </Label>
      <Box x={10} y={51} w={141} h={48} lines={['Service pages', `app=${selector}`]} />
      <Label x={267} y={55}>
        Pods · app=pages
      </Label>
      {['10.244.1.7', '10.244.2.4', '10.244.2.9'].slice(0, n).map((ip, i) => {
        const y = 91 + i * 66,
          eligible = listed && i < ready;
        return (
          <g key={ip}>
            <Route
              points={[
                [67, 101],
                [67, y + 18],
                [181, y + 18],
              ]}
              tone={eligible ? exchangeTone.request : neutral}
              dash={eligible && i === 0 ? undefined : '4 4'}
              end={!!eligible}
            />
            {!eligible && <Cross x={152} y={y + 18} />}
            <Box
              x={183}
              y={y - 8}
              w={204}
              h={51}
              tone={eligible ? run : neutral}
              lines={[ip + ':80', `${listed ? 'Listed' : 'Excluded'} · ${i < ready ? 'ready' : 'unready'}`]}
            />
          </g>
        );
      })}
    </>
  );
}
export function Answers() {
  return (
    <>
      <Label x={200} y={22}>
        Look up pages
      </Label>
      <Route
        points={[
          [200, 32],
          [98, 58],
        ]}
        start
      />
      <Route
        points={[
          [200, 32],
          [302, 58],
        ]}
        start
      />
      <Label x={98} y={81}>
        Cluster address
      </Label>
      <Label x={302} y={81}>
        Headless
      </Label>
      <Box x={12} y={94} w={170} h={44} lines={['10.96.0.15']} />
      {[0, 1].map((i) => (
        <Box key={i} x={218} y={94 + i * 54} w={170} h={44} tone={run} lines={[i ? '10.244.2.4' : '10.244.1.7']} />
      ))}
    </>
  );
}
export function Forward() {
  return (
    <>
      <Label x={14} y={22} anchor="start">
        Cluster client · pages:8080
      </Label>
      <Box x={12} y={35} w={102} h={42} lines={['Service']} />
      <Label x={14} y={156} anchor="start">
        Local port 8080
      </Label>
      <Box x={12} y={174} w={102} h={42} lines={['kubectl']} />
      <Box x={147} y={174} w={112} h={42} lines={['API server']} tone={kernel} />
      {[0, 1].map((i) => (
        <Box key={i} x={287} y={35 + i * 139} w={105} h={42} lines={[i ? 'Pod B:80' : 'Pod A:80']} tone={run} />
      ))}
      <Route
        points={[
          [115, 56],
          [286, 56],
        ]}
        tone={exchangeTone.request}
      />
      <Route
        points={[
          [115, 68],
          [168, 68],
          [168, 119],
          [339, 119],
          [339, 173],
        ]}
        tone={exchangeTone.request}
        dash="5 4"
      />
      <Label x={253} y={108}>
        or Pod B
      </Label>
      <Route
        points={[
          [115, 195],
          [146, 195],
        ]}
        tone={kernel}
      />
      <Route
        points={[
          [260, 195],
          [286, 195],
        ]}
        tone={kernel}
      />
    </>
  );
}
export function Break() {
  return (
    <Events
      steps={['Name', 'Cert.', 'Route', 'Ready']}
      rows={[
        ['Call A', [true, false, null, null]],
        ['Call B', [true, true, true, false]],
      ]}
    />
  );
}
export function Ratio() {
  return (
    <>
      <Label x={12} y={21} anchor="start">
        Suggested copies
      </Label>
      {[5, 6, 7, 8].map((n, i) => (
        <g key={n} transform={`translate(0 ${166 - i * 39})`}>
          <Label x={22} y={5}>
            {n}
          </Label>
          <path d={`M45 0h336`} stroke={c.grid} />
          <path d={`M${46 + i * 83} 0h83`} stroke={image} strokeWidth="3" />
          <Dot x={46 + i * 83} y={0} tone={image} open r={5} />
          <Dot x={129 + i * 83} y={0} tone={image} r={5} />
        </g>
      ))}
      {[50, 62.5, 75, 87.5, 100].map((n, i) => (
        <Label key={n} x={46 + i * 83} y={199} size={14}>
          {n}
        </Label>
      ))}
      <path d="M212 36v146" stroke={neutral} strokeDasharray="3 4" strokeWidth="1.6" />
      <Label x={200} y={225}>
        Use as % of requested processor time
      </Label>
    </>
  );
}
export function Pending({ model = scale(4, 75, 50, 5) }) {
  const { current, use, target, slots, suggested, waiting } = model;
  return (
    <>
      <Label x={200} y={20}>
        {current} × {use} ÷ {target} → {suggested} {suggested === 1 ? 'copy' : 'copies'}
      </Label>
      {Array.from({ length: Math.max(slots, suggested) }, (_, i) => (
        <g key={i} transform={`translate(${14 + 31 * (i % 12)} ${36 + 32 * Math.floor(i / 12)})`}>
          {i < slots && <rect width={26} height={26} rx={5} stroke={neutral} strokeWidth="1.6" fill="none" />}
          {i < suggested && <Dot x={13} y={13} r={8} tone={i < slots ? run : fault} open={i >= slots} />}
        </g>
      ))}
      <Label x={200} y={51 + 32 * Math.ceil(Math.max(slots, suggested) / 12)}>
        {slots} {slots === 1 ? 'slot' : 'slots'} · {waiting} waiting
      </Label>
    </>
  );
}
export function IngressGateway() {
  return (
    <>
      <Box x={12} y={12} w={180} h={46} lines={['Client', 'pages.example.com']} mono />
      <Box x={208} y={12} w={180} h={46} lines={['Public DNS', '→ 203.0.113.10']} mono />
      <Route
        points={[
          [192, 35],
          [206, 35],
        ]}
        dash="4 3"
        start
        size={6}
      />
      <Route
        points={[
          [102, 58],
          [102, 102],
        ]}
      />
      <Frame x={6} y={76} w={388} h={96} tone={data} />
      <Label x={292} y={117}>
        Gateway
      </Label>
      <Label x={292} y={140}>
        Platform team
      </Label>
      <Box x={20} y={104} w={170} h={54} lines={['Listener :443', 'HTTPS, TLS cert']} tone={data} strong />
      <Route
        points={[
          [105, 158],
          [105, 214],
        ]}
      />
      <Route
        points={[
          [190, 151],
          [196, 151],
          [196, 179],
          [295, 179],
          [295, 214],
        ]}
      />
      <Frame x={6} y={188} w={388} h={92} tone={image} label="HTTPRoutes · apps" labelAnchor="middle" />
      <Label x={200} y={273} size={13}>
        Matches host + path
      </Label>{' '}
      <Box x={20} y={216} w={170} h={40} lines={['path /', '→ pages']} mono />
      <Box x={210} y={216} w={170} h={40} lines={['path /render', '→ render']} mono />
      <Route
        points={[
          [105, 257],
          [105, 302],
        ]}
        tone={run}
      />
      <Route
        points={[
          [295, 257],
          [295, 302],
        ]}
        tone={run}
      />
      <Box x={20} y={304} w={170} h={46} lines={['pages Service', 'ready endpoints']} tone={run} />
      <Box x={210} y={304} w={170} h={46} lines={['render Service', 'ready endpoints']} tone={run} />
    </>
  );
}
