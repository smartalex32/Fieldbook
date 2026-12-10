// Keep these snippets self-contained so the course checks can compile the displayed code.
const fence = (language, code) => ['```' + language, code.trimStart(), '```'].join('\n');
const java = code => fence('java', code);
const ts = code => fence('typescript', code);

export const javaEnvelope = java(`
record Reading(String station, double waterLevelMetres) {}

record EventKey(String source, String id) {}

record Envelope(String specversion, String source, String id, String type,
                String datacontenttype, Reading data) {
    EventKey identity() { return new EventKey(source, id); }
}
`);

export const tsRequest = ts(`
type Reply = { correlationId: string; value: number };
type ReadingRequest = { id: string; replyTo: string; eventId: string };

interface Bus {
  // Registration completes before subscribe returns. Replies arrive asynchronously.
  subscribe(address: string, receive: (reply: Reply) => void): () => void;
  publish(address: string, request: ReadingRequest): Promise<void>;
}

function correctedReading(bus: Bus, replyTo: string, eventId: string, timeoutMs: number) {
  const id = crypto.randomUUID();
  return new Promise<number>((resolve, reject) => {
    let finished = false;
    const unsubscribe = bus.subscribe(replyTo, reply => {
      if (!finished && reply.correlationId === id) {
        cleanup();
        resolve(reply.value);
      }
    });
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Reply deadline exceeded'));
    }, timeoutMs);

    function cleanup() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      unsubscribe();
    }

    // The initial promise also handles an adapter throwing before returning.
    Promise.resolve().then(() => bus.publish('quality.lookup', { id, replyTo, eventId }))
      .catch(error => {
        cleanup();
        reject(error);
      });
  });
}
`);

export const javaInbox = java(`
import java.util.function.Consumer;

class InboxConsumer {
    record Crossing(String station, long sequence) {}

    interface Transaction {
        boolean insertIfNew(Crossing key);
        void insertAlertIntent(Crossing key);
    }

    interface Database {
        void inTransaction(Consumer<Transaction> changes);
    }

    static void onCrossing(Database db, Crossing key, Runnable acknowledge) {
        db.inTransaction(tx -> {
            if (tx.insertIfNew(key)) {
                tx.insertAlertIntent(key);
            }
        });
        acknowledge.run();
    }
}
`);

export const javaRabbit = java(`
import java.io.IOException;

class AlertDelivery {
    interface AlertProcessor {
        void validateAndCommit(byte[] body) throws InvalidAlert, IOException;
    }

    static class InvalidAlert extends Exception {}

    interface Channel {
        void acknowledge(long deliveryTag) throws IOException;
        void rejectWithoutRequeue(long deliveryTag) throws IOException;
    }

    static void onDelivery(Channel channel, AlertProcessor processor,
                           long deliveryTag, byte[] body) throws IOException {
        try {
            processor.validateAndCommit(body);
        } catch (InvalidAlert invalid) {
            channel.rejectWithoutRequeue(deliveryTag);
            return;
        }
        channel.acknowledge(deliveryTag);
    }
}
`);

export const javaKafka = java(`
import java.util.concurrent.CompletionStage;

class ReadingPublisher {
    record Position(int partition, long offset) {}
    record Observation(String station, String eventId, double waterLevelMetres) {}

    interface Writer {
        CompletionStage<Position> send(String topic, String key, Observation value);
    }

    static CompletionStage<Position> publish(Writer writer, Observation reading) {
        return writer.send("raw-readings", reading.station(), reading);
    }
}
`);

export const tsMqtt = ts(`
type Telemetry = { id: string; waterLevelMetres: number; measuredAt: string };
type Options = {
  qos: 1;
  retain: false;
  properties: { messageExpiryInterval: number; userProperties: { eventId: string } };
};

interface MqttPublisher {
  publish(topic: string, payload: Uint8Array, options: Options): Promise<void>;
}

// station comes from authenticated local configuration.
function publishTide(client: MqttPublisher, station: string, reading: Telemetry) {
  const body = new TextEncoder().encode(JSON.stringify(reading));
  return client.publish('bay/' + station + '/tide/level', body, {
    qos: 1,
    retain: false,
    properties: { messageExpiryInterval: 60, userProperties: { eventId: reading.id } },
  });
}
`);

export const tsSse = ts(`
function watchDashboard(update: (id: string, body: string) => void) {
  const connection = new EventSource('/operations/readings');
  connection.addEventListener('message', event => update(event.lastEventId, event.data));
  return () => connection.close();
}
`);

export const javaRelay = java(`
import java.io.IOException;

class OutboxRelay {
    record Row(String id, String destination, String body) {}

    interface Broker {
        void publishConfirmed(String destination, String id, String body) throws IOException;
    }

    interface Outbox {
        void markSent(String id) throws IOException;
    }

    static void relay(Row row, Broker broker, Outbox outbox) throws IOException {
        broker.publishConfirmed(row.destination(), row.id(), row.body());
        outbox.markSent(row.id());
    }
}
`);

export const tsWindow = ts(`
type Reading = {
  id: string;
  station: string;
  measuredMs: number;
  waterLevelMetres: number;
};

function rollingMean(readings: Reading[], station: string, endMs: number) {
  const startMs = endMs - 10 * 60 * 1_000;
  const values = new Map<string, number>();
  for (const reading of readings) {
    if (reading.station === station && reading.measuredMs > startMs && reading.measuredMs <= endMs) {
      values.set(reading.id, reading.waterLevelMetres);
    }
  }
  if (values.size === 0) return undefined;

  let total = 0;
  for (const value of values.values()) total += value;
  return total / values.size;
}
`);
