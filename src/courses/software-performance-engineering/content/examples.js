export const timingPython = `import time

wall_start = time.perf_counter()
cpu_start = time.process_time()
time.sleep(0.05)
wall_elapsed = time.perf_counter() - wall_start
cpu_elapsed = time.process_time() - cpu_start
print("wall ms", wall_elapsed * 1000)
print("process CPU ms", cpu_elapsed * 1000)`;

export const localityCpp = `#include <chrono>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <random>
#include <string_view>
#include <vector>

int main(int argc, char** argv) {
  constexpr std::size_t side = 2048;
  std::mt19937 random(42);
  std::vector<std::uint32_t> data(side * side);
  for (auto& value : data) value = random() % 100;
  const bool columns = argc > 1 && std::string_view(argv[1]) == "column";
  const int repeats = argc > 2 ? std::atoi(argv[2]) : 1;
  std::uint64_t checksum = 0;
  const auto start = std::chrono::steady_clock::now();
  for (int repeat = 0; repeat < repeats; ++repeat) {
    // Change a value between passes so they are distinct computations.
    data[static_cast<std::size_t>(repeat) % data.size()] ^= 1U;
    for (std::size_t major = 0; major < side; ++major)
      for (std::size_t minor = 0; minor < side; ++minor)
        checksum += data[columns ? minor * side + major : major * side + minor];
  }
  const auto ms = std::chrono::duration<double, std::milli>(
      std::chrono::steady_clock::now() - start).count();
  std::cout << checksum << " checksum, " << ms << " ms"
            << std::endl;
}`;

export const lookupPython = `import random
import statistics
import time

rng = random.Random(42)
rows = [(station, station * 3) for station in range(2_000)]
keys = [rng.randrange(2_500) for _ in range(300)]

def scan():
    return [next((v for k, v in rows if k == key), None) for key in keys]

def indexed():
    index = dict(rows)  # Include construction when the workload pays it.
    return [index.get(key) for key in keys]

expected = [key * 3 if key < len(rows) else None for key in keys]
paired_savings = []
for pair in range(8):
    measurements = {}
    for variant in ((scan, indexed) if pair % 2 == 0 else (indexed, scan)):
        start = time.perf_counter_ns()
        result = variant()
        measurements[variant] = (time.perf_counter_ns() - start) / 1e6
        assert result == expected
    paired_savings.append(measurements[scan] - measurements[indexed])
print("verified lookups per run:", len(expected))
print("median paired saving in ms:", statistics.median(paired_savings))
print("range across pairs in ms:", min(paired_savings), max(paired_savings))`;

export const allocationsPython = `import tracemalloc

def retain(count):
    return [bytearray(1024) for _ in range(count)]

tracemalloc.start(10)
before = tracemalloc.take_snapshot()
cache = retain(64)
populated = tracemalloc.take_snapshot()
cache.clear()
after = tracemalloc.take_snapshot()
for label, snapshot in [("populated", populated), ("cleared", after)]:
    print(label, snapshot.compare_to(before, "lineno")[:2])`;

export const serialisationJs = `import assert from "node:assert/strict";
import { gzipSync, gunzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";

const rows = Array.from({ length: 1024 }, (_, id) => ({ id, reading: id % 16 }));
const start = performance.now();
const plain = Buffer.from(JSON.stringify(rows), "utf8");
const encoded = performance.now();
const compressed = gzipSync(plain);
const zipped = performance.now();
assert.deepEqual(JSON.parse(gunzipSync(compressed).toString("utf8")), rows);
console.log({
  plainBytes: plain.byteLength,
  compressedBytes: compressed.byteLength,
  encodeMs: encoded - start,
  compressMs: zipped - encoded,
  decodeAndCheckMs: performance.now() - zipped,
});`;

export const sqliteExample = `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE reading (station INTEGER, t INTEGER, value INTEGER)")
db.executemany("INSERT INTO reading VALUES (?, ?, ?)",
               ((s, t, s + t) for s in range(50) for t in range(200)))
query = """SELECT t, value FROM reading
           WHERE station = ? AND t >= ? AND t < ? ORDER BY t"""
args = (7, 100, 110)
before = db.execute(query, args).fetchall()
print(db.execute("EXPLAIN QUERY PLAN " + query, args).fetchall())
db.execute("CREATE INDEX reading_station_t ON reading(station, t)")
print(db.execute("EXPLAIN QUERY PLAN " + query, args).fetchall())
assert before == db.execute(query, args).fetchall()
assert before == [(t, 7 + t) for t in range(100, 110)]
print(len(before), "verified rows")`;

export const javaExample = `import java.time.Instant;

public class Warmup {
    static long sum(int seed) {
        long total = 0;
        for (int i = 0; i < 50_000; i++) {
            total += (i + seed) & 7;
        }
        return total;
    }

    public static void main(String[] args) {
        for (int batch = 0; batch < 8; batch++) {
            Instant recordedStart = Instant.now();
            long start = System.nanoTime();
            long result = 0;
            for (int call = 0; call < 2_000; call++) {
                result += sum(call + batch);
            }
            if (result != 350_000_000L) {
                throw new AssertionError(result);
            }
            long elapsed = System.nanoTime() - start;
            System.out.printf("%s batch %d: %.2f ms %d%n",
                recordedStart, batch, elapsed / 1e6, result);
        }
    }
}`;

export const webExample = `<!doctype html>
<meta charset="utf-8">
<title>Compare two update paths</title>
<button id="slow">Read after each write</button>
<button id="batch">Batch layout writes</button>
<output id="status"></output>
<section id="rows"></section>
<script type="module">
  const root = document.querySelector("#rows");
  const status = document.querySelector("#status");
  const rows = Array.from({ length: 500 }, (_, index) => {
    const row = document.createElement("div");
    row.textContent = "Station " + index;
    root.append(row);
    return row;
  });
  let width = 100;
  for (const mode of ["slow", "batch"]) {
    document.querySelector("#" + mode).onclick = () => {
      width = width === 100 ? 101 : 100;
      let total = 0;
      for (const row of rows) {
        row.style.width = width + "px";
        if (mode === "slow") total += row.offsetWidth;
      }
      if (mode === "batch") {
        for (const row of rows) total += row.offsetWidth;
      }
      if (total !== rows.length * width) throw new Error("Wrong layout");
      status.textContent = total + " aggregate CSS px";
    };
  }
</script>`;

export function code(language, source) {
  return '\n\n```' + language + '\n' + source + '\n```';
}
