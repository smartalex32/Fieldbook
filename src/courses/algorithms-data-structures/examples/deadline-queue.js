export default `import java.util.Comparator;
import java.util.PriorityQueue;

public class DeadlineQueue {
    record Job(String name, int deadline, long sequence) {}

    public static void main(String[] args) {
        var queue = new PriorityQueue<Job>(
            Comparator.comparingInt(Job::deadline).thenComparingLong(Job::sequence)
        );
        queue.add(new Job("optics", 4, 0));
        queue.add(new Job("relay", 4, 1));
        queue.add(new Job("capture", 2, 2));

        while (!queue.isEmpty()) {
            System.out.println(queue.remove().name());
        }
    }
}`;
