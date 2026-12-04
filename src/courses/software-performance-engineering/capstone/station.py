"""Station lookup benchmark and scheduled single-worker trace replay."""
import argparse
import json
import math
from pathlib import Path
from time import perf_counter_ns, process_time_ns, sleep

FIXTURE = Path(__file__).with_name("station-v1.json")
NS_PER_MS = 1_000_000
NS_PER_S = 1_000_000_000


class Scan:
    def __init__(self, rows):
        self.rows = list(rows)

    def commit(self, row):
        self.rows.append(row)

    def latest(self, tenant, station):
        winner = None
        for row_tenant, row_station, timestamp, revision, value in self.rows:
            if row_tenant == tenant and row_station == station:
                if winner is None or revision >= winner[1]:
                    winner = [timestamp, revision, value]
        return winner


class Index:
    def __init__(self, rows):
        self.current = {}
        for row in rows:
            self.commit(row)

    def commit(self, row):
        tenant, station, timestamp, revision, value = row
        key = (tenant, station)
        current = self.current.get(key)
        if current is None or revision >= current[1]:
            self.current[key] = [timestamp, revision, value]

    def latest(self, tenant, station):
        return self.current.get((tenant, station))


def lookup(store, tenants, tenant, stations):
    if tenant not in tenants:
        return ["unknown_tenant", []]
    return ["ok", [store.latest(tenant, station) for station in stations]]


def workload(fixture, repeats):
    rows = [
        [tenant, f"s{station:05d}", station, 1, offset * 10000 + station]
        for offset, tenant in enumerate(fixture["tenants"])
        for station in range(fixture["generated_stations_per_tenant"])
    ]
    rows.extend(fixture["initial"])
    trace = (
        [("lookup", probe) for probe in fixture["before"] * repeats]
        + [("update", row) for row in fixture["updates"]]
        + [("lookup", probe) for probe in fixture["after"] * repeats]
    )
    return rows, trace


def run(args, fixture):
    rows, trace = workload(fixture, args.repeats)
    tenants = set(fixture["tenants"])
    store_type = {"scan": Scan, "index": Index}[args.variant]
    cpu_start = process_time_ns()
    setup_start = perf_counter_ns()
    store = store_type(rows)
    origin = perf_counter_ns()
    setup_cpu_ns = process_time_ns() - cpu_start

    samples = []
    cpu_start = process_time_ns()
    for ordinal, (kind, payload) in enumerate(trace):
        if kind == "lookup":
            tenant, stations, _ = payload
        if args.mode == "replay":
            # Deadlines are fixed before service. A stall never shifts later arrivals.
            scheduled_ns = origin + ordinal * NS_PER_S // args.rate
            remaining_ns = scheduled_ns - perf_counter_ns()
            if remaining_ns > 0:
                sleep(remaining_ns / NS_PER_S)
        else:
            scheduled_ns = None
        started_ns = perf_counter_ns()
        if kind == "update":
            store.commit(payload)
            result = None
        else:
            result = lookup(store, tenants, tenant, stations)
        finished_ns = perf_counter_ns()
        samples.append((kind, payload, result, scheduled_ns, started_ns, finished_ns))
    cpu_ns = process_time_ns() - cpu_start

    # Correctness checks and metric aggregation run after collecting all timings.
    events = []
    for ordinal, (kind, payload, result, scheduled, started, finished) in enumerate(samples):
        service_ms = (finished - started) / NS_PER_MS
        response_ms = service_ms if scheduled is None else (finished - scheduled) / NS_PER_MS
        event = {
            "ordinal": ordinal,
            "kind": kind,
            "scheduled_ms": None if scheduled is None else (scheduled - origin) / NS_PER_MS,
            "started_ms": (started - origin) / NS_PER_MS,
            "finished_ms": (finished - origin) / NS_PER_MS,
            "service_ms": service_ms,
            "response_ms": response_ms,
        }
        if kind == "lookup":
            expected = payload[2]
            if result != expected:
                raise ValueError(f"Lookup {ordinal}: expected {expected!r}, got {result!r}")
            missed_deadline = args.mode == "replay" and response_ms > args.deadline_ms
            event.update(result=result, missed_deadline=missed_deadline)
        events.append(event)

    reads = [event for event in events if event["kind"] == "lookup"]
    good = sorted(event["response_ms"] for event in reads
                  if event["result"][0] == "ok" and not event["missed_deadline"])
    elapsed_ns = finished_ns - origin
    report = {
        "fixture": fixture["version"],
        "variant": args.variant,
        "mode": args.mode,
        "repeats": args.repeats,
        "initial_records": len(rows),
        "offered_lookups": len(reads),
        "completed_lookups": len(reads),
        "verified_lookups": len(reads),
        "committed_updates": len(events) - len(reads),
        "expected_unknown_tenant": sum(event["result"][0] == "unknown_tenant" for event in reads),
        "deadline_misses": sum(event["missed_deadline"] for event in reads),
        "good_lookups": len(good),
        "p50_ms": percentile(good, 0.50),
        "p95_ms": percentile(good, 0.95),
        "setup_ms": (origin - setup_start) / NS_PER_MS,
        "setup_cpu_ms": setup_cpu_ns / NS_PER_MS,
        "trace_ms": elapsed_ns / NS_PER_MS,
        "trace_cpu_ms": cpu_ns / NS_PER_MS,
    }
    if args.mode == "replay":
        report.update(
            scheduled_events_per_s=args.rate,
            deadline_ms=args.deadline_ms,
            goodput_per_s_through_drain=len(good) / (elapsed_ns / NS_PER_S),
            max_dispatch_lag_ms=max(event["response_ms"] - event["service_ms"] for event in events),
        )
    else:
        report["one_shot_total_ms"] = (finished_ns - setup_start) / NS_PER_MS
    if args.details:
        report["events"] = events
    return report


def percentile(sorted_values, fraction):
    if sorted_values:
        return sorted_values[math.ceil(len(sorted_values) * fraction) - 1]
    return None


def positive_int(value):
    number = int(value)
    if number < 1:
        raise argparse.ArgumentTypeError("use a positive integer")
    return number


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variant", choices=["scan", "index"])
    parser.add_argument("mode", choices=["one-shot", "replay"])
    parser.add_argument("--repeats", type=positive_int, default=20, help="read cycles per phase")
    parser.add_argument("--rate", type=positive_int, default=500, help="scheduled events/s in replay")
    parser.add_argument("--deadline-ms", type=positive_int, default=50, help="lookup deadline in replay")
    parser.add_argument("--details", action="store_true", help="include per-event results and timing")
    args = parser.parse_args()
    fixture = json.loads(FIXTURE.read_text(encoding="utf-8"))
    print(json.dumps(run(args, fixture), indent=2))


if __name__ == "__main__":
    main()
