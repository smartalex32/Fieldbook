import { code, lesson, reference as ref } from './lesson.js';
import { expectedMinutes, missing, rolling, schema, stationCounts } from './sql.js';

export const modeling = [
  lesson({
    id: 'db-relational-model-constraints',
    title: 'Relations, keys and constraints',
    summary: 'Build a station and observation schema that rejects invalid relationships and duplicate measurements.',
    outcome: 'Choose row identifiers and state at least three rules the database can enforce.',
    minutes: 20,
    intuition: 'A library keeps one card for each member and one slip for each loan. A slip names a member, and it makes no sense if that member has no card. A member who has never borrowed a book still has a card. Databases use the same idea, with rules that are checked every time.\n\nOpenSky receives atmospheric measurements from stations A and B. The dashboard must also list station C, already registered and waiting to send its first reading.',
    figureAfter: 'Separate station and observation facts',
    conceptFigures: {
      'Read a query from its table to its result': 'query-coast',
      'Give each row an identity': 'composite-key',
      'Encode relationships and admissible values': 'rejected-rows',
    },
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

The database’s schema describes the structure and rules for these records. A column’s domain is the set of values it can hold.

In the relational model, a relation is a set of rows (tuples) with named columns (attributes). A Structured Query Language (SQL) table represents a similar structure with its own rules for duplicate rows and missing values.`],
      ['Read a query from its table to its result', 'SQL asks for a result by describing the rows and columns to return. Here `FROM station` names the input, `WHERE region = \'Coast\'` keeps B and C, and `SELECT station_id` keeps just the ID column. `ORDER BY` controls display order. You can trace the result on paper or compare this transcript after loading the fixture in the example below.' + code('sql', `
SELECT station_id
FROM station
WHERE region = 'Coast'
ORDER BY station_id;`) + code('text', `
station_id
----------
B
C`)],
      ['Give each row an identity', 'A candidate key is a set of columns that identifies every row uniquely. Every column in the set is needed. Choose one as the primary key.\n\nA natural key has meaning in the domain, while a surrogate key is an assigned identifier. A composite key has multiple columns.\n\nIn this exercise there is at most one measurement per station per whole second. If devices can emit multiple samples in a second, change the identity rule to include a stable source event identifier or a finer timestamp. If a table has a second candidate key, tell the database to keep it unique and always filled in.'],
      ['Encode relationships and admissible values', 'A foreign key requires a value to refer to an existing key. Decide how parent deletion should work. The example blocks station deletion while observations still reference it.\n\nSQL represents a missing value with NULL. Here that means the station sent an observation without a usable temperature, while a measured 0 °C is a value.\n\nNOT NULL requires a supplied value. CHECK rejects a false condition and can accept an unknown result from NULL.'],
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
    intuition: 'If you write a friend’s phone number in five notebooks, a new number means five corrections. Miss one, and your own notes disagree. Write it once and refer to it, and there is only one place to correct.\n\nThe region name appears on every row of a sensor export. Renaming a region requires touching thousands of rows, and deleting its last sample erases its station metadata.',
    figureAfter: 'Dependencies reveal the appropriate grain',
    conceptFigures: {
      'Normal forms isolate independent facts': 'three-tables',
      'Check the split and own the copies': 'lossless-join',
      'Dependencies reveal the appropriate grain': 'rename-anomaly',
    },
    concepts: [
      ['Dependencies reveal the appropriate grain', 'If two rows have the same station ID, they must use the same region ID under this model.\n\nThat rule is a functional dependency. In general, X → Y means two legal rows with the same X must have the same Y. Decide the rule from the data’s meaning, since a small sample can agree by chance.\n\nIn the export, station_id → region_id, region_id → region_name, and (station_id, observed_s) identifies a measurement.\n\nA station region belongs to the station grain, the level at which a fact holds. Storing it with every sample causes three problems. A rename can miss a row (update anomaly). A new station has no place until it sends a reading (insertion anomaly). Deleting its last reading also deletes what you know about the station (deletion anomaly).'],
      ['Normal forms isolate independent facts', 'The normal forms are increasingly strict tests of a table. Four are used here.\n\n**First normal form (1NF)** puts one value in each cell and avoids numbered columns such as temp_1 and temp_2.\n\n**Second normal form (2NF)** asks that every other column depends on the whole key. In the export the region depends on the station alone, which is only half of the key, so the table fails this test.\n\n**Third normal form (3NF)** also rules out a chain such as station → region → name. Stated exactly, each dependency X → A that is not trivial must have a superkey X or an attribute A that belongs to a candidate key. A superkey identifies rows uniquely and may contain extra columns. A dependency is trivial if A is already part of X.\n\n**Boyce–Codd normal form (BCNF)** removes the exception for A. The left side of every nontrivial dependency must be a superkey.'],
      ['Check the split and own the copies', 'A lossless split reconstructs the original legal data by joining the pieces.\n\nIn the split of observation with station metadata, the shared station_id is a key of Station, so each observation reconstructs exactly once. Keeping a separate Region also makes region_id → region_name locally enforceable.\n\nA general BCNF split can lose dependency preservation, meaning some original dependencies require checking across relations. A dependency-preserving 3NF design can then be preferable.\n\nDenormalisation is deliberate duplication. Keep the original authoritative and specify a refresh, freshness bound and reconciliation for its copy.'],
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
    intuition: 'A teacher lays the class list beside a pile of homework. To give marks, only the pupils with homework matter. To see who is missing, the whole list has to stay, with an empty space beside some names. That choice is the difference between two kinds of join.\n\nThe freshness dashboard must show every registered station, including station C with no observations.',
    figureAfter: 'Relational operations compose',
    lab: 'lab-db-05',
    labPrompt: 'The lab opens with an inner join. Switch to Left and look for C. Keep Left and move the cutoff to 181 s, then compare B and C in the result. Finally, put the time test in WHERE and see who disappears.',
    labModelNote: 'The second picture shows the joined rows before grouping, with the group’s mean beside them.',
    conceptFigures: {
      'Preserve the left row through an empty match': ['left-join-match', 'on-or-where'],
      'Group rows and count what matters': 'three-counts',
    },
    concepts: [
      ['Relational operations compose', 'Start with the OpenSky station and observation tables. A filter keeps rows that satisfy a condition, and a projection chooses columns to show.\n\nA join pairs rows from two tables. An inner join keeps pairs that satisfy its matching condition. An outer join can also keep rows that lack a match.\n\nRelational algebra gives names to these operations. Its selection and projection correspond here to SQL WHERE and SELECT, and its Cartesian product pairs every left row with every right row. UNION and EXCEPT provide union and difference for compatible SQL results.\n\nSQL normally keeps duplicates, so use SELECT DISTINCT for set-like projection. An explicit ORDER BY determines display order.'],
      ['Preserve the left row through an empty match', `Start from the three station rows. For each, look for observations with the same station ID **and** time at least 120 s. These are the two tests in \`ON\`. A at 60 s fails the time test. B’s observation matches even with a missing temperature. C has no match, so a left join supplies a placeholder row with \`NULL\` for every observation column. Here are the intermediate rows, showing just the columns used in the counts.

| Station ID | Observation time (s) | Temperature (°C) |
| --- | ---: | ---: |
| A | 180 | 14 |
| A | 480 | 20 |
| B | 180 | NULL |
| C | NULL | NULL |

Now move the time test into \`WHERE\`, leaving only the ID match in \`ON\`. The join initially adds A’s 60 s row to the four rows above. The new \`WHERE\` removes it and C’s placeholder, because \`NULL >= 120\` is unknown and \`WHERE\` keeps only true. At the 120 s cutoff, B’s 180 s observation still qualifies. Raise the cutoff to 181 s and B’s 180 s observation also falls away. With the cutoff in \`ON\`, both B and C would have placeholder rows at 181 s.`],
      ['Group rows and count what matters', 'GROUP BY produces one row per distinct group. COUNT(*) counts rows including the left-join placeholder. COUNT(o.observed_s) counts observed rows because the source column is non-null.\n\nCOUNT(o.temperature_c) counts reported values and makes no judgment about sensor quality. AVG ignores NULL and yields NULL when no temperatures are present.\n\nWHERE filters input rows and HAVING filters aggregate groups.'],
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
    intuition: 'A runner’s watch can show the average speed of the last five minutes beside every new position. The positions are not merged into one number. Each keeps its place and gains a second value.\n\nA long gap separates station A’s second and third samples. An average of the last three records can span far more than five minutes.',
    conceptFigures: {
      'Use a subquery to ask whether a match exists': 'not-exists',
      'Name a stage or generate a series': 'expected-minutes',
    },
    lab: 'lab-db-06',
    labPrompt: 'The lab opens on the example above, with the third reading at 480 s. Move it to 481 s and watch the reading at 180 s leave the frame. Then count by two rows and compare the mean at 600 s.',
    labModelNote: 'The frame at 480 s includes the reading at exactly 180 s. One second later it is outside.',
    concepts: [
      ['Use a subquery to ask whether a match exists', 'A subquery is a query embedded in a statement.\n\nA correlated subquery refers to the current row of an outer query.\n\nEXISTS is true when the inner query returns any row. NOT EXISTS is the safe way to look for something absent. The similar NOT IN returns no rows at all if its list contains a single NULL. On the fixture, this query returns C.' + code('sql', missing)],
      ['Name a stage or generate a series', 'A common table expression (CTE) names a query result within one statement.\n\nA recursive CTE has an initial term and a recursive term that runs on successive working sets until no new rows are produced.\n\nWith UNION ALL, define a stopping condition and consider cycles when traversing edges.\n\nThis query generates expected one-minute timestamps between seconds 60 and 180 and reveals that A missed second 120.' + code('sql', expectedMinutes)],
      ['A window keeps the current row', 'A window function with OVER adds a calculated value beside each input row.\n\nTo calculate a running average by station, use PARTITION BY to keep stations separate, ORDER BY to put their samples in time order and a frame to say which neighbouring samples count.\n\nROWS counts row positions. RANGE with numeric time and a 300-second offset includes values within the last five minutes, including the boundary and equal-time peers.\n\nExplicitly name the frame instead of relying on an engine default. Put a filter on time outside the CTE. A filter inside it would remove older rows before the frame can use them.'],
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
    intuition: 'A form has fixed boxes for name and date, because everybody has them and they must be filled in properly. At the bottom there is space for remarks. Nobody wants a box for every possible remark, and nobody wants the date hidden among the remarks.\n\nA humidity instrument reports firmware and enclosure metadata that the temperature-only instruments do not have. All readings still need reliable identity and time filtering.',
    conceptFigures: {
      'Protect stable fields': 'columns-and-document',
      'Query PostgreSQL JSONB': ['inverted-index', 'three-nothings'],
      'Plan an upgrade path': 'versioned-document',
    },
    concepts: [
      ['Protect stable fields', 'JavaScript Object Notation (JSON) represents nested objects, arrays and scalars. Keep station_id, observed_s, received_s and numeric measurements in typed columns where keys, bounds and joins are clear.\n\nExtra annotations can use a documented JSON shape with field units and version.\n\nPromote frequently filtered or constrained payload fields to columns when that simplifies enforcement or performance.'],
      ['Query PostgreSQL JSONB', 'PostgreSQL jsonb stores a parsed document representation. A containment query asks whether a document contains a given piece. A generalised inverted index (GIN) can speed it up. Such an index lists each piece of content with the rows that hold it.\n\nAn index is built for certain operators, which PostgreSQL calls its operator class. It helps only queries that use one of them.\n\nJSON null, an absent object key and SQL NULL are distinct cases.\n\nIn SQLite, similarly named JSONB is a different representation with different operators and indexing options.'],
      ['Plan an upgrade path', 'Reject a non-object if the application expects keys. Decide which firmware values matter to dashboards and validate those explicitly.\n\nRecord a document version when field interpretation changes, and migrate readers before writers change units.\n\nA JSON field can be large, and updating it introduces database write and index work.'],
    ],
    example: ['Find a calibration marker', 'On PostgreSQL 17 with the fixture loaded, add an object column, update A at second 60 and look for the marker. A’s first row is the single match. The index supports this condition, but a tiny fixture will often scan.' + code('sql', `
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
