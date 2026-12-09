import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Locale;

public class FeeQuote {
    @FunctionalInterface
    interface Fee {
        String quote(String amount);
    }

    private static String checkedQuote(Fee supplier, String amount) {
        if (amount == null || !amount.matches("[0-9]{1,6}(\\.[0-9]{1,3})?")) {
            return "invalid";
        }
        return supplier.quote(amount);
    }

    private static String establishedQuote(String amount) {
        String[] parts = amount.split("\\.", 2);
        int wholeUnits = Integer.parseInt(parts[0]);
        String paddedFraction = parts.length == 2 ? parts[1] + "000" : "000";
        int thousandths = Integer.parseInt(paddedFraction.substring(0, 3));
        long cents = wholeUnits * 100L + (thousandths + 5) / 10;
        return String.format(Locale.ROOT, "%d.%02d", cents / 100, cents % 100);
    }

    private static String decimalQuote(String amount, RoundingMode rounding) {
        return new BigDecimal(amount).setScale(2, rounding).toPlainString();
    }

    private static final Fee BASELINE = FeeQuote::establishedQuote;
    private static final Fee DIVERGENT = amount -> decimalQuote(amount, RoundingMode.HALF_EVEN);
    private static final Fee MATCHING = amount -> decimalQuote(amount, RoundingMode.HALF_UP);

    record Fixture(String input, String expected) {}

    private static final Fixture[] FIXTURES = {
        new Fixture("12.344", "12.34"),
        new Fixture("12.345", "12.35"),
        new Fixture("12.346", "12.35"),
        new Fixture("12.3", "12.30"),
        new Fixture("0", "0.00"),
        new Fixture("999999.999", "1000000.00"),
        new Fixture("12.", "invalid"),
        new Fixture("-1", "invalid"),
        new Fixture(null, "invalid")
    };

    public static void main(String[] args) {
        if (args.length != 1) {
            throw new IllegalArgumentException("Choose baseline, divergent or matching");
        }
        Fee supplier = switch (args[0]) {
            case "baseline" -> BASELINE;
            case "divergent" -> DIVERGENT;
            case "matching" -> MATCHING;
            default -> throw new IllegalArgumentException("Unknown supplier");
        };
        int mismatches = 0;
        for (Fixture fixture : FIXTURES) {
            String actual = checkedQuote(supplier, fixture.input());
            if (!fixture.expected().equals(actual)) {
                System.out.printf("%s: expected %s, observed %s%n",
                    fixture.input(), fixture.expected(), actual);
                mismatches++;
            }
        }
        System.out.printf("%s: %d mismatches in %d fixtures%n", args[0], mismatches, FIXTURES.length);
        if (mismatches > 0) {
            System.exit(1);
        }
    }
}
