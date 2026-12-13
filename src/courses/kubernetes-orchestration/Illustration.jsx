import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, Block, Label, LegendStrip, Pod, Station, Store, Zone, c } from './Diagram.jsx';

function ControlPlane() {
  return <>
    <Zone x={7} y={82} w={386} h={154} color={c.violet} dashed />
    <Label x={22} y={104} anchor="start" color={c.violet}>CONTROL PLANE</Label>
    <Station x={15} y={10} w={176} name="Release client" detail="Desired state" />
    <Arrow x1={174} y1={64} x2={174} y2={115} />
    <Station x={22} y={116} w={161} name="API server" detail="Admit changes" color={c.violet} />
    <Arrow x1={183} y1={143} x2={222} y2={143} color={c.violet} doubleEnded dashed="5 3" />
    <Store x={248} y={143} />
    <Label x={286} y={147} anchor="start">etcd</Label>
    <Arrow x1={87} y1={171} x2={87} y2={202} doubleEnded color={c.violet} dashed="5 3" />
    <Label x={23} y={222} anchor="start">Controllers + scheduler</Label>
    <path d="M183 157H309V232" fill="none" stroke={c.violet} strokeWidth="2" strokeDasharray="5 3" />
    <Arrow x1={309} y1={232} x2={309} y2={257} color={c.violet} dashed="5 3" />
    <Zone x={213} y={247} w={180} h={116} color={c.secondary} />
    <Label x={303} y={274}>Worker · kubelet</Label>
    <Arrow x1={304} y1={281} x2={304} y2={302} color={c.secondary} />
    <Pod x={304} y={327} />
    <Label x={340} y={333} anchor="start">Pod</Label>
    <Label x={18} y={297} anchor="start" color={c.primary}>Catalogue request</Label>
    <Arrow x1={161} y1={293} x2={281} y2={319} color={c.primary} />
    <Store x={42} y={336} />
    <Label x={78} y={343} anchor="start">Volume</Label>
    <Arrow x1={147} y1={338} x2={281} y2={338} color={c.violet} doubleEnded />
  </>;
}

function RequestRoute() {
  return <>
    <Label x={200} y={25} size={17}>catalogue.example.test</Label>
    <Arrow x1={200} y1={34} x2={200} y2={62} />
    <Zone x={10} y={65} w={380} h={66} color={c.primary} />
    <Label x={96} y={93} color={c.primary}>HTTPS · 443</Label>
    <Label x={96} y={116} size={14}>Edge listener</Label>
    <Arrow x1={167} y1={99} x2={227} y2={99} />
    <Label x={303} y={93} color={c.primary}>/catalogue</Label>
    <Label x={303} y={116} size={14}>Host + path</Label>
    <Arrow x1={303} y1={132} x2={303} y2={168} />
    <Station x={222} y={170} w={166} name="Cedar Service" detail="Port 80" />
    <path d="M222 197H161V259" fill="none" stroke={c.axis} strokeWidth="2" strokeDasharray="5 4" />
    <Arrow x1={222} y1={197} x2={88} y2={197} width={3} />
    <Block x={161} y={259} />
    <path d="M151 259H88" fill="none" stroke={c.axis} strokeWidth="2" strokeDasharray="5 4" />
    <Pod x={61} y={197} />
    <Pod x={61} y={259} color={c.muted} dashed />
    <Label x={22} y={164} anchor="start" color={c.secondary}>Ready · 8080</Label>
    <Label x={179} y={266} anchor="start" color={c.danger}>Unready · excluded</Label>
  </>;
}

function VolumeBinding() {
  return <>
    <Zone x={8} y={9} w={384} h={110} color={c.secondary} dashed />
    <Label x={24} y={33} anchor="start" color={c.secondary}>Within the namespace</Label>
    <Pod x={51} y={78} />
    <Arrow x1={72} y1={78} x2={194} y2={78} color={c.violet} dashed="6 4" />
    <Label x={133} y={69} size={14}>Pod refers to</Label>
    <Station x={196} y={50} w={181} name="Claim · PVC" detail="Capacity + access" color={c.violet} />
    <Arrow x1={288} y1={105} x2={288} y2={157} color={c.violet} doubleEnded dashed="6 4" />
    <Label x={302} y={138} anchor="start">binds</Label>
    <Station x={196} y={158} w={181} name="Volume · PV" detail="Storage + location" color={c.violet} />
    <Station x={14} y={158} w={154} name="Storage class" detail="Provisioner" color={c.muted} dashed />
    <Arrow x1={168} y1={185} x2={195} y2={185} color={c.muted} dashed="4 3" />
    <Arrow x1={288} y1={213} x2={288} y2={241} color={c.violet} />
    <Store x={288} y={265} />
    <path d="M51 102H9V265H232" fill="none" stroke={c.primary} strokeWidth="2.5" />
    <Arrow x1={232} y1={265} x2={261} y2={265} />
    <Label x={22} y={252} anchor="start" color={c.primary}>Mounted data path</Label>
    <Label x={288} y={304} size={14}>Backing store</Label>
  </>;
}

function WriteChecks() {
  const checks = [
    ['Authentication', 'Who is calling?', 'Unknown caller'],
    ['Authorisation', 'Is the action allowed?', 'No permission'],
    ['Admission', 'Is the object acceptable?', 'Policy rejects'],
  ];
  return <>
    {checks.map(([name, detail, reason], index) => {
      const y = 12 + index * 78;
      return <g key={name}>
        <Station x={10} y={y} w={208} name={name} detail={detail} color={c.primary} />
        <Arrow x1={114} y1={y + 54} x2={114} y2={y + 78} color={c.secondary} />
        <path d={`M218 ${y + 27}h38`} stroke={c.danger} strokeWidth="2" strokeDasharray="5 3" />
        <Block x={256} y={y + 27} />
        <Label x={275} y={y + 32} anchor="start" size={14} color={c.danger}>{reason}</Label>
      </g>;
    })}
    <Store x={114} y={270} color={c.secondary} />
    <Label x={156} y={276} anchor="start">Accepted write stored</Label>
  </>;
}

function Delivery() {
  return <>
    <path d="M38 46H153" stroke={c.violet} strokeWidth="2" />
    <path d="M38 46Q58 46 58 23H94Q94 46 114 46" fill="none" stroke={c.violet} strokeWidth="2" />
    {[[38, 46], [72, 23], [114, 46], [152, 46]].map(([x, y]) =>
      <circle key={x} cx={x} cy={y} r="6" fill={c.plot} stroke={c.violet} strokeWidth="3" />)}
    <Label x={96} y={74}>Reviewed revision</Label>
    <Station x={219} y={17} w={166} name="Delivery loop" detail="Render + compare" color={c.violet} />
    <Arrow x1={161} y1={46} x2={218} y2={46} color={c.violet} />
    <Arrow x1={243} y1={71} x2={243} y2={138} />
    <Arrow x1={353} y1={138} x2={353} y2={71} color={c.violet} dashed="5 3" />
    <Label x={231} y={109} anchor="end" color={c.primary}>Sync changes</Label>
    <Label x={342} y={109} anchor="end" color={c.violet}>Read state</Label>
    <Station x={219} y={139} w={166} name="Kubernetes API" detail="Persist state" />
    <Station x={12} y={139} w={160} name="Workload" detail="Reconcile Pods" />
    <Arrow x1={219} y1={166} x2={173} y2={166} />
    <Arrow x1={93} y1={193} x2={93} y2={230} />
    {[38, 93, 148].map(x => <Pod key={x} x={x} y={255} />)}
    <Arrow x1={170} y1={255} x2={219} y2={255} color={c.secondary} />
    <Station x={219} y={228} w={166} name="Verify" detail="Read the record" color={c.secondary} />
    <LegendStrip x={22} y={308} size={14} gap={127} items={[
      { label: 'Apply' }, { label: 'Observe', color: c.violet, pattern: 'dashed' }, { label: 'Verify', color: c.secondary },
    ]} />
  </>;
}

function RestrictedSite() {
  return <>
    <Label x={200} y={23} size={16}>Approved import · check integrity</Label>
    <Arrow x1={200} y1={32} x2={200} y2={73} color={c.violet} />
    <Zone x={7} y={55} w={386} h={284} color={c.secondary} dashed />
    <Label x={22} y={61} anchor="start" color={c.secondary}>Site boundary</Label>
    <Zone x={24} y={78} w={352} h={50} color={c.violet} />
    <Label x={105} y={108} color={c.violet}>Git + charts</Label>
    <Label x={291} y={108} color={c.violet}>Image registry</Label>
    <Arrow x1={105} y1={128} x2={105} y2={167} color={c.violet} />
    <Arrow x1={291} y1={128} x2={291} y2={167} color={c.violet} />
    <Station x={24} y={168} w={161} name="Local API" detail="+ controllers" />
    <Station x={216} y={168} w={160} name="Worker" detail="Start a new Pod" />
    <Arrow x1={185} y1={195} x2={216} y2={195} color={c.primary} dashed="5 4" />
    <Arrow x1={296} y1={222} x2={296} y2={255} color={c.primary} />
    <Pod x={296} y={281} />
    <Store x={220} y={281} />
    <Arrow x1={244} y1={281} x2={276} y2={281} color={c.violet} doubleEnded />
    <Label x={220} y={325} size={14}>Data</Label>
    <Label x={296} y={325} size={14}>Pod</Label>
    <Label x={26} y={268} anchor="start">Site readers</Label>
    <Label x={26} y={292} anchor="start" size={14}>DNS + Service</Label>
    <path d="M130 287H160V241H261V257" fill="none" stroke={c.secondary} strokeWidth="2" />
    <Arrow x1={261} y1={257} x2={277} y2={271} color={c.secondary} />
  </>;
}

const diagrams = {
  'trace-control-plane': {
    title: 'Submit, persist, observe and act',
    caption: 'A client submits desired state to the API, which stores it in etcd. Controllers and the scheduler observe through the API and write changes back. The kubelet picks up the recorded assignment and acts on the worker. Catalogue requests and mounted data follow separate paths.',
    Drawing: ControlPlane, height: 374,
  },
  'route-external-requests': {
    title: 'One outside address, separate decisions',
    caption: 'The client reaches the edge listener by name. The implemented route selects the Service using the host and path. The Service forwards to a ready Pod on its backend port.',
    Drawing: RequestRoute, height: 302,
  },
  'bind-persistent-data': {
    title: 'The claim connects the Pod to the backing store',
    caption: 'The Pod references the claim. The claim binds to an eligible volume, which represents its backing store. A class can supply the provisioner and binding mode. Location compatibility is checked before the Pod can use the store.',
    Drawing: VolumeBinding, height: 310,
  },
  'authorise-identities': {
    title: 'Three decisions before a write',
    caption: 'Authentication identifies the caller. Authorisation evaluates the requested action. Admission evaluates the proposed write. A successful check at one gate leaves the later gate to evaluate independently.',
    Drawing: WriteChecks, height: 300,
  },
  'reconcile-from-git': {
    title: 'From reviewed revision to verified service',
    caption: 'A delivery controller pulls and renders a reviewed revision, compares it with the live API state and syncs as configured. Workload reconciliation and verification supply evidence after sync.',
    Drawing: Delivery, height: 320,
  },
  'operate-a-restricted-site': {
    title: 'Follow a release inside the site boundary',
    caption: 'The site imports only approved artefacts. A local repository and registry supply the controller and eligible workers. Local DNS, networking, volumes and the API must support a cold replacement during disconnection.',
    Drawing: RestrictedSite, height: 352,
  },
};

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  const { title, caption, Drawing, height } = diagram;
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    <Drawing />
  </StaticFigure>;
}
