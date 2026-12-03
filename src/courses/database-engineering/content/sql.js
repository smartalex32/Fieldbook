// The same fixture and queries are used in the lesson and local engine checks.
// SQLite requires PRAGMA foreign_keys = ON for each connection.
function fixture(temperatureType, tableOptions = '') {
  return `
CREATE TABLE station (
  station_id TEXT NOT NULL PRIMARY KEY,
  region TEXT NOT NULL
)${tableOptions};

CREATE TABLE observation (
  station_id TEXT NOT NULL REFERENCES station(station_id),
  observed_s INTEGER NOT NULL CHECK (observed_s >= 0),
  received_s INTEGER NOT NULL CHECK (received_s >= observed_s),
  temperature_c ${temperatureType} CHECK (temperature_c >= -273.15),
  PRIMARY KEY (station_id, observed_s)
)${tableOptions};

INSERT INTO station VALUES ('A', 'North'), ('B', 'Coast'), ('C', 'Coast');
INSERT INTO observation VALUES
  ('A', 60, 65, 10), ('A', 180, 190, 14), ('A', 480, 500, 20),
  ('B', 180, 184, NULL);
`;
}

export const schema = fixture('NUMERIC');
export const sqliteSchema = fixture('REAL', ' STRICT');

export const stationCounts = `
SELECT s.station_id, COUNT(o.observed_s) AS samples,
       COUNT(o.temperature_c) AS reported_temperatures,
       AVG(o.temperature_c) AS mean_c
FROM station AS s
LEFT JOIN observation AS o
  ON o.station_id = s.station_id AND o.observed_s >= 120
GROUP BY s.station_id
ORDER BY s.station_id;
`;

export const rolling = `
WITH smoothed AS (
  SELECT station_id, observed_s, temperature_c,
         AVG(temperature_c) OVER (
           PARTITION BY station_id ORDER BY observed_s
           RANGE BETWEEN 300 PRECEDING AND CURRENT ROW
         ) AS mean_c
  FROM observation
)
SELECT * FROM smoothed
WHERE observed_s >= 180
ORDER BY station_id, observed_s;
`;

export const missing = `
SELECT s.station_id
FROM station AS s
WHERE NOT EXISTS (
  SELECT 1 FROM observation AS o
  WHERE o.station_id = s.station_id AND o.observed_s >= 120
)
ORDER BY s.station_id;
`;

export const expectedMinutes = `
WITH RECURSIVE expected(observed_s) AS (
  VALUES (60)
  UNION ALL
  SELECT observed_s + 60 FROM expected WHERE observed_s < 180
)
SELECT e.observed_s
FROM expected AS e
WHERE NOT EXISTS (
  SELECT 1 FROM observation AS o
  WHERE o.station_id = 'A' AND o.observed_s = e.observed_s
)
ORDER BY e.observed_s;
`;

export const planFixture = `
CREATE TABLE plan_observation (observed_s INTEGER NOT NULL);
INSERT INTO plan_observation
SELECT i FROM generate_series(0, 99999) AS g(i);
CREATE INDEX plan_observed ON plan_observation (observed_s);
VACUUM ANALYZE plan_observation;
`;

export const planQueries = `
EXPLAIN (ANALYZE, BUFFERS)
SELECT observed_s FROM plan_observation WHERE observed_s / 100 = 200;
EXPLAIN (ANALYZE, BUFFERS)
SELECT observed_s FROM plan_observation
WHERE observed_s >= 20000 AND observed_s < 20100;
`;

export const writeSkewFixture = `
CREATE TABLE station_coverage (
  station_id TEXT PRIMARY KEY,
  reporting BOOLEAN NOT NULL
);
INSERT INTO station_coverage VALUES ('A', TRUE), ('B', TRUE);
`;

export const qualityQuery = `
SELECT station_id, COUNT(*) AS late_samples
FROM observation
WHERE received_s - observed_s > 10
GROUP BY station_id
ORDER BY station_id;
`;

export const patchObservation = `
UPDATE observation
SET temperature_c = $1
WHERE station_id = $2 AND observed_s = $3 AND temperature_c IS NULL
RETURNING station_id;
`;

export const partitionFixture = `
CREATE TABLE archive_observation (
  station_id TEXT NOT NULL, observed_at TIMESTAMPTZ NOT NULL,
  temperature_c NUMERIC, PRIMARY KEY (station_id, observed_at)
) PARTITION BY RANGE (observed_at);

CREATE TABLE archive_2026_12 PARTITION OF archive_observation
FOR VALUES FROM ('2026-12-01 00:00+00') TO ('2027-01-01 00:00+00');

EXPLAIN (COSTS OFF)
SELECT * FROM archive_observation
WHERE observed_at >= TIMESTAMPTZ '2026-12-01 00:00+00'
  AND observed_at < TIMESTAMPTZ '2026-12-02 00:00+00';
`;

export const rowPolicy = `
ALTER TABLE observation ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON observation FROM PUBLIC;
GRANT SELECT ON observation TO opensky_reporter_a;
CREATE POLICY reporter_a_read ON observation
  FOR SELECT TO opensky_reporter_a
  USING (station_id = 'A');
`;
