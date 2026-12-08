import { code, lesson, reference as ref } from './lesson.js';
import { expectedMinutes, missing, rolling, schema, stationCounts } from './sql.js';

export const modeling = [
  lesson({
    id: 'db-relational-model-constraints',
    title: 'Relations, keys and constraints',
    summary: 'Build a station and observation schema that rejects invalid relationships and duplicate measurements.',
    outcome: 'Choose row identifiers and state at least three rules the database can enforce.',
    minutes: 20,
    intuition: 'OpenSky receives atmospheric measurements from stations A and B. The dashboard must also list station C, already registered and waiting to send its first reading.',
    figureAfter: 'Separate station and observation facts',
    concepts: [
      ['Separate station and observation facts', `The \`station\` table records which stations exist. The \`observation\` table records what they sent. Read down the station ID columns to see how one station can have zero, one or many observations.

| Station ID | Region |
| --- | --- |
| A | North |
| B | Coast |
| C | Coast |

| Station ID | Observed (s) | Received (s) | Temperature (°C) |
| --- | ---: | ---: | ---: |
| A | 60 | 65 | 10 |
| A | 180 | 190 | 14 |
| A | 480 | 500 | 20 |
| B | 180 | 184 | NULL |

The database’s schema describes the structure and rules for these records. A column’s domain is the set of values it can hold. In the relational model, a relation is a set of rows (tuples) with named columns (attributes). A Structured Query Language (SQL) table represents a similar structure with its own rules for duplicate rows and missing values.`],
      ['Read a query from its table to its result', 'SQL asks for a result by describing the rows and columns to return. Here `FROM station` names the input, `WHERE region = \'Coast\'` keeps B and C, and `SELECT station_id` keeps just the ID column. `ORDER BY` controls display order. You can trace the result on paper or compare this transcript after loading the fixture in the example below.' + code('sql', `
SELECT station_id
FROM station
WHERE region = 'Coast'
ORDER BY station_id;`) + code('text', `
station_id
----------
B
C`)],
      ['Give each row an identity', 'A candidate key is a set of columns that identifies every row uniquely. Every column in the set is needed. Choose one as the primary key. A natural key has meaning in the domain, while a surrogate key is an assigned identifier. A composite key has multiple columns. In this exercise there is at most one measurement per station per whole second. If devices can emit multiple samples in a second, change the identity rule to include a stable source event identifier or a finer timestamp. Enforce any additional candidate keys with both uniqueness and required values.'],
      ['Encode relationships and admissible values', 'A foreign key requires a value to refer to an existing key. Decide how parent deletion should work. The example blocks station deletion while observations still reference it. SQL represents a missing value with NULL. Here that means the station sent an observation without a usable temperature, while a measured 0 °C is a value. NOT NULL requires a supplied value. CHECK rejects a false condition and can accept an unknown result from NULL.'],
    ],
    example: ['Optional exercise: create the OpenSky fixture', 'Use the populated tables above for the paper exercises. To run the SQL, load these statements once in a disposable PostgreSQL 17 database. For SQLite 3.37 or later, change `temperature_c NUMERIC` to `temperature_c REAL`, add `STRICT` after the closing parenthesis of each CREATE TABLE, and first run `PRAGMA foreign_keys = ON;` on each connection. Ordinary SQLite affinity can accept nonnumeric text or a fractional value in an INTEGER column, so use the strict variant for this fixture.' + code('sql', schema)],
    questions: [
      ['Station C exists. The observation (C, 180, 185, NULL) uses a new key and reaches the collector after its event time. Is NULL temperature allowed by the example\'s constraints?', 'Yes. The temperature check allows the unknown result from NULL, and the other constraints hold.'],
      ['A new observation (D, 180, 185, NULL) names station D, which has no row in station. What does the example\'s enabled foreign key do?', 'It rejects the observation because D has no referenced station row.'],
    ],
    check: ['Which key enforces the example’s observation identity?', ['observed_s', 'station_id', '(station_id, observed_s)'], 2, 'One station sends many observations and several stations can share a second. Only the pair identifies one observation.'],
    sources: [ref('DB-01', 'ch. 2 and 6, relational and entity–relationship models'), ref('DB-06', 'Constraints', 'ddl-constraints.html'), ref('DB-07', 'Foreign Keys', 'foreignkeys.html'), ref('DB-07', 'STRICT Tables', 'stricttables.html')],
  }),
  lesson({
    id: 'db-relational-model-normalization',
    title: 'Normalise a telemetry export',
    summary: 'Split the export into tables so each fact has one home, and decide when a deliberate copy is worth maintaining.',
    outcome: 'Propose a lossless station–observation decomposition and explain which anomalies it removes.',
    minutes: 19,
    prerequisites: ['db-relational-model-constraints'],
    intuition: 'The region name appears on every row of a sensor export. Renaming a region requires touching thousands of rows, and deleting its last sample erases its station metadata.',
    figureAfter: 'Dependencies reveal the appropriate grain',
    concepts: [
      ['Dependencies reveal the appropriate grain', 'If two rows have the same station ID, they must use the same region ID under this model. That rule is a functional dependency. In general, X → Y means two legal rows with the same X must have the same Y. Decide the rule from the data’s meaning, since a small sample can agree by chance. In the export, station_id → region_id, region_id → region_name, and (station_id, observed_s) identifies a measurement. A station region belongs to the station grain, the level at which a fact holds. Storing it per sample creates update, insertion and deletion anomalies.'],
      ['Normal forms isolate independent facts', 'First normal form (1NF) uses one value from the declared domain per attribute and avoids repeating groups such as temp_1 and temp_2. Second normal form (2NF) requires non-key attributes to depend on the whole of every candidate key. Third normal form (3NF) requires each nontrivial dependency X → A to have a superkey X or an attribute A that belongs to a candidate key. A superkey uniquely identifies rows and may contain extra columns. Boyce–Codd normal form (BCNF) removes the latter exception: every nontrivial determinant must be a superkey.'],
      ['Check the split and own the copies', 'A lossless split reconstructs the original legal data by joining the pieces. In the split of observation with station metadata, the shared station_id is a key of Station, so each observation reconstructs exactly once. Keeping a separate Region also makes region_id → region_name locally enforceable. A general BCNF split can lose dependency preservation, meaning some original dependencies require checking across relations. A dependency-preserving 3NF design can then be preferable. Denormalisation is deliberate duplication. Keep the original authoritative and specify a refresh, freshness bound and reconciliation for its copy.'],
    ],
    example: ['Split a flat row into three facts', 'From (A, 180, R1, North, 14 °C) record Station(A, R1), Region(R1, North), and Observation(A, 180, 14 °C). Join observations to stations on station_id and stations to regions on region_id. If the name changes, update the Region row once. A summary for the dashboard can copy it with a recorded refresh time. Preserve historical region membership separately if a station can move. The smaller runnable fixture assumes the region is a simple label attached to each station.'],
    practice: ['A 40,000-row export repeats the name for one region. How many authoritative records need rewriting in the two designs?', 'The flat export needs 40,000 row changes for a full rename. The decomposed design updates one Region record. Any deliberately copied display value still needs its chosen refresh process.'],
    check: ['Why does the station split preserve the observation rows on reconstruction?', ['The shared station_id is unique in Station', 'Both sides are sorted by time', 'Every observation has a different temperature'], 0, 'The foreign key finds an existing station and the station key limits the match to one.'],
    sources: [ref('DB-01', 'ch. 7, normal forms and decomposition')],
  }),
  lesson({
    id: 'db-sql-joins-aggregates',
    title: 'Relational operations, joins and aggregates',
    summary: 'Predict what one result row represents and keep stations that have no recent readings.',
    outcome: 'Write and check a left join with grouping and missing measurements.',
    minutes: 23,
    prerequisites: ['db-relational-model-constraints'],
    intuition: 'The freshness dashboard must show every registered station, including station C with no observations.',
    figureAfter: 'Relational operations compose',
    lab: 'lab-db-05',
    labPrompt: 'Switch from Inner to Left, then keep Left and move the cutoff to 181 s. Compare Station B and Station C in the result.',
    labModelNote: 'The browser model applies the time predicate before matching. It retains duplicate matches and counts non-null temperatures separately from observation rows.',
    concepts: [
      ['Relational operations compose', 'Start with the OpenSky station and observation tables. A filter keeps rows that satisfy a condition, and a projection chooses columns to show. A join pairs rows from two tables. An inner join keeps pairs that satisfy its matching condition. An outer join can also keep rows that lack a match. Relational algebra gives names to these operations. Its selection and projection correspond here to SQL WHERE and SELECT, and its Cartesian product pairs every left row with every right row. UNION and EXCEPT provide union and difference for compatible SQL results. SQL normally keeps duplicates, so use SELECT DISTINCT for set-like projection. An explicit ORDER BY determines display order.'],
      ['Preserve the left row through an empty match', `Start from the three station rows. For each, look for observations with the same station ID **and** time at least 120 s. These are the two tests in \`ON\`. A at 60 s fails the time test. B’s observation matches even with a missing temperature. C has no match, so a left join supplies a placeholder row with \`NULL\` for every observation column. Here are the intermediate rows, showing just the columns used in the counts.

| Station ID | Observation time (s) | Temperature (°C) |
| --- | ---: | ---: |
| A | 180 | 14 |
| A | 480 | 20 |
| B | 180 | NULL |
| C | NULL | NULL |

Now move the time test into \`WHERE\`, leaving only the ID match in \`ON\`. The join initially adds A’s 60 s row to the four rows above. The new \`WHERE\` removes it and C’s placeholder, because \`NULL >= 120\` is unknown and \`WHERE\` keeps only true. At the 120 s cutoff, B’s 180 s observation still qualifies. Raise the cutoff to 181 s and B’s 180 s observation also falls away. With the cutoff in \`ON\`, both B and C would have placeholder rows at 181 s.`],
      ['Group rows and count what matters', 'GROUP BY produces one row per distinct group. COUNT(*) counts rows including the left-join placeholder. COUNT(o.observed_s) counts observed rows because the source column is non-null. COUNT(o.temperature_c) counts reported values and makes no judgment about sensor quality. AVG ignores NULL and yields NULL when no temperatures are present. WHERE filters input rows and HAVING filters aggregate groups.'],
    ],
    example: ['Report samples since second 120', `Group the intermediate rows by station ID. A has two times and two temperatures, so its mean is (14 + 20) / 2 = 17 °C. B has one time and no temperature, and C’s placeholder has neither. The query below runs on the OpenSky fixture in PostgreSQL or SQLite.

| Station | Samples | Reported temperatures | Mean (°C) |
| --- | ---: | ---: | ---: |
| A | 2 | 2 | 17 |
| B | 1 | 0 | NULL |
| C | 0 | 0 | NULL |

To keep just the groups with recent observations after counting, add \`HAVING COUNT(o.observed_s) > 0\` before \`ORDER BY\`.` + code('sql', stationCounts)],
    questions: [
      ['In the lesson\'s station-to-reading left join, put the 480 s cutoff in ON. What grouped count result follows?', 'A\'s reading at 480 s matches. B and C get placeholders, leaving sample counts A: 1, B: 0 and C: 0.'],
      ['In the same station-to-reading left join, put the 480 s cutoff in WHERE. Which station groups remain?', 'Only A remains, with one reading at 480 s. B\'s reading at 180 s is excluded and C\'s placeholder has an unknown reading time.'],
    ],
    applications: 'Joining two independent one-to-many children can multiply counts. If A has two recent observations and three open annotations, joining on station ID makes six pairs. Aggregate each child to one row per station before joining their totals.',
    check: ['Which count distinguishes a station with zero matching samples in this left join?', ['COUNT(*)', 'COUNT(o.observed_s)', 'COUNT(s.station_id)'], 1, 'The station fields and the placeholder row still exist. The observation timestamp is NULL only on the unmatched row.'],
    sources: [ref('DB-01', 'ch. 3–4 and 27, SQL and formal query languages'), ref('DB-04', 'lectures 1–2, Relational Model & Algebra and Modern SQL'), ref('DB-07', 'SELECT processing', 'lang_select.html')],
  }),
  lesson({
    id: 'db-modern-sql-ctes-windows',
    title: 'Subqueries, common table expressions and windows',
    summary: 'Find missing readings and calculate an average over the last five minutes while keeping each reading visible.',
    outcome: 'Choose a subquery, common table expression or window according to the result grain.',
    minutes: 20,
    prerequisites: ['db-sql-joins-aggregates'],
    figureAfter: 'A window keeps the current row',
    intuition: 'A long gap separates station A’s second and third samples. An average of the last three records can span far more than five minutes.',
    concepts: [
      ['Use a subquery to ask whether a match exists', 'A subquery is a query embedded in a statement. A correlated subquery refers to the current row of an outer query. EXISTS is true when the inner query returns any row. NOT EXISTS works for absence checks without the NULL ambiguity of NOT IN against a nullable list. On the fixture, this query returns C.' + code('sql', missing)],
      ['Name a stage or generate a series', 'A common table expression (CTE) names a query result within one statement. A recursive CTE has an initial term and a recursive term that runs on successive working sets until no new rows are produced. With UNION ALL, define a stopping condition and consider cycles when traversing edges. This query generates expected one-minute timestamps between seconds 60 and 180 and reveals that A missed second 120.' + code('sql', expectedMinutes)],
      ['A window keeps the current row', 'A window function with OVER adds a calculated value beside each input row. To calculate a running average by station, use PARTITION BY to keep stations separate, ORDER BY to put their samples in time order and a frame to say which neighbouring samples count. ROWS counts row positions. RANGE with numeric time and a 300-second offset includes values within the last five minutes, including the boundary and equal-time peers. Explicitly name the frame instead of relying on an engine default. A time filter outside the CTE keeps earlier history available for the frame.'],
    ],
    example: ['Compute means over the past 300 seconds', 'On the fixture, A at second 180 has (10 + 14) / 2 = 12 °C. At second 480, second 180 is exactly on the boundary, so the mean is 17 °C from 14 and 20. B has only a missing temperature. The example uses numeric seconds in both engines. PostgreSQL can also use interval offsets with timestamp ordering; SQLite numeric RANGE offsets are appropriate with numeric ordering values.' + code('sql', rolling)],
    practice: ['If A’s last reading arrived at event second 481 instead of 480, what is its five-minute mean?', 'The window starts at second 181. Earlier values at 60 and 180 are outside it, leaving only 20 °C.'],
    check: ['What changes when the cutoff moves inside the CTE before the window is computed?', ['Earlier rows below the cutoff no longer contribute', 'The output automatically includes five minutes of earlier rows', 'The window becomes grouped output'], 0, 'The window only sees its own query’s input. The outer query can hide earlier rows after the calculation.'],
    sources: [ref('DB-06', 'WITH Queries', 'queries-with.html'), ref('DB-06', 'Window Functions tutorial', 'tutorial-window.html'), ref('DB-07', 'Window frame boundaries', 'windowfunctions.html')],
  }),
  lesson({
    id: 'db-jsonb-hybrid-modeling',
    title: 'Relational columns and JSONB',
    summary: 'Put identifiers and values the database must check in columns. Keep optional instrument details in a document field.',
    outcome: 'Choose typed columns and bounded document attributes for a changing payload.',
    minutes: 14,
    prerequisites: ['db-modern-sql-ctes-windows'],
    intuition: 'A humidity instrument reports firmware and enclosure metadata that the temperature-only instruments do not have. All readings still need reliable identity and time filtering.',
    concepts: [
      ['Protect stable fields', 'JavaScript Object Notation (JSON) represents nested objects, arrays and scalars. Keep station_id, observed_s, received_s and numeric measurements in typed columns where keys, bounds and joins are clear. Extra annotations can use a documented JSON shape with field units and version. Promote frequently filtered or constrained payload fields to columns when that simplifies enforcement or performance.'],
      ['Query PostgreSQL JSONB', 'PostgreSQL jsonb stores a parsed document representation. It supports containment and generalised inverted index (GIN) operator classes. An inverted index maps component values to matching items. The operator and operator class must agree. JSON null, an absent object key and SQL NULL are distinct cases. In SQLite, similarly named JSONB is a different representation with different operators and indexing options.'],
      ['Plan an upgrade path', 'Reject a non-object if the application expects keys. Decide which firmware values matter to dashboards and validate those explicitly. Record a document version when field interpretation changes, and migrate readers before writers change units. A JSON field can be large, and updating it introduces database write and index work.'],
    ],
    example: ['Find a calibration marker', 'On PostgreSQL 17 with the fixture loaded, add an object column, update A at second 60 and look for the marker. A’s first row is the single match. The index supports the predicate, but a tiny fixture will often scan.' + code('sql', `
ALTER TABLE observation ADD COLUMN metadata JSONB NOT NULL DEFAULT '{}'
  CHECK (jsonb_typeof(metadata) = 'object');
UPDATE observation SET metadata = '{"calibrated":true}'
WHERE station_id = 'A' AND observed_s = 60;
CREATE INDEX observation_metadata ON observation USING GIN (metadata);
SELECT station_id, observed_s FROM observation
WHERE metadata @> '{"calibrated":true}';`)],
    practice: ['Calibration expiry drives every ingest decision. Where would you store it?', 'Use a typed field on the record that owns the calibration, probably a calibration or instrument table. Add validity rules and join by calibration identity. The decision then depends on a value with declared type and provenance.'],
    check: ['What does the example object-shape check enforce?', ['Every key is calibrated', 'The JSON root is an object', 'All station metadata uses an identical key set'], 1, 'jsonb_typeof checks the top-level JSON type. Required keys and value rules need separate checks.'],
    sources: [ref('DB-06', 'JSON Types and JSONB Indexing', 'datatype-json.html'), ref('DB-07', 'JSONB representation', 'json1.html#jsonb')],
  }),
];
