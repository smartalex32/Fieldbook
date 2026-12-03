import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

public class PatternExamples {
    enum Freshness { FRESH, STALE, FUTURE }

    static final class StationStatus {
        private final Clock clock;
        private final Duration maxAge;

        StationStatus(Clock clock, Duration maxAge) {
            this.clock = clock;
            this.maxAge = maxAge;
        }

        Freshness classify(Instant recordedAt) {
            Duration age = Duration.between(recordedAt, clock.instant());
            if (age.isNegative()) return Freshness.FUTURE;
            return age.compareTo(maxAge) <= 0 ? Freshness.FRESH : Freshness.STALE;
        }
    }

    sealed interface Node permits Rectangle, Label {}
    record Rectangle(int width) implements Node {}
    record Label(String text) implements Node {}

    static String describe(Node node) {
        return switch (node) {
            case Rectangle r -> "width " + r.width();
            case Label l -> l.text();
        };
    }

    private static void expect(Object actual, Object expected) {
        if (!actual.equals(expected)) {
            throw new AssertionError("Expected " + expected + ", got " + actual);
        }
    }

    public static void main(String[] args) {
        Instant now = Instant.parse("2026-01-01T12:01:00Z");
        StationStatus status = new StationStatus(Clock.fixed(now, ZoneOffset.UTC), Duration.ofSeconds(60));
        expect(status.classify(now.minusSeconds(60)), Freshness.FRESH);
        expect(status.classify(now.minusSeconds(61)), Freshness.STALE);
        expect(status.classify(now.plusSeconds(1)), Freshness.FUTURE);
        expect(describe(new Rectangle(10)), "width 10");
        expect(describe(new Label("Hill")), "Hill");
        System.out.println("5 Java fixture checks passed");
    }
}
