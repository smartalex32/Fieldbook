import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const figures = {
  'db-relational-model-constraints': {
    title: 'One station, many observations',
    caption: 'Station A appears once on the left. Two observations refer to A. Station C may have no observation and still exists as a registered station.',
    boxes: [[20, 46, 208, ['Station', 'PK  station_id', 'A     North', 'C     Coast']],
      [313, 46, 228, ['Observation', 'PK  station_id + observed_s', 'FK  station_id', 'A     60 s', 'A     180 s']]],
    arrows: [[228, 92, 313, 92, '1 → many']],
  },
  'db-relational-model-normalization': {
    title: 'Move facts to their determinants',
    caption: 'The observation identifies a measurement. Its station identifies a region ID. That region ID identifies the region name, which can change independently.',
    boxes: [[16, 78, 159, ['Observation', 'A, 180 s', '14 °C']], [201, 78, 149, ['Station', 'A', 'R1']],
      [376, 78, 169, ['Region', 'R1', 'North']]],
    arrows: [[175, 106, 201, 106], [350, 106, 376, 106]],
  },
  'db-sql-joins-aggregates': {
    title: 'Select rows, then project columns',
    caption: 'Selecting observation times at or above 120 seconds removes A’s first record. Projecting only station ID can leave repeated IDs in SQL. DISTINCT removes them.',
    boxes: [[16, 56, 153, ['Input', 'A / 60 s', 'A / 180 s', 'A / 480 s', 'B / 180 s']],
      [199, 56, 163, ['Select time ≥ 120 s', 'A / 180 s', 'A / 480 s', 'B / 180 s']],
      [392, 56, 152, ['Project station', 'A', 'A', 'B']]],
    arrows: [[169, 92, 199, 92], [362, 92, 392, 92]],
  },
  'db-modern-sql-ctes-windows': {
    title: 'Station A’s trailing window at second 480',
    caption: 'The 300-second frame begins at second 180 and includes the current row at second 480. The earlier observation at second 60 is outside it.',
    boxes: [[25, 86, 132, ['60 s', '10 °C · outside']], [175, 86, 176, ['180 s', '14 °C · boundary']],
      [369, 86, 166, ['480 s', '20 °C · current']]],
    arrows: [[194, 66, 520, 66, 'Included frame: 300 s']],
  },
  'db-storage-pages-btrees-lsm': {
    title: 'Ordered page paths and sorted runs',
    caption: 'A B+ tree lookup chooses a leaf by separator. A sorted-run design checks candidate runs for overlapping keys. A newer version can shadow an earlier one.',
    boxes: [[22, 27, 184, ['Root', 'Separator 500']], [22, 136, 184, ['Chosen leaf', 'Keys 500–699']],
      [326, 27, 212, ['Recent sorted run', 'Keys 200–600']], [326, 136, 212, ['Older sorted run', 'Keys 250–700']]],
    arrows: [[114, 88, 114, 136], [432, 88, 432, 136]],
  },
  'db-indexing-strategies-selectivity': {
    title: 'Composite index order',
    caption: 'The primary key groups A’s entries together. Apply equality on station A, then restrict the scan to seconds 180 through 480.',
    boxes: [[17, 76, 118, ['A · 60 s', 'Before range']], [153, 76, 118, ['A · 180 s', 'Included']],
      [289, 76, 118, ['A · 480 s', 'Included']], [425, 76, 118, ['B · 180 s', 'Other station']]],
    arrows: [[154, 57, 407, 57, 'One contiguous scan']],
  },
  'db-mvcc-locking-ssi': {
    title: 'Two versions of station A',
    caption: 'An earlier snapshot can still see the old reported value. A new snapshot after T7 commits sees the replacement. Both versions can occupy storage.',
    boxes: [[27, 72, 215, ['Old version', 'reporting: true', 'replaced by T7']],
      [317, 72, 216, ['New version', 'reporting: false', 'created by T7']]],
    arrows: [[242, 102, 317, 102, 'update']],
  },
  'db-wal-crash-recovery': {
    title: 'Log durability precedes the page',
    caption: 'The durable commit can be acknowledged before the changed data page is flushed. Restart uses log replay if the page remains behind.',
    boxes: [[17, 76, 152, ['Append WAL', 'Record the change']], [199, 76, 162, ['Flush WAL', 'Acknowledge commit']],
      [391, 76, 152, ['Flush page', 'Can happen later']]],
    arrows: [[169, 108, 199, 108], [361, 108, 391, 108]],
  },
  'db-migrations-backup-pitr': {
    title: 'Keep readers working through a schema change',
    caption: 'Expand the schema before deploying new writers. Follow the backfill with verification and switch readers. Contract after the last obsolete client is gone.',
    boxes: [[17, 76, 154, ['Expand', 'Compatible schema']], [201, 76, 158, ['Verify', 'Backfill and switch']],
      [389, 76, 154, ['Contract', 'Retire old shape']]],
    arrows: [[171, 106, 201, 106], [359, 106, 389, 106]],
  },
  'db-replication-ha-failover': {
    title: 'Receipt can be ahead of replay',
    caption: 'A primary commit reaches a standby through several steps. A query’s age depends on replay, even if transport and durable storage are current.',
    boxes: [[17, 76, 145, ['Primary', 'Commit position 910']], [207, 76, 146, ['Standby receipt', 'Position 930']],
      [398, 76, 145, ['Standby replay', 'Position 890']]],
    arrows: [[162, 106, 207, 106], [353, 106, 398, 106]],
  },
  'db-geospatial-postgis-rtrees': {
    title: 'A candidate can fail the exact distance',
    caption: 'A is within the circle and passes both tests. B fits the bounding rectangle but fails the radius test.',
    spatial: true,
  },
  'db-timeseries-storage-brin': {
    title: 'Skip page ranges with disjoint summaries',
    caption: 'For seconds 125 through 139, only Range 2 overlaps. The index identifies the relevant pages and the engine checks the actual rows.',
    boxes: [[17, 76, 154, ['Page range 1', '0–119 s · skip']], [201, 76, 158, ['Page range 2', '120–239 s · inspect']],
      [389, 76, 154, ['Page range 3', '240–359 s · skip']]],
    arrows: [[208, 57, 353, 57, 'Query: 125–139 s']],
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return (
    <StaticFigure title={figure.title} caption={figure.caption} viewBox="0 0 560 220">
      {figure.spatial ? (
        <g fill="none" stroke="var(--accent)" strokeWidth="2">
          <rect x="194" y="25" width="170" height="170" strokeDasharray="6 4" />
          <circle cx="279" cy="110" r="85" fill="var(--accent-soft)" />
          <circle cx="300" cy="87" r="5" fill="var(--accent)" />
          <circle cx="349" cy="41" r="5" fill="var(--accent)" />
          <g fill="var(--text)" stroke="none" fontSize="17">
            <text x="313" y="90">A</text><text x="365" y="45">B</text>
          </g>
        </g>
      ) : (
        <>
          {figure.boxes.map(([x, y, width, labels]) => (
            <g key={x + ',' + y} transform={`translate(${x} ${y})`}>
              <rect width={width} height={labels.length * 21 + 17} rx="8"
                fill="var(--accent-soft)" stroke="var(--accent-border)" />
              {labels.map((label, index) => (
                <text key={index} x="11" y={23 + 21 * index} fill="var(--text)"
                  fontSize="15" fontWeight={index === 0 ? 700 : 400}>{label}</text>
              ))}
            </g>
          ))}
          {figure.arrows.map(([x1, y1, x2, y2, label]) => (
            <g key={x1 + ',' + y1}>
              <path d={`M ${x1} ${y1} L ${x2} ${y2} ${x1 === x2
                ? `m-5 -8 l5 8 l5 -8`
                : `m-8 -5 l8 5 l-8 5`}`} fill="none" stroke="var(--accent)" strokeWidth="2" />
              {label && <text x={(x1 + x2) / 2} y={y1 - 11} textAnchor="middle"
                fontSize="14" fill="var(--text)">{label}</text>}
            </g>
          ))}
        </>
      )}
    </StaticFigure>
  );
}
