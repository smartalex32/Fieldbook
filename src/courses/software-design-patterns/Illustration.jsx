import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const muted = 'var(--muted)';
const fill = 'var(--surface)';

function Box({ x, y, width, label }) {
  return (
    <>
      <rect x={x} y={y} width={width} height="35" rx="4" fill={fill} stroke={muted} />
      <text x={x + width / 2} y={y + 22} textAnchor="middle" fill={ink} fontSize="15">{label}</text>
    </>
  );
}

function Arrow({ x1, y1, x2, y2, dashed = false, generalization = false, returning = false }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / length;
  const uy = (y2 - y1) / length;
  const bx = x2 - 10 * ux;
  const by = y2 - 10 * uy;
  const points = `${bx - 4 * uy},${by + 4 * ux} ${x2},${y2} ${bx + 4 * uy},${by - 4 * ux}`;
  return (
    <g stroke={returning ? 'var(--green)' : 'var(--accent)'} strokeWidth="1.4">
      <line x1={x1} y1={y1} x2={generalization ? bx : x2} y2={generalization ? by : y2} strokeDasharray={dashed ? '5 4' : undefined} />
      {generalization ? <polygon points={points} fill="var(--plot)" /> : <polyline points={points} fill="none" />}
    </g>
  );
}

function Label({ x, y, children }) {
  return <text x={x} y={y} fill={ink} fontSize="14" textAnchor="middle">{children}</text>;
}

function Depth() {
  return (
    <StaticFigure title="Where the newest-reading rule lives" caption="Above, the view asks for raw data and chooses the filter, sort and tie-break. Below, the index owns those decisions behind one query." viewBox="0 0 380 172">
      <Box x={12} y={35} width={142} label="View sorts and filters" />
      <Box x={226} y={35} width={142} label="Raw storage" />
      <Arrow x1={154} y1={52} x2={226} y2={52} />
      <Label x={190} y={25}>listAll()</Label>
      <path d="M 12 86 H 368" stroke={muted} strokeDasharray="4 4" />
      <Box x={12} y={122} width={142} label="View displays result" />
      <Box x={226} y={122} width={142} label="Index owns ordering" />
      <Arrow x1={154} y1={139} x2={226} y2={139} />
      <Label x={190} y={112}>latestFor(stationId)</Label>
    </StaticFigure>
  );
}

function Composition() {
  return (
    <StaticFigure title="A subtype and its snap collaborator" caption="The hollow triangle points to the general shape type. The plain navigable association from Note to SnapRule means the note refers to a rule. Other objects can use the same rule." viewBox="0 0 380 186">
      <Box x={31} y={20} width={108} label="Shape" />
      <Box x={31} y={131} width={108} label="Note" />
      <Box x={242} y={131} width={108} label="SnapRule" />
      <Arrow x1={85} y1={131} x2={85} y2={55} generalization />
      <Label x={144} y={98}>generalisation</Label>
      <Arrow x1={139} y1={149} x2={242} y2={149} />
      <Label x={190} y={139}>snap</Label>
    </StaticFigure>
  );
}

function Injection() {
  return (
    <StaticFigure title="Startup chooses the clock" caption="The composition root constructs StationStatus with a configured clock. At runtime StationStatus calls the Clock contract. Tests use the same construction with a fixed clock." viewBox="0 0 380 186">
      <Box x={111} y={14} width={158} label="Composition root" />
      <Box x={17} y={134} width={132} label="StationStatus" />
      <Box x={238} y={134} width={125} label="Clock" />
      <Arrow x1={142} y1={49} x2={85} y2={134} dashed />
      <Arrow x1={235} y1={49} x2={299} y2={134} dashed />
      <Label x={70} y={84}>creates</Label>
      <Label x={307} y={84}>chooses</Label>
      <Arrow x1={149} y1={152} x2={238} y2={152} />
      <Label x={191} y={142}>instant()</Label>
    </StaticFigure>
  );
}

function WrapperOrder() {
  return (
    <StaticFigure title="One request, two attempts" caption="A timing wrapper outside retry logs once, after retry finishes. A timer placed inside retry would surround every read attempt and log twice in this trace." viewBox="0 0 380 244">
      <Box x={12} y={12} width={96} label="Timer" />
      <Box x={142} y={12} width={96} label="Retry" />
      <Box x={272} y={12} width={96} label="Reader" />
      <path d="M 60 47 V 228 M 190 47 V 228 M 320 47 V 228" stroke={muted} strokeDasharray="4 4" />
      <Arrow x1={60} y1={79} x2={190} y2={79} />
      <Label x={125} y={71}>read</Label>
      <Arrow x1={190} y1={107} x2={320} y2={107} />
      <Label x={255} y={99}>attempt 1</Label>
      <Arrow x1={320} y1={131} x2={190} y2={131} dashed returning />
      <Label x={255} y={124}>error</Label>
      <Arrow x1={190} y1={160} x2={320} y2={160} />
      <Label x={255} y={152}>attempt 2</Label>
      <Arrow x1={320} y1={190} x2={190} y2={190} dashed returning />
      <Label x={255} y={181}>reading</Label>
      <Arrow x1={190} y1={216} x2={60} y2={216} dashed returning />
      <Label x={125} y={207}>reading</Label>
    </StaticFigure>
  );
}

function SharedGlyph() {
  return (
    <StaticFigure title="One triangle path, two placements" caption="Each placement draws the same immutable path at its own x coordinate. Selecting A changes A’s flag and adds its dashed selection outline. B’s position and flag stay as shown." viewBox="0 0 380 196">
      <Box x={86} y={12} width={208} label="Shared immutable triangle path" />
      <Arrow x1={91} y1={91} x2={137} y2={47} />
      <Arrow x1={289} y1={91} x2={243} y2={47} />
      <rect x="13" y="91" width="156" height="92" rx="4" fill={fill} stroke={muted} />
      <rect x="211" y="91" width="156" height="92" rx="4" fill={fill} stroke={muted} />
      <Label x={91} y={110}>Placement A</Label>
      <Label x={289} y={110}>Placement B</Label>
      <path d="M 91 118 l 15 29 h -30 z M 289 118 l 15 29 h -30 z" fill="none" stroke={ink} strokeWidth="1.6" />
      <rect x="69" y="114" width="44" height="39" rx="2" fill="none" stroke="var(--accent)" strokeDasharray="4 3" />
      <Label x={91} y={170}>x = 10, selected = true</Label>
      <Label x={289} y={170}>x = 50, selected = false</Label>
    </StaticFigure>
  );
}

function WrapperAndPlacement() {
  return <><WrapperOrder /><SharedGlyph /></>;
}

function Observer() {
  return (
    <StaticFigure title="Notify observers after committing" caption="Time runs downwards. The connection applies cancel and is idle before it tells the badge and chart. Both subscribers observe the same accepted state." viewBox="0 0 380 244">
      <Box x={10} y={12} width={110} label="Connection" />
      <Box x={143} y={12} width={94} label="Badge" />
      <Box x={275} y={12} width={94} label="Chart" />
      <path d="M 65 47 V 230 M 190 47 V 230 M 322 47 V 230" stroke={muted} strokeDasharray="4 4" />
      <Arrow x1={15} y1={77} x2={65} y2={77} />
      <Label x={40} y={69}>cancel</Label>
      <path d="M 65 103 H 113 V 130" stroke={muted} fill="none" />
      <Arrow x1={113} y1={130} x2={65} y2={130} />
      <Label x={131} y={96}>store idle</Label>
      <Arrow x1={65} y1={162} x2={190} y2={162} />
      <Label x={128} y={154}>onIdle()</Label>
      <Arrow x1={65} y1={207} x2={322} y2={207} />
      <Label x={251} y={198}>onIdle()</Label>
    </StaticFigure>
  );
}

function Commit() {
  return (
    <StaticFigure title="Two writes, one transaction" caption="The service asks the persistence adapter to perform both changes in one transaction. Failure in either write rolls back both." viewBox="0 0 380 185">
      <Box x={75} y={13} width={230} label="Accept observation" />
      <Arrow x1={190} y1={48} x2={190} y2={94} />
      <rect x={12} y={94} width={356} height={78} rx={4} fill="none" stroke={muted} strokeDasharray="4 4" />
      <Label x={190} y={115}>Transaction</Label>
      <Box x={24} y={124} width={143} label="Insert reading" />
      <Box x={213} y={124} width={143} label="Update latest" />
      <Arrow x1={167} y1={141} x2={213} y2={141} />
    </StaticFigure>
  );
}

function Plugin() {
  return (
    <StaticFigure title="Dispatch, decode and validate" caption="Ingestion looks up and invokes the versioned factory. It calls the resulting decoder and applies one common validator to the returned temperature and the envelope." viewBox="0 0 380 235">
      <Box x={12} y={14} width={130} label="Ingestion" />
      <Box x={240} y={14} width={128} label="Registry" />
      <Box x={240} y={100} width={128} label="Decoder" />
      <Box x={12} y={187} width={153} label="Validate reading" />
      <Arrow x1={142} y1={27} x2={240} y2={27} />
      <Label x={190} y={17}>Look up key</Label>
      <Arrow x1={240} y1={43} x2={142} y2={43} dashed returning />
      <Label x={190} y={61}>Return factory</Label>
      <Arrow x1={77} y1={49} x2={77} y2={109} />
      <Arrow x1={77} y1={109} x2={240} y2={109} />
      <Label x={158} y={98}>Call factory and decoder</Label>
      <Arrow x1={240} y1={127} x2={77} y2={127} dashed returning />
      <Label x={155} y={149}>Return temperature</Label>
      <Arrow x1={77} y1={127} x2={77} y2={187} />
      <Label x={183} y={177}>Check result and envelope</Label>
    </StaticFigure>
  );
}

const figures = {
  'pat-coupling-cohesion-deep-modules': Depth,
  'pat-composition-over-inheritance': Composition,
  'pat-dependency-injection-ioc': Injection,
  'pat-structural-decorator-composite': WrapperAndPlacement,
  'pat-behavioral-observer-state': Observer,
  'pat-enterprise-data-boundaries': Commit,
  'pat-extensible-plugin-architectures': Plugin,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
