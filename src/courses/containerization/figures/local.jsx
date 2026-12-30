import React from 'react';
import { Tracks, Fields, Cross, Device, exchangeTone, layerTone } from '../../../components/lab/SystemFigure.jsx';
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
} from './parts.jsx';
import { drain, folder, cache, tunnel, headers, layersMiB } from '../models.js';

export function Container() {
  return (
    <>
      {['A', 'B'].map((n, i) => (
        <g key={n} transform={`translate(${i * 196} 0)`}>
          <Frame x={10} y={10} w={184} h={121} tone={run} label={`Container ${n}`} />
          <rect x="26" y="40" width="150" height="30" rx="15" fill={run} fillOpacity=".14" stroke={run} />
          <Label x={101} y={60}>
            Pages process
          </Label>
          <Sheet x={18} y={78} w={165} tone={data}>
            title = {i ? 'Report' : 'Letter'}
          </Sheet>
          <Route
            points={[
              [100, 149],
              [100, 122],
            ]}
            tone={image}
          />
        </g>
      ))}
      <Sheet y={144}>Pages image · title = Draft</Sheet>
    </>
  );
}
export function Guest() {
  return (
    <>
      {['Linux host', 'Mac host'].map((n, i) => (
        <g key={n} transform={`translate(${i * 196} 0)`}>
          <Frame x={8} y={6} w={188} h={226} label={n} dash="0" />
          {i === 1 && <Frame x={15} y={36} w={174} h={133} label="Linux guest" tone={kernel} />}
          {[62, 142].map((x, j) => (
            <g key={x}>
              <rect x={x - 32} y={66} width={64} height={28} rx={14} stroke={run} fill="none" strokeWidth="2" />
              <Label x={x} y={85}>
                App {j ? 'B' : 'A'}
              </Label>
              <Route
                points={[
                  [x, 95],
                  [x, 119],
                ]}
                tone={kernel}
              />
            </g>
          ))}
          <Box x={24} y={120} h={34} w={156} tone={kernel} lines={['Linux kernel']} />
          <Box x={24} y={184} h={32} w={156} tone={neutral} lines={[i ? 'macOS kernel' : 'Hardware']} />
        </g>
      ))}
    </>
  );
}
export function Pids() {
  return (
    <>
      <Label x={200} y={19}>
        Host process numbers
      </Label>
      {[421, 506].map((v, i) => (
        <g key={v} transform={`translate(${100 + i * 200} 0)`}>
          <Label x={0} y={50} mono>
            {v}
          </Label>
          <path d="M-40 59L-17 106H17L40 59Z" fill={kernel} fillOpacity=".15" />
          <Route
            points={[
              [0, 59],
              [0, 96],
            ]}
            tone={kernel}
          />
          <circle cy="130" r="32" stroke={kernel} strokeWidth="2" fill={c.plot} />
          <Label x={0} y={138} size={24}>
            1
          </Label>
          <Label x={0} y={188}>
            Inside {i ? 'B' : 'A'}
          </Label>
        </g>
      ))}
    </>
  );
}
export function KernelIsolation() {
  return (
    <>
      <Label x={12} y={20} anchor="start">
        Processor · 100 ms period
      </Label>
      <Bar y={34} w={376} tone={neutral} dash="4 3" />
      <Bar y={34} w={188} tone={run} />
      <Bar x={200} y={34} w={112.8} tone={fault} hatched />
      <path d="M200 26v40" stroke={c.ink} strokeDasharray="3 3" strokeWidth="2" />
      <Label x={104} y={79}>
        50 ms used
      </Label>
      <Label x={269} y={79}>
        30 ms deferred
      </Label>
      <Label x={12} y={121} anchor="start">
        Memory · 512 MiB in use
      </Label>
      <Bar y={135} w={376} tone={kernel} />
      <path d="M388 126v43" stroke={fault} strokeWidth="3" strokeDasharray="4 3" />
      <Label x={388} y={186} anchor="end">
        512 MiB limit
      </Label>
    </>
  );
}
export function UserMap() {
  return (
    <>
      <Label x={90} y={20}>
        Container user
      </Label>
      <Label x={303} y={20}>
        Host user
      </Label>
      <Bar x={12} y={34} w={154} h={42} tone={kernel} />
      <Label x={89} y={60}>
        0 · superuser
      </Label>
      <Route
        points={[
          [168, 55],
          [224, 55],
        ]}
        start
        tone={kernel}
      />
      <Bar x={226} y={34} w={162} h={42} tone={run} />
      <Label x={307} y={60}>
        1000 · ordinary
      </Label>
      <path d="M89 78V106H208" strokeDasharray="4 4" stroke={neutral} fill="none" strokeWidth="2" />
      <Cross x={210} y={106} />
      <Label x={307} y={111}>
        0 · superuser
      </Label>
    </>
  );
}
export function RuntimeStack() {
  return (
    <>
      <Tracks
        x={96}
        y={42}
        w={280}
        tracks={['Client', 'Engine', 'containerd', 'Shim', 'runc', 'Pages'].map((label, i) => ({
          label,
          spans: [
            {
              from: [0, 0, 0, 3, 4, 5][i],
              to: [6, 8, 8, 8, 6, 8][i],
              tone: i === 4 ? data : i === 5 ? run : image,
            },
          ],
        }))}
        domain={[0, 8]}
        ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
        unit="Event order"
      />
      {[1, 2, 3, 4, 5].map((i) => (
        <Route
          key={i}
          points={[
            [96 + i * 35, 69 + (i - 1) * 42],
            [96 + i * 35, 84 + (i - 1) * 42],
          ]}
          tone={c.ink}
          dash="3 3"
        />
      ))}
      <Label x={271} y={19} anchor="end">
        5 · launch
      </Label>
      <Label x={306} y={19} anchor="start">
        6 · exit
      </Label>
      <Mark x={306} y={224} kind="ok" />
    </>
  );
}
export function Bundle() {
  return (
    <>
      <Drum x={15} y={6} w={152} h={64} lines={['Registry image']} tone={image} />
      <Route
        points={[
          [91, 71],
          [91, 105],
          [200, 105],
        ]}
        end={false}
      />
      <Label x={102} y={86} anchor="start" size={14}>
        Fetch and unpack
      </Label>
      <Frame x={213} y={12} w={174} h={58} label="Prepared host" labelAnchor="middle" />
      <Label x={300} y={54}>
        Bundle ready
      </Label>
      <Route
        points={[
          [300, 71],
          [300, 105],
          [200, 105],
        ]}
        end={false}
        dash="4 4"
        tone={run}
      />
      <Label x={310} y={94} anchor="start" size={14}>
        Reuse
      </Label>
      <Route
        points={[
          [200, 105],
          [200, 133],
        ]}
      />
      <Frame x={12} y={135} w={376} h={89} label="Runtime bundle" labelAnchor="middle" tone={image} />
      <Sheet x={21} y={168} w={174}>
        Root files
      </Sheet>
      <Sheet x={205} y={168} w={174}>
        Start settings
      </Sheet>
      <Route
        points={[
          [200, 225],
          [200, 236],
          [92, 236],
          [92, 248],
        ]}
        tone={run}
      />
      <Box x={30} y={249} w={124} lines={['runc']} tone={kernel} />
      <Route
        points={[
          [155, 271],
          [224, 271],
        ]}
        tone={run}
      />
      <rect
        x={225}
        y={249}
        width={158}
        height={44}
        rx={22}
        stroke={run}
        strokeWidth={2}
        fill={run}
        fillOpacity={0.12}
      />
      <Label x={304} y={276}>
        Pages process
      </Label>
    </>
  );
}
export function Echo() {
  return (
    <Events
      steps={['echo', 'Print', 'Exit 0', 'Inspect', 'Remove']}
      rows={[
        ['Process', [true, true, false, false, false]],
        ['Log', [null, true, true, true, false]],
        ['Status', [null, null, '0', '0', false]],
      ]}
    />
  );
}
export function Drain({ model = drain(8, 5) }) {
  const { done, cut, grace, spare, work } = model;
  return (
    <>
      <Label x={12} y={22} anchor="start">
        {work} s of work
      </Label>
      <Label x={388} y={22} anchor="end">
        {grace} s grace
      </Label>
      <Bar y={46} w={375} tone={neutral} dash="3 4" />
      <Bar y={46} w={25 * done} tone={run} />
      <Bar x={12 + 25 * done} y={46} w={25 * cut} tone={fault} hatched />
      <path d={`M${12 + 25 * grace} 32v48`} stroke={c.ink} strokeWidth="2.4" strokeDasharray="4 3" />
      {[0, 3, 6, 9, 12, 15].map((v) => (
        <Label key={v} x={12 + 25 * v} y={98} size={14}>
          {v}
        </Label>
      ))}
      <Label x={200} y={121}>
        Seconds since stop signal
      </Label>
      <Label x={200} y={153}>
        {done} s served · {cut ? cut + ' s cut short' : spare + ' s spare'}
      </Label>
    </>
  );
}
export function Layers() {
  return (
    <>
      <Label x={200} y={20}>
        Private writable layers
      </Label>
      <Label x={101} y={49}>
        A reads its edit
      </Label>
      <Label x={296} y={49}>
        B reads original
      </Label>
      <Route
        points={[
          [100, 56],
          [100, 80],
        ]}
        tone={data}
      />
      <Route
        points={[
          [296, 56],
          [296, 65],
          [202, 65],
          [202, 127],
          [376, 127],
          [376, 177],
        ]}
      />
      <Sheet x={12} y={74} w={180} tone={data}>
        app.conf · 5 MiB
      </Sheet>
      <Sheet x={212} y={74} w={180} tone={data}>
        Other files · 5 MiB
      </Sheet>
      <Frame
        x={10}
        y={179}
        w={380}
        h={88}
        tone={image}
        label="Shared base · 100 MiB in total"
        labelAnchor="middle"
      />
      <Sheet x={20} y={210} w={170}>
        app.conf · 5 MiB
      </Sheet>
      <Sheet x={210} y={210} w={170}>
        Other files · 95 MiB
      </Sheet>
      <Route
        points={[
          [43, 216],
          [43, 116],
        ]}
        tone={data}
        dash="4 3"
      />
      <Label x={55} y={159} anchor="start">
        Copy on first write
      </Label>
    </>
  );
}
export function BuildLayers() {
  return (
    <>
      <Frame x={10} y={8} w={229} h={200} label="Image layers" tone={image} />
      <Sheet x={22} y={40} w={205} tone={fault}>
        3 · Delete marker
      </Sheet>
      <Sheet x={22} y={96} w={205} tone={data}>
        2 · Add folder · 60 MiB
      </Sheet>
      <Sheet x={22} y={152} w={205}>
        1 · Base
      </Sheet>
      <Route
        points={[
          [243, 60],
          [264, 60],
        ]}
        tone={fault}
      />
      <Label x={329} y={38} size={14}>
        Folder in
      </Label>
      <Label x={329} y={57} size={14}>
        final view
      </Label>
      <Label x={329} y={79} tone={fault}>
        0 MiB
      </Label>{' '}
      <Route
        points={[
          [243, 119],
          [323, 119],
          [323, 139],
        ]}
        tone={data}
      />
      <Drum x={252} y={141} w={142} h={69} lines={['Folder still stored', '60 MiB']} />
    </>
  );
}
export function Buried({ model = folder(true, true) }) {
  const { stored, a, b, hidden } = model;
  return (
    <>
      <Sheet y={130} empty={!stored}>
        Base folder · {stored} MiB
      </Sheet>
      {[a, b].map((size, i) => (
        <g key={i} transform={`translate(${196 * i} 0)`}>
          <Label x={100} y={24}>
            {i ? 'B' : 'A'} sees {size} MiB
          </Label>
          <Route
            points={[
              [100, 134],
              [100, 98],
            ]}
            tone={size ? image : neutral}
            dash={size ? undefined : '4 4'}
          />
          <Sheet x={12} y={47} w={180} empty={!!i || !hidden} tone={!i && hidden ? fault : neutral}>
            {!i && hidden ? 'Hide folder' : 'No marker'}
          </Sheet>
        </g>
      ))}
    </>
  );
}
export function Cache({ model = cache('Source') }) {
  return (
    <>
      <Label x={200} y={18}>
        node:22-alpine · build in /app
      </Label>
      {['Copy package files', 'Install packages', 'Copy context (COPY . .)', 'Build dist/'].map((s, i) => (
        <g key={s} transform={`translate(0 ${35 + i * 49})`}>
          {i > 0 && (
            <Route
              points={[
                [32, -17],
                [32, 0],
              ]}
              tone={neutral}
            />
          )}
          <Bar y={0} w={40} h={32} tone={i < model.reused ? run : data} hatched={i >= model.reused} />
          <Label x={32} y={22}>
            {i + 1}
          </Label>
          <Label x={68} y={22} anchor="start">
            {s}
          </Label>
          <Label x={386} y={22} anchor="end" tone={i < model.reused ? run : c.ink}>
            {i < model.reused ? 'Reuse' : 'Run'}
          </Label>
        </g>
      ))}
    </>
  );
}
export function Sieve() {
  return (
    <>
      <Label x={96} y={18}>
        Build stage
      </Label>
      <Label x={304} y={18}>
        Serving stage
      </Label>
      {['dist/', 'Source', 'Compiler', 'node:22-alpine'].map((s, i) => (
        <Sheet key={s} x={10} y={29 + i * 43} w={170} tone={i ? image : run}>
          {s}
        </Sheet>
      ))}
      <Route
        points={[
          [181, 55],
          [202, 55],
          [202, 141],
          [221, 141],
        ]}
        tone={run}
      />
      <Sheet x={222} y={115} w={168} tone={run}>
        dist/
      </Sheet>
      <Sheet x={222} y={158} w={168}>
        nginx:alpine
      </Sheet>
    </>
  );
}

export function PlatformFork() {
  return (
    <>
      <Sheet x={88} w={224} y={6}>
        Pages image index
      </Sheet>
      {['linux/amd64', 'linux/arm64'].map((s, i) => (
        <g key={s}>
          <Route
            points={[
              [200, 48],
              [200, 63],
              [100 + 200 * i, 63],
              [100 + 200 * i, 87],
            ]}
            tone={i ? run : neutral}
            dash={i ? undefined : '5 4'}
          />
          <Sheet x={10 + i * 200} w={180} y={81} tone={i ? run : neutral}>
            {s}
          </Sheet>
        </g>
      ))}
      <Route
        points={[
          [300, 123],
          [300, 149],
          [239, 149],
        ]}
        tone={run}
      />
      <Label x={226} y={154} anchor="end">
        ARM64 laptop
      </Label>
    </>
  );
}
export function Transfer() {
  return (
    <>
      {[0, 2].map((n, i) => (
        <g key={n} transform={`translate(0 ${i * 86})`}>
          <Label x={12} y={20} anchor="start">
            {i ? '60 MiB held locally' : 'Empty store'}
          </Label>
          <Label x={388} y={20} anchor="end">
            {i ? '1 s' : '3 s'} at 30 MiB/s
          </Label>
          <Fields
            x={12}
            y={32}
            w={376}
            items={layersMiB.map((size, j) => ({
              size,
              label: size + ' MiB',
              tone: j < n ? neutral : image,
              dash: j < n ? '5 3' : undefined,
              strong: j >= n,
            }))}
          />
        </g>
      ))}
    </>
  );
}
export function Detection() {
  return (
    <>
      <Label x={78} y={18}>
        Projects
      </Label>
      <Label x={322} y={18}>
        Detection
      </Label>
      {['A · file present', 'B · file present', 'C · file absent'].map((s, i) => (
        <g key={s}>
          <Sheet x={8} w={156} y={32 + i * 58}>
            {s}
          </Sheet>
          <Route
            points={[
              [165, 57 + i * 58],
              [i === 2 ? 220 : 259, i === 2 ? 150 : 100 + i * 18],
            ]}
            tone={i === 2 ? fault : image}
          />
          {i === 2 && <Cross x={229} y={147} />}
        </g>
      ))}
      <Box x={260} y={78} w={128} h={61} lines={['Builder', 'A and B']} tone={run} />
    </>
  );
}
export function Location() {
  return (
    <>
      <Sheet x={76} y={6} w={248}>
        One build recipe
      </Sheet>
      {[104, 296].map((x) => (
        <Route
          key={x}
          points={[
            [x, 49],
            [x, 77],
          ]}
        />
      ))}
      <Label x={104} y={96}>
        Build on each laptop
      </Label>
      <Label x={296} y={96}>
        Send both builds
      </Label>
      {[0, 1].map((i) => {
        const x = 57 + 94 * i,
          remote = 249 + 94 * i,
          name = i ? 'B' : 'A';
        return (
          <g key={name}>
            <Frame x={x - 44} y={108} w={88} h={229} />
            <Device x={x} y={138} kind="laptop" label={`Laptop ${name}`} />
            <Route
              points={[
                [x, 182],
                [x, 255],
              ]}
              tone={data}
            />
            <Drum x={x - 39} y={257} w={78} h={67} lines={[`Cache ${name}`, 'Libraries']} />
            <Route
              points={[
                [x, 339],
                [x, 364],
              ]}
              tone={run}
            />
            <Device x={remote} y={138} kind="laptop" label={`Laptop ${name}`} />
            <Route
              points={[
                [remote, 180],
                [remote, 190],
                [i ? 376 : 216, 190],
                [i ? 376 : 216, 234],
                [i ? 317 : 275, 234],
              ]}
            />
          </g>
        );
      })}
      <Frame x={205} y={199} w={182} h={138} label="Remote worker" labelAnchor="middle" />
      <Device x={296} y={236} kind="server" tone={run} />
      <Drum x={223} y={257} w={146} h={67} lines={['Shared cache', 'Libraries']} />
      <Route
        points={[
          [296, 339],
          [296, 364],
        ]}
        tone={run}
      />
      <Drum x={21} y={365} w={358} h={60} tone={image} lines={['Same image in the registry']} />
    </>
  );
}
function Bridge({ compose = false }) {
  return (
    <>
      <Device kind="laptop" x={46} y={32} label="Browser" />
      <Route
        points={[
          [82, 32],
          [254, 32],
        ]}
        tone={exchangeTone.request}
      />
      <Label x={166} y={21} size={14}>
        127.0.0.1:8080
      </Label>
      <Box x={256} y={12} w={134} h={40} lines={['Host port']} />
      <Route
        points={[
          [323, 53],
          [323, 85],
          [86, 85],
          [86, 123],
        ]}
        tone={exchangeTone.request}
      />
      <Frame x={7} y={100} w={386} h={146} label="Project bridge" labelAnchor="middle" />
      <Frame x={18} y={124} w={138} h={110} tone={run} label="pages:80" />
      <Frame x={244} y={124} w={138} h={110} tone={run} label={compose ? 'renderer:80' : 'db:5432'} />
      <Route
        points={[
          [100, 181],
          [290, 181],
        ]}
        tone={exchangeTone.request}
      />
      <Label x={200} y={170} size={14}>
        {compose ? 'wget' : 'TCP'}
      </Label>
      {compose ? (
        <>
          <Route
            points={[
              [312, 236],
              [312, 264],
            ]}
            tone={data}
          />
          <Drum x={125} y={266} w={262} h={62} lines={['render-cache', '/var/cache/nginx']} />
        </>
      ) : (
        <>
          <path d="M38 171a14 14 0 1 1 14 14" fill="none" stroke={fault} strokeWidth="2" />
          <Cross x={50} y={185} />
          <Label x={87} y={218} size={13}>
            localhost:5432
          </Label>
          <Drum x={289} y={189} w={72} h={33} />
        </>
      )}
    </>
  );
}
export function Network() {
  return <Bridge />;
}
export function Compose() {
  return <Bridge compose />;
}
export function Tunnel() {
  return (
    <>
      <Label x={64} y={21}>
        Host A
      </Label>
      <Label x={336} y={21}>
        Host B
      </Label>
      <Route
        points={[
          [104, 16],
          [293, 16],
        ]}
        tone={exchangeTone.request}
      />
      <Frame x={9} y={42} w={382} h={140} label="Outer IP packet" tone={layerTone.internet} dash="0" />
      <Frame x={28} y={72} w={344} h={94} label="UDP and VXLAN" tone={layerTone.transport} dash="0" />
      <Frame x={47} y={103} w={306} h={48} tone={layerTone.link} dash="0" />
      <Label x={200} y={133}>
        Inner Ethernet frame
      </Label>
    </>
  );
}
export function HeaderSpace({ model = tunnel(1500, 1450) }) {
  const { outer, overhead, inner, spare } = model;
  const scale = 376 / 1600;
  return (
    <>
      <Label x={12} y={19} anchor="start">
        Headers · {overhead} bytes enlarged
      </Label>
      <Fields
        x={12}
        y={31}
        w={376}
        items={headers.map(([name, size], i) => ({
          label: name,
          size,
          note: size,
          tone: [kernel, run, data, image][i],
        }))}
      />
      <path d="M12 90V121M388 90L23.75 121" fill="none" stroke={neutral} strokeDasharray="5 4" />
      <Bar y={125} w={overhead * scale} tone={kernel} />
      <Bar x={12 + overhead * scale} y={125} w={inner * scale} tone={image} />
      {spare < 0 && <Bar x={12 + outer * scale} y={125} w={-spare * scale} tone={fault} hatched />}
      <path d={`M${12 + outer * scale} 110v50`} stroke={c.ink} strokeWidth="2.4" strokeDasharray="3 3" />
      <Label x={180} y={141} size={14}>
        Inner packet · {inner} bytes
      </Label>
      <Label x={388} y={181} anchor="end">
        Outer limit · {outer} bytes
      </Label>
    </>
  );
}
export function Lifetime({ model }) {
  const { privateFile, mounted, detached, event } = model;
  return (
    <>
      <Label x={212} y={20}>
        Before
      </Label>
      <Label x={330} y={20}>
        {event}
      </Label>
      {['tmpfs (memory)', 'Private layer', 'Local volume', 'External copy'].map((s, i) => (
        <g key={s} transform={`translate(0 ${46 + 45 * i})`}>
          <Label x={10} y={6} anchor="start">
            {s}
          </Label>
          <Dot x={212} y={0} />
          <Route
            points={[
              [230, 0],
              [303, 0],
            ]}
            tone={neutral}
          />
          {i === 2 && detached ? (
            <Dot x={330} y={0} open tone={data} />
          ) : (
            <Mark x={330} y={0} kind={[false, privateFile, mounted, true][i] ? 'ok' : 'no'} />
          )}
        </g>
      ))}
    </>
  );
}
export function Return() {
  return (
    <>
      <Frame x={13} y={8} w={155} h={86} label="Old container" />
      <Frame x={232} y={8} w={155} h={86} label="Replacement" />
      <Dot x={36} y={56} />
      <Label x={54} y={61} anchor="start">
        Private
      </Label>
      <Route
        points={[
          [169, 51],
          [215, 51],
        ]}
        tone={neutral}
      />
      <Cross x={222} y={51} />
      <Label x={310} y={61}>
        Empty layer
      </Label>
      <Route
        points={[
          [92, 95],
          [92, 156],
          [132, 156],
        ]}
        tone={data}
      />
      <Route
        points={[
          [268, 156],
          [310, 156],
          [310, 95],
        ]}
        tone={data}
      />
      <Drum x={133} y={113} w={134} h={74} lines={['pgdata', 'Saved marker']} />
    </>
  );
}
export function Persistence() {
  return (
    <Events
      steps={['Copy', 'Edit', 'Stop', 'Remove', 'Loss']}
      rows={[
        ['Minute', ['0', '8', '9', '9½', '10']],
        ['Private', [true, true, true, false, false]],
        ['Volume', ['v1', 'v2', 'v2', 'v2', false]],
        ['Backup', ['v1', 'v1', 'v1', 'v1', 'v1']],
      ]}
    />
  );
}
export function Marker() {
  return (
    <Events
      steps={['Write', 'Remove', 'Start', 'Read']}
      rows={[
        ['First', [true, false, null, null]],
        ['Next', [null, null, true, true]],
        ['Volume', ['v2', 'v2', 'v2', 'v2']],
      ]}
    />
  );
}

export function Readiness() {
  const x = (s) => 143 + s * 10;
  return (
    <>
      {['Renderer', 'Health check', 'Pages · default', 'Pages · gated'].map((s, i) => (
        <Label key={s} x={8} y={47 + 44 * i} anchor="start">
          {s}
        </Label>
      ))}
      <Bar x={143} y={28} w={200} h={28} tone={data} hatched />
      <Bar x={343} y={28} w={44} h={28} tone={run} />
      <Label x={243} y={20} size={14}>
        Loading dictionary
      </Label>
      <Label x={364} y={20} size={14}>
        Ready
      </Label>
      {[5, 10, 15, 20].map((s) => (
        <Mark key={s} x={x(s)} y={86} kind={s === 20 ? 'ok' : 'no'} />
      ))}
      {[0, 20].map((s, i) => (
        <g key={s}>
          <Bar x={x(s)} y={118 + 44 * i} w={387 - x(s)} h={24} tone={run} />
          <Dot x={x(s)} y={130 + 44 * i} />
        </g>
      ))}
      <path d="M143 206H387" stroke={neutral} strokeWidth={2} />
      {[0, 5, 10, 15, 20].map((s) => (
        <g key={s}>
          <path d={`M${x(s)} 202v9`} stroke={neutral} />
          <Label x={x(s)} y={229}>
            {s}
          </Label>
        </g>
      ))}
      <Label x={205} y={254}>
        Seconds since renderer started
      </Label>
    </>
  );
}
