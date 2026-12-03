export function code(language, source) {
  return ['\x60\x60\x60' + language, source, '\x60\x60\x60'].join('\n');
}

export const javaSnapshot = String.raw`
public class StationDemo {
    record Snapshot(int count, double sumKelvin) {}

    static final class Station {
        private int count;
        private double sumKelvin;

        synchronized void accept(double kelvin) {
            count++;
            sumKelvin += kelvin;
        }

        synchronized Snapshot snapshot() {
            return new Snapshot(count, sumKelvin);
        }
    }

    public static void main(String[] args) throws InterruptedException {
        var station = new Station();
        var a = Thread.ofVirtual().start(() -> station.accept(280));
        var b = Thread.ofVirtual().start(() -> station.accept(300));
        a.join();
        b.join();
        System.out.println(station.snapshot());
    }
}
`.trim();

export const jsEventLoop = String.raw`
console.log('packet start');
setTimeout(() => console.log('next task'), 0);
Promise.resolve().then(() => console.log('fulfilled promise'));
console.log('packet end');
`.trim();

export const jsLatestRequest = String.raw`
function latestOnly(load, publish) {
  let active;
  return async function refresh(stationId) {
    const previous = active;
    const controller = new AbortController();
    active = controller;
    try {
      previous?.abort();
      if (active !== controller) return;
      const report = await load(stationId, controller.signal);
      if (active === controller) publish(report);
    } catch (error) {
      if (!controller.signal.aborted) throw error;
    } finally {
      if (active === controller) active = undefined;
    }
  };
}

// Deferred requests simulate an adapter that can return after cancellation.
const pending = new Map();
const published = [];
const refresh = latestOnly(
  id => new Promise(resolve => pending.set(id, resolve)),
  report => published.push(report),
);
const old = refresh('north');
const recent = refresh('south');
pending.get('south')('south data');
await recent;
pending.get('north')('north data');
await old;
console.log(published.join(', '));
`.trim();

export const pythonTaskGroup = String.raw`
import asyncio

async def sensor(station):
    try:
        if station == "north":
            await asyncio.sleep(0)
            raise ValueError("north unavailable")
        await asyncio.Event().wait()
    finally:
        print(f"closed {station}")

async def collect():
    try:
        async with asyncio.timeout(0.5):
            async with asyncio.TaskGroup() as group:
                group.create_task(sensor("south"))
                group.create_task(sensor("north"))
    except* ValueError:
        print("batch failed")

asyncio.run(collect())
`.trim();

export const pythonProcessPool = String.raw`
from concurrent.futures import ProcessPoolExecutor

def energy(chunk):
    return sum(value * value for value in chunk)

if __name__ == "__main__":
    chunks = [(1, 2), (3, 4)]
    with ProcessPoolExecutor(max_workers=2) as pool:
        print(sum(pool.map(energy, chunks)))
`.trim();

export const cppPublication = String.raw`
#include <atomic>
#include <iostream>
#include <thread>

int main() {
    struct Snapshot { int count; double kelvin; };
    Snapshot snapshot{};
    std::atomic<bool> ready{false};

    std::jthread writer([&] {
        snapshot = {2, 290.0};
        ready.store(true, std::memory_order_release);
    });
    std::jthread reader([&] {
        while (!ready.load(std::memory_order_acquire))
            std::this_thread::yield();

        std::cout << snapshot.count << ' ' << snapshot.kelvin << '\n';
    });
}
`.trim();

export const cppCas = String.raw`
#include <atomic>
#include <iostream>
#include <thread>

void recordPeak(std::atomic<unsigned>& peak, unsigned candidate) {
    auto seen = peak.load(std::memory_order_relaxed);
    while (seen < candidate &&
           !peak.compare_exchange_weak(seen, candidate,
                                       std::memory_order_relaxed)) {
        // Failure replaces seen with the observed value. Check it again.
    }
}

int main() {
    std::atomic<unsigned> peak{0};
    {
        std::jthread a([&] { recordPeak(peak, 20); });
        std::jthread b([&] { recordPeak(peak, 30); });
    }
    std::cout << peak.load() << '\n';
}
`.trim();

export const cppVector = String.raw`
#include <array>
#include <cstddef>
#include <iostream>

void calibrate(const float* input, float* output, std::size_t n) {
    for (std::size_t i = 0; i < n; ++i)
        output[i] = input[i] * 0.5f + 270.0f;
}

int main() {
    std::array<float, 4> raw{0, 20, 40, 60};
    std::array<float, 4> kelvin{};
    calibrate(raw.data(), kelvin.data(), raw.size());
    for (float value : kelvin)
        std::cout << value << ' ';
    std::cout << '\n';
}
`.trim();

export const javaMonitor = String.raw`
import java.util.ArrayDeque;
import java.util.OptionalInt;

public class BufferDemo {
    static final class Buffer {
        private final int capacity;
        private final ArrayDeque<Integer> items = new ArrayDeque<>();
        private boolean closed;

        Buffer(int capacity) {
            if (capacity < 1) throw new IllegalArgumentException("capacity");
            this.capacity = capacity;
        }

        synchronized boolean put(int sequence) throws InterruptedException {
            while (!closed && items.size() == capacity) wait();
            if (closed) return false;
            items.addLast(sequence);
            notifyAll();
            return true;
        }

        synchronized OptionalInt take() throws InterruptedException {
            while (!closed && items.isEmpty()) wait();
            if (items.isEmpty()) return OptionalInt.empty();
            int sequence = items.removeFirst();
            notifyAll();
            return OptionalInt.of(sequence);
        }

        synchronized void close() {
            closed = true;
            notifyAll();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        var buffer = new Buffer(1);
        var producer = Thread.startVirtualThread(() -> {
            try {
                buffer.put(41);
                buffer.put(42);
            } catch (InterruptedException stop) {
                Thread.currentThread().interrupt();
            } finally {
                buffer.close();
            }
        });
        try {
            for (var item = buffer.take(); item.isPresent(); item = buffer.take())
                System.out.println(item.getAsInt());
        } finally {
            buffer.close();
            producer.join();
        }
    }
}
`.trim();
