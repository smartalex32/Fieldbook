import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const accent = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';

function Box({ x, y, label, width = 114, tone = accent }) {
  return <g>
    <rect x={x} y={y} width={width} height="42" rx="6" fill="var(--panel)" stroke={tone} strokeWidth="2" />
    <text x={x + width / 2} y={y + 26} textAnchor="middle" fill="var(--text)" fontSize="15">{label}</text>
  </g>;
}

function Arrow({ x1, y1, x2, y2, tone = accent }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return <g stroke={tone} strokeWidth="2" fill="none">
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    <path d="M-7 -4L0 0L-7 4" transform={`translate(${x2} ${y2}) rotate(${angle * 180 / Math.PI})`} />
  </g>;
}

function Label({ x = 280, y, children }) {
  return <text x={x} y={y} fill="var(--text)" fontSize="14" textAnchor="middle">{children}</text>;
}

const figures = {
  'de-workloads': {
    title: 'From capture to serving',
    caption: 'The station accepts writes independently. Ingestion saves raw input, then checks and transforms it before the analytical product becomes visible.',
    drawing: <>
      <Box x={16} y={65} label="Station writes" />
      <Box x={154} y={65} label="Raw copy" />
      <Box x={292} y={65} label="Curated facts" />
      <Box x={430} y={65} label="Analytical reads" tone={secondary} />
      <Arrow x1={130} y1={86} x2={153} y2={86} />
      <Arrow x1={268} y1={86} x2={291} y2={86} />
      <Arrow x1={406} y1={86} x2={429} y2={86} tone={secondary} />
      <Label x={142} y={47}>Ingest</Label>
      <Label x={280} y={47}>Transform</Label>
      <Label x={418} y={47}>Serve</Label>
    </>,
  },
  'de-records': {
    title: 'Three shapes, one station identity',
    caption: 'A typed catalogue, a nested observation and an image index share the station key. Image pixels stay in a separate object.',
    drawing: <>
      <Box x={220} y={16} label="Station A" width={120} />
      {[104, 280, 456].map(x => <Arrow key={x} x1={280} y1={58} x2={x} y2={105} />)}
      <Box x={28} y={106} label="Station table" width={152} />
      <Box x={204} y={106} label="Nested JSON" width={152} />
      <Box x={380} y={106} label="Image + index" width={152} tone={secondary} />
      <Label x={104} y={172}>A · North</Label>
      <Label x={280} y={172}>A · reading · status</Label>
      <Label x={456} y={172}>A · photo ref.</Label>
    </>,
  },
  'de-platform-storage': {
    title: 'Two snapshots share one data file',
    caption: 'Snapshot 42 references the existing file for day 1 and the replacement for day 2. Snapshot 41 continues to reference the original day 2 file while retained.',
    drawing: <>
      <Box x={110} y={20} label="Snapshot 41" />
      <Box x={336} y={20} label="Snapshot 42" tone={secondary} />
      <Box x={20} y={130} label="Day 2 original" width={140} />
      <Box x={210} y={130} label="Day 1 shared" width={140} />
      <Box x={400} y={130} label="Day 2 corrected" width={140} tone={secondary} />
      <Arrow x1={164} y1={62} x2={90} y2={129} />
      <Arrow x1={167} y1={62} x2={261} y2={129} />
      <Arrow x1={393} y1={62} x2={299} y2={129} tone={secondary} />
      <Arrow x1={396} y1={62} x2={470} y2={129} tone={secondary} />
    </>,
  },
  'de-dimensional': {
    title: 'Star and snowflake join paths',
    caption: 'The star stores site in the station dimension. The snowflake reaches site through a second dimension. The reading grain stays one accepted observation per station and sequence.',
    drawing: <>
      <Label x={72} y={55}>Star</Label>
      <Box x={143} y={29} label="Reading fact" />
      <Arrow x1={257} y1={50} x2={301} y2={50} />
      <Box x={302} y={29} label="Station with site" width={160} tone={secondary} />
      <Label x={72} y={132}>Snowflake</Label>
      <Box x={143} y={106} label="Reading fact" />
      <Arrow x1={257} y1={127} x2={301} y2={127} />
      <Box x={302} y={106} label="Station" width={98} />
      <Arrow x1={400} y1={127} x2={440} y2={127} tone={secondary} />
      <Box x={441} y={106} label="Site" width={91} tone={secondary} />
    </>,
  },
  'de-columnar': {
    title: 'Chunks inside one Parquet file',
    caption: 'Read the temperature chunks in the selected file if a query needs only temperature. A filter for temperature above 295 K can skip group 1 if its 290–295 K range is usable. Group 2 still needs evaluation.',
    drawing: <>
      <Label x={82} y={51}>Group 1</Label>
      <Label x={82} y={107}>Group 2</Label>
      {[[25, "290–295 K"], [81, "296–305 K"]].map(([y, range]) => <g key={y}>
        <Box x={140} y={y} label="Station chunk" width={180} tone={secondary} />
        <Box x={330} y={y} label={range} width={200} />
      </g>)}
      <rect x="140" y="137" width="390" height="36" rx="6" fill="var(--panel)" stroke="var(--line)" />
      <Label x={335} y={160}>Footer · schema and row group metadata</Label>
    </>,
  },
  'de-cdc-logs': {
    title: 'Catalogue snapshot and ordered edits',
    caption: 'The snapshot places A in North at position 100. Later log entries move A to West and then delete its current row. These are illustrative source positions.',
    drawing: <>
      <Box x={18} y={67} label="A · North" width={146} />
      <Box x={207} y={67} label="A · West" width={146} />
      <Box x={396} y={67} label="Delete A" width={146} tone={secondary} />
      <Arrow x1={164} y1={88} x2={206} y2={88} />
      <Arrow x1={353} y1={88} x2={395} y2={88} tone={secondary} />
      <Label x={91} y={45}>Snapshot</Label>
      <Label x={280} y={45}>Update</Label>
      <Label x={469} y={45}>Delete</Label>
      <Label x={91} y={139}>100</Label>
      <Label x={280} y={139}>105</Label>
      <Label x={469} y={139}>121</Label>
    </>,
  },
  'de-orchestration': {
    title: 'Publication depends on the staged interval and its tests',
    caption: 'Stage receives one interval definition. Publication requires a passing check for that candidate. Adjacent intervals have distinct runs and a disjoint timestamp boundary.',
    drawing: <>
      <Box x={15} y={45} label="Input interval" />
      <Box x={153} y={45} label="Stage" />
      <Box x={291} y={45} label="Validate" />
      <Box x={429} y={45} label="Publish" tone={secondary} />
      <Arrow x1={129} y1={66} x2={152} y2={66} />
      <Arrow x1={267} y1={66} x2={290} y2={66} />
      <Arrow x1={405} y1={66} x2={428} y2={66} tone={secondary} />
      <Label x={72} y={123}>Run 1 [12, 13)</Label>
      <Label x={72} y={150}>Run 2 [13, 14)</Label>
      <Label x={352} y={123}>Validates one candidate</Label>
      <Label x={352} y={150}>from that same interval</Label>
    </>,
  },
  'de-distributed': {
    title: 'Shuffle routes equal keys to the same destination',
    caption: 'Both input tasks scan A and B. A shuffle can group all A contributions in one destination and all B contributions in another. A heavy key can leave its destination doing most of the work.',
    drawing: <>
      <Box x={40} y={24} label="Scan 1 · A, B" width={145} />
      <Box x={40} y={117} label="Scan 2 · A, B" width={145} />
      <Box x={376} y={24} label="Group A" width={145} />
      <Box x={376} y={117} label="Group B" width={145} tone={secondary} />
      <Arrow x1={185} y1={45} x2={375} y2={45} />
      <Arrow x1={185} y1={45} x2={375} y2={138} tone={secondary} />
      <Arrow x1={185} y1={138} x2={375} y2={45} />
      <Arrow x1={185} y1={138} x2={375} y2={138} tone={secondary} />
    </>,
  },
  'de-lineage': {
    title: 'A run links specific input and output versions',
    caption: 'Run R42 uses a reading manifest and station snapshot, producing mart version 42. A later run can produce a new revision while preserving the link to R42.',
    drawing: <>
      <Box x={16} y={24} label="Manifest M19" width={144} />
      <Box x={16} y={117} label="Snapshot S12" width={144} />
      <Box x={220} y={71} label="Run R42" width={125} />
      <Box x={402} y={71} label="Mart v42" width={142} tone={secondary} />
      <Arrow x1={160} y1={45} x2={219} y2={92} />
      <Arrow x1={160} y1={138} x2={219} y2={92} />
      <Arrow x1={345} y1={92} x2={401} y2={92} tone={secondary} />
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  return figure && <StaticFigure title={figure.title} caption={figure.caption}>
    {figure.drawing}
  </StaticFigure>;
}
