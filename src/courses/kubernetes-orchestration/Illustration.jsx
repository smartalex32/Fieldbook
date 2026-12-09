import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Box({ x, y, width, label, detail }) {
  return <g>
    <rect x={x} y={y} width={width} height="52" rx="5" fill="var(--surface)" stroke="var(--chart-axis)" />
    <text x={x + width / 2} y={y + 22} fill="var(--text)" textAnchor="middle" fontSize="17" fontWeight="650">{label}</text>
    <text x={x + width / 2} y={y + 41} fill="var(--text)" textAnchor="middle" fontSize="14">{detail}</text>
  </g>;
}

function Arrow({ points, tone = 'var(--chart-blue)', dash }) {
  const [endX, endY] = points.at(-1);
  const [lastX, lastY] = points.at(-2);
  const angle = Math.atan2(endY - lastY, endX - lastX) * 180 / Math.PI;
  return <g>
    <polyline points={points.map(point => point.join(',')).join(' ')} fill="none"
      stroke={tone} strokeWidth="2" strokeDasharray={dash} />
    <path d="M0 0L-8 -4V4Z" fill={tone} transform={`translate(${endX} ${endY}) rotate(${angle})`} />
  </g>;
}

function ControlPlane() {
  return <StaticFigure title="Submit, persist, observe and act"
    caption="A client submits desired state to the API, which stores it in etcd. The controller and scheduler observe through the API and write changes back. The kubelet picks up the recorded assignment and acts on the worker. Incoming catalogue traffic and the data mount use separate network and storage paths."
    viewBox="0 0 424 374">
    <Box x={12} y={14} width={184} label="Release client" detail="Submit desired state" />
    <Arrow points={[[104, 66], [104, 92]]} />
    <Box x={12} y={92} width={184} label="API server" detail="Identity and admission" />
    <Arrow points={[[196, 118], [245, 118]]} tone="var(--chart-violet)" dash="6 3" />
    <Box x={245} y={92} width={166} label="etcd" detail="Persist API state" />
    <Arrow points={[[54, 144], [54, 177]]} tone="var(--chart-secondary)" dash="2 3" />
    <Arrow points={[[155, 177], [155, 144]]} />
    <Box x={12} y={177} width={184} label="Control loops" detail="Observe and write back" />
    <Arrow points={[[177, 144], [177, 159], [323, 159], [323, 177]]} tone="var(--chart-secondary)" dash="2 3" />
    <Box x={245} y={177} width={166} label="Kubelet" detail="Observe assignment" />
    <Arrow points={[[328, 229], [328, 268]]} tone="var(--chart-primary)" />
    <Box x={245} y={268} width={166} label="Pod on worker" detail="Run and serve" />
    <Arrow points={[[196, 288], [245, 288]]} tone="var(--chart-blue)" />
    <Arrow points={[[196, 335], [220, 335], [220, 311], [245, 311]]} tone="var(--chart-violet)" dash="6 3" />
    <text x="191" y="292" textAnchor="end" fill="var(--text)" fontSize="15">Application traffic</text>
    <text x="191" y="339" textAnchor="end" fill="var(--text)" fontSize="15">Storage access</text>
  </StaticFigure>;
}

const paths = {
  'route-external-requests': {
    title: 'One outside address, separate decisions',
    caption: 'The client reaches the edge listener by name. The implemented route selects the Service using the host and path. The Service forwards to a ready Pod on its backend port.',
    steps: [
      ['Client', 'catalogue.example.test'],
      ['Edge listener', 'TLS and host/path match'],
      ['Cedar Service', 'port 80'],
      ['Ready Pod', 'port 8080'],
    ],
  },
  'bind-persistent-data': {
    title: 'The claim connects the Pod to the backing store',
    caption: 'The Pod references the claim. The claim binds to an eligible volume, which represents its backing store. A class can supply the provisioner and binding mode. Location compatibility is checked before the Pod can use the store.',
    steps: [
      ['Pod', 'References a claim'],
      ['PersistentVolumeClaim', 'Requests class, capacity and access'],
      ['PersistentVolume', 'Binds to the claim'],
      ['Backing store', 'Driver and location determine access'],
    ],
  },
  'authorise-identities': {
    title: 'Three decisions before a write',
    caption: 'Authentication identifies the caller. Authorisation evaluates the requested action. Admission evaluates the proposed write. A successful check at one gate leaves the later gate to evaluate independently.',
    steps: [
      ['Authentication', 'Who is calling?'],
      ['Authorisation', 'May they write this object?'],
      ['Admission', 'Is this proposed object allowed?'],
      ['API storage', 'Persist an accepted change'],
    ],
  },
  'reconcile-from-git': {
    title: 'From reviewed revision to verified service',
    caption: 'A delivery controller pulls and renders a reviewed revision, compares it with the live API state and syncs as configured. Workload reconciliation and verification supply evidence after sync.',
    steps: [
      ['Reviewed revision', 'Versioned inputs and pinned artefacts'],
      ['Delivery controller', 'Pull, render and compare'],
      ['Kubernetes API', 'Accept and persist the sync'],
      ['Catalogue response', 'Check replica health and a real read'],
    ],
  },
  'operate-a-restricted-site': {
    title: 'Follow a release inside the site boundary',
    caption: 'The site imports only approved artefacts. A local repository and registry supply the controller and eligible workers. Local DNS, networking, volumes and the API must support a cold replacement during disconnection.',
    steps: [
      ['Approved import', 'Record identity and integrity'],
      ['Local sources', 'Git, image and chart versions'],
      ['Local cluster', 'Control plane, nodes and data'],
      ['Site readers', 'Verify the normal request path'],
    ],
  },
};

export default function Illustration({ lesson }) {
  if (lesson.id === 'trace-control-plane') return <ControlPlane />;
  const path = paths[lesson.id];
  if (!path) return null;

  return <StaticFigure title={path.title} caption={path.caption} viewBox="0 0 340 309">
    {path.steps.map(([label, detail], index) => {
      const y = 11 + index * 78;
      return <g key={label}>
        <Box x={22} y={y} width={296} label={label} detail={detail} />
        {index < path.steps.length - 1 && <Arrow points={[[170, y + 52], [170, y + 78]]} />}
      </g>;
    })}
  </StaticFigure>;
}
